package pgn

import (
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"rungine/internal/chess"
)

type corpusFailure struct {
	File  string `json:"file"`
	Game  int    `json:"game"` // One-based index within the file.
	Error string `json:"error"`
}

type corpusFile struct {
	File     string `json:"file"`
	SHA256   string `json:"sha256"`
	Games    int    `json:"games"`
	Replayed int    `json:"replayed"`
}

type corpusGame struct {
	File        string       `json:"file"`
	Game        int          `json:"game"`
	Plies       int          `json:"plies"`
	Termination string       `json:"termination"`
	Reason      chess.Reason `json:"reason"`
	FEN         string       `json:"fen"`
}

// The corpus is distributed separately. By default, replay games 300, 600,
// etc. in each file; PGN_ALL=1 selects every game for a longer run.
// Every game is parsed in either mode so syntax failures cannot be sampled out.
func TestCorpusReplay(t *testing.T) {
	dir := os.Getenv("PGN_CORPUS")
	if dir == "" {
		t.Skip("set PGN_CORPUS to the pinned night directory")
	}
	mode := os.Getenv("PGN_ALL")
	if mode != "" && mode != "1" {
		t.Fatal("PGN_ALL must be unset or 1")
	}
	if os.Getenv("PGN_LIMIT") != "" {
		t.Fatal("PGN_LIMIT is no longer supported; use the fixed sample or PGN_ALL=1")
	}
	manifest, err := os.ReadFile("testdata/corpus-manifest.json")
	if err != nil {
		t.Fatal(err)
	}
	var pinned []corpusFile
	if err := json.Unmarshal(manifest, &pinned); err != nil {
		t.Fatal(err)
	}
	expected := make(map[string]corpusFile, len(pinned))
	for _, file := range pinned {
		expected[file.File] = file
	}
	started := time.Now()
	report := struct {
		Mode           string          `json:"mode"`
		Stride         int             `json:"stride"`
		Parsed         int             `json:"parsed"`
		Replayed       int             `json:"replayed"`
		Plies          int             `json:"plies"`
		TerminalChecks int             `json:"terminal_checks"`
		ElapsedSeconds float64         `json:"elapsed_seconds"`
		Files          []corpusFile    `json:"files"`
		Games          []corpusGame    `json:"games"`
		Failures       []corpusFailure `json:"failures"`
	}{Mode: "sample", Stride: 300, Files: []corpusFile{}, Games: []corpusGame{}, Failures: []corpusFailure{}}
	if mode == "1" {
		report.Mode, report.Stride = "all", 1
	}
	err = filepath.WalkDir(dir, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() || entry.Name() != "games.pgn" {
			return nil
		}
		name, err := filepath.Rel(dir, path)
		if err != nil {
			return err
		}
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		file := corpusFile{File: filepath.ToSlash(name), SHA256: fmt.Sprintf("%x", sha256.Sum256(data))}
		p := NewParser(bytes.NewReader(data))
		for index := 1; ; index++ {
			tok, err := p.tokenizer.Peek()
			if err != nil {
				report.Failures = append(report.Failures, corpusFailure{file.File, index, err.Error()})
				break
			}
			if tok.Type == TokenEOF {
				break
			}
			game, err := p.ParseGame()
			if err != nil {
				report.Failures = append(report.Failures, corpusFailure{file.File, index, err.Error()})
				break
			}
			file.Games++
			report.Parsed++
			if index%report.Stride != 0 {
				continue
			}
			file.Replayed++
			report.Replayed++
			board, err := chess.NewReplay(game.Tags["FEN"])
			plies := 0
			if err == nil {
				for node := game.Moves.Next; node != nil; node = node.Next {
					if err = board.PushSAN(node.Move); err != nil {
						err = fmt.Errorf("ply %d %s: %w", plies+1, node.Move, err)
						break
					}
					plies++
				}
			}
			termination := strings.ToLower(strings.TrimSpace(game.Tags["Termination"]))
			if err == nil && (termination == "checkmate" || termination == "stalemate") {
				report.TerminalChecks++
				if string(board.Reason()) != termination {
					err = fmt.Errorf("termination %s, got %s", termination, board.Reason())
				}
			}
			if err != nil {
				report.Failures = append(report.Failures, corpusFailure{file.File, index, err.Error()})
			}
			record := corpusGame{File: file.File, Game: index, Plies: plies, Termination: termination}
			if board != nil {
				record.Reason, record.FEN = board.Reason(), board.FEN()
			}
			report.Games = append(report.Games, record)
			report.Plies += plies
		}
		want, ok := expected[file.File]
		if !ok || file.SHA256 != want.SHA256 || file.Games != want.Games {
			t.Errorf("corpus input differs from pinned manifest: %s sha256=%s games=%d", file.File, file.SHA256, file.Games)
		}
		report.Files = append(report.Files, file)
		return nil
	})
	if err != nil {
		t.Error(err)
	}
	report.ElapsedSeconds = time.Since(started).Seconds()
	data, marshalErr := json.MarshalIndent(report, "", "  ")
	if marshalErr != nil {
		t.Fatal(marshalErr)
	}
	if output := os.Getenv("PGN_REPORT"); output != "" {
		if err := os.WriteFile(output, append(data, '\n'), 0644); err != nil {
			t.Fatal(err)
		}
	}
	t.Logf("%s: parsed=%d replayed=%d plies=%d terminal checks=%d failures=%d elapsed=%.3fs",
		report.Mode, report.Parsed, report.Replayed, report.Plies, report.TerminalChecks, len(report.Failures), report.ElapsedSeconds)
	for _, failure := range report.Failures {
		t.Errorf("%s game %d: %s", failure.File, failure.Game, failure.Error)
	}
	if len(report.Files) != 18 || report.Parsed != 30207 || report.Replayed == 0 {
		t.Errorf("incomplete corpus: files=%d parsed=%d replayed=%d", len(report.Files), report.Parsed, report.Replayed)
	}
	if mode == "" && report.ElapsedSeconds >= 60 {
		t.Error("sample replay exceeded 60 seconds")
	}
}

func BenchmarkCorpusParse(b *testing.B) {
	dir := os.Getenv("PGN_CORPUS")
	if dir == "" {
		b.Skip("set PGN_CORPUS")
	}
	var paths []string
	if err := filepath.WalkDir(dir, func(path string, e os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !e.IsDir() && e.Name() == "games.pgn" {
			paths = append(paths, path)
		}
		return nil
	}); err != nil {
		b.Fatal(err)
	}
	var inputs [][]byte
	for _, path := range paths {
		data, err := os.ReadFile(path)
		if err != nil {
			b.Fatal(err)
		}
		inputs = append(inputs, data)
	}
	if len(inputs) == 0 {
		b.Fatal("empty corpus")
	}
	b.ResetTimer()
	games := 0
	for i := 0; i < b.N; i++ {
		for _, data := range inputs {
			p := NewParser(bytes.NewReader(data))
			for {
				tok, err := p.tokenizer.Peek()
				if err != nil {
					b.Fatal(err)
				}
				if tok.Type == TokenEOF {
					break
				}
				if _, err = p.ParseGame(); err != nil {
					b.Fatal(err)
				}
				games++
			}
		}
	}
	b.ReportMetric(float64(games)/b.Elapsed().Seconds(), "games/s")
}
