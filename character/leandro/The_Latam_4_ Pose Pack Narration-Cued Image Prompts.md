# Beards Sprite Pose Pack: Narration-Cued Image Prompts

Built from your `script.csv` (47 audio files: 21 story beats, 24 Q&A answers, 2 system lines) and your new reference image: the bearded man with long grey-brown hair, a black t-shirt and blue jeans. Five prompts produce 30 poses on green chroma-key, each tied to words in the narration. Poses G1–G6 are “glue” poses (idle, point, think, walk) used between story beats. A matching `pose_index.csv` joins to your script by the `file` column.

## 1. What the beats ask for

The story runs in four acts, and the poses follow them:

| Act | Beats | Mood | Sheet |
| --- | --- | --- | --- |
| Setup | 01–05 | Welcoming, orienting | A |
| The tape | 06–12 | Probing, sceptical, tense | B |
| Analysis | 13–18 | Weighing, counting, comparing | C |
| Wrap-up and interaction | 19–21, Q&A, system | Resolving, inviting | D |

What I noticed in the wording:

- **The nouns are physical.** Signature, stamp, logo, letter, recording, cameras. These give literal gestures: a blank signature line, a stamp press, a hand at the ear.
- **Numbers repeat as cues.** “Three sources” (02), “six minutes” and “six ways” (05, 14), “Seven headline claims” (13), “Five entries” (15), “five angles” (17). Finger-count poses land well on these.
- **The tone is constantly cautious.** “I treat it as open”, “unknown”, “beyond this recording”. So the set needs weighing, thinking and shrug poses, not only confident ones.
- **Abstract beats need a metaphor.** 14 (differ) becomes comparing hands, 15 (register) counting, 17 (chain) linking, 20 (said/read/unknown) sorting.
- **Beats run about 220–310 characters each**, so one primary pose held for the beat plus one swap pose at a key phrase is enough variety. Use the walking pose (G6) as a short transition between beats.

## 2. How to use the prompts

1. Attach the bearded-character reference image every time (long grey-brown hair and beard, black t-shirt, blue jeans, brown shoes). Each prompt tells the model to match it.
2. Paste one sheet prompt (A, B, C or D) and generate. Ask for the largest size available (2688×1512 is ideal), because six full-body figures in 16:9 are small.
3. If one pose is wrong, don’t regenerate the sheet. Use the single-pose fix prompt in section 4.
4. Slice the sheet into six equal columns, key out `#00FF00`, and name files like `A1_welcome-wave.png`.
5. In your player, look up each audio file in `pose_index.csv`: show `pose_id` for the beat, and switch to `swap_pose_id` when the narration reaches `swap_cue_phrase`.

## 3. The five sheet prompts

Each prompt is self-contained. Poses are described left to right, from the viewer’s side.

### Sheet A: Setup (beats 01–05, plus the signature beat 06)

```
Use the attached image as the exact character reference. Create a full-body 2D comic-style character sprite sheet with SIX poses of the same character in one horizontal row, left to right.

CHARACTER (identical in all six): slim man in his 40s, long straight grey-brown hair parted in the middle and falling past the shoulders, very long full grey-brown beard reaching the chest with a moustache, light skin. Plain black short-sleeve crew-neck t-shirt, mid-blue straight-leg denim jeans, brown leather shoes with light soles. Expressions show in the eyes, eyebrows and cheeks above the beard. Thick dark ink outlines, flat cel shading, same art style, proportions and colours as the reference.

LAYOUT: 16:9 landscape canvas, six figures head-to-toe, same scale, same ground line, evenly spaced, no overlap, nothing cropped. Solid flat chroma-key green #00FF00 background: no gradient, no floor, no cast shadow, no texture, no text, no labels, no numbers. No green on the character or props. Props only where stated, in white, cream, grey or brown.

POSES, left to right (a narrator opening a case file):
1. WELCOME WAVE ("Hi, I'm Beards"): right hand raised in a friendly open wave at shoulder height, left arm relaxed, warm wide smile, eyebrows up, slight head tilt.
2. COUNT TO THREE ("Three sources"): right hand held at chest height showing exactly three fingers (index, middle, ring) clearly separated, left hand open palm gesturing toward them, confident smile.
3. BACKSTORY ("Some background"): body turned slightly, left thumb pointing back over the shoulder, right hand holding a folded white letter at waist height, thoughtful look, mouth slightly pursed.
4. TWO VOICES ("Two voices, mostly"): both arms out to the sides at waist height, palms up, as if presenting two people, one eyebrow raised, small cautious smile.
5. SWEEP THE MAP ("the shape of the six minutes"): right arm extended across the body in a flat horizontal sweep from left to right, eyes following the hand, left hand on hip, focused expression.
6. BLANK SIGNATURE LINE ("the letter has none"): both hands holding up a white sheet of paper at chest height facing the viewer, grey text lines with an empty signature line at the bottom, right index finger pointing at that empty line, one eyebrow raised, puzzled look.
```

