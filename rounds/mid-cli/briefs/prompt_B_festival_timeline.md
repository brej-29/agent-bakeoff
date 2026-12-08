# Kerala Festival and Season Timeline

Build a design-heavy, bilingual (Malayalam and English) interactive seasonal and festival timeline for Kerala, celebrating the Malayalam calendar (`കൊല്ലവർഷം` / Kollavarsham), seasonal transitions, and major cultural festivals.

## Goals
- Present a curated timeline of at least 10 major Kerala festivals and seasonal observances across the Malayalam year (for example: Onam, Vishu, Thrissur Pooram, Theyyam, Makaravilakku, Attukal Pongala, Navaratri / Vidyarambham, Thiruvathira, Kochi-Muziris / Monsoon Karkidakam observances, Eid al-Fitr / Ramadan regional traditions, Christmas / Perunnal).
- Support genuine bilingual presentation with a language mode switcher (`English`, `Malayalam`, and `Bilingual`) so headings, month/season names, festival titles, and descriptions render cleanly in both Malayalam (`മലയാളം`) and English.
- Organize festivals by Kerala's seasons (e.g., `Karkidakam` Monsoon, `Chingam` Harvest, `Vrishchikam–Dhanu` Winter/Pilgrimage, `Medam` Summer/New Year) and allow filtering by season as well as text search across both languages.
- Provide a rich detail view when a festival is selected (Malayalam month, season, significance, culinary/cultural notes).

## Deliverable Contract
- Pure static files (`index.html`, CSS, JS) that work offline with **no external runtime CDN dependencies**.
- High visual and typographic craft for both Latin and Malayalam scripts (clean line-height, readable `Noto Sans Malayalam` / system Malayalam fallback stack, responsive layout, `@media (prefers-reduced-motion: reduce)` support, full keyboard accessibility).
- Include a concise `README.md` explaining how to run and deploy the static site.
- Include these exact `data-testid` attributes on the primary interactive elements:
  - `data-testid="lang-toggle"` (language mode switcher container or control)
  - `data-testid="season-filter"` (season filter controls container or select)
  - `data-testid="search-input"` (search input for filtering festivals)
  - `data-testid="timeline-list"` (timeline cards/items container)
  - `data-testid="festival-detail"` (selected festival detail panel)
