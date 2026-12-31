# BrandKit Studio

[Open the live editor](https://adilhassan86.github.io/brandkit/)

BrandKit is a free, open-source brand-book editor for designers and small teams. Create real visual identity manuals directly in a browser, without an account or a server upload.

## Quick start

1. Enter your brand name. Add a logo, tagline or colors if you have them.
2. All eight mockups are included. Select a tile in Mockups to remove or restore a scene.
3. Review each page, then choose Save as PDF, Download web page or Save editable project. Reopen the editable file using Open project.

Switch between Simple mode and Advanced editor at any time to keep editing the same book. Use Advanced editor for custom layouts, font files, custom mockup artwork and page management. The editor works in memory, so save a project before closing the tab.

## Edit a page directly

Open a page, then drag a layer or select it from Layers. Use corners for proportional resizing, sides to stretch, and the round arrow to rotate. Hold Shift while rotating to snap in 15° steps. Arrow keys nudge a selected element. The X and Y offsets are percentages of the page width, measured from the template position.

### Align and distribute

Select an element and use the buttons below the preview to align its edges or center to the canvas. Shift-click to add or remove layers. On a touchscreen, enable **Select multiple** in Layers, then tap the elements or choose them from the layer list.

With multiple layers, **Selection** uses the combined bounds of the selected layers. Choose **Canvas** to align each layer to the page instead. Alignment uses the displayed layer boxes, including rotation. Locked and hidden layers are excluded.

With at least three layers, choose horizontal or vertical spacing for equal gaps. Open **•••** to distribute by edges or centers. The outer two layers stay in place. One Undo reverses the entire operation.

### Other controls

Double-click text to edit it, or use the panel for color, size, opacity, stacking within a group, artwork, visibility and locking. Layers also lets you add text, images and shapes. Done or Escape returns to brand settings. Edits apply to one page. Reset clears that layer's overrides. An imported image is one object, including an SVG. Mockup photographs are flat backgrounds with editable overlays.

For an older project, use **Restore missing pages** under Brand in Simple mode to insert missing templates up to the 64-page limit. This keeps existing pages and cannot recover previously discarded custom content.

## Studio v2

- Create a blank document, an 8-page essentials kit, an 8-page mockup presentation, or a 35-page complete book. Add up to 64 pages from 32 templates, including chapter dividers, logo construction, clear space, logo variations, separate type specimens, typography hierarchy, color pairings, image galleries, campaign posters, custom editorial, a layer-based free-position canvas and closing pages.
- Add, duplicate, reorder by dragging or buttons, delete, and preview pages in an overview. Undo and redo recent changes.
- Use 16:9, 4:3, A4 landscape, or square formats. Set global margins, header/footer visibility, chapter navigation, type scale, weight, letter spacing, line height, logo scale and sizing guidance.
- Override a page's headline, copy, caption, background/text color, type and logo scale, margin, alignment, header/footer and motif. The custom canvas provides draggable headline, body, logo, image, shape and caption layers with precise position, size, rotation, opacity, color and stacking controls. Image templates support local artwork, cover/contain, placement, width and split/full-bleed layouts.
- Upload primary, reverse, symbol and monochrome logos. Use local SVG, PNG, JPEG, or WebP artwork and local TTF, OTF, WOFF or WOFF2 fonts.
- Set five core colors and up to ten extended colors. Show HEX, RGB, optional approximate CMYK and contrast ratios. Download CSS variables, GIMP palette and palette JSON.
- Export the current page or the entire book to PDF via the browser print dialog, or download a self-contained HTML book.
- Save and reopen an editable project JSON (including uploaded artwork and fonts); v1 files remain compatible.

## Run locally

```sh
git clone https://github.com/adilhassan86/brandkit.git
cd brandkit
python3 -m http.server 8000
```

Open http://localhost:8000. There is no build step or package dependency.

## Workflow

1. Choose **New book** to begin with a complete book, essential kit or empty document.
2. Set brand info, logo variations, colors and typefaces; upload assets you own or are authorized to use.
3. In **Design**, set the overall document format, margins, typography and chapter system.
4. Add a page from the template library and use the **Page** inspector to tune its content and composition. Drag page buttons to reorder or use the Move controls.
5. Save the editable project JSON as a working file. Export all pages or the current page. In the PDF dialog select Save as PDF and enable background graphics.
6. Review every page at full size and inspect the exported file before delivery.

## Limitations

The editor uses responsive editorial templates plus a free-position canvas with six editable layers rather than a fully general vector editor. Construction grids and logo spacing diagrams are illustrative; place your own approved blueprint where exact geometry matters. Logo-size settings are documentation values, not a measurement of the uploaded artwork. Browser PDF output is not a certified CMYK/prepress file or native editable Illustrator document. Font weights depend on the installed/uploaded font; a single uploaded face may be synthesized by the browser. Very long copy, large type, or narrow layout choices can overflow; reduce text or adjust the page. Asset limits are 10 MB per artwork, 5 MB per font and 160 MB for saved/imported projects. Keep project and standalone HTML exports private when they contain client material or restricted fonts.

## Tests

Open [/tests/](https://adilhassan86.github.io/brandkit/tests/) in a browser. Regression tests cover v1 compatibility, page normalization, asset validation, color math, palette export and template limits.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md). Contributions through issues and focused pull requests are welcome.

MIT — [LICENSE](LICENSE).

### Mockup presentations

Use **Mockups** in the Pages toolbar to insert one scene or all eight after the current page. **New book → Mockup presentation** creates a standalone set. The Complete book also includes the scenes in Applications.

- ID card, iPhone app icon, business card and wall poster use editable brand details or uploaded artwork. The ID upload is a portrait. Other uploads replace the generated design.
- T-shirt, hoodie, canvas tote and coffee cup support print size, position and single-color masks. Use transparent logos and keep the print within the product.
- These are 2D overlays on AI-generated, 768 × 512 px scene backgrounds. They illustrate placement, not production color, garment fit or fabric deformation. Each scene uses one quadrant of an embedded WebP sheet so standalone HTML needs no external image server.
