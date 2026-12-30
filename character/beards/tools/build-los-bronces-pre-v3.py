#!/usr/bin/env python3
"""Write los-bronces-animations.json in the composition.pre-v3.json schema.

The pre-v3 file is a LayerStudio composition: canvas, a v2 character block,
and layers whose motion lives entirely in keyframes
({time, x, y, w, h, rotation, opacity}). This script keeps that schema and
bakes the Los Bronces looks into those keyframes so a composition player can
step the timeline without the v3 rig settings.
"""
from __future__ import annotations

import json
import math
import os
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "los-bronces-animations.json")

SEGMENT_MS = 1500
STEP_MS = 250

EXB = {
    "neutral": "neutral",
    "happy": "raised",
    "sad": "sad",
    "surprised": "raised",
    "angry": "furrowed",
    "think": "furrowed",
}
EXM = {
    "happy": "smile",
    "sad": "frown",
    "surprised": "open",
}


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def layer_id(filename):
    return "beards-" + os.path.splitext(filename)[0]


def hand_file(side, variant):
    if variant in (None, "", "open", "rest"):
        return f"hand-{side}.png"
    if side == "left" and variant in ("count", "chin"):
        return "hand-left.png"
    return f"hand-{side}-{variant}.png"


# Showcase looks, then the 12 LB beat animations from animations.json.
LOOKS = [
    {"id": "default", "label": "Default black shirt", "expression": "neutral", "gaze": (0, 0)},
    {"id": "outfit-field-jacket", "label": "Field jacket", "expression": "neutral", "outfit": "field-jacket", "gaze": (0, 0)},
    {"id": "outfit-hivis-vest", "label": "Hi-vis vest", "expression": "neutral", "outfit": "hivis-vest", "gaze": (0, 0)},
    {"id": "hat-hardhat", "label": "Hard hat", "expression": "neutral", "accessories": ["hardhat"], "gaze": (0, 0)},
    {"id": "glasses-safety", "label": "Safety glasses", "expression": "neutral", "accessories": ["safety-glasses"], "gaze": (0, 0)},
    {"id": "prop-clipboard", "label": "Clipboard", "expression": "think", "accessories": ["clipboard"], "hands": ("open", "hold"), "gaze": (-0.25, 0.2)},
    {"id": "prop-document", "label": "Document", "expression": "neutral", "accessories": ["document"], "hands": ("hold", "open"), "gaze": (-0.2, 0.2)},
    {"id": "prop-map", "label": "Site map", "expression": "neutral", "accessories": ["map"], "hands": ("hold", "open"), "gaze": (-0.35, 0.25)},
    {"id": "prop-magnifier", "label": "Magnifying glass", "expression": "angry", "accessories": ["magnifier"], "hands": ("hold", "open"), "gaze": (-0.3, 0.15)},
    {"id": "gesture-point", "label": "Gesture point", "expression": "neutral", "hands": ("open", "point"), "gaze": (0.35, 0.1)},
    {"id": "gesture-point-left", "label": "Gesture point left", "expression": "neutral", "hands": ("point", "open"), "gaze": (-0.35, 0.1)},
    {"id": "gesture-explain", "label": "Gesture explain", "expression": "happy", "hands": ("explain", "explain"), "gaze": (0, 0)},
    {"id": "gesture-count", "label": "Gesture count", "expression": "neutral", "hands": ("open", "count"), "gaze": (0.15, 0.05)},
    {"id": "gesture-chin", "label": "Gesture chin", "expression": "sad", "hands": ("open", "chin"), "gaze": (0.1, 0.3)},
    {"id": "gesture-shrug", "label": "Gesture shrug", "expression": "sad", "hands": ("shrug", "shrug"), "gaze": (-0.2, 0.05)},
    {"id": "gesture-hold", "label": "Gesture hold", "expression": "neutral", "hands": ("hold", "hold"), "gaze": (0, 0.1)},
    {"id": "gaze-camera", "label": "Gaze camera", "expression": "neutral", "gaze": (0, 0)},
    {"id": "gaze-map", "label": "Gaze map", "expression": "neutral", "accessories": ["map"], "hands": ("hold", "open"), "gaze": (-0.4, 0.35)},
    {"id": "gaze-away", "label": "Gaze away", "expression": "neutral", "gaze": (-0.55, -0.05)},
    {"id": "gaze-down-reflect", "label": "Gaze down", "expression": "sad", "gaze": (0.05, 0.45)},
    {"id": "emotion-concern", "label": "Emotion concern", "expression": "sad", "gaze": (0, 0.3)},
    {"id": "emotion-skepticism", "label": "Emotion skepticism", "expression": "angry", "gaze": (-0.4, 0.05)},
    {"id": "emotion-determination", "label": "Emotion determination", "expression": "angry", "gaze": (0, 0)},
    {"id": "emotion-revelation", "label": "Emotion revelation", "expression": "surprised", "gaze": (0, 0)},
]


