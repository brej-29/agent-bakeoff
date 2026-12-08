# Script Structure Explorer

Build an interactive, offline-capable static web application that lets users inspect how Malayalam and Tamil text decomposes into Unicode code points and user-perceived letter clusters (grapheme clusters).

## Goals
- Let users enter or paste arbitrary Malayalam and Tamil text and immediately inspect its structure.
- Include curated example presets covering:
  - Malayalam conjuncts (e.g., `ക്ഷ`, `ന്ത`, `ങ്ക`)
  - Malayalam chillu letters in both atomic (`ൻ`, `ർ`, `ൽ`, `ൾ`, `ൺ`) and legacy virama+ZWJ (`ന്\u200d` / `ന\u0D4D\u200D`) forms
  - Zero-Width Joiner (`ZWJ`, `U+200D`) and Zero-Width Non-Joiner (`ZWNJ`, `U+200C`) effects on conjunct formation
  - Tamil vowel-sign composition and decomposition (e.g., `கொ` `U+0B95 U+0BCA` vs `க` + `ெ` + `ா`)
  - Virama (`്` `U+0D4D`) and pulli (`்` `U+0BCD`)
- Support switching Unicode normalization forms (`NONE`, `NFC`, `NFD`, `NFKC`, `NFKD`) and show how normalization changes code point count, code point sequence, and cluster grouping.
- Highlight invisible/format characters (`ZWJ`, `ZWNJ`, virama/pulli, combining marks) clearly in both the cluster breakdown and the code point table.

## Deliverable Contract
- Pure static files (`index.html`, CSS, JS) that work offline when served over HTTP or opened locally, with **no external runtime CDN dependencies** (zero external `<script>` or `<link>` URLs).
- Accessible UI: semantic landmarks, keyboard navigation, clear contrast, responsive layout across mobile and desktop, and `@media (prefers-reduced-motion: reduce)` support.
- Include a concise `README.md` explaining how to run and deploy the static site.
- Include these exact `data-testid` attributes on the primary interactive elements:
  - `data-testid="script-input"` (main text input / textarea)
  - `data-testid="normalization-select"` (normalization form selector)
  - `data-testid="grapheme-count"` (displayed grapheme cluster count)
  - `data-testid="codepoint-count"` (displayed Unicode code point count)
  - `data-testid="cluster-list"` (container rendering the grapheme/cluster breakdown)
  - `data-testid="preset-list"` (container holding the example preset buttons)
