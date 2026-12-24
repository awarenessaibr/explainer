"""Adds the 12 kilt poses to manifest.json and law-v4.json without touching anything else.
Run once from the character folder: python3 add_kilts.py   (safe to run again)"""
import json, shutil

new = json.load(open("kilt-poses.json"))
law = json.load(open("law-v4.json"))
man = json.load(open("manifest.json"))
shutil.copy("law-v4.json", "law-v4.backup")
shutil.copy("manifest.json", "manifest.backup")

ids = {n["id"] for n in new}
man = [m for m in man if m["id"] not in ids]
for n in new:
    law["frames"][n["name"]] = n["frame"]
    man.append({k: v for k, v in n.items() if k != "frame"})
law["atlas_size"] = [1530, 13 * 393]

json.dump(law, open("law-v4.json", "w"), indent=2)
json.dump(sorted(man, key=lambda m: m["id"]), open("manifest.json", "w"), indent=2)
print(f"added {len(new)} poses; {len(law['frames'])} frames in law-v4.json")
