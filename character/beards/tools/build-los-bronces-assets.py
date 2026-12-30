#!/usr/bin/env python3
"""Build Los Bronces storytelling layers for the Beards cut-out rig.

Every PNG is drawn on the 348x546 scene canvas at 4x, then cropped to its
alpha box so the files follow the same convention as shirt.png / hand-left.png.
"""
from __future__ import annotations

import json
import math
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
PREVIEW = os.path.join(ROOT, "preview")

W, H = 348, 546
SCALE = 4
SW, SH = W * SCALE, H * SCALE

INK = (58, 47, 38, 255)
SKIN = (243, 200, 158, 255)
SKIN_SHADOW = (232, 180, 138, 255)
HAIR = (119, 111, 100, 255)
SHIRT = (29, 29, 31, 255)
CREAM = (239, 227, 200, 255)
PAPER = (246, 240, 229, 255)
HAT = (242, 196, 48, 255)
HAT_DARK = (214, 160, 28, 255)
HAT_LIGHT = (250, 220, 110, 255)
VEST = (232, 92, 28, 255)
VEST_DARK = (196, 68, 16, 255)
VEST_STRIPE = (232, 232, 220, 255)
JACKET = (74, 90, 62, 255)
JACKET_DARK = (52, 66, 44, 255)
JACKET_LIGHT = (98, 116, 82, 255)
LENS = (186, 214, 214, 90)
FRAME = (42, 42, 46, 255)
MAP_LAND = (196, 176, 132, 255)
MAP_WATER = (92, 138, 158, 255)
MAP_PIT = (90, 78, 64, 255)
CLIP = (92, 78, 64, 255)
METAL = (168, 168, 172, 255)
GLASS = (210, 226, 230, 70)
RED = (227, 36, 47, 255)


def s(v):
    return int(round(v * SCALE))


def canvas():
    return Image.new("RGBA", (SW, SH), (0, 0, 0, 0))


def draw_of(im):
    return ImageDraw.Draw(im, "RGBA")


def outlined_ellipse(d, box, fill, outline=INK, width=3):
    d.ellipse(box, fill=outline)
    inset = s(width)
    inner = (box[0] + inset, box[1] + inset, box[2] - inset, box[3] - inset)
    if inner[2] > inner[0] and inner[3] > inner[1]:
        d.ellipse(inner, fill=fill)


def outlined_polygon(d, pts, fill, outline=INK, width=3):
    d.polygon(pts, fill=outline)
    # shrink toward centroid for a simple inset fill
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    inset = s(width) * 0.85
    inner = []
    for x, y in pts:
        dx, dy = x - cx, y - cy
        dist = math.hypot(dx, dy) or 1
        inner.append((x - dx / dist * inset, y - dy / dist * inset))
    d.polygon(inner, fill=fill)


def outlined_roundrect(d, box, radius, fill, outline=INK, width=3):
    d.rounded_rectangle(box, radius=s(radius), fill=outline)
    inset = s(width)
    inner = (box[0] + inset, box[1] + inset, box[2] - inset, box[3] - inset)
    d.rounded_rectangle(inner, radius=max(1, s(radius) - inset), fill=fill)


def stroke_line(d, pts, fill=INK, width=3):
    d.line(pts, fill=fill, width=s(width), joint="curve")


def downsample(im):
    return im.resize((W, H), Image.Resampling.LANCZOS)


def crop_to_box(im):
    bbox = im.getbbox()
    if not bbox:
        raise RuntimeError("empty asset")
    pad = 2
    x0 = max(0, bbox[0] - pad)
    y0 = max(0, bbox[1] - pad)
    x1 = min(W, bbox[2] + pad)
    y1 = min(H, bbox[3] + pad)
    cropped = im.crop((x0, y0, x1, y1))
    box = {
        "x": round(x0 / W * 100, 2),
        "y": round(y0 / H * 100, 2),
        "w": round((x1 - x0) / W * 100, 2),
        "h": round((y1 - y0) / H * 100, 2),
    }
    return cropped, box, (x1 - x0, y1 - y0)


