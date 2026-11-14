package registry

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"encoding/binary"
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type archiveFixtureEntry struct {
	name string
	body string
	mode os.FileMode
	kind byte
}

func archiveFixture(t *testing.T, format string, entries []archiveFixtureEntry) string {
	t.Helper()
	var buf bytes.Buffer
	if format == "zip" {
		zw := zip.NewWriter(&buf)
		for _, e := range entries {
			h := &zip.FileHeader{Name: e.name, Method: zip.Deflate}
			h.SetMode(e.mode)
			w, err := zw.CreateHeader(h)
			if err != nil {
				t.Fatal(err)
			}
			if _, err := io.WriteString(w, e.body); err != nil {
				t.Fatal(err)
			}
		}
		if err := zw.Close(); err != nil {
			t.Fatal(err)
		}
	} else {
		var w io.Writer = &buf
		var gz *gzip.Writer
		if format != "tar" {
			gz = gzip.NewWriter(w)
			w = gz
		}
		tw := tar.NewWriter(w)
		for _, e := range entries {
			kind := e.kind
			if kind == 0 {
				kind = tar.TypeReg
			}
			h := &tar.Header{Name: e.name, Mode: 0644, Typeflag: kind, Size: int64(len(e.body))}
			if kind == tar.TypeLink || kind == tar.TypeSymlink {
				h.Linkname = "../../outside"
			}
			if err := tw.WriteHeader(h); err != nil {
				t.Fatal(err)
			}
			if _, err := io.WriteString(tw, e.body); err != nil {
				t.Fatal(err)
			}
		}
		if err := tw.Close(); err != nil {
			t.Fatal(err)
		}
		if gz != nil {
			if err := gz.Close(); err != nil {
				t.Fatal(err)
			}
		}
	}
	path := filepath.Join(t.TempDir(), "fixture."+format)
	if err := os.WriteFile(path, buf.Bytes(), 0600); err != nil {
		t.Fatal(err)
	}
	return path
}

func TestArchiveBoundaries(t *testing.T) {
	file := func(name string, size int) archiveFixtureEntry {
		return archiveFixtureEntry{name: name, body: strings.Repeat("x", size)}
	}
	engine := file("release/my-engine", 8)
	cases := []struct {
		name    string
		entries []archiveFixtureEntry
		refuse  bool
	}{
		{"entry-below", []archiveFixtureEntry{file("engine", 7)}, false},
		{"entry-exact", []archiveFixtureEntry{engine}, false},
		{"entry-over", []archiveFixtureEntry{file("engine", 9)}, true},
		{"total-below", []archiveFixtureEntry{engine, file("data", 3)}, false},
		{"total-exact", []archiveFixtureEntry{engine, file("data", 4)}, false},
		{"total-over", []archiveFixtureEntry{engine, file("data", 5)}, true},
		{"count-below", []archiveFixtureEntry{engine, file("a", 0), file("b", 0)}, false},
		{"count-exact", []archiveFixtureEntry{engine, file("a", 0), file("b", 0), file("c", 0)}, false},
		{"count-over", []archiveFixtureEntry{engine, file("a", 0), file("b", 0), file("c", 0), file("d", 0)}, true},
		{"duplicate-total-exact", []archiveFixtureEntry{file("engine", 6), file("engine", 6)}, false},
		{"duplicate-total-over", []archiveFixtureEntry{file("engine", 7), file("engine", 6)}, true},
		{"skipped-bytes-exact", []archiveFixtureEntry{file("../outside", 4), engine}, false},
		{"skipped-bytes-over", []archiveFixtureEntry{file("../outside", 5), engine}, true},
		{"skipped-count-over", []archiveFixtureEntry{engine, file("../a", 0), file("../b", 0), file("../c", 0), file("../d", 0)}, true},
	}
	for _, format := range []string{"zip", "tar", "tar.gz"} {
		for _, tc := range cases {
			t.Run(format+"/"+tc.name, func(t *testing.T) {
				parent := t.TempDir()
				dest := filepath.Join(parent, "dest")
				if err := os.Mkdir(dest, 0755); err != nil {
					t.Fatal(err)
				}
				path, err := extractArchive(archiveFixture(t, format, tc.entries), dest, "engine", format,
					archiveLimits{entryBytes: 8, totalBytes: 12, entries: 4})
				if tc.refuse {
					if !errors.Is(err, ErrArchiveLimit) || path != "" {
						t.Fatalf("got (%q, %v), want limit refusal", path, err)
					}
					assertArchiveEmpty(t, dest)
				} else {
					if err != nil {
						t.Fatal(err)
					}
					if body, err := os.ReadFile(path); err != nil || len(body) == 0 {
						t.Fatalf("binary content: %q, %v", body, err)
					}
				}
				if _, err := os.Stat(filepath.Join(parent, "outside")); !os.IsNotExist(err) {
					t.Fatalf("traversal wrote outside destination: %v", err)
				}
			})
		}
	}
}

