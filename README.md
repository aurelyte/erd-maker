# ERD Maker

Build entity relationship diagrams in your browser using Crow's Foot notation. Start with a blank canvas or choose **Load example** to explore a small order schema. Your diagram lives in the current tab and is cleared when you reload.

## Development

Use Node.js and npm to run the TypeScript model and native browser UI with Vite.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the static site in `dist/`.

## Using the editor

- **Add entity** opens an editor for the entity name, weak status and attributes. Each attribute can have a data type and a primary key (PK), foreign key (FK) or unique (U) constraint. Enter foreign references as text, such as `Customers.id`. Select **Part of PK** to include an attribute in a composite key.
- **Add relationship** becomes available with two entities. Choose the parent and child, a label and the cardinality at each end. A bar means exactly one. A circle with a crow's foot means zero or many. An identifying relationship uses a double line.
- Drag a card header to move it or drag the background to pan. Use **+**, **−**, the zoom percentage and **Fit to view** to adjust the view.
- Use the pencil or trash icon to edit or delete an entity. Removing an entity also removes its relationships. Click a connector or its label to edit or delete that relationship.
- **Reset** clears the canvas. Undo and redo are available from the toolbar and with Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z.

## License

[MIT](LICENSE)
