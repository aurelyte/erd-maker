import { diagramBounds, svg } from "./render.js";

// Layout offsets stay in diagram coordinates, regardless of pan and zoom.
function drawCard(card) {
  const group = svg("g", { transform: `translate(${card.offsetLeft} ${card.offsetTop})` });
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  const header = card.querySelector(".handle");
  const weak = card.querySelector("small");
  const inset = 14;
  if (weak.offsetWidth) {
    group.append(svg("rect", {
      x: -4, y: -4, width: width + 8, height: height + 8, rx: 14,
      fill: "none", stroke: getComputedStyle(card).outlineColor, "stroke-width": 2, "stroke-dasharray": "6 4",
    }));
  }
  group.append(svg("rect", { width, height, rx: 11, fill: "white" }));
  group.append(svg("path", {
    d: `M0 11Q0 0 11 0H${width - 11}Q${width} 0 ${width} 11V${header.offsetHeight}H0Z`,
    fill: getComputedStyle(header).backgroundColor,
  }));
  group.append(svg("rect", { width, height, rx: 11, fill: "none", stroke: "#ced3e2" }));
  const title = header.querySelector("strong");
  const titleWidth = width - inset * 2 - (weak.offsetWidth ? weak.offsetWidth + 8 : 0);
  group.append(label(title, inset, titleWidth));
  if (weak.offsetWidth) badge(group, weak, width - inset - weak.offsetWidth);

  for (const row of card.querySelectorAll(".row")) {
    group.append(svg("path", { d: `M0 ${row.offsetTop}h${width}`, stroke: getComputedStyle(row).borderTopColor }));
    for (const field of row.children) {
      if (field.tagName === "B") badge(group, field, field.offsetLeft);
      else group.append(label(field, field.offsetLeft, field.offsetWidth));
    }
  }
  return group;
}

function badge(group, node, x) {
  group.append(svg("rect", {
    x, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight, rx: 5,
    fill: getComputedStyle(node).backgroundColor,
  }));
  group.append(label(node, x + node.offsetWidth / 2, node.offsetWidth, "middle"));
}

function label(node, x, width, anchor = "start") {
  const style = getComputedStyle(node);
  const text = svg("text", {
    x, y: node.offsetTop + node.offsetHeight / 2, "dominant-baseline": "central", "text-anchor": anchor,
    fill: style.color, "font-family": style.fontFamily, "font-size": style.fontSize,
    "font-weight": style.fontWeight, "text-decoration": style.textDecorationLine,
  });
  if (node.scrollWidth > width) {
    text.setAttribute("textLength", width);
    text.setAttribute("lengthAdjust", "spacingAndGlyphs");
  }
  text.textContent = node.textContent;
  return text;
}

function snapshot() {
  const { x, y, width, height } = diagramBounds();
  const w = width + 64, h = height + 64;
  // Prefer 2x resolution while bounding memory for widely spaced diagrams.
  const scale = Math.min(2, 8192 / w, 8192 / h, Math.sqrt(16_000_000 / (w * h)));
  const root = svg("svg", {
    viewBox: `${x - 32} ${y - 32} ${w} ${h}`,
    width: Math.max(1, Math.floor(w * scale)), height: Math.max(1, Math.floor(h * scale)),
  });

  // Reuse the actual paths and Crow's Foot markers without the editor chrome.
  for (const edge of document.querySelectorAll("#edges .edge")) {
    const copy = edge.cloneNode(true);
    copy.setAttribute("color", getComputedStyle(edge).color);
    const style = getComputedStyle(edge.querySelector("text"));
    const caption = copy.querySelector("text");
    caption.setAttribute("font-family", style.fontFamily);
    caption.setAttribute("font-size", style.fontSize);
    caption.setAttribute("font-weight", style.fontWeight);
    caption.setAttribute("fill", style.fill);
    root.append(copy);
  }
  for (const card of document.querySelectorAll("#cards article")) root.append(drawCard(card));
  return new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml" });
}

export async function exportPNG() {
  const image = new Image();
  const source = URL.createObjectURL(snapshot());
  const canvas = document.createElement("canvas");
  try {
    image.src = source;
    await image.decode();
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
  } finally {
    URL.revokeObjectURL(source);
  }
  const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!png) throw new Error("PNG encoding failed");
  const download = document.createElement("a");
  download.download = "erd.png";
  download.href = URL.createObjectURL(png);
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 30_000);
}