def save_asset(name, im_hi):
    im = downsample(im_hi)
    cropped, box, px = crop_to_box(im)
    path = os.path.join(ASSETS, name)
    cropped.save(path, "PNG")
    return {"file": name, "box": box, "px": list(px)}


# ---------------------------------------------------------------------------
# Outfits
# ---------------------------------------------------------------------------

def draw_field_jacket():
    im = canvas()
    d = draw_of(im)
    # shoulders / torso matching the shirt silhouette
    body = [
        (s(18), s(318)), (s(70), s(300)), (s(118), s(308)),
        (s(174), s(322)), (s(230), s(308)), (s(278), s(300)),
        (s(330), s(318)), (s(338), s(430)), (s(328), s(538)),
        (s(20), s(538)), (s(10), s(430)),
    ]
    outlined_polygon(d, body, JACKET, width=3)
    # collar
    outlined_polygon(
        d,
        [(s(118), s(308)), (s(148), s(292)), (s(174), s(318)),
         (s(200), s(292)), (s(230), s(308)), (s(200), s(328)),
         (s(174), s(336)), (s(148), s(328))],
        JACKET_LIGHT,
        width=2.5,
    )
    # lapels
    d.polygon([(s(148), s(328)), (s(174), s(400)), (s(160), s(400))], fill=JACKET_DARK)
    d.polygon([(s(200), s(328)), (s(174), s(400)), (s(188), s(400))], fill=JACKET_DARK)
    # zipper
    stroke_line(d, [(s(174), s(336)), (s(174), s(530))], fill=INK, width=2)
    # pockets
    outlined_roundrect(d, (s(48), s(400), s(118), s(468)), 6, JACKET_DARK, width=2)
    outlined_roundrect(d, (s(230), s(400), s(300), s(468)), 6, JACKET_DARK, width=2)
    # press badge, no letters
    outlined_roundrect(d, (s(236), s(348), s(286), s(378)), 4, CREAM, width=2)
    d.rectangle((s(244), s(356), s(278), s(362)), fill=RED)
    d.rectangle((s(244), s(366), s(270), s(370)), fill=JACKET_DARK)
    return im


def draw_hivis_vest():
    im = canvas()
    d = draw_of(im)
    left = [
        (s(22), s(322)), (s(78), s(304)), (s(128), s(318)),
        (s(148), s(360)), (s(132), s(530)), (s(28), s(530)), (s(12), s(430)),
    ]
    right = [
        (s(326), s(322)), (s(270), s(304)), (s(220), s(318)),
        (s(200), s(360)), (s(216), s(530)), (s(320), s(530)), (s(336), s(430)),
    ]
    outlined_polygon(d, left, VEST, width=3)
    outlined_polygon(d, right, VEST, width=3)
    # reflective bands
    d.polygon([(s(30), s(400)), (s(138), s(400)), (s(136), s(418)), (s(28), s(418))], fill=VEST_STRIPE)
    d.polygon([(s(210), s(400)), (s(318), s(400)), (s(320), s(418)), (s(212), s(418))], fill=VEST_STRIPE)
    d.polygon([(s(32), s(448)), (s(134), s(448)), (s(132), s(464)), (s(30), s(464))], fill=VEST_STRIPE)
    d.polygon([(s(214), s(448)), (s(316), s(448)), (s(318), s(464)), (s(216), s(464))], fill=VEST_STRIPE)
    stroke_line(d, [(s(30), s(400)), (s(138), s(400))], width=2)
    stroke_line(d, [(s(210), s(400)), (s(318), s(400))], width=2)
    # shoulder straps
    outlined_polygon(d, [(s(78), s(304)), (s(108), s(300)), (s(128), s(318)), (s(96), s(328))], VEST_DARK, width=2)
    outlined_polygon(d, [(s(270), s(304)), (s(240), s(300)), (s(220), s(318)), (s(252), s(328))], VEST_DARK, width=2)
    return im


