#!/usr/bin/env python3
"""
Update animations.json to add face field specifying which face variant to use.
"""
import json

with open('character/boric/animations.json', 'r') as f:
    anim_data = json.load(f)

# Map animation IDs to face variants
# face-base = shared face without features (use with facial animations)
# pose1-pose6 = painted-in face from that specific pose (use without facial animations)
face_map = {
    # Dynamic facial expressions - use face-base + facial animations
    'talk-well-met': 'base',
    'talk-entao-ta-neh': 'base',
    'idle': 'base',
    'happy': 'base',
    'sad': 'base',
    'surprised': 'base',
    'angry': 'base',
    'blink-test': 'base',
    'talk-loop': 'base',
    'mouth-a-qa': 'base',
    'idle-breathing-poses': 'base',
    'talking-gestures': 'base',
    'pose-cycle': 'base',  # cycles through poses, use dynamic face
    
    # Static pose faces - use the pose's own painted face
    'pose-1-neutral': 'pose1',
    'pose-2-relaxed': 'pose2',
    'pose-3-gesture': 'pose3',
    'pose-4-thinking': 'pose4',
    'pose-5-alert': 'pose5',
    'pose-6-grounded': 'pose6',
}

# Add face field to each animation
for anim in anim_data['animations']:
    anim_id = anim['id']
    if anim_id in face_map:
        anim['settings']['face'] = face_map[anim_id]
    else:
        anim['settings']['face'] = 'base'  # default

# Save
with open('character/boric/animations.json', 'w') as f:
    json.dump(anim_data, f, indent=2)

print("Updated animations.json with face field")
for anim in anim_data['animations']:
    print(f"  {anim['id']}: face={anim['settings'].get('face', 'base')}")