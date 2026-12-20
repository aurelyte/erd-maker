export type AttributeKind = "pk" | "fk" | "unique" | "normal";

export interface Attribute {
  name: string;
  kind: AttributeKind;
  references?: string;
  partialKey?: boolean;
}

export interface Entity {
  id: string;
  name: string;
  weak?: boolean;
  x: number;
  y: number;
  width: number;
  attributes: Attribute[];
}

export type Cardinality = "one" | "zero-or-many";

export interface Relationship {
  id: string;
  label: string;
  from: string;
  to: string;
  fromCardinality: Cardinality;
  toCardinality: Cardinality;
  identifying?: boolean;
}

export const CANVAS_WIDTH = 1160;
export const CANVAS_HEIGHT = 980;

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

export function rectCenter(rect: Rect): Point {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

export function rectEdgePoint(rect: Rect, target: Point): Point {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const dx = target.x - cx;
  const dy = target.y - cy;

  if (dx === 0 && dy === 0) {
    return { x: cx, y: cy };
  }

  const scaleX = dx !== 0 ? rect.w / 2 / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? rect.h / 2 / Math.abs(dy) : Infinity;
  const s = Math.min(scaleX, scaleY);

  return { x: cx + dx * s, y: cy + dy * s };
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