def draw_hardhat():
    im = canvas()
    d = draw_of(im)
    # brim sits on the hairline, just above the brows
    outlined_ellipse(d, (s(42), s(70), s(306), s(118)), HAT_DARK, width=3)
    # tall crown
    outlined_ellipse(d, (s(82), s(2), s(266), s(104)), HAT, width=3)
    d.pieslice((s(148), s(6), s(200), s(100)), 200, 340, fill=HAT_LIGHT)
    stroke_line(d, [(s(174), s(8)), (s(174), s(88))], fill=HAT_DARK, width=3)
    outlined_ellipse(d, (s(158), s(62), s(190), s(90)), CREAM, width=2)
    d.ellipse((s(166), s(68), s(182), s(82)), fill=HAT_LIGHT)
    d.rounded_rectangle((s(100), s(48), s(122), s(60)), radius=s(3), fill=HAT_DARK)
    d.rounded_rectangle((s(226), s(48), s(248), s(60)), radius=s(3), fill=HAT_DARK)
    return im


def draw_safety_glasses():
    im = canvas()
    d = draw_of(im)
    # temples
    stroke_line(d, [(s(78), s(168)), (s(42), s(176)), (s(36), s(188))], width=3)
    stroke_line(d, [(s(270), s(168)), (s(306), s(176)), (s(312), s(188))], width=3)
    # lenses
    outlined_roundrect(d, (s(78), s(142), s(168), s(214)), 16, LENS, width=3)
    outlined_roundrect(d, (s(180), s(142), s(270), s(214)), 16, LENS, width=3)
    # bridge
    stroke_line(d, [(s(168), s(168)), (s(180), s(168))], width=3)
    # inner frame highlight
    d.rounded_rectangle((s(86), s(150), s(160), s(206)), radius=s(12), outline=FRAME, width=s(1.5))
    d.rounded_rectangle((s(188), s(150), s(262), s(206)), radius=s(12), outline=FRAME, width=s(1.5))
    return im


# ---------------------------------------------------------------------------
# Props
# ---------------------------------------------------------------------------

def draw_clipboard():
    im = canvas()
    d = draw_of(im)
    outlined_roundrect(d, (s(214), s(392), s(330), s(528)), 6, CLIP, width=3)
    outlined_roundrect(d, (s(224), s(412), s(320), s(518)), 3, PAPER, width=2)
    outlined_roundrect(d, (s(248), s(384), s(296), s(408)), 4, METAL, width=2)
    for y in (432, 452, 472, 492):
        stroke_line(d, [(s(236), s(y)), (s(308), s(y))], fill=(180, 168, 148, 255), width=2)
    d.rectangle((s(236), s(424), s(268), s(430)), fill=RED)
    return im


def draw_document():
    im = canvas()
    d = draw_of(im)
    outlined_polygon(
        d,
        [(s(18), s(400)), (s(118), s(392)), (s(128), s(528)), (s(22), s(536))],
        PAPER,
        width=3,
    )
    stroke_line(d, [(s(34), s(424)), (s(108), s(418))], fill=(180, 168, 148, 255), width=2)
    stroke_line(d, [(s(36), s(444)), (s(110), s(438))], fill=(180, 168, 148, 255), width=2)
    stroke_line(d, [(s(38), s(464)), (s(104), s(458))], fill=(180, 168, 148, 255), width=2)
    d.ellipse((s(86), s(488), s(112), s(514)), outline=RED, width=s(2.5))
    return im


