#!/usr/bin/env python3
"""
Update an explainer HTML file with a fixed character narrator (cut-out rig)
to use actual MP3 audio files instead of browser speechSynthesis.

Follows the pattern from law-society-business-analyst-how-I-read-the-role.html.

Usage:
    python3 update_fixed_character_audio.py <path-to-html-file>
"""

import re
import sys
from pathlib import Path


def read_file(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write_file(path: Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")


def extract_script_block(html: str) -> tuple[str, int, int]:
    start = html.find("<script>")
    if start == -1:
        raise ValueError("No <script> block found in HTML")
    start += len("<script>")
    end = html.find("</script>", start)
    if end == -1:
        raise ValueError("No closing </script> found in HTML")
    return html[start:end], start, end


def detect_speech_synthesis(script: str) -> bool:
    return "speechSynthesis" in script or "SpeechSynthesisUtterance" in script


def derive_audio_folder(html_path: Path) -> str:
    return html_path.stem


def read_beat_slugs(audio_dir: Path) -> list[str] | None:
    csv_path = audio_dir / "script.csv"
    if not csv_path.exists():
        return None
    text = read_file(csv_path)
    slugs = []
    for line in text.splitlines()[1:]:
        if not line.strip():
            continue
        m = re.match(r'^"?(beats/.*?)"?,', line)
        if m:
            fname = m.group(1)
            slug = fname.replace("beats/", "").replace(".mp3", "")
            slug = re.sub(r"^\d+-", "", slug)
            slugs.append(slug)
    return slugs or None


def extract_sound_text(script: str) -> tuple[str, str]:
    m = re.search(r"sd\.textContent=SND\.on\?'([^']*)':'([^']*)'", script)
    if m:
        return m.group(1), m.group(2)
    return "🔊 Sound on", "🔇 Sound off"


def find_matching_brace(script: str, start: int) -> int:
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
        elif c == "/" and i + 1 < len(script) and script[i + 1] == "/":
            while i < len(script) and script[i] != "\n":
                i += 1
            continue
        elif c == "/" and i + 1 < len(script) and script[i + 1] == "*":
            i += 2
            while i + 1 < len(script) and not (script[i] == "*" and script[i + 1] == "/"):
                i += 1
            i += 1
            continue
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def build_audio_injection(audio_folder: str, beat_slugs: list[str] | None,
                          sound_on: str, sound_off: str) -> str:
    slugs_literal = "[]"
    if beat_slugs:
        quoted = ", ".join(f"'{s}'" for s in beat_slugs)
        slugs_literal = f"[{quoted}]"

    return f"""/* ===== voice: optional recorded/TTS clips ===== */
const SND={{dir:window.EXPLAINER_CONFIG?BASE+'audio/':(window.EXPLAINER_CONFIG?'audio/':'audio/{audio_folder}/'),exts:['mp3','wav'],on:false}},clips={{}};
try{{SND.on=localStorage.getItem('atlas.sound')==='1'}}catch(_){{}}
const SYS={{'system/ask-prompt':'{sound_on}','system/not-found':"I don't have a prepared answer for that yet. Try one of these.",'system/thinking':'Let me think…'}};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const BEAT_SLUGS={slugs_literal};
function beatKey(i){{return'beats/'+String(i+1).padStart(2,'0')+'-'+(BEAT_SLUGS[i]||slug(M[i][0]))}}
function audioLines(){{return[...M.map((m,i)=>({{key:beatKey(i),text:m[7]}})),...QA.map(q=>({{key:'qa/'+q.id,text:q.a}})),...Object.entries(SYS).map(([k,t])=>({{key:k,text:t}}))]}}
function loadClip(key){{return clips[key]||(clips[key]=new Promise(res=>{{let i=0,tm;const fin=a=>{{clearTimeout(tm);res(a)}};tm=setTimeout(()=>fin(null),5000);
 const next=()=>{{if(i>=SND.exts.length)return fin(null);const a=new Audio();a.preload='auto';a.addEventListener('loadedmetadata',()=>isFinite(a.duration)&&a.duration>0?fin(a):next(),{{once:true}});a.addEventListener('error',next,{{once:true}});a.src=SND.dir+key+'.'+SND.exts[i++];a.load()}};next()}}))}}
function stopAudio(){{if(G.aud){{try{{G.aud.pause();G.aud.currentTime=0}}catch(_){{}}G.aud=null}}}}
function paintSound(){{sd.textContent=SND.on?'{sound_on}':'{sound_off}';sd.setAttribute('aria-pressed',String(SND.on))}}
function setSound(on){{SND.on=on;try{{localStorage.setItem('atlas.sound',on?'1':'0')}}catch(_){{}}paintSound();
 if(!on){{stopAudio();if(G.skip)G.skip()}}
 else{{loadClip(beatKey(cur));if(G.last)say(G.last[0],G.last[1],null,G.last[2],G.last[3])}}}}
window.ATLAS_AUDIO_REPORT=async()=>{{const r=[];for(const l of audioLines()){{const a=await loadClip(l.key);r.push({{file:SND.dir+l.key+'.mp3 | .wav',found:a?'yes':'MISSING',seconds:a?+a.duration.toFixed(1):''}})}}console.table(r);return r}};
const EXB={{neutral:'neutral',happy:'raised',sad:'sad',surprised:'raised',angry:'furrowed',think:'furrowed'}},EXM={{happy:'smile',sad:'frown',surprised:'open'}};
"""


def replace_say_function(script: str) -> str:
    say_start = script.find("function say(")
    if say_start == -1:
        raise ValueError("function say() not found")
    brace_pos = script.find("{", say_start)
    say_end = find_matching_brace(script, brace_pos)
    if say_end == -1:
        raise ValueError("Could not find end of say() function")

    new_say = """function say(x,e,done,key,ready){clearInterval(G.iv);clearTimeout(G.ht);stopAudio();const id=++G.sid;G.last=[x,e,key,ready];setExpr(e||G.expr);const st=steps(x);G.spk=1;
 const paint=n=>{tyEl.textContent=x.slice(0,n);ghEl.textContent=x.slice(n)};
 const end=()=>{clearInterval(G.iv);paint(x.length);G.spk=0;setV(restV());G.skip=null;const a=G.aud,left=a&&!a.ended&&isFinite(a.duration)?(a.duration-a.currentTime)*1000+1500:0;hold(x,Math.max(left,3200,x.length*38));done&&done()};
 const start=a=>{if(id!==G.sid)return;const dur=a?a.duration*1000:0,custom=key&&key.startsWith('beats/')?trackDuration('beats',key):key&&key.startsWith('qa/')?trackDuration('qa',key):0,animationMs=custom?custom*1000:dur,spd=animationMs?Math.max(18,animationMs/st.length):SPD,t0=performance.now();ready&&dur&&ready(dur);G.skip=end;
  G.iv=setInterval(()=>{const k=Math.floor((performance.now()-t0)/spd);if(k>=st.length)return end();paint(st[k][0]);setV(st[k][1])},30)};
 paint(0);openBub();placeBub();
 if(SND.on&&key){let fired=0;const go=a=>{if(fired||id!==G.sid)return;fired=1;if(!a)return start(null);
   a.currentTime=0;G.aud=a;const p=a.play();
   if(p&&p.then)p.then(()=>start(a),()=>{if(G.aud===a)G.aud=null;G.blocked=1;start(null)});else start(a)};
  loadClip(key).then(go);setTimeout(()=>go(null),2000)}else start(null)}"""

    return script[:say_start] + new_say + script[say_end + 1:]


def remove_stop_speech(script: str) -> str:
    script = re.sub(r"function stopSpeech\(\)\{[^}]*\}\n?", "", script)
    script = re.sub(r"\bstopSpeech\(\)", "stopAudio()", script)
    return script


def update_sd_onclick(script: str) -> str:
    start = script.find("sd.onclick=()=>{")
    if start == -1:
        return script
    brace_pos = script.find("{", start)
    end = find_matching_brace(script, brace_pos)
    if end == -1:
        return script
    if end + 1 < len(script) and script[end + 1] == ";":
        end += 1
    script = script[:start] + "sd.onclick=()=>setSound(!SND.on);" + script[end + 1:]
    return script


def update_show_to_guide(script: str) -> str:
    old = "say(m.n,m.e,"
    idx = script.find(old)
    if idx == -1:
        old = "say(m.n, m.e,"
        idx = script.find(old)
    if idx == -1:
        return script
    start_paren = script.find("(", idx)
    depth = 0
    in_str = False
    str_char = None
    j = start_paren
    while j < len(script):
        c = script[j]
        if in_str:
            if c == str_char and script[j - 1] != "\\":
                in_str = False
        elif c in ('"', "'", "`"):
            in_str = True
            str_char = c
        elif c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
            if depth == 0:
                break
        j += 1
    script = script[:idx] + "guide(m)" + script[j + 1:]
    return script


def add_guide_and_timing(script: str) -> str:
    guide_code = """
function guide(m){showAll=0;say(m[7],m[8],null,beatKey(cur),ms=>{if(play)schedule(beatDurMs(m,ms))});chips(m[9])}

const TIMING={mode:'auto',beatSec:12,totalSec:180};
try{const sv=JSON.parse(localStorage.getItem('atlas.timing')||'null');if(sv&&['auto','beat','total'].includes(sv.mode)){TIMING.mode=sv.mode;if(+sv.beatSec>=4)TIMING.beatSec=+sv.beatSec;if(+sv.totalSec>=30)TIMING.totalSec=+sv.totalSec}}catch(_){}
function fmtSec(s){s=Math.round(s);const m=Math.floor(s/60),r=s%60;return m?`${m}m ${String(r).padStart(2,'0')}s`:`${r}s`}
function beatDurMs(m,audioMs){ const i=M.indexOf(m),custom=i>=0?trackDuration('beats',beatKey(i)):0;if(custom)return custom*1000;
 if(TIMING.mode==='beat')return Math.max(2000,TIMING.beatSec*1000);
 if(TIMING.mode==='total')return Math.max(2000,Math.round(TIMING.totalSec*1000/M.length));
 return audioMs?Math.max(12000,audioMs+3000):Math.max(12000,sayDur(m[7])+3500)}
function saveTiming(){try{localStorage.setItem('atlas.timing',JSON.stringify(TIMING))}catch(_){}}
"""
    last_show = script.rfind("show(")
    if last_show == -1:
        return script + guide_code
    return script[:last_show] + guide_code + script[last_show:]


def add_narration_editor(script: str) -> str:
    editor_code = """
const trackPrefsKey='atlas.narration-editor.v1:'+((window.EXPLAINER_CONFIG&&window.EXPLAINER_CONFIG.page)||location.pathname);
const trackPrefs={beats:Object.create(null),qa:Object.create(null),texts:{beats:Object.create(null),qa:Object.create(null)}};
const trackEditors=[];
try{const saved=JSON.parse(localStorage.getItem(trackPrefsKey)||'null');for(const kind of ['beats','qa']){if(saved&&saved[kind]&&typeof saved[kind]==='object')for(const[k,v] of Object.entries(saved[kind]))if(Number.isFinite(+v)&&+v>=1&&+v<=1800)trackPrefs[kind][k]=+v;if(saved&&saved.texts&&saved.texts[kind]&&typeof saved.texts[kind]==='object')for(const[k,v] of Object.entries(saved.texts[kind]))if(typeof v==='string'&&v.length<=5000)trackPrefs.texts[kind][k]=v}}catch(e){console.error('Could not load narration preferences:',e)}
function saveTrackPrefs(){const status=$('#cfg-save-status');try{localStorage.setItem(trackPrefsKey,JSON.stringify(trackPrefs));status.textContent='Narration settings saved locally';return true}catch(e){console.error('Could not save narration preferences:',e);status.textContent='Could not save narration settings locally';return false}}
function trackDuration(kind,key){return trackPrefs[kind][key]||0}
function buildTrackEditor(kind,key,label,textValue,list){ const row=document.createElement('details');row.className='cfg-track';
 const summary=document.createElement('summary');summary.textContent=label;row.append(summary);
 const body=document.createElement('div');body.className='cfg-track-body';
 const durationLabel=document.createElement('label');durationLabel.textContent='Narration duration (seconds)';
 const duration=document.createElement('input');duration.className='cfg-track-seconds';duration.type='number';duration.min='1';duration.max='1800';duration.step='.5';duration.placeholder='Auto';duration.value=trackDuration(kind,key)||'';
 trackEditors.push({kind,key,duration});
 durationLabel.append(duration);body.append(durationLabel);
 const durationStatus=document.createElement('div');durationStatus.className='cfg-track-status';durationStatus.textContent=duration.value?`Custom timing: ${duration.value} seconds`:'Uses automatic timing';
 duration.addEventListener('change',()=>{
  const raw=duration.value.trim(),seconds=raw?Number(raw):0;
  if(raw&&(!Number.isFinite(seconds)||seconds<1||seconds>1800)){duration.value=trackDuration(kind,key)||'';durationStatus.textContent='Enter a duration from 1 to 1800 seconds.';durationStatus.classList.add('err');return}
  durationStatus.classList.remove('err');
  if(seconds)trackPrefs[kind][key]=seconds;else delete trackPrefs[kind][key];
  saveTrackPrefs();durationStatus.textContent=seconds?`Custom timing: ${seconds} seconds`:'Uses automatic timing';
  if(kind==='beats'&&key===beatKey(cur)&&play){const aDur=G.aud&&isFinite(G.aud.duration)?G.aud.duration*1000:0;schedule(beatDurMs(M[cur],aDur))}
  if(document.body.classList.contains('cfg-open'))paintTiming();
 });
 body.append(durationStatus);
 const narrationLabel=document.createElement('label');narrationLabel.textContent='Narration text (replace audio below if it no longer matches)';
 const narrationText=document.createElement('textarea');narrationText.className='cfg-track-text';narrationText.rows=4;narrationText.maxLength=5000;narrationText.value=Object.hasOwn(trackPrefs.texts[kind],key)?trackPrefs.texts[kind][key]:textValue;
 narrationText.addEventListener('change',()=>{
  const text=narrationText.value;trackPrefs.texts[kind][key]=text;
  saveTrackPrefs();
  if(kind==='qa'){const q=QA.find(item=>'qa/'+item.id===key);if(q){q.a=text;if(G.last&&G.last[2]==='qa/'+key)say(text,q.e,null,key)}}
  if(document.body.classList.contains('cfg-open'))paintTiming();
 });
 narrationLabel.append(narrationText);body.append(narrationLabel);
 const fileLabel=document.createElement('label');fileLabel.textContent='Import or replace audio (MP3 or WAV)';
 const file=document.createElement('input');file.className='cfg-track-file';file.type='file';file.accept='.mp3,.wav,audio/mpeg,audio/wav';
 body.append(fileLabel);body.append(file);
 const fileStatus=document.createElement('div');fileStatus.className='cfg-track-status';body.append(fileStatus);
 const canUpload=Boolean(pageId&&window.EXPLAINER_CONFIG&&window.EXPLAINER_CONFIG.audio);
 fileStatus.textContent=canUpload?'Checking for an audio file…':'Open this page in the dashboard with an audio folder selected to upload clips.';
 file.addEventListener('change',async()=>{
  const selected=file.files[0];if(!selected)return;
  const ext=selected.name.split('.').pop().toLowerCase();
  const keyName=kind==='beats'?key.split('/')[1]:key;
  if(!canUpload){fileStatus.textContent='Open this page in the dashboard with an audio folder selected to upload clips.';return}
  try{
   const response=await fetch(`/api/audio/${encodeURIComponent(pageId)}/${kind}/${encodeURIComponent(keyName+'.'+ext)}`,{method:'POST',headers:{'Content-Type':selected.type||(ext==='mp3'?'audio/mpeg':'audio/wav')}},body:selected});
   if(!response.ok)throw new Error(`Upload failed: ${response.status}`);
   fileStatus.textContent='Uploaded.';fileStatus.classList.remove('err');
   if(G.last&&G.last[2]===key&&SND.on)say(G.last[0],G.last[1],null,key,G.last[3]);
   else loadClip(key).then(audio=>{if(audio)fileStatus.textContent=`Current file: ${ext.toUpperCase()} · ${audio.duration.toFixed(1)} seconds`;});
  }catch(e){fileStatus.textContent=`Upload failed: ${e.message}`;fileStatus.classList.add('err');console.error('Narration audio upload failed:',e)}});
 });
 loadClip(key).then(audio=>{if(audio)fileStatus.textContent=`Current file: ${audio.src.toLowerCase().endsWith('.wav')?'WAV':'MP3'} · ${audio.duration.toFixed(1)} seconds`;else fileStatus.textContent=canUpload?'No audio file uploaded yet.':'Open this page in the dashboard with an audio folder selected to upload clips.';});
 row.append(body);list.append(row)}
"""
    last_show = script.rfind("show(")
    if last_show == -1:
        return script + editor_code
    return script[:last_show] + editor_code + script[last_show:]


def remove_original_sys(script: str) -> str:
    """Remove the original const SYS declaration."""
    # Find const SYS= and match to the closing };
    start = script.find("const SYS=")
    if start == -1:
        return script
    # Find the opening brace
    brace_start = script.find("{", start)
    if brace_start == -1:
        return script
    # Find matching closing brace followed by ;
    brace_end = find_matching_brace(script, brace_start)
    if brace_end == -1:
        return script
    # Consume trailing semicolon and newline
    end = brace_end + 1
    if end < len(script) and script[end] == ";":
        end += 1
    if end < len(script) and script[end] == "\n":
        end += 1
    return script[:start] + script[end:]


def process_html(html_path: Path) -> dict:
    html = read_file(html_path)
    script, start_idx, end_idx = extract_script_block(html)

    if not detect_speech_synthesis(script):
        return {"status": "skipped", "reason": "No speechSynthesis usage detected"}

    audio_folder = derive_audio_folder(html_path)
    audio_dir = html_path.parent / "audio" / audio_folder
    beat_slugs = read_beat_slugs(audio_dir)
    sound_on, sound_off = extract_sound_text(script)

    changes = []

    # 1. Remove original SYS declaration first
    script = remove_original_sys(script)
    changes.append("Removed original SYS declaration")

    # 2. Inject audio infrastructure after G variable declaration
    g_match = re.search(r"(const G=\{)[^;]*;", script)
    if g_match:
        insert_pos = g_match.end()
    else:
        insert_pos = 0

    injection = build_audio_injection(audio_folder, beat_slugs, sound_on, sound_off)
    script = script[:insert_pos] + "\n" + injection + script[insert_pos:]
    changes.append("Injected MP3 audio infrastructure")

    # 3. Replace say() function
    script = replace_say_function(script)
    changes.append("Replaced say() with MP3-driven playback")

    # 4. Remove stopSpeech()
    before = len(script)
    script = remove_stop_speech(script)
    if len(script) < before:
        changes.append("Removed stopSpeech()")

    # 5. Update sd.onclick
    script = update_sd_onclick(script)
    changes.append("Replaced sd.onclick with setSound()")

    # 6. Update show() to use guide()
    script = update_show_to_guide(script)
    changes.append("Updated show() to call guide()")

    # 7. Add guide() and timing functions
    script = add_guide_and_timing(script)
    changes.append("Added guide() and beatDurMs() timing")

    # 8. Add narration editor
    script = add_narration_editor(script)
    changes.append("Added narration editor config UI")

    new_html = html[:start_idx] + script + html[end_idx:]
    write_file(html_path, new_html)

    return {"status": "updated", "changes": changes}


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 update_fixed_character_audio.py <path-to-html-file>")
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