### Sheet B: The tape (beats 07–12)

```
Use the attached image as the exact character reference. Create a full-body 2D comic-style character sprite sheet with SIX poses of the same character in one horizontal row, left to right.

CHARACTER (identical in all six): slim man in his 40s, long straight grey-brown hair parted in the middle and falling past the shoulders, very long full grey-brown beard reaching the chest with a moustache, light skin. Plain black short-sleeve crew-neck t-shirt, mid-blue straight-leg denim jeans, brown leather shoes with light soles. Expressions show in the eyes, eyebrows and cheeks above the beard. Thick dark ink outlines, flat cel shading, same art style, proportions and colours as the reference.

LAYOUT: 16:9 landscape canvas, six figures head-to-toe, same scale, same ground line, evenly spaced, no overlap, nothing cropped. Solid flat chroma-key green #00FF00 background: no gradient, no floor, no cast shadow, no texture, no text, no labels, no numbers. No green on the character or props. Props only where stated, in white, cream, grey, black or brown.

POSES, left to right (a narrator walking through a tense recorded conversation):
1. WHO WROTE THAT? ("Who wrote that?"): right arm extended forward and slightly out, open palm up, left hand on hip, head tilted, eyebrows raised, mouth open mid-question.
2. STAMP PRESS ("He asks for one" / "nobody will attend to it"): right fist pushed down at hip height as if pressing a rubber stamp onto an invisible surface, left hand flat below it as the surface, jaw set, disappointed eyes.
3. WEIGHING THE TEMPLATE ("the pivotal and slippery bit"): both hands held out in front like scales, right palm higher and left palm lower, head tilted, eyes narrowed, lopsided half-smile, cautious.
4. WARNING PALM ("this will get complicated"): right hand raised palm-forward at shoulder height like a stop sign, left index finger pointing up, brow furrowed, serious.
5. PLAY THE RECORDING ("listen to your recording"): right hand cupped behind the ear with the hair tucked back, torso leaning slightly forward, left hand holding a small black smartphone at chest height, listening expression.
6. SEND HIM AWAY ("sends him through PDI"): body half-turned, right arm fully extended pointing to the right side of the frame, left hand open and guiding in the same direction, serious expression, mouth slightly open mid-sentence.
```

### Sheet C: Analysis (beats 13–18)