def draw_map():
    im = canvas()
    d = draw_of(im)
    outlined_polygon(
        d,
        [(s(16), s(404)), (s(132), s(392)), (s(140), s(530)), (s(20), s(540))],
        MAP_LAND,
        width=3,
    )
    d.polygon([(s(28), s(430)), (s(70), s(418)), (s(96), s(448)), (s(54), s(470))], fill=MAP_PIT)
    d.polygon([(s(78), s(470)), (s(124), s(456)), (s(128), s(510)), (s(70), s(518))], fill=MAP_WATER)
    stroke_line(d, [(s(40), s(500)), (s(88), s(486)), (s(118), s(500))], fill=RED, width=2.5)
    d.ellipse((s(86), s(478), s(98), s(490)), fill=RED)
    return im


def draw_magnifier():
    im = canvas()
    d = draw_of(im)
    # handle
    outlined_polygon(
        d,
        [(s(78), s(468)), (s(96), s(456)), (s(128), s(528)), (s(108), s(538))],
        JACKET_DARK,
        width=2.5,
    )
    outlined_ellipse(d, (s(28), s(392), s(118), s(482)), GLASS, width=3.5)
    d.ellipse((s(42), s(406), s(104), s(468)), outline=CREAM, width=s(1.5))
    d.arc((s(48), s(412), s(86), s(450)), 200, 320, fill=PAPER, width=s(2))
    return im


# ---------------------------------------------------------------------------
# Hands
# ---------------------------------------------------------------------------

def fist(d, cx, cy, rx=28, ry=26):
    outlined_ellipse(d, (s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)), SKIN, width=2.5)
    d.ellipse((s(cx - 10), s(cy - 8), s(cx + 8), s(cy + 10)), fill=SKIN_SHADOW)


def palm(d, cx, cy, facing="up"):
    outlined_ellipse(d, (s(cx - 28), s(cy - 16), s(cx + 28), s(cy + 24)), SKIN, width=2.5)
    offsets = [-20, -7, 7, 20]
    for i, ox in enumerate(offsets):
        fy = cy - 38 - (3 if i in (1, 2) else 0)
        outlined_ellipse(d, (s(cx + ox - 8), s(fy), s(cx + ox + 8), s(fy + 36)), SKIN, width=2)
    if facing == "up":
        outlined_ellipse(d, (s(cx - 40), s(cy - 10), s(cx - 18), s(cy + 18)), SKIN, width=2)
    else:
        outlined_ellipse(d, (s(cx + 18), s(cy - 10), s(cx + 40), s(cy + 18)), SKIN, width=2)


def draw_hand_point(side="right"):
    im = canvas()
    d = draw_of(im)
    if side == "right":
        outlined_ellipse(d, (s(250), s(318), s(322), s(392)), SKIN, width=2.5)
        outlined_polygon(
            d,
            [(s(286), s(330)), (s(338), s(268)), (s(348), s(280)), (s(304), s(348))],
            SKIN,
            width=2.5,
        )
        outlined_ellipse(d, (s(258), s(348), s(288), s(380)), SKIN, width=2)
        outlined_ellipse(d, (s(292), s(352), s(318), s(378)), SKIN_SHADOW, width=2)
    else:
        outlined_ellipse(d, (s(26), s(318), s(98), s(392)), SKIN, width=2.5)
        outlined_polygon(
            d,
            [(s(62), s(330)), (s(10), s(268)), (s(0), s(280)), (s(44), s(348))],
            SKIN,
            width=2.5,
        )
        outlined_ellipse(d, (s(60), s(348), s(90), s(380)), SKIN, width=2)
        outlined_ellipse(d, (s(30), s(352), s(56), s(378)), SKIN_SHADOW, width=2)
    return im


def draw_hand_explain(side="right"):
    im = canvas()
    d = draw_of(im)
    cx = 292 if side == "right" else 56
    palm(d, cx, 400, facing="up" if side == "left" else "down")
    return im


def draw_hand_count():
    im = canvas()
    d = draw_of(im)
    # three fingers up: counting the three stories
    outlined_ellipse(d, (s(258), s(348), s(332), s(418)), SKIN, width=2.5)
    for x, top in ((268, 292), (288, 282), (308, 292)):
        outlined_ellipse(d, (s(x), s(top), s(x + 18), s(360)), SKIN, width=2)
    outlined_ellipse(d, (s(246), s(362), s(274), s(396)), SKIN, width=2)  # thumb
    outlined_ellipse(d, (s(318), s(358), s(338), s(388)), SKIN_SHADOW, width=2)  # folded finger
    return im