def lb_looks():
    data = load(os.path.join(ROOT, "animations.json"))
    looks = []
    for anim in data["animations"]:
        if not str(anim.get("id", "")).startswith("lb-"):
            continue
        s = anim["settings"]
        outfit = s.get("outfit") or "default"
        accessories = list(s.get("accessories") or [])
        if outfit == "mine-ppe":
            accessories = list(dict.fromkeys(accessories + ["hardhat", "hivis-vest", "safety-glasses"]))
            outfit = "hivis-vest"
        looks.append({
            "id": anim["id"],
            "label": anim["name"],
            "expression": s.get("expression") or "neutral",
            "outfit": outfit,
            "accessories": accessories,
            "hands": (s.get("handLeft") or "open", s.get("handRight") or "open"),
            "gaze": (s.get("gazeX") or 0, s.get("gazeY") or 0),
        })
    return looks


def visible_files(look):
    files = set()
    outfit = look.get("outfit") or "default"
    if outfit == "field-jacket":
        files.add("outfit-field-jacket.png")
    if outfit in ("hivis-vest", "mine-ppe"):
        files.add("outfit-hivis-vest.png")
    acc_map = {
        "clipboard": "prop-clipboard.png",
        "document": "prop-document.png",
        "map": "prop-map.png",
        "magnifier": "prop-magnifier.png",
        "hardhat": "hat-hardhat.png",
        "hivis-vest": "outfit-hivis-vest.png",
        "safety-glasses": "glasses-safety.png",
        "field-jacket": "outfit-field-jacket.png",
    }
    for acc in look.get("accessories") or []:
        if acc in acc_map:
            files.add(acc_map[acc])
    left, right = look.get("hands") or ("open", "open")
    files.add(hand_file("left", left))
    files.add(hand_file("right", right))
    expr = look.get("expression") or "neutral"
    brow = EXB.get(expr, "neutral")
    mouth = EXM.get(expr, "rest")
    files.add(f"brow-left-{brow}.png")
    files.add(f"brow-right-{brow}.png")
    files.add(f"mouth-{mouth}.png")
    return files


ALWAYS_ON = {
    "face-base.png",
    "shirt.png",
    "beard.png",
    "hair-front.png",
    "hair-back.png",
    "ear-left.png",
    "ear-right.png",
    "mustache-upper.png",
    "eye-white-left.png",
    "eye-white-right.png",
    "pupil-left.png",
    "pupil-right.png",
    "eye-highlight-left.png",
    "eye-highlight-right.png",
}

HAND_FILES = {
    "hand-left.png", "hand-right.png",
    "hand-left-point.png", "hand-right-point.png",
    "hand-left-explain.png", "hand-right-explain.png",
    "hand-right-count.png", "hand-right-chin.png",
    "hand-left-shrug.png", "hand-right-shrug.png",
    "hand-left-hold.png", "hand-right-hold.png",
}

STORY_TOGGLE = {
    "outfit-field-jacket.png", "outfit-hivis-vest.png", "hat-hardhat.png",
    "glasses-safety.png", "prop-clipboard.png", "prop-document.png",
    "prop-map.png", "prop-magnifier.png",
}


def breathe_box(box, t, amount=0.012):
    phase = math.sin((t / 1000.0) * 1.5)
    scale = 1 + amount * phase
    # scale from the bottom edge, matching the v3 breathe pivot
    h = box["h"] * scale
    y = box["y"] + box["h"] - h
    w = box["w"] * (1 + amount * 0.35 * phase)
    x = box["x"] + (box["w"] - w) / 2
    return x, y, w, h


def gaze_box(box, gaze):
    gx, gy = gaze
    return box["x"] + gx * 1.6, box["y"] + gy * 1.2, box["w"], box["h"]


def make_layer(asset, keyframes, role):
    box = asset["box"]
    path = "assets/" + asset["file"]
    return {
        "id": layer_id(asset["file"]),
        "url": path,
        "frames": [path],
        "spriteFps": 1,
        "spriteMode": "once",
        "role": role,
        "name": asset["name"],
        "x": box["x"],
        "y": box["y"],
        "w": box["w"],
        "h": box["h"],
        "opacity": 1 if asset["file"] in ALWAYS_ON else 0,
        "recolorEnabled": False,
        "recolorColor": "#ffffff",
        "outlineEnabled": False,
        "outlineColor": "#000000",
        "outlineWidth": 3,
        "z": asset["z"],
        "rotation": 0,
        "fit": "contain",
        "visible": True,
        "locked": False,
        "positionConfirmed": True,
        "rig": False,
        "keyframes": keyframes,
    }


def kf(time, box, opacity, gaze=None, breathe=False):
    if gaze is not None:
        x, y, w, h = gaze_box(box, gaze)
    elif breathe:
        x, y, w, h = breathe_box(box, time)
    else:
        x, y, w, h = box["x"], box["y"], box["w"], box["h"]
    return {
        "time": time,
        "x": round(x, 4),
        "y": round(y, 4),
        "w": round(w, 4),
        "h": round(h, 4),
        "rotation": 0,
        "opacity": opacity,
    }


