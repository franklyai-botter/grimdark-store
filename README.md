# FRANKLY 40K SHOWROOM

Eine private Präsentationsseite im Stil eines Tabletop-Shops (Games-Workshop-inspiriert).
Zeigt Warhammer-40.000-Einheiten mit Bild, Beschreibung und Preis — **ohne Verkauf**, kein Warenkorb, kein Zahlungssystem.

## Aufbau
- `index.html` — Shop-Frontend (Grid, Fraktions-Filter, Detail-Ansicht)
- `admin.html` — Verwaltung: Produkte anlegen, bearbeiten, löschen
- `css/style.css` — Styling
- `js/data.js` — Datenhaltung (localStorage) + Demo-Sortiment
- `js/shop.js` — Shop-Logik
- `js/admin.js` — CRUD, Bild-Upload, Export/Import

## Nutzung
Öffne `index.html` im Browser. Produkte pflegst du unter **Verwaltung** (`admin.html`).
Daten liegen im **localStorage** des Browsers — per **Export/Import (JSON)** sicherbar.

## Hinweis
Warhammer 40.000 und alle zugehörigen Namen sind Eigentum von Games Workshop.
Diese Seite dient ausschließlich der nicht-kommerziellen Präsentation.
