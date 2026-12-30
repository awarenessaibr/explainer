#!/usr/bin/env python3
"""Wire Los Bronces story layers into animations, composition and the agent spec."""
from __future__ import annotations

import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def dump(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")


BASE_SETTINGS = {
    "expression": "neutral",
    "blink": True,
    "blinkRate": 12,
    "blinkAmount": 0.9,
    "talk": False,
    "talkIntensity": 0.55,
    "talkSpeed": 1,
    "mouthOpen": 1,
    "gazeX": 0,
    "gazeY": 0,
    "eyeWander": True,
    "breathe": True,
    "breatheAmount": 0.4,
    "headSway": 0.5,
    "pulseAmount": 0,
    "saccade": True,
    "saccadeRate": 2.0,
    "gazeRange": 0.3,
    "handGesture": "rest",
    "speechText": "",
    "speechRate": 1,
    "speechStart": 0,
    "mouthPose": "",
    "outfit": "default",
    "accessories": [],
    "handLeft": "open",
    "handRight": "open",
}


def anim(id_, name, description, **overrides):
    settings = dict(BASE_SETTINGS)
    settings.update(overrides)
    return {
        "id": id_,
        "name": name,
        "description": description,
        "duration": 10000,
        "settings": settings,
    }


NEW_ANIMATIONS = [
    anim(
        "lb-welcome",
        "LB — Welcome",
        "Field jacket, open explaining hands, look at camera",
        expression="happy",
        outfit="field-jacket",
        handGesture="explain",
        handLeft="explain",
        handRight="explain",
        gazeX=0,
        gazeY=0,
        speechText="Welcome. This is Los Bronces, a mine run by Anglo American in Chile.",
        talk=False,
    ),
    anim(
        "lb-how-to-read",
        "LB — How to read",
        "Clipboard and pointing, furrowed think brows, look at the page",
        expression="neutral",
        outfit="field-jacket",
        accessories=["clipboard"],
        handGesture="point",
        handLeft="open",
        handRight="hold",
        gazeX=-0.25,
        gazeY=0.2,
        eyeWander=False,
        speechText="Each decision gets two labels: the person's own party, and the government in office.",
    ),
    anim(
        "lb-timeline",
        "LB — Timeline map",
        "Hold the site map and point along the corridor of dates",
        expression="neutral",
        outfit="field-jacket",
        accessories=["map"],
        handGesture="point",
        handLeft="hold",
        handRight="point",
        gazeX=-0.35,
        gazeY=0.25,
        eyeWander=False,
        speechText="Here is the whole corridor. Thirty-six dated events. Let's walk it.",
    ),
    anim(
        "lb-donoso-concern",
        "LB — Donoso concern",
        "Mine PPE, sad brows, look down at the dump",
        expression="sad",
        outfit="mine-ppe",
        accessories=["hardhat", "hivis-vest", "safety-glasses"],
        handGesture="rest",
        gazeX=-0.1,
        gazeY=0.35,
        blinkRate=9,
        headSway=0.35,
        speechText="Hold on to that name, Donoso. It comes back again and again.",
    ),
    anim(
        "lb-unverified",
        "LB — Unverified",
        "Magnifying glass and safety glasses, skeptical furrowed brows",
        expression="angry",
        accessories=["magnifier", "safety-glasses"],
        handGesture="hold",
        handLeft="hold",
        gazeX=-0.3,
        gazeY=0.15,
        eyeWander=False,
        speechText="Careful: that attribution needs a primary source.",
    ),
    anim(
        "lb-rejected",
        "LB — Rejected",
        "Sad frown, look at camera, document in hand",
        expression="sad",
        outfit="field-jacket",
        accessories=["document"],
        handLeft="hold",
        gazeX=0,
        gazeY=0.05,
        speechText="A clear no, on health grounds. It did not last.",
    ),
    anim(
        "lb-revelation",
        "LB — Revelation",
        "Surprised brows and open mouth when the 2023 vote flips the 2022 no",
        expression="surprised",
        blink=False,
        eyeWander=False,
        saccade=False,
        gazeRange=0,
        mouthOpen=1.2,
        gazeX=0,
        gazeY=0,
        speechText="Same health impact, new answer.",
    ),
    anim(
        "lb-committee",
        "LB — Committee count",
        "Count six ministers on the right hand, look at camera",
        expression="surprised",
        outfit="field-jacket",
        accessories=["clipboard"],
        handGesture="count",
        handRight="count",
        gazeX=0.05,
        gazeY=0,
        speechText="Six members, all appointed by Boric, from four parties plus two independents.",
    ),
    anim(
        "lb-spills",
        "LB — Spills concern",
        "Hi-vis and hard hat, hand to chin, look down toward the river",
        expression="sad",
        outfit="mine-ppe",
        accessories=["hardhat", "hivis-vest"],
        handGesture="chin",
        handRight="chin",
        gazeX=0.2,
        gazeY=0.4,
        headSway=0.3,
        speechText="Discharges from the mine begin flowing toward the Mapocho river.",
    ),
    anim(
        "lb-determination",
        "LB — Determination",
        "Furrowed brows, point at camera, field jacket",
        expression="angry",
        outfit="field-jacket",
        handGesture="point",
        handRight="point",
        gazeX=0,
        gazeY=0,
        eyeWander=False,
        speechText="Being a suspect is not a finding of guilt. Every one of these matters is still open.",
    ),
    anim(
        "lb-shrug-open",
        "LB — Still open",
        "Shrug with a document, sad-neutral, look away then back",
        expression="sad",
        accessories=["document"],
        handGesture="shrug",
        handLeft="shrug",
        handRight="shrug",
        gazeX=-0.35,
        gazeY=0.1,
        speechText="The next hard date: 15 January 2027, when the current halt runs out.",
    ),
    anim(
        "lb-sources",
        "LB — Sources",
        "Happy close, document and look at camera",
        expression="happy",
        outfit="field-jacket",
        accessories=["document"],
        handLeft="hold",
        gazeX=0,
        gazeY=0,
        speechText="Every label in this walkthrough says how sure we are. Trust the label, then check the source.",
    ),
    anim(
        "gaze-camera",
        "Gaze — Camera",
        "Steady look at the viewer, small saccades only",
        gazeX=0,
        gazeY=0,
        eyeWander=False,
        saccade=True,
        saccadeRate=1.0,
        gazeRange=0.12,
        headSway=0.2,
    ),
    anim(
        "gaze-map",
        "Gaze — Map / screen",
        "Look down-left at a map or document, slow reading saccades",
        accessories=["map"],
        handLeft="hold",
        gazeX=-0.4,
        gazeY=0.35,
        eyeWander=False,
        saccade=True,
        saccadeRate=3.5,
        gazeRange=0.4,
        headSway=0.12,
    ),
    anim(
        "gaze-away",
        "Gaze — Away",
        "Look off to the side, as if weighing a disputed source",
        expression="neutral",
        gazeX=-0.55,
        gazeY=-0.05,
        eyeWander=False,
        saccade=True,
        saccadeRate=1.2,
        gazeRange=0.15,
    ),
    anim(
        "gaze-down-reflect",
        "Gaze — Down, reflection",
        "Look down, slower blinks, quiet head",
        expression="sad",
        gazeX=0.05,
        gazeY=0.45,
        eyeWander=False,
        blinkRate=8,
        headSway=0.2,
        breatheAmount=0.28,
    ),
    anim(
        "gesture-point",
        "Gesture — Pointing",
        "Right hand points toward the scene",
        handGesture="point",
        handRight="point",
        gazeX=0.35,
        gazeY=0.1,
        eyeWander=False,
    ),
    anim(
        "gesture-explain",
        "Gesture — Explaining",
        "Both palms open, light head sway",
        expression="happy",
        handGesture="explain",
        handLeft="explain",
        handRight="explain",
        headSway=0.7,
    ),
    anim(
        "gesture-count",
        "Gesture — Counting",
        "Right hand counts three stories",
        handGesture="count",
        handRight="count",
        gazeX=0.15,
        gazeY=0.05,
    ),
    anim(
        "gesture-chin",
        "Gesture — Hand to chin",
        "Concerned hand-to-chin, look down",
        expression="sad",
        handGesture="chin",
        handRight="chin",
        gazeX=0.1,
        gazeY=0.3,
        headSway=0.25,
    ),
    anim(
        "gesture-shrug",
        "Gesture — Shrug",
        "Both hands raised, palms out, unresolved matters",
        expression="sad",
        handGesture="shrug",
        handLeft="shrug",
        handRight="shrug",
        gazeX=-0.2,
        gazeY=0.05,
    ),
    anim(
        "emotion-concern",
        "Emotion — Concern",
        "Sad brows, frown, look down",
        expression="sad",
        gazeY=0.3,
        blinkRate=9,
        headSway=0.3,
    ),
    anim(
        "emotion-skepticism",
        "Emotion — Skepticism",
        "Furrowed brows, look away, magnifier optional",
        expression="angry",
        gazeX=-0.4,
        gazeY=0.05,
        eyeWander=False,
    ),
    anim(
        "emotion-determination",
        "Emotion — Determination",
        "Furrowed brows, steady camera gaze, still head",
        expression="angry",
        gazeX=0,
        gazeY=0,
        eyeWander=False,
        headSway=0.2,
        breatheAmount=0.5,
    ),
]


def update_animations():
    path = os.path.join(ROOT, "animations.json")
    data = load(path)
    keep = [a for a in data["animations"] if not str(a.get("id", "")).startswith(("lb-", "gaze-camera", "gaze-map", "gaze-away", "gaze-down", "gesture-", "emotion-"))]
    # keep original gaze-reading / gaze-pointing
    existing_ids = {a["id"] for a in keep}
    for item in NEW_ANIMATIONS:
        if item["id"] not in existing_ids:
            keep.append(item)
    data["animations"] = keep
    dump(path, data)
    print("animations", len(data["animations"]))


def layer_from_asset(asset):
    return {
        "id": "beards-" + os.path.splitext(asset["file"])[0],
        "url": "assets/" + asset["file"],
        "frames": ["assets/" + asset["file"]],
        "spriteFps": 1,
        "spriteMode": "once",
        "role": "character-part",
        "name": asset["name"],
        "x": asset["box"]["x"],
        "y": asset["box"]["y"],
        "w": asset["box"]["w"],
        "h": asset["box"]["h"],
        "opacity": asset.get("opacity", 0),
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
        "rig": True,
        "part": asset["part"],
        "group": asset["group"],
        "variant": asset["variant"],
        "keyframes": [],
    }


def update_composition():
    man = load(os.path.join(ASSETS, "manifest.json"))
    path = os.path.join(ROOT, "composition.json")
    data = load(path)
    story = [a for a in man["assets"] if a.get("role") == "story-layer"]
    story_ids = {"beards-" + os.path.splitext(a["file"])[0] for a in story}
    data["layers"] = [layer for layer in data["layers"] if layer.get("id") not in story_ids]
    data["layers"].extend(layer_from_asset(a) for a in story)
    parts = data["characters"][0]["parts"]
    parts.setdefault("fx", [])
    parts.setdefault("body", [])
    parts.setdefault("hands", [])
    parts.setdefault("head", [])
    for asset in story:
        lid = "beards-" + os.path.splitext(asset["file"])[0]
        bucket = parts.setdefault(asset["part"], [])
        if lid not in bucket:
            bucket.append(lid)
    dump(path, data)
    print("composition layers", len(data["layers"]))


def update_agent():
    man = load(os.path.join(ASSETS, "manifest.json"))
    path = os.path.join(ROOT, "beards-agent.json")
    data = load(path)
    story = [a for a in man["assets"] if a.get("role") == "story-layer"]
    parts = data["characters"][0]["parts"]
    rig_layers = data.setdefault("rigLayers", [])
    for asset in story:
        lid = "beards-" + os.path.splitext(asset["file"])[0]
        bucket = parts.setdefault(asset["part"], [])
        if lid not in bucket:
            bucket.append(lid)
        if lid not in rig_layers:
            rig_layers.append(lid)
    vocab = data.setdefault("characterPresetVocabulary", [])
    for extra in ("concern", "skeptical", "determined", "point", "explain", "shrug"):
        if extra not in vocab:
            vocab.append(extra)
    dump(path, data)
    print("agent parts updated")


def main():
    update_animations()
    update_composition()
    update_agent()


if __name__ == "__main__":
    main()