def draw_hand_chin():
    im = canvas()
    d = draw_of(im)
    # right hand up to the beard / chin
    outlined_ellipse(d, (s(208), s(300), s(286), s(372)), SKIN, width=2.5)
    outlined_ellipse(d, (s(222), s(268), s(246), s(322)), SKIN, width=2)
    outlined_ellipse(d, (s(242), s(258), s(266), s(318)), SKIN, width=2)
    outlined_ellipse(d, (s(262), s(266), s(286), s(322)), SKIN, width=2)
    outlined_ellipse(d, (s(198), s(328), s(228), s(360)), SKIN, width=2)
    return im


def draw_hand_shrug(side="right"):
    im = canvas()
    d = draw_of(im)
    cx = 300 if side == "right" else 48
    palm(d, cx, 368, facing="up" if side == "left" else "down")
    return im


def draw_hand_hold(side="right"):
    """Fist shifted inward so it can hold a clipboard / map / document."""
    im = canvas()
    d = draw_of(im)
    if side == "right":
        fist(d, 292, 455, 30, 28)
    else:
        fist(d, 78, 468, 30, 28)
    return im


ASSETS_SPEC = [
    # outfits / wearables
    ("outfit-field-jacket.png", draw_field_jacket, "body", "outfit", "field-jacket", "Field jacket", 7, 0.0),
    ("outfit-hivis-vest.png", draw_hivis_vest, "body", "outfit", "hivis-vest", "Hi-vis vest", 7.2, 0.0),
    ("hat-hardhat.png", draw_hardhat, "head", "hat", "hardhat", "Hard hat", 18.5, 0.0),
    ("glasses-safety.png", draw_safety_glasses, "fx", "glasses", "safety", "Safety glasses", 27.5, 0.0),
    # props
    ("prop-clipboard.png", draw_clipboard, "fx", "prop", "clipboard", "Clipboard", 13.2, 0.0),
    ("prop-document.png", draw_document, "fx", "prop", "document", "Document", 13.1, 0.0),
    ("prop-map.png", draw_map, "fx", "prop", "map", "Site map", 13.1, 0.0),
    ("prop-magnifier.png", draw_magnifier, "fx", "prop", "magnifier", "Magnifying glass", 13.3, 0.0),
    # gesture hands
    ("hand-left-point.png", lambda: draw_hand_point("left"), "hands", "hand-left", "point", "Hand L point", 13.4, 0.0),
    ("hand-right-point.png", lambda: draw_hand_point("right"), "hands", "hand-right", "point", "Hand R point", 13.5, 0.0),
    ("hand-left-explain.png", lambda: draw_hand_explain("left"), "hands", "hand-left", "explain", "Hand L explain", 13.4, 0.0),
    ("hand-right-explain.png", lambda: draw_hand_explain("right"), "hands", "hand-right", "explain", "Hand R explain", 13.5, 0.0),
    ("hand-right-count.png", draw_hand_count, "hands", "hand-right", "count", "Hand R count", 13.5, 0.0),
    ("hand-right-chin.png", draw_hand_chin, "hands", "hand-right", "chin", "Hand R chin", 18.8, 0.0),
    ("hand-left-shrug.png", lambda: draw_hand_shrug("left"), "hands", "hand-left", "shrug", "Hand L shrug", 13.4, 0.0),
    ("hand-right-shrug.png", lambda: draw_hand_shrug("right"), "hands", "hand-right", "shrug", "Hand R shrug", 13.5, 0.0),
    ("hand-left-hold.png", lambda: draw_hand_hold("left"), "hands", "hand-left", "hold", "Hand L hold", 13.4, 0.0),
    ("hand-right-hold.png", lambda: draw_hand_hold("right"), "hands", "hand-right", "hold", "Hand R hold", 13.5, 0.0),
]


