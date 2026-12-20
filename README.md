# ERD Maker

[Open ERD Maker](https://erd-maker.pages.dev/)

Design entity relationship diagrams in your browser using Crow's Foot notation. Start with a blank canvas or select **Load example** to explore how customers, orders, and order items fit together.

![ERD Maker showing the EN/ID switch, three connected entities, and the Export PNG button](docs/erd-maker.png)

[View the example diagram exported as a PNG](docs/orders.png)

## Run locally

Install Go 1.24 or newer and run this command from the repository root.

```sh
go run .
```

Open [the editor on localhost](http://127.0.0.1:8080). Restart the command to rebuild after source changes. To choose another port, use `go run . -addr 127.0.0.1:9000`.

The app uses Go's standard library and native browser APIs. Go is the only build dependency.

## Using the editor

The editor starts in English. Select **ID** for Bahasa Indonesia or **EN** for English. The browser remembers your choice when local storage is available.

Switching languages keeps your diagram, view, and undo history intact. **Load example** uses the selected language for the new schema. Existing names and relationship labels stay as written.

| Action | How it works |
| --- | --- |
| Create an entity | Select **Add entity**, enter a name, and add attributes with optional data types. Mark a weak entity to give it a dashed outline. |
| Define keys | Choose primary key (PK), foreign key (FK), or unique (U). Enter foreign references such as `Customers.id`. Use **Part of PK** for composite keys. |
| Connect entities | With at least two entities, select **Add relationship**. Choose a parent, child, label, and cardinality at each end. A bar means exactly one. A circle with a crow's foot means zero or many. Identifying relationships use a double line. |
| Arrange the diagram | Drag a card header to move it. Drag the background to pan. Use **+** and **−** to zoom, the percentage to return to 100%, or **Fit to view** to see the whole diagram. |
| Edit or delete | Use a card's pencil or trash icon. Deleting an entity also removes its relationships. Select a connector or its label to edit or delete that relationship. |
| Undo or redo | Use the toolbar, **Ctrl/Cmd+Z** to undo, or **Ctrl/Cmd+Shift+Z** to redo. **Reset** clears the canvas and can also be undone. |

On narrow screens the editor places new entities in a single column. Tap **Legend** in the footer to see the notation guide.

## Export a PNG

Select **Export PNG** in the toolbar to download `erd.png`. On small phones, tap the download icon. Export becomes available after you add the first entity.

The image includes the entire diagram on a white background, even when cards are outside your current view. The grid, editing controls, and **by aurelyte** footer stay in the editor. The browser renders at 2× resolution when possible and scales large diagrams down to fit within 8,192 pixels per side and 16 megapixels total.

**Reloading or closing the tab clears your work.** The diagram and undo history live in browser memory. PNG export saves an image for sharing, and the editor cannot reopen it as an editable diagram.

## Build and test

```sh
go test ./...
go vet ./...
GOOS=js GOARCH=wasm go vet ./cmd/wasm
go run . -build
```

The build writes a static site to `build/`. Deploy the contents together over HTTPS and serve `.wasm` files as `application/wasm`. Enable compression on the host to reduce the initial download. Use a web server to load the WebAssembly module.

## Project structure

- [internal/diagram](internal/diagram) contains the Go model, validation, undo history, card placement, connector geometry, and tests.
- [cmd/wasm](cmd/wasm) runs the diagram engine in the browser through WebAssembly.
- [web](web) contains the HTML, CSS, and JavaScript for the editors, pointer controls, SVG connectors, and local PNG export.
- [main.go](main.go) builds the site and serves static files locally. Diagram data stays in the browser.

## License

[MIT](LICENSE)