def build():
    manifest = load(os.path.join(ASSETS, "manifest.json"))
    assets = manifest["assets"]
    looks = LOOKS + lb_looks()
    duration = len(looks) * SEGMENT_MS
    times = list(range(0, duration + 1, STEP_MS))
    if times[-1] != duration:
        times.append(duration)

    def look_at(t):
        idx = min(len(looks) - 1, t // SEGMENT_MS)
        return looks[idx]

    layers = [{
        "id": "reference",
        "url": "reference.png",
        "frames": ["reference.png"],
        "spriteFps": 1,
        "spriteMode": "once",
        "role": "background",
        "name": "Final image",
        "x": 0,
        "y": 0,
        "w": 100,
        "h": 100,
        "opacity": 0,
        "recolorEnabled": False,
        "recolorColor": "#ffffff",
        "outlineEnabled": False,
        "outlineColor": "#000000",
        "outlineWidth": 3,
        "z": 0,
        "rotation": 0,
        "fit": "contain",
        "visible": False,
        "locked": True,
        "positionConfirmed": True,
        "rig": False,
        "keyframes": [],
    }]

    parts = {
        "eyes": [],
        "pupils": [],
        "brows": [],
        "mouth": [],
        "beard": [],
        "head": [],
        "body": [],
        "hands": [],
        "face": [],
        "eyelids": [],
        "ears": [],
        "mustache": [],
        "fx": [],
    }

    for asset in assets:
        filename = asset["file"]
        keyframes = []
        for t in times:
            look = look_at(duration - 1 if t >= duration else t)
            shown = visible_files(look)
            opacity = 0
            if filename in ALWAYS_ON:
                opacity = 1
            elif filename in shown:
                opacity = 1
            # blink once in the middle of each segment
            if filename.startswith("eyelid-"):
                local = t % SEGMENT_MS
                if filename.startswith("eyelid-half") and local == 500:
                    opacity = 1
                elif filename.startswith("eyelid-closed") and local == 750:
                    opacity = 1
                else:
                    opacity = 0
            gaze = None
            breathe = False
            if filename.startswith(("pupil-", "eye-highlight-")):
                gaze = look.get("gaze") or (0, 0)
            elif filename in ("shirt.png", "outfit-field-jacket.png", "outfit-hivis-vest.png", "beard.png"):
                breathe = True
            keyframes.append(kf(t, asset["box"], opacity, gaze=gaze, breathe=breathe))
        role = "prop" if filename.startswith("prop-") else "character-part"
        layers.append(make_layer(asset, keyframes, role))
        lid = layer_id(filename)
        part = asset.get("part")
        if part in parts:
            parts[part].append(lid)
        elif part == "highlights":
            parts["eyes"].append(lid)
        elif part == "head":
            parts["head"].append(lid)

    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    composition = {
        "version": 1,
        "id": "beards-los-bronces-pre-v3",
        "name": "beards-los-bronces",
        "width": 348,
        "height": 546,
        "duration": duration,
        "referenceLayerId": "reference",
        "characters": [
            {
                "id": "character-1",
                "name": "Beards",
                "parts": {
                    "eyes": parts["eyes"],
                    "pupils": parts["pupils"],
                    "brows": parts["brows"],
                    "mouth": parts["mouth"],
                    "beard": parts["beard"],
                    "head": parts["head"],
                    "body": parts["body"],
                    "hands": parts["hands"],
                },
                "hidden": [],
                "coverLayerId": None,
                "settings": {
                    "expression": "neutral",
                    "blink": False,
                    "blinkRate": 12,
                    "blinkAmount": 0.9,
                    "talk": False,
                    "talkIntensity": 0.55,
                    "talkSpeed": 1,
                    "gazeX": 0.2,
                    "gazeY": -0.5,
                    "eyeWander": False,
                    "breathe": True,
                    "breatheAmount": 0.4,
                },
                "applied": True,
                "detected": True,
                "rigVersion": 2,
            }
        ],
        "layers": layers,
        "meta": {
            "source": "los-bronces-pack",
            "zipName": "",
            "referenceName": "reference.png",
            "referenceUrl": "reference.png",
            "segmentCount": len(looks),
            "createdAt": now,
            "updatedAt": now,
            "storage": "character/beards",
            "context": "Los Bronces looks baked as pre-v3 composition keyframes",
            "director": {
                "vision": "",
                "text": "",
            },
        },
    }
    # Keep a sidecar index out of the composition so the schema stays identical.
    index = {
        "segmentMs": SEGMENT_MS,
        "segments": [
            {"id": look["id"], "label": look["label"], "start": i * SEGMENT_MS, "end": (i + 1) * SEGMENT_MS}
            for i, look in enumerate(looks)
        ],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(composition, f, indent=2)
        f.write("\n")
    with open(os.path.join(ROOT, "preview", "los-bronces-pre-v3-segments.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, indent=2)
        f.write("\n")
    print(f"wrote {OUT} layers={len(layers)} duration={duration} segments={len(looks)}")


if __name__ == "__main__":
    build()
