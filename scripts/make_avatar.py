#!/usr/bin/env python3
"""Crop the extracted portrait to a square avatar and optimize for web use.

Source: /home/z/my-project/scripts/svg2_0.jpg (992x1058, face in upper-middle)
Output: /home/z/my-project/public/mishu-avatar.jpg (512x512, top-anchored crop)
"""
from PIL import Image

SRC = "/home/z/my-project/scripts/svg2_0.jpg"
DST = "/home/z/my-project/public/mishu-avatar.jpg"

img = Image.open(SRC).convert("RGB")
w, h = img.size
print("source:", img.size)

# Top-anchored square crop: keep top of head, trim bottom (shirt area)
side = min(w, h)  # 992
img_sq = img.crop((0, 0, side, side))
print("square crop:", img_sq.size)

# Resize down to 512x512 (plenty for 2x retina of 36px nav + 56px blog plate)
img_out = img_sq.resize((512, 512), Image.LANCZOS)

# Save optimized JPEG
img_out.save(DST, "JPEG", quality=85, optimize=True, progressive=True)

import os
print("saved:", DST, os.path.getsize(DST), "bytes")