def load_manifest():
    with open(os.path.join(ASSETS, "manifest.json"), encoding="utf-8") as f:
        return json.load(f)


def composite_character(overrides=None):
    """Assemble the default rig, then apply optional story layers."""
    overrides = overrides or {}
    man = load_manifest()
    layers = []
    for asset in man["assets"]:
        layers.append(asset)
    # story assets may already be in the manifest after the first write
    layers.sort(key=lambda a: a["z"])
    canvas_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hidden_groups = set(overrides.get("hide_groups", []))
    show = set(overrides.get("show", []))
    hide = set(overrides.get("hide", []))
    brow = overrides.get("brow", "neutral")
    mouth = overrides.get("mouth", "rest")
    for asset in layers:
        file = asset["file"]
        group = asset.get("group", "")
        variant = asset.get("variant", "")
        opacity = asset.get("opacity", 1.0)
        if file in hide or group in hidden_groups:
            continue
        if file in show:
            opacity = 1.0
        elif asset.get("role") == "story-layer" and file not in show:
            continue
        if group in ("brow-left", "brow-right"):
            if variant != brow:
                continue
            opacity = 1.0
        if group == "mouth":
            if variant != mouth:
                continue
            opacity = 1.0
        if group in ("eyelid-left", "eyelid-right"):
            continue
        if opacity <= 0 and file not in show:
            continue
        path = os.path.join(ASSETS, file)
        if not os.path.isfile(path):
            continue
        part = Image.open(path).convert("RGBA")
        box = asset["box"]
        x = int(round(box["x"] / 100 * W))
        y = int(round(box["y"] / 100 * H))
        w = int(round(box["w"] / 100 * W))
        h = int(round(box["h"] / 100 * H))
        if part.size != (w, h):
            part = part.resize((max(1, w), max(1, h)), Image.Resampling.LANCZOS)
        canvas_im.alpha_composite(part, (x, y))
    return canvas_im


def write_preview_sheet(records):
    cols = 6
    cell_w, cell_h = 180, 220
    rows = math.ceil(len(records) / cols)
    sheet = Image.new("RGBA", (cols * cell_w, rows * cell_h), (32, 34, 38, 255))
    draw = ImageDraw.Draw(sheet)
    for i, rec in enumerate(records):
        r, c = divmod(i, cols)
        im = Image.open(os.path.join(ASSETS, rec["file"])).convert("RGBA")
        im.thumbnail((cell_w - 24, cell_h - 48), Image.Resampling.LANCZOS)
        x = c * cell_w + (cell_w - im.size[0]) // 2
        y = r * cell_h + 12
        sheet.alpha_composite(im, (x, y))
        draw.text((c * cell_w + 8, r * cell_h + cell_h - 28), rec["file"], fill=(239, 227, 200, 255))
    sheet.save(os.path.join(PREVIEW, "beards-los-bronces-assets.png"))


