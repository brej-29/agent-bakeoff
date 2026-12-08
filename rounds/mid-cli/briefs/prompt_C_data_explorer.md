# Multi-View Transit & Climate Data Explorer

Build an offline-capable, multi-view interactive data explorer for a bundled structured dataset (at least 60 records spanning multiple regions/stations, categories, and years). You may bundle a realistic synthetic or public-domain dataset (for example, regional transit ridership & on-time performance or coastal weather & rainfall stations).

## Goals
- Provide at least three synchronized views over the same underlying filtered dataset:
  1. **Table view**: sortable, searchable, paginated or scrollable records table with row selection/pinning.
  2. **Distribution / Chart view**: SVG/Canvas visualization (no external chart CDN) showing aggregated breakdowns by category/region.
  3. **Comparison / Timeline view**: side-by-side comparison and trend over time for the filtered subset and pinned records.
- Maintain strict state consistency across all views:
  - Applying or clearing filters (region/category, year range, text search) must immediately update the KPI summary, table, chart, and timeline.
  - Users can pin/bookmark specific records into a persistent comparison tray; pinned selections must remain visible even when filters narrow the main table, with a one-click clear/reset action.
  - Persist active filter and pinned state in URL hash and/or `localStorage`, and handle empty-filter results gracefully with a clear reset button.

## Deliverable Contract
- Pure static files (`index.html`, CSS, JS) that work offline with **no external runtime CDN dependencies**.
- Accessible UI: semantic landmarks, keyboard navigation, ARIA tab/panel semantics, responsive layout, `@media (prefers-reduced-motion: reduce)` support.
- Include a concise `README.md` explaining the dataset schema and how to run/deploy the static site.
- Include these exact `data-testid` attributes on the primary interactive elements:
  - `data-testid="dataset-summary"` (live KPI summary strip showing filtered count / aggregates)
  - `data-testid="filter-bar"` (shared filter controls container)
  - `data-testid="view-tabs"` (view switcher tabs container)
  - `data-testid="data-table"` (table view container/table)
  - `data-testid="selection-panel"` (pinned comparison tray / panel)
