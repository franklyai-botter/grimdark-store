/* ===========================================================
   Shop-Frontend — Grid, Filter, Detail-Modal
   =========================================================== */

let products = loadProducts();
let activeFaction = "Alle";

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const nav = document.getElementById("nav");
const catTitle = document.getElementById("catTitle");
const catSub = document.getElementById("catSub");

/* ---------- Navigation ---------- */
function buildNav() {
  nav.innerHTML = `
    <a href="index.html" class="active">Shop</a>
    <a href="admin.html" class="admin-link">Verwaltung</a>
  `;
}

/* ---------- Filter aus vorhandenen Fraktionen ---------- */
function buildFilters() {
  const used = [...new Set(products.map((p) => p.faction))].sort();
  const all = ["Alle", ...used];
  filters.innerHTML = all
    .map(
      (f) =>
        `<button class="filter-btn ${f === activeFaction ? "active" : ""}" data-f="${f}">${f}</button>`
    )
    .join("");
  filters.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFaction = btn.dataset.f;
      buildFilters();
      renderGrid();
    });
  });
}

/* ---------- Produktbild oder Platzhalter ---------- */
function mediaHtml(p, cls = "") {
  if (p.image) {
    return `<img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />`;
  }
  const initials = p.faction ? p.faction.charAt(0) : "40K";
  return `<span class="placeholder">${initials}</span>`;
}

/* ---------- Grid ---------- */
function renderGrid() {
  const list =
    activeFaction === "Alle"
      ? products
      : products.filter((p) => p.faction === activeFaction);

  catTitle.textContent = activeFaction === "Alle" ? "Alle Einheiten" : activeFaction;
  catSub.textContent = `${list.length} ${list.length === 1 ? "Eintrag" : "Einträge"} in der Vitrine.`;

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty">Keine Produkte vorhanden.<br />Lege welche unter <a href="admin.html" style="color:var(--accent)">Verwaltung</a> an.</div>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (p) => `
    <article class="card" data-id="${p.id}">
      <div class="card__media">${mediaHtml(p)}</div>
      <div class="card__body">
        <div class="card__faction">${escapeHtml(p.faction)}</div>
        <h3 class="card__name">${escapeHtml(p.name)}</h3>
        <p class="card__desc">${escapeHtml(p.description)}</p>
        <div class="card__foot">
          <span class="card__price">${formatPrice(p.price)}</span>
          <span class="card__cta">Ansehen</span>
        </div>
      </div>
    </article>`
    )
    .join("");

  grid.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.id));
  });
}

/* ---------- Detail-Modal ---------- */
const modal = document.getElementById("modal");
function openModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  document.getElementById("mMedia").innerHTML = mediaHtml(p);
  document.getElementById("mFaction").textContent = p.faction;
  document.getElementById("mName").textContent = p.name;
  document.getElementById("mPrice").textContent = formatPrice(p.price);
  document.getElementById("mDesc").textContent = p.description;
  modal.classList.add("open");
}
function closeModal() {
  modal.classList.remove("open");
}
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/* ---------- Helfer ---------- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- Init ---------- */
buildNav();
buildFilters();
renderGrid();
