# Hi, I'm Beards, your guide! Atlas watches a screen recording for you and writes up what happened, like patient meeting notes.
# Recordings are easy to make and hard to revisit. Atlas gives you a table of contents for your own work.
# Here's the assembly line. Each station does one small job. Let's follow a recording from first frame to final document.
# First, the recording. Instead of studying every frame, Atlas looks at one per second. That's thirty times less work.
# Step one: spot the difference. A big change means something is happening. A small one means someone is reading.
# Many frames look the same. Atlas fingerprints each one and keeps only those that look genuinely new.
# Now a small AI model describes each keyframe. It runs right here on this machine, so nothing leaves.
# Next, OCR reads the text on screen: commands, errors, links and file names. That's the hard evidence.
# Fusion is the detective. It lays every clue side by side, groups them into events and scores how interesting each one is.
# Audio runs in parallel. Honestly, this session is almost all silence, and I can't transcribe it yet.
# Everything lands as files you can reuse: an event map, keyframes, captions, OCR and the final document.
# Atlas noticed the rhythm of the work: busy build windows, then long quiet review. That became the chapters.
# Zoom into the last five minutes. From pixels and text alone, Atlas rebuilt who did what, and in what order.
# My favourite part: Atlas documents the work that built Atlas. It's a camera filming its own making-of!
# Verdict: it works, and it tells you where it doesn't. Now it's your turn. Ask me anything!
# Atlas is a fully local pipeline that watches a screen recording and turns it into events, a timeline, highlight rankings and a readable document.
# It makes a session reconstructable: remember what you did, show your process, jump to key moments, and see the rhythm of your work.
# No. Every stage runs on this machine: numpy, dhash, Tesseract and a small Ollama vision model. Inference costs $0 and no project data leaves.
# Video, then S1 motion, S2 keyframes, S3 vision captions and S4 OCR, then S5 to S9 fusion into scored events. Audio VAD runs alongside, then outputs are written.
# S1 finds changes, S2 picks distinct frames, S3 describes them, S4 reads the text, and S5 to S9 fuse everything into events. Audio is a side path.
# It keeps the work small: 3,327 frames for a 55.5 minute video instead of nearly 100,000 at 30 fps. Cheap signals decide what matters.
# S1 compares each frame with the previous one using absolute difference. Big changes create boundaries; calm stretches stay quiet.
# Two thresholds instead of one: a higher bar to start an event and a lower bar to end it, so flickery noise does not create dozens of tiny events.
# A frame worth keeping because it looks new, judged by a 64-bit dhash and Hamming distance. OCR text hits can add frames, but alone they cause false positives.
# A small local model (qwen3.5:4b on Ollama) fills a structured caption: app, event type, description, notable elements and a sensitivity flag.
# Tesseract reads text from keyframes and entity extraction pulls out commands, errors, URLs and file names: the hard evidence.
# High-entropy frames are flagged and redacted. Honest gap: a client_secret file name was read by OCR but not flagged yet. Unified sensitivity is on the roadmap.
# Rules plus hash-ngram-v1 embeddings type each event and score its highlight value. Known weakness: activity is not the same as narrative, so scores need calibration.
# faster-whisper is not installed yet. Audio VAD only labels speech, music and silence, and 96.55% of this session is silence.
# eventmap.json, keyframes/*.jpg, captions/*.json, ocr/*.json, audio_vad.json, plus a Markdown document with the timeline and highlight ranking.
# S1 motion regimes become chapters: launch, auth and design, a dense build, quiet review, and the Copilot plus OBS handoff.
# The developer builds Olivia, SegStudio and atlas while recording. Atlas then analyses that recording and documents all three, itself included.
# Keyframe false positives, export truncation, event types collapsing on "failed", inconsistent sensitivity, uncalibrated highlights, and no transcript yet.
# Now: install faster-whisper and gate text hits on novelty. Soon: promote handoffs and unify sensitivity. Structural: a chapter layer from S1 regimes and versioned exports.
# I'm Beards, your guide: a layered cut-out puppet that blinks, lip-syncs and emotes in real time. Today I read prepared answers; an AI brain can plug in later.
# Do you have a question? Pick one below, or type your own.
# I don't have a prepared answer for that yet. Try one of these. A smarter, AI-powered me is on the roadmap!
# Let me think…
