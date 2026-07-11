# ERD Maker

An interactive **Entity Relationship Diagram** builder that renders database schemas
using **Crow's Foot notation**. It ships preloaded with the `midnight_meridian`
schema (a small point-of-sale database) and lets you edit it — or build your own
diagram from scratch — right in the browser.

Built with **React**, **TypeScript**, and **Tailwind CSS**.

![ERD Maker](src/imports/_14B054B5-5B7A-40F1-9B7B-030318CFB3C0_.png)

---

## What is this?

A visual tool for designing and documenting relational database schemas. Each entity
is drawn as a table with its attributes; keys and relationships are marked with
standard ERD conventions:

- **Primary keys** — key icon, underlined, `PK` badge
- **Foreign keys** — link icon, `FK` badge (with the referenced `TABLE.id`)
- **Unique attributes** — `U` badge
- **Weak entities** — dashed double outline
- **Relationships** — Crow's Foot connectors that auto-route between boxes:
  - `|` = exactly one
  - `○<` = zero or many
  - a **double line** marks an *identifying* relationship

Everything is data-driven and lives in React state, so edits update the diagram
instantly.

---

## How to use it

### Run locally

> Requires [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev
```

Then open the URL printed in the terminal.

### Build a diagram

- **Drag** any entity by its header to reposition it. Connectors follow automatically.
- **Add entity** — opens a form to set the entity name, mark it as a *weak entity*,
  and add attributes. For each attribute you can choose its kind
  (Attribute / Primary key / Foreign key / Unique), point a foreign key at a
  `TABLE.id`, and toggle *part of PK* for composite keys.
- **Add relationship** — pick the two entities, give it a label, set each side's
  cardinality (exactly one / zero or many), and optionally mark it as an
  *identifying* relationship (rendered as a double line).
- **Edit / delete** — use the pencil and trash icons on an entity's header, or
  click any relationship line to edit or remove it.
- **Reset** — restores the original `midnight_meridian` schema.

---

## Project structure

```
src/app/
├─ App.tsx                          # entry point → renders <ErdBuilder />
└─ components/erd/
   ├─ ErdBuilder.tsx                # owns state, toolbar, and dialogs
   ├─ ErdDiagram.tsx                # canvas + legend
   ├─ EntityCard.tsx                # a draggable entity box
   ├─ CrowsFootConnector.tsx        # SVG relationship connectors
   ├─ EntityEditor.tsx              # add / edit entity dialog
   ├─ RelationshipEditor.tsx        # add / edit relationship dialog
   └─ entity-data.ts               # types, seed schema, and geometry helpers
```

The seed schema and its relationships are defined in `entity-data.ts` — edit that
file to change the starting diagram.
