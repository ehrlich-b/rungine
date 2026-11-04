package main

import (
	"embed"
	"io/fs"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	// Prefer built frontend assets; the checkout placeholder remains available otherwise.
	assetDir := "frontend/dist"
	if _, err := fs.Stat(assets, "frontend/dist/build/index.html"); err == nil {
		assetDir += "/build"
	}
	frontend, err := fs.Sub(assets, assetDir)
	if err != nil {
		panic(err)
	}

	// Create an instance of the app structure
	app := NewApp()

	// Create application with options
	err = wails.Run(&options.App{
		Title:     "Rungine",
		Width:     1180,
		Height:    820,
		MinWidth:  640,
		MinHeight: 540,
		AssetServer: &assetserver.Options{
			Assets: frontend,
		},
		BackgroundColour: &options.RGBA{R: 27, G: 38, B: 54, A: 1},
		OnStartup:        app.startup,
		OnShutdown:       app.shutdown,
		Bind: []interface{}{
			app,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
