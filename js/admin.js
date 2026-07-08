/* ===========================================================
   Admin-Logik — CRUD, Bild-Upload, Export/Import
   =========================================================== */

let products = loadProducts();
let editingId = null;
let currentImage = ""; // Bild-Daten (URL oder Data-URL) im Formular

/* DOM */
const form = document.getElementById("prodForm");
const formTitle = document.getElementById("formTitle");
const fId = document.getElementById("fId");
const fName = document.getElementById("fName");
const fFaction = document.getElementById("fFaction");
const fPrice = document.getElementById("fPrice");
const fDesc = document.getElementById("fDesc");
const fImageUrl = document.getElementById("fImageUrl");
const fImageFile = document.getElementById("fImageFile");
const imgPreview = document.getElementById("imgPreview");
const plist = document.getElementById("plist");
const countBadge = document.getElementById("countBadge");

/* ---------- Fraktions-Vorschläge ---------- */
function buildFactionList() {
  const used = new Set([...FACTIONS, ...products.map((p) => p.faction)]);
  document.getElementById("factionList").innerHTML = [...used]
    .filter(Boolean)
    .sort()
    .map((f) => `<option value="${escapeHtml(f)}">`)
    .join("");
}

/* ---------- Liste rendern ---------- */
function renderList() {
  countBadge.textContent = `${products.length} ${products.length === 1 ? "Produkt" : "Produkte"}`;

  if (products.length === 0) {
    plist.innerHTML = `<div class="empty">Noch keine Produkte. Lege links eins an.</div>`;
    return;
  }

  plist.innerHTML = products
    .map(
      (p) => `
    <div class="prow ${p.id === editingId ? "editing" : ""}" data-id="${p.id}">
      <div class="prow__thumb">${
        p.image
          ? `<img src="${p.image}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:4px" />`
          : (p.faction ? p.faction.charAt(0) : "40K")
      }</div>
      <div class="prow__info">
        <div class="n">${escapeHtml(p.name)}</div>
        <div class="m">${escapeHtml(p.faction)} · <b>${formatPrice(p.price)}</b></div>
      </div>
      <div class="prow__actions">
        <button class="icon-btn edit" title="Bearbeiten" data-id="${p.id}">✎</button>
        <button class="icon-btn del" title="Löschen" data-id="${p.id}">🗑</button>
      </div>
    </div>`
    )
    .join("");

  plist.querySelectorAll(".edit").forEach((b) =>
    b.addEventListener("click", () => startEdit(b.dataset.id))
  );
  plist.querySelectorAll(".del").forEach((b) =>
    b.addEventListener("click", () => remove(b.dataset.id))
  );
}

/* ---------- Bildvorschau ---------- */
function setPreview(src) {
  currentImage = src || "";
  if (currentImage) {
    imgPreview.innerHTML = `<img src="${currentImage}" alt="Vorschau" />`;
  } else {
    imgPreview.innerHTML = `<span>Keine Vorschau</span>`;
  }
}

fImageUrl.addEventListener("input", () => setPreview(fImageUrl.value.trim()));

fImageFile.addEventListener("change", () => {
  const file = fImageFile.files[0];
  if (!file) return;
  if (file.size > 1.8 * 1024 * 1024) {
    toast("Bild ist groß (>1,8 MB) — kann Speicher sprengen.");
  }
  const reader = new FileReader();
  reader.onload = () => {
    fImageUrl.value = "";
    setPreview(reader.result);
  };
  reader.readAsDataURL(file);
});

document.getElementById("clearImg").addEventListener("click", () => {
  fImageUrl.value = "";
  fImageFile.value = "";
  setPreview("");
});

/* ---------- Formular abschicken ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    name: fName.value.trim(),
    faction: fFaction.value.trim(),
    price: parseFloat(fPrice.value) || 0,
    description: fDesc.value.trim(),
    image: currentImage,
  };

  if (editingId) {
    const p = products.find((x) => x.id === editingId);
    Object.assign(p, data);
    toast("Produkt aktualisiert.");
  } else {
    products.push({ id: newId(), ...data });
    toast("Produkt hinzugefügt.");
  }

  saveProducts(products);
  resetForm();
  buildFactionList();
  renderList();
});

/* ---------- Bearbeiten ---------- */
function startEdit(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  editingId = id;
  fId.value = id;
  fName.value = p.name;
  fFaction.value = p.faction;
  fPrice.value = p.price;
  fDesc.value = p.description;
  fImageUrl.value = p.image && !p.image.startsWith("data:") ? p.image : "";
  fImageFile.value = "";
  setPreview(p.image);
  formTitle.textContent = "Produkt bearbeiten";
  document.getElementById("saveBtn").textContent = "Änderungen speichern";
  renderList();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Löschen ---------- */
function remove(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  if (!confirm(`„${p.name}" wirklich löschen?`)) return;
  products = products.filter((x) => x.id !== id);
  saveProducts(products);
  if (editingId === id) resetForm();
  renderList();
  toast("Produkt gelöscht.");
}

/* ---------- Formular zurücksetzen ---------- */
function resetForm() {
  editingId = null;
  form.reset();
  fId.value = "";
  setPreview("");
  formTitle.textContent = "Neues Produkt";
  document.getElementById("saveBtn").textContent = "Speichern";
  renderList();
}
document.getElementById("resetBtn").addEventListener("click", resetForm);

/* ---------- Export ---------- */
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(products, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "grimdark-produkte.json";
  a.click();
  URL.revokeObjectURL(url);
  toast("Export gestartet.");
});

/* ---------- Import ---------- */
const importFile = document.getElementById("importFile");
document.getElementById("importBtn").addEventListener("click", () =>
  importFile.click()
);
importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error("Kein Array");
      // Minimal validieren & IDs sicherstellen
      products = data.map((p) => ({
        id: p.id || newId(),
        name: String(p.name || "Unbenannt"),
        faction: String(p.faction || "Unbekannt"),
        price: parseFloat(p.price) || 0,
        description: String(p.description || ""),
        image: String(p.image || ""),
      }));
      saveProducts(products);
      resetForm();
      buildFactionList();
      renderList();
      toast(`${products.length} Produkte importiert.`);
    } catch (err) {
      alert("Ungültige JSON-Datei: " + err.message);
    }
  };
  reader.readAsText(file);
  importFile.value = "";
});

/* ---------- Auf Seed zurücksetzen ---------- */
document.getElementById("resetSeedBtn").addEventListener("click", () => {
  if (!confirm("Alle Produkte auf das Demo-Sortiment zurücksetzen? Deine Änderungen gehen verloren."))
    return;
  products = [...SEED_PRODUCTS];
  saveProducts(products);
  resetForm();
  buildFactionList();
  renderList();
  toast("Auf Demo-Sortiment zurückgesetzt.");
});

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ---------- Helfer ---------- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- Init ---------- */
buildFactionList();
renderList();
setPreview("");
