(() => {
  const M = window.M;
  if (!Array.isArray(M) || !M.length) return;
  const hasFullEditor = Boolean(document.querySelector('#cfg-story-list .cfg-track-file'));

  const QA = Array.isArray(window.QA) ? window.QA : [];
  const pagePath = (window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.page) || location.pathname;
  const prefsKey = 'narration-editor.v1:' + pagePath;
  const prefs = {durations:{story:Object.create(null),qa:Object.create(null)},texts:{story:Object.create(null),qa:Object.create(null)}};
  const managedTiming = window.NARRATION_EDITOR_MANAGED_TIMING === true;
  const timing = {mode:'auto',beatSec:12,totalSec:180};
  const clipCache = new Map();
  const trackEditors = [];
  const styleId = 'narration-editor-styles';

  function addStyles() {
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
#cfg-zone{position:fixed;top:0;right:0;z-index:60;width:44px;height:44px;display:flex;align-items:flex-start;justify-content:flex-end;padding:8px}
#cfg-btn{width:24px;height:24px;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s ease,transform .25s ease,color .2s ease,border-color .2s ease}
#cfg-zone:hover #cfg-btn,#cfg-btn:focus-visible,body.cfg-open #cfg-btn{opacity:1;transform:scale(1)}
#cfg-btn:hover{color:var(--fg);border-color:var(--c)}#cfg-btn svg{width:13px;height:13px;display:block;transition:transform .3s ease}#cfg-btn:hover svg{transform:rotate(45deg)}
#cfg-bg{position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.22);opacity:0;visibility:hidden;transition:opacity .22s,visibility .22s}
body.cfg-open #cfg-bg{opacity:1;visibility:visible}
#cfg-side{position:fixed;top:0;right:0;bottom:0;z-index:70;width:min(320px,90vw);background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);transition:transform .24s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;padding:18px;gap:14px;overflow:auto}
body.cfg-open #cfg-side{transform:translateX(0)}
.cfg-hd{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:10px}
.cfg-hd h3{margin:0;font:700 15px system-ui}.cfg-x{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1}
.cfg-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.cfg-modes button{border:1px solid var(--line);background:var(--bg);color:var(--mut);border-radius:10px;padding:7px 6px;font:600 12px system-ui;cursor:pointer;transition:.2s}
.cfg-modes button.on{background:var(--c);border-color:var(--c);color:#fff}
.cfg-field{display:grid;gap:6px;font:600 13px system-ui}.cfg-field.off{opacity:.45;pointer-events:none}
.cfg-row{display:flex;align-items:center;gap:10px}.cfg-row input[type=range]{flex:1;accent-color:var(--c)}
.cfg-num{width:70px;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 8px;font:600 13px system-ui;text-align:right}
.cfg-info{background:color-mix(in srgb,var(--bg) 70%,var(--card));border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:13px/1.45 system-ui;color:var(--mut);display:grid;gap:4px}
.cfg-info strong{color:var(--fg)}
.cfg-track-group{border:1px solid var(--line);border-radius:10px;overflow:hidden}
.cfg-track-group>summary{list-style:none;cursor:pointer;padding:9px 11px;font:700 13px system-ui;color:var(--fg);background:color-mix(in srgb,var(--bg) 55%,var(--card))}
.cfg-track-group{position:relative}
.cfg-track-group>summary{padding-right:42px}
.cfg-download{position:absolute;right:8px;top:8px;width:20px;height:20px;border:0;border-radius:6px;background:transparent;color:var(--mut);padding:2px;cursor:pointer;opacity:.58}
.cfg-download:hover,.cfg-download:focus-visible{opacity:1;color:var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);outline:none}
.cfg-download svg{width:16px;height:16px;display:block}
.cfg-track-group[open] .cfg-download{display:none}
.cfg-track-group>summary::-webkit-details-marker,.cfg-track>summary::-webkit-details-marker{display:none}
.cfg-track-group[open]>summary{border-bottom:1px solid var(--line)}
.cfg-track-list{display:grid}
.cfg-track{padding:8px 10px;border-bottom:1px solid var(--line)}
.cfg-track:last-child{border-bottom:0}
.cfg-track>summary{cursor:pointer;font:600 12px/1.4 system-ui;color:var(--fg)}
.cfg-track-body{display:grid;gap:7px;padding-top:8px}
.cfg-track-body label{font:600 11px/1.35 system-ui;color:var(--mut)}
.cfg-track-seconds{width:82px;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:7px;padding:5px 7px;font:600 12px system-ui}
.cfg-track-text{width:100%;min-height:76px;resize:vertical;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:7px;padding:7px;font:12px/1.45 system-ui}
.cfg-track-file{width:100%;font:11px system-ui;color:var(--mut)}
.cfg-track-file:disabled{opacity:.5}
.cfg-track-status{font:11px/1.35 system-ui;color:var(--mut);overflow-wrap:anywhere}
.cfg-track-status.err{color:#c62828}
.cfg-track-hint{margin:0;padding:7px 10px;font:11px/1.4 system-ui;color:var(--mut);border-bottom:1px solid var(--line)}
.cfg-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--line)}
.cfg-rst{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:10px;padding:7px 12px;font:600 12.5px system-ui;cursor:pointer}`;
    document.head.append(style);
  }

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(prefsKey) || 'null');
      if (!saved) return;
      for (const kind of ['story','qa']) {
        if (saved.durations && saved.durations[kind]) for (const [key,value] of Object.entries(saved.durations[kind])) if (Number.isFinite(+value) && +value >= 1 && +value <= 1800) prefs.durations[kind][key] = +value;
        if (saved.texts && saved.texts[kind]) for (const [key,value] of Object.entries(saved.texts[kind])) if (typeof value === 'string' && value.length <= 5000) prefs.texts[kind][key] = value;
      }
    } catch (error) {
      console.error('Could not load narration editor preferences:', error);
    }
  }

  function savePrefs() {
    const status = document.querySelector('#cfg-save-status');
    try {
      localStorage.setItem(prefsKey,JSON.stringify(prefs));
      if (status) status.textContent = 'Narration settings saved locally';
    } catch (error) {
      console.error('Could not save narration editor preferences:', error);
      if (status) status.textContent = 'Could not save narration settings locally';
    }
  }

  function slug(text) {
    return String(text).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  }

  function storyKey(index) {
    return `beats/${String(index+1).padStart(2,'0')}-${slug(M[index][0])}`;
  }

  function storyTextIndex(item) {
    return item.length > 7 ? 7 : 6;
  }

  function trackDuration(kind,key) {
    return prefs.durations[kind][key] || 0;
  }

  function sentenceParagraphs(text) {
    const value = String(text || '').trim();
    if (!value) return [];
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter(undefined,{granularity:'sentence'});
      return Array.from(segmenter.segment(value),item => item.segment.trim()).filter(Boolean);
    }
    return value.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)?.map(sentence => sentence.trim()).filter(Boolean) || [value];
  }

  function manuscriptMarkdown(title,items) {
    const sections = items.map(({heading,text}) => {
      const paragraphs = sentenceParagraphs(text);
      return `## ${heading}\n\n${paragraphs.join('\n\n')}`;
    });
    return `# ${title}\n\n${sections.join('\n\n')}\n`;
  }

  function downloadMarkdown(fileName,markdown) {
    const blob = new Blob([markdown],{type:'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),0);
  }

  function setSectionSummary(id,label,fileName,getItems) {
    const details = document.querySelector(`#${id}`);
    const summary = details && details.querySelector('summary');
    if (!details || !summary) return;
    summary.replaceChildren();
    const text = document.createElement('span');
    text.textContent = label;
    const download = document.createElement('button');
    download.type = 'button';
    download.className = 'cfg-download';
    download.title = `Download ${label.toLowerCase()} as Markdown`;
    download.setAttribute('aria-label',`Download ${label.toLowerCase()} as Markdown`);
    download.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/></svg>';
    download.addEventListener('click',event => {
      event.stopPropagation();
      downloadMarkdown(fileName,manuscriptMarkdown(document.title,getItems()));
    });
    summary.append(text);
    details.querySelector(':scope > .cfg-download')?.remove();
    details.append(download);
  }

  function createSidebar() {
    const zone = document.createElement('div');
    zone.id = 'cfg-zone';
    zone.innerHTML = '<button id="cfg-btn" aria-label="Narration timing settings" aria-expanded="false" aria-controls="cfg-side" title="Narration timing"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>';
    const backdrop = document.createElement('div');
    backdrop.id = 'cfg-bg';
    const side = document.createElement('aside');
    side.id = 'cfg-side';
    side.setAttribute('aria-label','Narration timing settings');
    side.innerHTML = `<div class="cfg-hd"><h3>Narration timing</h3><button id="cfg-x" class="cfg-x" aria-label="Close settings">×</button></div>
<p style="margin:0;font-size:13px;color:var(--mut)">Define how long the story narration runs during playback.</p>
<div class="cfg-modes" role="group" aria-label="Timing mode"><button data-tm="auto" class="on">Auto</button><button data-tm="beat">Per beat</button><button data-tm="total">Total story</button></div>
<label class="cfg-field" id="cfg-f-beat"><span>Seconds per beat</span><div class="cfg-row"><input id="cfg-beat-r" type="range" min="4" max="60" step="1"><input id="cfg-beat-n" class="cfg-num" type="number" min="4" max="120" step="1"></div></label>
<label class="cfg-field" id="cfg-f-total"><span>Total narration length (seconds)</span><div class="cfg-row"><input id="cfg-tot-r" type="range" min="45" max="600" step="5"><input id="cfg-tot-n" class="cfg-num" type="number" min="30" max="1800" step="5"></div></label>
<div class="cfg-info" id="cfg-info"></div>
<details class="cfg-track-group" id="cfg-story-tracks"><summary>Story narrations</summary><div class="cfg-track-list" id="cfg-story-list"><p class="cfg-track-hint">A custom duration overrides the global timing mode for that beat. Blank uses the global mode; audio plays at its natural speed.</p></div></details>
<details class="cfg-track-group" id="cfg-qa-tracks"><summary>Q&amp;A narrations</summary><div class="cfg-track-list" id="cfg-qa-list"><p class="cfg-track-hint">Custom seconds control answer text and lip-sync timing. Uploaded audio plays at its natural speed.</p></div></details>
<div class="cfg-foot"><button id="cfg-rst" class="cfg-rst">Reset all timing</button><span id="cfg-save-status" role="status" style="font-size:12px;color:var(--mut)">Narration settings saved locally</span></div>`;
    document.body.prepend(zone,backdrop,side);
  }

  function ensureSidebar() {
    addStyles();
    let side = document.querySelector('#cfg-side');
    if (!side) createSidebar();
    side = document.querySelector('#cfg-side');
    let foot = side.querySelector('.cfg-foot');
    if (!foot) {
      foot = document.createElement('div');
      foot.className = 'cfg-foot';
      const existingStatus = side.querySelector('#cfg-save-status');
      foot.innerHTML = `<button id="cfg-rst" class="cfg-rst">Reset all timing</button><span ${existingStatus?'':'id="cfg-save-status"'} role="status" style="font-size:12px;color:var(--mut)">Narration settings saved locally</span>`;
      side.append(foot);
    }
    if (!side.querySelector('#cfg-story-tracks')) {
      const group = document.createElement('details');
      group.id = 'cfg-story-tracks';
      group.className = 'cfg-track-group';
      group.innerHTML = '<summary>Story narrations</summary><div class="cfg-track-list" id="cfg-story-list"><p class="cfg-track-hint">A custom duration overrides the global timing mode for that beat. Blank uses the global mode; audio plays at its natural speed.</p></div>';
      side.insertBefore(group,foot);
    }
    if (QA.length && !side.querySelector('#cfg-qa-tracks')) {
      const group = document.createElement('details');
      group.id = 'cfg-qa-tracks';
      group.className = 'cfg-track-group';
      group.innerHTML = '<summary>Q&amp;A narrations</summary><div class="cfg-track-list" id="cfg-qa-list"><p class="cfg-track-hint">Custom seconds control answer text and lip-sync timing. Uploaded audio plays at its natural speed.</p></div>';
      side.insertBefore(group,foot);
    }
    if (!side.querySelector('#cfg-save-status')) {
      const status = side.querySelector('.cfg-foot span');
      if (status) status.id = 'cfg-save-status';
    }
  }

  function audioBase() {
    if (typeof AUDIO_BASE === 'string') return AUDIO_BASE;
    if (typeof BASE === 'string') return BASE + 'audio/';
    const pageId = location.pathname.match(/^\/play\/([^/]+)\//)?.[1];
    return pageId ? `/play/${pageId}/audio/` : '';
  }

  function loadClip(key) {
    if (clipCache.has(key)) return clipCache.get(key);
    const promise = new Promise(resolve => {
      let extensionIndex = 0, timeout;
      const tryNext = () => {
        if (extensionIndex >= 2) { clearTimeout(timeout); resolve(null); return; }
        const audio = new Audio();
        audio.preload = 'auto';
        const fail = () => tryNext();
        const ready = () => {
          clearTimeout(timeout);
          if (isFinite(audio.duration) && audio.duration > 0) resolve(audio);
          else fail();
        };
        audio.addEventListener('loadedmetadata',ready,{once:true});
        audio.addEventListener('error',fail,{once:true});
        audio.src = audioBase() + key + '.' + ['mp3','wav'][extensionIndex++];
        audio.load();
      };
      timeout = setTimeout(() => resolve(null),5000);
      tryNext();
    });
    clipCache.set(key,promise);
    return promise;
  }

  function addTrackEditor(kind,key,label,text,list) {
    const row = document.createElement('details');
    row.className = 'cfg-track';
    const summary = document.createElement('summary');
    summary.textContent = label;
    row.append(summary);
    const body = document.createElement('div');
    body.className = 'cfg-track-body';

    const durationLabel = document.createElement('label');
    durationLabel.textContent = 'Narration duration (seconds)';
    const duration = document.createElement('input');
    duration.className = 'cfg-track-seconds';
    duration.type = 'number';
    duration.min = '1';
    duration.max = '1800';
    duration.step = '.5';
    duration.placeholder = 'Auto';
    duration.value = trackDuration(kind,key) || '';
    const durationStatus = document.createElement('div');
    durationStatus.className = 'cfg-track-status cfg-track-duration-status';
    durationStatus.textContent = duration.value ? `Custom timing: ${duration.value} seconds` : 'Uses automatic timing';
    duration.addEventListener('change',() => {
      const raw = duration.value.trim(), seconds = raw ? Number(raw) : 0;
      if (raw && (!Number.isFinite(seconds) || seconds < 1 || seconds > 1800)) {
        duration.value = trackDuration(kind,key) || '';
        durationStatus.textContent = 'Enter a duration from 1 to 1800 seconds.';
        durationStatus.classList.add('err');
        return;
      }
      durationStatus.classList.remove('err');
      if (seconds) prefs.durations[kind][key] = seconds;
      else delete prefs.durations[kind][key];
      savePrefs();
      durationStatus.textContent = seconds ? `Custom timing: ${seconds} seconds` : 'Uses automatic timing';
      if (kind === 'story') window.NARRATION_EDITOR_REFRESH?.();
      else window.NARRATION_EDITOR_REPLAY?.(key);
    });
    durationLabel.append(duration);
    body.append(durationLabel,durationStatus);

    const textLabel = document.createElement('label');
    textLabel.textContent = 'Narration text (replace audio below if it no longer matches)';
    const textarea = document.createElement('textarea');
    textarea.className = 'cfg-track-text';
    textarea.rows = 4;
    textarea.maxLength = 5000;
    textarea.value = text;
    textarea.setAttribute('aria-label',`Narration text: ${label}`);
    textarea.addEventListener('change',() => {
      if (kind === 'story') {
        const index = M.findIndex((_,i) => storyKey(i) === key);
        if (index >= 0) {
          M[index][storyTextIndex(M[index])] = textarea.value;
          if (Array.isArray(window.NARRATION_EDITOR_STORY_TEXTS)) window.NARRATION_EDITOR_STORY_TEXTS[index] = textarea.value;
          prefs.texts.story[key] = textarea.value;
          if (window.NARRATION_EDITOR_CURRENT_INDEX?.() === index) window.NARRATION_EDITOR_REFRESH?.();
        }
      } else {
        const item = QA.find(q => 'qa/'+q.id === key);
        if (item) {
          item.a = textarea.value;
          prefs.texts.qa[key] = textarea.value;
          window.NARRATION_EDITOR_REPLAY?.(key);
        }
      }
      savePrefs();
    });
    textLabel.append(textarea);
    body.append(textLabel);

    const fileLabel = document.createElement('label');
    fileLabel.textContent = 'Import or replace audio (MP3 or WAV)';
    const file = document.createElement('input');
    file.className = 'cfg-track-file';
    file.type = 'file';
    file.accept = '.mp3,.wav,audio/mpeg,audio/wav';
    const pageId = location.pathname.match(/^\/play\/([^/]+)\//)?.[1];
    const canUpload = Boolean(pageId && window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.audio);
    file.disabled = !canUpload;
    const fileStatus = document.createElement('div');
    fileStatus.className = 'cfg-track-status';
    fileStatus.textContent = canUpload ? 'Checking for an audio file…' : 'Open this page in the dashboard with an audio folder selected to upload clips.';
    file.addEventListener('change',async() => {
      const selected = file.files && file.files[0];
      if (!selected) return;
      const extension = selected.name.toLowerCase().split('.').pop();
      if (!['mp3','wav'].includes(extension)) {
        fileStatus.textContent = 'Choose an MP3 or WAV file.';
        fileStatus.classList.add('err');
        file.value = '';
        return;
      }
      fileStatus.classList.remove('err');
      fileStatus.textContent = `Uploading ${selected.name}…`;
      try {
        const group = kind === 'story' ? 'beats' : 'qa';
        const trackName = key.slice(key.indexOf('/')+1);
        const response = await fetch(`/api/audio/${encodeURIComponent(pageId)}/${group}/${encodeURIComponent(trackName+'.'+extension)}`,{
          method:'POST',
          headers:{'Content-Type':selected.type || (extension==='mp3'?'audio/mpeg':'audio/wav')},
          body:selected
        });
        let result;
        try { result = await response.json(); } catch { throw new Error('The server returned an invalid upload response.'); }
        if (!response.ok) throw new Error(result.error || `Upload failed (${response.status}).`);
        clipCache.delete(key);
        window.NARRATION_EDITOR_AUDIO_RELOAD?.(key);
        fileStatus.textContent = `Saved ${selected.name} (${(selected.size/1024).toFixed(0)} KB).`;
        window.NARRATION_EDITOR_REPLAY?.(key);
      } catch (error) {
        fileStatus.textContent = `Upload failed: ${error.message}`;
        fileStatus.classList.add('err');
        console.error('Narration audio upload failed:',error);
      }
      file.value = '';
    });
    fileLabel.append(file);
    body.append(fileLabel,fileStatus);
    row.append(body);
    list.append(row);
    row.addEventListener('toggle',() => {
      if (!row.open) return;
      loadClip(key).then(audio => {
        if (audio) fileStatus.textContent = `Current file: ${audio.src.toLowerCase().endsWith('.wav')?'WAV':'MP3'} · ${audio.duration.toFixed(1)} seconds`;
        else fileStatus.textContent = canUpload ? 'No audio file uploaded yet.' : 'Open this page in the dashboard with an audio folder selected to upload clips.';
      });
    });
    trackEditors.push({duration,status:durationStatus});
  }

  function buildEditors() {
    const storyList = document.querySelector('#cfg-story-list');
    const qaList = document.querySelector('#cfg-qa-list');
    M.forEach((item,index) => {
      const key = storyKey(index);
      if (prefs.texts.story[key] !== undefined) {
        item[storyTextIndex(item)] = prefs.texts.story[key];
        if (Array.isArray(window.NARRATION_EDITOR_STORY_TEXTS)) window.NARRATION_EDITOR_STORY_TEXTS[index] = prefs.texts.story[key];
      }
      const text = Array.isArray(window.NARRATION_EDITOR_STORY_TEXTS) ? window.NARRATION_EDITOR_STORY_TEXTS[index] : item[storyTextIndex(item)];
      addTrackEditor('story',key,`${String(index+1).padStart(2,'0')} · ${item[0]}`,text,storyList);
    });
    QA.forEach(item => {
      const key = 'qa/'+item.id;
      if (prefs.texts.qa[key] !== undefined) item.a = prefs.texts.qa[key];
      addTrackEditor('qa',key,item.q,item.a,qaList);
    });
    document.querySelector('#cfg-story-tracks summary').textContent = `Story narrations (${M.length})`;
    if (QA.length) document.querySelector('#cfg-qa-tracks summary').textContent = `Q&A narrations (${QA.length})`;
  }

  function addDownloadButtons() {
    setSectionSummary(
      'cfg-story-tracks',
      `Story narrations (${M.length})`,
      'story-narrations.md',
      () => M.map((item,index) => ({
        heading:`${String(index+1).padStart(2,'0')} · ${item[0]}`,
        text:prefs.texts.story[storyKey(index)] ?? item[storyTextIndex(item)]
      }))
    );
    if (QA.length) {
      setSectionSummary(
        'cfg-qa-tracks',
        `Q&A narrations (${QA.length})`,
        'qa-narrations.md',
        () => QA.map(item => ({
          heading:item.q,
          text:prefs.texts.qa['qa/'+item.id] ?? item.a
        }))
      );
    }
  }

  function addFullEditorDownloadButtons() {
    if (!hasFullEditor) return;
    const story = document.querySelector('#cfg-story-tracks');
    const qa = document.querySelector('#cfg-qa-tracks');
    if (!story || !qa) return;
    const storySummary = story.querySelector('summary');
    const qaSummary = qa.querySelector('summary');
    const storyLabel = storySummary.textContent.trim();
    const qaLabel = qaSummary.textContent.trim();
    const existingStoryDownload = story.querySelector(':scope > .cfg-download');
    const existingQaDownload = qa.querySelector(':scope > .cfg-download');
    if (existingStoryDownload) existingStoryDownload.remove();
    if (existingQaDownload) existingQaDownload.remove();
    storySummary.replaceChildren(storyLabel);
    qaSummary.replaceChildren(qaLabel);
    setSectionSummary('cfg-story-tracks',storyLabel,'story-narrations.md',() => M.map((item,index) => ({
      heading:`${String(index+1).padStart(2,'0')} · ${item[0]}`,
      text:prefs.texts.story[storyKey(index)] ?? item[storyTextIndex(item)]
    })));
    setSectionSummary('cfg-qa-tracks',qaLabel,'qa-narrations.md',() => QA.map(item => ({
      heading:item.q,
      text:prefs.texts.qa['qa/'+item.id] ?? item.a
    })));
  }

  function paintManagedTiming() {
    const mode = timing.mode;
    document.querySelectorAll('.cfg-modes button').forEach(button => button.classList.toggle('on',button.dataset.tm === mode));
    document.querySelector('#cfg-f-beat').classList.toggle('off',mode !== 'beat');
    document.querySelector('#cfg-f-total').classList.toggle('off',mode !== 'total');
    document.querySelector('#cfg-beat-r').value = Math.min(60,Math.max(4,timing.beatSec));
    document.querySelector('#cfg-beat-n').value = timing.beatSec;
    document.querySelector('#cfg-tot-r').value = Math.min(600,Math.max(45,timing.totalSec));
    document.querySelector('#cfg-tot-n').value = timing.totalSec;
    const current = window.NARRATION_EDITOR_CURRENT_INDEX?.() || 0;
    const currentMs = window.NARRATION_TRACK_DURATION_MS?.(current) || 13000;
    const totalMs = M.reduce((sum,_,index) => sum + (window.NARRATION_TRACK_DURATION_MS?.(index) || 13000),0);
    document.querySelector('#cfg-info').innerHTML = `<div>Mode: <strong>${mode==='auto'?'Auto (text & voice)':mode==='beat'?'Fixed per beat':'Target total length'}</strong></div><div>Current beat: <strong>${(currentMs/1000).toFixed(1)}s</strong></div><div>Total story (${M.length} beats): <strong>${Math.round(totalMs/1000)}s</strong></div>`;
  }

  function wireManagedTiming() {
    if (!managedTiming) return;
    try {
      const saved = JSON.parse(localStorage.getItem('narration-editor.timing.v1:'+pagePath) || 'null');
      if (saved && ['auto','beat','total'].includes(saved.mode)) {
        timing.mode = saved.mode;
        if (+saved.beatSec >= 4) timing.beatSec = +saved.beatSec;
        if (+saved.totalSec >= 30) timing.totalSec = +saved.totalSec;
      }
    } catch {}
    const apply = () => {
      try { localStorage.setItem('narration-editor.timing.v1:'+pagePath,JSON.stringify(timing)); } catch {}
      paintManagedTiming();
      window.NARRATION_EDITOR_REFRESH_TIMING?.();
    };
    document.querySelectorAll('.cfg-modes button').forEach(button => button.onclick = () => { timing.mode = button.dataset.tm; apply(); });
    document.querySelector('#cfg-beat-r').oninput = () => { timing.beatSec = +document.querySelector('#cfg-beat-r').value; apply(); };
    document.querySelector('#cfg-beat-n').onchange = () => { timing.beatSec = Math.max(4,Math.min(120,+document.querySelector('#cfg-beat-n').value || 12)); apply(); };
    document.querySelector('#cfg-tot-r').oninput = () => { timing.totalSec = +document.querySelector('#cfg-tot-r').value; apply(); };
    document.querySelector('#cfg-tot-n').onchange = () => { timing.totalSec = Math.max(30,Math.min(1800,+document.querySelector('#cfg-tot-n').value || 180)); apply(); };
    paintManagedTiming();
  }

  loadPrefs();
  ensureSidebar();
  if (!hasFullEditor) buildEditors();
  if (hasFullEditor) addFullEditorDownloadButtons();
  else addDownloadButtons();
  wireManagedTiming();

  window.NARRATION_TRACK_DURATION_SECONDS = key => trackDuration(key.startsWith('beats/')?'story':'qa',key);
  window.NARRATION_TRACK_DURATION_MS = index => {
    const custom = trackDuration('story',storyKey(index))*1000;
    if (custom) return custom;
    if (!managedTiming) return 0;
    if (timing.mode === 'beat') return Math.max(2000,timing.beatSec*1000);
    if (timing.mode === 'total') return Math.max(2000,Math.round(timing.totalSec*1000/M.length));
    return 13000;
  };
  if (!window.AWARENESS_TRACK_DURATION_MS) window.AWARENESS_TRACK_DURATION_MS = window.NARRATION_TRACK_DURATION_MS;

  const reset = document.querySelector('#cfg-rst');
  if (reset) {
    const originalReset = reset.onclick;
    reset.onclick = () => {
      originalReset?.();
      window.NARRATION_EDITOR_RESET?.();
      prefs.durations.story = Object.create(null);
      prefs.durations.qa = Object.create(null);
      trackEditors.forEach(editor => {
        editor.duration.value = '';
        editor.status.classList.remove('err');
        editor.status.textContent = 'Uses automatic timing';
      });
      savePrefs();
      if (managedTiming) {
        timing.mode = 'auto';
        timing.beatSec = 12;
        timing.totalSec = 180;
        paintManagedTiming();
      }
      window.NARRATION_EDITOR_REFRESH_TIMING?.();
    };
  }

  const cfgBtn = document.querySelector('#cfg-btn');
  const cfgBg = document.querySelector('#cfg-bg');
  const cfgX = document.querySelector('#cfg-x');
  if (managedTiming) {
    const setOpen = open => {
      document.body.classList.toggle('cfg-open',open);
      cfgBtn.setAttribute('aria-expanded',String(open));
      if (open) paintManagedTiming();
    };
    cfgBtn.onclick = () => setOpen(!document.body.classList.contains('cfg-open'));
    cfgBg.onclick = () => setOpen(false);
    cfgX.onclick = () => setOpen(false);
  }
})();