```
Use the attached image as the exact character reference. Create a full-body 2D comic-style character sprite sheet with SIX poses of the same character in one horizontal row, left to right.

CHARACTER (identical in all six): slim man in his 40s, long straight grey-brown hair parted in the middle and falling past the shoulders, very long full grey-brown beard reaching the chest with a moustache, light skin. Plain black short-sleeve crew-neck t-shirt, mid-blue straight-leg denim jeans, brown leather shoes with light soles. Expressions show in the eyes, eyebrows and cheeks above the beard. Thick dark ink outlines, flat cel shading, same art style, proportions and colours as the reference.

LAYOUT: 16:9 landscape canvas, six figures head-to-toe, same scale, same ground line, evenly spaced, no overlap, nothing cropped. Solid flat chroma-key green #00FF00 background: no gradient, no floor, no cast shadow, no texture, no text, no labels, no numbers. No green on the character or props. Props only where stated, in white, cream, grey, black or brown.

POSES, left to right (a narrator analysing evidence):
1. SCORECARD ("Here's the scorecard"): left arm holding a brown clipboard with a grey checklist (tick marks and one cross), right hand holding a pen mid-tick, eyes down on the list, focused.
2. COMPARE SIX WAYS ("differ in six ways"): both hands at chest height, palms facing each other with a clear gap between them as if comparing two things, head tilted, one eyebrow up, a thoughtful "hmm" mouth.
3. COUNT FIVE ("Five entries"): left hand open at chest height with all five fingers spread, right hand holding a grey list sheet, serious expression, one eyebrow raised.
4. UNSIGNED PAPER ("He leaves with an unsigned, unstamped paper"): shoulders slightly lowered, right hand holding a white paper loosely at waist level so it droops, head tipped down looking at it, grave expression.
5. CHAIN LINKS ("the same paper, questioned from five angles"): both hands in front of the chest, index fingers hooked together like two chain links, other fingers curled, direct steady gaze.
6. OPEN-HAND SHRUG ("What's missing"): both shoulders raised, both palms open and facing up at waist height, head tilted, lips pressed together, eyebrows up.
```

### Sheet D: Wrap-up and interaction (beats 19–21, system lines, Q&A)

```
Use the attached image as the exact character reference. Create a full-body 2D comic-style character sprite sheet with SIX poses of the same character in one horizontal row, left to right.

CHARACTER (identical in all six): slim man in his 40s, long straight grey-brown hair parted in the middle and falling past the shoulders, very long full grey-brown beard reaching the chest with a moustache, light skin. Plain black short-sleeve crew-neck t-shirt, mid-blue straight-leg denim jeans, brown leather shoes with light soles. Expressions show in the eyes, eyebrows and cheeks above the beard. Thick dark ink outlines, flat cel shading, same art style, proportions and colours as the reference.

LAYOUT: 16:9 landscape canvas, six figures head-to-toe, same scale, same ground line, evenly spaced, no overlap, nothing cropped. Solid flat chroma-key green #00FF00 background: no gradient, no floor, no cast shadow, no texture, no text, no labels, no numbers. No green on the character or props. Props only where stated, in white, cream, grey, black or brown.

POSES, left to right (a narrator wrapping up and inviting questions):
1. PULL IT TOGETHER ("Let's pull it together"): both hands sweeping inward from the sides, fingertips almost touching in front of the chest as if gathering ideas, satisfied confident smile.
2. SAID / READ / UNKNOWN ("Said, read, unknown"): left hand raised with three fingers slightly spread, right index fingertip touching the middle finger as if sorting three items, calm precise expression.
3. THANKS ("Thanks for following along"): right hand flat over the heart, a small bow of the head, left arm relaxed, warm grateful smile.
4. ASK BELOW ("Pick one below, or type your own"): right arm extended forward and down, open palm pointing toward the lower part of the frame, left hand open palm up at waist, friendly encouraging smile.
5. NOT IN THE FILE ("I don't have that in the file"): right hand scratching the back of the head, left hand in a small palm-up shrug, sheepish half-smile, eyes glancing to the side.
6. READING THE FILE (Q&A answers, "per the files"): left hand holding an open thin grey folder with paper lines visible, right index finger pointing at a line inside it, eyes down on the folder, attentive.
```

### Sheet G: Glue poses (idle, point, think, walk)

These replace the six poses from the old sheet, redrawn for the new character. Use them between beats and for swap cues.

