# Release boundary

The public candidate is built from an exact list of reviewed files. Text goes through the text checks. Binary files, the share card and the unmodified Fontsource OFL fonts, require their pinned SHA-256 digests in gate.mjs. Regenerate a pin only after reviewing the changed file. The working directory contains separate operator-only local assets. Only the standalone candidate is eligible for sign-off. A raw Git push from a study checkout would include unreviewed history.

## Local steps

Run from the repository root with Node 24. Set STUDY_ROOT to the private study checkout for the pinned operator scanner. Load OMNIROUTE_API_KEY into the operator process environment through the existing private mechanism. Keep its value out of command arguments, transcripts, files and reports.

1. Run `node analysis/check.mjs`.
2. Run `node release/gate.mjs prepare`. This creates a new ignored candidate directory and SHA256SUMS. It refuses an existing destination. Choose a fresh candidate name with the optional final argument. Each file is selected by exact relative path.
3. Inspect the standalone candidate, paths, notices and manifest. Review free text for identifying information, embedded payloads, screenshot content and tool evidence. Confirm redistribution rights. The numerical projections and commitments come from allowlisted study fields. Review local gallery renditions as a separate product.
4. Run `node release/gate.mjs verify` in the credential-loaded window using the same candidate name. This checks the file set and manifest, a self-contained exact match for the key in every path and byte (plain, base64 and URL-encoded), the pinned scanner sources, safe tree, signature rules and text and pinned-media checks. The output is status only. An absent key blocks verification.
5. Immediately before transfer, run the same verification again, compare the manifest digest with the one reviewed by the owner, and obtain explicit approval of that exact artifact. A changed byte requires another review. Create the public repository from those files with the owner's Git identity. Keep deployment secrets, practice databases, catalog joins and local gallery staging outside it.

## Mirrors and later rounds

GitHub is canonical. For a later Hugging Face dataset or Kaggle dataset, use the exact reviewed round files plus a separately scanned dataset card. Record the Git tag, round ID, canonical manifest digest, per-file hashes, field definitions, version, limits, licenses and citation. Match hashes after download. Publish subsequent rounds as new versions with separate commitments and protocols. Any authorized hidden-test release gets a separate manifest and a dated disclosure after the flagship decision.

## Build renditions

The site serves selected HTML, CSS, JavaScript and textual vector files from each build. It excludes run homes, raw trees, traces, tool input/output, binary assets, embedded images and original Git history. Missing fonts are restored at view time from the same open-source family each build requested, using unmodified Fontsource files. Missing raster images cannot be restored, so any image that fails to load is hidden in every build alike. Each rendition runs inside a sandboxed opaque-origin frame with no network access, no navigation of the parent and no same-origin storage, which can limit persistence and clipboard behaviour. Regrading uses the archived originals.

## Site packaging and hosting

All site paths are relative, so the same files work at a domain root or under a subpath such as `/agent-bakeoff/`.

- **Static host (GitHub Pages or Cloudflare Pages).** Run `node release/site-assets.mjs CANDIDATE_NAME`. Publish the resulting `-web` directory as is. It includes `.nojekyll` and the static answer key.
- **Cloudflare Worker.** Run `node release/site-assets.mjs CANDIDATE_NAME --worker`. It writes `dist/worker`, which omits the answer key and is the folder [wrangler.jsonc](../wrangler.jsonc) deploys. Steps, including the portfolio forwarder, are in [the deploy notes](../deploy/README.md).
- **Under brejesh.is-a.dev/agent-bakeoff.** That domain points at the owner's Cloudflare Pages portfolio project. Either copy the `-web` directory into the portfolio's output as `agent-bakeoff/`, or deploy this site as its own Pages project or Worker and add a small Pages Function to the portfolio at `functions/agent-bakeoff/[[path]].js` that forwards `/agent-bakeoff/*` to it. The page calls `api/round` relative to itself, so the forwarded path reaches the Worker unchanged.

Keep the project root, SQLite files, operator scripts and private catalog outside static hosting. The social card URL in index.html assumes https://brejesh.is-a.dev/agent-bakeoff/; change it if the origin changes. Verify the final hosted file list and bytes against the reviewed candidate before any transfer.
