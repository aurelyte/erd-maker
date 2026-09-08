# ERD Maker

An interactive Entity Relationship Diagram (ERD) builder that renders database schemas using Crow's Foot notation. It provides a blank canvas to construct, configure, and inspect relational schemas directly in the browser.

Built with React, TypeScript, Vite, and Tailwind CSS.

---

## Features

- **Entity Management**: Define entities, mark weak entities, and configure attributes with data types and constraints.
- **Attributes & Keys**:
  - Primary Key (`PK` badge, underlined)
  - Foreign Key (`FK` badge, target reference)
  - Unique Constraint (`U` badge)
  - Composite Key support (`part of PK` flag)
- **Relationships**:
  - Crow's Foot notation markers (Exactly one `|`, Zero or many `0..<`)
  - Identifying relationships (rendered with double line)
  - Inline relationship labels
- **Interactive Canvas**: Drag and drop entities with dynamic connector recalculation.
- **Canvas Reset**: Clear all entities and relationships to return to a blank canvas.

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or pnpm

### Installation & Development

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
```

---

## Usage

1. **Add Entity**: Click **Add entity** to create an entity. Enter the entity name, toggle whether it is a weak entity, and add attributes with their respective key constraints.
2. **Add Relationship**: Click **Add relationship** (requires at least two entities). Select the parent and child entities, specify cardinalities for each end, add a label, and mark if the relationship is identifying.
3. **Move Entities**: Drag any entity card by its header to position it on the canvas. Connected relationship lines update automatically.
4. **Edit / Remove**:
   - Click the pencil or trash icon on an entity card header to edit attributes or delete the entity.
   - Click directly on a relationship connector line to edit or delete the relationship.
5. **Reset Canvas**: Click **Reset** to clear all entities and relationships.

---

## Project Structure

```
src/
├── app/
│   ├── App.tsx                       # Main application shell
│   └── components/
│       ├── erd/
│       │   ├── ErdBuilder.tsx        # Canvas state, toolbar, and dialog managers
│       │   ├── ErdDiagram.tsx        # Canvas rendering, SVG layer, and notation legend
│       │   ├── EntityCard.tsx        # Draggable entity card component
│       │   ├── CrowsFootConnector.tsx# SVG Crow's Foot connector lines and markers
│       │   ├── EntityEditor.tsx      # Entity creation and editing modal
│       │   ├── RelationshipEditor.tsx# Relationship configuration modal
│       │   └── entity-data.ts        # Type definitions and geometry calculation helpers
│       └── ui/                       # Base UI component primitives
├── styles/                           # Tailwind CSS and theme configuration
└── main.tsx                          # Application entry point
```

---

## Acknowledgements

- UI primitives based on [shadcn/ui](https://ui.shadcn.com/) (licensed under MIT).

---

## License

This project is licensed under the [MIT License](LICENSE).

