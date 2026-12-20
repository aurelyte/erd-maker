// English is the source language for both static markup and dynamic messages.
const indonesian = {
  "Language": "Bahasa",
  "Undo": "Urungkan",
  "Redo": "Ulangi",
  "Reset": "Kosongkan",
  "Add relationship": "Tambah relasi",
  "Add entity": "Tambah entitas",
  "Add at least two entities to connect them": "Tambahkan minimal dua entitas untuk membuat relasi",
  "Connect two entities": "Hubungkan dua entitas",
  "Export PNG": "Ekspor PNG",
  "Download the full diagram as a PNG": "Unduh seluruh diagram dalam format PNG",
  "Could not export the PNG. Try moving the entities closer together and export again.":
    "Ekspor PNG gagal. Coba dekatkan posisi entitas, lalu ekspor lagi.",
  "Diagram canvas": "Kanvas diagram",
  "Relationships": "Relasi",
  "Start your diagram": "Mulai buat diagram",
  "Loading the diagram editor…": "Memuat editor diagram…",
  "Could not start the editor. Reload the page to try again.":
    "Editor gagal dibuka. Muat ulang halaman untuk mencoba lagi.",
  "Add your first entity or explore an example schema.": "Tambahkan entitas pertama atau lihat contoh skema.",
  "Load example": "Muat contoh",
  "Zoom out": "Perkecil",
  "Zoom in": "Perbesar",
  "Reset zoom": "Kembali ke 100%",
  "Fit to view": "Sesuaikan dengan layar",
  "entity": "entitas",
  "entities": "entitas",
  "relationship": "relasi",
  "relationships": "relasi",
  "Legend": "Legenda",
  "Primary key": "Kunci utama",
  "Foreign key": "Kunci asing",
  "Unique": "Unik",
  "Weak entity": "Entitas lemah",
  "Identifying": "Relasi pengenal",
  "One to many": "Satu ke banyak",
  "by": "oleh",
  "Drag to move": "Seret untuk memindahkan",
  "Edit": "Ubah",
  "Delete": "Hapus",
  "Weak": "Lemah",
  "No attributes": "Tanpa atribut",
  "New entity": "Entitas baru",
  "Edit entity": "Ubah entitas",
  "Entity name": "Nama entitas",
  "e.g. CUSTOMERS": "Mis. PELANGGAN",
  "UNTITLED": "TANPA NAMA",
  "Attributes": "Atribut",
  "Add attribute": "Tambah atribut",
  "No attributes yet.": "Belum ada atribut.",
  "Attribute name": "Nama atribut",
  "attribute_name": "nama_atribut",
  "Data type": "Tipe data",
  "Constraint": "Kendala",
  "Attribute": "Atribut",
  "Part of PK": "Bagian dari PK",
  "Remove attribute": "Hapus atribut",
  "Reference": "Referensi",
  "Reference, e.g. CUSTOMERS.id": "Referensi, mis. PELANGGAN.id",
  "Save entity": "Simpan entitas",
  "New relationship": "Relasi baru",
  "Edit relationship": "Ubah relasi",
  "Label": "Label",
  "e.g. places": "Mis. membuat",
  "relates to": "terkait",
  "From (parent)": "Dari (induk)",
  "To (child)": "Ke (anak)",
  "From cardinality": "Kardinalitas asal",
  "To cardinality": "Kardinalitas tujuan",
  "Exactly one": "Tepat satu",
  "Zero or many": "Nol atau banyak",
  "Identifying relationship (double line)": "Relasi pengenal (garis ganda)",
  "Choose two different entities.": "Pilih dua entitas yang berbeda.",
  "Close": "Tutup",
  "Cancel": "Batal",
  "Save": "Simpan",
};

export function t(message) {
  return document.documentElement.lang === "id" ? indonesian[message] ?? message : message;
}

export function initLanguage(onChange) {
  const key = "erd-maker.language";
  const buttons = document.querySelectorAll("#language button");
  // Bind only the original UI and its templates, never user-entered text.
  const bindings = [];
  const roots = [document, ...Array.from(document.querySelectorAll("template"), t => t.content)];
  for (const root of roots) {
    for (const node of root.querySelectorAll("[data-i18n]")) {
      const message = node.textContent;
      bindings.push(() => { node.textContent = t(message); });
    }
    for (const attr of ["aria-label", "placeholder", "title"]) {
      for (const node of root.querySelectorAll(`[${attr}]:not([lang])`)) {
        const message = node.getAttribute(attr);
        bindings.push(() => node.setAttribute(attr, t(message)));
      }
    }
  }

  function apply(language) {
    document.documentElement.lang = language;
    for (const update of bindings) update();
    for (const button of buttons) button.setAttribute("aria-pressed", button.lang === language);
    onChange();
  }

  let initial = "en";
  try {
    if (localStorage.getItem(key) === "id") initial = "id";
  } catch {
    // Storage may be disabled. The switch still works for this tab.
  }
  apply(initial);
  for (const button of buttons) {
    button.onclick = () => {
      if (button.lang === document.documentElement.lang) return;
      apply(button.lang);
      try {
        localStorage.setItem(key, button.lang);
      } catch {
        // Keep the in-memory choice.
      }
    };
  }
}
