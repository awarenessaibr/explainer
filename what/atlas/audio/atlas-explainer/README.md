# Beards' voice

Drop one audio file per line Beards says. The explainer finds them by name, so there is nothing to register or configure.
A line with no file stays text-only, so you can add voices a few at a time.

## Folder layout

```
beards/
  audio/
    beats/    15 files   what Beards says as each beat opens
    qa/       20 files   his prepared answers
    system/   3 files    small fixed lines
    script.csv              the exact text for every file (feed this to your TTS)
```

## Naming

`<folder>/<name>.mp3` or `<folder>/<name>.wav`. The page tries `.mp3` first, then `.wav`.
Lowercase, hyphens, no spaces.

- **beats/** are `NN-slug`, where NN is the beat number (01 to 15) and the slug is the beat's rail label. Example: `beats/05-s2-keyframes.mp3`
- **qa/** are the question ids used in the code. Example: `qa/local.mp3`, `qa/fps.mp3`
- **system/** are `ask-prompt`, `not-found` and `thinking`

`script.csv` lists every file name with the text to speak, so you can batch it through your TTS and save each result under that name.

## How it behaves

- **Sound off** is the default. The Sound button in the footer (or the **M** key) turns it on, and the choice is remembered.
- Browsers block audio until you click something, so the very first line after opening the page may stay silent. Turning Sound on replays the current line.
- The typing in the balloon and Beards' mouth are stretched to the length of the clip, so text and voice stay in sync.
- **Play story** waits for the clip: a beat lasts at least 12 s, or the clip's length plus 3 s if that is longer.
- Left-clicking Beards replays his last line, with voice when sound is on.
- Answers from a future AI brain (`window.ATLAS_ASK`) have no clip and stay silent.

## Check what is found

Open the browser console and run `ATLAS_AUDIO_REPORT()`. It lists every expected file as found or MISSING, with its length.

## Edit narration in the dashboard

Open the page's timing settings and expand **Story narrations** or **Q&A narrations**, then expand a line to edit it.

- Edit the narration text in the field directly above the audio import control. The change updates spoken story/answer text and is saved in this browser; replace the clip too if its recording no longer matches.
- A story duration overrides that beat's timing mode; leave it blank to use Auto, Per beat, or Total story. Q&A durations set the answer text and lip-sync timing.
- Upload an MP3 or WAV to replace that line's clip in the page's selected audio folder. The other format with the same name is removed so the replacement is used. Uploads are available from the dashboard when an audio folder is selected; files are limited to 50 MB.
- Audio plays at its natural speed. Per-line durations are saved in this browser; uploaded audio is saved in the selected folder on disk.

## If you change a line

Renaming a beat's rail label changes its slug, so rename the audio file to match. Editing the spoken text does not change the file name, but the old recording will still play, so re-record it.
