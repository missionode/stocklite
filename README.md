# StockLite — Mini Inventory App (HTML + CSS + Vanilla JS)

Lightweight inventory tracking for shops, salons, and small manufacturers. Real-time quantities, low-stock alerts, movement history, and a quick profit snapshot. Mobile-friendly and runs fully in the browser.

## Tech
- HTML, CSS, Vanilla JS
- Tailwind (CDN) + Typography plugin
- LocalStorage for persistence (Export/Import JSON)

## Pages
- Dashboard (`index.html`)
- Products (`products.html`)
- Stock In/Out (`stock.html`)
- Reports (`reports.html`)
- Preferences (`preferences.html`)
- Help (`help.html`)
- About (`about.html`)

## Branding
All top-level brand text and contacts come from `assets/branding.json`. Logos:
- `assets/logoipsum-395.svg` (with name)
- `assets/logoipsum-396.svg` (mark)

Place your uploaded SVGs into `assets/` with those names. The app recolors SVG fills/strokes to the theme’s primary color.

## Run
Open `index.html` in a browser. For best results, serve with any static server (e.g., Python):
python3 -m http.server 8080

## Data Model
- `products[]`: `{ id, name, sku, category, supplier, unitCost, sellPrice, minStock, expiry? }`
- `moves[]`: `{ id, sku, qty, type: "IN"|"OUT", note?, ts }`
- `prefs`: `{ dark, alerts:{whatsapp,sms}, autoDownload }`

## Backups
- Export JSON from Preferences or Reports
- Import JSON from Preferences
- Optional “Auto-download on change” emits a file after every data change

## Roadmap
- Optional WhatsApp/SMS integration for alerts
- Barcode scanner input helper
- Multi-branch sync via API
- File System Access API for true auto-save to a chosen JSON

## License
MIT
