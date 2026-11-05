//go:build js && wasm

package main

import (
	"fmt"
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
		if err := a.command(args[0].String()); err != nil {
			return fmt.Sprint(err)
		}
		return nil
	}))
	js.Global().Set("ngnStop", js.FuncOf(func(_ js.Value, args []js.Value) any { a.searcher.RequestStop(); return nil }))
	js.Global().Set("ngnCooperative", js.FuncOf(func(_ js.Value, args []js.Value) any { cooperative = args[0].Bool(); return nil }))
	select {}
}
