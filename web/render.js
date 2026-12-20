import { t } from "./i18n.js";

function text(tag, value, className = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}

export function position(card, point) {
  card.style.left = point.x + "px";
  card.style.top = point.y + "px";
}

export function renderCards(state) {
  const template = document.querySelector("#card");
  const cards = state.entities.map(entity => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.id = entity.id;
    card.classList.toggle("weak", !!entity.weak);
    position(card, entity);
    card.style.width = state.width + "px";
    const handle = card.querySelector(".handle");
    handle.style.height = state.headerHeight + "px";
    handle.querySelector("strong").textContent = entity.name;
    handle.title = entity.name + " · " + t("Drag to move");
    for (const action of ["Edit", "Delete"]) {
      const button = card.querySelector("." + action.toLowerCase());
      button.ariaLabel = button.title = t(action) + " " + entity.name;
    }

    const rows = card.querySelector(".rows");
    for (const a of entity.attributes) {
      const row = text("div", "", "row");
      row.title = a.name + (a.references ? " → " + a.references : "");
      const key = a.kind === "pk" || a.partialKey;
      row.append(text("span", a.name, key ? "key" : ""));
      if (key) row.append(text("b", "PK", "pk"));
      if (a.kind === "fk") row.append(text("b", "FK", "fk"));
      if (a.kind === "unique") row.append(text("b", "U", "unique"));
      if (a.type) row.append(text("span", a.type));
      rows.append(row);
    }
    if (!rows.children.length) {
      const placeholder = text("div", "", "row");
      placeholder.append(text("span", t("No attributes")));
      rows.append(placeholder);
    }
    for (const row of rows.children) row.style.height = state.rowHeight + "px";
    return card;
  });
  document.querySelector("#cards").replaceChildren(...cards);
}

export function diagramBounds() {
  const boxes = Array.from(document.querySelectorAll("#cards article"), card => ({
    x: card.offsetLeft, y: card.offsetTop, width: card.offsetWidth, height: card.offsetHeight,
  }));
  if (!boxes.length) return null;
  const edges = document.querySelector("#edges");
  if (edges.childElementCount) boxes.push(edges.getBBox());
  const x = Math.min(...boxes.map(box => box.x));
  const y = Math.min(...boxes.map(box => box.y));
  const width = Math.max(...boxes.map(box => box.x + box.width)) - x;
  const height = Math.max(...boxes.map(box => box.y + box.height)) - y;
  return { x, y, width, height };
}

export function svg(name, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function marker(point, angle, cardinality) {
  const group = svg("g", { transform: `translate(${point.x} ${point.y}) rotate(${angle})`,
    stroke: "currentColor", "stroke-width": 2, fill: "none" });
  if (cardinality === "one") {
    group.append(svg("path", { d: "M12 -8V8" }));
  } else {
    group.append(svg("path", { d: "M0 -9L14 0L0 9" }), svg("circle", { cx: 22, r: 5, fill: "white" }));
  }
  return group;
}

export function renderLinks(links) {
  const edges = document.querySelector("#edges");
  edges.replaceChildren();
  for (const link of links) {
    const { start, end, angle, identifying, label } = link;
    const group = svg("g", {
      class: identifying ? "edge identifying" : "edge", "data-id": link.id,
      role: "button", tabindex: 0, "aria-label": t("Edit relationship") + " " + label,
    });
    const d = `M${start.x} ${start.y}L${end.x} ${end.y}`;
    group.append(svg("path", { d, stroke: "transparent", "stroke-width": 18 }));
    group.append(svg("path", { d, stroke: "currentColor", "stroke-width": identifying ? 5 : 2 }));
    if (identifying) group.append(svg("path", { d, stroke: "white", "stroke-width": 2 }));
    group.append(marker(start, angle, link.fromCardinality), marker(end, angle + 180, link.toCardinality));
    const center = svg("g", { transform: `translate(${(start.x + end.x) / 2} ${(start.y + end.y) / 2})` });
    const caption = svg("text", { "text-anchor": "middle", y: 4 });
    caption.textContent = label;
    center.append(caption);
    group.append(center);
    edges.append(group);
    const width = caption.getComputedTextLength() + 18;
    center.prepend(svg("rect", { x: -width / 2, y: -13, width, height: 26, rx: 6, fill: "white", stroke: "currentColor" }));
  }
}
