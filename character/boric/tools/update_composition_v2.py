#!/usr/bin/env python3
"""
Update composition.json, manifest.json, and boric-agent.json to include all 6 pose faces.
"""
import json
import copy

# Load existing files
with open('character/boric/composition.json', 'r') as f:
    comp = json.load(f)

with open('character/boric/assets/manifest.json', 'r') as f:
    manifest = json.load(f)

with open('character/boric/boric-agent.json', 'r') as f:
    agent = json.load(f)

# Find the face-base layer index (to insert pose faces near it)
face_base_idx = None
for i, layer in enumerate(comp['layers']):
    if layer['id'] == 'boric-face-face-base':
        face_base_idx = i
        break

print(f"Face base layer at index: {face_base_idx}")

# Create new pose face layers (2-6)
base_layer = comp['layers'][face_base_idx]
new_layers = []
for pose_num in range(1, 7):  # Include pose 1 too for completeness
    new_layer = copy.deepcopy(base_layer)
    new_layer['id'] = f'boric-face-pose{pose_num}-face'
    new_layer['url'] = f'assets/pose{pose_num}-face.png'
    new_layer['frames'] = [f'assets/pose{pose_num}-face.png']
    new_layer['name'] = f'Face pose {pose_num} (painted)'
    new_layer['variant'] = f'pose{pose_num}'
    new_layer['part'] = 'face'
    new_layer['group'] = 'face'
    # z-index: face base is z=2, facial features are higher. Pose faces should be at face level
    new_layer['z'] = 2
    new_layers.append(new_layer)

# Insert new layers after face-base
insert_idx = face_base_idx + 1
for i, layer in enumerate(new_layers):
    comp['layers'].insert(insert_idx + i, layer)

# Update character parts.face to include all variants
char = comp['characters'][0]
char['parts']['face'] = [
    'boric-face-face-base',
    'boric-face-pose1-face',
    'boric-face-pose2-face',
    'boric-face-pose3-face',
    'boric-face-pose4-face',
    'boric-face-pose5-face',
    'boric-face-pose6-face'
]

# Save updated composition.json
with open('character/boric/composition.json', 'w') as f:
    json.dump(comp, f, indent=2)

print(f"Updated composition.json with {len(new_layers)} new pose face layers")

# Update manifest.json
# Add new pose face assets
for pose_num in range(1, 7):
    asset = {
        "file": f"pose{pose_num}-face.png",
        "part": "face",
        "group": "face",
        "variant": f"pose{pose_num}",
        "name": f"Face pose {pose_num} (painted)",
        "box": {"x": 0.0, "y": 0.0, "w": 100.0, "h": 100.0},
        "z": 2,
        "visible": True,
        "opacity": 1.0,
        "rig": True,
        "role": "character-part"
    }
    manifest['assets'].append(asset)

# Update groups to include pose faces
manifest['groups']['face'] = ['base', 'pose1', 'pose2', 'pose3', 'pose4', 'pose5', 'pose6']

with open('character/boric/assets/manifest.json', 'w') as f:
    json.dump(manifest, f, indent=2)

print("Updated manifest.json with new pose faces")

# Update boric-agent.json
# Add pose face variants to character parts
agent_char = agent['characters'][0]
agent_char['parts']['face'] = [
    'boric-face-face-base',
    'boric-face-pose1-face',
    'boric-face-pose2-face',
    'boric-face-pose3-face',
    'boric-face-pose4-face',
    'boric-face-pose5-face',
    'boric-face-pose6-face'
]

# Update rigLayers to include all face poses
rig_layers = agent['rigLayers']
# Remove old face entries
rig_layers = [l for l in rig_layers if not l.startswith('boric-face-')]
# Add all face layers
rig_layers.insert(0, 'boric-face-face-base')
rig_layers.insert(1, 'boric-face-pose1-face')
rig_layers.insert(2, 'boric-face-pose2-face')
rig_layers.insert(3, 'boric-face-pose3-face')
rig_layers.insert(4, 'boric-face-pose4-face')
rig_layers.insert(5, 'boric-face-pose5-face')
rig_layers.insert(6, 'boric-face-pose6-face')
agent['rigLayers'] = rig_layers

with open('character/boric/boric-agent.json', 'w') as f:
    json.dump(agent, f, indent=2)

print("Updated boric-agent.json with new pose faces")
print("Done!")