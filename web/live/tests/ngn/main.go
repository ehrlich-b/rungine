// Native NGN adapter for the loopback acceptance fixture. Search and UCI are
// the same vendored NGN implementation used by the web engine.
package main

import (
	"github.com/ehrlich-b/ngn/engine"
	"os"
)

func main() {
	u := engine.NewUCIEngine()
	if err := u.ConfigureEmbeddedNNUEStartup(); err != nil {
		panic(err)
	}
	u.ConfigureStartupOwnBook(false)
	u.Run(os.Stdin, os.Stdout)
}
