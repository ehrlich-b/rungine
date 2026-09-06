package main

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// SavePGN uses the native save dialog: downloads from a blob URL are not
// supported consistently by the embedded desktop WebView.
func (a *App) SavePGN(filename, content string) (bool, error) {
	filename = filepath.Base(filename)
	if filename == "." || filename == "" {
		filename = "game.pgn"
	}
	if !strings.HasSuffix(strings.ToLower(filename), ".pgn") {
		filename += ".pgn"
	}
	path, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title: "Save PGN", DefaultFilename: filename,
		Filters: []runtime.FileFilter{{DisplayName: "Chess games (*.pgn)", Pattern: "*.pgn"}},
	})
	if err != nil {
		return false, err
	}
	if path == "" {
		return false, nil
	}
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		return false, fmt.Errorf("save PGN: %w", err)
	}
	return true, nil
}