func assertArchiveEmpty(t *testing.T, dest string) {
	t.Helper()
	files, err := os.ReadDir(dest)
	if err != nil || len(files) != 0 {
		t.Fatalf("refusal left files in %s: %v, %v", dest, files, err)
	}
}

func TestArchiveDefaultLimits(t *testing.T) {
	if defaultArchiveLimits != (archiveLimits{entryBytes: 512 << 20, totalBytes: 2 << 30, entries: 4096}) {
		t.Fatal("unexpected production archive limits", defaultArchiveLimits)
	}
	for _, size := range []uint64{defaultArchiveLimits.entryBytes, defaultArchiveLimits.entryBytes + 1, math.MaxUint64} {
		b := archiveBudget{limits: defaultArchiveLimits}
		err := b.entry(size)
		if (size > defaultArchiveLimits.entryBytes) != errors.Is(err, ErrArchiveLimit) {
			t.Fatalf("entry size %d: %v", size, err)
		}
	}
	b := archiveBudget{limits: defaultArchiveLimits}
	for n := 0; n < 4; n++ {
		if err := b.entry(defaultArchiveLimits.entryBytes); err != nil {
			t.Fatal(err)
		}
	}
	if err := b.entry(1); !errors.Is(err, ErrArchiveLimit) {
		t.Fatalf("aggregate limit plus one: %v", err)
	}
	for _, format := range []string{"zip", "tar", "tar.gz"} {
		for _, directories := range []bool{false, true} {
			t.Run(fmt.Sprintf("%s/directories=%v", format, directories), func(t *testing.T) {
				entries := []archiveFixtureEntry{{name: "engine", body: "uciok\n"}}
				empty := archiveFixtureEntry{name: "empty"}
				if directories {
					empty = archiveFixtureEntry{name: "empty/", mode: os.ModeDir | 0755, kind: tar.TypeDir}
				}
				for len(entries) < defaultArchiveLimits.entries {
					entries = append(entries, empty)
				}
				inst := &Installer{}
				if _, err := inst.extract(archiveFixture(t, format, entries), t.TempDir(), "engine", format); err != nil {
					t.Fatalf("exact production entry count: %v", err)
				}
				entries = append(entries, empty)
				dest := t.TempDir()
				if _, err := inst.extract(archiveFixture(t, format, entries), dest, "engine", format); !errors.Is(err, ErrArchiveLimit) {
					t.Fatalf("production entry count plus one: %v", err)
				}
				assertArchiveEmpty(t, dest)
			})
		}
	}
}

func TestArchiveRefusalDoesNotRegister(t *testing.T) {
	bad := []struct {
		name string
		zip  os.FileMode
		tar  byte
	}{
		{"symlink", os.ModeSymlink | 0777, tar.TypeSymlink},
		{"hardlink", os.ModeSymlink | 0777, tar.TypeLink},
		{"fifo", os.ModeNamedPipe | 0600, tar.TypeFifo},
		{"device", os.ModeDevice | os.ModeCharDevice | 0600, tar.TypeChar},
		{"block", os.ModeDevice | 0600, tar.TypeBlock},
		{"socket", os.ModeSocket | 0600, 's'},
		{"over-limit", 0, tar.TypeReg},
	}
	for _, format := range []string{"zip", "tar", "tar.gz"} {
		for _, tc := range bad {
			// ZIP has no hardlink entry type; tar exercises actual hardlinks.
			if format == "zip" && tc.name == "hardlink" {
				continue
			}
			t.Run(format+"/"+tc.name, func(t *testing.T) {
				inst := &Installer{installDir: t.TempDir()}
				dest := filepath.Join(inst.installDir, "test-engine")
				if err := os.Mkdir(dest, 0755); err != nil {
					t.Fatal(err)
				}
				entry := archiveFixtureEntry{name: "../../outside", mode: tc.zip, kind: tc.tar}
				if tc.name == "over-limit" {
					entry = archiveFixtureEntry{name: "huge", body: strings.Repeat("x", 65)}
				}
				entries := []archiveFixtureEntry{
					{name: "config.toml", body: "ID = 'injected'\nName = 'Injected'\n"},
					{name: "engine", body: "uciok\n"}, entry,
				}
				path, err := extractArchive(archiveFixture(t, format, entries), dest, "engine", format,
					archiveLimits{entryBytes: 64, totalBytes: 128, entries: 4})
				if err == nil || path != "" {
					t.Fatalf("unsafe archive accepted: %q, %v", path, err)
				}
				assertArchiveEmpty(t, dest)
				if got, err := inst.ListInstalled(); err != nil || len(got) != 0 {
					t.Fatalf("partially registered engine: %v, %v", got, err)
				}
				if _, err := inst.GetInstalled("test-engine"); !errors.Is(err, ErrEngineNotFound) {
					t.Fatalf("partial config: %v", err)
				}
			})
		}
	}
}

