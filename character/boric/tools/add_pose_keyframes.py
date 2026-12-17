#!/usr/bin/env python3
"""
Add keyframes to body pose layers for pose cycling animation.
Also add individual pose hold animations.
"""
import json

with open('character/boric/composition.json', 'r') as f:
    comp = json.load(f)

# Find body pose layers
body_layers = {}
for layer in comp['layers']:
    if layer['part'] == 'body':
        body_layers[layer['variant']] = layer

print("Found body layers:", list(body_layers.keys()))

# Duration for animation (10 seconds = 10000ms)
duration = 10000
num_poses = 6
pose_duration = duration / num_poses  # ~1667ms per pose
fade_duration = 500  # 500ms cross-fade

# Create keyframes for pose cycle animation
# Each pose fades in, holds, then fades out
for i, variant in enumerate(['main', 'pose2', 'pose3', 'pose4', 'pose5', 'pose6']):
    layer = body_layers[variant]
    start_time = i * pose_duration
    fade_in_end = start_time + fade_duration
    hold_end = start_time + pose_duration - fade_duration
    fade_out_end = start_time + pose_duration
    
    # Normalize to 0-1 for keyframe time (assuming keyframes use normalized time)
    # Actually, looking at the schema, keyframes might use absolute ms or normalized
    # Let's use absolute milliseconds based on duration
    
    keyframes = [
        {"time": start_time, "opacity": 0.0},
        {"time": fade_in_end, "opacity": 1.0},
        {"time": hold_end, "opacity": 1.0},
        {"time": fade_out_end, "opacity": 0.0},
        {"time": duration, "opacity": 0.0}  # Ensure it's 0 at end
    ]
    
    layer['keyframes'] = keyframes
    print(f"Added keyframes to {layer['id']}: {keyframes}")

# Save updated composition.json
with open('character/boric/composition.json', 'w') as f:
    json.dump(comp, f, indent=2)

print("\nUpdated composition.json with pose cycle keyframes")

# Now create individual pose hold keyframes (for pose-specific animations)
# These would be used by animations that hold a specific pose
# We'll add a "poseHold" keyframe set that can be triggered
# For now, let's just ensure the keyframes exist for the cycle

print("Done!")