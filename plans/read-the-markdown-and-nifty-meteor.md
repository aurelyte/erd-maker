# Plan: Render the `midnight_meridian` ERD as a static diagram

## Context
The user attached `src/imports/midnight_meridian_ERD_prompt.md`, an ERD specification for a
POS-style database (`midnight_meridian`), and asked to "read the markdown and proceed."
The intent is to visualize that schema as a clean, static Entity Relationship Diagram using
Crow's Foot notation. The app is currently an empty shell (`src/app/App.tsx`). No `@make-kits`
design system is present; the project ships shadcn-style Radix UI wrappers plus `lucide-react`
and `motion`.

The diagram must faithfully represent the spec — 4 entities, their PK/FK/attributes, and only
the relationships explicitly listed — without inventing any relationships.

## What to build
A single-screen, responsive ERD diagram with a titled header and a legend, rendered as a
static (non-interactive) layout matching the spec's recommended arrangement:

```
              USERS
             /     \
      TRANSACTIONS  RETURNS   (identifying, double line)
              ╚══════╝
   PRODUCTS (standalone)
```

### Entities (source of truth = the markdown)
- **USERS** — PK `id`; attrs: username (unique), password_hash, full_name, role, is_active, created_at, updated_at
- **PRODUCTS** — PK `id`; attrs: name, brand, model_type, price, discount_percent, stock, warranty_months, category_id, is_active, created_at, updated_at. Standalone (no FK).
- **TRANSACTIONS** — PK `id`; FK `cashier_id → USERS.id`; attrs: transaction_number (unique), customer_name, subtotal, discount_percent, discount_amount, tax_percent, tax_amount, total_amount, payment_amount, change_amount, status, notes, items (JSONB), created_at
- **RETURNS** — **weak entity**; composite PK (`transaction_id`, `return_number`); FKs `transaction_id → TRANSACTIONS.id`, `processed_by → USERS.id`; attrs: return_reason, return_type, total_refund_amount, status, notes, items (JSONB), created_at

### Relationships
- USERS (1) ──< (0..*) TRANSACTIONS — "Processes"
- USERS (1) ──< (0..*) RETURNS — "Processes Return"
- TRANSACTIONS (1) ══< (0..*) RETURNS — **identifying** relationship, drawn as a double/solid line

### Notation rules to honor
- Crow's Foot endpoints: "one" (single bar `|`) on parent side, "zero-or-many" (circle + crow's foot) on child side.
- PK rows: key icon + underline/bold; FK rows: labeled `FK`; unique attrs: labeled `U`.
- RETURNS drawn as a **weak entity**: double-outline box.
- Identifying relationship (TRANSACTIONS→RETURNS): **double line**.
- PRODUCTS placed separately (no connectors).
- Minimal line crossings.

## Files
- **`src/app/App.tsx`** (edit) — page shell: header/title (`Midnight Meridian — ERD`), the diagram container, and the legend. Renders `<ErdDiagram />`.
- **`src/app/components/erd/entity-data.ts`** (new) — typed data model of the 4 entities + relationships, transcribed exactly from the markdown. Single source of truth so the diagram is data-driven.
- **`src/app/components/erd/EntityCard.tsx`** (new) — renders one entity box: title bar, attribute rows with PK/FK/U badges, weak-entity double-border variant.
- **`src/app/components/erd/CrowsFootConnector.tsx`** (new) — SVG connector between two entities drawing the correct Crow's Foot endpoints; supports `identifying` (double-line) variant and a relationship label.
- **`src/app/components/erd/ErdDiagram.tsx`** (new) — absolute-positioned layout of the entity cards on a relative canvas, plus an SVG overlay (`position:absolute; inset:0`) drawing the three connectors between fixed anchor points. Includes the legend (weak entity, identifying relationship, PK/FK/U, cardinality symbols).

## Approach notes
- Use fixed pixel coordinates for entity boxes on a sized canvas (e.g. ~1100×760) wrapped in a
  container that scales/scrolls on small screens (`overflow-auto`, or a CSS scale transform).
  Static layout means anchor points are known constants, so connectors are simple SVG paths.
- Reuse existing UI primitives where natural: `Badge` (`src/app/components/ui/badge.tsx`) for
  PK/FK/U tags, `Card`/`Separator` optional. Icons from `lucide-react` (e.g. `KeyRound`, `Link2`).
- Use theme tokens from `src/styles/theme.css` (`--border`, `--card`, `--muted-foreground`,
  a chart color for the identifying relationship) — no raw hex scattered around.
- Do NOT follow Tailwind font-size/weight/line-height rules unless styling requires; rely on
  theme defaults per project guidance.
- Data-driven: `ErdDiagram` maps over `entity-data.ts`; only the three specified relationships
  are declared — no invented ones.

## Verification
- App renders with no console/build errors in the running dev server (do not run `vite build`).
- Visually confirm via the preview surface / screenshot: four entity boxes present; RETURNS
  has a double border; TRANSACTIONS→RETURNS link is a double line; USERS→TRANSACTIONS and
  USERS→RETURNS are single lines with correct Crow's Foot ends (one on USERS side, many on the
  child side); PRODUCTS stands alone; PK/FK/unique markers match the markdown exactly.
- Responsive check: container scrolls/scales gracefully at narrow widths.