def write_look_sheet():
    looks = [
        ("default", {}),
        ("field + clipboard", {
            "show": ["outfit-field-jacket.png", "prop-clipboard.png", "hand-right-hold.png"],
            "hide": ["hand-right.png"],
            "brow": "furrowed", "mouth": "rest",
        }),
        ("mine PPE", {
            "show": ["outfit-hivis-vest.png", "hat-hardhat.png", "glasses-safety.png"],
            "brow": "sad", "mouth": "frown",
        }),
        ("point + map", {
            "show": ["outfit-field-jacket.png", "prop-map.png", "hand-left-hold.png", "hand-right-point.png"],
            "hide": ["hand-left.png", "hand-right.png"],
            "brow": "raised", "mouth": "e",
        }),
        ("magnifier", {
            "show": ["prop-magnifier.png", "hand-left-hold.png", "glasses-safety.png"],
            "hide": ["hand-left.png"],
            "brow": "furrowed", "mouth": "rest",
        }),
        ("chin / concern", {
            "show": ["outfit-hivis-vest.png", "hand-right-chin.png"],
            "hide": ["hand-right.png"],
            "brow": "sad", "mouth": "frown",
        }),
        ("explain", {
            "show": ["hand-left-explain.png", "hand-right-explain.png"],
            "hide": ["hand-left.png", "hand-right.png"],
            "brow": "raised", "mouth": "smile",
        }),
        ("count three", {
            "show": ["hand-right-count.png"],
            "hide": ["hand-right.png"],
            "brow": "neutral", "mouth": "rest",
        }),
        ("shrug / open", {
            "show": ["hand-left-shrug.png", "hand-right-shrug.png", "prop-document.png"],
            "hide": ["hand-left.png", "hand-right.png"],
            "brow": "sad", "mouth": "rest",
        }),
    ]
    cols = 3
    cell_w, cell_h = 280, 460
    rows = math.ceil(len(looks) / cols)
    sheet = Image.new("RGBA", (cols * cell_w, rows * cell_h), (20, 22, 26, 255))
    draw = ImageDraw.Draw(sheet)
    for i, (label, ov) in enumerate(looks):
        r, c = divmod(i, cols)
        fig = composite_character(ov)
        fig.thumbnail((cell_w - 24, cell_h - 48), Image.Resampling.LANCZOS)
        x = c * cell_w + (cell_w - fig.size[0]) // 2
        y = r * cell_h + 8
        sheet.alpha_composite(fig, (x, y))
        draw.text((c * cell_w + 12, r * cell_h + cell_h - 28), label, fill=(239, 227, 200, 255))
        slug = "".join(ch if ch.isalnum() else "-" for ch in label).strip("-")
        while "--" in slug:
            slug = slug.replace("--", "-")
        fig.save(os.path.join(PREVIEW, f"beards-lb-{i+1:02d}-{slug}.png"))
    sheet.save(os.path.join(PREVIEW, "beards-los-bronces-looks.png"))


def update_manifest(records):
    man = load_manifest()
    existing = {a["file"] for a in man["assets"]}
    by_file = {rec["file"]: rec for rec in records}
    # refresh boxes if re-running
    man["assets"] = [a for a in man["assets"] if a.get("role") != "story-layer"]
    for file, _fn, part, group, variant, name, z, opacity in ASSETS_SPEC:
        rec = by_file[file]
        man["assets"].append({
            "file": file,
            "part": part,
            "group": group,
            "variant": variant,
            "name": name,
            "box": rec["box"],
            "z": z,
            "visible": True,
            "opacity": opacity,
            "rig": True,
            "role": "story-layer",
        })
    man.setdefault("groups", {})
    man["groups"]["outfit"] = ["field-jacket", "hivis-vest"]
    man["groups"]["hat"] = ["hardhat"]
    man["groups"]["glasses"] = ["safety"]
    man["groups"]["prop"] = ["clipboard", "document", "map", "magnifier"]
    man["groups"]["hand-left"] = ["open", "point", "explain", "shrug", "hold"]
    man["groups"]["hand-right"] = ["open", "point", "explain", "count", "chin", "shrug", "hold"]
    notes = man.setdefault("notes", [])
    extra = "Story layers for Los Bronces default to opacity 0; the preview and storyboard turn them on per beat."
    if extra not in notes:
        notes.append(extra)
    with open(os.path.join(ASSETS, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(man, f, indent=2)
        f.write("\n")


def main():
    os.makedirs(PREVIEW, exist_ok=True)
    records = []
    for file, fn, *_rest in ASSETS_SPEC:
        rec = save_asset(file, fn())
        records.append(rec)
        print(f"wrote {file} box={rec['box']} px={rec['px']}")
    update_manifest(records)
    write_preview_sheet(records)
    write_look_sheet()
    print("preview sheets written")


if __name__ == "__main__":
    main()
