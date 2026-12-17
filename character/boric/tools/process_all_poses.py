#!/usr/bin/env python3
"""
Process all 6 poses to extract body parts for each pose.
The face-base (head without features) is shared across all poses.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os
import json

# Canvas parameters (from rig1.py)
S = 3.2
OX = 242
OY = 30
CW, CH = 1080, 1920

def P(x, y):
    return (OX + S * x, OY + S * y)

def despill(im):
    """Remove green spill from edges"""
    a = np.array(im).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    a[..., 1] = np.minimum(g, (r + b) // 2)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def to_canvas(path):
    """Load pose image and place on 1080x1920 canvas"""
    im = despill(Image.open(path).convert('RGBA'))
    w, h = im.size
    nw, nh = round(w * S), round(h * S)
    im_resized = im.resize((nw, nh), Image.LANCZOS)
    arr = np.array(im_resized)
    C = np.zeros((CH, CW, 4), np.uint8)
    C[OY:OY+nh, OX:OX+nw] = arr
    return C

def poly_mask(pts, blur=0):
    """Create polygon mask on canvas"""
    m = Image.new('L', (CW, CH), 0)
    ImageDraw.Draw(m).polygon([P(*p) for p in pts], fill=255)
    if blur:
        m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.array(m)

# Head/body split polygon (from build_rig.py)
cut = [
    (30, 0), (150, 0), (150, 77), (118, 78), (115, 82), (113.5, 86),
    (110.5, 90.3), (105.5, 93.2), (100, 94.6), (95, 95.0), (90, 94.6),
    (84.5, 93.0), (80.5, 90.4), (77.5, 86.5), (75.5, 82), (72, 78.5), (30, 77)
]

# Create head mask
H = poly_mask(cut, blur=0.6).astype(np.float32) / 255

# Output directory
OUT_DIR = 'character/boric/assets'
os.makedirs(OUT_DIR, exist_ok=True)

# Load existing face-base (head without features)
face_base = np.array(Image.open('character/boric/assets/face-base.png'))

# Process each pose
for i in range(1, 7):
    pose_path = f'character/boric/poses/45c92ecd_pose{i}.png'
    print(f"Processing pose {i}...")
    
    C = to_canvas(pose_path)
    alpha = C[..., 3].astype(np.float32)
    
    # Split head and body
    head_alpha = alpha * H
    body_alpha = alpha * (1 - H)
    
    # Create body image (keep RGB from pose, use body_alpha)
    body = C.copy()
    body[..., 3] = body_alpha.clip(0, 255).astype(np.uint8)
    
    # Neck stub under beard: extend neck pixels upward inside H
    # (from build_rig.py)
    x0 = int(P(81, 0)[0])
    x1 = int(P(109, 0)[0])
    ytop = int(P(0, 80)[1])
    
    for x in range(x0, x1):
        col = np.where((H[:, x] < 0.5) & (alpha[:, x] > 200))[0]
        col = col[col > P(0, 88)[1]]
        if len(col) == 0:
            continue
        yb = col.min()  # first body pixel under beard
        src = C[yb + int(2 * S), x, :3].astype(np.float32) * 0.88
        for y in range(ytop, yb):
            if H[y, x] >= 0.5:
                body[y, x, :3] = src.clip(0, 255).astype(np.uint8)
                body[y, x, 3] = 255
    
    # Save body pose
    body_img = Image.fromarray(body, 'RGBA')
    body_fn = f'body-pose{i}.png'
    body_img.save(os.path.join(OUT_DIR, body_fn))
    print(f"  Saved {body_fn}, non-zero pixels: {(body[..., 3] > 0).sum()}")

print("\nDone! All body poses extracted.")

# Also verify face-base is correct
print(f"\nFace-base non-zero pixels: {(face_base[..., 3] > 0).sum()}")