# Design2HTML

Design2HTML ist eine Webanwendung, die Designvorlagen verarbeitet und daraus HTML/CSS-Code erstellt.

## Live-Demo

https://mobeats.github.io/design2html/

## Technologie

- **Frontend:** React und Vite
- **Hosting:** GitHub Pages
- **KI-Backend:** Base44

Das Frontend wird über GitHub Pages bereitgestellt. Datei-Upload und KI-Generierung werden weiterhin über das Base44-Backend abgewickelt.

## Entwicklung

Abhängigkeiten installieren:

```bash
npm install
```

Lokalen Entwicklungsserver starten:

```bash
npm run dev
```

Produktionsversion erstellen:

```bash
npm run build
```

## Deployment

Änderungen am Branch `main` lösen den GitHub-Actions-Workflow aus. Nach erfolgreichem Build wird die Website automatisch auf GitHub Pages veröffentlicht.
