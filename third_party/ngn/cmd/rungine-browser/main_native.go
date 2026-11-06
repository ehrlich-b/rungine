//go:build !js

// Native protocol reference for browser adapter checks.
package main

import (
	"github.com/ehrlich-b/ngn/engine"
	"os"
)

func main() {
	uci := engine.NewUCIEngine()
	if err := uci.ConfigureEmbeddedNNUEStartup(); err != nil {
		panic(err)
	}
	uci.Run(os.Stdin, os.Stdout)
}
