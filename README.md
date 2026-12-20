# ERD Maker

Build entity relationship diagrams in your browser using Crow's Foot notation. Start with a blank canvas or choose **Load example** to explore a small order schema. Your diagram lives in the current tab and is cleared when you reload.

## Run locally

Install Go 1.24 or newer and run the following command from the repository root.

```sh
go run .
```

Open [localhost:8080](http://127.0.0.1:8080). Restart the command to rebuild after edits. Use `go run . -addr 127.0.0.1:9000` to select a different port.

## Build and test

```sh
go test ./...
go vet ./...
GOOS=js GOARCH=wasm go vet ./cmd/wasm
go run . -build
```

The build writes a static site to `build/`. Deploy its contents together over HTTPS, with `application/wasm` as the MIME type for `.wasm`. Enable compression on the host to reduce the initial download. Opening the HTML file directly from disk will prevent the browser from loading the module.

The project uses only Go's standard library and native browser APIs. The Go package in `internal/diagram` manages the schema, validation, undo history, layout and connector geometry. The WebAssembly entry point in `cmd/wasm` runs that code inside the browser. HTML, CSS and JavaScript in `web/` handle forms, pointer input and SVG rendering. The local server only serves static files.

## Using the editor

- **Add entity** opens an editor for the entity name, weak status and attributes. Each attribute can have a data type and a primary key (PK), foreign key (FK) or unique (U) constraint. Enter foreign references as text, such as `Customers.id`. Select **Part of PK** to include an attribute in a composite key.
- **Add relationship** becomes available with two entities. Choose the parent and child, a label and the cardinality at each end. A bar means exactly one. A circle with a crow's foot means zero or many. An identifying relationship uses a double line.
- Drag a card header to move it or drag the background to pan. Use **+**, **−**, the zoom percentage and **Fit to view** to adjust the view.
- Use the pencil or trash icon to edit or delete an entity. Removing an entity also removes its relationships. Click a connector or its label to edit or delete that relationship.
- **Reset** clears the canvas. Undo and redo are available from the toolbar and with Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z.

## License

[MIT](LICENSE)