func TestArchiveZIPSpecialDirectoryRefusal(t *testing.T) {
	for _, tc := range []struct {
		name string
		mode os.FileMode
	}{
		{"symlink", os.ModeSymlink | 0777},
		{"fifo", os.ModeNamedPipe | 0600},
		{"socket", os.ModeSocket | 0600},
		{"device", os.ModeDevice | os.ModeCharDevice | 0600},
	} {
		t.Run(tc.name, func(t *testing.T) {
			inst := &Installer{installDir: t.TempDir()}
			dest := filepath.Join(inst.installDir, "test-engine")
			if err := os.Mkdir(dest, 0755); err != nil {
				t.Fatal(err)
			}
			archive := archiveFixture(t, "zip", []archiveFixtureEntry{
				{name: "config.toml", body: "ID = 'injected'\nName = 'Injected'\n"},
				{name: "engine", body: "uciok\n"},
				{name: "special/", mode: tc.mode},
			})
			zr, err := zip.OpenReader(archive)
			if err != nil {
				t.Fatal(err)
			}
			mode := zr.File[2].Mode()
			if err := zr.Close(); err != nil {
				t.Fatal(err)
			}
			if !mode.IsDir() || mode.Type() != tc.mode.Type()|os.ModeDir {
				t.Fatalf("fixture lost special type on directory: %v", mode)
			}
			path, err := extractArchive(archive, dest, "engine", "zip", archiveLimits{64, 128, 4})
			if !errors.Is(err, ErrInvalidArchive) || path != "" {
				t.Fatalf("special directory accepted: %q, %v", path, err)
			}
			assertArchiveEmpty(t, dest)
			if got, err := inst.ListInstalled(); err != nil || len(got) != 0 {
				t.Fatalf("partially registered engine: %v, %v", got, err)
			}
			if _, err := inst.GetInstalled("test-engine"); !errors.Is(err, ErrEngineNotFound) {
				t.Fatalf("partial config: %v", err)
			}
		})
	}
}

func TestArchiveRefusalPreservesInstalledEngine(t *testing.T) {
	for _, format := range []string{"zip", "tar", "tar.gz"} {
		t.Run(format, func(t *testing.T) {
			inst := &Installer{installDir: t.TempDir()}
			dest := filepath.Join(inst.installDir, "existing")
			if err := os.Mkdir(dest, 0755); err != nil {
				t.Fatal(err)
			}
			config := filepath.Join(dest, "config.toml")
			if err := inst.saveConfig(config, &InstalledEngine{ID: "existing", Name: "Original"}); err != nil {
				t.Fatal(err)
			}
			before, err := os.ReadFile(config)
			if err != nil {
				t.Fatal(err)
			}
			entries := []archiveFixtureEntry{{name: "config.toml", body: "ID = 'forged'"}, {name: "engine", body: strings.Repeat("x", 65)}}
			if _, err := extractArchive(archiveFixture(t, format, entries), dest, "engine", format, archiveLimits{64, 128, 4}); !errors.Is(err, ErrArchiveLimit) {
				t.Fatalf("expected refusal: %v", err)
			}
			after, err := os.ReadFile(config)
			if err != nil || !bytes.Equal(before, after) {
				t.Fatalf("existing registration changed: %q, %v", after, err)
			}
			if got, err := inst.ListInstalled(); err != nil || len(got) != 1 || got[0].Name != "Original" {
				t.Fatalf("existing registration: %v, %v", got, err)
			}
		})
	}
}

