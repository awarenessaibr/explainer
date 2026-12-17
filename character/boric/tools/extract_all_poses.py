#!/usr/bin/env python3
"""
Extract body and face from all 6 poses for Boric character.
- body-poseN.png: body only (no head)
- poseN-face.png: head with painted-in facial features
- face-base.png: shared face without features (already exists)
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

# Head/body split polygon for pose 1 (from build_rig.py)
cut = [
    (30, 0), (150, 0), (150, 77), (118, 78), (115, 82), (113.5, 86),
    (110.5, 90.3), (105.5, 93.2), (100, 94.6), (95, 95.0), (90, 94.6),
    (84.5, 93.0), (80.5, 90.4), (77.5, 86.5), (75.5, 82), (72, 78.5), (30, 77)
]

OUT_DIR = 'character/boric/assets'
os.makedirs(OUT_DIR, exist_ok=True)

# Load existing face-base (shared, no features)
face_base = np.array(Image.open('character/boric/assets/face-base.png'))

# Process each pose
for i in range(1, 7):
    pose_path = f'character/boric/poses/45c92ecd_pose{i}.png'
    print(f"Processing pose {i}...")
    
    C = to_canvas(pose_path)
    alpha = C[..., 3].astype(np.float32)
    
    # For pose 1, use the existing cut polygon
    # For other poses, we need to find the head/body boundary
    # Let's try to use the same cut for all poses first
    H = poly_mask(cut, blur=0.6).astype(np.float32) / 255
    
    # Split head and body
    head_alpha = alpha * H
    body_alpha = alpha * (1 - H)
    
    # Create body image (keep RGB from pose, use body_alpha)
    body = C.copy()
    body[..., 3] = body_alpha.clip(0, 255).astype(np.uint8)
    
    # Neck stub under beard: extend neck pixels upward inside H (from build_rig.py)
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
    
    # Create pose face image (head with painted features)
    # This is the head region with its own face
    head = C.copy()
    head[..., 3] = head_alpha.clip(0, 255).astype(np.uint8)
    head_img = Image.fromarray(head, 'RGBA')
    face_fn = f'pose{i}-face.png'
    head_img.save(os.path.join(OUT_DIR, face_fn))
    print(f"  Saved {face_fn}, non-zero pixels: {(head[..., 3] > 0).sum()}")

print("\nDone! All poses extracted.")

# Summary
print("\nSummary:")
for i in range(1, 7):
    body = np.array(Image.open(f'{OUT_DIR}/body-pose{i}.png'))
    face = np.array(Image.open(f'{OUT_DIR}/pose{i}-face.png'))
    print(f"  Pose {i}: body={(body[...,3]>0).sum()}, face={(face[...,3]>0).sum()}")