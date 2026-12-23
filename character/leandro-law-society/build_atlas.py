"""Run from the project folder, after copying in poses/, uniform/, manifest.json and law-v4.json:
    python3 build_atlas.py          (needs: pip install pillow numpy)
Normalises the six older A-D poses (ids 25-30), adds them to the manifest, writes law-atlas-v4.png."""
import json, numpy as np
from PIL import Image

W, H, AX, AY, BODY = 255, 393, 127, 373, 351
law = json.load(open("law-v4.json"))
man = [m for m in json.load(open("manifest.json")) if not 25 <= m["id"] <= 30]
atlas = Image.new("RGBA", tuple(law["atlas_size"]))

for name, f in law["frames"].items():
    n = f["id"]
    cell_file = f"uniform/pose-{f'{n:02d}' if n <= 18 else f'N{n - 18}' if n <= 24 else n}.png"
    if "source_file" in f:
        img = Image.open(f["source_file"]).convert("RGBA")
        img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
        s = min(BODY / img.height, (W - 4) / img.width)
        img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
        xs = np.nonzero(np.array(img.getchannel("A"))[int(img.height * .95):] > 40)[1]
        fx = int((xs.min() + xs.max()) / 2)
        cell = Image.new("RGBA", (W, H))
        cell.paste(img, (min(max(AX - fx, 0), W - img.width), AY - img.height))
        cell.save(cell_file)
        man.append({"id": n, "name": name, "story_name": name, "pose_label": name.replace("-", " ").title(),
                    "file": f["source_file"], "expression": f["expression"], "source": "poses",
                    "w": img.width, "h": img.height, "feet_x": fx, "edge_touch": 0.0, "anchor": [AX, AY]})
    else:
        cell = Image.open(cell_file).convert("RGBA")
    atlas.paste(cell, (f["x"], f["y"]))

json.dump(sorted(man, key=lambda m: m["id"]), open("manifest.json", "w"), indent=2)
atlas.save("law-atlas-v4.png")
print("wrote law-atlas-v4.png", atlas.size, "and updated manifest.json")