func TestArchiveDishonestSizes(t *testing.T) {
	for _, size := range []uint32{0, 1, 63, 65, math.MaxUint32} {
		t.Run(fmt.Sprintf("zip/declared-%d", size), func(t *testing.T) {
			path := archiveFixture(t, "zip", []archiveFixtureEntry{{name: "engine", body: strings.Repeat("x", 64)}})
			data, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			offset := bytes.Index(data, []byte("PK\x01\x02"))
			if offset < 0 {
				t.Fatal("missing central directory")
			}
			binary.LittleEndian.PutUint32(data[offset+24:], size)
			if err := os.WriteFile(path, data, 0600); err != nil {
				t.Fatal(err)
			}
			dest := t.TempDir()
			if _, err := extractArchive(path, dest, "engine", "zip", archiveLimits{64, 128, 4}); err == nil {
				t.Fatal("dishonest zip size accepted")
			}
			assertArchiveEmpty(t, dest)
		})
	}
	for _, format := range []string{"tar", "tar.gz"} {
		for _, size := range []int64{64, 65, math.MaxInt64} {
			t.Run(fmt.Sprintf("%s/declared-%d", format, size), func(t *testing.T) {
				var buf bytes.Buffer
				tw := tar.NewWriter(&buf)
				if err := tw.WriteHeader(&tar.Header{Name: "engine", Mode: 0755, Size: size}); err != nil {
					t.Fatal(err)
				}
				// Deliberately omit all but one payload byte, and all padding.
				buf.WriteByte('x')
				data := buf.Bytes()
				if format == "tar.gz" {
					var compressed bytes.Buffer
					gz := gzip.NewWriter(&compressed)
					if _, err := gz.Write(data); err != nil {
						t.Fatal(err)
					}
					if err := gz.Close(); err != nil {
						t.Fatal(err)
					}
					data = compressed.Bytes()
				}
				path := filepath.Join(t.TempDir(), "dishonest")
				if err := os.WriteFile(path, data, 0600); err != nil {
					t.Fatal(err)
				}
				dest := t.TempDir()
				if _, err := extractArchive(path, dest, "engine", format, archiveLimits{64, 128, 4}); err == nil {
					t.Fatal("dishonest tar size accepted")
				}
				assertArchiveEmpty(t, dest)
			})
		}
	}
}

func TestArchiveBoundedCopy(t *testing.T) {
	var out bytes.Buffer
	if err := copyArchiveEntry(&out, strings.NewReader(strings.Repeat("x", 100)), 8); !errors.Is(err, ErrInvalidArchive) {
		t.Fatalf("overrun: %v", err)
	}
	if out.Len() != 8 {
		t.Fatalf("wrote %d bytes past declared size", out.Len())
	}
}

func TestArchiveTarMetadataBudget(t *testing.T) {
	var buf bytes.Buffer
	tw := tar.NewWriter(&buf)
	if err := tw.WriteHeader(&tar.Header{Typeflag: tar.TypeXGlobalHeader, PAXRecords: map[string]string{"comment": strings.Repeat("x", 10000)}}); err != nil {
		t.Fatal(err)
	}
	if err := tw.Close(); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(t.TempDir(), "metadata.tar")
	if err := os.WriteFile(path, buf.Bytes(), 0600); err != nil {
		t.Fatal(err)
	}
	dest := t.TempDir()
	if _, err := extractArchive(path, dest, "engine", "tar", archiveLimits{8, 16, 2}); !errors.Is(err, ErrArchiveLimit) {
		t.Fatalf("unbounded metadata: %v", err)
	}
	assertArchiveEmpty(t, dest)
}

func TestArchiveValidEngineAndSelection(t *testing.T) {
	for _, format := range []string{"zip", "tar", "tar.gz", "tgz"} {
		t.Run(format, func(t *testing.T) {
			parent := t.TempDir()
			outside := filepath.Join(parent, "outside")
			if err := os.Mkdir(outside, 0755); err != nil {
				t.Fatal(err)
			}
			dest := filepath.Join(parent, "dest")
			if err := os.Mkdir(dest, 0755); err != nil {
				t.Fatal(err)
			}
			if err := os.Symlink(outside, filepath.Join(dest, "release")); err != nil {
				t.Fatal(err)
			}
			body := "#!/bin/sh\nwhile read line; do case $line in uci) echo uciok;; quit) exit;; esac; done\n"
			entries := []archiveFixtureEntry{
				{name: "../outside/escaped", body: "bad"},
				{name: filepath.Join(outside, "absolute"), body: "bad"},
				{name: "engine", body: "first match"},
				{name: "release/my-engine", body: body},
				{name: "release/network", body: "small network"},
			}
			inst := &Installer{}
			path, err := inst.extract(archiveFixture(t, format, entries), dest, "engine", format)
			if err != nil {
				t.Fatal(err)
			}
			if got, err := os.ReadFile(path); err != nil || string(got) != body {
				t.Fatalf("last suffix match: %q, %v", got, err)
			}
			if _, err := os.Stat(filepath.Join(filepath.Dir(path), "network")); err != nil {
				t.Fatalf("lost companion file: %v", err)
			}
			assertArchiveEmpty(t, outside)
		})
	}
}
