"""The screen recordings were made before the real RISEUP logo was added to the app, so
they show the old placeholder mark in the top-left corner. This script samples, frame by
frame, the background colour around that mark (it changes when a dialog dims the page),
so the editor can cover the old mark with the real logo, dimmed exactly like the page.

Usage: python3 scripts/make-logo-patch.py  ->  writes src/logo-patch.json
"""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT.parent / "video-assets"

# Source-pixel geometry of the recordings (after transcoding: see video-assets/README.md).
SOURCES = {
    "screen-recordings/demo/D-UI-full.mp4": {
        "mark": [21, 15, 44, 44],      # x, y, w, h of the old mark square
        "sample": [6, 28, 10, 18],     # background sample left of the mark
        "crop": [0, 1, 0, 0],          # left, top, right, bottom px to trim (recording edge)
        "dimLogo": True,               # page overlays darken the logo too
    },
    "screen-recordings/reel/R-UI-full.mp4": {
        "mark": [25, 19, 50, 50],
        "sample": [5, 30, 14, 26],
        "crop": [3, 3, 3, 3],
        "dimLogo": False,
    },
}


def frames(path, x, y, w, h):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"crop={w}:{h}:{x}:{y}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(float)


out = {}
for rel, cfg in SOURCES.items():
    path = ASSETS / rel
    if not path.exists():
        continue
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout.split(",")
    width, height = int(probe[0]), int(probe[1])
    fps = eval(probe[2])  # e.g. "30/1"
    sx, sy, sw, sh = cfg["sample"]
    bg = [[int(round(c)) for c in f.reshape(-1, 3).mean(0)] for f in frames(path, sx, sy, sw, sh)]
    out[rel] = {"width": width, "height": height, "fps": fps, "mark": cfg["mark"], "crop": cfg["crop"], "dimLogo": cfg["dimLogo"], "bg": bg}
    print(f"{rel}: {len(bg)} frames, {width}x{height}")

(ROOT / "src" / "logo-patch.json").write_text(json.dumps(out, separators=(",", ":")))
