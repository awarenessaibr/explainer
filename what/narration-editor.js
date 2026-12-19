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
.cfg-track-group>summary{position:relative;list-style:none;cursor:pointer;padding:9px 42px 9px 11px;font:700 13px system-ui;color:var(--fg);background:color-mix(in srgb,var(--bg) 55%,var(--card))}
.cfg-track-group>summary::-webkit-details-marker,.cfg-track>summary::-webkit-details-marker{display:none}
.cfg-track-group[open]>summary{border-bottom:1px solid var(--line)}
.cfg-download{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:20px;height:20px;border:0;border-radius:6px;background:transparent;color:var(--mut);padding:2px;cursor:pointer;opacity:.58}
.cfg-download:hover,.cfg-download:focus-visible{opacity:1;color:var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);outline:none}
.cfg-download svg{width:16px;height:16px;display:block}
.cfg-track-group[open] .cfg-download{display:none}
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
.cfg-rst{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:10px;padding:7px 12px;font:600 12.5px system-ui;cursor:pointer}
#qm{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:8px}
#qm button.note-trigger{border:0;background:none;color:var(--c,var(--fg));font:700 12px system-ui;cursor:pointer;padding:2px 0;text-decoration:underline;text-underline-offset:2px}
#qm button.note-trigger:hover{opacity:.8}
#note-panel{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);display:grid;gap:8px}
#note-panel[hidden]{display:none}
.note-scopes{display:flex;flex-wrap:wrap;gap:6px}
.note-scopes button{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:99px;padding:4px 10px;font:600 11.5px system-ui;cursor:pointer}
.note-scopes button.on{background:var(--c,var(--fg));border-color:var(--c,var(--fg));color:#fff}
.note-beat-sel{width:100%;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 8px;font:12px system-ui}
.note-qa-ref{font:600 11.5px/1.35 system-ui;color:var(--mut);background:color-mix(in srgb,var(--bg) 70%,var(--card));border:1px solid var(--line);border-radius:8px;padding:6px 8px}
#note-text{width:100%;min-height:64px;resize:vertical;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:7px 9px;font:12.5px/1.4 system-ui}
.note-actions{display:flex;align-items:center;gap:8px}
.note-save-btn{border:0;background:var(--c,var(--fg));color:#fff;border-radius:8px;padding:6px 12px;font:700 12px system-ui;cursor:pointer}
.note-cancel-btn{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 10px;font:600 12px system-ui;cursor:pointer}
.note-status{font:11.5px/1.3 system-ui;color:var(--mut);margin-left:auto}
.note-status.err{color:#c62828}
.cfg-notes-list{display:grid;gap:8px;padding:8px 10px;max-height:min(52vh,460px);overflow-y:auto;overscroll-behavior:contain}
.cfg-notes-empty{margin:0;font:12px/1.4 system-ui;color:var(--mut)}
.cfg-note-card{border:1px solid var(--line);border-radius:8px;background:var(--bg);padding:8px 9px;display:grid;gap:5px}
.cfg-note-hd{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cfg-note-badge{font:700 10px system-ui;letter-spacing:.05em;text-transform:uppercase;padding:2px 7px;border-radius:99px;background:var(--c,var(--fg));color:#fff}
.cfg-note-badge.global{background:#475569}
.cfg-note-badge.qa{background:#7c3aed}
.cfg-note-target{font:600 11.5px/1.3 system-ui;color:var(--fg);flex:1;min-width:0;overflow-wrap:anywhere}
.cfg-note-target.jump{cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.cfg-note-del{border:0;background:transparent;color:var(--mut);font:700 14px/1 system-ui;cursor:pointer;padding:2px 4px;border-radius:4px}
.cfg-note-del:hover{color:#c62828;background:rgba(198,40,40,.1)}
.cfg-note-body{font:12.5px/1.45 system-ui;color:var(--fg);white-space:pre-wrap;overflow-wrap:anywhere}
.cfg-note-time{font:10.5px system-ui;color:var(--mut)}
#cfg-zone{flex-direction:column;align-items:flex-end;gap:8px;height:auto!important;width:auto!important;pointer-events:none}
#cfg-zone button{pointer-events:auto}
#tr-btn{width:44px;height:44px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s ease,transform .25s ease,color .2s ease,border-color .2s ease,background .2s ease;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#cfg-zone:hover #tr-btn,#tr-btn:focus-visible,body.tr-open #tr-btn{opacity:1;transform:scale(1)}
#tr-btn:hover{color:var(--c,var(--fg));border-color:var(--c,var(--fg))}
#tr-btn svg{width:19px;height:19px;display:block}
body.tr-open #tr-btn{background:#000;color:#fff;border-color:#000}
#tr-side{position:fixed;top:0;right:0;bottom:0;z-index:68;width:var(--tr-w,min(540px,55vw));min-width:300px;max-width:88vw;background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);transition:transform .24s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column}
body.tr-open #tr-side{transform:translateX(0)}
body.tr-resizing #tr-side{transition:none}
body.tr-resizing #tr-frame{pointer-events:none}
#tr-resize{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:5;background:transparent}
#tr-resize:hover,body.tr-resizing #tr-resize{background:color-mix(in srgb,var(--c,#1565c0) 35%,transparent)}
.tr-hd{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--card);flex:none}
.tr-hd h3{margin:0;font:700 14px system-ui;white-space:nowrap}
.tr-range{font:600 11px ui-monospace,Menlo,monospace;color:var(--mut);background:color-mix(in srgb,var(--bg) 70%,var(--card));border:1px solid var(--line);border-radius:99px;padding:2px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}
.tr-hd-btn{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:4px 8px;font:600 11.5px system-ui;cursor:pointer;white-space:nowrap;margin-left:auto}
.tr-hd-btn:hover{border-color:var(--c,var(--fg))}
#tr-x{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1;flex:none}
#tr-frame{flex:1;width:100%;border:0;background:var(--bg)}
#tr-bub-refs{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#tr-bub-refs[hidden]{display:none}
#tr-bub-refs .tr-lbl{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin-right:2px}
#tr-bub-refs button{border:1px solid var(--c,var(--fg));background:transparent;color:var(--fg);border-radius:99px;padding:2px 8px;font:600 11px ui-monospace,Menlo,monospace;cursor:pointer}
#tr-bub-refs button:hover{background:var(--c,var(--fg));color:#fff}`;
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

  function safeFileStem(text) {
    return String(text).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'narrations';
  }

  function setSectionDownload(id,label,fileName,getItems) {
    const summary = document.querySelector(`#${id} summary`);
    if (!summary || summary.querySelector('.cfg-download')) return;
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
    summary.append(text,download);
  }

  function addDownloadCapabilities() {
    const storySummary = document.querySelector('#cfg-story-tracks summary');
    const qaSummary = document.querySelector('#cfg-qa-tracks summary');
    if (!storySummary) return;
    const stem = safeFileStem(document.title);
    const storyLabel = storySummary.textContent.trim() || `Story narrations (${M.length})`;
    const qaLabel = qaSummary?.textContent.trim() || `Q&A narrations (${QA.length})`;
    setSectionDownload(
      'cfg-story-tracks',
      storyLabel,
      `${stem}-story-narrations.md`,
      () => M.map((item,index) => ({heading:`${String(index+1).padStart(2,'0')} · ${item[0]}`,text:item[storyTextIndex(item)]}))
    );
    if (qaSummary && QA.length) setSectionDownload(
      'cfg-qa-tracks',
      qaLabel,
      `${stem}-qa-narrations.md`,
      () => QA.map(item => ({heading:item.q,text:item.a}))
    );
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
  addDownloadCapabilities();
  wireManagedTiming();
  initNotesFeature();
  initPoseSpriteMode();
  initTranscriptPanel();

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

  function initNotesFeature() {
    const hasServer = Boolean(window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.page);
    const localNotesKey = 'explainer-notes.v1:' + pagePath;
    let savedNotes = [];
    let activeQa = null;
    let noteScope = 'beat';

    function currentBeatIndex() {
      if (typeof window.NARRATION_EDITOR_CURRENT_INDEX === 'function') {
        const idx = window.NARRATION_EDITOR_CURRENT_INDEX();
        if (Number.isInteger(idx) && idx >= 0 && idx < M.length) return idx;
      }
      const railButtons = Array.from(document.querySelectorAll('#rail button'));
      const activeIdx = railButtons.findIndex(btn => btn.classList.contains('on'));
      if (activeIdx >= 0 && activeIdx < M.length) return activeIdx;
      const ct = document.querySelector('#ct')?.textContent || '';
      const parsed = parseInt(ct, 10);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= M.length) return parsed - 1;
      return 0;
    }

    function beatLabel(index) {
      const item = M[index];
      return `${String(index + 1).padStart(2, '0')} · ${item ? item[0] : 'Beat ' + (index + 1)}`;
    }

    function loadLocalNotes() {
      try {
        const raw = JSON.parse(localStorage.getItem(localNotesKey) || '[]');
        return Array.isArray(raw) ? raw : [];
      } catch {
        return [];
      }
    }

    function saveLocalNotes(list) {
      try {
        localStorage.setItem(localNotesKey, JSON.stringify(list));
      } catch {}
    }

    async function fetchNotes() {
      if (!hasServer) {
        savedNotes = loadLocalNotes();
        renderSidebarNotes();
        return;
      }
      try {
        const res = await fetch(`/api/notes?page=${encodeURIComponent(pagePath)}`);
        if (!res.ok) throw new Error('Failed to load notes');
        const data = await res.json();
        savedNotes = Array.isArray(data.notes) ? data.notes : [];
      } catch (err) {
        console.error('Could not load saved notes:', err);
        savedNotes = loadLocalNotes();
      }
      renderSidebarNotes();
    }

    async function createNote(payload) {
      if (!hasServer) {
        const note = {
          id: Math.random().toString(36).slice(2, 10),
          page: pagePath,
          scope: payload.scope,
          beatIndex: payload.scope === 'beat' ? payload.beatIndex : null,
          beatLabel: payload.scope === 'beat' ? payload.beatLabel : null,
          qaId: payload.scope === 'qa' ? payload.qaId : null,
          qaQuestion: payload.scope === 'qa' ? payload.qaQuestion : null,
          qaAnswer: payload.scope === 'qa' ? payload.qaAnswer : null,
          text: payload.text,
          createdAt: new Date().toISOString()
        };
        savedNotes = [note, ...savedNotes];
        saveLocalNotes(savedNotes);
        renderSidebarNotes();
        return note;
      }
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({page: pagePath, ...payload})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Save failed (${res.status})`);
      savedNotes = Array.isArray(data.notes) ? data.notes : [data.note, ...savedNotes];
      renderSidebarNotes();
      return data.note;
    }

    async function removeNote(id) {
      if (!hasServer) {
        savedNotes = savedNotes.filter(n => n.id !== id);
        saveLocalNotes(savedNotes);
        renderSidebarNotes();
        return;
      }
      const res = await fetch('/api/notes/delete', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({page: pagePath, id})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Delete failed (${res.status})`);
      savedNotes = Array.isArray(data.notes) ? data.notes : savedNotes.filter(n => n.id !== id);
      renderSidebarNotes();
    }

    function ensureNotesSidebarSection() {
      const side = document.querySelector('#cfg-side');
      if (!side) return null;
      let section = document.querySelector('#cfg-notes-tracks');
      if (!section) {
        section = document.createElement('details');
        section.className = 'cfg-track-group';
        section.id = 'cfg-notes-tracks';
        section.innerHTML = '<summary>Saved notes (0)</summary><div class="cfg-notes-list" id="cfg-notes-list"></div>';
        const foot = side.querySelector('.cfg-foot');
        if (foot) side.insertBefore(section, foot);
        else side.appendChild(section);
      }
      return section;
    }

    function formatNoteTime(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'});
    }

    function renderSidebarNotes() {
      const section = ensureNotesSidebarSection();
      if (!section) return;
      const summary = section.querySelector('summary');
      const list = section.querySelector('#cfg-notes-list');
      if (summary) summary.textContent = `Saved notes (${savedNotes.length})`;
      if (!list) return;
      list.replaceChildren();
      if (!savedNotes.length) {
        const empty = document.createElement('p');
        empty.className = 'cfg-notes-empty';
        empty.textContent = 'No saved notes yet. Click Beards and choose “Want to save a note?” to add one.';
        list.appendChild(empty);
        return;
      }
      savedNotes.forEach(note => {
        const card = document.createElement('div');
        card.className = 'cfg-note-card';
        const hd = document.createElement('div');
        hd.className = 'cfg-note-hd';

        const badge = document.createElement('span');
        badge.className = 'cfg-note-badge ' + (note.scope || 'global');
        badge.textContent = note.scope === 'beat' ? 'Beat' : note.scope === 'qa' ? 'Q&A' : 'Global';

        const target = document.createElement('span');
        target.className = 'cfg-note-target';
        if (note.scope === 'beat') {
          target.textContent = note.beatLabel || beatLabel(note.beatIndex || 0);
          const railButtons = document.querySelectorAll('#rail button');
          if (Number.isInteger(note.beatIndex) && railButtons[note.beatIndex]) {
            target.classList.add('jump');
            target.title = 'Jump to this beat';
            target.onclick = () => railButtons[note.beatIndex].click();
          }
        } else if (note.scope === 'qa') {
          target.textContent = note.qaQuestion || note.qaId || 'Q&A note';
        } else {
          target.textContent = 'General information';
        }

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'cfg-note-del';
        del.title = 'Delete note';
        del.setAttribute('aria-label', 'Delete note');
        del.textContent = '×';
        del.onclick = () => { removeNote(note.id).catch(err => console.error('Delete note failed:', err)); };

        hd.append(badge, target, del);
        const body = document.createElement('div');
        body.className = 'cfg-note-body';
        body.textContent = note.text;

        card.append(hd, body);
        const timeStr = formatNoteTime(note.createdAt);
        if (timeStr) {
          const time = document.createElement('div');
          time.className = 'cfg-note-time';
          time.textContent = timeStr;
          card.appendChild(time);
        }
        list.appendChild(card);
      });
    }

    function setupBubbleNotesUI() {
      const bq = document.querySelector('#bq');
      const qm = document.querySelector('#qm');
      if (!bq || !qm || document.querySelector('#note-panel')) return;

      const noteBtn = document.createElement('button');
      noteBtn.type = 'button';
      noteBtn.id = 'note-toggle-btn';
      noteBtn.className = 'note-trigger';
      noteBtn.textContent = 'Want to save a note?';

      const qaNoteBtn = document.createElement('button');
      qaNoteBtn.type = 'button';
      qaNoteBtn.id = 'note-qa-btn';
      qaNoteBtn.className = 'note-trigger';
      qaNoteBtn.textContent = 'Save note for this Q&A';
      qaNoteBtn.hidden = true;

      const closeBtn = qm.querySelector('#qx');
      if (closeBtn) qm.insertBefore(noteBtn, closeBtn);
      else qm.appendChild(noteBtn);
      if (closeBtn) qm.insertBefore(qaNoteBtn, closeBtn);
      else qm.appendChild(qaNoteBtn);

      const panel = document.createElement('div');
      panel.id = 'note-panel';
      panel.hidden = true;
      panel.innerHTML = `
        <div class="note-scopes" role="group" aria-label="Note target">
          <button type="button" data-scope="beat" class="on">Current / choose beat</button>
          <button type="button" data-scope="global">Global</button>
          <button type="button" data-scope="qa" hidden>This Q&amp;A</button>
        </div>
        <select id="note-beat-sel" class="note-beat-sel" aria-label="Choose beat"></select>
        <div id="note-qa-ref" class="note-qa-ref" hidden></div>
        <textarea id="note-text" rows="3" maxlength="5000" placeholder="Write your note…" aria-label="Note text"></textarea>
        <div class="note-actions">
          <button type="button" id="note-save" class="note-save-btn">Save note</button>
          <button type="button" id="note-cancel" class="note-cancel-btn">Cancel</button>
          <span id="note-status" class="note-status" role="status"></span>
        </div>`;
      bq.insertBefore(panel, qm);

      const beatSelect = panel.querySelector('#note-beat-sel');
      M.forEach((_, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = beatLabel(idx);
        beatSelect.appendChild(opt);
      });

      const scopeBtns = Array.from(panel.querySelectorAll('.note-scopes button'));
      const qaScopeBtn = panel.querySelector('.note-scopes button[data-scope="qa"]');
      const qaRef = panel.querySelector('#note-qa-ref');
      const textarea = panel.querySelector('#note-text');
      const saveBtn = panel.querySelector('#note-save');
      const cancelBtn = panel.querySelector('#note-cancel');
      const statusEl = panel.querySelector('#note-status');

      function setScope(nextScope) {
        if (nextScope === 'qa' && !activeQa) nextScope = 'beat';
        noteScope = nextScope;
        scopeBtns.forEach(btn => btn.classList.toggle('on', btn.dataset.scope === noteScope));
        beatSelect.hidden = noteScope !== 'beat';
        qaRef.hidden = noteScope !== 'qa';
        if (noteScope === 'qa' && activeQa) qaRef.textContent = `Q&A: ${activeQa.q}`;
      }

      function openNotePanel(preferredScope) {
        const curIdx = currentBeatIndex();
        beatSelect.value = String(curIdx);
        qaScopeBtn.hidden = !activeQa;
        panel.hidden = false;
        statusEl.textContent = '';
        statusEl.classList.remove('err');
        setScope(preferredScope || (activeQa ? 'qa' : 'beat'));
        textarea.focus({preventScroll: true});
      }

      function closeNotePanel() {
        panel.hidden = true;
        statusEl.textContent = '';
        statusEl.classList.remove('err');
      }

      function syncActiveQaFromBubble() {
        const ty = document.querySelector('#ty')?.textContent || '';
        const gh = document.querySelector('#gh')?.textContent || '';
        const full = (ty + gh).trim();
        if (!full) return;
        const matched = QA.find(item => item.a && item.a.trim() === full);
        if (matched) {
          activeQa = matched;
          qaNoteBtn.hidden = false;
          qaScopeBtn.hidden = false;
          if (!panel.hidden && noteScope === 'qa') qaRef.textContent = `Q&A: ${activeQa.q}`;
        } else if (full.includes('Do you have a question?') || full.includes('Try one of these')) {
          activeQa = null;
          qaNoteBtn.hidden = true;
          qaScopeBtn.hidden = true;
          if (!panel.hidden && noteScope === 'qa') setScope('beat');
        }
      }

      const bt = document.querySelector('#bt');
      if (bt) {
        const obs = new MutationObserver(syncActiveQaFromBubble);
        obs.observe(bt, {childList: true, characterData: true, subtree: true});
      }
      document.querySelector('#qc')?.addEventListener('click', e => {
        const btn = e.target instanceof Element ? e.target.closest('button') : null;
        if (!btn || btn.classList.contains('more')) return;
        const matched = QA.find(item => item.q === btn.textContent);
        if (matched) {
          activeQa = matched;
          qaNoteBtn.hidden = false;
          qaScopeBtn.hidden = false;
        }
      });

      scopeBtns.forEach(btn => {
        btn.onclick = () => setScope(btn.dataset.scope);
      });

      noteBtn.onclick = () => {
        if (panel.hidden) openNotePanel('beat');
        else closeNotePanel();
      };
      qaNoteBtn.onclick = () => openNotePanel('qa');
      cancelBtn.onclick = closeNotePanel;

      textarea.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') closeNotePanel();
      });
      beatSelect.addEventListener('keydown', e => e.stopPropagation());

      saveBtn.onclick = async () => {
        const text = textarea.value.trim();
        if (!text) {
          statusEl.textContent = 'Write a note first.';
          statusEl.classList.add('err');
          textarea.focus();
          return;
        }
        statusEl.classList.remove('err');
        statusEl.textContent = 'Saving…';
        saveBtn.disabled = true;
        try {
          const idx = parseInt(beatSelect.value, 10) || 0;
          await createNote({
            scope: noteScope,
            beatIndex: noteScope === 'beat' ? idx : null,
            beatLabel: noteScope === 'beat' ? beatLabel(idx) : null,
            qaId: noteScope === 'qa' && activeQa ? activeQa.id : null,
            qaQuestion: noteScope === 'qa' && activeQa ? activeQa.q : null,
            qaAnswer: noteScope === 'qa' && activeQa ? activeQa.a : null,
            text
          });
          textarea.value = '';
          statusEl.textContent = 'Note saved.';
        } catch (err) {
          statusEl.textContent = err.message || 'Could not save note.';
          statusEl.classList.add('err');
        } finally {
          saveBtn.disabled = false;
        }
      };
    }

    ensureNotesSidebarSection();
    setupBubbleNotesUI();
    fetchNotes();
  }

  function initPoseSpriteMode() {
    const cfg = window.EXPLAINER_CONFIG;
    if (!cfg || cfg.mode !== 'poses' || !cfg.states) return;
    const states = cfg.states;
    const poseBase = 'poses/';
    const allFiles = new Set([
      ...(states.idle || []),
      ...(states.idleAlt || []),
      ...(states.talk || []),
      ...((states.poses || []).map(p => p.file)),
      ...Object.values(states.expressions || {}).flat()
    ].filter(Boolean));
    if (!allFiles.size) return;

    allFiles.forEach(file => {
      const img = new Image();
      img.src = poseBase + file;
    });

    const talkFrames = Array.isArray(states.talk) && states.talk.length ? states.talk : (states.idle || []);
    const idleFrames = Array.isArray(states.idle) && states.idle.length ? states.idle : talkFrames;
    const idleAltFrames = Array.isArray(states.idleAlt) ? states.idleAlt : [];
    const talkMs = Math.max(100, Number(states.talkMs) || 220);

    let lastFile = '';
    let talkIdx = 0;
    let lastTalkSwitch = 0;
    let lastBeatIdx = -1;
    let beatPoseFile = idleFrames[0] || '';
    let altUntil = 0;
    let nextAltAt = performance.now() + 4500;

    function getBeatIdx() {
      if (typeof window.NARRATION_EDITOR_CURRENT_INDEX === 'function') {
        const idx = window.NARRATION_EDITOR_CURRENT_INDEX();
        if (Number.isInteger(idx) && idx >= 0 && idx < M.length) return idx;
      }
      const rail = Array.from(document.querySelectorAll('#rail button'));
      const active = rail.findIndex(b => b.classList.contains('on'));
      if (active >= 0) return active;
      const parsed = parseInt(document.querySelector('#ct')?.textContent || '', 10);
      return Number.isInteger(parsed) && parsed >= 1 ? parsed - 1 : 0;
    }

    function pickBeatPose(idx) {
      const item = M[idx];
      const expr = item && item.length > 8 ? String(item[8] || '').toLowerCase() : '';
      const exprPool = expr && states.expressions && Array.isArray(states.expressions[expr]) ? states.expressions[expr] : null;
      if (exprPool && exprPool.length) return exprPool[idx % exprPool.length];
      if (Array.isArray(states.poses) && states.poses.length) return states.poses[idx % states.poses.length].file;
      return idleFrames[0] || '';
    }

    function applyFrame(file) {
      if (!file || file === lastFile) return;
      const av = document.querySelector('#av');
      if (!av) return;
      let img = av.querySelector('img.fb');
      if (!img) {
        img = document.createElement('img');
        img.className = 'fb';
        img.alt = cfg.character || 'Guide';
        av.appendChild(img);
      }
      img.style.objectFit = 'contain';
      img.style.objectPosition = '50% 100%';
      img.src = poseBase + file;
      lastFile = file;
    }

    function tickPose(now) {
      const idx = getBeatIdx();
      if (idx !== lastBeatIdx) {
        lastBeatIdx = idx;
        beatPoseFile = pickBeatPose(idx);
      }
      const gd = document.querySelector('#gd');
      const gh = document.querySelector('#gh');
      const isTalking = Boolean(gd && gd.classList.contains('talk') && gh && gh.textContent && gh.textContent.length > 0);
      if (isTalking && talkFrames.length) {
        if (now - lastTalkSwitch >= talkMs) {
          talkIdx = (talkIdx + 1) % talkFrames.length;
          lastTalkSwitch = now;
        }
        applyFrame(talkFrames[talkIdx]);
      } else if (idleAltFrames.length && now >= nextAltAt) {
        altUntil = now + 900;
        nextAltAt = now + 5000 + Math.random() * 4000;
        applyFrame(idleAltFrames[Math.floor(Math.random() * idleAltFrames.length)]);
      } else if (now < altUntil) {
        // Hold idle-alt frame briefly
      } else {
        applyFrame(beatPoseFile || idleFrames[0]);
      }
      requestAnimationFrame(tickPose);
    }

    requestAnimationFrame(tickPose);
  }

  function initTranscriptPanel() {
    const cfg = window.EXPLAINER_CONFIG;
    const transcriptUrl = cfg && cfg.transcript;
    if (!transcriptUrl) return;

    const widthKey = 'explainer-transcript-width.v1';
    const zone = document.querySelector('#cfg-zone');
    if (!zone) return;

    const btn = document.createElement('button');
    btn.id = 'tr-btn';
    btn.type = 'button';
    btn.title = 'Audio transcript segments';
    btn.setAttribute('aria-label', 'Toggle audio transcript panel');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'tr-side');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M4 10h12"/><path d="M4 14h16"/><path d="M4 18h10"/></svg>';
    zone.appendChild(btn);

    const side = document.createElement('aside');
    side.id = 'tr-side';
    side.setAttribute('aria-label', 'Audio transcript segments');
    side.innerHTML = `
      <div id="tr-resize" role="separator" aria-orientation="vertical" aria-label="Resize transcript panel" title="Drag to resize"></div>
      <div class="tr-hd">
        <h3>Transcript</h3>
        <span class="tr-range" id="tr-range-label">Full recording</span>
        <button type="button" class="tr-hd-btn" id="tr-sync-beat" title="Jump to the current beat's segment">Current beat</button>
        <button type="button" id="tr-x" aria-label="Close transcript panel">×</button>
      </div>
      <iframe id="tr-frame" title="Audio transcript segments"></iframe>`;
    document.body.appendChild(side);

    try {
      const savedW = parseInt(localStorage.getItem(widthKey) || '', 10);
      if (Number.isFinite(savedW) && savedW >= 300 && savedW <= window.innerWidth * 0.88) {
        side.style.setProperty('--tr-w', savedW + 'px');
      }
    } catch {}

    const frame = side.querySelector('#tr-frame');
    const rangeLabel = side.querySelector('#tr-range-label');
    const syncBtn = side.querySelector('#tr-sync-beat');
    const closeBtn = side.querySelector('#tr-x');
    const handle = side.querySelector('#tr-resize');

    let frameLoaded = false;
    let frameStarted = false;
    let pendingJump = null;

    function parseTimeSec(tmText) {
      const m = String(tmText || '').match(/(\d+):(\d{2})/);
      return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : null;
    }

    function parseRefsFromText(text) {
      const s = String(text || '');
      const refs = [];
      const seen = new Set();
      const timeRangeRe = /(\d+)\s*[–\-]\s*(\d+)\s*s\b/gi;
      let m;
      while ((m = timeRangeRe.exec(s))) {
        const startSec = parseInt(m[1], 10);
        const endSec = parseInt(m[2], 10);
        const key = `t:${startSec}-${endSec}`;
        if (!seen.has(key)) {
          seen.add(key);
          refs.push({kind: 'time', startSec, endSec, label: `${startSec}–${endSec} s`});
        }
      }
      const segRe = /\bseg\.?\s*(\d+)(?:\s*[–\-]\s*(\d+))?\b/gi;
      while ((m = segRe.exec(s))) {
        const segStart = parseInt(m[1], 10);
        const segEnd = m[2] ? parseInt(m[2], 10) : segStart;
        const key = `s:${segStart}-${segEnd}`;
        if (!seen.has(key)) {
          seen.add(key);
          refs.push({kind: 'seg', segStart, segEnd, label: segEnd > segStart ? `seg ${segStart}–${segEnd}` : `seg ${segStart}`});
        }
      }
      return refs;
    }

    function getCurrentBeatRef() {
      const kicker = document.querySelector('#tx .k')?.textContent || '';
      const refs = parseRefsFromText(kicker);
      const timeRef = refs.find(r => r.kind === 'time');
      if (timeRef) return timeRef;
      const segRef = refs.find(r => r.kind === 'seg');
      if (segRef) return segRef;
      const bullets = Array.from(document.querySelectorAll('#tx li')).map(li => li.textContent).join(' ');
      const bRefs = parseRefsFromText(bullets);
      return bRefs.find(r => r.kind === 'time') || bRefs.find(r => r.kind === 'seg') || null;
    }

    function ensureHighlightStyle(doc) {
      if (!doc || doc.getElementById('tr-parent-hl')) return;
      const st = doc.createElement('style');
      st.id = 'tr-parent-hl';
      st.textContent = `.line.tr-hl{outline:2.5px solid #ff155d;outline-offset:1px;background:rgba(255,21,93,.09)!important;box-shadow:0 4px 16px rgba(255,21,93,.18)}`;
      doc.head.appendChild(st);
    }

    function applyJumpInFrame(ref) {
      if (!frameLoaded || !ref) return;
      let doc;
      try {
        doc = frame.contentDocument;
      } catch {
        return;
      }
      if (!doc) return;
      ensureHighlightStyle(doc);
      doc.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
      const lines = Array.from(doc.querySelectorAll('button.line'));
      lines.forEach(el => el.classList.remove('tr-hl'));
      let matches = [];
      if (ref.kind === 'time') {
        matches = lines.filter(el => {
          const sec = parseTimeSec(el.querySelector('.tm')?.textContent);
          return sec !== null && sec >= ref.startSec - 1 && sec <= ref.endSec + 1;
        });
        if (!matches.length) {
          let best = null;
          let bestDist = Infinity;
          lines.forEach(el => {
            const sec = parseTimeSec(el.querySelector('.tm')?.textContent);
            if (sec === null) return;
            const d = Math.abs(sec - ref.startSec);
            if (d < bestDist) { bestDist = d; best = el; }
          });
          if (best) matches = [best];
        }
      } else if (ref.kind === 'seg') {
        matches = lines.filter(el => {
          const idx = parseInt(el.dataset.i || '', 10);
          return Number.isInteger(idx) && idx >= ref.segStart && idx <= ref.segEnd;
        });
      }
      if (matches.length) {
        matches.forEach(el => el.classList.add('tr-hl'));
        matches[0].scrollIntoView({behavior: 'smooth', block: 'center'});
        rangeLabel.textContent = ref.label;
      } else {
        rangeLabel.textContent = ref.label + ' (no match)';
      }
    }

    function ensureFrameLoaded() {
      if (frameStarted) return;
      frameStarted = true;
      frame.addEventListener('load', () => {
        frameLoaded = true;
        if (pendingJump) {
          const ref = pendingJump;
          pendingJump = null;
          setTimeout(() => applyJumpInFrame(ref), 80);
        }
      });
      frame.src = transcriptUrl;
    }

    function setOpen(open) {
      document.body.classList.toggle('tr-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        ensureFrameLoaded();
        if (document.body.classList.contains('cfg-open')) {
          document.body.classList.remove('cfg-open');
          document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        }
      }
    }

    function openAndJump(ref) {
      const target = ref || getCurrentBeatRef();
      setOpen(true);
      if (target) {
        rangeLabel.textContent = target.label;
        if (frameLoaded) applyJumpInFrame(target);
        else pendingJump = target;
      }
    }

    btn.onclick = () => {
      const opening = !document.body.classList.contains('tr-open');
      if (opening) openAndJump(getCurrentBeatRef());
      else setOpen(false);
    };
    closeBtn.onclick = () => setOpen(false);
    syncBtn.onclick = () => {
      const ref = getCurrentBeatRef();
      if (ref) openAndJump(ref);
    };

    // Resizing via left drag handle
    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      document.body.classList.add('tr-resizing');
      const onMove = ev => {
        const minW = 300;
        const maxW = Math.floor(window.innerWidth * 0.88);
        const nextW = Math.max(minW, Math.min(maxW, Math.round(window.innerWidth - ev.clientX)));
        side.style.setProperty('--tr-w', nextW + 'px');
        try { localStorage.setItem(widthKey, String(nextW)); } catch {}
      };
      const onUp = () => {
        document.body.classList.remove('tr-resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('tr-open')) setOpen(false);
    });

    // Auto-sync when beat changes while panel is open
    const txEl = document.querySelector('#tx');
    if (txEl) {
      const txObs = new MutationObserver(() => {
        if (document.body.classList.contains('tr-open')) {
          const ref = getCurrentBeatRef();
          if (ref) applyJumpInFrame(ref);
        }
      });
      txObs.observe(txEl, {childList: true});
    }

    // Character bubble integration: clickable transcript segment pills + "Transcript" button in #qm
    const bq = document.querySelector('#bq');
    const qm = document.querySelector('#qm');
    if (bq && qm) {
      const trQuickBtn = document.createElement('button');
      trQuickBtn.type = 'button';
      trQuickBtn.className = 'note-trigger';
      trQuickBtn.textContent = 'Transcript';
      trQuickBtn.onclick = () => openAndJump(getCurrentBeatRef());
      const closeAskBtn = qm.querySelector('#qx');
      if (closeAskBtn) qm.insertBefore(trQuickBtn, closeAskBtn);
      else qm.appendChild(trQuickBtn);

      const refsBar = document.createElement('div');
      refsBar.id = 'tr-bub-refs';
      refsBar.hidden = true;
      bq.insertBefore(refsBar, document.querySelector('#note-panel') || qm);

      let lastBubText = '';
      function syncBubbleRefs() {
        const ty = document.querySelector('#ty')?.textContent || '';
        const gh = document.querySelector('#gh')?.textContent || '';
        const full = (ty + gh).trim();
        if (full === lastBubText) return;
        lastBubText = full;
        const refs = parseRefsFromText(full);
        refsBar.replaceChildren();
        if (!refs.length) {
          refsBar.hidden = true;
          return;
        }
        const lbl = document.createElement('span');
        lbl.className = 'tr-lbl';
        lbl.textContent = 'Transcript:';
        refsBar.appendChild(lbl);
        refs.forEach(ref => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.textContent = ref.label;
          chip.title = `Open transcript at ${ref.label}`;
          chip.onclick = () => openAndJump(ref);
          refsBar.appendChild(chip);
        });
        refsBar.hidden = false;
      }

      const bt = document.querySelector('#bt');
      if (bt) {
        const btObs = new MutationObserver(syncBubbleRefs);
        btObs.observe(bt, {childList: true, characterData: true, subtree: true});
      }
      syncBubbleRefs();
    }
  }
})();
