#!/usr/bin/env python3
"""
Update composition.json, manifest.json, and boric-agent.json to include all 6 body poses.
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

# Find the body-pose1 layer index
body1_idx = None
for i, layer in enumerate(comp['layers']):
    if layer['id'] == 'boric-body-body-main':
        body1_idx = i
        break

print(f"Body pose 1 layer at index: {body1_idx}")

# Create new body pose layers (2-6)
base_layer = comp['layers'][body1_idx]
new_layers = []
for pose_num in range(2, 7):
    new_layer = copy.deepcopy(base_layer)
    new_layer['id'] = f'boric-body-body-pose{pose_num}'
    new_layer['url'] = f'assets/body-pose{pose_num}.png'
    new_layer['frames'] = [f'assets/body-pose{pose_num}.png']
    new_layer['name'] = f'Body pose {pose_num}'
    new_layer['variant'] = f'pose{pose_num}'
    new_layers.append(new_layer)

# Insert new layers after body-pose1
insert_idx = body1_idx + 1
for i, layer in enumerate(new_layers):
    comp['layers'].insert(insert_idx + i, layer)

# Update character parts.body to include all variants
char = comp['characters'][0]
char['parts']['body'] = [
    'boric-body-body-main',
    'boric-body-body-pose2',
    'boric-body-body-pose3',
    'boric-body-body-pose4',
    'boric-body-body-pose5',
    'boric-body-body-pose6'
]

# Save updated composition.json
with open('character/boric/composition.json', 'w') as f:
    json.dump(comp, f, indent=2)

print(f"Updated composition.json with {len(new_layers)} new body pose layers")

# Update manifest.json
# Add new body pose assets
for pose_num in range(2, 7):
    asset = {
        "file": f"body-pose{pose_num}.png",
        "part": "body",
        "group": "body",
        "variant": f"pose{pose_num}",
        "name": f"Body pose {pose_num}",
        "box": {"x": 0.0, "y": 0.0, "w": 100.0, "h": 100.0},
        "z": 1,
        "visible": True,
        "opacity": 1.0,
        "rig": True,
        "role": "character-part"
    }
    manifest['assets'].append(asset)

with open('character/boric/assets/manifest.json', 'w') as f:
    json.dump(manifest, f, indent=2)

print("Updated manifest.json with new body poses")

# Update boric-agent.json
# Add body pose variants to character parts
agent_char = agent['characters'][0]
agent_char['parts']['body'] = [
    'boric-body-body-main',
    'boric-body-body-pose2',
    'boric-body-body-pose3',
    'boric-body-body-pose4',
    'boric-body-body-pose5',
    'boric-body-body-pose6'
]

# Update rigLayers to include all body poses
rig_layers = agent['rigLayers']
# Remove old body-main if present, add all
rig_layers = [l for l in rig_layers if not l.startswith('boric-body-body-')]
rig_layers.insert(0, 'boric-body-body-main')
rig_layers.insert(1, 'boric-body-body-pose2')
rig_layers.insert(2, 'boric-body-body-pose3')
rig_layers.insert(3, 'boric-body-body-pose4')
rig_layers.insert(4, 'boric-body-body-pose5')
rig_layers.insert(5, 'boric-body-body-pose6')
agent['rigLayers'] = rig_layers

with open('character/boric/boric-agent.json', 'w') as f:
    json.dump(agent, f, indent=2)

print("Updated boric-agent.json with new body poses")
print("Done!")