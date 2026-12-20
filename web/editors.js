import { t } from "./i18n.js";

const $ = selector => document.querySelector(selector);
const entity = $("#entity");
const relationship = $("#relationship");
const attributes = $("#attributes");

for (const button of document.querySelectorAll(".cancel")) {
  button.onclick = () => button.closest("dialog").close();
}

function addField(attribute = {}) {
  const row = $("#attribute").content.firstElementChild.cloneNode(true);
  const kind = row.querySelector(".kind");
  const target = row.querySelector(".target");
  const field = row.querySelector(".field");
  field.value = attribute.name ?? "";
  row.querySelector(".type").value = attribute.type ?? "";
  row.querySelector(".partial").checked = !!attribute.partialKey;
  kind.value = attribute.kind ?? "normal";
  target.value = attribute.references ?? "";
  kind.onchange = () => { target.hidden = kind.value !== "fk"; };
  kind.onchange();
  row.querySelector(".delete").onclick = () => row.remove();
  attributes.append(row);
  return field;
}

$("#add-field").onclick = () => addField().focus();

export function editEntity(commit, current) {
  $("#entity-title").textContent = t(current ? "Edit entity" : "New entity");
  $("#entity-name").value = current?.name ?? "";
  $("#weak").checked = !!current?.weak;
  attributes.replaceChildren();
  for (const attr of current?.attributes ?? [{ name: "id", kind: "pk" }]) addField(attr);
  entity.onsubmit = event => {
    event.preventDefault();
    commit("entity", {
      id: current?.id,
      name: $("#entity-name").value.trim() || t("UNTITLED"),
      weak: $("#weak").checked,
      attributes: Array.from(attributes.children, row => ({
        name: row.querySelector(".field").value,
        type: row.querySelector(".type").value,
        kind: row.querySelector(".kind").value,
        references: row.querySelector(".target").value,
        partialKey: row.querySelector(".partial").checked,
      })),
    });
    entity.close();
  };
  entity.showModal();
}

const from = $("#from"), to = $("#to");
function validate() {
  const invalid = from.value === to.value;
  $("#warning").hidden = !invalid;
  $("#save-link").disabled = invalid;
}
from.onchange = to.onchange = validate;

export function editRelationship(commit, entities, current) {
  $("#rel-title").textContent = t(current ? "Edit relationship" : "New relationship");
  $("#rel-label").value = current?.label ?? "";
  for (const select of [from, to]) {
    select.replaceChildren(...entities.map(e => new Option(e.name, e.id)));
  }
  for (const select of [$("#from-card"), $("#to-card")]) {
    select.replaceChildren(new Option(t("Exactly one"), "one"), new Option(t("Zero or many"), "zero-or-many"));
  }
  from.value = current?.from ?? entities[0].id;
  to.value = current?.to ?? entities[1].id;
  $("#from-card").value = current?.fromCardinality ?? "one";
  $("#to-card").value = current?.toCardinality ?? "zero-or-many";
  $("#identifying").checked = !!current?.identifying;
  validate();
  $("#delete-link").hidden = !current;
  $("#delete-link").onclick = () => {
    commit("deleteLink", { id: current.id });
    relationship.close();
  };
  relationship.onsubmit = event => {
    event.preventDefault();
    if (from.value === to.value) return;
    commit("relationship", {
      id: current?.id,
      label: $("#rel-label").value.trim() || t("relates to"),
      from: from.value,
      to: to.value,
      fromCardinality: $("#from-card").value,
      toCardinality: $("#to-card").value,
      identifying: $("#identifying").checked,
    });
    relationship.close();
  };
  relationship.showModal();
}