```
Use the attached image as the exact character reference. Create a full-body 2D comic-style character sprite sheet with SIX poses of the same character in one horizontal row, left to right.

CHARACTER (identical in all six): slim man in his 40s, long straight grey-brown hair parted in the middle and falling past the shoulders, very long full grey-brown beard reaching the chest with a moustache, light skin. Plain black short-sleeve crew-neck t-shirt, mid-blue straight-leg denim jeans, brown leather shoes with light soles. Expressions show in the eyes, eyebrows and cheeks above the beard. Thick dark ink outlines, flat cel shading, same art style, proportions and colours as the reference.

LAYOUT: 16:9 landscape canvas, six figures head-to-toe, same scale, same ground line, evenly spaced, no overlap, nothing cropped. Solid flat chroma-key green #00FF00 background: no gradient, no floor, no cast shadow, no texture, no text, no labels, no numbers. No green on the character. No props.

POSES, left to right (neutral narrator poses):
1. IDLE: standing relaxed facing the viewer, hands clasped low in front of the body, feet slightly apart, calm friendly expression.
2. INDEX UP: right hand raised at chest height with the index finger pointing up, left arm relaxed, eyebrows raised, bright eyes as if making a point.
3. POINT LEFT: body turned slightly, right arm pointing to the left side of the frame with the index finger extended, left hand resting across the belly, warm smile in the eyes.
4. THINKING: right hand stroking the beard, left hand open palm up at waist height, head tilted slightly, eyes looking up and to the side.
5. EXPLAINING: both hands held in front of the belly with fingers lightly open, leaning slightly forward, eyes crinkled in a warm smile as if mid-explanation.
6. WALK RIGHT: full side profile walking toward the right of the frame, mid-stride, arms swinging naturally, hair and beard swaying slightly, relaxed.
```

## 4. Single-pose fix prompt

```
Use the attached sheet. Redraw ONLY pose [number] so that [new description]. Keep the other five poses, their positions, scale, outlines and the flat #00FF00 background exactly unchanged.
```

## 5. Index by beat (primary pose and swap pose)

Hold the primary pose through the beat. Switch to the swap pose when the narration reaches the swap cue. Cues are short phrases from your own script.

| Beat file | Primary | Primary cue | Swap | Swap cue |
| --- | --- | --- | --- | --- |
| 01-start | A1 Welcome wave | “Hi, I’m Beards.” | G3 Point left | “I’ll show you where they differ” |
| 02-sources | A2 Count to three | “Three sources.” | C1 Scorecard | “I checked every quote against the transcript” |
| 03-background | A3 Backstory | “Some background.” | A6 Blank signature | “spotting it’s unsigned” |
| 04-cast | A4 Two voices | “Two voices, mostly.” | G4 Thinking | “keep that caveat in mind” |
| 05-map | A5 Sweep the map | “the shape of the six minutes” | G2 Index up | “One question runs through it all” |
| 06-signature | A6 Blank signature | “the letter has none” | G4 Thinking | “this recording doesn’t test” |
| 07-author | B1 Who wrote that? | “Who wrote that?” | G3 Point left | “A logo is offered where a name was asked for” |
| 08-stamp | B2 Stamp press | “He asks for one.” | G5 Explaining | “losing time since eleven that morning” |
| 09-template | B3 Weighing | “pivotal and slippery bit” | G4 Thinking | “Which paper is this?” |
| 10-warnings | B4 Warning palm | “this will get complicated” | G3 Point left | “cameras show it” |
| 11-who-wrote-it | B5 Play the recording | “listen to your recording” | G4 Thinking | “Her reply is garbled” |
| 12-apsec | B6 Send him away | “sends him through PDI” | G2 Index up | “it matters” |
| 13-check | C1 Scorecard | “Here’s the scorecard.” | G2 Index up | “goes beyond this recording” |
| 14-files-differ | C2 Compare six ways | “differ in six ways” | G5 Explaining | “the readings don’t” |
| 15-register | C3 Count five | “Five entries” | G5 Explaining | “That’s the files’ legal theory” |
| 16-consequences | C4 Unsigned paper | “He leaves with an unsigned, unstamped paper” | G1 Idle | “the drafter still isn’t” |
| 17-chain | C5 Chain links | “questioned from five angles” | G6 Walk | “The next morning” |
| 18-gaps | C6 Open-hand shrug | “What’s missing.” | G4 Thinking | “my reading of the gaps” |
| 19-takeaways | D1 Pull it together | “Let’s pull it together.” | B6 Send him away | “She sent him to PDI and APSEC” |
| 20-three-kinds | D2 Said / read / unknown | “Said, read, unknown.” | G1 Idle | “a solid, honest source” |
| 21-reference | D3 Thanks | “Thanks for following along.” | D4 Ask below | “Ask me anything, or jump to any beat” |

