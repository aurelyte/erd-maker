import { initLanguage, t } from "./i18n.js";
import { editEntity, editRelationship } from "./editors.js";
import { exportPNG } from "./export.js";
import { diagramBounds, position, renderCards, renderLinks } from "./render.js";

const $ = selector => document.querySelector(selector);
const canvas = $("main");
const cards = $("#cards");
const scene = $("#scene");

let state;
let exporting = false;
let intro = "Loading the diagram editor…";

initLanguage(() => {
  $("#intro").textContent = t(intro);
  $("#undo-action").title = t("Undo") + " (Ctrl+Z)";
  $("#redo-action").title = t("Redo") + " (Ctrl+Shift+Z)";
  if (state) render();
});

async function loadEditor() {
  const go = new Go();
  const response = await fetch("./diagram.wasm");
  if (!response.ok) throw new Error("Failed to download the editor");
  const { instance } = response.headers.get("content-type") === "application/wasm"
    ? await WebAssembly.instantiateStreaming(response, go.importObject)
    : await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
  go.run(instance).catch(showError);
}

function showError(error) {
  console.error(error);
  intro = "Could not start the editor. Reload the page to try again.";
  $("#intro").textContent = t(intro);
}

try {
  await loadEditor();
  intro = "Add your first entity or explore an example schema.";
  $("#intro").textContent = t(intro);
} catch (error) {
  showError(error);
  throw error;
}

function change(action, data) {
  const result = globalThis.editDiagram(JSON.stringify({ action, ...data }));
  if (result instanceof Error) throw result;
  return JSON.parse(result);
}

let zoom = 1, left = 0, top = 0;

function transform() {
  scene.style.transform = `translate(${left}px, ${top}px) scale(${zoom})`;
  canvas.style.backgroundPosition = `${left}px ${top}px`;
  const spacing = Math.max(14, 20 * zoom);
  canvas.style.backgroundSize = `${spacing}px ${spacing}px`;
  $("#scale").textContent = Math.round(zoom * 100) + "%";
  $("#less").disabled = zoom <= 0.2;
  $("#more").disabled = zoom >= 2;
}

function fit() {
  const bounds = diagramBounds();
  if (!bounds) {
    zoom = 1;
    left = top = 0;
  } else {
    const { x, y, width: w, height: h } = bounds;
    zoom = Math.min(1, (canvas.clientWidth - 48) / w, (canvas.clientHeight - 100) / h);
    zoom = Math.max(0.05, zoom);
    left = (canvas.clientWidth - w * zoom) / 2 - x * zoom;
    top = (canvas.clientHeight - 40 - h * zoom) / 2 - y * zoom;
  }
  transform();
}

function scale(value) {
  const next = Math.max(0.2, Math.min(2, value));
  left += (canvas.clientWidth / 2 - left) * (1 - next / zoom);
  top += (canvas.clientHeight / 2 - top) * (1 - next / zoom);
  zoom = next;
  transform();
}

function commit(action, data) {
  const oldCount = state?.entities.length;
  const columns = canvas.clientWidth < 660 ? 1 : 3;
  if (action === "example") data = { columns, language: document.documentElement.lang };
  if (action === "entity") data = { columns, entity: data };
  if (action === "relationship") data = { relationship: data };
  state = change(action, data);
  render();
  if (!state.entities.length || state.entities.length > oldCount || action === "entity") fit();
}

function render() {
  renderCards(state);
  renderLinks(state.relationships);
  const count = state.entities.length;
  const links = state.relationships.length;
  $("#welcome").hidden = count > 0;
  $("#clear").disabled = !count;
  $("#export").disabled = exporting || !count;
  $("#connect").disabled = count < 2;
  $("#connect").title = t(count < 2 ? "Add at least two entities to connect them" : "Connect two entities");
  $("#undo-action").disabled = !state.canUndo;
  $("#redo-action").disabled = !state.canRedo;
  $("#entity-count").textContent = count + " " + t(count === 1 ? "entity" : "entities");
  $("#relation-count").textContent = links + " " + t(links === 1 ? "relationship" : "relationships");
}

for (const button of document.querySelectorAll(".add")) {
  button.onclick = () => editEntity(commit);
  button.disabled = false;
}
$("#load").disabled = false;
$("#load").onclick = () => commit("example");
$("#clear").onclick = () => commit("reset");
$("#export").onclick = async () => {
  exporting = true;
  $("#export").disabled = true;
  try {
    await exportPNG();
  } catch (error) {
    console.error(error);
    alert(t("Could not export the PNG. Try moving the entities closer together and export again."));
  } finally {
    exporting = false;
    $("#export").disabled = !state.entities.length;
  }
};
$("#connect").onclick = () => editRelationship(commit, state.entities);
$("#undo-action").onclick = () => commit("undo");
$("#redo-action").onclick = () => commit("redo");
$("#less").onclick = () => scale(zoom - 0.1);
$("#more").onclick = () => scale(zoom + 0.1);
$("#scale").onclick = () => scale(1);
$("#fit").onclick = fit;
$("#legend-toggle").onclick = event => {
  const button = event.currentTarget;
  button.ariaExpanded = String(button.ariaExpanded !== "true");
};

cards.onclick = event => {
  const id = event.target.closest("article")?.dataset.id;
  if (event.target.closest(".edit")) editEntity(commit, state.entities.find(e => e.id === id));
  if (event.target.closest(".delete")) commit("deleteEntity", { id });
};

function openLink(target) {
  const id = target.closest(".edge")?.dataset.id;
  if (id) editRelationship(commit, state.entities, state.relationships.find(r => r.id === id));
}
$("#edges").onclick = event => openLink(event.target);
document.addEventListener("keydown", event => {
  if ($("dialog[open]") || drag) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
    event.preventDefault();
    commit(event.shiftKey ? "redo" : "undo");
  }
  if (event.target.matches(".edge") && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    openLink(event.target);
  }
});

// Keep preview moves out of history until the pointer is released.
let drag;
canvas.onpointerdown = event => {
  if (drag || event.button || event.target.closest("button, .edge, #welcome, .zoom")) return;
  const card = event.target.closest("article");
  if (card && !event.target.closest(".handle")) return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  drag = { pointer: event.pointerId, card, x: event.clientX, y: event.clientY,
    originX: card?.offsetLeft ?? left, originY: card?.offsetTop ?? top };
  if (card) card.style.zIndex = 1;
  canvas.style.cursor = "grabbing";
};
canvas.onpointermove = event => {
  if (drag?.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (drag.card) {
    drag.point = { id: drag.card.dataset.id, x: Math.round(drag.originX + dx / zoom), y: Math.round(drag.originY + dy / zoom) };
    position(drag.card, drag.point);
    renderLinks(change("preview", drag.point).relationships);
  } else {
    left = drag.originX + dx;
    top = drag.originY + dy;
    transform();
  }
};
canvas.onlostpointercapture = event => {
  if (drag?.pointer !== event.pointerId) return;
  canvas.style.cursor = "";
  if (drag.card) drag.card.style.zIndex = "";
  if (drag.point) commit("move", drag.point);
  drag = null;
};

window.addEventListener("resize", fit);
commit("read");
