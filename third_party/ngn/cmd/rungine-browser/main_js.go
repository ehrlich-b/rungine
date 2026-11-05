//go:build js && wasm

package main

import (
	"fmt"
	"strings"
	"syscall/js"
	"time"
)

func main() {
	var cooperative bool
	a, err := newAdapter(func(line string) { js.Global().Call("postMessage", line) }, func() {
		if cooperative {
			time.Sleep(time.Millisecond)
		}
	})
	if err != nil {
		panic(err)
	}
	js.Global().Set("ngnCommand", js.FuncOf(func(_ js.Value, args []js.Value) any {
		command := args[0].String()
		words := strings.Fields(command)
		if cooperative && len(words) > 0 && words[0] == "go" {
			// Return from the JS callback before searching. A sleeping goroutine
			// can yield to browser messages; a blocked js.Func callback cannot.
			go func() {
				if err := a.command(command); err != nil {
					a.emit("info string " + fmt.Sprint(err))
					a.emit("bestmove 0000")
				}
			}()
			return nil
		}
		if err := a.command(command); err != nil {
			return fmt.Sprint(err)
		}
		return nil
	}))
	js.Global().Set("ngnStop", js.FuncOf(func(_ js.Value, args []js.Value) any { a.searcher.RequestStop(); return nil }))
	js.Global().Set("ngnCooperative", js.FuncOf(func(_ js.Value, args []js.Value) any { cooperative = args[0].Bool(); return nil }))
	select {}
}
