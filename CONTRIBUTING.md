# Contributing to BrandKit

Thanks for helping build a free tool for brand designers.

- Open an issue describing a reproducible bug or useful feature before undertaking large changes.
- Clone your fork, serve it with a local static HTTP server and create a focused branch.
- Run the browser regression suite in `tests/`. Check all eight guideline pages at desktop and phone widths and inspect printed PDF output when changing layout.
- Keep user artwork and project state on-device. Never insert imported SVG markup into the active DOM; use image elements. Preserve the Content Security Policy and validate imported projects and file types.
- Use fictional or original artwork in fixtures, never confidential client material.
- Submit a pull request explaining the change, testing, limitations, and any migration requirements.

Future contributions could include more print layouts, user-selectable page sections, editable vector exports, and accessibility improvements.
