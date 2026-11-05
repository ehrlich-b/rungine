package registry

import (
	"archive/tar"
	"archive/zip"
	"compress/gzip"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

var ErrArchiveLimit = errors.New("archive extraction limit exceeded")

type archiveLimits struct {
	entryBytes uint64
	totalBytes uint64
	entries    int
}

// Allow engine binaries and bundled networks, but bound both disk expansion and
// archives containing only empty files or directories. Limits are inclusive.
var defaultArchiveLimits = archiveLimits{entryBytes: 512 << 20, totalBytes: 2 << 30, entries: 4096}

type archiveBudget struct {
	limits archiveLimits
	bytes  uint64
	count  int
}

func (b *archiveBudget) entry(size uint64) error {
	if b.count >= b.limits.entries {
		return fmt.Errorf("%w: more than %d entries", ErrArchiveLimit, b.limits.entries)
	}
	b.count++
	if size > b.limits.entryBytes {
		return fmt.Errorf("%w: entry exceeds %d bytes", ErrArchiveLimit, b.limits.entryBytes)
	}
	if size > b.limits.totalBytes-b.bytes {
		return fmt.Errorf("%w: archive exceeds %d bytes", ErrArchiveLimit, b.limits.totalBytes)
	}
	b.bytes += size
	return nil
}

// Extract into a fresh private directory. A rejected archive cannot overwrite an
// installed config (or leave an archive-supplied config that looks registered).
// On success the binary and its companion files remain together in this directory.
func extractArchive(archivePath, destDir, binaryName, format string, limits archiveLimits) (binaryPath string, err error) {
	stage, err := os.MkdirTemp(destDir, ".archive-")
	if err != nil {
		return "", err
	}
	defer func() {
		if err != nil {
			os.RemoveAll(stage)
		}
	}()
	root, err := os.OpenRoot(stage)
	if err != nil {
		return "", err
	}
	defer root.Close()
	budget := archiveBudget{limits: limits}
	var binary string
	if format == "zip" {
		binary, err = extractZipContents(archivePath, root, binaryName, &budget)
	} else {
		binary, err = extractTarContents(archivePath, root, binaryName, format != "tar", &budget)
	}
	if err != nil {
		return "", err
	}
	if binary == "" {
		return "", fmt.Errorf("binary %s not found in archive", binaryName)
	}
	return filepath.Join(stage, binary), nil
}

func extractZipContents(archivePath string, root *os.Root, binaryName string, budget *archiveBudget) (string, error) {
	r, err := zip.OpenReader(archivePath)
	if err != nil {
		return "", fmt.Errorf("open zip: %w", err)
	}
	defer r.Close()
	if len(r.File) > budget.limits.entries {
		return "", fmt.Errorf("%w: more than %d entries", ErrArchiveLimit, budget.limits.entries)
	}
	var binary string
	for _, f := range r.File {
		if err := budget.entry(f.UncompressedSize64); err != nil {
			return "", err
		}
		mode := f.Mode()
		if mode.Type() != 0 && mode.Type() != os.ModeDir {
			return "", fmt.Errorf("%w: unsupported zip entry %q", ErrInvalidArchive, f.Name)
		}
		rc, err := f.Open()
		if err != nil {
			return "", err
		}
		name, writeErr := extractEntry(root, f.Name, f.UncompressedSize64, mode.IsDir(), rc)
		closeErr := rc.Close()
		if err := errors.Join(writeErr, closeErr); err != nil {
			return "", err
		}
		if name != "" && !mode.IsDir() && strings.HasSuffix(f.Name, binaryName) {
			binary = name
		}
	}
	return binary, nil
}

func extractTarContents(archivePath string, root *os.Root, binaryName string, gzipped bool, budget *archiveBudget) (string, error) {
	f, err := os.Open(archivePath)
	if err != nil {
		return "", err
	}
	defer f.Close()
	var reader io.Reader = f
	if gzipped {
		gr, err := gzip.NewReader(f)
		if err != nil {
			return "", fmt.Errorf("gzip reader: %w", err)
		}
		defer gr.Close()
		reader = gr
	}
	// tar.Reader consumes PAX/GNU metadata internally, without exposing entries.
	// Bound that work too: payload budget plus 2 KiB per allowed entry for
	// headers, padding and extensions. The extra byte detects exhaustion.
	stream := &io.LimitedReader{R: reader, N: int64(budget.limits.totalBytes) + int64(budget.limits.entries)*2048 + 1}
	tr := tar.NewReader(stream)
	var binary string
	for {
		header, err := tr.Next()
		if stream.N <= 1 {
			return "", fmt.Errorf("%w: tar metadata exceeds stream budget", ErrArchiveLimit)
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			return "", fmt.Errorf("tar read: %w", err)
		}
		if header.Size < 0 {
			return "", fmt.Errorf("%w: negative tar entry size", ErrInvalidArchive)
		}
		if err := budget.entry(uint64(header.Size)); err != nil {
			return "", err
		}
		isDir := header.Typeflag == tar.TypeDir
		if !isDir && header.Typeflag != tar.TypeReg && header.Typeflag != tar.TypeRegA {
			return "", fmt.Errorf("%w: unsupported tar entry %q", ErrInvalidArchive, header.Name)
		}
		name, err := extractEntry(root, header.Name, uint64(header.Size), isDir, tr)
		if err != nil {
			return "", err
		}
		if name != "" && !isDir && strings.HasSuffix(header.Name, binaryName) {
			binary = name
		}
	}
	return binary, nil
}

func extractEntry(root *os.Root, name string, size uint64, isDir bool, reader io.Reader) (string, error) {
	if isDir && size != 0 {
		return "", fmt.Errorf("%w: nonempty directory %q", ErrInvalidArchive, name)
	}
	local := filepath.Clean(filepath.FromSlash(name))
	if !filepath.IsLocal(local) {
		// Preserve traversal skipping, but still charge and validate its payload.
		return "", copyArchiveEntry(io.Discard, reader, size)
	}
	if isDir {
		return "", root.MkdirAll(local, 0755)
	}
	if err := root.MkdirAll(filepath.Dir(local), 0755); err != nil {
		return "", err
	}
	out, err := root.OpenFile(local, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0644)
	if err != nil {
		return "", err
	}
	if err := errors.Join(copyArchiveEntry(out, reader, size), out.Close()); err != nil {
		return "", err
	}
	return local, nil
}

// Never trust a header to bound decompression: copy only the declared (already
// budgeted) size, then probe one byte for overrun and zip checksum errors.
func copyArchiveEntry(out io.Writer, reader io.Reader, size uint64) error {
	n, err := io.Copy(out, io.LimitReader(reader, int64(size)))
	if err != nil {
		return err
	}
	if uint64(n) != size {
		return fmt.Errorf("%w: truncated entry", ErrInvalidArchive)
	}
	var probe [1]byte
	next, err := reader.Read(probe[:])
	if next != 0 || err != io.EOF {
		return fmt.Errorf("%w: entry size or checksum mismatch: %v", ErrInvalidArchive, err)
	}
	return nil
}
