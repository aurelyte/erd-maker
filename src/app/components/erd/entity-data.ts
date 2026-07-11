// Data model for the `midnight_meridian` ERD.
// Transcribed exactly from src/imports/midnight_meridian_ERD_prompt.md.
// This is the single source of truth for the diagram — do not invent
// attributes or relationships that are not present in the spec.

export type AttributeKind = "pk" | "fk" | "unique" | "normal";

export interface Attribute {
  name: string;
  kind: AttributeKind;
  /** For FK attributes: the referenced target, e.g. "USERS.id". */
  references?: string;
  /** Marks an attribute that is part of a composite primary key. */
  partialKey?: boolean;
  /** Extra hint shown after the name, e.g. "JSONB". */
  note?: string;
}

export interface Entity {
  id: string;
  name: string;
  weak?: boolean;
  /** Absolute position on the diagram canvas. */
  x: number;
  y: number;
  width: number;
  attributes: Attribute[];
}

export type Cardinality = "one" | "zero-or-many";

export interface Relationship {
  id: string;
  label: string;
  from: string; // parent entity id — "one" side
  to: string; // child entity id — "many" side
  fromCardinality: Cardinality;
  toCardinality: Cardinality;
  /** Identifying relationships (FK is part of child's PK) render as a double line. */
  identifying?: boolean;
}

// Canvas dimensions the fixed coordinates below are laid out against.
export const CANVAS_WIDTH = 1160;
export const CANVAS_HEIGHT = 980;

export const entities: Entity[] = [
  {
    id: "users",
    name: "USERS",
    x: 400,
    y: 24,
    width: 300,
    attributes: [
      { name: "id", kind: "pk" },
      { name: "username", kind: "unique" },
      { name: "password_hash", kind: "normal" },
      { name: "full_name", kind: "normal" },
      { name: "role", kind: "normal" },
      { name: "is_active", kind: "normal" },
      { name: "created_at", kind: "normal" },
      { name: "updated_at", kind: "normal" },
    ],
  },
  {
    id: "transactions",
    name: "TRANSACTIONS",
    x: 40,
    y: 440,
    width: 320,
    attributes: [
      { name: "id", kind: "pk" },
      { name: "cashier_id", kind: "fk", references: "USERS.id" },
      { name: "transaction_number", kind: "unique" },
      { name: "customer_name", kind: "normal" },
      { name: "subtotal", kind: "normal" },
      { name: "discount_percent", kind: "normal" },
      { name: "discount_amount", kind: "normal" },
      { name: "tax_percent", kind: "normal" },
      { name: "tax_amount", kind: "normal" },
      { name: "total_amount", kind: "normal" },
      { name: "payment_amount", kind: "normal" },
      { name: "change_amount", kind: "normal" },
      { name: "status", kind: "normal" },
      { name: "notes", kind: "normal" },
      { name: "items", kind: "normal", note: "JSONB" },
      { name: "created_at", kind: "normal" },
    ],
  },
  {
    id: "returns",
    name: "RETURNS",
    weak: true,
    x: 800,
    y: 440,
    width: 320,
    attributes: [
      { name: "transaction_id", kind: "fk", references: "TRANSACTIONS.id", partialKey: true },
      { name: "return_number", kind: "pk", partialKey: true },
      { name: "processed_by", kind: "fk", references: "USERS.id" },
      { name: "return_reason", kind: "normal" },
      { name: "return_type", kind: "normal" },
      { name: "total_refund_amount", kind: "normal" },
      { name: "status", kind: "normal" },
      { name: "notes", kind: "normal" },
      { name: "items", kind: "normal", note: "JSONB" },
      { name: "created_at", kind: "normal" },
    ],
  },
  {
    id: "products",
    name: "PRODUCTS",
    x: 800,
    y: 24,
    width: 300,
    attributes: [
      { name: "id", kind: "pk" },
      { name: "name", kind: "normal" },
      { name: "brand", kind: "normal" },
      { name: "model_type", kind: "normal" },
      { name: "price", kind: "normal" },
      { name: "discount_percent", kind: "normal" },
      { name: "stock", kind: "normal" },
      { name: "warranty_months", kind: "normal" },
      { name: "category_id", kind: "normal" },
      { name: "is_active", kind: "normal" },
      { name: "created_at", kind: "normal" },
      { name: "updated_at", kind: "normal" },
    ],
  },
];

export const relationships: Relationship[] = [
  {
    id: "processes",
    label: "Processes",
    from: "users",
    to: "transactions",
    fromCardinality: "one",
    toCardinality: "zero-or-many",
  },
  {
    id: "processes-return",
    label: "Processes Return",
    from: "users",
    to: "returns",
    fromCardinality: "one",
    toCardinality: "zero-or-many",
  },
  {
    id: "has-returns",
    label: "has",
    from: "transactions",
    to: "returns",
    fromCardinality: "one",
    toCardinality: "zero-or-many",
    identifying: true,
  },
];

// Row geometry (must match EntityCard rendering) so connectors can compute anchors.
export const HEADER_HEIGHT = 40;
export const ROW_HEIGHT = 28;

export function entityHeight(entity: Entity): number {
  return HEADER_HEIGHT + entity.attributes.length * ROW_HEIGHT;
}

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function entityRect(entity: Entity): Rect {
  return { x: entity.x, y: entity.y, w: entity.width, h: entityHeight(entity) };
}

/** Point on a rectangle's border along the ray from its center toward `target`. */
export function rectEdgePoint(rect: Rect, target: Point): Point {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const dx = target.x - cx;
  const dy = target.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scaleX = dx !== 0 ? rect.w / 2 / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? rect.h / 2 / Math.abs(dy) : Infinity;
  const s = Math.min(scaleX, scaleY);
  return { x: cx + dx * s, y: cy + dy * s };
}

export function rectCenter(rect: Rect): Point {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}
