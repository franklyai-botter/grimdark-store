/* ===========================================================
   Datenhaltung — localStorage + Seed-Daten
   Ein zentrales Modul, das Shop- und Admin-Seite teilen.
   =========================================================== */

const STORE_KEY = "gw_shop_products_v1";

/* Fraktionen für Filter & Auswahl */
const FACTIONS = [
  "Space Marines",
  "Chaos Space Marines",
  "Necrons",
  "Aeldari",
  "Orks",
  "Astra Militarum",
  "Tyraniden",
  "T'au",
];

/* Startsortiment — reine Demo-Daten. Preise & Bilder frei änderbar. */
const SEED_PRODUCTS = [
  {
    id: "p1",
    name: "Primaris Intercessors",
    faction: "Space Marines",
    price: 44.0,
    description:
      "Das Rückgrat jeder Space-Marine-Streitmacht. Zehn Primaris-Krieger mit Bolt-Gewehren, bereit, die Feinde der Menschheit im Namen des Imperators niederzustrecken.",
    image: "",
  },
  {
    id: "p2",
    name: "Necron Warriors",
    faction: "Necrons",
    price: 37.5,
    description:
      "Uralte Kriegsmaschinen aus lebendem Metall. Unermüdlich, unaufhaltsam und immer wieder auferstehend erheben sich die Necron-Krieger aus ihren Grabwelten.",
    image: "",
  },
  {
    id: "p3",
    name: "Ork Boyz",
    faction: "Orks",
    price: 39.0,
    description:
      "Waaagh! Ein brüllender Mob grünhäutiger Schläger, der sich mit Choppa und Schootah in jedes Gefecht stürzt. Mehr Dakka war nie näher.",
    image: "",
  },
  {
    id: "p4",
    name: "Aeldari Guardian Defenders",
    faction: "Aeldari",
    price: 42.0,
    description:
      "Elegante Krieger eines sterbenden Volkes. Schnell, präzise und tödlich verteidigen die Guardians die letzten Welten der Aeldari.",
    image: "",
  },
  {
    id: "p5",
    name: "Lord of Contagion",
    faction: "Chaos Space Marines",
    price: 32.5,
    description:
      "Ein fauliger Champion des Seuchengottes Nurgle. Wo sein Manreaper fällt, breitet sich der Zerfall unaufhaltsam aus.",
    image: "",
  },
  {
    id: "p6",
    name: "Cadian Shock Troops",
    faction: "Astra Militarum",
    price: 30.0,
    description:
      "Die unerschütterlichen Soldaten der Cadianischen Regimenter. Zahllos, diszipliniert und mit dem Lasgewehr im Anschlag — das Fundament des Imperiums.",
    image: "",
  },
  {
    id: "p7",
    name: "Termagant Brood",
    faction: "Tyraniden",
    price: 29.5,
    description:
      "Ein schwärmender Bioform des Hive-Geistes. In endlosen Wellen überrennen die Termaganten jede Verteidigungslinie.",
    image: "",
  },
  {
    id: "p8",
    name: "Tau Fire Warriors",
    faction: "T'au",
    price: 40.0,
    description:
      "Disziplinierte Infanterie des Tau-Imperiums. Mit Impulsgewehren für das Größere Wohl kämpfen sie für eine Zukunft der Einheit.",
    image: "",
  },
];

/* ---------- Speicher-Helfer ---------- */
function loadProducts() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("localStorage nicht lesbar:", e);
  }
  // Erstbefüllung mit Seed
  saveProducts(SEED_PRODUCTS);
  return [...SEED_PRODUCTS];
}

function saveProducts(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Speichern fehlgeschlagen (Inkognito-Modus?):", e);
    alert(
      "Konnte nicht speichern. Bist du im Inkognito-Modus? Dann ist localStorage blockiert."
    );
  }
}

function newId() {
  return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function formatPrice(v) {
  const n = Number(v) || 0;
  return n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
