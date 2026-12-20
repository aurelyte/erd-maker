// Command wasm exposes a single synchronous editor per browser tab.
package main

import (
	"encoding/json"
	"syscall/js"

	"github.com/zenzenzennova/erd-maker/internal/diagram"
)

func main() {
	var editor diagram.Editor
	dispatch := js.FuncOf(func(_ js.Value, args []js.Value) any {
		var command diagram.Command
		if len(args) != 1 || json.Unmarshal([]byte(args[0].String()), &command) != nil {
			return js.Global().Get("Error").New("Invalid diagram command")
		}
		view, err := editor.Apply(command)
		if err != nil {
			return js.Global().Get("Error").New(err.Error())
		}
		result, err := json.Marshal(view)
		if err != nil {
			return js.Global().Get("Error").New(err.Error())
		}
		return string(result)
	})
	js.Global().Set("editDiagram", dispatch)
	select {}
}
