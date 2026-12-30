#!/usr/bin/env python3
"""Render a pre-v3 composition by interpolating layer keyframes.

This is the same playback model composition.pre-v3.json uses: each layer has
keyframes with time/x/y/w/h/rotation/opacity, and a frame is the z-sorted
composite at time t. Asset urls are resolved relative to the composition file.
"""
from __future__ import annotations

import argparse
import json
import os
import sys

from PIL import Image


PRE_V3_LAYER_KEYS = {
    "id", "url", "frames", "spriteFps", "spriteMode", "role", "name",
    "x", "y", "w", "h", "opacity", "recolorEnabled", "recolorColor",
    "outlineEnabled", "outlineColor", "outlineWidth", "z", "rotation",
    "fit", "visible", "locked", "positionConfirmed", "rig", "keyframes",
}
PRE_V3_TOP_KEYS = {
    "version", "id", "name", "width", "height", "duration",
    "referenceLayerId", "characters", "layers", "meta",
}
PRE_V3_KF_KEYS = {"time", "x", "y", "w", "h", "rotation", "opacity"}


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def lerp(a, b, t):
    return a + (b - a) * t


def sample_keyframe(keyframes, time, fallback):
    if not keyframes:
        return fallback
    if time <= keyframes[0]["time"]:
        return keyframes[0]
    if time >= keyframes[-1]["time"]:
        return keyframes[-1]
    for i in range(len(keyframes) - 1):
        a, b = keyframes[i], keyframes[i + 1]
        if a["time"] <= time <= b["time"]:
            span = b["time"] - a["time"] or 1
            u = (time - a["time"]) / span
            return {
                "time": time,
                "x": lerp(a["x"], b["x"], u),
                "y": lerp(a["y"], b["y"], u),
                "w": lerp(a["w"], b["w"], u),
                "h": lerp(a["h"], b["h"], u),
                "rotation": lerp(a["rotation"], b["rotation"], u),
                "opacity": lerp(a["opacity"], b["opacity"], u),
            }
    return keyframes[-1]


def resolve_url(comp_dir, url):
    if not url or url.startswith("data:"):
        return None
    if os.path.isabs(url):
        return url if os.path.isfile(url) else None
    cand = os.path.normpath(os.path.join(comp_dir, url))
    return cand if os.path.isfile(cand) else None


def validate(comp, comp_dir):
    missing_keys = PRE_V3_TOP_KEYS - set(comp)
    if missing_keys:
        raise SystemExit(f"missing top-level keys: {sorted(missing_keys)}")
    problems = []
    for layer in comp["layers"]:
        extra = set(layer) - PRE_V3_LAYER_KEYS
        missing = PRE_V3_LAYER_KEYS - set(layer)
        if extra or missing:
            problems.append(f"{layer.get('id')}: extra={sorted(extra)} missing={sorted(missing)}")
        for frame in layer.get("frames") or []:
            if not resolve_url(comp_dir, frame):
                problems.append(f"missing asset {frame}")
        if layer.get("url") and not str(layer["url"]).startswith("data:") and not resolve_url(comp_dir, layer["url"]):
            problems.append(f"missing url {layer['url']}")
        for item in layer.get("keyframes") or []:
            if set(item) != PRE_V3_KF_KEYS:
                problems.append(f"{layer.get('id')} keyframe keys {sorted(item)}")
                break
    return problems


def render_frame(comp, comp_dir, time):
    width, height = comp["width"], comp["height"]
    canvas = Image.new("RGBA", (width, height), (20, 22, 26, 255))
    layers = sorted(comp["layers"], key=lambda layer: layer.get("z", 0))
    for layer in layers:
        if not layer.get("visible", True):
            continue
        fallback = {
            "x": layer["x"], "y": layer["y"], "w": layer["w"], "h": layer["h"],
            "rotation": layer.get("rotation", 0), "opacity": layer.get("opacity", 1),
        }
        state = sample_keyframe(layer.get("keyframes") or [], time, fallback)
        if state["opacity"] <= 0.01:
            continue
        path = resolve_url(comp_dir, layer["url"])
        if not path:
            continue
        part = Image.open(path).convert("RGBA")
        w = max(1, int(round(state["w"] / 100 * width)))
        h = max(1, int(round(state["h"] / 100 * height)))
        x = int(round(state["x"] / 100 * width))
        y = int(round(state["y"] / 100 * height))
        if part.size != (w, h):
            part = part.resize((w, h), Image.Resampling.LANCZOS)
        if state["opacity"] < 0.999:
            alpha = part.getchannel("A").point(lambda v: int(v * state["opacity"]))
            part.putalpha(alpha)
        canvas.alpha_composite(part, (x, y))
    return canvas


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("composition")
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--times", default="")
    parser.add_argument("--step", type=int, default=0)
    args = parser.parse_args()

    comp_path = os.path.abspath(args.composition)
    comp_dir = os.path.dirname(comp_path)
    comp = load(comp_path)
    problems = validate(comp, comp_dir)
    os.makedirs(args.out_dir, exist_ok=True)
    report = {
        "composition": comp_path,
        "layers": len(comp["layers"]),
        "duration": comp["duration"],
        "problems": problems,
    }
    if problems:
        print(json.dumps(report, indent=2))
        sys.exit(1)

    times = []
    if args.times:
        times = [int(t) for t in args.times.split(",") if t.strip()]
    elif args.step:
        times = list(range(0, comp["duration"] + 1, args.step))
    else:
        times = [0]

    for t in times:
        frame = render_frame(comp, comp_dir, t)
        frame.save(os.path.join(args.out_dir, f"frame-{t:05d}.png"))
    report["rendered"] = len(times)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
