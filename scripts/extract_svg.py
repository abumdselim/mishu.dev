#!/usr/bin/env python3
"""Extract embedded raster image from SVG wrapper and inspect SVG structure."""
import base64
import re
import sys

path = sys.argv[1] if len(sys.argv) > 1 else "/home/z/my-project/upload/Mishu (2).svg"
out_prefix = sys.argv[2] if len(sys.argv) > 2 else "/home/z/my-project/scripts/svg_extract"

with open(path, "r", encoding="utf-8", errors="ignore") as f:
    svg = f.read()

print("SVG length:", len(svg))
print("SVG head:", svg[:400].replace("\n", " "))
print("---")

# Find all image hrefs
matches = re.findall(r'(?:xlink:href|href)="data:image/(\w+);base64,([A-Za-z0-9+/=]+)"', svg)
print(f"Found {len(matches)} embedded image(s)")
for i, (fmt, b64) in enumerate(matches):
    raw = base64.b64decode(b64)
    out = f"{out_prefix}_{i}.{fmt if fmt != 'jpeg' else 'jpg'}"
    with open(out, "wb") as g:
        g.write(raw)
    print(f"  [{i}] format={fmt} bytes={len(raw)} -> {out}")

# Print any vector elements (path/rect/text) outside of defs to know if it has real vector art
tags = re.findall(r"<(path|rect|circle|text|polygon|line)\b", svg)
print("Vector elements found:", {t: tags.count(t) for t in set(tags)})
