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
.cfg-track-group{position:relative;border:1px solid var(--line);border-radius:10px;overflow:hidden}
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
body.vl-open.tr-open #tr-side{right:var(--vl-w,min(540px,55vw));max-width:calc(100vw - var(--vl-w,min(540px,55vw)) - 12px)}
.tr-src{font:700 10px ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;color:#fff;background:#334155;border-radius:6px;padding:2px 7px;white-space:nowrap}
.tr-inline-link{display:inline-flex;align-items:center;border:1px solid #1565c0;background:rgba(21,101,192,.09);color:#1565c0;border-radius:6px;padding:0 5px;margin:0 1px;font:700 11px/1.45 ui-monospace,Menlo,monospace;cursor:pointer;vertical-align:baseline}
.tr-inline-link:hover{background:#1565c0;color:#fff}
#tr-bub-refs{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#tr-bub-refs[hidden]{display:none}
#tr-bub-refs .tr-lbl{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin-right:2px}
#tr-bub-refs button{border:1px solid var(--c,var(--fg));background:transparent;color:var(--fg);border-radius:99px;padding:2px 8px;font:600 11px ui-monospace,Menlo,monospace;cursor:pointer}
#tr-bub-refs button:hover{background:var(--c,var(--fg));color:#fff}
#cfg-side{width:var(--cfg-w,min(320px,90vw))!important;max-width:90vw}
#cfg-resize{position:fixed;top:0;bottom:0;right:calc(var(--cfg-w,min(320px,90vw)) - 5px);width:10px;z-index:71;cursor:col-resize;touch-action:none;display:none}
body.cfg-open #cfg-resize{display:block}
#cfg-resize:hover,#cfg-resize:focus-visible,body.cfg-resizing #cfg-resize{background:color-mix(in srgb,var(--c,#888) 45%,transparent);outline:none}
body.cfg-resizing{user-select:none;cursor:col-resize}
.cfg-clip>.cfg-track-body{grid-template-columns:minmax(0,1fr)}
.cfg-pose-cue{font:italic 12px/1.35 system-ui;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.cc-on #pf>#sv{height:calc(100% - var(--cc-h,48px))}
body.cc-on:not(.cc-peek) #gd #bub:not(.ask){opacity:0;visibility:hidden;pointer-events:none}
#cc-line{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:21;max-width:min(80%,920px);white-space:nowrap;overflow:hidden;padding:6px 18px;border:1px solid var(--line,#000);border-radius:999px;background:var(--card,#fff);color:var(--fg,#000);font:600 18px/1.5 system-ui;pointer-events:none;display:none}
#cc-line.show{display:block}
#cc-line span{border-radius:4px;padding:1px 2px;margin:0 -2px}
#cc-line span.now{background:var(--c,#000);color:#fff}
.cfg-pose-slot{display:flex;align-items:center;gap:8px}
.cfg-pose-slot img{width:34px;height:52px;object-fit:contain;flex:none}
.cfg-pose-slot img:not([src]){visibility:hidden}
.cfg-pose-slot select{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:7px;padding:5px;font:12px system-ui}
#cfg-char-tracks{flex:none}
#cfg-char-tracks .cfg-track-list,#cfg-char-tracks .cfg-char-beat-list{max-height:none;overflow:visible}
#pose-bub-row{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:flex;align-items:center;gap:7px}
#pose-bub-row label{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);white-space:nowrap}
#pose-beat-sel{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:4px 7px;font:12px system-ui;cursor:pointer}
#pose-save-status{font:11px system-ui;color:var(--mut);white-space:nowrap}
#pose-save-status.err{color:#c62828}
#vl-btn{width:44px;height:44px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s ease,transform .25s ease,color .2s ease,border-color .2s ease,background .2s ease;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#cfg-zone:hover #vl-btn,#vl-btn:focus-visible,body.vl-open #vl-btn{opacity:1;transform:scale(1)}
#vl-btn:hover{color:#c0281f;border-color:#c0281f}
#vl-btn svg{width:19px;height:19px;display:block}
body.vl-open #vl-btn{background:#c0281f;color:#fff;border-color:#c0281f}
#vl-side{position:fixed;top:0;right:0;bottom:0;z-index:69;width:var(--vl-w,min(540px,55vw));min-width:300px;max-width:88vw;background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);transition:transform .24s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column}
body.vl-open #vl-side{transform:translateX(0)}
body.vl-resizing #vl-side{transition:none}
#vl-resize{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:5;background:transparent}
#vl-resize:hover,body.vl-resizing #vl-resize{background:rgba(192,40,31,.35)}
.vl-hd{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--card);flex:none}
.vl-hd h3{margin:0;font:700 14px system-ui;white-space:nowrap}
.vl-count{font:600 11px ui-monospace,Menlo,monospace;color:var(--mut);background:color-mix(in srgb,var(--bg) 70%,var(--card));border:1px solid var(--line);border-radius:99px;padding:2px 8px;white-space:nowrap}
.vl-hd-btn{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:4px 8px;font:600 11.5px system-ui;cursor:pointer;white-space:nowrap;margin-left:auto}
.vl-hd-btn:hover{border-color:#c0281f}
#vl-x{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1;flex:none}
.vl-tools{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--bg) 45%,var(--card));flex:none;align-items:center}
#vl-search{flex:1;min-width:140px;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 9px;font:12.5px system-ui}
.vl-pills{display:flex;gap:4px}
.vl-pills button{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:99px;padding:3px 9px;font:700 10.5px system-ui;cursor:pointer}
.vl-pills button.on{background:#000;color:#fff;border-color:#000}
#vl-list{flex:1;overflow-y:auto;padding:10px 14px;display:grid;gap:8px;align-content:start}
.vl-card{border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:9px 11px;display:grid;gap:5px;transition:box-shadow .18s,border-color .18s}
.vl-card.vl-hl{border-color:#ff155d;box-shadow:0 0 0 2px rgba(255,21,93,.22);background:rgba(255,21,93,.05)}
.vl-card-hd{display:flex;align-items:center;gap:6px;cursor:pointer;flex-wrap:wrap}
.vl-id{font:800 11px ui-monospace,Menlo,monospace;color:#fff;background:#334155;border-radius:6px;padding:2px 7px}
.vl-sev{font:800 10px system-ui;letter-spacing:.05em;text-transform:uppercase;border-radius:99px;padding:2px 7px;color:#fff;background:#64748b}
.vl-sev.CRITICAL{background:#c0281f}
.vl-sev.HIGH{background:#b8741a}
.vl-sev.MEDIUM{background:#475569}
.vl-status{font:600 10.5px system-ui;color:var(--mut);margin-left:auto}
.vl-narrate-btn{width:24px;height:24px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:inline-grid;place-items:center;cursor:pointer;padding:0;flex:none;transition:border-color .15s,color .15s,background .15s}
.vl-narrate-btn svg{width:13px;height:13px;display:block}
.vl-narrate-btn:hover{border-color:#c0281f;color:#c0281f}
.vl-narrate-btn.playing{background:#c0281f;border-color:#c0281f;color:#fff}
.vl-title{font:700 12.5px/1.35 system-ui;color:var(--fg);cursor:pointer}
.vl-meta{font:11px/1.3 system-ui;color:var(--mut)}
.vl-detail{margin-top:6px;padding-top:8px;border-top:1px solid var(--line);display:grid;gap:7px;font:12px/1.45 system-ui;color:var(--fg)}
.vl-detail-lbl{font:700 10px system-ui;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.vl-quote{border-left:3px solid #c0281f;padding:4px 0 4px 10px;font-style:italic;color:var(--mut)}
.vl-rel{display:flex;flex-wrap:wrap;gap:4px}
.vl-rel button{border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;padding:2px 7px;font:700 10.5px ui-monospace,Menlo,monospace;cursor:pointer}
.vl-rel button:hover{border-color:#c0281f;color:#c0281f}
#vl-bub-refs{margin-top:6px;padding-top:6px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#vl-bub-refs[hidden]{display:none}
#vl-bub-refs .vl-lbl{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:#c0281f;margin-right:2px}
#vl-bub-refs button{border:1px solid #c0281f;background:transparent;color:#c0281f;border-radius:99px;padding:2px 8px;font:700 11px ui-monospace,Menlo,monospace;cursor:pointer}
#vl-bub-refs button:hover{background:#c0281f;color:#fff}
.actor-inline-link{display:inline-flex;align-items:center;border:1px solid #0f766e;background:rgba(15,118,110,.09);color:#0f766e;border-radius:6px;padding:0 5px;margin:0 1px;font:700 11px/1.45 system-ui;cursor:pointer;vertical-align:baseline}
.actor-inline-link:hover{background:#0f766e;color:#fff}
#actor-side{position:fixed;top:0;right:var(--actor-right,0px);bottom:0;z-index:66;width:var(--actor-w,min(440px,48vw));min-width:300px;max-width:max(300px,calc(100vw - var(--actor-right,0px) - 12px));background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(calc(100% + var(--actor-right,0px) + 24px));visibility:hidden;transition:transform .24s cubic-bezier(.4,0,.2,1),right .24s cubic-bezier(.4,0,.2,1),visibility 0s linear .24s;display:flex;flex-direction:column}
body.actor-open #actor-side{transform:translateX(0);visibility:visible;transition:transform .24s cubic-bezier(.4,0,.2,1),right .24s cubic-bezier(.4,0,.2,1),visibility 0s}
body.actor-resizing #actor-side{transition:none}
#actor-resize{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:5;background:transparent}
#actor-resize:hover,body.actor-resizing #actor-resize{background:rgba(15,118,110,.35)}
.actor-hd{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--card);flex:none}
.actor-hd h3{margin:0;font:700 14px system-ui;white-space:nowrap}
.actor-id{font:700 10px ui-monospace,Menlo,monospace;color:#fff;background:#0f766e;border-radius:6px;padding:2px 7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:210px}
#actor-x{margin-left:auto;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1;flex:none}
#actor-body{flex:1;overflow:auto;padding:14px;display:grid;gap:12px;align-content:start;font:13px/1.5 system-ui;color:var(--fg)}
.actor-name{font:750 20px/1.25 system-ui;margin:0}
.actor-role{font:600 13px/1.45 system-ui;color:var(--mut)}
.actor-section{display:grid;gap:5px;padding-top:10px;border-top:1px solid var(--line)}
.actor-section h4{margin:0;font:800 10.5px system-ui;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}
.actor-section div,.actor-section li{overflow-wrap:anywhere}
.actor-list{margin:0;padding-left:18px}
.actor-statement{display:grid;gap:5px;padding:9px 10px;border:1px solid var(--line);border-radius:9px;background:var(--bg)}
.actor-statement blockquote{margin:0;font:600 12.5px/1.45 Georgia,serif;white-space:pre-wrap}
.actor-statement-meta{font:600 10.5px ui-monospace,Menlo,monospace;color:var(--mut)}
.actor-statement-context{font:12px/1.4 system-ui;color:var(--mut)}
.actor-appearance{display:grid;gap:4px;padding:9px 10px;border:1px solid var(--line);border-radius:9px;background:var(--bg)}
.actor-appearance strong{font:700 11px ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.actor-appearance span{font:11.5px/1.4 system-ui;color:var(--mut)}
.actor-msg{font:12.5px/1.45 system-ui;color:var(--mut)}
.actor-msg.err{color:#c0281f}
#law-btn{width:44px;height:44px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s ease,transform .25s ease,color .2s ease,border-color .2s ease,background .2s ease;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#cfg-zone:hover #law-btn,#law-btn:focus-visible,body.law-open #law-btn{opacity:1;transform:scale(1)}
#law-btn:hover{color:#6a3fb5;border-color:#6a3fb5}
#law-btn svg{width:19px;height:19px;display:block}
body.law-open #law-btn{background:#6a3fb5;color:#fff;border-color:#6a3fb5}
#law-side{position:fixed;top:0;right:var(--law-right,0px);bottom:0;z-index:67;width:var(--law-w,min(520px,50vw));min-width:300px;max-width:max(300px,calc(100vw - var(--law-right,0px) - 12px));background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(calc(100% + var(--law-right,0px) + 24px));visibility:hidden;transition:transform .24s cubic-bezier(.4,0,.2,1),right .24s cubic-bezier(.4,0,.2,1),visibility 0s linear .24s;display:flex;flex-direction:column}
body.law-open #law-side{transform:translateX(0);visibility:visible;transition:transform .24s cubic-bezier(.4,0,.2,1),right .24s cubic-bezier(.4,0,.2,1),visibility 0s}
body.law-resizing #law-side{transition:none}
#law-resize{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:5;background:transparent}
#law-resize:hover,body.law-resizing #law-resize{background:rgba(106,63,181,.35)}
.law-hd{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--card);flex:none}
.law-hd h3{margin:0;font:700 14px system-ui;white-space:nowrap}
.law-src{font:700 10px ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;color:#fff;background:#6a3fb5;border-radius:6px;padding:2px 7px;white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis}
.law-range{font:600 11px ui-monospace,Menlo,monospace;color:var(--mut);background:color-mix(in srgb,var(--bg) 70%,var(--card));border:1px solid var(--line);border-radius:99px;padding:2px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
#law-x{margin-left:auto;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1;flex:none}
.law-tools{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--bg) 45%,var(--card));flex:none}
#law-select{flex:1 1 200px;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 7px;font:12px system-ui}
#law-search{flex:1 1 120px;min-width:100px;border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:5px 9px;font:12.5px system-ui}
#law-body{flex:1;overflow:auto;padding:10px 14px 28px;display:grid;gap:10px;align-content:start;font:13px/1.5 system-ui;color:var(--fg)}
.law-msg{font:12.5px/1.45 system-ui;color:var(--mut)}
.law-msg.err{color:#c0281f}
.law-meta{font:11px/1.4 system-ui;color:var(--mut);display:grid;gap:2px;padding-bottom:8px;border-bottom:1px solid var(--line)}
.law-meta strong{color:var(--fg);font:700 13px/1.35 system-ui}
.law-meta a{color:#6a3fb5;overflow-wrap:anywhere}
.law-alt{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font:11px system-ui;color:var(--mut)}
.law-alt button{border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;padding:2px 8px;font:600 10.5px ui-monospace,Menlo,monospace;cursor:pointer}
.law-alt button:hover{border-color:#6a3fb5;color:#6a3fb5}
.law-art{border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:var(--bg);scroll-margin-top:8px}
.law-art[hidden]{display:none}
.law-art.hl{border-color:#6a3fb5;box-shadow:0 0 0 2px rgba(106,63,181,.25);background:color-mix(in srgb,#6a3fb5 7%,var(--bg))}
.law-art-hd{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline}
.law-art-hd strong{font:700 13px system-ui}
.law-art-hd span{font:12px system-ui;color:var(--mut)}
.law-art-eli{font:10.5px ui-monospace,Menlo,monospace;color:var(--mut);margin-top:2px;overflow-wrap:anywhere}
.law-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
.law-tag{font:600 10px system-ui;border:1px solid var(--line);border-radius:99px;padding:1px 7px;color:var(--mut)}
.law-art-text{margin-top:7px;overflow-wrap:anywhere;font:13px/1.55 Georgia,serif;display:grid;gap:8px}
.law-pills{display:flex;flex-wrap:wrap;gap:4px}
.law-pill{font:600 10.5px system-ui;border-radius:6px;padding:1px 7px;background:color-mix(in srgb,#6a3fb5 12%,var(--bg));color:#6a3fb5;border:1px solid color-mix(in srgb,#6a3fb5 30%,var(--line))}
.law-quote{margin:0;padding:2px 0 2px 11px;border-left:3px solid color-mix(in srgb,#6a3fb5 45%,var(--line));display:grid;gap:6px}
.law-quote p,.law-p{margin:0;white-space:pre-line}
.law-quote.law-clamp{max-height:15em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 65%,transparent);mask-image:linear-gradient(#000 65%,transparent)}
.law-item{padding-left:1.7em;text-indent:-1.7em}
.law-item-l{display:inline-block;width:1.7em;text-indent:0;font:700 12px ui-monospace,Menlo,monospace;color:#6a3fb5}
.law-art-no{font-weight:700}
.law-more{justify-self:start;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;padding:2px 10px;font:600 11px system-ui;cursor:pointer}
.law-facts{margin:0;display:grid;grid-template-columns:minmax(70px,max-content) 1fr;gap:4px 10px;font:12px/1.45 system-ui}
.law-facts dt{color:var(--mut);font-weight:600}
.law-facts dd{margin:0;overflow-wrap:anywhere}
.law-facts a,.law-callout a,.law-meta a{color:#6a3fb5}
.law-chip{display:inline-block;margin:0 4px 3px 0;padding:0 7px;border:1px solid var(--line);border-radius:99px;font:600 11px system-ui;background:var(--card)}
.law-callout{border-radius:8px;padding:7px 9px;font:12px/1.5 system-ui;border-left:3px solid #6a3fb5;background:color-mix(in srgb,#6a3fb5 8%,var(--bg))}
.law-callout.warn{border-left-color:#c77700;background:color-mix(in srgb,#c77700 10%,var(--bg))}
.law-callout strong:first-child{display:block;font-size:11px;margin-bottom:2px}
.law-meta code,.law-callout code,.law-facts code{font:11px ui-monospace,Menlo,monospace;background:var(--card);border:1px solid var(--line);border-radius:4px;padding:0 4px;overflow-wrap:anywhere}
.law-raw{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 ui-monospace,Menlo,monospace;margin:0}
.law-inline-link{display:inline;border:1px solid #6a3fb5;background:rgba(106,63,181,.09);color:#6a3fb5;border-radius:6px;padding:0 4px;margin:0 1px;font:inherit;font-weight:600;line-height:inherit;text-align:left;cursor:pointer}
.law-inline-link:hover{background:#6a3fb5;color:#fff}
.law-listen-row{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-top:6px;font:11.5px system-ui;color:var(--mut)}
.law-listen{border:1px solid #6a3fb5;background:#6a3fb5;color:#fff;border-radius:99px;padding:4px 12px;font:700 12px system-ui;cursor:pointer}
.law-listen[aria-pressed="true"]{background:transparent;color:#6a3fb5}
.law-play{margin-left:auto;border:1px solid #6a3fb5;background:transparent;color:#6a3fb5;border-radius:99px;width:26px;height:26px;font:700 11px system-ui;cursor:pointer;line-height:1;flex:none}
.law-play:hover,.law-play[aria-pressed="true"]{background:#6a3fb5;color:#fff}
.law-art.playing{border-color:#6a3fb5;box-shadow:0 0 0 2px rgba(106,63,181,.35)}
.law-art-notes{margin-top:6px;font:10.5px/1.4 system-ui;color:var(--mut)}
#law-bub-refs{margin-top:6px;padding-top:6px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#law-bub-refs[hidden]{display:none}
#law-bub-refs .law-lbl{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:#6a3fb5;margin-right:2px}
#law-bub-refs button{border:1px solid #6a3fb5;background:transparent;color:#6a3fb5;border-radius:99px;padding:2px 8px;font:700 11px ui-monospace,Menlo,monospace;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#law-bub-refs button:hover{background:#6a3fb5;color:#fff}
#th-btn{width:44px;height:44px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s ease,transform .25s ease,color .2s ease,border-color .2s ease,background .2s ease;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#cfg-zone:hover #th-btn,#th-btn:focus-visible,body.th-open #th-btn{opacity:1;transform:scale(1)}
#th-btn:hover{color:var(--c,var(--fg));border-color:var(--c,var(--fg))}
#th-btn svg{width:19px;height:19px;display:block}
body.th-open #th-btn{background:var(--c,#1565c0);color:#fff;border-color:var(--c,#1565c0)}
#th-side{position:fixed;top:0;right:0;bottom:0;z-index:69;width:min(340px,90vw);background:var(--card);border-left:1px solid var(--line);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);transition:transform .24s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;padding:18px;gap:12px;overflow:auto}
body.th-open #th-side{transform:translateX(0)}
.th-hd{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:10px}
.th-hd h3{margin:0;font:700 15px system-ui;color:var(--fg)}
#th-x{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;width:28px;height:28px;cursor:pointer;font:600 16px system-ui;line-height:1}
.th-list{display:grid;gap:8px}
.th-card{display:grid;gap:6px;text-align:left;width:100%;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);border-radius:12px;padding:10px 12px;cursor:pointer;transition:border-color .15s,transform .12s,box-shadow .15s}
.th-card:hover{border-color:var(--c,var(--fg));transform:translateY(-1px)}
.th-card[aria-pressed="true"]{border-color:var(--c,#1565c0);box-shadow:0 0 0 2px color-mix(in srgb,var(--c,#1565c0) 25%,transparent)}
.th-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.th-card-name{font:700 13px system-ui}
.th-card-tag{font:600 10px ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}
.th-card-desc{font:11.5px/1.35 system-ui;color:var(--mut)}
.th-swatches{display:flex;gap:4px}
.th-swatches i{display:block;width:18px;height:10px;border-radius:3px;border:1px solid rgba(128,128,128,.25)}

/* ---------- Global themes: blueprint, editorial, swiss, mate, botanical, amber, fog, riso, receipt, chalk, dmg + 7 caption-aware variants ---------- */
:root[data-style="blueprint"]{--bg:#07111a!important;--fg:#eaf6ff!important;--mut:#8ba9bd!important;--card:#0b1722!important;--line:#1b3448!important;--brand:#39c6ff;--brand-fg:#041018;color-scheme:dark}
:root[data-style="blueprint"] body{background:linear-gradient(180deg,#07111a,#08131d)!important;color:#eaf6ff!important}
:root[data-style="blueprint"] header{background:#07111a!important;border-bottom:1px solid #122636!important}
:root[data-style="blueprint"] .brand{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;letter-spacing:.08em;color:#dff6ff!important}
:root[data-style="blueprint"] .brand span{color:#6f93a8!important}
:root[data-style="blueprint"] .stage{border-radius:10px!important;border-color:#1b3448!important;background-color:#0b1722!important;background-image:linear-gradient(#1b344822 1px,transparent 1px),linear-gradient(90deg,#1b344822 1px,transparent 1px),radial-gradient(#1b3448 1px,transparent 1px)!important;background-size:22px 22px!important}
:root[data-style="blueprint"] #cap{background:#08121b!important;border-top-color:#1b3448!important}
:root[data-style="blueprint"] #tx h2{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;text-transform:uppercase;color:#eaf6ff!important}
:root[data-style="blueprint"] #tx p{color:#9bb9cb!important}
:root[data-style="blueprint"] footer{background:#07111a!important;border-top-color:#1b3448!important}
:root[data-style="blueprint"] footer button{border-radius:6px!important;background:#0a1621!important;border-color:#1b3448!important;color:#eaf6ff!important}
:root[data-style="blueprint"] #rail button{border-radius:6px!important;background:#0a1621!important;border-color:#1b3448!important;color:#7fa6bc!important}
:root[data-style="blueprint"] #rail button.on{background:#39c6ff!important;border-color:#39c6ff!important;color:#041018!important;box-shadow:0 0 14px #39c6ff44}
:root[data-style="blueprint"] #bub{background:#0b1722!important;border-color:#39c6ff!important;color:#eaf6ff!important}
:root[data-style="blueprint"] #bub:after{background:#0b1722!important;border-color:#39c6ff!important}

:root[data-style="editorial"]{--bg:#f2e8d5!important;--fg:#2b2118!important;--mut:#786754!important;--card:#fffaf0!important;--line:#d9c7aa!important;--brand:#b4532a;--brand-fg:#fff;color-scheme:light}
:root[data-style="editorial"] body{background:#f2e8d5!important;color:#2b2118!important;font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important}
:root[data-style="editorial"] header{background:#f2e8d5!important;border-bottom:1px solid #d9c7aa!important}
:root[data-style="editorial"] .brand{color:#2b2118!important;font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important}
:root[data-style="editorial"] .brand span{color:#786754!important;font-style:italic}
:root[data-style="editorial"] .stage{border-radius:20px!important;border-color:#d9c7aa!important;background-color:#fffaf0!important;background-image:radial-gradient(#d9c7aa 1px,transparent 1px)!important;background-size:24px 24px!important}
:root[data-style="editorial"] #cap{background:#f8eedc!important;border-top-color:#d9c7aa!important}
:root[data-style="editorial"] #tx h2{font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important;color:#2b2118!important}
:root[data-style="editorial"] #tx p{color:#786754!important}
:root[data-style="editorial"] footer{background:#f2e8d5!important;border-top-color:#d9c7aa!important}
:root[data-style="editorial"] footer button{border-radius:999px!important;background:#fffaf0!important;border-color:#d9c7aa!important;color:#2b2118!important}
:root[data-style="editorial"] #rail button{border-radius:99px!important;background:#fffaf0!important;border-color:#d9c7aa!important;color:#786754!important}
:root[data-style="editorial"] #rail button.on{background:#b4532a!important;border-color:#b4532a!important;color:#fff!important}
:root[data-style="editorial"] #bub{background:#fffaf0!important;border-color:#b4532a!important;color:#2b2118!important}
:root[data-style="editorial"] #bub:after{background:#fffaf0!important;border-color:#b4532a!important}

:root[data-style="swiss"]{--bg:#f8f6f1!important;--fg:#111111!important;--mut:#5f5b53!important;--card:#fbfaf6!important;--line:#d8d2c6!important;--brand:#c81e1e;--brand-fg:#fff;color-scheme:light}
:root[data-style="swiss"] body{background:#f8f6f1!important;color:#111!important;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important}
:root[data-style="swiss"] header{background:#f8f6f1!important;border-bottom:2px solid #111!important}
:root[data-style="swiss"] .brand{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;font-weight:900;text-transform:uppercase;color:#111!important}
:root[data-style="swiss"] .stage{border-radius:0!important;border:1px solid #d8d2c6!important;border-top:8px solid #111!important;background-color:#f8f6f1!important;background-image:none!important}
:root[data-style="swiss"] #cap{background:#f3efe6!important;border-top:2px solid #111!important}
:root[data-style="swiss"] #tx h2{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;font-weight:900;color:#111!important}
:root[data-style="swiss"] #tx p{font-family:Georgia,"Times New Roman",serif!important;color:#3c3831!important}
:root[data-style="swiss"] footer{background:#f8f6f1!important;border-top:4px solid #c81e1e!important}
:root[data-style="swiss"] footer button{border-radius:0!important;background:#fbfaf6!important;border:1px solid #111!important;color:#111!important}
:root[data-style="swiss"] #rail button{border-radius:0!important;background:#fbfaf6!important;border:1px solid #111!important;color:#111!important}
:root[data-style="swiss"] #rail button.on{background:#c81e1e!important;border-color:#c81e1e!important;color:#fff!important}
:root[data-style="swiss"] #bub{border-radius:0!important;background:#fbfaf6!important;border:2px solid #111!important;border-left:8px solid #c81e1e!important;color:#111!important}
:root[data-style="swiss"] #bub:after{background:#fbfaf6!important;border-color:#111!important}

:root[data-style="mate"]{--bg:#070a0c!important;--fg:#eaf5f9!important;--mut:#92a6b0!important;--card:#10161a!important;--line:#223039!important;--brand:#eaf5f9;--brand-fg:#070a0c;color-scheme:dark}
:root[data-style="mate"] body{background:radial-gradient(circle at 18% 0%,#12313a 0%,transparent 38%),linear-gradient(180deg,#070a0c,#050709)!important;color:#eaf5f9!important}
:root[data-style="mate"] header{background:#070a0c!important;border-bottom:1px solid #1d2a32!important}
:root[data-style="mate"] .brand{color:#eaf5f9!important}
:root[data-style="mate"] .brand span{color:#8fa3ad!important}
:root[data-style="mate"] .stage{border-radius:12px!important;border-color:#1f2e37!important;border-top-color:#eaf5f955!important;background-color:#10161a!important;background-image:radial-gradient(#223039 1px,transparent 1px)!important;background-size:22px 22px!important}
:root[data-style="mate"] #cap{background:#0a1013!important;border-top-color:#223039!important}
:root[data-style="mate"] #tx h2{color:#f2fbff!important}
:root[data-style="mate"] #tx p{color:#9fb4be!important}
:root[data-style="mate"] footer{background:#070a0c!important;border-top-color:#223039!important}
:root[data-style="mate"] footer button{border-radius:8px!important;background:#0b1114!important;border-color:#223039!important;color:#eaf5f9!important}
:root[data-style="mate"] #rail button{border-radius:8px!important;background:#0b1114!important;border-color:#223039!important;color:#8fa3ad!important}
:root[data-style="mate"] #rail button.on{background:#ff5c1f!important;border-color:#ff5c1f!important;color:#080b0d!important}
:root[data-style="mate"] #bub{background:#10161a!important;border-color:#eaf5f9!important;color:#eaf5f9!important}
:root[data-style="mate"] #bub:after{background:#10161a!important;border-color:#eaf5f9!important}

:root[data-style="botanical"]{--bg:#edf2ec!important;--fg:#182b20!important;--mut:#556b5d!important;--card:#f8fbf7!important;--line:#c6d5c5!important;--brand:#2d6a4f;--brand-fg:#fff;color-scheme:light}
:root[data-style="botanical"] body{background:#edf2ec!important;color:#182b20!important}
:root[data-style="botanical"] header{background:#edf2ec!important;border-bottom:1px solid #c6d5c5!important}
:root[data-style="botanical"] .brand{color:#1b4332!important}
:root[data-style="botanical"] .brand span{color:#556b5d!important}
:root[data-style="botanical"] .stage{border-radius:18px!important;border-color:#c6d5c5!important;background-color:#f8fbf7!important;background-image:radial-gradient(#c6d5c5 1px,transparent 1px)!important;background-size:24px 24px!important}
:root[data-style="botanical"] #cap{background:#e6efe5!important;border-top-color:#c6d5c5!important}
:root[data-style="botanical"] #tx h2{font-family:Georgia,"Iowan Old Style",serif!important;color:#1b4332!important}
:root[data-style="botanical"] #tx p{color:#41594b!important}
:root[data-style="botanical"] footer{background:#edf2ec!important;border-top-color:#c6d5c5!important}
:root[data-style="botanical"] footer button{border-radius:12px!important;background:#f8fbf7!important;border-color:#c6d5c5!important;color:#182b20!important}
:root[data-style="botanical"] #rail button{border-radius:99px!important;background:#f8fbf7!important;border-color:#c6d5c5!important;color:#41594b!important}
:root[data-style="botanical"] #rail button.on{background:#2d6a4f!important;border-color:#2d6a4f!important;color:#fff!important}
:root[data-style="botanical"] #bub{background:#f8fbf7!important;border-color:#2d6a4f!important;color:#182b20!important}
:root[data-style="botanical"] #bub:after{background:#f8fbf7!important;border-color:#2d6a4f!important}

:root[data-style="amber"]{--bg:#12100d!important;--fg:#f6efe2!important;--mut:#a89b84!important;--card:#1b1712!important;--line:#382f22!important;--brand:#f59e0b;--brand-fg:#12100d;color-scheme:dark}
:root[data-style="amber"] body{background:radial-gradient(circle at 80% 0%,#2b200d 0%,transparent 42%),#12100d!important;color:#f6efe2!important}
:root[data-style="amber"] header{background:#12100d!important;border-bottom:1px solid #382f22!important}
:root[data-style="amber"] .brand{color:#f5d595!important}
:root[data-style="amber"] .brand span{color:#a89b84!important}
:root[data-style="amber"] .stage{border-radius:14px!important;border-color:#382f22!important;background-color:#1b1712!important;background-image:radial-gradient(#382f22 1px,transparent 1px)!important;background-size:22px 22px!important}
:root[data-style="amber"] #cap{background:#16130f!important;border-top-color:#382f22!important}
:root[data-style="amber"] #tx h2{color:#fbf3e4!important}
:root[data-style="amber"] #tx p{color:#b7a990!important}
:root[data-style="amber"] footer{background:#12100d!important;border-top-color:#382f22!important}
:root[data-style="amber"] footer button{border-radius:10px!important;background:#1b1712!important;border-color:#382f22!important;color:#f6efe2!important}
:root[data-style="amber"] #rail button{border-radius:8px!important;background:#1b1712!important;border-color:#382f22!important;color:#a89b84!important}
:root[data-style="amber"] #rail button.on{background:#f59e0b!important;border-color:#f59e0b!important;color:#12100d!important}
:root[data-style="amber"] #bub{background:#1b1712!important;border-color:#f59e0b!important;color:#f6efe2!important}
:root[data-style="amber"] #bub:after{background:#1b1712!important;border-color:#f59e0b!important}

:root[data-style="fog"]{--bg:#eceff1!important;--fg:#1d2328!important;--mut:#5a656f!important;--card:#f6f8f9!important;--line:#d5dbe0!important;--brand:#2b3fb5;--brand-fg:#fff;color-scheme:light}
:root[data-style="fog"] body{background:linear-gradient(180deg,#f4f6f7 0%,#e6eaed 100%) fixed!important;color:#1d2328!important;font-family:"Avenir Next","Segoe UI",system-ui,sans-serif!important}
:root[data-style="fog"] header{background:transparent!important;border-bottom:1px solid #d5dbe0!important}
:root[data-style="fog"] .brand{font-weight:300!important;letter-spacing:.18em!important;font-size:20px!important;color:#1d2328!important}
:root[data-style="fog"] .brand span{color:#5a656f!important;font-weight:300!important;letter-spacing:0!important}
:root[data-style="fog"] .stage{border-radius:2px!important;border:1px solid #d5dbe0!important;background-color:#f6f8f9!important;background-image:linear-gradient(180deg,#fafbfc,#eef1f3)!important;box-shadow:none!important}
:root[data-style="fog"] #cap{background:transparent!important;border-top:1px solid #d5dbe0!important}
:root[data-style="fog"] #tx h2{font-weight:200!important;letter-spacing:-.02em!important;color:#1d2328!important}
:root[data-style="fog"] #tx p{color:#46515b!important}
:root[data-style="fog"] #tx .pw{background:transparent!important;color:#1d2328!important;border:0!important;border-left:2px solid #2b3fb5!important;border-radius:0!important}
:root[data-style="fog"] #tx .pw b{color:#2b3fb5!important}
:root[data-style="fog"] #tx ul{background:transparent!important;color:#1d2328!important;border:1px solid #d5dbe0!important;border-radius:2px!important}
:root[data-style="fog"] footer{background:transparent!important;border-top:1px solid #d5dbe0!important}
:root[data-style="fog"] footer button{border-radius:999px!important;background:transparent!important;border:1px solid #c4ccd3!important;color:#1d2328!important;font-weight:400!important;box-shadow:none!important}
:root[data-style="fog"] #rail button{border-radius:0!important;background:transparent!important;border:0!important;box-shadow:none!important;color:#5a656f!important;font-weight:400!important}
:root[data-style="fog"] #rail button.done{opacity:.55}
:root[data-style="fog"] #rail button.on{background:transparent!important;color:#1d2328!important;border:0!important;box-shadow:none!important}
:root[data-style="fog"] #rail button.on:before{content:"";display:inline-block;width:.45em;height:.45em;border-radius:50%;background:#2b3fb5;margin-right:.55em;vertical-align:.08em}
:root[data-style="fog"] #bub{background:#f6f8f9!important;border:1px solid #c4ccd3!important;border-radius:2px!important;color:#1d2328!important;box-shadow:none!important}
:root[data-style="fog"] #bub:after{background:#f6f8f9!important;border-color:#c4ccd3!important}
:root[data-style="fog"] #bar{background:#d5dbe0!important;height:2px!important}
:root[data-style="fog"] #bar i{background:#2b3fb5!important}
:root[data-style="fog"] #av{filter:grayscale(.9) contrast(.96)}
:root[data-style="fog"] ::selection{background:#2b3fb5;color:#fff}

:root[data-style="riso"]{--bg:#f1f1ee!important;--fg:#18202b!important;--mut:#505b68!important;--card:#fbfbf9!important;--line:#c9cdd1!important;--brand:#d71f7f;--brand-fg:#fff;color-scheme:light}
:root[data-style="riso"] body{background:#f1f1ee!important;color:#18202b!important}
:root[data-style="riso"] header{background:#f1f1ee!important;border-bottom:3px solid #0b5cab!important;box-shadow:0 5px 0 #ff6bb566!important}
:root[data-style="riso"] .brand{color:#0b5cab!important;text-shadow:1.5px 1.5px 0 #ff6bb5aa!important}
:root[data-style="riso"] .brand span{color:#505b68!important;text-shadow:none!important}
:root[data-style="riso"] .stage{border-radius:4px!important;border:2px solid #0b5cab!important;background-color:#fbfbf9!important;background-image:radial-gradient(#ff6bb540 1.3px,transparent 1.8px)!important;background-size:9px 9px!important}
:root[data-style="riso"] #cap{background:#fbfbf9!important;border-top:2px solid #0b5cab!important}
:root[data-style="riso"] #tx h2{color:#0b5cab!important;text-shadow:3px 3px 0 #ff6bb5aa!important;font-weight:900!important}
:root[data-style="riso"] #tx p{color:#2a3441!important}
:root[data-style="riso"] #tx .pw{background:#fbfbf9!important;color:#18202b!important;border:2px solid #0b5cab!important;border-radius:4px!important;box-shadow:3px 3px 0 #ff6bb5!important}
:root[data-style="riso"] #tx .pw b{color:#d71f7f!important}
:root[data-style="riso"] #tx ul{background:#ffe9f4!important;color:#18202b!important;border:2px solid #d71f7f!important;border-radius:4px!important}
:root[data-style="riso"] footer{background:#f1f1ee!important;border-top:3px solid #0b5cab!important}
:root[data-style="riso"] footer button{border-radius:4px!important;background:#fbfbf9!important;border:2px solid #0b5cab!important;color:#0b5cab!important;font-weight:800!important;box-shadow:2px 2px 0 #ff6bb5!important}
:root[data-style="riso"] #rail button{border-radius:4px!important;background:#fbfbf9!important;border:2px solid #0b5cab!important;color:#0b5cab!important;box-shadow:none!important}
:root[data-style="riso"] #rail button.on{background:#d71f7f!important;border-color:#d71f7f!important;color:#fff!important;box-shadow:3px 3px 0 #0b5cab!important}
:root[data-style="riso"] #bub{background:#fbfbf9!important;border:2px solid #0b5cab!important;border-radius:4px!important;color:#18202b!important;box-shadow:4px 4px 0 #ff6bb5!important}
:root[data-style="riso"] #bub:after{background:#fbfbf9!important;border-color:#0b5cab!important}
:root[data-style="riso"] #bar{background:#dfe3e7!important}
:root[data-style="riso"] #bar i{background:#d71f7f!important}
:root[data-style="riso"] #av{filter:contrast(1.1) saturate(1.3)}
:root[data-style="riso"] ::selection{background:#ff6bb5;color:#fff}

:root[data-style="receipt"]{--bg:#cfd3d0!important;--fg:#17191a!important;--mut:#4f5553!important;--card:#f8f8f5!important;--line:#b2b8b4!important;--brand:#17191a;--brand-fg:#f8f8f5;color-scheme:light}
:root[data-style="receipt"] body{background:#cfd3d0!important;color:#17191a!important;font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important}
:root[data-style="receipt"] header{background:#f8f8f5!important;border-bottom:2px dashed #17191a!important}
:root[data-style="receipt"] .brand{color:#17191a!important;letter-spacing:.1em!important;font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important}
:root[data-style="receipt"] .brand:before{content:"*** "}
:root[data-style="receipt"] .brand:after{content:" ***"}
:root[data-style="receipt"] .brand span{color:#4f5553!important;letter-spacing:0!important}
:root[data-style="receipt"] .stage{border-radius:0!important;border:1px dashed #17191a!important;background-color:#f8f8f5!important;background-image:repeating-linear-gradient(180deg,transparent 0,transparent 23px,#17191a0f 23px,#17191a0f 24px)!important}
:root[data-style="receipt"] #cap{background:#f8f8f5!important;border-top:2px dashed #17191a!important}
:root[data-style="receipt"] #tx h2{font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important;font-weight:700!important;letter-spacing:-.03em!important;color:#17191a!important}
:root[data-style="receipt"] #tx p{color:#2c302f!important}
:root[data-style="receipt"] #tx .pw{background:transparent!important;color:#17191a!important;border:1px dashed #17191a!important;border-radius:0!important}
:root[data-style="receipt"] #tx .pw b{color:#17191a!important;text-decoration:underline}
:root[data-style="receipt"] #tx ul{background:transparent!important;color:#17191a!important;border:1px dashed #17191a!important;border-radius:0!important}
:root[data-style="receipt"] footer{background:#f8f8f5!important;border-top:2px dashed #17191a!important}
:root[data-style="receipt"] footer button{border-radius:0!important;background:#f8f8f5!important;border:1px solid #17191a!important;color:#17191a!important;font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important;box-shadow:none!important}
:root[data-style="receipt"] #rail button{border-radius:0!important;background:#f8f8f5!important;border:1px dashed #17191a!important;color:#17191a!important;box-shadow:none!important}
:root[data-style="receipt"] #rail button.done{text-decoration:line-through;opacity:.6}
:root[data-style="receipt"] #rail button.on{background:#17191a!important;border:1px solid #17191a!important;color:#f8f8f5!important}
:root[data-style="receipt"] #bub{background:#f8f8f5!important;border:1px dashed #17191a!important;border-radius:0!important;color:#17191a!important;box-shadow:none!important}
:root[data-style="receipt"] #bub:after{background:#f8f8f5!important;border-color:#17191a!important}
:root[data-style="receipt"] #bar{background:repeating-linear-gradient(90deg,#17191a55 0,#17191a55 3px,transparent 3px,transparent 6px)!important}
:root[data-style="receipt"] #bar i{background:#17191a!important}
:root[data-style="receipt"] #av{filter:grayscale(1) contrast(1.35)}
:root[data-style="receipt"] ::selection{background:#17191a;color:#f8f8f5}

:root[data-style="chalk"]{--bg:#26302c!important;--fg:#f1efe6!important;--mut:#b8c1b6!important;--card:#2c3733!important;--line:#55655d!important;--brand:#f2d16b;--brand-fg:#26302c;color-scheme:dark}
:root[data-style="chalk"] body{background:radial-gradient(ellipse at 20% 10%,#ffffff0d,transparent 55%),radial-gradient(ellipse at 80% 90%,#ffffff09,transparent 50%),#26302c!important;color:#f1efe6!important}
:root[data-style="chalk"] header{background:transparent!important;border-bottom:2px dashed #f1efe655!important}
:root[data-style="chalk"] .brand{color:#f1efe6!important;font-family:"Chalkboard SE","Bradley Hand","Segoe Print","Comic Sans MS",cursive!important;letter-spacing:.02em!important;font-weight:400!important}
:root[data-style="chalk"] .brand span{color:#b8c1b6!important}
:root[data-style="chalk"] .stage{border-radius:6px!important;border:6px solid #6b5640!important;background-color:#2c3733!important;background-image:radial-gradient(ellipse at 30% 20%,#ffffff10,transparent 60%)!important;box-shadow:inset 0 0 0 2px #00000040!important}
:root[data-style="chalk"] #cap{background:#26302c!important;border-top:2px dashed #f1efe655!important}
:root[data-style="chalk"] #tx h2{font-family:"Chalkboard SE","Bradley Hand","Segoe Print","Comic Sans MS",cursive!important;font-weight:400!important;letter-spacing:0!important;color:#f2d16b!important}
:root[data-style="chalk"] #tx p{color:#dde2d9!important}
:root[data-style="chalk"] #tx .pw{background:transparent!important;color:#f1efe6!important;border:2px dashed #f1efe6aa!important;border-radius:255px 15px 225px 15px/15px 225px 15px 255px!important}
:root[data-style="chalk"] #tx .pw b{color:#f2d16b!important}
:root[data-style="chalk"] #tx ul{background:transparent!important;color:#f1efe6!important;border:2px dashed #f1efe666!important;border-radius:15px 225px 15px 255px/255px 15px 225px 15px!important}
:root[data-style="chalk"] footer{background:#26302c!important;border-top:2px dashed #f1efe655!important}
:root[data-style="chalk"] footer button{border-radius:255px 15px 225px 15px/15px 225px 15px 255px!important;background:transparent!important;border:2px solid #f1efe6aa!important;color:#f1efe6!important;font-family:"Chalkboard SE","Bradley Hand","Segoe Print","Comic Sans MS",cursive!important;box-shadow:none!important}
:root[data-style="chalk"] #rail button{border-radius:255px 15px 225px 15px/15px 225px 15px 255px!important;background:transparent!important;border:2px solid #f1efe666!important;color:#b8c1b6!important;font-family:"Chalkboard SE","Bradley Hand","Segoe Print","Comic Sans MS",cursive!important;box-shadow:none!important}
:root[data-style="chalk"] #rail button.on{background:#f2d16b!important;border-color:#f2d16b!important;color:#26302c!important}
:root[data-style="chalk"] #bub{background:#2c3733!important;border:2px dashed #f1efe6cc!important;border-radius:255px 15px 225px 15px/15px 225px 15px 255px!important;color:#f1efe6!important;box-shadow:none!important}
:root[data-style="chalk"] #bub:after{background:#2c3733!important;border-color:#f1efe6cc!important}
:root[data-style="chalk"] #bar{background:#f1efe633!important}
:root[data-style="chalk"] #bar i{background:#f2d16b!important}
:root[data-style="chalk"] #av{filter:grayscale(1) contrast(1.1) drop-shadow(0 0 1.5px #f1efe6)}
:root[data-style="chalk"] ::selection{background:#f2d16b;color:#26302c}

:root[data-style="dmg"]{--bg:#9bbc0f!important;--fg:#0f380f!important;--mut:#173a17!important;--card:#8bac0f!important;--line:#306230!important;--brand:#0f380f;--brand-fg:#9bbc0f;color-scheme:light}
:root[data-style="dmg"] body{background:#9bbc0f!important;color:#0f380f!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important}
:root[data-style="dmg"] header{background:#9bbc0f!important;border-bottom:4px solid #0f380f!important}
:root[data-style="dmg"] .brand{color:#0f380f!important;letter-spacing:.06em!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important}
:root[data-style="dmg"] .brand span{color:#173a17!important;font-weight:700!important}
:root[data-style="dmg"] .stage{border-radius:0!important;border:4px solid #0f380f!important;background-color:#8bac0f!important;background-image:linear-gradient(#30623022 1px,transparent 1px),linear-gradient(90deg,#30623022 1px,transparent 1px)!important;background-size:3px 3px!important;box-shadow:6px 6px 0 #306230!important}
:root[data-style="dmg"] #cap{background:#9bbc0f!important;border-top:4px solid #0f380f!important}
:root[data-style="dmg"] #tx h2{font-family:"Courier New",ui-monospace,Menlo,monospace!important;font-weight:700!important;letter-spacing:-.02em!important;color:#0f380f!important}
:root[data-style="dmg"] #tx p{color:#0f380f!important;font-weight:600!important}
:root[data-style="dmg"] #tx .pw{background:#8bac0f!important;color:#0f380f!important;border:3px solid #0f380f!important;border-radius:0!important;box-shadow:4px 4px 0 #306230!important}
:root[data-style="dmg"] #tx .pw b{color:#0f380f!important;text-decoration:underline}
:root[data-style="dmg"] #tx ul{background:#0f380f!important;color:#9bbc0f!important;border:0!important;border-radius:0!important}
:root[data-style="dmg"] footer{background:#9bbc0f!important;border-top:4px solid #0f380f!important}
:root[data-style="dmg"] footer button{border-radius:0!important;background:#8bac0f!important;border:3px solid #0f380f!important;color:#0f380f!important;font-weight:700!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important;box-shadow:3px 3px 0 #306230!important}
:root[data-style="dmg"] footer button:active{transform:translate(3px,3px);box-shadow:none!important}
:root[data-style="dmg"] #rail button{border-radius:0!important;background:#8bac0f!important;border:2px solid #0f380f!important;color:#0f380f!important;font-weight:700!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important;box-shadow:none!important}
:root[data-style="dmg"] #rail button.done{opacity:.7}
:root[data-style="dmg"] #rail button.on{background:#0f380f!important;border-color:#0f380f!important;color:#9bbc0f!important}
:root[data-style="dmg"] #bub{background:#9bbc0f!important;border:3px solid #0f380f!important;border-radius:0!important;color:#0f380f!important;font-weight:600!important;box-shadow:4px 4px 0 #306230!important}
:root[data-style="dmg"] #bub:after{background:#9bbc0f!important;border-color:#0f380f!important}
:root[data-style="dmg"] #bar{background:#8bac0f!important;border:2px solid #0f380f!important;height:10px!important}
:root[data-style="dmg"] #bar i{background:repeating-linear-gradient(90deg,#0f380f 0,#0f380f 6px,transparent 6px,transparent 8px)!important}
:root[data-style="dmg"] #av{filter:grayscale(1) contrast(1.5) sepia(1) hue-rotate(35deg) saturate(2) brightness(.85)}
:root[data-style="dmg"] ::selection{background:#0f380f;color:#9bbc0f}

:root[data-style="archive-classic"]{
  --bg:#f7f8fa!important; --fg:#171a1f!important; --mut:#5a6270!important;
  --card:#ffffff!important; --line:#e3c6c6!important; --brand:#c93c3c!important; --brand-fg:#ffffff!important;
  --callout-bg:#e85d5d!important; --callout-fg:#1a1111!important; --callout-border:#c94444!important;
  color-scheme:light;
}
:root[data-style="archive-classic"] body{background:#f7f8fa!important;color:#171a1f!important}
:root[data-style="archive-classic"] header{background:#ffffff!important;border-bottom:1px solid #e5e7eb!important}
:root[data-style="archive-classic"] .brand{color:#111827!important}
:root[data-style="archive-classic"] .brand span{color:#6b7280!important}
:root[data-style="archive-classic"] .stage{
  border-radius:12px!important;border-color:#e3c6c6!important;background-color:#ffffff!important;
  background-image:radial-gradient(#e5e7eb 1px,transparent 1px)!important;background-size:22px 22px!important;
  color:#171a1f!important;
}
:root[data-style="archive-classic"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#fff5f5!important;border-color:#e05252!important;color:#171a1f!important;
}
:root[data-style="archive-classic"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){color:#111318!important}
:root[data-style="archive-classic"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#4b5563!important}
:root[data-style="archive-classic"] #cap{background:#fafafa!important;border-top-color:#e5e7eb!important;color:#171a1f!important}
:root[data-style="archive-classic"] #tx h2{color:#111318!important}
:root[data-style="archive-classic"] #tx p{color:#4b5563!important}
:root[data-style="archive-classic"] footer{background:#ffffff!important;border-top-color:#e5e7eb!important}
:root[data-style="archive-classic"] footer button{border-radius:999px!important;background:#fff!important;border-color:#d1d5db!important;color:#111827!important}
:root[data-style="archive-classic"] #rail button{border-radius:999px!important;background:#fff!important;border-color:#d1d5db!important;color:#374151!important}
:root[data-style="archive-classic"] #rail button.on{background:#111827!important;border-color:#111827!important;color:#fff!important}
:root[data-style="archive-classic"] #bub{background:#fff!important;border-color:#e05252!important;color:#171a1f!important}
:root[data-style="archive-classic"] #bub:after{background:#fff!important;border-color:#e05252!important}

:root[data-style="schematic-cyan"]{
  --bg:#07111a!important; --fg:#eef8ff!important; --mut:#9fc2d6!important;
  --card:#0b1722!important; --line:#23455f!important; --brand:#39c6ff!important; --brand-fg:#041018!important;
  --callout-bg:#0d2638!important; --callout-fg:#eaf6ff!important; --callout-border:#39c6ff!important;
  color-scheme:dark;
}
:root[data-style="schematic-cyan"] body{
  background:linear-gradient(180deg,#07111a,#08131d)!important;color:#eef8ff!important;
}
:root[data-style="schematic-cyan"] header{background:#07111a!important;border-bottom:1px solid #163044!important}
:root[data-style="schematic-cyan"] .brand{
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;
  letter-spacing:.08em;color:#e6f7ff!important;
}
:root[data-style="schematic-cyan"] .brand span{color:#7fa6bc!important}
:root[data-style="schematic-cyan"] .stage{
  border-radius:10px!important;border-color:#1b3448!important;background-color:#0b1722!important;
  background-image:
    linear-gradient(#1b344838 1px,transparent 1px),
    linear-gradient(90deg,#1b344838 1px,transparent 1px),
    radial-gradient(#23455f 1px,transparent 1px)!important;
  background-size:22px 22px!important;color:#eef8ff!important;
}
:root[data-style="schematic-cyan"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#0e1e2d!important;border-color:#28506e!important;color:#eef8ff!important;
  box-shadow:0 0 0 1px #39c6ff18 inset!important;
}
:root[data-style="schematic-cyan"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){color:#ffffff!important}
:root[data-style="schematic-cyan"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#9fc2d6!important}
:root[data-style="schematic-cyan"] #cap{background:#08121b!important;border-top-color:#1b3448!important;color:#eef8ff!important}
:root[data-style="schematic-cyan"] #tx h2{
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;
  text-transform:uppercase;letter-spacing:.04em;color:#eef8ff!important;
}
:root[data-style="schematic-cyan"] #tx p{color:#9fc2d6!important}
:root[data-style="schematic-cyan"] footer{background:#07111a!important;border-top-color:#1b3448!important}
:root[data-style="schematic-cyan"] footer button{
  border-radius:6px!important;background:#0a1621!important;border-color:#23455f!important;color:#eef8ff!important;
}
:root[data-style="schematic-cyan"] #rail button{
  border-radius:6px!important;background:#0a1621!important;border-color:#1b3448!important;color:#8fb3c7!important;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;
}
:root[data-style="schematic-cyan"] #rail button.on{
  background:#39c6ff!important;border-color:#39c6ff!important;color:#041018!important;box-shadow:0 0 14px #39c6ff44!important;
}
:root[data-style="schematic-cyan"] #bub{background:#0b1722!important;border-color:#39c6ff!important;color:#eef8ff!important}
:root[data-style="schematic-cyan"] #bub:after{background:#0b1722!important;border-color:#39c6ff!important}
:root[data-style="schematic-cyan"] #bub :is(p,small,label,select,span){color:#b7d7e8!important}
:root[data-style="schematic-cyan"] #bub :is(input,select){
  background:#07111a!important;border-color:#23455f!important;color:#eef8ff!important;
}

:root[data-style="parchment-ledger"]{
  --bg:#f2e8d5!important; --fg:#2b2118!important; --mut:#6e5d4b!important;
  --card:#fffaf0!important; --line:#d5c1a1!important; --brand:#b4532a!important; --brand-fg:#ffffff!important;
  --callout-bg:#f4d8c8!important; --callout-fg:#3a1f12!important; --callout-border:#b4532a!important;
  color-scheme:light;
}
:root[data-style="parchment-ledger"] body{
  background:#f2e8d5!important;color:#2b2118!important;
  font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important;
}
:root[data-style="parchment-ledger"] header{background:#f2e8d5!important;border-bottom:1px solid #d5c1a1!important}
:root[data-style="parchment-ledger"] .brand{
  color:#2b2118!important;font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important;
}
:root[data-style="parchment-ledger"] .brand span{color:#6e5d4b!important;font-style:italic}
:root[data-style="parchment-ledger"] .stage{
  border-radius:20px!important;border-color:#d5c1a1!important;background-color:#fffaf0!important;
  background-image:radial-gradient(#d5c1a1 1px,transparent 1px)!important;background-size:24px 24px!important;
  color:#2b2118!important;
}
:root[data-style="parchment-ledger"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#fff5e6!important;border-color:#c9a87c!important;color:#2b2118!important;
}
:root[data-style="parchment-ledger"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){color:#2b2118!important}
:root[data-style="parchment-ledger"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#6e5d4b!important}
:root[data-style="parchment-ledger"] #cap{background:#f8eedc!important;border-top-color:#d5c1a1!important;color:#2b2118!important}
:root[data-style="parchment-ledger"] #tx h2{
  font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif!important;color:#2b2118!important;
}
:root[data-style="parchment-ledger"] #tx p{color:#6e5d4b!important}
:root[data-style="parchment-ledger"] footer{background:#f2e8d5!important;border-top-color:#d5c1a1!important}
:root[data-style="parchment-ledger"] footer button{
  border-radius:999px!important;background:#fffaf0!important;border-color:#d5c1a1!important;color:#2b2118!important;
}
:root[data-style="parchment-ledger"] #rail button{
  border-radius:999px!important;background:#fffaf0!important;border-color:#d5c1a1!important;color:#6e5d4b!important;
}
:root[data-style="parchment-ledger"] #rail button.on{background:#b4532a!important;border-color:#b4532a!important;color:#fff!important}
:root[data-style="parchment-ledger"] #bub{background:#fffaf0!important;border-color:#b4532a!important;color:#2b2118!important}
:root[data-style="parchment-ledger"] #bub:after{background:#fffaf0!important;border-color:#b4532a!important}
:root[data-style="parchment-ledger"] #bub :is(p,small,label,span){color:#5c4b3b!important}
:root[data-style="parchment-ledger"] #bub :is(input,select){
  background:#f8eedc!important;border-color:#d5c1a1!important;color:#2b2118!important;
}

:root[data-style="helvetica-dossier"]{
  --bg:#f8f6f1!important; --fg:#111111!important; --mut:#524e46!important;
  --card:#ffffff!important; --line:#cfc8ba!important; --brand:#c81e1e!important; --brand-fg:#ffffff!important;
  --callout-bg:#c81e1e!important; --callout-fg:#ffffff!important; --callout-border:#111111!important;
  color-scheme:light;
}
:root[data-style="helvetica-dossier"] body{
  background:#f8f6f1!important;color:#111!important;
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;
}
:root[data-style="helvetica-dossier"] header{background:#f8f6f1!important;border-bottom:2px solid #111!important}
:root[data-style="helvetica-dossier"] .brand{
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;font-weight:900;text-transform:uppercase;color:#111!important;
}
:root[data-style="helvetica-dossier"] .brand span{color:#524e46!important}
:root[data-style="helvetica-dossier"] .stage{
  border-radius:0!important;border:1px solid #cfc8ba!important;border-top:8px solid #111!important;
  background-color:#f8f6f1!important;background-image:none!important;color:#111!important;
}
:root[data-style="helvetica-dossier"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#ffffff!important;border:1px solid #111!important;border-radius:0!important;color:#111!important;
}
:root[data-style="helvetica-dossier"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;font-weight:900;color:#111!important;
}
:root[data-style="helvetica-dossier"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){
  font-family:Georgia,"Times New Roman",serif!important;color:#3c3831!important;
}
:root[data-style="helvetica-dossier"] #cap{background:#f3efe6!important;border-top:2px solid #111!important;color:#111!important}
:root[data-style="helvetica-dossier"] #tx h2{
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important;font-weight:900;color:#111!important;
}
:root[data-style="helvetica-dossier"] #tx p{font-family:Georgia,"Times New Roman",serif!important;color:#3c3831!important}
:root[data-style="helvetica-dossier"] footer{background:#f8f6f1!important;border-top:4px solid #c81e1e!important}
:root[data-style="helvetica-dossier"] footer button{
  border-radius:0!important;background:#fff!important;border:1px solid #111!important;color:#111!important;
}
:root[data-style="helvetica-dossier"] #rail button{
  border-radius:0!important;background:#fff!important;border:1px solid #111!important;color:#111!important;
  text-transform:uppercase;font-weight:700;
}
:root[data-style="helvetica-dossier"] #rail button.on{background:#c81e1e!important;border-color:#c81e1e!important;color:#fff!important}
:root[data-style="helvetica-dossier"] #bub{
  border-radius:0!important;background:#fff!important;border:2px solid #111!important;border-left:8px solid #c81e1e!important;color:#111!important;
}
:root[data-style="helvetica-dossier"] #bub:after{background:#fff!important;border-color:#111!important}
:root[data-style="helvetica-dossier"] #bub :is(p,small,label,span){color:#3c3831!important}
:root[data-style="helvetica-dossier"] #bub :is(input,select){
  border-radius:0!important;background:#f8f6f1!important;border:1px solid #111!important;color:#111!important;
}

:root[data-style="obsidian-slate"]{
  --bg:#070a0c!important; --fg:#f2fbff!important; --mut:#a3b8c2!important;
  --card:#10161a!important; --line:#223039!important; --brand:#ff6b2b!important; --brand-fg:#070a0c!important;
  --callout-bg:#16242b!important; --callout-fg:#eef8fc!important; --callout-border:#ff6b2b!important;
  color-scheme:dark;
}
:root[data-style="obsidian-slate"] body{
  background:radial-gradient(circle at 18% 0%,#12313a 0%,transparent 38%),linear-gradient(180deg,#070a0c,#050709)!important;
  color:#f2fbff!important;
}
:root[data-style="obsidian-slate"] header{background:#070a0c!important;border-bottom:1px solid #1d2a32!important}
:root[data-style="obsidian-slate"] .brand{color:#f2fbff!important}
:root[data-style="obsidian-slate"] .brand span{color:#93a8b2!important}
:root[data-style="obsidian-slate"] .stage{
  border-radius:12px!important;border-color:#1f2e37!important;border-top-color:#eaf5f955!important;
  background-color:#10161a!important;background-image:radial-gradient(#223039 1px,transparent 1px)!important;
  background-size:22px 22px!important;color:#f2fbff!important;
}
:root[data-style="obsidian-slate"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#131b20!important;border-color:#29404c!important;color:#f2fbff!important;
}
:root[data-style="obsidian-slate"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){color:#ffffff!important}
:root[data-style="obsidian-slate"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#a3b8c2!important}
:root[data-style="obsidian-slate"] #cap{background:#0a1013!important;border-top-color:#223039!important;color:#f2fbff!important}
:root[data-style="obsidian-slate"] #tx h2{color:#f2fbff!important}
:root[data-style="obsidian-slate"] #tx p{color:#a3b8c2!important}
:root[data-style="obsidian-slate"] footer{background:#070a0c!important;border-top-color:#223039!important}
:root[data-style="obsidian-slate"] footer button{
  border-radius:8px!important;background:#0b1114!important;border-color:#223039!important;color:#f2fbff!important;
}
:root[data-style="obsidian-slate"] #rail button{
  border-radius:8px!important;background:#0b1114!important;border-color:#223039!important;color:#93a8b2!important;
}
:root[data-style="obsidian-slate"] #rail button.on{background:#ff6b2b!important;border-color:#ff6b2b!important;color:#080b0d!important}
:root[data-style="obsidian-slate"] #bub{background:#10161a!important;border-color:#ff6b2b!important;color:#f2fbff!important}
:root[data-style="obsidian-slate"] #bub:after{background:#10161a!important;border-color:#ff6b2b!important}
:root[data-style="obsidian-slate"] #bub :is(p,small,label,span){color:#a3b8c2!important}
:root[data-style="obsidian-slate"] #bub :is(input,select){
  background:#070a0c!important;border-color:#223039!important;color:#f2fbff!important;
}

:root[data-style="sage-conservatory"]{
  --bg:#edf2ec!important; --fg:#182b20!important; --mut:#496153!important;
  --card:#f8fbf7!important; --line:#bfd1be!important; --brand:#2d6a4f!important; --brand-fg:#ffffff!important;
  --callout-bg:#dcebdc!important; --callout-fg:#143324!important; --callout-border:#2d6a4f!important;
  color-scheme:light;
}
:root[data-style="sage-conservatory"] body{background:#edf2ec!important;color:#182b20!important}
:root[data-style="sage-conservatory"] header{background:#edf2ec!important;border-bottom:1px solid #bfd1be!important}
:root[data-style="sage-conservatory"] .brand{color:#1b4332!important}
:root[data-style="sage-conservatory"] .brand span{color:#496153!important}
:root[data-style="sage-conservatory"] .stage{
  border-radius:18px!important;border-color:#bfd1be!important;background-color:#f8fbf7!important;
  background-image:radial-gradient(#bfd1be 1px,transparent 1px)!important;background-size:24px 24px!important;
  color:#182b20!important;
}
:root[data-style="sage-conservatory"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#f2f8f1!important;border-color:#a9c4a8!important;color:#182b20!important;
}
:root[data-style="sage-conservatory"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){
  font-family:Georgia,"Iowan Old Style",serif!important;color:#1b4332!important;
}
:root[data-style="sage-conservatory"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#496153!important}
:root[data-style="sage-conservatory"] #cap{background:#e6efe5!important;border-top-color:#bfd1be!important;color:#182b20!important}
:root[data-style="sage-conservatory"] #tx h2{font-family:Georgia,"Iowan Old Style",serif!important;color:#1b4332!important}
:root[data-style="sage-conservatory"] #tx p{color:#41594b!important}
:root[data-style="sage-conservatory"] footer{background:#edf2ec!important;border-top-color:#bfd1be!important}
:root[data-style="sage-conservatory"] footer button{
  border-radius:12px!important;background:#f8fbf7!important;border-color:#bfd1be!important;color:#182b20!important;
}
:root[data-style="sage-conservatory"] #rail button{
  border-radius:99px!important;background:#f8fbf7!important;border-color:#bfd1be!important;color:#41594b!important;
}
:root[data-style="sage-conservatory"] #rail button.on{background:#2d6a4f!important;border-color:#2d6a4f!important;color:#fff!important}
:root[data-style="sage-conservatory"] #bub{background:#f8fbf7!important;border-color:#2d6a4f!important;color:#182b20!important}
:root[data-style="sage-conservatory"] #bub:after{background:#f8fbf7!important;border-color:#2d6a4f!important}
:root[data-style="sage-conservatory"] #bub :is(p,small,label,span){color:#41594b!important}
:root[data-style="sage-conservatory"] #bub :is(input,select){
  background:#edf2ec!important;border-color:#bfd1be!important;color:#182b20!important;
}

:root[data-style="nocturne-amber"]{
  --bg:#12100d!important; --fg:#fbf4e6!important; --mut:#cbbba0!important;
  --card:#1c1711!important; --line:#403421!important; --brand:#f59e0b!important; --brand-fg:#12100d!important;
  --callout-bg:#2a1f0f!important; --callout-fg:#fdf3df!important; --callout-border:#f59e0b!important;
  color-scheme:dark;
}
:root[data-style="nocturne-amber"] body{
  background:radial-gradient(circle at 80% 0%,#2b200d 0%,transparent 42%),#12100d!important;color:#fbf4e6!important;
}
:root[data-style="nocturne-amber"] header{background:#12100d!important;border-bottom:1px solid #403421!important}
:root[data-style="nocturne-amber"] .brand{color:#f7d99e!important}
:root[data-style="nocturne-amber"] .brand span{color:#cbbba0!important}
:root[data-style="nocturne-amber"] .stage{
  border-radius:14px!important;border-color:#403421!important;background-color:#1c1711!important;
  background-image:radial-gradient(#403421 1px,transparent 1px)!important;background-size:22px 22px!important;
  color:#fbf4e6!important;
}
:root[data-style="nocturne-amber"] .stage :is(.card,.panel,.hero,.stat,.stat-card){
  background-color:#231c14!important;border-color:#594728!important;color:#fbf4e6!important;
}
:root[data-style="nocturne-amber"] .stage :is(h1,h2,h3,h4,strong,b,.stat-num,.stat-value){color:#fff8eb!important}
:root[data-style="nocturne-amber"] .stage :is(p,small,.muted,.sub,.stat-sub,.meta){color:#cbbba0!important}
:root[data-style="nocturne-amber"] #cap{background:#16130f!important;border-top-color:#403421!important;color:#fbf4e6!important}
:root[data-style="nocturne-amber"] #tx h2{color:#fbf4e6!important}
:root[data-style="nocturne-amber"] #tx p{color:#cbbba0!important}
:root[data-style="nocturne-amber"] footer{background:#12100d!important;border-top-color:#403421!important}
:root[data-style="nocturne-amber"] footer button{
  border-radius:10px!important;background:#1c1711!important;border-color:#403421!important;color:#fbf4e6!important;
}
:root[data-style="nocturne-amber"] #rail button{
  border-radius:8px!important;background:#1c1711!important;border-color:#403421!important;color:#cbbba0!important;
}
:root[data-style="nocturne-amber"] #rail button.on{background:#f59e0b!important;border-color:#f59e0b!important;color:#12100d!important}
:root[data-style="nocturne-amber"] #bub{background:#1c1711!important;border-color:#f59e0b!important;color:#fbf4e6!important}
:root[data-style="nocturne-amber"] #bub:after{background:#1c1711!important;border-color:#f59e0b!important}
:root[data-style="nocturne-amber"] #bub :is(p,small,label,span){color:#cbbba0!important}
:root[data-style="nocturne-amber"] #bub :is(input,select){
  background:#12100d!important;border-color:#403421!important;color:#fbf4e6!important;
}

/* Caption panel (#tx): the real markup is div.pw ("In plain words"), ul>li bullets and span.k, all inside #cap, not .stage. */
:root[data-style="archive-classic"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:1px solid var(--callout-border)!important;border-radius:12px!important}
:root[data-style="archive-classic"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="archive-classic"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="archive-classic"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="archive-classic"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:12px!important}
:root[data-style="schematic-cyan"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:1px solid var(--callout-border)!important;border-radius:6px!important}
:root[data-style="schematic-cyan"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="schematic-cyan"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="schematic-cyan"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="schematic-cyan"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:6px!important}
:root[data-style="parchment-ledger"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:0!important;border-left:4px solid var(--callout-border)!important;border-radius:12px!important}
:root[data-style="parchment-ledger"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="parchment-ledger"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="parchment-ledger"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="parchment-ledger"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:12px!important}
:root[data-style="helvetica-dossier"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:2px solid #111!important;border-radius:0!important}
:root[data-style="helvetica-dossier"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="helvetica-dossier"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="helvetica-dossier"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="helvetica-dossier"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:0!important}
:root[data-style="obsidian-slate"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:0!important;border-left:4px solid var(--callout-border)!important;border-radius:8px!important}
:root[data-style="obsidian-slate"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="obsidian-slate"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="obsidian-slate"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="obsidian-slate"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:8px!important}
:root[data-style="sage-conservatory"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:0!important;border-left:4px solid var(--callout-border)!important;border-radius:12px!important}
:root[data-style="sage-conservatory"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="sage-conservatory"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="sage-conservatory"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="sage-conservatory"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:12px!important}
:root[data-style="nocturne-amber"] #tx .pw{background:var(--callout-bg)!important;color:var(--callout-fg)!important;border:0!important;border-left:4px solid var(--callout-border)!important;border-radius:10px!important}
:root[data-style="nocturne-amber"] #tx .pw b{color:var(--callout-fg)!important;opacity:.75}
:root[data-style="nocturne-amber"] #tx .pw.hi{background:var(--brand)!important;color:var(--brand-fg)!important;border-color:var(--brand)!important}
:root[data-style="nocturne-amber"] #tx .pw.hi b{color:var(--brand-fg)!important}
:root[data-style="nocturne-amber"] #tx ul{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:10px!important}
/* Kicker pill follows the theme text colour (the page skin hard-codes black) */
:root[data-style="blueprint"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="editorial"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="swiss"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="mate"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="botanical"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="amber"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="fog"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="riso"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="receipt"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="chalk"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="dmg"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="archive-classic"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="schematic-cyan"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="parchment-ledger"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="helvetica-dossier"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="obsidian-slate"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="sage-conservatory"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
:root[data-style="nocturne-amber"] #tx .k{color:var(--fg)!important;border-color:var(--fg)!important}
`;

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
    const group = summary?.parentElement;
    if (!summary || !group || group.querySelector('.cfg-download')) return;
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
    group.insertBefore(download, summary.nextSibling);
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

  function isPanelEnabled(key) {
    const panels = window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.panels;
    return !panels || panels[key] !== false;
  }

  function ensureSidebar() {
    addStyles();
    let side = document.querySelector('#cfg-side');
    if (!side) createSidebar();
    side = document.querySelector('#cfg-side');
    const cfgBtn = document.querySelector('#cfg-btn');
    if (cfgBtn && !isPanelEnabled('timing')) {
      cfgBtn.hidden = true;
      cfgBtn.style.display = 'none';
    }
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
    const fieldKey = `${kind}-${key}`.replace(/[^a-z0-9_-]+/gi,'-').toLowerCase();
    duration.id = `cfg-duration-${fieldKey}`;
    duration.name = duration.id;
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
    textarea.id = `cfg-text-${fieldKey}`;
    textarea.name = textarea.id;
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
    file.id = `cfg-file-${fieldKey}`;
    file.name = file.id;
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
  initCharAnimManager();
  initCfgResize();
  initCaptions();
  initBubble();
  initTranscriptPanel();
  initActorPanel();
  initViolationsPanel();
  initDossierPanel(); // before the law panel, so Escape closes dossiers first
  initLawPanel();
  initThemePanel();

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
      // Pages whose questions are a <select> inside #qc (Los Bronces) report the picked question here.
      document.querySelector('#qc')?.addEventListener('change', e => {
        const sel = e.target instanceof HTMLSelectElement ? e.target : null;
        const o = sel && sel.selectedOptions && sel.selectedOptions[0];
        const matched = o && o.value ? QA.find(item => String(item.id) === o.value || item.q === o.textContent) : null;
        if (matched) {
          activeQa = matched;
          qaNoteBtn.hidden = false;
          qaScopeBtn.hidden = false;
        }
      }, true);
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
    const beatCues = (states.beats && typeof states.beats === 'object') ? states.beats : {};
    const qaPoses = (states.qaPoses && typeof states.qaPoses === 'object') ? states.qaPoses : {};
    const qaSequences = (states.qaSequences && typeof states.qaSequences === 'object') ? states.qaSequences : {};
    const systemPoses = (states.systemPoses && typeof states.systemPoses === 'object') ? states.systemPoses : {};
    const systemSequences = (states.systemSequences && typeof states.systemSequences === 'object') ? states.systemSequences : {};
    const transitionFile = states.transition || '';
    let hasStoryCues = Object.keys(beatCues).length > 0;
    const allFiles = new Set([
      ...(states.idle || []),
      ...(states.idleAlt || []),
      ...(states.talk || []),
      transitionFile,
      ...((states.poses || []).map(p => p.file)),
      ...Object.values(states.expressions || {}).flat(),
      ...Object.values(beatCues).flatMap(b => [b && b.primary, b && b.swap, ...((b && Array.isArray(b.sequence)) ? b.sequence : [])]),
      ...Object.values(qaPoses),
      ...Object.values(qaSequences).flat(),
      ...Object.values(systemPoses),
      ...Object.values(systemSequences).flat()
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
    let poseOverrides = Object.create(null);
    let defaultPoseFile = '';
    let poseSelectEl = null;
    let poseStatusEl = null;
    const poseList = Array.isArray(states.poses) ? states.poses : [];
    const hasServer = Boolean(cfg.page && cfg.character);
    const localPoseKey = `explainer-poses.v1:${pagePath}:${cfg.character || 'default'}`;
    const localPoseConfigsKey = `explainer-pose-configs.v1:${pagePath}:${cfg.character || 'default'}`;

    const slotKey = `explainer-pose-slots.v1:${pagePath}:${cfg.character || 'default'}`;
    let slots = {};
    try { slots = JSON.parse(localStorage.getItem(slotKey) || '{}') || {}; } catch {}
    let previewFile = '';
    let previewUntil = 0;
    const saveSlots = () => { try { localStorage.setItem(slotKey, JSON.stringify(slots)); return true; } catch { return false; } };

    function baseSequence(clip) {
      const [kind, ...rest] = clip.split('/');
      const id = rest.join('/');
      if (kind === 'qa') return qaSequences[id] || (qaPoses[id] ? [qaPoses[id]] : []);
      if (kind === 'system') return systemSequences[id] || (systemPoses[id] ? [systemPoses[id]] : []);
      const idx = Number(id);
      const cue = beatCueFor(idx);
      if (!cue) return [];
      return Array.isArray(cue.sequence) && cue.sequence.length ? cue.sequence : [cue.primary].filter(Boolean);
    }

    function sequenceFor(clip) {
      const picks = slots[clip] || {};
      return baseSequence(clip).map((file, i) => (picks[i] && allFiles.has(picks[i]) ? picks[i] : file));
    }

    function loadLocalPoses() {
      try {
        const raw = JSON.parse(localStorage.getItem(localPoseKey) || '{}');
        return raw && typeof raw === 'object' ? raw : {};
      } catch {
        return {};
      }
    }

    function saveLocalPoses(obj) {
      try { localStorage.setItem(localPoseKey, JSON.stringify(obj)); } catch {}
    }

    async function fetchPoseOverrides() {
      if (!hasServer) {
        poseOverrides = loadLocalPoses();
        syncPoseDropdown(getBeatIdx());
        return;
      }
      try {
        const res = await fetch(`/api/poses?page=${encodeURIComponent(cfg.page)}&character=${encodeURIComponent(cfg.character)}`);
        if (!res.ok) throw new Error('Failed to load poses');
        const data = await res.json();
        poseOverrides = (data && data.poses && typeof data.poses === 'object') ? data.poses : {};
      } catch (err) {
        console.error('Could not load saved beat poses:', err);
        poseOverrides = loadLocalPoses();
      }
      lastBeatIdx = -1;
      syncPoseDropdown(getBeatIdx());
      window.dispatchEvent(new CustomEvent('explainer:poses-updated', { detail: { poses: poseOverrides } }));
    }

    async function persistPoseOverride(idx, file) {
      const key = String(idx);
      if (file) poseOverrides[key] = file;
      else delete poseOverrides[key];
      beatPoseFile = pickBeatPose(idx);
      if (file) applyFrame(file);
      if (!hasServer) {
        saveLocalPoses(poseOverrides);
        if (poseStatusEl) { poseStatusEl.classList.remove('err'); poseStatusEl.textContent = 'Saved locally'; }
        return;
      }
      if (poseStatusEl) { poseStatusEl.classList.remove('err'); poseStatusEl.textContent = 'Saving…'; }
      try {
        const res = await fetch('/api/poses', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({page: cfg.page, character: cfg.character, beatIndex: idx, pose: file || null})
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Save failed (${res.status})`);
        poseOverrides = (data && data.poses && typeof data.poses === 'object') ? data.poses : poseOverrides;
        if (poseStatusEl) { poseStatusEl.classList.remove('err'); poseStatusEl.textContent = 'Saved'; }
      } catch (err) {
        saveLocalPoses(poseOverrides);
        if (poseStatusEl) { poseStatusEl.classList.add('err'); poseStatusEl.textContent = 'Error'; }
        console.error('Could not save beat pose:', err);
      }
    }

    function syncPoseDropdown(idx) {
      if (!poseSelectEl) return;
      poseSelectEl.value = poseOverrides[String(idx)] || '';
      if (poseStatusEl) poseStatusEl.textContent = '';
    }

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

    function beatCueFor(idx) {
      if (!hasStoryCues) return null;
      const key = storyKey(idx).replace(/^beats\//, '');
      if (beatCues[key]) return beatCues[key];
      const byIdx = Object.values(beatCues).find(b => b && b.index === idx);
      return byIdx || null;
    }

    function narrationProgress() {
      const ty = document.querySelector('#ty')?.textContent || '';
      const gh = document.querySelector('#gh')?.textContent || '';
      const total = ty.length + gh.length;
      if (total > 0) return Math.min(0.999, Math.max(0, ty.length / total));
      return 0;
    }

    function pickFromSequence(seq) {
      if (!Array.isArray(seq) || !seq.length) return '';
      const valid = seq.filter(f => f && allFiles.has(f));
      if (!valid.length) return '';
      const idx = Math.min(valid.length - 1, Math.floor(narrationProgress() * valid.length));
      return valid[idx];
    }

    function contextualPoseForBubble() {
      const ty = document.querySelector('#ty')?.textContent || '';
      const gh = document.querySelector('#gh')?.textContent || '';
      const full = (ty + gh).trim();
      if (!full) return null;
      if (full.includes('Do you have a question?')) {
        return pickFromSequence(sequenceFor('system/ask-prompt')) || systemPoses['ask-prompt'] || null;
      }
      if (full.includes('Try one of these')) {
        return pickFromSequence(sequenceFor('system/not-found')) || systemPoses['not-found'] || null;
      }
      if (full.includes('Let me think')) {
        return pickFromSequence(sequenceFor('system/thinking')) || systemPoses['thinking'] || null;
      }
      if (QA.length && (Object.keys(qaPoses).length || Object.keys(qaSequences).length)) {
        const matched = QA.find(q => q && q.a && q.a.trim() === full);
        if (matched) {
          return pickFromSequence(sequenceFor(`qa/${matched.id}`)) || qaPoses[matched.id] || null;
        }
      }
      return null;
    }

    function pickBeatPose(idx) {
      const override = poseOverrides[String(idx)];
      if (override && allFiles.has(override)) return override;
      if (defaultPoseFile && allFiles.has(defaultPoseFile)) return defaultPoseFile;
      const cue = beatCueFor(idx);
      const first = sequenceFor(`beats/${idx}`)[0] || (cue && cue.primary);
      if (first && allFiles.has(first)) return first;
      const item = M[idx];
      const expr = item && item.length > 8 ? String(item[8] || '').toLowerCase() : '';
      const exprPool = expr && states.expressions && Array.isArray(states.expressions[expr]) ? states.expressions[expr] : null;
      if (exprPool && exprPool.length) return exprPool[idx % exprPool.length];
      if (Array.isArray(states.poses) && states.poses.length) return states.poses[idx % states.poses.length].file;
      return idleFrames[0] || '';
    }

    let lastFlip = false;
    function applyFrame(file, flipX = false) {
      if (!file) return;
      const av = document.querySelector('#av');
      if (!av) return;
      let img = av.querySelector('img.fb');
      if (!img) {
        img = document.createElement('img');
        img.className = 'fb';
        img.alt = cfg.character || 'Guide';
        av.appendChild(img);
      }
      if (flipX !== lastFlip) {
        img.style.transform = flipX ? 'scaleX(-1)' : '';
        lastFlip = flipX;
      }
      if (file === lastFile) return;
      img.style.objectFit = 'contain';
      img.style.objectPosition = '50% 100%';
      img.src = poseBase + file;
      lastFile = file;
    }

    const semanticBuckets = (() => {
      const findByNames = names => names.map(n => poseList.find(p => String(p.name || '').toLowerCase() === n)?.file).filter(f => f && allFiles.has(f));
      const exprFiles = expr => (states.expressions && Array.isArray(states.expressions[expr]) ? states.expressions[expr] : []).filter(f => allFiles.has(f));
      const uniq = arr => Array.from(new Set(arr.filter(Boolean)));
      return {
        point: uniq([...findByNames(['point-up', 'dates', 'priorities', 'waves']), ...talkFrames]),
        present: uniq([...findByNames(['present', 'talking', 'big-picture', 'deliverables', 'the-role']), ...talkFrames]),
        notes: uniq([...findByNames(['notes', 'requirements', 'the-act', 'the-loop']), ...talkFrames]),
        think: uniq([...findByNames(['listening', 'pinch']), ...exprFiles('think')]),
        alert: uniq([...findByNames(['alb', 'zoom-in-2027', 'pinch']), ...exprFiles('surprised')]),
        caution: uniq([...findByNames(['stop', 'abs-llsp', 'complaints']), ...exprFiles('sad'), ...exprFiles('angry')]),
        happy: uniq([...findByNames(['hands-clasped', 'verdict', 'the-role', 'present']), ...exprFiles('happy')])
      };
    })();

    const NARRATION_CUES = [
      { bucket: 'caution', re: /\b(stop|defer|deferred|wait|pause|hold|stall|delay|risk|suspend|withdraw|sanction|complaint|complaints)\b/i },
      { bucket: 'think', re: /(\?|\b(ask|question|questions|confirm|unclear|which|how much|wonder|check|verify)\b)/i },
      { bucket: 'notes', re: /\b(act|rule|rules|section|sections|requirement|requirements|trace|traceable|process|map|maps|document|documents|report|specification|log|logs|record|records|ssi|slcc|foi)\b/i },
      { bucket: 'point', re: /\b(2025|2026|2027|2030|first|stage|staged|phase|phases|wave|waves|day one|seven|three|1,200|date|dates|timeline)\b/i },
      { bucket: 'happy', re: /\b(hello|welcome|protect|protection|stronger|faster|ready|conclude|clear|aim|aims|trust|quality|happy)\b/i },
      { bucket: 'present', re: /\b(role|overview|whole|tour|produce|outputs|programme|society|regulator|business)\b/i }
    ];

    let dynamicTalkFile = '';
    let dynamicTalkUntil = 0;
    let dynamicStep = 0;

    function pickNarrationPose(now, idx, cue, basePose) {
      const spoken = String(tyElText() || '');
      const recent = spoken.slice(-75);
      if (now < dynamicTalkUntil && dynamicTalkFile && allFiles.has(dynamicTalkFile)) {
        return dynamicTalkFile;
      }
      let pool = [];
      for (const rule of NARRATION_CUES) {
        if (rule.re.test(recent) && semanticBuckets[rule.bucket]?.length) {
          pool = semanticBuckets[rule.bucket];
          break;
        }
      }
      if (!pool.length) {
        pool = [basePose, ...talkFrames, ...semanticBuckets.present, ...semanticBuckets.point].filter(f => f && allFiles.has(f));
      }
      const uniquePool = Array.from(new Set(pool));
      if (!uniquePool.length) return basePose || idleFrames[0];
      // Alternate between primary beat pose and dynamic gesture/talk poses so each beat has multiple poses.
      const cycle = basePose && !uniquePool.includes(basePose) ? [basePose, ...uniquePool] : uniquePool;
      let chosen = cycle[dynamicStep % cycle.length];
      if (chosen === dynamicTalkFile && cycle.length > 1) {
        chosen = cycle[(dynamicStep + 1) % cycle.length];
      }
      dynamicStep += 1;
      dynamicTalkFile = chosen;
      dynamicTalkUntil = now + 1150;
      return chosen;
    }

    function tyElText() {
      return document.querySelector('#ty')?.textContent || '';
    }

    function tickPose(now) {
      const idx = getBeatIdx();
      if (idx !== lastBeatIdx) {
        lastBeatIdx = idx;
        beatPoseFile = pickBeatPose(idx);
        dynamicTalkFile = '';
        dynamicTalkUntil = 0;
        dynamicStep = 0;
        syncPoseDropdown(idx);
      }
      const override = poseOverrides[String(idx)];
      const gd = document.querySelector('#gd');
      const ty = document.querySelector('#ty');
      const gh = document.querySelector('#gh');
      const isWalking = Boolean(gd && gd.classList.contains('walk'));
      const isTalking = Boolean(gd && gd.classList.contains('talk') && gh && gh.textContent && gh.textContent.length > 0);
      if (previewFile && now < previewUntil) {
        applyFrame(previewFile, false);
      } else if (override && allFiles.has(override)) {
        applyFrame(override, false);
      } else if (isWalking && transitionFile && allFiles.has(transitionFile)) {
        const flip = Boolean(gd && gd.classList.contains('side-l'));
        applyFrame(transitionFile, flip);
      } else {
        const ctxPose = contextualPoseForBubble();
        if (ctxPose && allFiles.has(ctxPose)) {
          applyFrame(ctxPose, false);
        } else {
          const cue = beatCueFor(idx);
          const basePose = sequenceFor(`beats/${idx}`)[0] || beatPoseFile || idleFrames[0];
          if (cue && cue.swapCue && cue.swap && allFiles.has(cue.swap)) {
            const spoken = String(ty ? ty.textContent : '').toLowerCase();
            if (spoken.includes(String(cue.swapCue).toLowerCase())) {
              applyFrame(cue.swap, false);
              requestAnimationFrame(tickPose);
              return;
            }
          }
          if (isTalking) {
            const seqPose = pickFromSequence(sequenceFor(`beats/${idx}`));
            applyFrame(seqPose || pickNarrationPose(now, idx, cue, basePose), false);
          } else if (idleAltFrames.length && now >= nextAltAt) {
            altUntil = now + 900;
            nextAltAt = now + 5000 + Math.random() * 4000;
            applyFrame(idleAltFrames[Math.floor(Math.random() * idleAltFrames.length)], false);
          } else if (now < altUntil) {
            // Hold idle-alt frame briefly
          } else {
            applyFrame(basePose, false);
          }
        }
      }
      requestAnimationFrame(tickPose);
    }

    fetchPoseOverrides();
    requestAnimationFrame(tickPose);

    window.POSE_SPRITE_CONTROL = {
      states,
      allFiles,
      localPoseConfigsKey,
      getBeatIdx,
      getBeatSequence: idx => {
        const cue = beatCueFor(idx);
        return cue && Array.isArray(cue.sequence) ? [...cue.sequence] : [];
      },
      getOverrides: () => ({ ...poseOverrides }),
      getDefaultPose: () => defaultPoseFile,
      getSlots: () => JSON.parse(JSON.stringify(slots)),
      getBaseSequence: clip => [...baseSequence(clip)],
      getSequence: clip => [...sequenceFor(clip)],
      preview: file => {
        if (!allFiles.has(file)) return;
        previewFile = file;
        previewUntil = performance.now() + 2500;
      },
      setSlot: (clip, i, file) => {
        const picks = { ...(slots[clip] || {}) };
        if (file && file !== baseSequence(clip)[i]) picks[i] = file;
        else delete picks[i];
        if (Object.keys(picks).length) slots[clip] = picks;
        else delete slots[clip];
        lastBeatIdx = -1;
        return saveSlots();
      },
      setAllSlots: next => {
        slots = next && typeof next === 'object' ? JSON.parse(JSON.stringify(next)) : {};
        lastBeatIdx = -1;
        saveSlots();
      },
      setDefaultPose: file => {
        defaultPoseFile = (file && allFiles.has(file)) ? file : '';
        lastBeatIdx = -1;
        beatPoseFile = pickBeatPose(getBeatIdx());
      },
      setBeatPose: (idx, file) => persistPoseOverride(idx, file),
      setAnimationSequences: async ({ beats: newBeats, qa: newQa, system: newSystem }) => {
        if (newBeats && typeof newBeats === 'object') {
          for (const [bKey, bVal] of Object.entries(newBeats)) {
            beatCues[bKey] = bVal;
          }
          hasStoryCues = Object.keys(beatCues).length > 0;
        }
        if (newQa && typeof newQa === 'object') {
          for (const [qKey, seq] of Object.entries(newQa)) {
            if (Array.isArray(seq) && seq.length) {
              qaSequences[qKey] = seq;
              qaPoses[qKey] = seq[0];
            }
          }
        }
        if (newSystem && typeof newSystem === 'object') {
          for (const [sKey, seq] of Object.entries(newSystem)) {
            if (Array.isArray(seq) && seq.length) {
              systemSequences[sKey] = seq;
              systemPoses[sKey] = seq[0];
            }
          }
        }
        poseOverrides = Object.create(null);
        slots = {};
        saveSlots();
        lastBeatIdx = -1;
        beatPoseFile = pickBeatPose(getBeatIdx());
        syncPoseDropdown(getBeatIdx());
        if (hasServer) {
          try {
            await fetch('/api/poses', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ page: cfg.page, character: cfg.character, poses: {} })
            });
          } catch {}
        } else {
          saveLocalPoses({});
        }
        window.dispatchEvent(new CustomEvent('explainer:poses-updated', { detail: { poses: poseOverrides } }));
      },
      setAllBeatPoses: async (newMap) => {
        const clean = Object.create(null);
        for (const [k, v] of Object.entries(newMap || {})) {
          if (v && allFiles.has(v)) clean[String(k)] = v;
        }
        poseOverrides = clean;
        lastBeatIdx = -1;
        beatPoseFile = pickBeatPose(getBeatIdx());
        syncPoseDropdown(getBeatIdx());
        if (hasServer) {
          try {
            const res = await fetch('/api/poses', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ page: cfg.page, character: cfg.character, poses: clean })
            });
            if (res.ok) {
              const data = await res.json();
              if (data && data.poses && typeof data.poses === 'object') poseOverrides = data.poses;
            }
          } catch (err) {
            saveLocalPoses(poseOverrides);
            console.error('Could not save imported poses:', err);
          }
        } else {
          saveLocalPoses(poseOverrides);
        }
        window.dispatchEvent(new CustomEvent('explainer:poses-updated', { detail: { poses: poseOverrides } }));
        return { ...poseOverrides };
      }
    };
  }

  function initCaptions() {
    const stage = document.querySelector('#pf');
    const textBtn = document.querySelector('#tg');
    const gd = document.querySelector('#gd');
    const bub = document.querySelector('#bub');
    const ty = document.querySelector('#ty');
    const gh = document.querySelector('#gh');
    if (!stage || !textBtn || !gd || !bub || !ty || !gh || document.querySelector('#cc')) return;

    const key = 'atlas.captions';
    // Phones start with captions on, so the speech bubble does not cover the picture.
    // A choice the person has made is always kept.
    const phone = matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 600px)').matches;
    let on = phone;
    try { const stored = localStorage.getItem(key); if (stored !== null) on = stored === '1'; } catch {}

    const btn = document.createElement('button');
    btn.id = 'cc';
    btn.type = 'button';
    btn.title = 'One-line captions instead of the speech bubble (C)';
    textBtn.after(btn);

    const line = document.createElement('div');
    line.id = 'cc-line';
    line.setAttribute('aria-hidden', 'true'); // the bubble is already announced to screen readers
    stage.appendChild(line);

    const paint = () => {
      btn.textContent = on ? 'Captions on' : 'Captions off';
      btn.setAttribute('aria-pressed', String(on));
      document.body.classList.toggle('cc-on', on);
      if (!on) document.body.classList.remove('cc-peek');
      const check = document.querySelector('#cfg-captions [data-on]');
      if (check) check.checked = on;
    };
    const toggle = () => {
      on = !on;
      try { localStorage.setItem(key, on ? '1' : '0'); } catch {}
      paint();
      window.dispatchEvent(new Event('resize'));
    };
    btn.onclick = toggle;
    document.addEventListener('keydown', e => {
      if (e.key !== 'c' && e.key !== 'C') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
      toggle();
    });

    // clicking the character brings the bubble back for that line
    let downAt = null;
    gd.addEventListener('pointerdown', e => { downAt = e.button === 0 && e.target.closest('#av') ? [e.clientX, e.clientY] : null; }, true);
    gd.addEventListener('pointerup', e => {
      if (on && downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 5) document.body.classList.add('cc-peek');
      downAt = null;
    }, true);
    document.querySelector('#pl')?.addEventListener('click', () => document.body.classList.remove('cc-peek'));

    // split the narration into chunks that each fit on one line
    const measure = document.createElement('canvas').getContext('2d');
    let chunks = [];
    let chunkText = '';
    let chunkWidth = 0;
    function layout(text, width) {
      const style = getComputedStyle(line);
      measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      chunks = [];
      let words = [];
      for (const m of text.matchAll(/\S+/g)) {
        const next = [...words.map(w => w.text), m[0]].join(' ');
        if (words.length && ((prefs.words && words.length >= prefs.words) || measure.measureText(next).width + words.length * 4 > width)) {
          chunks.push(words);
          words = [];
        }
        words.push({ text: m[0], start: m.index });
        // end a line early at a full stop, so sentences do not run together
        if (/[.!?…]$/.test(m[0]) && measure.measureText(words.map(w => w.text).join(' ')).width > width * 0.5) {
          chunks.push(words);
          words = [];
        }
      }
      if (words.length) chunks.push(words);
      chunkText = text;
      chunkWidth = width;
    }

    let shownChunk = null;
    let doneAt = 0;
    function tick(now) {
      requestAnimationFrame(tick);
      if (!bub.classList.contains('on')) document.body.classList.remove('cc-peek');
      const typed = ty.textContent.length;
      const text = ty.textContent + gh.textContent;
      if (gh.textContent) doneAt = 0;
      else if (!doneAt) doneAt = now;
      const visible = on && text && typed && gd.classList.contains('talk') && !bub.classList.contains('ask')
        && !document.body.classList.contains('cc-peek') && (!doneAt || now - doneAt < 1800);
      line.classList.toggle('show', Boolean(visible));
      if (!visible) return;

      const width = Math.min(stage.clientWidth * 0.8, 920) - 36;
      if (text !== chunkText || width !== chunkWidth) { layout(text, width); shownChunk = null; }
      let chunk = chunks[0];
      let current = null;
      for (const c of chunks) {
        for (const w of c) {
          if (w.start >= typed) break;
          chunk = c;
          current = w;
        }
      }
      if (!chunk) return;
      if (chunk !== shownChunk) {
        shownChunk = chunk;
        line.replaceChildren(...chunk.flatMap((w, i) => {
          const span = document.createElement('span');
          span.textContent = w.text;
          return i ? [' ', span] : [span];
        }));
      }
      const spans = line.querySelectorAll('span');
      chunk.forEach((w, i) => spans[i].classList.toggle('now', w === current));
    }

    /* ---- caption settings, in the narration side panel ---- */
    const styleKey = 'atlas.captions.style';
    const FONTS = {
      system: ['System', 'system-ui,sans-serif'],
      sans: ['Arial', 'Arial,Helvetica,sans-serif'],
      readable: ['Verdana', 'Verdana,Geneva,sans-serif'],
      serif: ['Georgia (serif)', 'Georgia,"Times New Roman",serif'],
      mono: ['Monospace', 'ui-monospace,Menlo,Consolas,monospace']
    };
    const DEFAULTS = { font: 'system', size: phone ? 14 : 18, color: '', highlight: '', background: '', words: 0, box: true };
    let prefs = { ...DEFAULTS };
    try { prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(styleKey)) }; } catch {}

    let box = null;
    function applyStyle() {
      line.style.fontFamily = (FONTS[prefs.font] || FONTS.system)[1];
      line.style.fontSize = prefs.size + 'px';
      line.style.color = prefs.color;
      line.style.background = prefs.box ? prefs.background : 'transparent';
      line.style.borderColor = prefs.box ? '' : 'transparent';
      // without the box, a soft halo keeps the words readable over the picture
      line.style.textShadow = prefs.box ? '' : '0 0 3px var(--card,#fff), 0 0 6px var(--card,#fff)';
      if (prefs.highlight) line.style.setProperty('--cc-hl', prefs.highlight);
      else line.style.removeProperty('--cc-hl');
      document.body.style.setProperty('--cc-h', Math.max(48, Math.round(prefs.size * 1.5) + 21) + 'px');
      chunkText = ''; // split the narration again with the new settings
      if (!box) return;
      const sample = box.querySelector('.cc-sample');
      for (const p of ['fontFamily', 'fontSize', 'color', 'background', 'borderColor', 'textShadow']) sample.style[p] = line.style[p];
      box.querySelector('[data-box]').checked = prefs.box;
      box.querySelector('[data-k="background"]').disabled = !prefs.box;
      sample.querySelector('b').style.background = prefs.highlight || '';
      box.querySelector('[data-out="size"]').textContent = prefs.size + ' px';
      box.querySelector('[data-out="words"]').textContent = prefs.words ? `up to ${prefs.words} words` : 'fit the line';
      box.querySelectorAll('[data-k]').forEach(el => {
        const k = el.dataset.k;
        el.value = prefs[k] || (el.type === 'color' ? el.dataset.fallback : prefs[k]);
      });
    }
    function save() {
      try { localStorage.setItem(styleKey, JSON.stringify(prefs)); } catch {}
      applyStyle();
      window.dispatchEvent(new Event('resize'));
    }

    const side = document.querySelector('#cfg-side');
    if (side) {
      box = document.createElement('details');
      box.className = 'cfg-track-group';
      box.id = 'cfg-captions';
      const colour = (k, label, fallback) => `<label>${label}<input type="color" data-k="${k}" data-fallback="${fallback}"></label>`;
      box.innerHTML = `<summary>Captions</summary><div class="cc-cfg">
        <label class="cc-row"><input type="checkbox" data-on> Show captions</label>
        <div class="cc-sample">This is how <b>captions</b> look</div>
        <label class="cc-row"><input type="checkbox" data-box> Outline and background</label>
        <label>Font<select data-k="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}">${f[0]}</option>`).join('')}</select></label>
        <label><span>Size: <span data-out="size"></span></span><input type="range" data-k="size" min="12" max="36" step="1"></label>
        <div class="cc-colours">${colour('color', 'Text', '#000000')}${colour('highlight', 'Spoken word', '#1565c0')}${colour('background', 'Background', '#ffffff')}</div>
        <label><span>Length: <span data-out="words"></span></span><input type="range" data-k="words" min="0" max="20" step="1"></label>
        <button type="button" class="cfg-rst">Reset captions</button></div>`;
      const css = document.createElement('style');
      css.textContent = `#cfg-captions{flex:none}.cc-cfg{display:grid;gap:10px;padding:10px;font:600 12px system-ui}
.cc-cfg label{display:grid;gap:5px}.cc-cfg .cc-row{display:flex;align-items:center;gap:8px}
.cc-cfg select{border:1px solid var(--line);background:var(--bg);color:var(--fg);border-radius:8px;padding:6px 8px;font:600 12px system-ui}
.cc-cfg input[type=range]{width:100%;accent-color:var(--c)}
.cc-colours{display:flex;gap:12px}.cc-colours input{width:48px;height:28px;padding:0;border:1px solid var(--line);background:none;cursor:pointer}
.cc-sample{overflow:hidden;white-space:nowrap;text-align:center;border:1px solid var(--line);border-radius:99px;padding:6px 12px;background:var(--card);color:var(--fg);line-height:1.5}
.cc-sample b{font:inherit;background:var(--c,#000);color:#fff;border-radius:4px;padding:1px 3px}
#cc-line span.now{background:var(--cc-hl,var(--c,#000))}`;
      document.head.appendChild(css);
      const before = side.querySelector('#cfg-story-tracks') || side.querySelector('.cfg-foot');
      if (before) before.before(box); else side.appendChild(box);
      box.addEventListener('input', e => {
        const k = e.target.dataset.k;
        if (!k) return;
        prefs[k] = e.target.type === 'range' ? Number(e.target.value) : e.target.value;
        save();
      });
      box.querySelector('[data-box]').onchange = e => { prefs.box = e.target.checked; save(); };
      box.querySelector('[data-on]').onchange = e => { if (e.target.checked !== on) toggle(); };
      box.querySelector('.cfg-rst').onclick = () => { prefs = { ...DEFAULTS }; save(); };
      // keys used on these controls should not move the story
      box.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });
    }

    applyStyle();
    paint();
    requestAnimationFrame(tick);
  }

  // Speech bubble: keeps clear of the character at any size, and has its own settings.
  function initBubble() {
    const stage = document.querySelector('#pf'), gd = document.querySelector('#gd');
    const av = document.querySelector('#av'), bub = document.querySelector('#bub');
    if (!stage || !gd || !av || !bub || typeof window.placeBub !== 'function') return;

    /* ---- position: worked out from the character's scaled size ---- */
    const original = window.placeBub;
    function place() {
      original(); // keeps the page's own handling of the hover hint
      const scale = parseFloat((/scale\(([\d.]+)/.exec(av.style.transform) || [])[1]) || 1;
      let gl, gt;
      const at = /translate\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(gd.style.transform);
      if (at) { gl = +at[1]; gt = +at[2]; } else return;
      const W = stage.clientWidth, H = stage.clientHeight, gap = 16, edge = 8;
      const w = av.offsetWidth * scale, h = av.offsetHeight * scale;
      const cx = gl + av.offsetLeft + av.offsetWidth / 2;
      const top = gt + av.offsetTop + av.offsetHeight - h; // the character grows up from the feet
      const bw = bub.offsetWidth, bh = bub.offsetHeight;
      const clamp = (v, max) => Math.max(edge, Math.min(v, max - edge));
      gd.classList.remove('side-l', 'side-r');
      let x, y, dx = 0, dy = 0;
      if (top - gap - bh >= edge) { // above the head
        x = clamp(cx - bw / 2, W - bw); y = top - gap - bh; dx = x + bw / 2 - cx;
      } else { // beside the head
        const roomR = W - (cx + w / 2), roomL = cx - w / 2;
        const right = roomR >= bw + gap + edge || roomR >= roomL;
        gd.classList.add(right ? 'side-r' : 'side-l');
        x = clamp(right ? cx + w / 2 + gap : cx - w / 2 - gap - bw, W - bw);
        y = clamp(top, H - bh);
        dy = 50 - Math.max(12, top + h * 0.12 - y); // point the tail at the face
      }
      Object.assign(bub.style, { left: (x - gl) + 'px', top: (y - gt) + 'px', right: 'auto', bottom: 'auto', transform: 'none' });
      bub.style.setProperty('--dx', dx + 'px');
      bub.style.setProperty('--dy', dy + 'px');
    }
    window.placeBub = place;
    new MutationObserver(place).observe(av, { attributes: true, attributeFilter: ['style'] });
    if (window.ResizeObserver) new ResizeObserver(place).observe(bub);
    window.addEventListener('resize', () => requestAnimationFrame(place));

    /* ---- settings ---- */
    const key = 'atlas.bubble.style';
    const FONTS = {
      theme: ['Theme font', ''],
      sans: ['Arial', 'Arial,Helvetica,sans-serif'],
      readable: ['Verdana', 'Verdana,Geneva,sans-serif'],
      serif: ['Georgia (serif)', 'Georgia,"Times New Roman",serif'],
      mono: ['Monospace', 'ui-monospace,Menlo,Consolas,monospace']
    };
    const DEFAULTS = { width: 0, font: 'theme', size: 0, color: '', background: '' };
    let prefs = { ...DEFAULTS };
    try { prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(key)) }; } catch {}
    let box = null;

    function apply() {
      // "important" so that the choice wins over the theme's own bubble rules
      const set = (prop, value) => value ? bub.style.setProperty(prop, value, 'important') : bub.style.removeProperty(prop);
      set('width', prefs.width ? `min(${prefs.width}px, calc(100vw - 48px))` : '');
      set('max-width', prefs.width ? `min(${prefs.width}px, calc(100vw - 48px))` : '');
      set('font-family', (FONTS[prefs.font] || FONTS.theme)[1]);
      set('font-size', prefs.size ? prefs.size + 'px' : '');
      set('color', prefs.color);
      set('background', prefs.background);
      bub.classList.toggle('bub-bg', Boolean(prefs.background));
      bub.style.setProperty('--bub-bg', prefs.background || 'transparent');
      if (box) {
        box.querySelector('[data-out="width"]').textContent = prefs.width ? prefs.width + ' px' : 'automatic';
        box.querySelector('[data-out="size"]').textContent = prefs.size ? prefs.size + ' px' : 'theme default';
        box.querySelectorAll('[data-k]').forEach(el => {
          const k = el.dataset.k;
          el.value = el.type === 'color' ? (prefs[k] || el.dataset.fallback)
            : el.type === 'range' ? (prefs[k] || el.dataset.fallback) : prefs[k];
        });
      }
      place();
    }

    const css = document.createElement('style');
    css.textContent = `#cfg-side>.cfg-track-group{flex:none}
:root body #gd #bub.bub-bg::after{background:var(--bub-bg)!important}`;
    document.head.appendChild(css);

    const side = document.querySelector('#cfg-side');
    if (side) {
      box = document.createElement('details');
      box.className = 'cfg-track-group';
      box.id = 'cfg-bubble';
      box.innerHTML = `<summary>Speech bubble</summary><div class="cc-cfg">
        <label><span>Width: <span data-out="width"></span></span><input type="range" data-k="width" data-fallback="380" min="200" max="640" step="10"></label>
        <label>Font<select data-k="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}">${f[0]}</option>`).join('')}</select></label>
        <label><span>Font size: <span data-out="size"></span></span><input type="range" data-k="size" data-fallback="15" min="12" max="30" step="1"></label>
        <div class="cc-colours"><label>Text<input type="color" data-k="color" data-fallback="#000000"></label><label>Background<input type="color" data-k="background" data-fallback="#ffffff"></label></div>
        <button type="button" class="cfg-rst">Reset bubble</button></div>`;
      const before = side.querySelector('#cfg-captions') || side.querySelector('#cfg-story-tracks') || side.querySelector('.cfg-foot');
      if (before) before.before(box); else side.appendChild(box);
      const save = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {} apply(); };
      box.addEventListener('input', e => {
        const k = e.target.dataset.k;
        if (!k) return;
        prefs[k] = e.target.type === 'range' ? Number(e.target.value) : e.target.value;
        save();
      });
      box.querySelector('.cfg-rst').onclick = () => { prefs = { ...DEFAULTS }; save(); };
      box.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });
    }
    apply();
  }

  function initCfgResize() {
    const side = document.querySelector('#cfg-side');
    if (!side || document.querySelector('#cfg-resize')) return;
    const key = 'explainer-cfg-width.v1';
    const handle = document.createElement('div');
    handle.id = 'cfg-resize';
    handle.tabIndex = 0;
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-label', 'Resize settings panel');
    handle.title = 'Drag to resize';
    document.body.appendChild(handle);

    const apply = width => {
      const w = Math.round(Math.max(280, Math.min(window.innerWidth * 0.9, width)));
      document.documentElement.style.setProperty('--cfg-w', w + 'px');
      return w;
    };
    const save = w => { try { localStorage.setItem(key, String(w)); } catch {} };
    try {
      const saved = parseInt(localStorage.getItem(key) || '', 10);
      if (Number.isFinite(saved)) apply(saved);
    } catch {}

    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      document.body.classList.add('cfg-resizing');
    });
    handle.addEventListener('pointermove', e => {
      if (handle.hasPointerCapture(e.pointerId)) apply(window.innerWidth - e.clientX);
    });
    handle.addEventListener('lostpointercapture', () => {
      document.body.classList.remove('cfg-resizing');
      save(side.offsetWidth);
    });
    handle.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      e.stopPropagation();
      save(apply(side.offsetWidth + (e.key === 'ArrowLeft' ? 24 : -24)));
    });
  }

  function initCharAnimManager() {
    const group = document.querySelector('#cfg-char-tracks');
    const configBox = group && group.querySelector('.cfg-char-config');
    const configSelect = document.querySelector('#cfg-char-config-select');
    const configNameInput = document.querySelector('#cfg-char-config-name');
    const saveBtn = document.querySelector('#cfg-char-config-save');
    const loadBtn = document.querySelector('#cfg-char-config-load');
    const deleteBtn = document.querySelector('#cfg-char-config-delete');
    const defaultSel = document.querySelector('#cfg-char-default');
    const defaultVal = document.querySelector('#cfg-char-default-val');
    const beatList = document.querySelector('#cfg-char-beat-list');
    const statusEl = document.querySelector('#cfg-save-status');
    if (!group || !configBox || !configSelect) return;

    const cfg = window.EXPLAINER_CONFIG || {};
    const poseCtrl = window.POSE_SPRITE_CONTROL || null;
    const isPoseMode = Boolean(cfg.mode === 'poses' && poseCtrl);
    let serverConfigs = Array.isArray(cfg.animationConfigs) ? cfg.animationConfigs : [];

    const setStatus = msg => { if (statusEl) statusEl.textContent = msg; };
    const normSlug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    if (!document.querySelector('#cfg-char-config-import')) {
      const row = document.createElement('div');
      row.className = 'cfg-char-actions';
      row.style.marginTop = '6px';
      const importBtn = document.createElement('button');
      importBtn.id = 'cfg-char-config-import';
      importBtn.type = 'button';
      importBtn.textContent = 'Import JSON…';
      const exportBtn = document.createElement('button');
      exportBtn.id = 'cfg-char-config-export';
      exportBtn.type = 'button';
      exportBtn.textContent = 'Export JSON';
      const fileInput = document.createElement('input');
      fileInput.id = 'cfg-char-config-file';
      fileInput.type = 'file';
      fileInput.accept = '.json,application/json';
      fileInput.hidden = true;
      row.append(importBtn, exportBtn, fileInput);
      configBox.append(row);

      importBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          await importAnimConfigData(data, file.name);
        } catch (err) {
          setStatus(`Import failed: ${err && err.message ? err.message : 'Invalid JSON'}`);
        }
      });

      exportBtn.addEventListener('click', () => {
        let payload;
        let fname = 'animation-config.json';
        if (isPoseMode) {
          payload = {
            version: 1,
            mode: 'poses',
            character: cfg.character || '',
            defaultPose: poseCtrl.getDefaultPose() || 'auto',
            beats: poseCtrl.getOverrides(),
            animations: exportAnimations()
          };
          fname = `${cfg.character || 'character'}-animations.json`;
        } else if (typeof charConfigSnapshot === 'function') {
          payload = charConfigSnapshot();
        } else {
          payload = { beats: {} };
        }
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setStatus(`Exported ${fname}`);
      });
    }

    function appendServerConfigOptions() {
      if (!serverConfigs.length) return;
      const existingGroup = configSelect.querySelector('optgroup[data-server-configs]');
      if (existingGroup) existingGroup.remove();
      const sorted = [...serverConfigs].sort((a, b) => {
        const aCur = a.character === cfg.character ? 0 : 1;
        const bCur = b.character === cfg.character ? 0 : 1;
        return aCur - bCur || a.name.localeCompare(b.name);
      });
      const og = document.createElement('optgroup');
      og.label = 'Available animation configs';
      og.dataset.serverConfigs = '1';
      sorted.forEach(item => {
        const opt = document.createElement('option');
        opt.value = `__server__:${item.url}`;
        opt.textContent = item.name;
        og.append(opt);
      });
      configSelect.append(og);
    }

    function loadPoseConfigsStore() {
      if (!poseCtrl) return {};
      try {
        const raw = JSON.parse(localStorage.getItem(poseCtrl.localPoseConfigsKey) || '{}');
        return raw && typeof raw === 'object' ? raw : {};
      } catch {
        return {};
      }
    }

    function savePoseConfigsStore(obj) {
      if (!poseCtrl) return false;
      try {
        localStorage.setItem(poseCtrl.localPoseConfigsKey, JSON.stringify(obj));
        return true;
      } catch {
        return false;
      }
    }

    function refreshAllConfigSelects(selectedValue) {
      if (isPoseMode) {
        const configs = loadPoseConfigsStore();
        configSelect.replaceChildren();
        const ph = document.createElement('option');
        ph.value = '';
        ph.textContent = 'Select a saved configuration';
        configSelect.append(ph);
        Object.keys(configs).sort().forEach(name => {
          const o = document.createElement('option');
          o.value = name;
          o.textContent = name;
          configSelect.append(o);
        });
      } else if (typeof refreshCharConfigSelect === 'function') {
        refreshCharConfigSelect();
      }
      appendServerConfigOptions();
      if (selectedValue) configSelect.value = selectedValue;
    }

    function buildPoseModeBeatUI() {
      if (!isPoseMode || !beatList || !defaultSel) return;
      const poses = Array.isArray(poseCtrl.states.poses) ? poseCtrl.states.poses : [];
      const overrides = poseCtrl.getOverrides();
      const populatePoseOptions = (sel, autoLabel, currentVal) => {
        sel.replaceChildren();
        const autoOpt = document.createElement('option');
        autoOpt.value = '';
        autoOpt.textContent = autoLabel;
        sel.append(autoOpt);
        poses.forEach(p => {
          const o = document.createElement('option');
          o.value = p.file;
          const pretty = String(p.name || p.file).replace(/[-_]+/g, ' ');
          o.textContent = p.expression ? `${pretty} (${p.expression})` : pretty;
          sel.append(o);
        });
        sel.value = currentVal || '';
      };

      populatePoseOptions(defaultSel, 'Auto (cues / expression)', poseCtrl.getDefaultPose());
      if (defaultVal) {
        const opt = defaultSel.selectedOptions[0];
        defaultVal.textContent = opt ? opt.textContent : 'Auto';
      }
      defaultSel.onchange = () => {
        poseCtrl.setDefaultPose(defaultSel.value);
        if (defaultVal) {
          const opt = defaultSel.selectedOptions[0];
          defaultVal.textContent = opt ? opt.textContent : 'Auto';
        }
        setStatus('Updated default character pose');
      };

      renderClipList(poses, overrides);
    }

    const openClips = new Set();

    function poseLabel(p) {
      return String(p.name || p.file).replace(/^.*--/, '').replace(/[-_]+/g, ' ');
    }

    function fillPoseSelect(sel, poses, first, current) {
      const opt = (value, text) => {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = text;
        return o;
      };
      sel.append(opt('', first));
      const groups = [['suit--', 'Suit'], ['judge--', 'Judge robes'], ['tee-lawscot--', 'Law Society T-shirt'], ['tee--', 'Plain T-shirt'], ['kilt-saltire--', 'Red kilt, saltire shield'], ['kilt-targe--', 'Blue-green kilt, carved targe'], ['', 'Everyday']];
      const used = new Set();
      groups.forEach(([prefix, title]) => {
        const og = document.createElement('optgroup');
        og.label = title;
        poses.forEach(p => {
          if (used.has(p.file) || !String(p.name || '').startsWith(prefix)) return;
          used.add(p.file);
          og.append(opt(p.file, poseLabel(p)));
        });
        if (og.children.length) sel.append(og);
      });
      sel.value = current || '';
    }

    function clipText(item) {
      if (item.beat !== undefined) {
        const edited = window.NARRATION_EDITOR_STORY_TEXTS;
        const m = M[item.beat];
        return String((Array.isArray(edited) && edited[item.beat]) || m[storyTextIndex(m)] || '');
      }
      const [kind, id] = item.clip.split('/');
      if (kind === 'qa') return String(((window.QA || []).find(q => q.id === id) || {}).a || '');
      return typeof SYS !== 'undefined' ? String(SYS[item.clip] || '') : '';
    }

    // pose i of n takes over once i/n of the text has been typed (see pickFromSequence)
    function wordsFrom(text, i, n) {
      const at = Math.min(text.length - 1, Math.ceil(i * text.length / n));
      return text.slice(text.lastIndexOf(' ', at) + 1);
    }

    function renderClipList(poses, overrides) {
      const byFile = new Map(poses.map(p => [p.file, p]));
      const picks = poseCtrl.getSlots();
      const beats = (window.M || []).map((m, i) => ({ clip: `beats/${i}`, beat: i, title: `${String(i + 1).padStart(2, '0')} · ${m[0]}` }));
      const qa = (window.QA || []).map(q => ({ clip: `qa/${q.id}`, title: q.q || q.id }));
      const system = [['ask-prompt', 'Ask prompt'], ['not-found', 'Answer not found'], ['thinking', 'Thinking']]
        .map(([id, title]) => ({ clip: `system/${id}`, title }));
      const current = `beats/${poseCtrl.getBeatIdx()}`;

      beatList.replaceChildren();
      [['Story', beats], ['Questions', qa], ['System lines', system]].forEach(([heading, clips]) => {
        const h = document.createElement('p');
        h.className = 'cfg-track-hint';
        h.textContent = heading;
        beatList.append(h);
        clips.forEach(item => {
          const base = poseCtrl.getBaseSequence(item.clip);
          if (!base.length && item.beat === undefined) return;
          const pinned = item.beat !== undefined ? (overrides[String(item.beat)] || '') : '';
          const changed = Object.keys(picks[item.clip] || {}).length;

          const box = document.createElement('details');
          box.className = 'cfg-track cfg-clip';
          box.dataset.clip = item.clip;
          box.open = openClips.has(item.clip);
          box.addEventListener('toggle', () => { box.open ? openClips.add(item.clip) : openClips.delete(item.clip); });
          const sum = document.createElement('summary');
          sum.textContent = `${item.title} · ${base.length} pose${base.length === 1 ? '' : 's'}`
            + (pinned ? ' · pinned' : changed ? ` · ${changed} changed` : '') + (item.clip === current ? ' · now' : '');
          const body = document.createElement('div');
          body.className = 'cfg-track-body';
          box.append(sum, body);

          const spoken = clipText(item);
          const addRow = (text, sel, thumbFile, cue) => {
            const label = document.createElement('label');
            label.textContent = text;
            const row = document.createElement('div');
            row.className = 'cfg-pose-slot';
            const img = document.createElement('img');
            img.alt = '';
            img.decoding = 'async';
            if (thumbFile) img.src = `poses/${thumbFile}`;
            sel.setAttribute('aria-label', `${item.title}: ${text}`);
            row.append(img, sel);
            body.append(label);
            if (cue) {
              const line = document.createElement('div');
              line.className = 'cfg-pose-cue';
              line.textContent = `“${cue}”`;
              line.title = cue;
              body.append(line);
            }
            body.append(row);
          };

          base.forEach((file, i) => {
            const chosen = (picks[item.clip] || {})[i] || '';
            const sel = document.createElement('select');
            sel.className = 'cfg-char-sel';
            const def = byFile.get(file);
            fillPoseSelect(sel, poses, `Default: ${def ? def.name.replace('--', ' ').replace(/-/g, ' ') : file}`, chosen);
            sel.onchange = async () => {
              const saved = poseCtrl.setSlot(item.clip, i, sel.value);
              if (pinned) await poseCtrl.setBeatPose(item.beat, '');
              poseCtrl.preview(sel.value || file);
              buildPoseModeBeatUI();
              setStatus(saved ? `Saved pose ${i + 1} of ${base.length}` : 'Changed, but this browser would not save it');
            };
            addRow(`Pose ${i + 1} of ${base.length}`, sel, chosen || file, spoken && wordsFrom(spoken, i, base.length));
          });

          if (item.beat !== undefined) {
            const sel = document.createElement('select');
            sel.className = 'cfg-char-sel';
            fillPoseSelect(sel, poses, 'No: play the poses above', pinned);
            sel.onchange = async () => {
              await poseCtrl.setBeatPose(item.beat, sel.value);
              if (sel.value) poseCtrl.preview(sel.value);
              buildPoseModeBeatUI();
              setStatus(`Updated section ${item.beat + 1}`);
            };
            addRow('Hold one pose for the whole section', sel, pinned);
          }
          beatList.append(box);
        });
      });
    }

    // the same shape as law-v4.json's "animations", so an export can be re-imported or committed
    function exportAnimations() {
      const byFile = new Map((poseCtrl.states.poses || []).map(p => [p.file, p.name]));
      const out = {};
      const add = (key, clip) => {
        const seq = poseCtrl.getSequence(clip).map(f => byFile.get(f)).filter(Boolean);
        if (seq.length) out[`${key}.mp3`] = seq;
      };
      (window.M || []).forEach((m, i) => add(storyKey(i), `beats/${i}`));
      (window.QA || []).forEach(q => add(`qa/${q.id}`, `qa/${q.id}`));
      ['ask-prompt', 'not-found', 'thinking'].forEach(id => add(`system/${id}`, `system/${id}`));
      return out;
    }

    function extractLayerCompositionEntries(data) {
      if (!data || !Array.isArray(data.layers) || !Array.isArray(data.characters)) return [];
      const dur = Number(data.duration) || 0;
      const segCount = Math.max(1, Number(data.meta && data.meta.segmentCount) || Math.round(dur / 1500) || 1);
      const segMs = dur > 0 ? dur / segCount : 1500;
      const layers = data.layers.filter(l => l && l.id && Array.isArray(l.keyframes) && l.keyframes.length);
      const activeAt = (l, t) => {
        let op = Number(l.opacity) || 0;
        for (const k of l.keyframes) {
          if (k && Number(k.time) <= t) op = Number(k.opacity) || 0;
          else break;
        }
        return op > 0.5;
      };
      const entries = [];
      for (let i = 0; i < segCount; i++) {
        const t = i * segMs + segMs * 0.5;
        const active = new Set();
        for (const l of layers) {
          if (activeAt(l, t)) active.add(String(l.id).replace(/^[a-z0-9]+-/, ''));
        }
        let expression = 'neutral';
        if (active.has('mouth-smile')) expression = 'happy';
        else if (active.has('mouth-open') && (active.has('brow-left-raised') || active.has('brow-right-raised'))) expression = 'surprised';
        else if (active.has('brow-left-sad') || active.has('brow-right-sad') || active.has('mouth-frown')) expression = 'sad';
        else if (active.has('brow-left-furrowed') || active.has('brow-right-furrowed')) {
          expression = (active.has('prop-magnifier') || active.has('prop-clipboard') || active.has('glasses-safety')) ? 'think' : 'angry';
        } else if (active.has('hand-right-chin') || active.has('prop-magnifier')) {
          expression = 'think';
        }
        let rigAnim = '';
        if (active.has('hand-right-point') || active.has('hand-left-point') || active.has('hand-left-explain') || active.has('hand-right-explain') || active.has('hand-right-count')) {
          rigAnim = 'pose-3-gesture';
        } else if (active.has('hand-right-chin') || active.has('hand-left-shrug') || active.has('hand-right-shrug')) {
          rigAnim = 'pose-4-thinking';
        }
        entries.push({ slug: `segment-${i + 1}`, id: i + 1, file: '', expression, rigAnim });
      }
      return entries;
    }

    function extractEntriesFromConfig(data) {
      const entries = [];
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        if (data.frames && typeof data.frames === 'object') {
          Object.entries(data.frames)
            .sort((a, b) => ((a[1] && a[1].id) || 9999) - ((b[1] && b[1].id) || 9999))
            .forEach(([slug, f]) => {
              if (!f || typeof f !== 'object') return;
              entries.push({ slug, id: f.id, file: f.file || '', expression: f.expression || 'neutral' });
            });
        } else if (Array.isArray(data.poses)) {
          data.poses.forEach((p, idx) => {
            if (!p || typeof p !== 'object') return;
            entries.push({ slug: p.name || p.id || String(idx + 1), id: p.id || (idx + 1), file: p.file || '', expression: p.expression || 'neutral' });
          });
        } else if (Array.isArray(data.layers) && Array.isArray(data.characters)) {
          return extractLayerCompositionEntries(data);
        }
      } else if (Array.isArray(data)) {
        data.forEach((p, idx) => {
          if (!p || typeof p !== 'object') return;
          entries.push({ slug: p.name || p.id || String(idx + 1), id: p.id || (idx + 1), file: p.file || '', expression: p.expression || 'neutral' });
        });
      }
      return entries;
    }

    function matchBeatEntry(beatIdx, entries) {
      const beatsArr = window.M || [];
      const title = beatsArr[beatIdx] ? beatsArr[beatIdx][0] : '';
      const beatSlug = normSlug(title);
      const storySlug = typeof beatKey === 'function' ? normSlug(beatKey(beatIdx).replace(/^beats\/\d+-/, '')) : beatSlug;
      return (
        entries.find(e => {
          const s = normSlug(e.slug);
          return s && (s === beatSlug || s === storySlug);
        }) ||
        entries.find(e => {
          const s = normSlug(e.slug);
          return s && beatSlug.length >= 3 && (s.startsWith(beatSlug) || beatSlug.startsWith(s));
        }) ||
        entries.find(e => Number(e.id) === beatIdx + 1) ||
        entries[beatIdx] ||
        null
      );
    }

    function resolvePoseFile(entry) {
      if (!entry || !poseCtrl) return '';
      const poses = Array.isArray(poseCtrl.states.poses) ? poseCtrl.states.poses : [];
      const allFiles = poseCtrl.allFiles;
      if (entry.file) {
        const base = String(entry.file).split('/').pop();
        if (allFiles.has(base)) return base;
      }
      const slugNorm = normSlug(entry.slug);
      const byName = poses.find(p => normSlug(p.name) === slugNorm);
      if (byName && allFiles.has(byName.file)) return byName.file;
      if (entry.id != null) {
        const byId = poses.find(p => String(p.id) === String(entry.id));
        if (byId && allFiles.has(byId.file)) return byId.file;
        const num = Number(entry.id);
        if (Number.isInteger(num) && num >= 1) {
          const padded = `pose-${String(num).padStart(2, '0')}.png`;
          if (allFiles.has(padded)) return padded;
        }
      }
      return '';
    }

    function mapExprToRigAnim(expr) {
      if (typeof CHAR_ANIMS === 'undefined') return 'idle';
      const e = String(expr || '').toLowerCase();
      const has = id => CHAR_ANIMS.some(a => a.id === id);
      if (e === 'happy' && has('happy')) return 'happy';
      if (e === 'think' && has('pose-4-thinking')) return 'pose-4-thinking';
      if (e === 'surprised' && has('surprised')) return 'surprised';
      if (e === 'sad' && has('sad')) return 'sad';
      if (e === 'angry' && has('angry')) return 'angry';
      if (has('pose-1-neutral')) return 'pose-1-neutral';
      return 'idle';
    }

    async function importAnimConfigData(data, rawName) {
      if (!data || (typeof data !== 'object' && !Array.isArray(data))) {
        throw new Error('Expected a JSON object or array');
      }
      const baseName = (configNameInput && configNameInput.value.trim()) ||
        String(rawName || 'imported-config').replace(/\.json$/i, '').trim() ||
        'imported-config';
      const beatsArr = window.M || [];
      const entries = extractEntriesFromConfig(data);

      if (isPoseMode) {
        if (data.animations && typeof data.animations === 'object') {
          const slugToFile = Object.create(null);
          entries.forEach(e => {
            const f = resolvePoseFile(e);
            if (f) {
              slugToFile[normSlug(e.slug)] = f;
              if (e.legacy_name) slugToFile[normSlug(e.legacy_name)] = f;
            }
          });
          (poseCtrl.states.poses || []).forEach(p => {
            if (p.name && poseCtrl.allFiles.has(p.file)) slugToFile[normSlug(p.name)] = p.file;
          });
          const seqBeats = {};
          const seqQa = {};
          const seqSys = {};
          let beatCount = 0;
          let qaCount = 0;
          for (const [akey, arr] of Object.entries(data.animations)) {
            if (!Array.isArray(arr)) continue;
            const files = arr.map(s => slugToFile[normSlug(s)]).filter(f => f && poseCtrl.allFiles.has(f));
            if (!files.length) continue;
            const cleanKey = String(akey).replace(/\.(mp3|wav)$/i, '');
            if (cleanKey.startsWith('beats/')) {
              const bpart = cleanKey.slice('beats/'.length);
              const m = bpart.match(/^(\d+)-(.+)$/);
              const bIdx = m ? (parseInt(m[1], 10) - 1) : beatCount;
              const bSlug = m ? m[2] : bpart;
              seqBeats[bpart] = { index: bIdx, slug: bSlug, primary: files[0], sequence: files };
              beatCount += 1;
            } else if (cleanKey.startsWith('qa/')) {
              seqQa[cleanKey.slice('qa/'.length)] = files;
              qaCount += 1;
            } else if (cleanKey.startsWith('system/')) {
              seqSys[cleanKey.slice('system/'.length)] = files;
            }
          }
          if (beatCount > 0 && typeof poseCtrl.setAnimationSequences === 'function') {
            await poseCtrl.setAnimationSequences({ beats: seqBeats, qa: seqQa, system: seqSys });
            const configs = loadPoseConfigsStore();
            configs[baseName] = { defaultPose: '', sequences: { beats: seqBeats, qa: seqQa, system: seqSys }, beats: {} };
            savePoseConfigsStore(configs);
            refreshAllConfigSelects(baseName);
            buildPoseModeBeatUI();
            if (configNameInput) configNameInput.value = '';
            setStatus(`Imported ${baseName}: ${beatCount} beat sequences, ${qaCount} Q&A sequences`);
            return;
          }
        }
        const poseMap = {};
        let mapped = 0;
        if (data.beats && typeof data.beats === 'object' && !Array.isArray(data.beats)) {
          beatsArr.forEach((_, i) => {
            const direct = data.beats[String(i)];
            if (typeof direct === 'string' && poseCtrl.allFiles.has(direct)) {
              poseMap[String(i)] = direct;
              mapped += 1;
              return;
            }
            const slug = normSlug(beatsArr[i][0]);
            const cue = data.beats[slug] || Object.values(data.beats).find(b => b && b.index === i);
            if (cue && cue.primary && poseCtrl.allFiles.has(cue.primary)) {
              poseMap[String(i)] = cue.primary;
              mapped += 1;
            }
          });
        }
        if (!mapped && entries.length) {
          beatsArr.forEach((_, i) => {
            const matched = matchBeatEntry(i, entries);
            const file = resolvePoseFile(matched);
            if (file) {
              poseMap[String(i)] = file;
              mapped += 1;
            }
          });
        }
        if (!mapped) throw new Error('No matching poses found for this character');
        await poseCtrl.setAllBeatPoses(poseMap);
        const configs = loadPoseConfigsStore();
        configs[baseName] = { defaultPose: data.defaultPose && data.defaultPose !== 'auto' ? data.defaultPose : '', beats: poseMap };
        savePoseConfigsStore(configs);
        refreshAllConfigSelects(baseName);
        buildPoseModeBeatUI();
        if (configNameInput) configNameInput.value = '';
        setStatus(`Imported configuration: ${baseName} (${mapped} beats)`);
        return;
      }

      if (typeof CHAR_PREFS === 'undefined' || typeof applyCharConfig !== 'function') {
        throw new Error('Character animation preferences are not available on this page');
      }

      if (data.configs && typeof data.configs === 'object') {
        let first = '';
        for (const [k, v] of Object.entries(data.configs)) {
          if (v && typeof v === 'object') {
            CHAR_PREFS.configs[k] = v;
            if (!first) first = k;
          }
        }
        if (first && typeof saveCharConfigs === 'function') {
          saveCharConfigs();
          refreshAllConfigSelects(first);
          applyCharConfig(CHAR_PREFS.configs[first]);
          setStatus(`Imported configurations (loaded ${first})`);
          return;
        }
      }

      let configObj = null;
      if (data.beats && typeof data.beats === 'object' && !data.frames && !Array.isArray(data.poses)) {
        const hasRigKeys = Object.values(data.beats).some(v => typeof v === 'string' && CHAR_ANIMS.some(a => a.id === v));
        if (hasRigKeys) {
          configObj = {
            size: Number.isFinite(+data.size) ? +data.size : CHAR_PREFS.size,
            default: (data.default && CHAR_ANIMS.some(a => a.id === data.default)) ? data.default : CHAR_PREFS.default,
            beats: { ...data.beats },
            randomByBeat: (data.randomByBeat && typeof data.randomByBeat === 'object') ? { ...data.randomByBeat } : {}
          };
        }
      }

      if (!configObj && entries.length) {
        const mappedBeats = {};
        let count = 0;
        beatsArr.forEach((_, i) => {
          const matched = matchBeatEntry(i, entries);
          if (matched && typeof beatKey === 'function') {
            const animId = (matched.expression && matched.expression !== 'neutral')
              ? mapExprToRigAnim(matched.expression)
              : (matched.rigAnim && CHAR_ANIMS.some(a => a.id === matched.rigAnim)
                ? matched.rigAnim
                : mapExprToRigAnim(matched.expression));
            mappedBeats[beatKey(i)] = animId;
            count += 1;
          }
        });
        if (!count) throw new Error('Could not map any beats from this config');
        configObj = {
          size: CHAR_PREFS.size,
          default: 'idle',
          beats: mappedBeats,
          randomByBeat: {}
        };
      }

      if (!configObj) throw new Error('Unsupported animation config format');
      CHAR_PREFS.configs[baseName] = configObj;
      if (typeof saveCharConfigs === 'function') saveCharConfigs();
      refreshAllConfigSelects(baseName);
      applyCharConfig(configObj);
      appendServerConfigOptions();
      configSelect.value = baseName;
      if (configNameInput) configNameInput.value = '';
      setStatus(`Imported configuration: ${baseName}`);
    }

    if (isPoseMode) {
      if (saveBtn) {
        saveBtn.onclick = () => {
          const name = configNameInput ? configNameInput.value.trim() : '';
          if (!name) { setStatus('Enter a configuration name'); return; }
          const configs = loadPoseConfigsStore();
          configs[name] = { defaultPose: poseCtrl.getDefaultPose(), beats: poseCtrl.getOverrides(), slots: poseCtrl.getSlots() };
          if (savePoseConfigsStore(configs)) {
            refreshAllConfigSelects(name);
            if (configNameInput) configNameInput.value = '';
            setStatus(`Saved configuration: ${name}`);
          }
        };
      }
      if (deleteBtn) {
        deleteBtn.onclick = () => {
          const name = configSelect.value;
          const configs = loadPoseConfigsStore();
          if (!name || !configs[name]) { setStatus('Select a saved configuration'); return; }
          delete configs[name];
          if (savePoseConfigsStore(configs)) {
            refreshAllConfigSelects('');
            setStatus(`Deleted configuration: ${name}`);
          }
        };
      }
      window.addEventListener('explainer:poses-updated', () => buildPoseModeBeatUI());
      buildPoseModeBeatUI();
    } else if (saveBtn && typeof saveNamedCharConfig === 'function') {
      const origSave = saveBtn.onclick;
      saveBtn.onclick = () => {
        if (origSave) origSave();
        appendServerConfigOptions();
      };
      if (deleteBtn) {
        const origDel = deleteBtn.onclick;
        deleteBtn.onclick = () => {
          if (origDel) origDel();
          appendServerConfigOptions();
        };
      }
    }

    if (loadBtn) {
      const origLoad = loadBtn.onclick;
      loadBtn.onclick = async () => {
        const val = configSelect.value;
        if (val && val.startsWith('__server__:')) {
          const url = val.slice('__server__:'.length);
          const item = serverConfigs.find(c => c.url === url);
          try {
            setStatus('Loading animation config…');
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            await importAnimConfigData(data, item ? item.file : 'imported-config.json');
          } catch (err) {
            setStatus(`Could not load config: ${err && err.message ? err.message : 'Error'}`);
          }
          return;
        }
        if (isPoseMode) {
          const configs = loadPoseConfigsStore();
          if (!val || !configs[val]) { setStatus('Select a saved configuration'); return; }
          const entry = configs[val];
          poseCtrl.setDefaultPose(entry.defaultPose || '');
          if (entry.sequences && typeof poseCtrl.setAnimationSequences === 'function') {
            await poseCtrl.setAnimationSequences(entry.sequences);
          } else {
            await poseCtrl.setAllBeatPoses(entry.beats || {});
          }
          if (entry.slots) poseCtrl.setAllSlots(entry.slots);
          buildPoseModeBeatUI();
          setStatus(`Loaded configuration: ${val}`);
          return;
        }
        if (origLoad) origLoad();
      };
    }

    refreshAllConfigSelects('');
    if (!serverConfigs.length && cfg.page) {
      fetch('/api/animation-configs')
        .then(r => r.ok ? r.json() : null)
        .then(d => {
          if (d && Array.isArray(d.configs) && d.configs.length) {
            serverConfigs = d.configs;
            appendServerConfigOptions();
          }
        })
        .catch(() => {});
    }
  }

  function initTranscriptPanel() {
    if (!isPanelEnabled('transcript')) return;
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
        <span class="tr-src" id="tr-src-label">LATAM-4</span>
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
    const srcLabel = side.querySelector('#tr-src-label');
    const rangeLabel = side.querySelector('#tr-range-label');
    const syncBtn = side.querySelector('#tr-sync-beat');
    const closeBtn = side.querySelector('#tr-x');
    const handle = side.querySelector('#tr-resize');

    const pageSourceMatch = String(cfg.page || '').match(/The_(STG(?:_[A-Za-z0-9]+)+)_/i);
    const pageSourceId = pageSourceMatch
      ? pageSourceMatch[1].replace(/_/g, '-').toLowerCase()
      : null;
    const transcriptSource = pageSourceId || cfg.transcriptSource || 'latam-4';
    const transcriptLabel = pageSourceId
      ? pageSourceId.toUpperCase()
      : (cfg.transcriptLabel || 'Transcript');
    const TRANSCRIPT_SOURCES = {
      'stg-1': {short: 'STG-1', label: 'STG-1 · Fifty-nine seconds', url: '/play/what-z-la8159-01-a-story-told-in-fifty-nine-seconds/transcript.html'},
      'stg-2': {short: 'STG-2', label: 'STG-2 · Boarding gate', url: '/play/what-z-la8159-02-the-boarding-gate/transcript.html'},
      'stg-5': {short: 'STG-5', label: 'STG-5 · Removal order', url: '/play/what-z-la8159-03-the-removal-order/transcript.html'},
      'stg-6': {short: 'STG-6', label: 'STG-6 · Jetbridge standoff', url: '/play/what-z-la8159-04-the-jetbridge-standoff/transcript.html'},
      'stg-7': {short: 'STG-7', label: 'STG-7 · Post-removal investigation', url: '/api/transcripts/stg-7'},
      'stg-8': {short: 'STG-8', label: 'STG-8 · Identity control', url: '/api/transcripts/stg-8'},
      'stg-12': {short: 'STG-12', label: 'STG-12 · Transcript', url: '/api/transcript-json/stg-12'},
      'stg-13': {short: 'STG-13', label: 'STG-13 · Transcript', url: '/api/transcript-json/stg-13'},
      'stg-15': {short: 'STG-15', label: 'STG-15 · Luggage counter', url: '/api/transcripts/stg-15'},
      'stg-16': {short: 'STG-16', label: 'STG-16 · Counter confrontation', url: '/api/transcripts/stg-16'},
      'stg-18': {short: 'STG-18', label: 'STG-18 · Transcript', url: '/api/transcript-json/stg-18'},
      'stg-19': {short: 'STG-19', label: 'STG-19 · Transcript', url: '/api/transcript-json/stg-19'},
      'stg-20': {short: 'STG-20', label: 'STG-20 · Barraza counter', url: '/api/transcripts/stg-20'},
      'stg-22': {short: 'STG-22', label: 'STG-22 · Transcript', url: '/api/transcript-json/stg-22'},
      'stg-23': {short: 'STG-23', label: 'STG-23 · Don Nicolás at DGAC', url: '/api/transcripts/stg-23'},
      'stg-26': {short: 'STG-26', label: 'STG-26 · Transcript', url: '/api/transcript-json/stg-26'},
      'stg-27': {short: 'STG-27', label: 'STG-27 · Transcript', url: '/api/transcript-json/stg-27'},
      'stg-28': {short: 'STG-28', label: 'STG-28 · Supervisor encounter', url: '/api/transcripts/stg-28'},
      'stg-t2': {short: 'STG-T2', label: 'STG-T2 · Terminal confrontation', url: '/api/transcripts/stg-t2'},
      'dartnel-1': {short: 'DARTNEL-1', label: 'DARTNEL-1 · Carabineros recording', url: '/api/transcript-json/dartnel-1'},
      'dartnel-2': {short: 'DARTNEL-2', label: 'DARTNEL-2 · Carabineros recording', url: '/api/transcripts/dartnel-2'},
      'dartnel-3': {short: 'DARTNEL-3', label: 'DARTNEL-3 · Carabineros recording', url: '/api/transcript-json/dartnel-3'},
      'latam-2': {short: 'LATAM-2', label: 'LATAM STG-2 · Delivered letter', url: '/api/transcripts/latam-2'},
      'latam-3': {short: 'LATAM-3', label: 'LATAM STG-3 · Unsigned letter', url: '/api/transcripts/latam-3'},
      'latam-4': {short: 'LATAM-4', label: 'LATAM STG-4 · Contingency certificate', url: transcriptUrl},
      'stg-29':  {short: 'STG-29',  label: 'STG-29 · Generic letter', url: '/api/transcripts/stg-29'},
    };
    TRANSCRIPT_SOURCES[transcriptSource] = {short: transcriptLabel, label: transcriptLabel, url: transcriptUrl};
    const DEFAULT_SOURCE = transcriptSource;
    let currentSourceId = DEFAULT_SOURCE;
    let currentUrl = transcriptUrl;
    let frameLoaded = false;
    let frameStarted = false;
    let pendingJump = null;

    srcLabel.textContent = transcriptLabel;
    if (document.body.classList.contains('tr-open')) {
      ensureFrameLoaded(transcriptUrl, transcriptSource);
    }

    function detectSourceId(token) {
      let t = String(token || '').toLowerCase().replace(/^json[_-]+/, '');
      t = t.replace(/latam[_-]+stg[_-]+/, 'latam-');
      t = t.replace(/carabineros[_-]+/, 'dartnel-');
      t = t.replace(/[_\s]+/g, '-');
      if (/^stg-t2$/.test(t)) return 'stg-t2';
      let m = t.match(/^(stg|latam|dartnel)-(\d+)$/);
      if (m) return m[1] + '-' + m[2];
      m = t.match(/^(stg|latam|dartnel)-(\d+)-seg-/);
      if (m) return m[1] + '-' + m[2];
      return null;
    }

    function parseSegmentRefMatches(text, fallbackSource = DEFAULT_SOURCE) {
      const s = String(text || '');
      const explicitRe = /((?:json[_-])?(?:latam(?:[_-]stg)?|stg|dartnel|carabineros)[-_ ]?(?:t2|\d+))(?:(?:\s+|[._-])seg(?:ment)?[-_ ]?(\d+)(?:\s*(?:\.\.|–|-|to)\s*(\d+))?)/gi;
      const bareRe = /\bseg(?:ment)?[\s._-]*(\d+)(?:\s*(?:\.\.|–|-|to)\s*(\d+))?/gi;
      const explicit = [];
      const explicitSpans = [];
      let m;
      while ((m = explicitRe.exec(s))) {
        const source = detectSourceId(m[1]);
        if (!source) continue;
        const segStart = parseInt(m[2], 10);
        const segEnd = m[3] ? parseInt(m[3], 10) : segStart;
        explicit.push({start: m.index, end: explicitRe.lastIndex, source, segStart, segEnd, explicit: true});
        explicitSpans.push([m.index, explicitRe.lastIndex]);
      }
      const bare = [];
      while ((m = bareRe.exec(s))) {
        if (explicitSpans.some(([a, b]) => m.index >= a && m.index < b)) continue;
        const segStart = parseInt(m[1], 10);
        const segEnd = m[2] ? parseInt(m[2], 10) : segStart;
        bare.push({start: m.index, end: bareRe.lastIndex, segStart, segEnd, explicit: false});
      }
      const matches = explicit.concat(bare).sort((a, b) => a.start - b.start);
      let lastSource = fallbackSource;
      for (const match of matches) {
        if (match.explicit) lastSource = match.source;
        else match.source = lastSource;
      }
      return matches;
    }

    function parseCrossEventRefs(text, fallbackSource = DEFAULT_SOURCE) {
      const s = String(text || '');
      const refs = [];
      const seen = new Set();
      for (const match of parseSegmentRefMatches(s, fallbackSource)) {
        const src = match.source;
        const segStart = match.segStart;
        const segEnd = match.segEnd;
        const key = `${src}:s:${segStart}-${segEnd}`;
        if (!seen.has(key)) {
          seen.add(key);
          const short = (TRANSCRIPT_SOURCES[src] && TRANSCRIPT_SOURCES[src].short) || src.toUpperCase();
          const segTxt = segEnd > segStart ? `seg ${segStart}–${segEnd}` : `seg ${segStart}`;
          refs.push({kind: 'seg', source: src, segStart, segEnd, label: `${short} ${segTxt}`});
        }
      }
      return refs;
    }

    window.PARSE_TRANSCRIPT_REFS = parseCrossEventRefs;
    window.PARSE_TRANSCRIPT_REF_MATCHES = parseSegmentRefMatches;
    window.TRANSCRIPT_SOURCES = TRANSCRIPT_SOURCES;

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
      st.textContent = `
.line.tr-hl{outline:2.5px solid #ff155d;outline-offset:1px;background:rgba(255,21,93,.09)!important;box-shadow:0 4px 16px rgba(255,21,93,.18)}
.tr-sec-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 8px}
.tr-sec-bar .k{margin:0}
.tr-sec-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line,#d9d4c7);background:var(--card,#fff);color:var(--fg,#111);border-radius:99px;padding:3px 10px;font:600 11px Inter,system-ui,sans-serif;cursor:pointer;margin-left:auto;transition:border-color .15s,background .15s,color .15s}
.tr-sec-btn svg{width:13px;height:13px;display:block}
.tr-sec-btn:hover{border-color:#c0281f;color:#c0281f}
.tr-sec-btn.playing{background:#c0281f;border-color:#c0281f;color:#fff}`;
      doc.head.appendChild(st);
    }

    const sectionScriptMap = new Map();
    let sectionScriptPromise = null;
    let activeSecIdx = null;
    let activeSecAudio = null;
    let activeSecTimer = null;
    let activeSecSegmentTimer = null;

    function parseSimpleCsv(csvText) {
      const rows = [];
      let row = [], cell = '', inQuotes = false;
      for (let i = 0; i < csvText.length; i++) {
        const ch = csvText[i];
        if (inQuotes) {
          if (ch === '"' && csvText[i + 1] === '"') { cell += '"'; i++; }
          else if (ch === '"') inQuotes = false;
          else cell += ch;
        } else {
          if (ch === '"') inQuotes = true;
          else if (ch === ',') { row.push(cell); cell = ''; }
          else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
          else if (ch !== '\r') cell += ch;
        }
      }
      if (cell.length || row.length) { row.push(cell); rows.push(row); }
      return rows;
    }

    function ensureSectionScriptLoaded() {
      if (sectionScriptPromise) return sectionScriptPromise;
      const scriptUrl = cfg.transcriptScript;
      if (!scriptUrl) { sectionScriptPromise = Promise.resolve(); return sectionScriptPromise; }
      sectionScriptPromise = fetch(scriptUrl)
        .then(r => r.ok ? r.text() : '')
        .then(txt => {
          if (!txt) return;
          const rows = parseSimpleCsv(txt);
          for (let i = 1; i < rows.length; i++) {
            const [file, text] = rows[i];
            if (!file || !text) continue;
            const m = String(file).match(/sections\/([a-z0-9-]+)\.(mp3|wav)/i);
            if (m) sectionScriptMap.set(m[1].toLowerCase(), {file: m[1].toLowerCase(), text});
          }
        })
        .catch(() => {});
      return sectionScriptPromise;
    }

    function sectionSlug(index, headingText) {
      const base = String(headingText || 'section').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'section';
      return `${String(index + 1).padStart(2, '0')}-${base}`;
    }

    function stopSectionFlow() {
      if (activeSecTimer) { clearInterval(activeSecTimer); activeSecTimer = null; }
      if (activeSecSegmentTimer) {
        clearTimeout(activeSecSegmentTimer);
        activeSecSegmentTimer = null;
        try {
          const doc = frame.contentDocument;
          if (doc?.querySelector('button.line.on')) doc.querySelector('#all')?.click();
        } catch {}
      }
      if (activeSecAudio) {
        try { activeSecAudio.pause(); activeSecAudio.currentTime = 0; } catch {}
        activeSecAudio = null;
      }
      activeSecIdx = null;
      try {
        const doc = frame.contentDocument;
        if (doc) {
          doc.querySelectorAll('.tr-sec-btn.playing').forEach(b => {
            b.classList.remove('playing');
            b.setAttribute('aria-pressed', 'false');
            const lbl = b.querySelector('span');
            if (lbl) lbl.textContent = 'Narrate + play';
          });
        }
      } catch {}
    }

    function sectionLineDuration(btn) {
      if (!btn || btn.classList.contains('na')) return 0;
      const tm = btn.querySelector('.tm')?.textContent || '';
      if (/text only/i.test(tm)) return 0;
      const match = tm.match(/(\d+):(\d+(?:\.\d+)?)\s*(?:→|->)\s*(\d+):(\d+(?:\.\d+)?)/);
      if (!match) return 0;
      const start = (Number(match[1]) * 60) + Number(match[2]);
      const end = (Number(match[3]) * 60) + Number(match[4]);
      return Math.max(0, end - start);
    }

    function playSectionSegments(secEl, secIndex, lbl) {
      const lines = Array.from(secEl.querySelectorAll('button.line[data-i]'))
        .map(btn => ({btn, duration: sectionLineDuration(btn)}))
        .filter(item => item.duration > 0);
      if (!lines.length) {
        stopSectionFlow();
        return;
      }

      let lineIndex = 0;
      const playNext = () => {
        if (activeSecIdx !== secIndex) return;
        const item = lines[lineIndex];
        if (!item) {
          activeSecSegmentTimer = setTimeout(() => {
            if (activeSecIdx === secIndex) stopSectionFlow();
          }, 120);
          return;
        }
        if (lbl) lbl.textContent = 'Playing section…';
        item.btn.scrollIntoView({behavior: 'smooth', block: 'center'});
        item.btn.click();
        lineIndex++;
        activeSecSegmentTimer = setTimeout(playNext, Math.max(250, (item.duration + .12) * 1000));
      };
      playNext();
    }

    function tryPlaySectionAudio(slugName) {
      return new Promise(resolve => {
        const audioBase = cfg.transcriptAudio;
        if (!audioBase) return resolve(null);
        const exts = ['mp3', 'wav'];
        let i = 0;
        const next = () => {
          if (i >= exts.length) return resolve(null);
          const a = new Audio();
          a.preload = 'auto';
          const done = ok => {
            a.removeEventListener('loadedmetadata', onOk);
            a.removeEventListener('error', onErr);
            if (ok && Number.isFinite(a.duration) && a.duration > 0) resolve(a);
            else next();
          };
          const onOk = () => done(true);
          const onErr = () => done(false);
          a.addEventListener('loadedmetadata', onOk, {once: true});
          a.addEventListener('error', onErr, {once: true});
          a.src = `${audioBase}/sections/${encodeURIComponent(slugName + '.' + exts[i++])}`;
          a.load();
        };
        next();
      });
    }

    async function narrateAndPlaySection(secEl, secIndex, btnEl) {
      if (activeSecIdx === secIndex) {
        stopSectionFlow();
        return;
      }
      stopSectionFlow();
      activeSecIdx = secIndex;
      btnEl.classList.add('playing');
      btnEl.setAttribute('aria-pressed', 'true');
      const lbl = btnEl.querySelector('span');
      if (lbl) lbl.textContent = 'Narrating…';

      await ensureSectionScriptLoaded();
      const h2 = secEl.querySelector('h2')?.textContent?.trim() || `Section ${secIndex + 1}`;
      const p = secEl.querySelector('p')?.textContent?.trim() || '';
      const slugName = sectionSlug(secIndex, h2);
      const fromCsv = sectionScriptMap.get(slugName);
      const text = fromCsv ? fromCsv.text : (p ? `${h2}. ${p}` : h2);

      if (activeSecIdx !== secIndex) return;

      const gd = document.querySelector('#gd');
      const bub = document.querySelector('#bub');
      const tyEl = document.querySelector('#ty');
      const ghEl = document.querySelector('#gh');
      if (gd) gd.classList.add('talk');
      if (bub) bub.classList.add('on');
      if (tyEl) tyEl.textContent = '';
      if (ghEl) ghEl.textContent = text;

      const audio = await tryPlaySectionAudio(slugName);
      if (activeSecIdx !== secIndex) return;

      let durMs = Math.max(3500, text.length * 42);
      if (audio) {
        activeSecAudio = audio;
        durMs = Math.max(1500, audio.duration * 1000);
        audio.currentTime = 0;
        const playRes = audio.play();
        if (playRes && playRes.catch) playRes.catch(() => {});
      }

      const flowToSegments = () => {
        if (activeSecIdx !== secIndex) return;
        playSectionSegments(secEl, secIndex, lbl);
      };

      const started = performance.now();
      activeSecTimer = setInterval(() => {
        if (activeSecIdx !== secIndex) return;
        const frac = Math.min(1, (performance.now() - started) / durMs);
        const chars = Math.floor(frac * text.length);
        if (tyEl) tyEl.textContent = text.slice(0, chars);
        if (ghEl) ghEl.textContent = text.slice(chars);
        if (frac >= 1) {
          clearInterval(activeSecTimer);
          activeSecTimer = null;
          if (!audio || audio.ended) flowToSegments();
          else audio.addEventListener('ended', flowToSegments, {once: true});
        }
      }, 30);
    }

    function injectSectionButtons(doc) {
      if (!doc) return;
      ensureHighlightStyle(doc);
      const sections = Array.from(doc.querySelectorAll('section.beat'));
      sections.forEach((sec, idx) => {
        if (sec.querySelector('.tr-sec-btn')) return;
        const kEl = sec.querySelector('.k');
        const h2El = sec.querySelector('h2');
        const bar = doc.createElement('div');
        bar.className = 'tr-sec-bar';
        if (kEl) {
          kEl.parentNode.insertBefore(bar, kEl);
          bar.appendChild(kEl);
        } else if (h2El) {
          h2El.parentNode.insertBefore(bar, h2El);
        } else {
          sec.prepend(bar);
        }
        const b = doc.createElement('button');
        b.type = 'button';
        b.className = 'tr-sec-btn';
        b.setAttribute('aria-pressed', 'false');
        b.title = 'Narrate this section with the character, then play its recording segments';
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>Narrate + play</span>';
        b.onclick = ev => {
          ev.preventDefault();
          ev.stopPropagation();
          narrateAndPlaySection(sec, idx, b);
        };
        bar.appendChild(b);
      });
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

    function transcriptJsonToHtml(data) {
      const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const time = v => {
        const n = Number(v);
        if (!Number.isFinite(n)) return '—';
        const sec = Math.max(0, Math.floor(n));
        return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      };
      const rows = (Array.isArray(data && data.segments) ? data.segments : []).map(s => {
        const idx = Number.isInteger(s.index) ? s.index : 0;
        return `<button type="button" class="line" data-i="${idx}"><span class="tm">${time(s.start)}</span><span class="tx">${esc(s.text)}</span></button>`;
      }).join('');
      return `<!doctype html><html><head><meta charset="utf-8"><style>
        body{margin:0;background:#f6f7f9;color:#172033;font:14px/1.45 system-ui}
        .hd{position:sticky;top:0;background:#fff;border-bottom:1px solid #d9dee8;padding:10px 14px;font-weight:700}
        .line{display:grid;grid-template-columns:58px 1fr;width:100%;text-align:left;border:0;border-bottom:1px solid #e5e9f0;background:#fff;padding:9px 12px;color:inherit;cursor:pointer}
        .line:hover,.line.tr-hl{background:#fff4bf}
        .tm{font:700 11px ui-monospace,Menlo,monospace;color:#64748b}
        .tx{white-space:pre-wrap}
      </style></head><body><div class="hd">${esc(data && data.transcript_id || 'Transcript')}</div>${rows}</body></html>`;
    }

    function ensureFrameLoaded(targetUrl, sourceId) {
      const nextUrl = targetUrl || currentUrl;
      const nextSrc = sourceId || currentSourceId;
      if (srcLabel) srcLabel.textContent = (TRANSCRIPT_SOURCES[nextSrc] && TRANSCRIPT_SOURCES[nextSrc].short) || nextSrc.toUpperCase();
      if (frameStarted && nextUrl === currentUrl) return;
      currentUrl = nextUrl;
      currentSourceId = nextSrc;
      frameLoaded = false;
      if (!frameStarted) {
        frameStarted = true;
        frame.addEventListener('load', () => {
          frameLoaded = true;
          try { if (currentSourceId === DEFAULT_SOURCE) injectSectionButtons(frame.contentDocument); } catch {}
          if (pendingJump) {
            const ref = pendingJump;
            pendingJump = null;
            setTimeout(() => applyJumpInFrame(ref), 80);
          }
        });
      }
      if (nextUrl.startsWith('/api/transcript-json/')) {
        frame.removeAttribute('src');
        fetch(nextUrl)
          .then(r => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(data => {
            frame.srcdoc = transcriptJsonToHtml(data);
          })
          .catch(err => {
            frame.srcdoc = `<!doctype html><html><body style="font:13px system-ui;padding:16px;color:#b42318">Could not load transcript: ${err.message}</body></html>`;
          });
      } else {
        frame.removeAttribute('srcdoc');
        frame.src = nextUrl;
      }
    }

    function setOpen(open, opts = {}) {
      document.body.classList.toggle('tr-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        const srcId = (opts && opts.source) || currentSourceId || DEFAULT_SOURCE;
        const srcInfo = TRANSCRIPT_SOURCES[srcId] || TRANSCRIPT_SOURCES[DEFAULT_SOURCE];
        ensureFrameLoaded(srcInfo.url, srcId);
        if (document.body.classList.contains('cfg-open')) {
          document.body.classList.remove('cfg-open');
          document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        }
        if (!(opts && opts.keepViolationsOpen) && document.body.classList.contains('vl-open')) {
          // Keep violations open only when explicitly requested (side-by-side)
        }
      }
    }

    function openAndJump(ref, opts = {}) {
      const target = ref || getCurrentBeatRef();
      const targetSrc = (target && target.source) || DEFAULT_SOURCE;
      const srcInfo = TRANSCRIPT_SOURCES[targetSrc] || TRANSCRIPT_SOURCES[DEFAULT_SOURCE];
      setOpen(true, {source: targetSrc, keepViolationsOpen: Boolean(opts && opts.keepViolationsOpen)});
      if (target) {
        rangeLabel.textContent = target.label;
        if (frameLoaded && currentUrl === srcInfo.url) applyJumpInFrame(target);
        else pendingJump = target;
      }
    }

    window.OPEN_TRANSCRIPT_REF = openAndJump;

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
        const timeRefs = parseRefsFromText(full).filter(r => r.kind === 'time');
        const segRefs = parseCrossEventRefs(full);
        const refs = [...timeRefs, ...segRefs];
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
          chip.onclick = () => openAndJump(ref, {keepViolationsOpen: document.body.classList.contains('vl-open')});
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

  function initActorPanel() {
    const cfg = window.EXPLAINER_CONFIG;
    const actorsUrl = cfg && cfg.actors;
    if (!actorsUrl) return;

    const widthKey = 'explainer-actors-width.v1';
    const zone = document.querySelector('#cfg-zone');
    if (!zone) return;

    const side = document.createElement('aside');
    side.id = 'actor-side';
    side.setAttribute('aria-label', 'Actor details');
    side.innerHTML = `
      <div id="actor-resize" role="separator" aria-orientation="vertical" aria-label="Resize actor panel" title="Drag to resize"></div>
      <div class="actor-hd">
        <h3>Actor</h3>
        <span class="actor-id" id="actor-id-label">—</span>
        <button type="button" id="actor-x" aria-label="Close actor panel">×</button>
      </div>
      <div id="actor-body"><p class="actor-msg">Open an actor link to load details…</p></div>`;
    document.body.appendChild(side);

    try {
      const savedW = parseInt(localStorage.getItem(widthKey) || '', 10);
      if (Number.isFinite(savedW) && savedW >= 300 && savedW <= window.innerWidth * 0.88) {
        side.style.setProperty('--actor-w', savedW + 'px');
      }
    } catch {}

    const body = side.querySelector('#actor-body');
    const idLabel = side.querySelector('#actor-id-label');
    const closeBtn = side.querySelector('#actor-x');
    const handle = side.querySelector('#actor-resize');
    let actors = {};
    let aliases = {};
    let loadPromise = null;

    function fetchJson(url) {
      return fetch(url).then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }

    function ensureLoaded() {
      if (loadPromise) return loadPromise;
      loadPromise = Promise.all([
        fetchJson(actorsUrl),
        cfg.actorAliases ? fetchJson(cfg.actorAliases) : Promise.resolve({})
      ]).then(([actorData, aliasData]) => {
        actors = actorData && typeof actorData === 'object' ? actorData : {};
        aliases = aliasData && typeof aliasData === 'object' ? aliasData : {};
        return {actors, aliases};
      }).catch(err => {
        loadPromise = null;
        throw err;
      });
      return loadPromise;
    }

    function canonicalId(id) {
      const raw = String(id || '').trim();
      if (actors[raw]) return raw;
      for (const [canonical, data] of Object.entries(aliases)) {
        if (raw === canonical || (Array.isArray(data.aliases) && data.aliases.includes(raw))) return canonical;
      }
      return raw;
    }

    function mergedActor(id) {
      const canonical = canonicalId(id);
      const base = actors[canonical];
      if (!base) return null;
      const aliasData = aliases[canonical] || {};
      const sourceIds = [canonical, ...(Array.isArray(aliasData.aliases) ? aliasData.aliases : [])];
      const merged = {...base};
      const union = key => {
        const values = [];
        sourceIds.forEach(sid => {
          const source = actors[sid];
          if (!source || !Array.isArray(source[key])) return;
          source[key].forEach(v => {
            if (!values.includes(v)) values.push(v);
          });
        });
        merged[key] = values;
      };
      union('aliases');
      union('incidents');
      union('transcripts');
      union('segment_labels');
      union('tags');
      const appearances = [];
      const keyStatements = [];
      sourceIds.forEach(sid => {
        const source = actors[sid];
        if (!source) return;
        (source.appearances || []).forEach(a => {
          const existing = appearances.find(x => x.transcript_id === a.transcript_id);
          if (existing) {
            existing.segment_indices = Array.from(new Set([...existing.segment_indices, ...a.segment_indices])).sort((a, b) => a - b);
            existing.segment_labels = Array.from(new Set([...existing.segment_labels, ...a.segment_labels])).sort();
            existing.segment_count = existing.segment_indices.length;
          } else {
            appearances.push({...a, segment_indices: [...a.segment_indices], segment_labels: [...a.segment_labels]});
          }
        });
        (source.key_statements || []).forEach(k => {
          if (!keyStatements.some(x => x.quote === k.quote && x.transcript === k.transcript && x.segment === k.segment)) {
            keyStatements.push(k);
          }
        });
      });
      merged.appearances = appearances;
      merged.key_statements = keyStatements;
      merged.appearance_count = appearances.length;
      merged.segment_count = appearances.reduce((n, a) => n + (a.segment_count || a.segment_indices.length), 0);
      return {id: canonical, actor: merged};
    }

    function resolveActor(id) {
      return mergedActor(id);
    }

    function openWidth(id, cls) {
      if (!document.body.classList.contains(cls)) return 0;
      const el = document.getElementById(id);
      return el ? Math.round(el.getBoundingClientRect().width) : 0;
    }

    function layout() {
      let off = openWidth('vl-side', 'vl-open') + openWidth('tr-side', 'tr-open') + openWidth('law-side', 'law-open');
      if (window.innerWidth - off < 320) off = 0;
      side.style.setProperty('--actor-right', off + 'px');
    }

    new MutationObserver(layout).observe(document.body, {attributes: true, attributeFilter: ['class']});
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(layout);
      ['vl-side', 'tr-side', 'law-side'].forEach(id => {
        const el = document.getElementById(id);
        if (el) ro.observe(el);
      });
    }
    window.addEventListener('resize', layout);
    layout();

    function setOpen(open) {
      document.body.classList.toggle('actor-open', open);
      if (open) {
        document.body.classList.remove('cfg-open', 'th-open');
        document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#th-btn')?.setAttribute('aria-expanded', 'false');
      }
      layout();
    }

    function appendSection(title, values) {
      const list = Array.isArray(values) ? values : [values];
      const clean = list.filter(v => v !== null && v !== undefined && String(v).trim());
      if (!clean.length) return;
      const sec = document.createElement('section');
      sec.className = 'actor-section';
      const h = document.createElement('h4');
      h.textContent = title;
      sec.appendChild(h);
      if (clean.length === 1) {
        const d = document.createElement('div');
        d.textContent = String(clean[0]);
        sec.appendChild(d);
      } else {
        const ul = document.createElement('ul');
        ul.className = 'actor-list';
        clean.forEach(v => {
          const li = document.createElement('li');
          li.textContent = String(v);
          ul.appendChild(li);
        });
        sec.appendChild(ul);
      }
      body.appendChild(sec);
    }

    function appendKeyStatements(statements) {
      if (!Array.isArray(statements) || !statements.length) return;
      const sec = document.createElement('section');
      sec.className = 'actor-section';
      const h = document.createElement('h4');
      h.textContent = 'Key statements';
      sec.appendChild(h);
      statements.forEach(k => {
        const card = document.createElement('article');
        card.className = 'actor-statement';
        const quote = document.createElement('blockquote');
        quote.textContent = k.quote || '';
        const meta = document.createElement('div');
        meta.className = 'actor-statement-meta';
        meta.textContent = `${k.transcript || 'Transcript unavailable'}${k.segment !== null && k.segment !== undefined && k.segment !== '' ? ` · segment ${k.segment}` : ''}`;
        card.append(quote, meta);
        if (k.context) {
          const context = document.createElement('div');
          context.className = 'actor-statement-context';
          context.textContent = k.context;
          card.appendChild(context);
        }
        sec.appendChild(card);
      });
      body.appendChild(sec);
    }

    function appendAppearances(appearances) {
      if (!Array.isArray(appearances) || !appearances.length) return;
      const sec = document.createElement('section');
      sec.className = 'actor-section';
      const h = document.createElement('h4');
      h.textContent = 'Transcript appearances';
      sec.appendChild(h);
      appearances.forEach(a => {
        const card = document.createElement('article');
        card.className = 'actor-appearance';
        const title = document.createElement('strong');
        title.textContent = a.transcript_id || 'Transcript';
        const count = document.createElement('span');
        count.textContent = `${a.segment_count || a.segment_indices.length} mapped segment${(a.segment_count || a.segment_indices.length) === 1 ? '' : 's'}`;
        card.append(title, count);
        if (a.segment_labels.length) {
          const labels = document.createElement('span');
          labels.textContent = `Labels: ${a.segment_labels.join(', ')}`;
          card.appendChild(labels);
        }
        if (a.segment_indices.length) {
          const indices = document.createElement('span');
          indices.textContent = `Segments: ${a.segment_indices.join(', ')}`;
          card.appendChild(indices);
        }
        sec.appendChild(card);
      });
      body.appendChild(sec);
    }

    async function openActorRef(id) {
      const raw = String(id || '').trim();
      setOpen(true);
      idLabel.textContent = raw || 'Actor';
      body.innerHTML = '<p class="actor-msg">Loading actor…</p>';
      try {
        await ensureLoaded();
        const resolved = resolveActor(raw);
        body.replaceChildren();
        if (!resolved) {
          const p = document.createElement('p');
          p.className = 'actor-msg err';
          p.textContent = `No actor registry entry for ${raw}.`;
          body.appendChild(p);
          return;
        }
        const {id: canonical, actor} = resolved;
        idLabel.textContent = canonical;
        const name = document.createElement('h4');
        name.className = 'actor-name';
        name.textContent = actor.name || canonical;
        body.appendChild(name);
        if (actor.role) {
          const role = document.createElement('div');
          role.className = 'actor-role';
          role.textContent = actor.role;
          body.appendChild(role);
        }
        appendSection('Organization', actor.organization);
        appendSection('Identification confidence', actor.identification_confidence);
        appendSection('Incidents', actor.incidents);
        appendSection('Aliases', actor.aliases);
        appendKeyStatements(actor.key_statements);
        appendAppearances(actor.appearances);
        appendSection('Segment labels', actor.segment_labels);
        appendSection('Tags', actor.tags);
        const aliasData = aliases[canonical];
        if (aliasData && Array.isArray(aliasData.aliases) && aliasData.aliases.length) {
          appendSection('Legacy actor IDs', aliasData.aliases);
        }
        if (aliasData && aliasData.reason) appendSection('Alias decision', aliasData.reason);
      } catch (err) {
        body.innerHTML = `<p class="actor-msg err">Could not load actor: ${err.message}</p>`;
      }
    }

    function appendTextWithActorLinks(container, text, opts = {}) {
      const s = String(text || '');
      const re = /\[\[(SPK-[^\]]+)\]\]/g;
      let last = 0;
      let m;
      const appendPlain = t => {
        if (typeof window.APPEND_TEXT_WITH_LAW_LINKS === 'function') {
          window.APPEND_TEXT_WITH_LAW_LINKS(container, t, {hint: opts.hint || ''});
        } else {
          container.appendChild(document.createTextNode(t));
        }
      };
      while ((m = re.exec(s))) {
        if (m.index > last) appendPlain(s.slice(last, m.index));
        const id = m[1];
        const actor = resolveActor(id);
        const label = actor ? actor.actor.name || id : id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'actor-inline-link';
        btn.textContent = label;
        btn.title = `Open actor: ${label}`;
        btn.onclick = ev => {
          ev.stopPropagation();
          openActorRef(id);
        };
        container.appendChild(btn);
        last = re.lastIndex;
      }
      if (last < s.length) appendPlain(s.slice(last));
    }

    window.OPEN_ACTOR_REF = openActorRef;
    window.APPEND_TEXT_WITH_ACTOR_LINKS = appendTextWithActorLinks;
    ensureLoaded().catch(() => {});

    closeBtn.onclick = () => setOpen(false);
    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      document.body.classList.add('actor-resizing');
      const onMove = ev => {
        const minW = 300;
        const maxW = Math.floor(window.innerWidth * 0.88);
        const w = Math.max(minW, Math.min(maxW, window.innerWidth - ev.clientX - openWidth('vl-side', 'vl-open') - openWidth('tr-side', 'tr-open') - openWidth('law-side', 'law-open')));
        side.style.setProperty('--actor-w', w + 'px');
      };
      const onUp = () => {
        document.body.classList.remove('actor-resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        try { localStorage.setItem(widthKey, String(parseInt(side.style.getPropertyValue('--actor-w'), 10))); } catch {}
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('actor-open')) setOpen(false);
    });
  }

  function initViolationsPanel() {
    if (!isPanelEnabled('violations')) return;
    const cfg = window.EXPLAINER_CONFIG;
    const violationsUrl = cfg && cfg.violations;
    if (!violationsUrl) return;

    const widthKey = 'explainer-violations-width.v1';
    const zone = document.querySelector('#cfg-zone');
    if (!zone) return;

    const btn = document.createElement('button');
    btn.id = 'vl-btn';
    btn.type = 'button';
    btn.title = 'Violations register (LA8159)';
    btn.setAttribute('aria-label', 'Toggle violations panel');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'vl-side');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 9v5"/><path d="M12 17h.01"/></svg>';
    zone.appendChild(btn);

    const side = document.createElement('aside');
    side.id = 'vl-side';
    side.setAttribute('aria-label', 'Violations register');
    side.innerHTML = `
      <div id="vl-resize" role="separator" aria-orientation="vertical" aria-label="Resize violations panel" title="Drag to resize"></div>
      <div class="vl-hd">
        <h3>Violations</h3>
        <span class="vl-count" id="vl-count-label">—</span>
        <button type="button" class="vl-hd-btn" id="vl-sync-beat" title="Highlight violations referenced in the current beat">Current beat</button>
        <button type="button" id="vl-x" aria-label="Close violations panel">×</button>
      </div>
      <div class="vl-tools">
        <input id="vl-search" type="search" placeholder="Search ID, title, agent…" aria-label="Filter violations">
        <div class="vl-pills" role="group" aria-label="Jurisdiction filter">
          <button type="button" data-jur="ALL" class="on">ALL</button>
          <button type="button" data-jur="CL">CL</button>
          <button type="button" data-jur="BR">BR</button>
          <button type="button" data-jur="INT">INT</button>
        </div>
      </div>
      <div id="vl-list"><p class="vl-meta">Open to load violations…</p></div>`;
    document.body.appendChild(side);

    try {
      const savedW = parseInt(localStorage.getItem(widthKey) || '', 10);
      if (Number.isFinite(savedW) && savedW >= 300 && savedW <= window.innerWidth * 0.88) {
        side.style.setProperty('--vl-w', savedW + 'px');
      }
    } catch {}

    const listEl = side.querySelector('#vl-list');
    const countLabel = side.querySelector('#vl-count-label');
    const syncBtn = side.querySelector('#vl-sync-beat');
    const closeBtn = side.querySelector('#vl-x');
    const searchEl = side.querySelector('#vl-search');
    const jurBtns = Array.from(side.querySelectorAll('.vl-pills button'));
    const handle = side.querySelector('#vl-resize');

    let entries = [];
    let loaded = false;
    let loadingPromise = null;
    let jurFilter = 'ALL';
    let highlightedIds = new Set();
    const detailCache = new Map();
    const expandedIds = new Set();
    const scriptTexts = new Map();
    let scriptPromise = null;
    let activeNarrateId = null;
    let activeNarrateAudio = null;
    let activeNarrateTimer = null;

    function parseCsvRows(csvText) {
      const rows = [];
      let row = [], cell = '', inQuotes = false;
      for (let i = 0; i < csvText.length; i++) {
        const ch = csvText[i];
        if (inQuotes) {
          if (ch === '"' && csvText[i + 1] === '"') { cell += '"'; i++; }
          else if (ch === '"') inQuotes = false;
          else cell += ch;
        } else {
          if (ch === '"') inQuotes = true;
          else if (ch === ',') { row.push(cell); cell = ''; }
          else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
          else if (ch !== '\r') cell += ch;
        }
      }
      if (cell.length || row.length) { row.push(cell); rows.push(row); }
      return rows;
    }

    function ensureScriptLoaded() {
      if (scriptPromise) return scriptPromise;
      scriptPromise = fetch(`${violationsUrl}/script.csv`)
        .then(r => r.ok ? r.text() : '')
        .then(txt => {
          if (!txt) return;
          const rows = parseCsvRows(txt);
          for (let i = 1; i < rows.length; i++) {
            const [file, text] = rows[i];
            if (!file || !text) continue;
            const m = String(file).match(/((?:BR|CL|INT)-\d{3})/i);
            if (m) scriptTexts.set(m[1].toUpperCase(), text);
          }
        })
        .catch(() => {});
      return scriptPromise;
    }

    function stopViolationNarration() {
      if (activeNarrateTimer) { clearInterval(activeNarrateTimer); activeNarrateTimer = null; }
      if (activeNarrateAudio) {
        try { activeNarrateAudio.pause(); activeNarrateAudio.currentTime = 0; } catch {}
        activeNarrateAudio = null;
      }
      activeNarrateId = null;
      listEl.querySelectorAll('.vl-narrate-btn.playing').forEach(b => {
        b.classList.remove('playing');
        b.setAttribute('aria-pressed', 'false');
      });
    }

    function tryPlayViolationAudio(vid) {
      return new Promise(resolve => {
        const exts = ['mp3', 'wav'];
        let i = 0;
        const next = () => {
          if (i >= exts.length) return resolve(null);
          const a = new Audio();
          a.preload = 'auto';
          const done = ok => {
            a.removeEventListener('loadedmetadata', onOk);
            a.removeEventListener('error', onErr);
            if (ok && Number.isFinite(a.duration) && a.duration > 0) resolve(a);
            else next();
          };
          const onOk = () => done(true);
          const onErr = () => done(false);
          a.addEventListener('loadedmetadata', onOk, {once: true});
          a.addEventListener('error', onErr, {once: true});
          a.src = `${violationsUrl}/audio/${encodeURIComponent(vid + '.' + exts[i++])}`;
          a.load();
        };
        next();
      });
    }

    async function narrateViolation(entry, btnEl) {
      const vid = entry.violation_id;
      if (activeNarrateId === vid) {
        stopViolationNarration();
        return;
      }
      stopViolationNarration();
      activeNarrateId = vid;
      btnEl.classList.add('playing');
      btnEl.setAttribute('aria-pressed', 'true');

      await ensureScriptLoaded();
      let text = scriptTexts.get(vid);
      if (!text) {
        try {
          const d = await fetchDetail(vid);
          const parts = [`${vid}, rated ${(entry.severity || '').toLowerCase()}. ${entry.title || vid}.`];
          if (d.allegation_summary) parts.push(String(d.allegation_summary).replace(/\s+/g, ' ').slice(0, 320));
          text = parts.join(' ');
        } catch {
          text = `${vid}, rated ${(entry.severity || '').toLowerCase()}. ${entry.title || vid}.`;
        }
      }
      if (activeNarrateId !== vid) return;

      const gd = document.querySelector('#gd');
      const bub = document.querySelector('#bub');
      const tyEl = document.querySelector('#ty');
      const ghEl = document.querySelector('#gh');
      if (gd) gd.classList.add('talk');
      if (bub) bub.classList.add('on');
      if (tyEl) tyEl.textContent = '';
      if (ghEl) ghEl.textContent = text;

      const audio = await tryPlayViolationAudio(vid);
      if (activeNarrateId !== vid) return;

      let durMs = Math.max(4000, text.length * 42);
      if (audio) {
        activeNarrateAudio = audio;
        durMs = Math.max(1500, audio.duration * 1000);
        audio.currentTime = 0;
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
      }

      const started = performance.now();
      activeNarrateTimer = setInterval(() => {
        if (activeNarrateId !== vid) return;
        const elapsed = performance.now() - started;
        const frac = Math.min(1, elapsed / durMs);
        const chars = Math.floor(frac * text.length);
        if (tyEl) tyEl.textContent = text.slice(0, chars);
        if (ghEl) ghEl.textContent = text.slice(chars);
        if (frac >= 1) {
          clearInterval(activeNarrateTimer);
          activeNarrateTimer = null;
          if (!audio || audio.ended) {
            setTimeout(() => {
              if (activeNarrateId === vid) stopViolationNarration();
            }, 1200);
          } else {
            audio.addEventListener('ended', () => {
              if (activeNarrateId === vid) stopViolationNarration();
            }, {once: true});
          }
        }
      }, 30);
    }

    function parseViolationIds(text) {
      const s = String(text || '');
      const ids = [];
      const seen = new Set();
      const push = id => {
        const up = id.toUpperCase();
        if (!seen.has(up)) { seen.add(up); ids.push(up); }
      };
      // Expand ranges like "CL-036 to CL-040" or "CL-036–040" or "CL-036–CL-040"
      const rangeRe = /\b(BR|CL|INT)-(\d{3})\s*(?:to|[–\-])\s*(?:(BR|CL|INT)-)?(\d{3})\b/gi;
      let m;
      while ((m = rangeRe.exec(s))) {
        const p1 = m[1].toUpperCase();
        const p2 = (m[3] || p1).toUpperCase();
        const n1 = parseInt(m[2], 10);
        const n2 = parseInt(m[4], 10);
        if (p1 === p2 && n2 >= n1 && n2 - n1 <= 25) {
          for (let n = n1; n <= n2; n++) push(`${p1}-${String(n).padStart(3, '0')}`);
        } else {
          push(`${p1}-${String(n1).padStart(3, '0')}`);
          push(`${p2}-${String(n2).padStart(3, '0')}`);
        }
      }
      // Single IDs
      const singleRe = /\b(BR|CL|INT)-(\d{3})\b/gi;
      while ((m = singleRe.exec(s))) push(`${m[1].toUpperCase()}-${m[2]}`);
      return ids;
    }

    function getCurrentBeatViolationIds() {
      const texts = [
        document.querySelector('#tx h2')?.textContent || '',
        document.querySelector('#tx p')?.textContent || '',
        ...Array.from(document.querySelectorAll('#tx li')).map(el => el.textContent || ''),
        ...Array.from(document.querySelectorAll('#st text')).map(el => el.textContent || ''),
      ].join(' ');
      return parseViolationIds(texts);
    }

    async function ensureLoaded() {
      if (loaded) return;
      if (loadingPromise) return loadingPromise;
      listEl.innerHTML = '<p class="vl-meta">Loading violations index…</p>';
      loadingPromise = fetch(violationsUrl)
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then(data => {
          entries = Array.isArray(data.entries) ? data.entries : [];
          loaded = true;
          renderList();
        })
        .catch(err => {
          loadingPromise = null;
          listEl.innerHTML = `<p class="vl-meta" style="color:#c0281f">Could not load violations: ${err.message}</p>`;
        });
      return loadingPromise;
    }

    async function fetchDetail(vid) {
      if (detailCache.has(vid)) return detailCache.get(vid);
      const res = await fetch(`${violationsUrl}/${encodeURIComponent(vid)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      detailCache.set(vid, json);
      return json;
    }

    function appendTextWithSegmentLinks(container, text) {
      const s = String(text || '');
      const lawHint = (container && container.dataset && container.dataset.lawHint) || '';
      const appendPlain = (c, t) => {
        if (typeof window.APPEND_TEXT_WITH_ACTOR_LINKS === 'function') {
          window.APPEND_TEXT_WITH_ACTOR_LINKS(c, t, {hint: lawHint});
        } else if (typeof window.APPEND_TEXT_WITH_LAW_LINKS === 'function') {
          window.APPEND_TEXT_WITH_LAW_LINKS(c, t, {hint: lawHint});
        } else {
          c.appendChild(document.createTextNode(t));
        }
      };
      let lastIndex = 0;
      const matches = typeof window.PARSE_TRANSCRIPT_REF_MATCHES === 'function'
        ? window.PARSE_TRANSCRIPT_REF_MATCHES(s, 'latam-4')
        : [];
      for (const match of matches) {
        if (match.start > lastIndex) appendPlain(container, s.slice(lastIndex, match.start));
        const src = match.source;
        const segStart = match.segStart;
        const segEnd = match.segEnd;
        const short = (window.TRANSCRIPT_SOURCES && window.TRANSCRIPT_SOURCES[src] && window.TRANSCRIPT_SOURCES[src].short) || src.toUpperCase();
        const segTxt = segEnd > segStart ? `seg ${segStart}–${segEnd}` : `seg ${segStart}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tr-inline-link';
        btn.textContent = s.slice(match.start, match.end).trim();
        btn.title = `Open ${short} transcript at ${segTxt} (side-by-side)`;
        btn.onclick = ev => {
          ev.stopPropagation();
          if (typeof window.OPEN_TRANSCRIPT_REF === 'function') {
            window.OPEN_TRANSCRIPT_REF(
              {kind: 'seg', source: src, segStart, segEnd, label: `${short} ${segTxt}`},
              {keepViolationsOpen: true}
            );
          }
        };
        container.appendChild(btn);
        lastIndex = match.end;
      }
      if (lastIndex < s.length) {
        appendPlain(container, s.slice(lastIndex));
      }
    }

    function renderDetailInto(container, vid) {
      container.innerHTML = '<div class="vl-meta">Loading details…</div>';
      fetchDetail(vid)
        .then(d => {
          container.replaceChildren();
          if (d.allegation_summary) {
            const lbl = document.createElement('div');
            lbl.className = 'vl-detail-lbl';
            lbl.textContent = 'Summary';
            const p = document.createElement('div');
            appendTextWithSegmentLinks(p, d.allegation_summary);
            container.append(lbl, p);
          }
          if (d.evidentiary_strength) {
            const lbl = document.createElement('div');
            lbl.className = 'vl-detail-lbl';
            lbl.textContent = 'Evidentiary strength';
            const p = document.createElement('div');
            appendTextWithSegmentLinks(p, d.evidentiary_strength);
            container.append(lbl, p);
          }
          if (Array.isArray(d.legal_basis) && d.legal_basis.length) {
            const lbl = document.createElement('div');
            lbl.className = 'vl-detail-lbl';
            lbl.textContent = 'Legal basis';
            container.appendChild(lbl);
            d.legal_basis.forEach(lb => {
              const box = document.createElement('div');
              const nm = document.createElement('strong');
              const lbName = lb.article_name || lb.article_id || 'Article';
              if (typeof window.LAW_LINK === 'function') {
                nm.appendChild(window.LAW_LINK(lbName, {cite: lb.article_name || lb.article_id || '', eli: lb.article_id || ''}));
              } else nm.textContent = lbName;
              box.appendChild(nm);
              if (lb.applicability_rationale) {
                const rat = document.createElement('div');
                rat.className = 'vl-meta';
                rat.dataset.lawHint = lb.article_name || '';
                appendTextWithSegmentLinks(rat, lb.applicability_rationale.split(' | legacy')[0]);
                box.appendChild(rat);
              }
              if (lb.verbatim_text) {
                const q = document.createElement('div');
                q.className = 'vl-quote';
                q.textContent = lb.verbatim_text;
                box.appendChild(q);
              }
              container.appendChild(box);
            });
          }
          if (Array.isArray(d.related_violations) && d.related_violations.length) {
            const lbl = document.createElement('div');
            lbl.className = 'vl-detail-lbl';
            lbl.textContent = 'Related violations';
            const rel = document.createElement('div');
            rel.className = 'vl-rel';
            d.related_violations.forEach(rv => {
              const rb = document.createElement('button');
              rb.type = 'button';
              rb.textContent = rv;
              rb.onclick = () => openAndHighlight([rv], true);
              rel.appendChild(rb);
            });
            container.append(lbl, rel);
          }
        })
        .catch(err => {
          container.innerHTML = `<div class="vl-meta" style="color:#c0281f">Could not load ${vid}: ${err.message}</div>`;
        });
    }

    function renderList(scrollToFirstHighlight = false) {
      if (!loaded) return;
      const q = (searchEl.value || '').trim().toLowerCase();
      const filtered = entries.filter(e => {
        if (jurFilter !== 'ALL' && e.jurisdiction !== jurFilter) return false;
        if (q) {
          const hay = [
            e.violation_id, e.title, e.record_key, e.severity, e.status,
            ...(Array.isArray(e.primary_agents) ? e.primary_agents : []),
            ...(Array.isArray(e.supporting_agents) ? e.supporting_agents : []),
          ].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      countLabel.textContent = highlightedIds.size
        ? `${filtered.length} (${highlightedIds.size} in beat)`
        : `${filtered.length} / ${entries.length}`;
      listEl.replaceChildren();
      if (!filtered.length) {
        const empty = document.createElement('p');
        empty.className = 'vl-meta';
        empty.textContent = 'No matching violations.';
        listEl.appendChild(empty);
        return;
      }
      let firstHl = null;
      filtered.forEach(e => {
        const isHl = highlightedIds.has(e.violation_id);
        const card = document.createElement('div');
        card.className = 'vl-card' + (isHl ? ' vl-hl' : '');
        card.dataset.vid = e.violation_id;

        const hd = document.createElement('div');
        hd.className = 'vl-card-hd';
        const idEl = document.createElement('span');
        idEl.className = 'vl-id';
        idEl.textContent = e.violation_id;
        const sevEl = document.createElement('span');
        sevEl.className = 'vl-sev ' + (e.severity || '');
        sevEl.textContent = e.severity || 'INFO';
        const stEl = document.createElement('span');
        stEl.className = 'vl-status';
        stEl.textContent = e.status || '';
        const narBtn = document.createElement('button');
        narBtn.type = 'button';
        narBtn.className = 'vl-narrate-btn' + (activeNarrateId === e.violation_id ? ' playing' : '');
        narBtn.title = `Narrate ${e.violation_id}`;
        narBtn.setAttribute('aria-label', `Narrate ${e.violation_id}`);
        narBtn.setAttribute('aria-pressed', String(activeNarrateId === e.violation_id));
        narBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
        narBtn.onclick = ev => {
          ev.stopPropagation();
          narrateViolation(e, narBtn);
        };
        hd.append(idEl, sevEl, stEl, narBtn);

        const title = document.createElement('div');
        title.className = 'vl-title';
        title.textContent = e.title || e.violation_id;

        const meta = document.createElement('div');
        meta.className = 'vl-meta';
        const agents = [...(e.primary_agents || [])].join(', ');
        meta.textContent = [e.jurisdiction, e.incident_date, agents].filter(Boolean).join(' · ');

        const detail = document.createElement('div');
        detail.className = 'vl-detail';
        const isExpanded = expandedIds.has(e.violation_id);
        detail.hidden = !isExpanded;
        if (isExpanded) renderDetailInto(detail, e.violation_id);

        const toggleExpand = () => {
          if (expandedIds.has(e.violation_id)) {
            expandedIds.delete(e.violation_id);
            detail.hidden = true;
          } else {
            expandedIds.add(e.violation_id);
            detail.hidden = false;
            renderDetailInto(detail, e.violation_id);
          }
        };
        hd.onclick = toggleExpand;
        title.onclick = toggleExpand;

        card.append(hd, title, meta, detail);
        listEl.appendChild(card);
        if (isHl && !firstHl) firstHl = card;
      });
      if (scrollToFirstHighlight && firstHl) {
        firstHl.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
    }

    function setOpen(open) {
      document.body.classList.toggle('vl-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        document.body.classList.remove('cfg-open', 'tr-open', 'th-open');
        document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#tr-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#th-btn')?.setAttribute('aria-expanded', 'false');
      }
    }

    async function openAndHighlight(ids, autoExpandFirst = false) {
      const targetIds = Array.isArray(ids) ? ids : [];
      highlightedIds = new Set(targetIds.map(x => x.toUpperCase()));
      if (autoExpandFirst && targetIds.length) expandedIds.add(targetIds[0].toUpperCase());
      if (targetIds.length && jurFilter !== 'ALL') {
        jurFilter = 'ALL';
        jurBtns.forEach(b => b.classList.toggle('on', b.dataset.jur === 'ALL'));
      }
      setOpen(true);
      await ensureLoaded();
      renderList(true);
    }

    btn.onclick = () => {
      const opening = !document.body.classList.contains('vl-open');
      if (opening) openAndHighlight(getCurrentBeatViolationIds(), false);
      else setOpen(false);
    };
    closeBtn.onclick = () => setOpen(false);
    syncBtn.onclick = () => openAndHighlight(getCurrentBeatViolationIds(), false);
    searchEl.addEventListener('input', () => renderList(false));
    searchEl.addEventListener('keydown', e => e.stopPropagation());
    jurBtns.forEach(jb => {
      jb.onclick = () => {
        jurFilter = jb.dataset.jur;
        jurBtns.forEach(b => b.classList.toggle('on', b === jb));
        renderList(false);
      };
    });

    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      document.body.classList.add('vl-resizing');
      const onMove = ev => {
        const minW = 300;
        const maxW = Math.floor(window.innerWidth * 0.88);
        const nextW = Math.max(minW, Math.min(maxW, Math.round(window.innerWidth - ev.clientX)));
        side.style.setProperty('--vl-w', nextW + 'px');
        try { localStorage.setItem(widthKey, String(nextW)); } catch {}
      };
      const onUp = () => {
        document.body.classList.remove('vl-resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('vl-open')) setOpen(false);
    });

    // Auto-sync when beat changes while panel is open
    const txEl = document.querySelector('#tx');
    if (txEl) {
      const txObs = new MutationObserver(() => {
        if (document.body.classList.contains('vl-open')) {
          highlightedIds = new Set(getCurrentBeatViolationIds());
          renderList(true);
        }
      });
      txObs.observe(txEl, {childList: true});
    }

    // Character bubble integration: "Violations" button in #qm + clickable pills when bubble mentions IDs
    const bq = document.querySelector('#bq');
    const qm = document.querySelector('#qm');
    if (bq && qm) {
      const vlQuickBtn = document.createElement('button');
      vlQuickBtn.type = 'button';
      vlQuickBtn.className = 'note-trigger';
      vlQuickBtn.textContent = 'Violations';
      vlQuickBtn.onclick = () => openAndHighlight(getCurrentBeatViolationIds(), false);
      const closeAskBtn = qm.querySelector('#qx');
      if (closeAskBtn) qm.insertBefore(vlQuickBtn, closeAskBtn);
      else qm.appendChild(vlQuickBtn);

      const refsBar = document.createElement('div');
      refsBar.id = 'vl-bub-refs';
      refsBar.hidden = true;
      bq.insertBefore(refsBar, document.querySelector('#note-panel') || qm);

      let lastText = '';
      function syncBubbleVids() {
        const ty = document.querySelector('#ty')?.textContent || '';
        const gh = document.querySelector('#gh')?.textContent || '';
        const full = (ty + gh).trim();
        if (full === lastText) return;
        lastText = full;
        const ids = parseViolationIds(full);
        refsBar.replaceChildren();
        if (!ids.length) { refsBar.hidden = true; return; }
        const lbl = document.createElement('span');
        lbl.className = 'vl-lbl';
        lbl.textContent = 'Violations:';
        refsBar.appendChild(lbl);
        ids.forEach(vid => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.textContent = vid;
          chip.title = `Open violation ${vid}`;
          chip.onclick = () => openAndHighlight([vid], true);
          refsBar.appendChild(chip);
        });
        refsBar.hidden = false;
      }

      const bt = document.querySelector('#bt');
      if (bt) {
        const btObs = new MutationObserver(syncBubbleVids);
        btObs.observe(bt, {childList: true, characterData: true, subtree: true});
      }
      syncBubbleVids();
    }
  }

  function initLawPanel() {
    if (!isPanelEnabled('law')) return;
    const zone = document.querySelector('#cfg-zone');
    if (!zone) return;
    const API = '/api/laws';
    const widthKey = 'explainer-law-width.v1';

    const btn = document.createElement('button');
    btn.id = 'law-btn';
    btn.type = 'button';
    btn.title = 'Law library (legal references)';
    btn.setAttribute('aria-label', 'Toggle law panel');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'law-side');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18"/><path d="M5 21h14"/><path d="M4 7h16"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/></svg>';
    zone.appendChild(btn);

    const side = document.createElement('aside');
    side.id = 'law-side';
    side.setAttribute('aria-label', 'Law text');
    side.innerHTML = `
      <div id="law-resize" role="separator" aria-orientation="vertical" aria-label="Resize law panel" title="Drag to resize"></div>
      <div class="law-hd">
        <h3>Law</h3>
        <span class="law-src" id="law-src-label">—</span>
        <span class="law-range" id="law-range-label">Library</span>
        <button type="button" id="law-x" aria-label="Close law panel">×</button>
      </div>
      <div class="law-tools">
        <select id="law-select" aria-label="Choose a law"><option value="">Loading laws…</option></select>
        <input id="law-search" type="search" placeholder="Filter articles…" aria-label="Filter articles">
      </div>
      <div id="law-body"><p class="law-msg">Click a legal reference to read the article here.</p></div>`;
    document.body.appendChild(side);

    try {
      const savedW = parseInt(localStorage.getItem(widthKey) || '', 10);
      if (Number.isFinite(savedW) && savedW >= 300 && savedW <= window.innerWidth * 0.88) {
        side.style.setProperty('--law-w', savedW + 'px');
      }
    } catch {}

    const body = side.querySelector('#law-body');
    const srcLabel = side.querySelector('#law-src-label');
    const rangeLabel = side.querySelector('#law-range-label');
    const select = side.querySelector('#law-select');
    const searchEl = side.querySelector('#law-search');
    const closeBtn = side.querySelector('#law-x');
    const handle = side.querySelector('#law-resize');

    let lawsIndex = null;
    let indexPromise = null;
    let reqId = 0;
    const lawCache = new Map();
    const resolveCache = new Map();
    const current = {lawId: null, articleKey: null};

    function fetchJson(url) {
      return fetch(url).then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }

    function msg(text, isErr) {
      const p = document.createElement('p');
      p.className = 'law-msg' + (isErr ? ' err' : '');
      p.textContent = text;
      return p;
    }

    // ---- Stacking: sit to the LEFT of whichever right-hand panels are open ----
    function openWidth(id, cls) {
      if (!document.body.classList.contains(cls)) return 0;
      const el = document.getElementById(id);
      return el ? Math.round(el.getBoundingClientRect().width) : 0;
    }
    function layout() {
      let off = openWidth('vl-side', 'vl-open') + openWidth('tr-side', 'tr-open');
      if (window.innerWidth - off < 320) off = 0; // not enough room: overlay instead
      side.style.setProperty('--law-right', off + 'px');
    }
    new MutationObserver(layout).observe(document.body, {attributes: true, attributeFilter: ['class']});
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(layout);
      ['vl-side', 'tr-side'].forEach(id => { const el = document.getElementById(id); if (el) ro.observe(el); });
    }
    window.addEventListener('resize', layout);
    layout();

    function setOpen(open) {
      document.body.classList.toggle('law-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (!open) stopAudio();
      if (open) {
        // Never closes #vl-side / #tr-side: the law panel stacks beside them.
        document.body.classList.remove('cfg-open', 'th-open');
        document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#th-btn')?.setAttribute('aria-expanded', 'false');
      }
      layout();
    }

    // ---- Library index ----
    function fillSelect() {
      select.replaceChildren();
      const ph = document.createElement('option');
      ph.value = '';
      ph.textContent = 'Choose a law…';
      select.appendChild(ph);
      const groups = new Map();
      (lawsIndex || []).forEach(l => {
        if (!groups.has(l.jurisdiction)) {
          const g = document.createElement('optgroup');
          g.label = l.jurisdiction;
          groups.set(l.jurisdiction, g);
          select.appendChild(g);
        }
        const o = document.createElement('option');
        o.value = l.id;
        const lang = l.jurisdiction === 'INT' && l.language ? ' [' + String(l.language).toUpperCase() + ']' : '';
        o.textContent = `${l.title}${lang} (${l.article_count})`;
        groups.get(l.jurisdiction).appendChild(o);
      });
      select.value = current.lawId || '';
    }
    function loadIndex() {
      if (indexPromise) return indexPromise;
      indexPromise = fetchJson(API)
        .then(d => { lawsIndex = Array.isArray(d.laws) ? d.laws : []; fillSelect(); return lawsIndex; })
        .catch(err => {
          indexPromise = null;
          select.innerHTML = '<option value="">Law library unavailable</option>';
          throw err;
        });
      return indexPromise;
    }
    function getLaw(id) {
      if (!lawCache.has(id)) {
        lawCache.set(id, fetchJson(`${API}/${encodeURIComponent(id)}`).catch(err => { lawCache.delete(id); throw err; }));
      }
      return lawCache.get(id);
    }

    // ---- Citation parsing ----
    const WORD = "[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÿ0-9_'’\\-]*";
    const CONN = '(?:de|del|la|las|los|do|da|dos|das|of|the|y|e|and|no)';
    const NAMEHEAD = `(?:(?:Ley|Lei|Law|Decreto|DFL|DL)\\s+(?:N[\u00b0\u00ba.o]*\\s*)?\\d+(?:\\.\\d{3})*(?:/\\d+)?|${WORD})`;
    const NAME = `${NAMEHEAD}(?:[\\s,]+(?:${CONN}[\\s,]+)*${WORD}){0,7}`;
    const ART = '(?:Arts?|Artigos?|Art[ií]culos?|Articles?)\\.?\\s*(\\d+(?:[\\s-]*(?:bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies))?(?:\\s*[Nn][°º.o]*\\s*\\d+)?)(?:\\s*,?\\s*(?:letra|inciso|numeral|let\\.)\\s*\\(?[a-z0-9]+\\)?)?';
    const TITLE = `[A-ZÁÉÍÓÚÑ][A-Za-zÀ-ÿ'’]*(?:\\s+(?:${CONN}\\s+)*[A-ZÁÉÍÓÚÑ][A-Za-zÀ-ÿ'’]*){0,4}`;
    const CITE_SRC = `(?:(${NAME}),?\\s+)?(${ART})(?:\\s+(?:(?:of|do|da|de)\\s+)?([A-Z][A-Z0-9_]{3,}))?(?:\\s+(?:of|de|do|da|del)\\s+(?:(?:la|el|the)\\s+)?(${NAME}))?(?:\\s*—\\s*(${TITLE})(?=\\s*(?:[.;:,)\\]|\\n]|$)))?`;
    const ELI_SRC = '\\b[A-Z]{2,5}\\.[A-Z0-9]+(?:\\.[A-Za-z0-9_]+)*\\.Art\\.[A-Za-z0-9_]+(?:\\.\\d+)?';

    function hintNameOf(hint) {
      return String(hint || '').replace(/,?\s*\b(?:Arts?|Artigos?|Art[ií]culos?|Articles?)\b[\s\S]*$/i, '').trim();
    }

    // Finds legal references in free text. A bare "Art. N" is only linked when a law
    // name appears with it, or when `hint` (e.g. the legal_basis article_name) supplies one.
    function parseLawRefs(text, hint) {
      const s = String(text || '');
      const hintName = hintNameOf(hint);
      const refs = [];
      const overlaps = (a, b) => refs.some(r => a < r.end && b > r.start);
      let m;
      const eliRe = new RegExp(ELI_SRC, 'g');
      while ((m = eliRe.exec(s))) {
        refs.push({start: m.index, end: m.index + m[0].length, raw: m[0], cite: '', eli: m[0]});
      }
      const re = new RegExp(CITE_SRC, 'g');
      while ((m = re.exec(s))) {
        if (m[0].length === 0) { re.lastIndex++; continue; }
        const name = (m[1] || '').trim();
        const code = m[4] || '';
        const tailName = (m[5] || '').trim();
        const title = m[6] || '';
        if (overlaps(m.index, m.index + m[0].length)) continue;
        const nameParts = [name, code, tailName].filter(Boolean);
        if (!nameParts.length && hintName) nameParts.push(hintName);
        if (!nameParts.length) continue; // bare article number with no law context
        const cite = `${nameParts.join(' ')} ${m[2].trim()}${title ? ' — ' + title : ''}`;
        let raw = m[0];
        while (/[.,;:]$/.test(raw)) raw = raw.slice(0, -1);
        refs.push({start: m.index, end: m.index + raw.length, raw, cite: cite.replace(/[.,;:]+(?= Art)/, ''), eli: ''});
      }
      return refs.sort((a, b) => a.start - b.start);
    }

    // ---- Resolve + open ----
    function resolveLaw(t) {
      if (t.lawId && t.article) return Promise.resolve({law_id: t.lawId, article_key: t.article, candidates: []});
      const k = [t.cite || '', t.eli || '', t.strict ? 's' : ''].join('||');
      if (!resolveCache.has(k)) {
        const qs = new URLSearchParams();
        if (t.cite) qs.set('cite', t.cite);
        if (t.eli) qs.set('eli', t.eli);
        if (t.strict) qs.set('strict', '1');
        resolveCache.set(k, fetch(`${API}/resolve?${qs}`).then(r => (r.ok ? r.json() : null)).catch(() => null));
      }
      return resolveCache.get(k);
    }

    // ---- Listening: recorded audio (law/_audio) first, browser voice as fallback ----
    const player = {token: 0, audio: null};
    const articleByEl = new WeakMap();
    let lawLang = 'es';
    let listenBtn = null;

    function setPlayingUi(el) {
      body.querySelectorAll('.law-art.playing').forEach(x => x.classList.remove('playing'));
      body.querySelectorAll('.law-play[aria-pressed="true"]').forEach(b => {
        b.setAttribute('aria-pressed', 'false');
        b.textContent = '\u25B6';
      });
      if (el) {
        el.classList.add('playing');
        const b = el.querySelector('.law-play');
        if (b) { b.setAttribute('aria-pressed', 'true'); b.textContent = '\u25A0'; }
      }
    }
    function updateListenBtn(playing) {
      if (!listenBtn) return;
      listenBtn.textContent = playing ? '\u25A0 Stop' : '\u25B6 Listen to this law';
      listenBtn.setAttribute('aria-pressed', String(playing));
    }
    function stopAudio() {
      player.token++;
      if (player.audio) { try { player.audio.pause(); } catch {} player.audio = null; }
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
      setPlayingUi(null);
      updateListenBtn(false);
    }
    function playFile(url) {
      return new Promise(resolve => {
        const au = new Audio();
        player.audio = au;
        au.preload = 'auto';
        au.onended = () => resolve(true);
        au.onerror = () => resolve(false);
        au.src = url;
        const p = au.play();
        if (p && p.catch) p.catch(() => resolve(false));
      });
    }
    function speak(text, lang, token) {
      return new Promise(resolve => {
        if (!text || !('speechSynthesis' in window)) return resolve(false);
        const bcp = {es: 'es-CL', pt: 'pt-BR', en: 'en-US'}[lang] || lang || 'es-CL';
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang === bcp) || voices.find(v => v.lang.slice(0, 2) === bcp.slice(0, 2));
        // Browsers cut long utterances: speak sentence-sized chunks back to back.
        const chunks = text.match(/[^.;:!?]+[.;:!?]*\s*/g) || [text];
        const parts = [];
        let cur = '';
        chunks.forEach(c => {
          if ((cur + c).length > 220 && cur) { parts.push(cur); cur = c; } else cur += c;
        });
        if (cur.trim()) parts.push(cur);
        let i = 0;
        const next = () => {
          if (token !== player.token) return resolve(false);
          if (i >= parts.length) return resolve(true);
          const u = new SpeechSynthesisUtterance(parts[i++]);
          u.lang = bcp;
          if (voice) u.voice = voice;
          u.onend = next;
          u.onerror = () => resolve(false);
          window.speechSynthesis.speak(u);
        };
        next();
      });
    }
    async function narrate(a, el, token) {
      setPlayingUi(el);
      el.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      let done = false;
      if (a.audio && a.audio.available) done = await playFile(a.audio.url);
      if (token !== player.token) return false;
      if (!done) done = await speak(a.narration, (a.audio && a.audio.lang) || lawLang, token);
      return token === player.token && done;
    }
    function toggleArticle(a, el) {
      if (el.classList.contains('playing')) { stopAudio(); return; }
      stopAudio();
      const t = player.token;
      narrate(a, el, t).then(() => { if (t === player.token) setPlayingUi(null); });
    }
    async function playAll(startEl) {
      stopAudio();
      const t = player.token;
      updateListenBtn(true);
      let started = !startEl;
      for (const el of Array.from(body.querySelectorAll('.law-art'))) {
        if (el.hidden) continue;
        if (!started) { if (el === startEl) started = true; else continue; }
        const a = articleByEl.get(el);
        if (!a || !(a.narration || (a.audio && a.audio.available))) continue;
        await narrate(a, el, t);
        if (t !== player.token) return;
      }
      if (t === player.token) { setPlayingUi(null); updateListenBtn(false); }
    }

    function articleBlock(a, isTarget) {
      const el = document.createElement('article');
      el.className = 'law-art' + (isTarget ? ' hl' : '');
      el.id = 'law-' + a.anchor;
      el.dataset.key = a.key;
      el.dataset.eli = a.eli_canonical || a.eli || '';
      el.dataset.hay = [a.heading, a.title, a.eli, a.eli_canonical, a.theme, a.tags, a.text].join(' ').toLowerCase();
      articleByEl.set(el, a);
      const hd = document.createElement('div');
      hd.className = 'law-art-hd';
      const strong = document.createElement('strong');
      strong.textContent = a.heading;
      hd.appendChild(strong);
      if (a.title && a.title !== a.heading) {
        const t = document.createElement('span');
        t.textContent = a.title;
        hd.appendChild(t);
      }
      if (a.narration || (a.audio && a.audio.available)) {
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'law-play';
        pb.textContent = '\u25B6';
        pb.setAttribute('aria-pressed', 'false');
        pb.setAttribute('aria-label', 'Listen to ' + a.heading);
        pb.title = a.audio && a.audio.available ? 'Listen (recorded audio)' : 'Read aloud (browser voice; no recording yet)';
        pb.onclick = ev => { ev.stopPropagation(); toggleArticle(a, el); };
        hd.appendChild(pb);
      }
      el.appendChild(hd);
      const eliTxt = a.eli_canonical || a.eli;
      if (eliTxt) {
        const e = document.createElement('div');
        e.className = 'law-art-eli';
        e.textContent = eliTxt + (a.eli && a.eli !== eliTxt ? '  (source: ' + a.eli + ')' : '');
        el.appendChild(e);
      }
      const chips = [a.theme ? 'theme: ' + a.theme.replace(/_/g, ' ') : '', ...String(a.tags || '').split('\u00b7')].map(x => x.trim()).filter(Boolean);
      if (chips.length) {
        const tg = document.createElement('div');
        tg.className = 'law-tags';
        chips.forEach(c => {
          const sp = document.createElement('span');
          sp.className = 'law-tag';
          sp.textContent = c;
          tg.appendChild(sp);
        });
        el.appendChild(tg);
      }
      if (a.text) {
        const tx = document.createElement('div');
        tx.className = 'law-art-text';
        tx.textContent = a.text;
        el.appendChild(tx);
      }
      if (a.notes && a.notes.length) {
        const nt = document.createElement('div');
        nt.className = 'law-art-notes';
        nt.textContent = a.notes.join(' \u00b7 ');
        el.appendChild(nt);
      }
      return el;
    }

    function renderLaw(law, key, eli, candidates) {
      body.replaceChildren();
      searchEl.value = '';
      listenBtn = null;
      const meta = document.createElement('div');
      meta.className = 'law-meta';
      const ttl = document.createElement('strong');
      ttl.textContent = law.title || law.label;
      meta.appendChild(ttl);
      const m = law.meta || {};
      const srcUrl = m['Source'] || m['Source URL'] || '';
      if (srcUrl) {
        const row = document.createElement('div');
        if (/^https?:\/\//i.test(srcUrl)) {
          const a = document.createElement('a');
          a.href = srcUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
          a.textContent = srcUrl;
          row.appendChild(a);
        } else row.textContent = srcUrl;
        meta.appendChild(row);
      }
      const fetched = m['Fetched'] || m['Fetched date'];
      if (fetched) {
        const row = document.createElement('div');
        row.textContent = 'Fetched ' + fetched;
        meta.appendChild(row);
      }
      const narrated = (law.articles || []).filter(a => a.narration || (a.audio && a.audio.available)).length;
      if (narrated) {
        const row = document.createElement('div');
        row.className = 'law-listen-row';
        listenBtn = document.createElement('button');
        listenBtn.type = 'button';
        listenBtn.className = 'law-listen';
        listenBtn.onclick = () => {
          if (listenBtn.getAttribute('aria-pressed') === 'true') stopAudio();
          else playAll(null);
        };
        row.appendChild(listenBtn);
        const info = document.createElement('span');
        const rec = law.audio_available || 0;
        info.textContent = rec ? `${rec} of ${law.script_rows} articles recorded; the rest use your browser voice.`
          : 'No recordings yet \u2014 read aloud with your browser voice.';
        row.appendChild(info);
        meta.appendChild(row);
        updateListenBtn(false);
      }
      body.appendChild(meta);

      if (candidates && candidates.length) {
        const alt = document.createElement('div');
        alt.className = 'law-alt';
        alt.append(document.createTextNode('Also matches:'));
        candidates.forEach(c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${c.label.split(' \u2014 ')[0]} \u00b7 ${c.heading}`;
          b.title = `${c.label} \u00b7 ${c.eli || ''}`;
          b.onclick = () => showLaw(c.law_id, c.article_key, c.eli, []);
          alt.appendChild(b);
        });
        body.appendChild(alt);
      }

      let target = null;
      if (law.articles && law.articles.length) {
        law.articles.forEach(a => {
          const isTarget = eli ? (a.eli_canonical === eli || a.eli === eli) : Boolean(key && a.key === key);
          const el = articleBlock(a, isTarget && !target);
          if (isTarget && !target) target = el;
          body.appendChild(el);
        });
      } else if (law.raw) {
        body.appendChild(msg('This is a whole-code reference document (no article index).'));
        const pre = document.createElement('pre');
        pre.className = 'law-raw';
        pre.textContent = law.raw;
        body.appendChild(pre);
      } else {
        body.appendChild(msg('No article text is available for this law yet.'));
      }
      if (target) requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'smooth'}));
      else body.scrollTop = 0;
    }

    async function showLaw(id, key, eli, candidates) {
      const my = ++reqId;
      stopAudio();
      body.replaceChildren(msg('Loading law text\u2026'));
      let law;
      try {
        law = await getLaw(id);
      } catch (err) {
        if (my === reqId) body.replaceChildren(msg(`Could not load law: ${err.message}`, true));
        return;
      }
      if (my !== reqId) return;
      current.lawId = id;
      current.articleKey = key || null;
      lawLang = law.language || 'es';
      srcLabel.textContent = [law.jurisdiction, law.framework].filter(Boolean).join(' \u00b7 ') || id;
      const art = (law.articles || []).find(a => (eli ? (a.eli_canonical === eli || a.eli === eli) : a.key === key));
      rangeLabel.textContent = art ? art.heading : 'Full text';
      renderLaw(law, key, eli, candidates);
      loadIndex().then(() => { select.value = id; }).catch(() => {});
    }

    function showLibrary(message) {
      reqId++;
      stopAudio();
      current.lawId = null;
      current.articleKey = null;
      srcLabel.textContent = '\u2014';
      rangeLabel.textContent = 'Library';
      body.replaceChildren(msg(message || 'Choose a law above, or click a legal reference in the violations or character display.'));
      loadIndex().then(() => { select.value = ''; }).catch(() => {});
    }

    async function openLaw(target) {
      const t = target || {};
      setOpen(true);
      const my = reqId + 1;
      body.replaceChildren(msg('Looking up citation\u2026'));
      reqId = my;
      const res = await resolveLaw(t);
      if (my !== reqId) return;
      if (!res) {
        showLibrary(`No local text found for \u201c${t.cite || t.eli || 'this citation'}\u201d. Pick a law from the list.`);
        return;
      }
      await showLaw(res.law_id, res.article_key, res.eli || '', res.candidates || []);
    }

    function makeLawLink(label, target, opts) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'law-inline-link' + (opts && opts.className ? ' ' + opts.className : '');
      b.textContent = label;
      b.title = 'Open law text (side-by-side)';
      b.onclick = ev => { ev.stopPropagation(); openLaw(target); };
      // Drop the link again if the library has no matching text.
      resolveLaw(target).then(res => {
        if (!res && b.isConnected) b.replaceWith(document.createTextNode(label));
      });
      return b;
    }

    function appendTextWithLawLinks(container, text, opts) {
      const s = String(text || '');
      const refs = parseLawRefs(s, opts && opts.hint);
      if (!refs.length) {
        if (s) container.appendChild(document.createTextNode(s));
        return;
      }
      let last = 0;
      refs.forEach(r => {
        if (r.start > last) container.appendChild(document.createTextNode(s.slice(last, r.start)));
        container.appendChild(makeLawLink(r.raw, {cite: r.cite, eli: r.eli, strict: true}));
        last = r.end;
      });
      if (last < s.length) container.appendChild(document.createTextNode(s.slice(last)));
    }

    window.PARSE_LAW_REFS = parseLawRefs;
    window.OPEN_LAW_REF = openLaw;
    window.LAW_LINK = makeLawLink;
    window.APPEND_TEXT_WITH_LAW_LINKS = appendTextWithLawLinks;

    function beatText() {
      return [
        document.querySelector('#tx h2')?.textContent || '',
        document.querySelector('#tx p')?.textContent || '',
        ...Array.from(document.querySelectorAll('#tx li')).map(el => el.textContent || ''),
      ].join(' \n ');
    }
    function openFromBeat() {
      const ref = parseLawRefs(beatText())[0];
      if (ref) openLaw({cite: ref.cite, eli: ref.eli, strict: true});
      else {
        setOpen(true);
        if (!current.lawId) showLibrary();
      }
    }

    btn.onclick = () => {
      if (document.body.classList.contains('law-open')) { setOpen(false); return; }
      if (current.lawId) setOpen(true);
      else openFromBeat();
    };
    closeBtn.onclick = () => setOpen(false);
    select.onchange = () => {
      if (select.value) showLaw(select.value, null, '', []);
    };
    searchEl.addEventListener('input', () => {
      const q = searchEl.value.trim().toLowerCase();
      body.querySelectorAll('.law-art').forEach(el => { el.hidden = Boolean(q) && !el.dataset.hay.includes(q); });
    });
    select.addEventListener('focus', () => { loadIndex().catch(() => {}); });

    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      document.body.classList.add('law-resizing');
      const onMove = ev => {
        const off = parseInt(side.style.getPropertyValue('--law-right') || '0', 10) || 0;
        const maxW = Math.max(300, Math.floor(window.innerWidth * 0.88) - off);
        const nextW = Math.max(300, Math.min(maxW, Math.round(window.innerWidth - off - ev.clientX)));
        side.style.setProperty('--law-w', nextW + 'px');
        try { localStorage.setItem(widthKey, String(nextW)); } catch {}
      };
      const onUp = () => {
        document.body.classList.remove('law-resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Leftmost panel closes first on Escape.
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('law-open')) {
        setOpen(false);
        e.stopImmediatePropagation();
      }
    }, true);

    // Character bubble integration: law pills + "Law" button in #qm
    const bq = document.querySelector('#bq');
    const qm = document.querySelector('#qm');
    if (bq && qm) {
      const quick = document.createElement('button');
      quick.type = 'button';
      quick.className = 'note-trigger';
      quick.textContent = 'Law';
      quick.onclick = openFromBeat;
      const closeAskBtn = qm.querySelector('#qx');
      if (closeAskBtn) qm.insertBefore(quick, closeAskBtn);
      else qm.appendChild(quick);

      const refsBar = document.createElement('div');
      refsBar.id = 'law-bub-refs';
      refsBar.hidden = true;
      bq.insertBefore(refsBar, document.querySelector('#note-panel') || qm);

      let lastText = '';
      function syncBubbleLaws() {
        const full = ((document.querySelector('#ty')?.textContent || '') + (document.querySelector('#gh')?.textContent || '')).trim();
        if (full === lastText) return;
        lastText = full;
        const seen = new Set();
        const refs = parseLawRefs(full).filter(r => {
          const k = r.eli || r.cite;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        refsBar.replaceChildren();
        if (!refs.length) { refsBar.hidden = true; return; }
        const lbl = document.createElement('span');
        lbl.className = 'law-lbl';
        lbl.textContent = 'Law:';
        refsBar.appendChild(lbl);
        refsBar.hidden = false;
        refs.forEach(r => {
          const target = {cite: r.cite, eli: r.eli, strict: true};
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.textContent = r.raw;
          chip.title = `Open law text: ${r.raw}`;
          chip.onclick = () => openLaw(target);
          refsBar.appendChild(chip);
          resolveLaw(target).then(res => {
            if (res) return;
            chip.remove();
            if (!refsBar.querySelector('button')) refsBar.hidden = true;
          });
        });
      }
      const bt = document.querySelector('#bt');
      if (bt) new MutationObserver(syncBubbleLaws).observe(bt, {childList: true, characterData: true, subtree: true});
      syncBubbleLaws();
    }
  }

  function initDossierPanel() {
    if (!isPanelEnabled('dossiers')) return;
    const zone = document.querySelector('#cfg-zone');
    if (!zone || document.querySelector('#dos-side')) return;
    // URL under which your server exposes the TAOH directory
    const BASE = window.DOSSIER_BASE || '/TAOH/';
    const widthKey = 'explainer-dossier-width.v1';
    const lastKey = 'explainer-dossier-last.v1';

    const DOSSIERS = [
      ['The psychology of narrative protection', 'The_psychology_of_narrative_protection'],
      ['The narcissistic family system', 'The_Narcissistic_Family_System__Power__Loyalty__Manipulation_and_the_Protection_of_Collective_Narratives'],
      ['The anatomy of manipulation', 'THE_ANATOMY_OF_MANIPULATION'],
      ['Power and ideological control', 'The_Psychology_of_Power_and_Ideological_Control'],
      ['Hypocrisy, moral licensing and the abuse of virtue', 'The_Psychology_of_Hypocrisy__Moral_Licensing_and_the_Abuse_of_Virtue'],
      ['Deception, denial and self-deception', 'The_Psychology_of_Deception__Denial_and_Self-Deception'],
      ['Blame, scapegoating and projection', 'The_Psychology_of_Blame__Scapegoating_and_Projection'],
      ['Victimhood, persecution and victim–perpetrator reversal', 'The_Psychology_of_Victimhood__Persecution_and_the_Victim_Perpetrator_Reversal'],
      ['Control, coercion and psychological dependency', 'The_Psychology_of_Control__Coercion_and_Psychological_Dependency'],
      ['Shame, humiliation, guilt and emotional punishment', 'The_Psychology_of_Shame__Humiliation__Guilt_and_Emotional_Punishment'],
    ].map(([title, slug], i) => {
      const num = String(i + 1).padStart(2, '0');
      return {num, title, file: `Dossier_${num}___${slug}.md`};
    });

    const style = document.createElement('style');
    style.textContent = `
      #dos-side{position:fixed;top:0;bottom:0;right:var(--dos-right,0px);width:var(--dos-w,440px);max-width:100vw;z-index:67;display:flex;flex-direction:column;background:var(--dos-bg,Canvas);color:var(--dos-fg,CanvasText);border-left:1px solid #8886;visibility:hidden;transform:translateX(24px);opacity:0;transition:opacity .2s,transform .2s,visibility .2s}
      body.dos-open #dos-side{visibility:visible;transform:none;opacity:1}
      #dos-btn{width:44px;height:44px;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:99px;display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;transform:scale(.92);transition:opacity .2s,transform .25s,color .2s,border-color .2s,background .2s;box-shadow:0 2px 8px rgba(0,0,0,.15)}
      #cfg-zone:hover #dos-btn,#dos-btn:focus-visible,body.dos-open #dos-btn{opacity:1;transform:scale(1)}
      #dos-btn:hover{color:#1b7f5c;border-color:#1b7f5c}
      #dos-btn svg{width:19px;height:19px;display:block}
      body.dos-open #dos-btn{background:#1b7f5c;color:#fff;border-color:#1b7f5c}
      #dos-resize{position:absolute;left:-3px;top:0;bottom:0;width:7px;cursor:col-resize;touch-action:none}
      .dos-hd,.dos-tools{display:flex;gap:8px;align-items:center;padding:10px 14px}
      .dos-hd h3{margin:0;flex:1;font-size:1rem}
      .dos-tools{flex-wrap:wrap;border-bottom:1px solid #8884}
      .dos-tools select,.dos-tools input{flex:1 1 160px;min-width:0;font:inherit;padding:5px;background:inherit;color:inherit;border:1px solid #8886;border-radius:4px}
      #dos-side button{font:inherit;background:none;color:inherit;border:1px solid #8886;border-radius:4px;cursor:pointer;padding:2px 8px}
      #dos-side #dos-body button{font-size:12px;vertical-align:middle}
      #dos-body{flex:1;overflow:auto;padding:0 18px 40px;line-height:1.6;overflow-wrap:anywhere}
      #dos-body section{padding:4px 0;border-bottom:1px solid #8883}
      #dos-body section.playing{box-shadow:-3px 0 0 currentColor;padding-left:8px}
      #dos-body :is(h2,h3,h4,h5){line-height:1.3;margin:14px 0 8px}
      #dos-body blockquote{margin:8px 0;padding-left:12px;border-left:3px solid #8886}
      #dos-body pre,.dos-table{overflow-x:auto}
      #dos-body td,#dos-body th{border:1px solid #8886;padding:4px 8px;text-align:left;vertical-align:top}
      #dos-body table{border-collapse:collapse}
      @media (prefers-reduced-motion:reduce){#dos-side{transition:none}}`;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'dos-btn';
    btn.type = 'button';
    btn.title = 'TAOH dossiers';
    btn.setAttribute('aria-label', 'Toggle dossier panel');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'dos-side');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    zone.appendChild(btn);

    const side = document.createElement('aside');
    side.id = 'dos-side';
    side.setAttribute('aria-label', 'TAOH dossier');
    side.innerHTML = `
      <div id="dos-resize" role="separator" aria-orientation="vertical" aria-label="Resize dossier panel"></div>
      <div class="dos-hd"><h3>Dossiers</h3><button type="button" id="dos-x" aria-label="Close dossier panel">×</button></div>
      <div class="dos-tools">
        <select id="dos-select" aria-label="Choose a dossier"><option value="">Choose a dossier…</option></select>
        <select id="dos-toc" aria-label="Jump to section" disabled><option value="">Sections</option></select>
        <input id="dos-search" type="search" placeholder="Filter sections…" aria-label="Filter sections">
      </div>
      <div id="dos-body"><p>Choose a dossier above.</p></div>`;
    document.body.appendChild(side);

    const $ = s => side.querySelector(s);
    const body = $('#dos-body'), select = $('#dos-select'), toc = $('#dos-toc'), search = $('#dos-search');
    const cache = new Map();
    let current = null, reqId = 0, speaking = null;

    DOSSIERS.forEach(d => select.add(new Option(`${d.num} · ${d.title}`, d.num)));

    const store = {
      get(k) { try { return localStorage.getItem(k); } catch { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    };
    const savedW = parseInt(store.get(widthKey) || '', 10);
    if (savedW >= 300 && savedW <= window.innerWidth * 0.88) side.style.setProperty('--dos-w', savedW + 'px');

    // ---- Stacking: sit to the LEFT of viewer, transcript and law panels ----
    const others = [['vl-side', 'vl-open'], ['tr-side', 'tr-open'], ['law-side', 'law-open']];
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;
    function layout() {
      let off = 0;
      others.forEach(([id, cls]) => {
        const el = document.getElementById(id);
        if (!el) return;
        ro?.observe(el);
        if (document.body.classList.contains(cls)) off += Math.round(el.getBoundingClientRect().width);
      });
      if (window.innerWidth - off < 320) off = 0; // overlay instead
      side.style.setProperty('--dos-right', off + 'px');
    }
    new MutationObserver(layout).observe(document.body, {attributes: true, attributeFilter: ['class']});
    window.addEventListener('resize', layout);

    function setOpen(open) {
      if (open) {
        document.body.classList.remove('cfg-open', 'th-open');
        document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#th-btn')?.setAttribute('aria-expanded', 'false');
        // Follow the app theme by borrowing its colours
        const ref = getComputedStyle(document.getElementById('law-side') || document.body);
        if (ref.backgroundColor !== 'rgba(0, 0, 0, 0)') {
          side.style.setProperty('--dos-bg', ref.backgroundColor);
          side.style.setProperty('--dos-fg', ref.color);
        }
      } else stopSpeech();
      document.body.classList.toggle('dos-open', open);
      btn.setAttribute('aria-expanded', String(open));
      layout();
    }

    // ---- Listening (browser voice) ----
    function stopSpeech() {
      if (!speaking) return;
      const {section, button} = speaking;
      speaking = null;
      window.speechSynthesis.cancel();
      section.classList.remove('playing');
      button.textContent = '▶';
    }
    function toggleSpeech(section, button) {
      const same = speaking?.section === section;
      stopSpeech();
      if (same) return;
      const me = speaking = {section, button};
      section.classList.add('playing');
      button.textContent = '■';
      const text = Array.from(section.querySelectorAll('h2,h3,h4,h5,p,li,td,th'), el => el.textContent.replace('▶', '').replace('■', '')).join('. ');
      const parts = text.match(/[\s\S]{1,200}(?=\s|$)|[\s\S]{1,200}/g) || [];
      const next = () => {
        if (speaking !== me) return;
        if (!parts.length) { stopSpeech(); return; }
        const u = new SpeechSynthesisUtterance(parts.shift());
        u.lang = 'en-US';
        u.onend = next;
        u.onerror = () => { if (speaking === me) stopSpeech(); };
        window.speechSynthesis.speak(u);
      };
      next();
    }

    // ---- Minimal, safe Markdown rendering (no innerHTML of file content) ----
    function inline(el, text) {
      text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/).forEach(p => {
        if (!p) return;
        let m, n;
        if ((m = p.match(/^\*\*(.+)\*\*$/))) { n = document.createElement('strong'); n.textContent = m[1]; }
        else if ((m = p.match(/^\*(.+)\*$/))) { n = document.createElement('em'); n.textContent = m[1]; }
        else if ((m = p.match(/^`(.+)`$/))) { n = document.createElement('code'); n.textContent = m[1]; }
        else if ((m = p.match(/^\[(.+)\]\((.+)\)$/))) {
          n = document.createElement('a'); n.textContent = m[1]; n.href = m[2]; n.target = '_blank'; n.rel = 'noopener noreferrer';
        } else if (window.APPEND_TEXT_WITH_LAW_LINKS) { window.APPEND_TEXT_WITH_LAW_LINKS(el, p); return; }
        else n = document.createTextNode(p);
        el.appendChild(n);
      });
    }
    function add(parent, tag, text) {
      const el = document.createElement(tag);
      if (text != null) inline(el, text);
      parent.appendChild(el);
      return el;
    }
    function render(md) {
      body.replaceChildren();
      toc.length = 1;
      let section = add(body, 'section'), para = [], list = null, table = null, code = null, m;
      const flush = () => {
        if (para.length) add(section, 'p', para.join(' '));
        para = [];
      };
      md.replace(/\r/g, '').split('\n').forEach(line => {
        if (/^\s*```/.test(line)) {
          flush(); list = table = null;
          code = code ? null : add(section, 'pre');
          return;
        }
        if (code) { code.textContent += line + '\n'; return; }
        const t = line.trim();
        if (!/^\|/.test(t)) table = null;
        if (!t) { flush(); list = null; return; }
        if ((m = t.match(/^(#{1,6})\s+(.*)$/))) {
          flush(); list = null;
          section = add(body, 'section');
          const h = add(section, 'h' + Math.min(m[1].length + 1, 5), m[2].replace(/\*\*/g, ''));
          toc.add(new Option('\u00a0'.repeat((m[1].length - 1) * 2) + h.textContent, toc.length - 1));
          h.dataset.toc = toc.length - 2;
          if ('speechSynthesis' in window) {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = '▶';
            b.setAttribute('aria-label', 'Listen to ' + h.textContent);
            const own = section;
            b.onclick = () => toggleSpeech(own, b);
            h.append(' ', b);
          }
        } else if (/^([-*_])(\s*\1){2,}$/.test(t)) {
          flush(); list = null;
        } else if (/^\|.*\|$/.test(t)) {
          flush(); list = null;
          if (/^[|\s:-]+$/.test(t)) return;
          const head = !table;
          if (head) {
            const wrap = add(section, 'div');
            wrap.className = 'dos-table';
            table = add(wrap, 'table');
          }
          const tr = add(table, 'tr');
          t.slice(1, -1).split('|').forEach(c => add(tr, head ? 'th' : 'td', c.trim()));
        } else if ((m = t.match(/^(?:([-*+•])|\d+[.)])\s+(.*)$/))) {
          flush();
          const tag = m[1] ? 'UL' : 'OL';
          if (!list || list.tagName !== tag) {
            list = add(section, tag);
            if (tag === 'OL') list.start = parseInt(t, 10);
          }
          add(list, 'li', m[2]);
        } else if (t.startsWith('>')) {
          flush(); list = null;
          add(section, 'blockquote', t.replace(/^>+\s?/, ''));
        } else { list = null; para.push(t); }
      });
      flush();
      toc.disabled = toc.length === 1;
    }

    // ---- Load + open ----
    async function showDossier(num) {
      const d = DOSSIERS.find(x => x.num === String(num).padStart(2, '0'));
      if (!d) return;
      const my = ++reqId;
      stopSpeech();
      select.value = d.num;
      search.value = '';
      toc.length = 1;
      toc.disabled = true;
      body.replaceChildren();
      add(body, 'p', 'Loading dossier…');
      try {
        if (!cache.has(d.num)) {
          const r = await fetch(BASE + encodeURIComponent(d.file));
          if (!r.ok) throw new Error('HTTP ' + r.status);
          cache.set(d.num, await r.text());
        }
      } catch (err) {
        if (my !== reqId) return;
        current = null;
        body.replaceChildren();
        add(body, 'p', `Could not load ${d.file} (${err.message}). Check that the server exposes ${BASE}`);
        return;
      }
      if (my !== reqId) return;
      current = d.num;
      store.set(lastKey, d.num);
      render(cache.get(d.num));
      body.scrollTop = 0;
    }
    async function openDossier(num) {
      setOpen(true);
      await showDossier(num || current || store.get(lastKey) || '01');
    }
    window.OPEN_DOSSIER = openDossier;

    btn.onclick = () => {
      if (document.body.classList.contains('dos-open')) setOpen(false);
      else if (current) setOpen(true);
      else openDossier();
    };
    $('#dos-x').onclick = () => setOpen(false);
    select.onchange = () => { if (select.value) showDossier(select.value); };
    toc.onchange = () => {
      const h = body.querySelector(`[data-toc="${toc.value}"]`);
      if (!h) return;
      search.value = '';
      body.querySelectorAll('section').forEach(s => { s.hidden = false; });
      h.scrollIntoView({block: 'start', behavior: 'smooth'});
    };
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      body.querySelectorAll('section').forEach(s => { s.hidden = Boolean(q) && !s.textContent.toLowerCase().includes(q); });
    });

    $('#dos-resize').addEventListener('pointerdown', e => {
      e.preventDefault();
      const onMove = ev => {
        const off = parseInt(side.style.getPropertyValue('--dos-right') || '0', 10) || 0;
        const maxW = Math.max(300, Math.floor(window.innerWidth * 0.88) - off);
        const w = Math.max(300, Math.min(maxW, Math.round(window.innerWidth - off - ev.clientX)));
        side.style.setProperty('--dos-w', w + 'px');
        store.set(widthKey, String(w));
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Leftmost panel closes first: init this BEFORE initLawPanel()
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('dos-open')) {
        setOpen(false);
        e.stopImmediatePropagation();
      }
    }, true);
  }

  function initThemePanel() {
    if (!isPanelEnabled('theme')) return;
    const THEME_KEY = 'explainer-global-theme.v1';
    const THEMES = [
      {
        id: 'default',
        label: 'Classic (Default)',
        tag: 'Page default',
        desc: 'Keeps the explainer’s built-in palette and layout.',
        swatches: ['#f6f3ec', '#1d1b18', '#1565c0', '#e8625e']
      },
      {
        id: 'blueprint',
        label: 'Signal Blueprint',
        tag: 'Dark · Mono',
        desc: 'Navy engineering grid with crisp cyan accents.',
        swatches: ['#07111a', '#0b1722', '#39c6ff', '#35d07f']
      },
      {
        id: 'editorial',
        label: 'Field Notes',
        tag: 'Light · Serif',
        desc: 'Warm parchment surface with terracotta ink.',
        swatches: ['#f2e8d5', '#fffaf0', '#b4532a', '#3f6f5d']
      },
      {
        id: 'swiss',
        label: 'Swiss Editorial',
        tag: 'Light · Sharp',
        desc: 'Modernist grid with bold red rules and sharp corners.',
        swatches: ['#f8f6f1', '#111111', '#c81e1e', '#1f4e79']
      },
      {
        id: 'mate',
        label: 'Mate Dark',
        tag: 'Dark · Vivid',
        desc: 'Obsidian slate with glowing warm orange highlights.',
        swatches: ['#070a0c', '#10161a', '#ff5c1f', '#7fe0c3']
      },
      {
        id: 'botanical',
        label: 'Botanical Sage',
        tag: 'New · Light',
        desc: 'Calm sage-cream backdrop with deep forest green.',
        swatches: ['#edf2ec', '#f8fbf7', '#2d6a4f', '#556b5d']
      },
      {
        id: 'amber',
        label: 'Midnight Amber',
        tag: 'New · Dark',
        desc: 'Warm darkroom charcoal lit by amber gold accents.',
        swatches: ['#12100d', '#1b1712', '#f59e0b', '#f6efe2']
      },

      /* Add these entries to the THEMES array in initThemePanel(), after the 'dmg' entry
   (or after 'amber' if your list does not have the five extra themes).
   applyTheme() ignores any id that is not in this list, so a theme whose CSS exists but whose
   id is missing here never appears in the panel and never applies. */
      {
        id: 'archive-classic',
        label: 'Archive Classic',
        tag: 'Light · Archive',
        desc: 'Clean white page with coral callouts and rounded controls.',
        swatches: ['#f7f8fa', '#ffffff', '#c93c3c', '#171a1f']
      },
      {
        id: 'schematic-cyan',
        label: 'Schematic Cyan',
        tag: 'Dark · Technical',
        desc: 'Blueprint grid, monospace headings and a cyan accent.',
        swatches: ['#07111a', '#0b1722', '#39c6ff', '#eef8ff']
      },
      {
        id: 'parchment-ledger',
        label: 'Parchment Ledger',
        tag: 'Light · Serif',
        desc: 'Warm paper, serif type and a terracotta accent.',
        swatches: ['#f2e8d5', '#fffaf0', '#b4532a', '#2b2118']
      },
      {
        id: 'helvetica-dossier',
        label: 'Helvetica Dossier',
        tag: 'Light · Swiss',
        desc: 'Square corners, heavy rules and a red signal colour.',
        swatches: ['#f8f6f1', '#ffffff', '#c81e1e', '#111111']
      },
      {
        id: 'obsidian-slate',
        label: 'Obsidian Slate',
        tag: 'Dark · Mono',
        desc: 'Near-black slate with an orange accent.',
        swatches: ['#070a0c', '#10161a', '#ff6b2b', '#f2fbff']
      },
      {
        id: 'sage-conservatory',
        label: 'Sage Conservatory',
        tag: 'Light · Botanical',
        desc: 'Soft sage greens, serif headings and rounded shapes.',
        swatches: ['#edf2ec', '#f8fbf7', '#2d6a4f', '#182b20']
      },
      {
        id: 'nocturne-amber',
        label: 'Nocturne Amber',
        tag: 'Dark · Warm',
        desc: 'Dark brown-black with amber highlights.',
        swatches: ['#12100d', '#1c1711', '#f59e0b', '#fbf4e6']
      }
    ];
    const THEME_IDS = THEMES.map(t => t.id);

    function applyTheme(id, persist = true) {
      const next = THEME_IDS.includes(id) ? id : 'default';
      if (next === 'default') delete document.documentElement.dataset.style;
      else document.documentElement.dataset.style = next;
      if (persist) {
        try { localStorage.setItem(THEME_KEY, next); } catch {}
      }
      document.querySelectorAll('#th-side .th-card').forEach(card => {
        card.setAttribute('aria-pressed', String(card.dataset.themeId === next));
      });
    }

    let saved = 'default';
    try { saved = localStorage.getItem(THEME_KEY) || 'default'; } catch {}
    applyTheme(saved, false);

    const zone = document.querySelector('#cfg-zone');
    if (!zone) return;

    const btn = document.createElement('button');
    btn.id = 'th-btn';
    btn.type = 'button';
    btn.title = 'Global visual theme';
    btn.setAttribute('aria-label', 'Toggle theme selector');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'th-side');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>';
    zone.appendChild(btn);

    const side = document.createElement('aside');
    side.id = 'th-side';
    side.setAttribute('aria-label', 'Global theme selector');
    side.innerHTML = `
      <div class="th-hd">
        <h3>Theme</h3>
        <button type="button" id="th-x" aria-label="Close theme selector">×</button>
      </div>
      <p style="margin:0;font:12.5px/1.45 system-ui;color:var(--mut)">Saved globally across every explainer page.</p>
      <div class="th-list" role="group" aria-label="Available themes"></div>`;
    document.body.appendChild(side);

    const list = side.querySelector('.th-list');
    THEMES.forEach(theme => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'th-card';
      card.dataset.themeId = theme.id;
      card.setAttribute('aria-pressed', String(theme.id === saved));
      const top = document.createElement('div');
      top.className = 'th-card-top';
      const nm = document.createElement('span');
      nm.className = 'th-card-name';
      nm.textContent = theme.label;
      const tg = document.createElement('span');
      tg.className = 'th-card-tag';
      tg.textContent = theme.tag;
      top.append(nm, tg);
      const sw = document.createElement('div');
      sw.className = 'th-swatches';
      theme.swatches.forEach(color => {
        const i = document.createElement('i');
        i.style.background = color;
        sw.appendChild(i);
      });
      const desc = document.createElement('div');
      desc.className = 'th-card-desc';
      desc.textContent = theme.desc;
      card.append(top, sw, desc);
      card.onclick = () => applyTheme(theme.id, true);
      list.appendChild(card);
    });

    function setOpen(open) {
      document.body.classList.toggle('th-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        document.body.classList.remove('cfg-open', 'tr-open', 'vl-open', 'law-open');
        document.querySelector('#law-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#cfg-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#tr-btn')?.setAttribute('aria-expanded', 'false');
        document.querySelector('#vl-btn')?.setAttribute('aria-expanded', 'false');
      }
    }

    btn.onclick = () => setOpen(!document.body.classList.contains('th-open'));
    side.querySelector('#th-x').onclick = () => setOpen(false);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('th-open')) setOpen(false);
    });
    window.addEventListener('storage', e => {
      if (e.key === THEME_KEY) applyTheme(e.newValue || 'default', false);
    });
  }
})();
/* Give every unnamed form control a name, so browsers can autofill and DevTools stops flagging it. */
(function nameFormFields(){let n=0;const sel='input:not([id]):not([name]),select:not([id]):not([name]),textarea:not([id]):not([name])';
const base=el=>el.dataset.k||(el.hasAttribute('data-on')?'on':el.hasAttribute('data-box')?'box':el.type||el.tagName.toLowerCase());
const fix=root=>{if(!root||root.nodeType!==1&&root.nodeType!==9)return;const list=root.matches&&root.matches(sel)?[root]:[];root.querySelectorAll(sel).forEach(e=>list.push(e));list.forEach(el=>{const scope=(el.closest('[id]')||{}).id||'ne';el.name=scope+'-'+base(el)+'-'+(++n)})};
fix(document);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(fix))).observe(document.documentElement,{childList:true,subtree:true})})();
