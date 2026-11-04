package pgn

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"testing"

	"rungine/internal/chess"
)

// Corpus checks are opt-in because the pinned corpus is distributed separately.
func TestCorpusReplay(t *testing.T) {
	dir := os.Getenv("PGN_CORPUS")
	if dir == "" {
		t.Skip("set PGN_CORPUS to the pinned night directory")
	}
	limit, _ := strconv.Atoi(os.Getenv("PGN_LIMIT"))
	type failure struct {
		File  string `json:"file"`
		Game  int    `json:"game"`
		Error string `json:"error"`
	}
	report := struct {
		Files, Games int
		Failures     []failure
	}{Failures: []failure{}}
	err := filepath.WalkDir(dir, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() || entry.Name() != "games.pgn" {
			return nil
		}
		report.Files++
		f, err := os.Open(path)
		if err != nil {
			return err
		}
		defer f.Close()
		p := NewParser(f)
		for index := 1; ; index++ {
			tok, err := p.tokenizer.Peek()
			if err != nil {
				return err
			}
			if tok.Type == TokenEOF {
				break
			}
			game, err := p.ParseGame()
			if err != nil {
				report.Failures = append(report.Failures, failure{path, index, err.Error()})
				return nil
			}
			board := chess.NewGame()
			if fen := game.Tags["FEN"]; fen != "" {
				board, err = chess.FromFEN(fen)
			}
			if err == nil {
				for ply, move := range game.MainLine() {
					if err = board.PushSAN(move); err != nil {
						err = fmt.Errorf("ply %d %s: %w", ply+1, move, err)
						break
					}
				}
			}
			if err == nil && (game.Tags["Termination"] == "checkmate" || game.Tags["Termination"] == "stalemate") && string(board.Reason()) != game.Tags["Termination"] {
				err = fmt.Errorf("termination %s, got %s", game.Tags["Termination"], board.Reason())
			}
			if err != nil {
				report.Failures = append(report.Failures, failure{path, index, err.Error()})
			}
			report.Games++
			if limit > 0 && report.Games >= limit {
				return filepath.SkipAll
			}
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	data, err := json.MarshalIndent(report, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	if output := os.Getenv("PGN_REPORT"); output != "" {
		if err := os.WriteFile(output, append(data, '\n'), 0644); err != nil {
			t.Fatal(err)
		}
	}
	t.Log(string(data))
	if len(report.Failures) > 0 || (limit == 0 && (report.Files != 18 || report.Games != 30207)) {
		t.Fail()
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
