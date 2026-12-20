import { entityRect, rectCenter, rectEdgePoint, makeId, HEADER_HEIGHT, ROW_HEIGHT, type Entity, type Relationship } from "./entity-data";

type Diagram = { entities: Entity[], relationships: Relationship[] };
const empty = (): Diagram => ({ entities: [], relationships: [] });
let diagram = empty();
const undo: Diagram[] = [], redo: Diagram[] = [];

function saveEntity(entity: Entity, columns: number) {
  entity.name = entity.name.trim() || "UNTITLED";
  entity.attributes = entity.attributes.filter(a => a.name.trim()).map(a => ({
    ...a, name: a.name.trim(), type: a.type?.trim(), references: a.kind === "fk" ? a.references?.trim() : "",
  }));
  const existing = diagram.entities.find(e => e.id === entity.id);
  if (existing) return Object.assign(existing, entity);
  // Reuse vacant positions without covering a moved card.
  const height = entityRect(entity).h;
  let y = 0;
  while (true) {
    for (let i = 0; i < columns; i++) {
      const x = i * 440;
      const occupied = diagram.entities.some(e =>
        Math.abs(e.x - x) < 300 && y + height + 20 > e.y && y < e.y + entityRect(e).h + 20);
      if (!occupied) {
        diagram.entities.push({ ...entity, id: makeId("entity"), x, y, width: 280 });
        return;
      }
    }
    y = Math.min(...diagram.entities.map(e => e.y + entityRect(e).h + 105).filter(bottom => bottom > y));
  }
}

function saveLink(link: Relationship) {
  link.label = link.label.trim() || "relates to";
  const existing = diagram.relationships.find(r => r.id === link.id);
  if (existing) Object.assign(existing, link);
  else diagram.relationships.push({ ...link, id: makeId("link") });
}

function example(): Diagram {
  return {
    entities: [
      { id: "customers", name: "Customers", x: 0, y: 0, width: 280, attributes: [
        { name: "id", type: "int", kind: "pk" },
        { name: "name", type: "varchar", kind: "normal" },
        { name: "email", type: "varchar", kind: "unique" },
        { name: "created_at", type: "timestamp", kind: "normal" },
      ] },
      { id: "orders", name: "Orders", x: 440, y: 0, width: 280, attributes: [
        { name: "id", type: "int", kind: "pk" },
        { name: "customer_id", type: "int", kind: "fk", references: "Customers.id" },
        { name: "status", type: "varchar", kind: "normal" },
        { name: "total", type: "decimal", kind: "normal" },
      ] },
      { id: "items", name: "Order_items", x: 880, y: 0, width: 280, weak: true, attributes: [
        { name: "order_id", type: "int", kind: "fk", references: "Orders.id", partialKey: true },
        { name: "line_no", type: "int", kind: "pk", partialKey: true },
        { name: "product", type: "varchar", kind: "normal" },
        { name: "quantity", type: "int", kind: "normal" },
      ] },
    ],
    relationships: [
      { id: "places", label: "places", from: "customers", to: "orders", fromCardinality: "one", toCardinality: "zero-or-many" },
      { id: "contains", label: "contains", from: "orders", to: "items", fromCardinality: "one", toCardinality: "zero-or-many", identifying: true },
    ],
  };
}

function view({ entities, relationships }: Diagram) {
  const rects = new Map(entities.map(e => [e.id, entityRect(e)]));
  return {
    entities, canUndo: !!undo.length, canRedo: !!redo.length,
    headerHeight: HEADER_HEIGHT, rowHeight: ROW_HEIGHT,
    relationships: relationships.map(r => {
      const a = rects.get(r.from)!, b = rects.get(r.to)!;
      const start = rectEdgePoint(a, rectCenter(b)), end = rectEdgePoint(b, rectCenter(a));
      const angle = Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI;
      return { ...r, start, end, angle };
    }),
  };
}

export function change(action: string, data: any = {}) {
  if (action === "read") return view(diagram);
  if (action === "undo" && undo.length) { redo.push(diagram); diagram = undo.pop()!; }
  else if (action === "redo" && redo.length) { undo.push(diagram); diagram = redo.pop()!; }
  else {
    const before = structuredClone(diagram);
    switch (action) {
      case "example":
        diagram = example();
        if (data.columns === 1) diagram.entities.forEach((e, i) => { e.x = 0; e.y = 270 * i; });
        break;
      case "reset": diagram = empty(); break;
      case "entity": saveEntity(data.entity, data.columns); break;
      case "relationship": saveLink(data); break;
      case "deleteEntity":
        diagram.entities = diagram.entities.filter(e => e.id !== data.id);
        diagram.relationships = diagram.relationships.filter(r => r.from !== data.id && r.to !== data.id);
        break;
      case "deleteLink": diagram.relationships = diagram.relationships.filter(r => r.id !== data.id); break;
      case "preview":
      case "move":
        Object.assign(diagram.entities.find(e => e.id === data.id)!, data);
        if (action === "preview") {
          const preview = view(diagram);
          diagram = before;
          return preview;
        }
        break;
      default: return view(diagram);
    }
    undo.push(before);
    if (undo.length > 100) undo.shift();
    redo.length = 0;
  }
  return view(diagram);
}
