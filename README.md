# BrandKit

A free, open-source brand guidelines generator for designers and small teams. Build a coherent brand book right in your browser, using your own logo assets, color system, typography, and brand story.

## What it does

- Generates eight 16:9 landscape guideline pages in real time: cover, brand story, logo system, color palette, typography, visual language, logo usage, and voice/contact.
- Supports primary and reverse SVG, PNG, JPEG, and WebP logos.
- Supports installed fonts or locally uploaded TTF, OTF, WOFF, and WOFF2 fonts (subject to browser support and font licensing).
- Provides named HEX and RGB colors and evaluates the ink/paper contrast ratio.
- Saves editable project JSON, including uploaded assets, and reopens it later.
- Exports a landscape document using your browser's **Print → Save as PDF** dialog. Enable background graphics if your print dialog requires it.
- Processes project data entirely on-device. No account, analytics, upload endpoint, or paid API.

## Run locally

```sh
git clone https://github.com/adilhassan86/brandkit.git
cd brandkit
python3 -m http.server 8000
```

Open http://localhost:8000 in a current browser. There is no build step or runtime package dependency.

## Usage

1. Enter brand details and upload approved primary and reverse logos.
2. Set the five palette colors and typography (upload a font only if you have appropriate rights).
3. Replace the sample brand story, mission, voice, tagline, and logo rules.
4. Review every page in the navigator. Export your project JSON so it remains editable in BrandKit.
5. Select Export PDF and choose Save as PDF in your browser print dialog. Inspect the resulting PDF before distribution.

The sample identity is an illustrative fictional project. The document has fixed templates and eight pages; it is not a free-form Illustrator replacement. PDF output is a presentation document, not a guaranteed editable vector PDF or a prepress-ready CMYK file. Exact print rendering and font embedding vary by browser. Uploaded assets are included in exported JSON; treat those project files as private when they contain client material.

## Testing

Open `/tests/` on the local server to run the browser regression tests for color math, schema validation and asset handling.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). Issues and focused pull requests are welcome. See [SECURITY.md](SECURITY.md) for security scope.

## License

MIT — [LICENSE](LICENSE).