## 6. Index for Q&A and system lines

These answers are short, so each gets one topical pose and no swap.

| Pose | Files |
| --- | --- |
| G5 Explaining | qa/what |
| A3 Backstory | qa/background |
| A4 Two voices | qa/who, qa/speakers |
| A5 Sweep the map | qa/map |
| A6 Blank signature | qa/signature |
| B1 Who wrote that? | qa/author |
| B2 Stamp press | qa/stamp |
| B3 Weighing | qa/template |
| B4 Warning palm | qa/warnings |
| B5 Play the recording | qa/wrote, qa/recording |
| B6 Send him away | qa/apsec |
| C1 Scorecard | qa/check |
| C2 Compare six ways | qa/differ |
| C3 Count five | qa/register |
| C4 Unsigned paper | qa/consequences |
| C5 Chain links | qa/chain |
| C6 Open-hand shrug | qa/gaps |
| D1 Pull it together | qa/summary |
| D2 Said / read / unknown | qa/tape |
| D6 Reading the file | qa/files, qa/numbering, qa/glossary |
| D4 Ask below | system/ask-prompt (“Pick one below”) |
| D5 Not in the file | system/not-found (“I don’t have that in the file”) |

## 7. Pose slot index (for slicing and file names)

| Sheet | Slot 1 | Slot 2 | Slot 3 | Slot 4 | Slot 5 | Slot 6 |
| --- | --- | --- | --- | --- | --- | --- |
| A | A1 welcome-wave | A2 count-three | A3 backstory | A4 two-voices | A5 sweep-map | A6 blank-signature |
| B | B1 who-wrote-that | B2 stamp-press | B3 weighing | B4 warning-palm | B5 play-recording | B6 send-away |
| C | C1 scorecard | C2 compare-six | C3 count-five | C4 unsigned-paper | C5 chain-links | C6 shrug |
| D | D1 pull-together | D2 said-read-unknown | D3 thanks | D4 ask-below | D5 not-in-file | D6 reading-file |
| G (glue) | G1 idle-clasped | G2 index-up | G3 point-left | G4 thinking | G5 explaining | G6 walk-right |

Sheet G redraws G1–G6 for the new character, left to right: hands clasped, index finger up, pointing left, stroking the beard, hands at belly, and walking. G1 is the default idle, and G6 is the transition pose between beats.

## 8. Production tips

- **Keying.** The grey-brown hair and beard have soft, wispy edges, so a hard key can leave a green fringe. Key with despill, and if the fringe stays, regenerate on a slightly darker `#00B140` green instead.
- **Props stay off-green.** The prompts already restrict props to white, cream, grey, black and brown for the same reason.
- **Consistency.** If a face or vest drifts from the reference, regenerate the whole sheet rather than patching it. Six figures from one generation match each other better than six patched ones.
- **Number poses.** A2 (three fingers) and C3 (five fingers) are the ones models most often get wrong. Re-roll those first, and use the fix prompt to say “exactly three fingers extended, thumb and little finger folded”.
- **Timing.** The swap cues are suggestions. Move a swap earlier or later if the audio pacing feels off.
