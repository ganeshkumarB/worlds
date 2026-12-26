# Worlds

The entrance to my work: five floating worlds that lead to the portfolio, Kalai Kit, Mascot Gallery, Prompt Gallery and how I work.

- `docs/` is the live page (GitHub Pages serves it as it is). Run: `python3 -m http.server 8840 -d docs`.
- `docs/gate/` is the way between this page and the sites: clouds close, the page changes, the same clouds part. Every site keeps a copy; change it here first, then copy it to all. `python3 tools/preview_all.py` runs the five sites together on this computer.
- `source/` holds the Blender scripts that make the worlds. Paths in `source/README.md` are from the Portfolio repo they came from.
- Raise `?v=` in `docs/index.html` when `app.js`, `worlds.css`, a model or a picture changes.
- This page is also the first page of https://ganeshuxcraft.in/. Publishing a change there: run `python3 tools/s/release.py` in the Portfolio source, which copies `docs/`, then deploy that site.
