#!/usr/bin/env python3
"""
Review an explainer HTML file and, if it uses browser speechSynthesis for
narration, update it to play the actual MP3 audio files from the audio/
directory (beats/, qa/, system/).

Usage:
    python3 update_audio_narration.py <path-to-html-file>

The script:
  1. Detects speechSynthesis usage in the <script> block.
  2. Derives the audio folder name from the HTML filename.
  3. Reads beat slugs from the sibling script.csv (or uses defaults).
  4. Injects MP3 audio infrastructure (SND config, loadClip, beatKey, etc.).
  5. Replaces say() with MP3-driven playback.
  6. Updates beatDur/schedule/show/sd.onclick/openAsk/answer/ask.
  7. Removes stopSpeech()/voice references.
  8. Fixes common 'lataM' -> 'latam' QA id mismatch.
"""

import re
import sys
from pathlib import Path


def read_file(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write_file(path: Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")


def extract_script_block(html: str) -> tuple[str, int, int]:
    """Return (script_content, start_idx, end_idx) of the first <script>...</script>."""
    start = html.find("<script>")
    if start == -1:
        raise ValueError("No <script> block found in HTML")
    start += len("<script>")
    end = html.find("</script>", start)
    if end == -1:
        raise ValueError("No closing </script> found in HTML")
    return html[start:end], start, end


def detect_speech_synthesis(script: str) -> bool:
    """Return True if the script uses browser speechSynthesis."""
    return "speechSynthesis" in script or "SpeechSynthesisUtterance" in script


def derive_audio_folder(html_path: Path) -> str:
    """
    Derive the audio folder name from the HTML filename.
    e.g. The_LA8159_Incident_Explainer-it.html -> The_LA8159_Incident_Explainer-it
    """
    stem = html_path.stem
    return stem


def read_beat_slugs(audio_dir: Path) -> list[str] | None:
    """
    Read beat slugs from script.csv if it exists.
    Returns list of slugs (without the NN- prefix and .mp3 extension).
    """
    csv_path = audio_dir / "script.csv"
    if not csv_path.exists():
        return None
    text = read_file(csv_path)
    slugs = []
    for line in text.splitlines()[1:]:  # skip header
        if not line.strip():
            continue
        # file,text,characters - file is first column, may be quoted
        m = re.match(r'^"?(beats/.*?)"?,', line)
        if m:
            fname = m.group(1)
            # strip 'beats/' prefix and '.mp3' suffix, then strip leading NN-
            slug = fname.replace("beats/", "").replace(".mp3", "")
            slug = re.sub(r"^\d+-", "", slug)
            slugs.append(slug)
    return slugs or None


def extract_sound_text(script: str) -> tuple[str, str]:
    """Extract the 'sound on' and 'sound off' button text from sd.onclick."""
    # Look for pattern: sd.textContent=SND.on?'ON_TEXT':'OFF_TEXT'
    m = re.search(r"sd\.textContent=SND\.on\?'([^']*)':'([^']*)'", script)
    if m:
        return m.group(1), m.group(2)
    # Fallback: look for sd.textContent=...'ON'...'OFF'
    m = re.search(r"SND\.on\?[^:]+:'([^']*)'", script)
    if m:
        return m.group(1), "🔇 Audio disattivato"
    return "🔊 Audio attivato", "🔇 Audio disattivato"


def build_audio_injection(audio_folder: str, beat_slugs: list[str] | None, sound_on: str = "🔊 Audio attivato", sound_off: str = "🔇 Audio disattivato") -> str:
    """Build the replacement for the G initialization block."""
    slugs_literal = "[]"
    if beat_slugs:
        quoted = ", ".join(f"'{s}'" for s in beat_slugs)
        slugs_literal = f"[{quoted}]"

    return f"""const G={{sid:0,iv:null,ht:null,mi:null,placed:0,last:null,aud:null}};let cur=0,play=false,tm,askOpen=false,pace=1,SND={{dir:(window.EXPLAINER_CONFIG&&typeof BASE!=='undefined')?BASE+'audio/':(window.EXPLAINER_CONFIG?'audio/':'audio/{audio_folder}/'),exts:['mp3'],on:false}},clips={{}};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const BEAT_SLUGS={slugs_literal};
function beatKey(i){{return'beats/'+String(i+1).padStart(2,'0')+'-'+BEAT_SLUGS[i]}}
function loadClip(key){{return clips[key]||(clips[key]=new Promise(res=>{{let i=0,tm;const fin=a=>{{clearTimeout(tm);res(a)}};tm=setTimeout(()=>fin(null),5000);const next=()=>{{if(i>=SND.exts.length)return fin(null);const a=new Audio();a.preload='auto';a.addEventListener('loadedmetadata',()=>isFinite(a.duration)&&a.duration>0?fin(a):next(),{{once:true}});a.addEventListener('error',next,{{once:true}});a.src=SND.dir+key+'.'+SND.exts[i++];a.load()}};next()}}))}}
function stopAudio(){{if(G.aud){{try{{G.aud.pause();G.aud.currentTime=0}}catch(_){{}}G.aud=null}}}}
function paintSound(){{sd.textContent=SND.on?'{sound_on}':'{sound_off}';sd.setAttribute('aria-pressed',String(SND.on))}}
function setSound(on){{SND.on=on;try{{localStorage.setItem('atlas.sound',on?'1':'0')}}catch(_){{}}paintSound();if(!on){{stopAudio();if(G.skip)G.skip()}}else{{loadClip(beatKey(cur));if(G.last)say(G.last[0],G.last[1],null,G.last[2])}}}}
"""


def replace_say_function(script: str) -> str:
    """Replace the old say() function with the MP3-driven version."""
    old_pattern = r"function say\([^)]*\)\{[^}]*(?:\{[^}]*\}[^}]*)*\}\n"
    # Find the say function by matching from 'function say(' to its closing '}'
    say_start = script.find("function say(")
    if say_start == -1:
        raise ValueError("function say() not found")
    # Find matching closing brace
    depth = 0
    in_str = False
    str_char = None
    i = say_start
    while i < len(script):
        c = script[i]
        if in_str:
            if c == str_char and script[i - 1] != "\\":
                in_str = False
        elif c in ('"', "'", "`"):
            in_str = True
            str_char = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                break
        i += 1
    say_end = i + 1

    new_say = """function say(x,e,done,key,ready){clearInterval(G.iv);clearTimeout(G.ht);stopAudio();const id=++G.sid;G.last=[x,e,key];setExpr(e||'neutral');openBub();let n=0;const paint=()=>{tyEl.textContent=x.slice(0,n);ghEl.textContent=x.slice(n)};paint();
const end=()=>{clearInterval(G.iv);setMouth(0);G.ht=setTimeout(closeBub,Math.max(3000,x.length*20));done&&done()};
const start=a=>{if(id!==G.sid)return;const dur=a?a.duration*1000:0,spd=dur?Math.max(18,dur/x.length):SPD,t0=performance.now();G.skip=end;ready&&dur&&ready(dur);
G.iv=setInterval(()=>{if(id!==G.sid)return;n+=1;paint();setMouth(n<x.length);if(n>=x.length){clearInterval(G.iv);end()}},spd)};
paint(0);openBub();
if(SND.on&&key){let fired=0;const go=a=>{if(fired||id!==G.sid)return;fired=1;if(!a)return start(null);a.currentTime=0;G.aud=a;const p=a.play();if(p&&p.then)p.then(()=>start(a),()=>{if(G.aud===a)G.aud=null;start(null)});else start(a)};loadClip(key).then(go);setTimeout(()=>go(null),2000)}else start(null)}"""

    return script[:say_start] + new_say + script[say_end:]


def remove_stop_speech(script: str) -> str:
    """Remove the stopSpeech() function definition and replace calls with stopAudio()."""
    # First remove the function definition
    pattern = r"function stopSpeech\(\)\{try\{speechSynthesis\.cancel\(\)\}catch\(_\)\{\}\}\n?"
    script = re.sub(pattern, "", script)
    # Then replace any remaining calls
    script = re.sub(r"\bstopSpeech\(\)", "stopAudio()", script)
    return script


def update_beat_dur(script: str) -> str:
    """Update beatDur to accept audioMs parameter."""
    old = "function beatDur(m){return Math.max(9000,m.n.length*SPD()+4500)}"
    new = "function beatDur(m,audioMs){return audioMs?Math.max(12000,audioMs+3000):Math.max(12000,m.n.length*SPD()+4500)}"
    if old in script:
        return script.replace(old, new)
    # Try a more flexible match
    m = re.search(r"function beatDur\([^)]*\)\{[^}]*\}", script)
    if m:
        return script.replace(m.group(0), new)
    return script


def update_show_and_schedule(script: str) -> str:
    """Update the show() function's say() call and schedule usage."""
    # Replace the say(...) call inside show()
    old_say_call = "say(m.n,m.e,()=>{if(play&&SND.on){clearTimeout(tm);tm=setTimeout(next,1400)}});schedule(SND.on?Math.max(D,m.n.length*75+3000):D)"
    new_say_call = "schedule(D);say(m.n,m.e,null,beatKey(cur),(dur)=>{if(play){clearTimeout(tm);tm=setTimeout(next,dur||D)}})"
    if old_say_call in script:
        script = script.replace(old_say_call, new_say_call)
    return script


def update_sd_onclick(script: str) -> str:
    """Replace the sd.onclick handler with setSound."""
    # Match the entire sd.onclick block: sd.onclick=()=>{...};
    start = script.find("sd.onclick=()=>{")
    if start == -1:
        return script
    # Find matching closing brace
    depth = 0
    in_str = False
    str_char = None
    i = start
    while i < len(script):
        c = script[i]
        if in_str:
            if c == str_char and script[i - 1] != "\\":
                in_str = False
        elif c in ('"', "'", "`"):
            in_str = True
            str_char = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                break
        i += 1
    end = i + 1
    # Consume trailing semicolon if present
    if end < len(script) and script[end] == ";":
        end += 1
    script = script[:start] + "sd.onclick=()=>setSound(!SND.on);" + script[end:]
    return script


def update_openask(script: str) -> str:
    """Update openAsk to use say() with system/ask-prompt key."""
    # Replace the direct text assignment with say() call
    old = "tyEl.textContent=SYS.ask;ghEl.textContent='';chips(M[cur].ch||[]);setExpr('happy')"
    new = "say(SYS.ask,'happy',null,'system/ask-prompt');chips(M[cur].ch||[])"
    if old in script:
        script = script.replace(old, new)
    else:
        # Alternative: just replace tyEl.textContent=SYS.ask with say() call
        old2 = "tyEl.textContent=SYS.ask;ghEl.textContent=''"
        new2 = "say(SYS.ask,'happy',null,'system/ask-prompt');ghEl.textContent=''"
        if old2 in script:
            script = script.replace(old2, new2)
    return script


def update_answer_and_ask(script: str) -> str:
    """Update answer() and ask() to pass audio keys."""
    # answer(x){...say(x.a,x.e);...} -> answer(x){...say(x.a,x.e,null,'qa/'+x.id);...}
    old_answer = "function answer(x){const keep=askOpen;say(x.a,x.e);chips"
    new_answer = "function answer(x){const keep=askOpen;say(x.a,x.e,null,'qa/'+x.id);chips"
    if old_answer in script:
        script = script.replace(old_answer, new_answer)

    # ask() not-found: say(SYS.nf,'sad') -> say(SYS.nf,'sad',null,'system/not-found')
    old_nf = "else{say(SYS.nf,'sad');showAll=1"
    new_nf = "else{say(SYS.nf,'sad',null,'system/not-found');showAll=1"
    if old_nf in script:
        script = script.replace(old_nf, new_nf)

    return script


def fix_lataM_mismatch(script: str) -> str:
    """Fix lataM -> latam QA id mismatch."""
    script = script.replace("ch:['recording','lataM']", "ch:['recording','latam']")
    script = script.replace("{id:'lataM'", "{id:'latam'")
    return script


def process_html(html_path: Path) -> dict:
    """Process a single HTML file. Returns a summary of changes."""
    html = read_file(html_path)
    script, start_idx, end_idx = extract_script_block(html)

    if not detect_speech_synthesis(script):
        return {"status": "skipped", "reason": "No speechSynthesis usage detected"}

    audio_folder = derive_audio_folder(html_path)
    audio_dir = html_path.parent / "audio" / audio_folder
    beat_slugs = read_beat_slugs(audio_dir)
    sound_on, sound_off = extract_sound_text(script)

    changes = []

    # 1. Replace G initialization block
    old_g_start = script.find("const G={sid:0")
    if old_g_start == -1:
        raise ValueError("G initialization block not found")
    # Find end of G block (before 'const gd=')
    gd_start = script.find("const gd=$('#gd')")
    if gd_start == -1:
        raise ValueError("gd initialization not found")
    injection = build_audio_injection(audio_folder, beat_slugs, sound_on, sound_off)
    script = script[:old_g_start] + injection + script[gd_start:]
    changes.append("Replaced G initialization with MP3 audio infrastructure")

    # 2. Replace say() function
    script = replace_say_function(script)
    changes.append("Replaced say() with MP3-driven playback")

    # 3. Remove stopSpeech()
    before = len(script)
    script = remove_stop_speech(script)
    if len(script) < before:
        changes.append("Removed stopSpeech()")

    # 4. Update beatDur
    script = update_beat_dur(script)
    changes.append("Updated beatDur() for audio duration")

    # 5. Update show() say() call
    script = update_show_and_schedule(script)
    changes.append("Updated show() to use beatKey and audio-driven timing")

    # 6. Update sd.onclick
    script = update_sd_onclick(script)
    changes.append("Replaced sd.onclick with setSound()")

    # 7. Update openAsk
    script = update_openask(script)
    changes.append("Updated openAsk() to play system/ask-prompt")

    # 8. Update answer() and ask()
    script = update_answer_and_ask(script)
    changes.append("Updated answer() and ask() with QA/system audio keys")

    # 9. Fix lataM mismatch
    before = script
    script = fix_lataM_mismatch(script)
    if script != before:
        changes.append("Fixed lataM -> latam QA id mismatch")

    # Reassemble HTML
    new_html = html[:start_idx] + script + html[end_idx:]
    write_file(html_path, new_html)

    return {"status": "updated", "changes": changes}


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 update_audio_narration.py <path-to-html-file>")
        sys.exit(1)

    html_path = Path(sys.argv[1]).resolve()
    if not html_path.exists():
        print(f"Error: File not found: {html_path}")
        sys.exit(1)

    result = process_html(html_path)
    print(f"File: {html_path}")
    print(f"Status: {result['status']}")
    if result.get("reason"):
        print(f"Reason: {result['reason']}")
    if result.get("changes"):
        print("Changes made:")
        for c in result["changes"]:
            print(f"  - {c}")


if __name__ == "__main__":
    main()
