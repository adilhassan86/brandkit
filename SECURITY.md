# Security

BrandKit is a client-side application with no project upload endpoint. Imported project JSON is normalized against a known schema; assets are bounded by size and checked for supported format signatures. SVG logos are decoded as isolated image content, not injected as live SVG DOM. The Content Security Policy prevents app scripts from making network connections.

This is not an independently audited file sanitizer. A malicious or unusually complex SVG, raster image or font may stress browser decoders. Use only assets you trust and have permission to use. Exported JSON contains the full project, including embedded logo and font data; do not publish confidential projects.

Report suspected vulnerabilities using GitHub private vulnerability reporting if available. If unavailable, open a public issue requesting a private contact channel without posting exploit details or confidential artwork.

Studio v2 additionally bounds document page counts, page settings, color values, and artwork sizes. Standalone HTML export embeds assets, and is intended for authorized sharing only. Do not include private client artwork or fonts that prohibit redistribution. The editor's approximate color conversions and illustrative logo measurements are not production guarantees.
