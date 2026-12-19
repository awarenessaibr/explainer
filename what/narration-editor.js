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
body.vl-open.tr-open #tr-side{right:var(--vl-w,min(540px,55vw));max-width:calc(100vw - var(--vl-w,min(540px,55vw)) - 12px)}
.tr-src{font:700 10px ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;color:#fff;background:#334155;border-radius:6px;padding:2px 7px;white-space:nowrap}
.tr-inline-link{display:inline-flex;align-items:center;border:1px solid #1565c0;background:rgba(21,101,192,.09);color:#1565c0;border-radius:6px;padding:0 5px;margin:0 1px;font:700 11px/1.45 ui-monospace,Menlo,monospace;cursor:pointer;vertical-align:baseline}
.tr-inline-link:hover{background:#1565c0;color:#fff}
#tr-bub-refs{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#tr-bub-refs[hidden]{display:none}
#tr-bub-refs .tr-lbl{font:700 10.5px system-ui;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin-right:2px}
#tr-bub-refs button{border:1px solid var(--c,var(--fg));background:transparent;color:var(--fg);border-radius:99px;padding:2px 8px;font:600 11px ui-monospace,Menlo,monospace;cursor:pointer}
#tr-bub-refs button:hover{background:var(--c,var(--fg));color:#fff}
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

/* ---------- Global Themes (extracted from awareness-themes.html + 2 new) ---------- */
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

:root[data-style="riso"]{--bg:#f1f1ee!important;--fg:#18202b!important;--mut:#505b68!important;--card:#fbfbf9!important;--line:#c9cdd1!important;--brand:#e5238a;--brand-fg:#fff;color-scheme:light}
:root[data-style="riso"] body{background:#f1f1ee!important;color:#18202b!important}
:root[data-style="riso"] header{background:#f1f1ee!important;border-bottom:3px solid #0b5cab!important;box-shadow:0 5px 0 #ff6bb566!important}
:root[data-style="riso"] .brand{color:#0b5cab!important;text-shadow:1.5px 1.5px 0 #ff6bb5aa!important}
:root[data-style="riso"] .brand span{color:#505b68!important;text-shadow:none!important}
:root[data-style="riso"] .stage{border-radius:4px!important;border:2px solid #0b5cab!important;background-color:#fbfbf9!important;background-image:radial-gradient(#ff6bb540 1.3px,transparent 1.8px)!important;background-size:9px 9px!important}
:root[data-style="riso"] #cap{background:#fbfbf9!important;border-top:2px solid #0b5cab!important}
:root[data-style="riso"] #tx h2{color:#0b5cab!important;text-shadow:3px 3px 0 #ff6bb5aa!important;font-weight:900!important}
:root[data-style="riso"] #tx p{color:#2a3441!important}
:root[data-style="riso"] #tx .pw{background:#fbfbf9!important;color:#18202b!important;border:2px solid #0b5cab!important;border-radius:4px!important;box-shadow:3px 3px 0 #ff6bb5!important}
:root[data-style="riso"] #tx .pw b{color:#e5238a!important}
:root[data-style="riso"] #tx ul{background:#ffe9f4!important;color:#18202b!important;border:2px solid #e5238a!important;border-radius:4px!important}
:root[data-style="riso"] footer{background:#f1f1ee!important;border-top:3px solid #0b5cab!important}
:root[data-style="riso"] footer button{border-radius:4px!important;background:#fbfbf9!important;border:2px solid #0b5cab!important;color:#0b5cab!important;font-weight:800!important;box-shadow:2px 2px 0 #ff6bb5!important}
:root[data-style="riso"] #rail button{border-radius:4px!important;background:#fbfbf9!important;border:2px solid #0b5cab!important;color:#0b5cab!important;box-shadow:none!important}
:root[data-style="riso"] #rail button.on{background:#e5238a!important;border-color:#e5238a!important;color:#fff!important;box-shadow:3px 3px 0 #0b5cab!important}
:root[data-style="riso"] #bub{background:#fbfbf9!important;border:2px solid #0b5cab!important;border-radius:4px!important;color:#18202b!important;box-shadow:4px 4px 0 #ff6bb5!important}
:root[data-style="riso"] #bub:after{background:#fbfbf9!important;border-color:#0b5cab!important}
:root[data-style="riso"] #bar{background:#dfe3e7!important}
:root[data-style="riso"] #bar i{background:#e5238a!important}
:root[data-style="riso"] #av{filter:contrast(1.1) saturate(1.3)}
:root[data-style="riso"] ::selection{background:#ff6bb5;color:#fff}

:root[data-style="receipt"]{--bg:#cfd3d0!important;--fg:#17191a!important;--mut:#5d6361!important;--card:#f8f8f5!important;--line:#b2b8b4!important;--brand:#17191a;--brand-fg:#f8f8f5;color-scheme:light}
:root[data-style="receipt"] body{background:#cfd3d0!important;color:#17191a!important;font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important}
:root[data-style="receipt"] header{background:#f8f8f5!important;border-bottom:2px dashed #17191a!important}
:root[data-style="receipt"] .brand{color:#17191a!important;letter-spacing:.1em!important;font-family:ui-monospace,"SF Mono","Courier New",Menlo,monospace!important}
:root[data-style="receipt"] .brand:before{content:"*** "}
:root[data-style="receipt"] .brand:after{content:" ***"}
:root[data-style="receipt"] .brand span{color:#5d6361!important;letter-spacing:0!important}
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

:root[data-style="dmg"]{--bg:#9bbc0f!important;--fg:#0f380f!important;--mut:#245024!important;--card:#8bac0f!important;--line:#306230!important;--brand:#0f380f;--brand-fg:#9bbc0f;color-scheme:light}
:root[data-style="dmg"] body{background:#9bbc0f!important;color:#0f380f!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important}
:root[data-style="dmg"] header{background:#9bbc0f!important;border-bottom:4px solid #0f380f!important}
:root[data-style="dmg"] .brand{color:#0f380f!important;letter-spacing:.06em!important;font-family:"Courier New",ui-monospace,Menlo,monospace!important}
:root[data-style="dmg"] .brand span{color:#245024!important;font-weight:700!important}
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
:root[data-style="dmg"] ::selection{background:#0f380f;color:#9bbc0f}`;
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
  initViolationsPanel();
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
    const systemPoses = (states.systemPoses && typeof states.systemPoses === 'object') ? states.systemPoses : {};
    const transitionFile = states.transition || '';
    const hasStoryCues = Object.keys(beatCues).length > 0;
    const allFiles = new Set([
      ...(states.idle || []),
      ...(states.idleAlt || []),
      ...(states.talk || []),
      transitionFile,
      ...((states.poses || []).map(p => p.file)),
      ...Object.values(states.expressions || {}).flat(),
      ...Object.values(beatCues).flatMap(b => [b && b.primary, b && b.swap]),
      ...Object.values(qaPoses),
      ...Object.values(systemPoses)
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
    let poseSelectEl = null;
    let poseStatusEl = null;
    const poseList = Array.isArray(states.poses) ? states.poses : [];
    const hasServer = Boolean(cfg.page && cfg.character);
    const localPoseKey = `explainer-poses.v1:${pagePath}:${cfg.character || 'default'}`;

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

    function setupBubblePoseDropdown() {
      const bq = document.querySelector('#bq');
      const qm = document.querySelector('#qm');
      if (!bq || !qm || !poseList.length || document.querySelector('#pose-bub-row')) return;
      const row = document.createElement('div');
      row.id = 'pose-bub-row';
      const lbl = document.createElement('label');
      lbl.htmlFor = 'pose-beat-sel';
      lbl.textContent = 'Pose';
      const sel = document.createElement('select');
      sel.id = 'pose-beat-sel';
      sel.setAttribute('aria-label', 'Choose character pose for this beat');
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = hasStoryCues ? 'Full story animation (auto cues)' : 'Auto (beat expression)';
      sel.appendChild(autoOpt);
      const storyPoses = poseList.filter(p => p.group === 'story');
      const classicPoses = poseList.filter(p => p.group === 'classic');
      const otherPoses = poseList.filter(p => !p.group);
      const appendOpt = (parent, p) => {
        const opt = document.createElement('option');
        opt.value = p.file;
        const pretty = String(p.name || p.file).replace(/[-_]+/g, ' ');
        opt.textContent = p.expression ? `${pretty} (${p.expression})` : pretty;
        parent.appendChild(opt);
      };
      if (storyPoses.length) {
        const g1 = document.createElement('optgroup');
        g1.label = 'Story poses (A–G)';
        storyPoses.forEach(p => appendOpt(g1, p));
        sel.appendChild(g1);
      }
      if (classicPoses.length) {
        const g2 = document.createElement('optgroup');
        g2.label = 'Classic poses (LS)';
        classicPoses.forEach(p => appendOpt(g2, p));
        sel.appendChild(g2);
      }
      otherPoses.forEach(p => appendOpt(sel, p));
      const st = document.createElement('span');
      st.id = 'pose-save-status';
      st.setAttribute('role', 'status');
      row.append(lbl, sel, st);
      bq.insertBefore(row, document.querySelector('#tr-bub-refs') || document.querySelector('#note-panel') || qm);
      sel.addEventListener('keydown', e => e.stopPropagation());
      sel.addEventListener('change', () => {
        persistPoseOverride(getBeatIdx(), sel.value);
      });
      poseSelectEl = sel;
      poseStatusEl = st;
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

    function contextualPoseForBubble() {
      const ty = document.querySelector('#ty')?.textContent || '';
      const gh = document.querySelector('#gh')?.textContent || '';
      const full = (ty + gh).trim();
      if (!full) return null;
      if (systemPoses['ask-prompt'] && full.includes('Do you have a question?')) return systemPoses['ask-prompt'];
      if (systemPoses['not-found'] && full.includes('Try one of these')) return systemPoses['not-found'];
      if (QA.length && Object.keys(qaPoses).length) {
        const matched = QA.find(q => q && q.a && q.a.trim() === full);
        if (matched && qaPoses[matched.id]) return qaPoses[matched.id];
      }
      return null;
    }

    function pickBeatPose(idx) {
      const override = poseOverrides[String(idx)];
      if (override && allFiles.has(override)) return override;
      const cue = beatCueFor(idx);
      if (cue && cue.primary && allFiles.has(cue.primary)) return cue.primary;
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

    function tickPose(now) {
      const idx = getBeatIdx();
      if (idx !== lastBeatIdx) {
        lastBeatIdx = idx;
        beatPoseFile = pickBeatPose(idx);
        syncPoseDropdown(idx);
      }
      const override = poseOverrides[String(idx)];
      const gd = document.querySelector('#gd');
      const ty = document.querySelector('#ty');
      const gh = document.querySelector('#gh');
      const isWalking = Boolean(gd && gd.classList.contains('walk'));
      const isTalking = Boolean(gd && gd.classList.contains('talk') && gh && gh.textContent && gh.textContent.length > 0);
      if (override && allFiles.has(override)) {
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
          if (cue) {
            const spoken = String(ty ? ty.textContent : '').toLowerCase();
            const swapPhrase = String(cue.swapCue || '').toLowerCase();
            const useSwap = Boolean(swapPhrase && cue.swap && allFiles.has(cue.swap) && spoken.includes(swapPhrase));
            applyFrame(useSwap ? cue.swap : (cue.primary || beatPoseFile || idleFrames[0]), false);
          } else if (isTalking && talkFrames.length) {
            if (now - lastTalkSwitch >= talkMs) {
              talkIdx = (talkIdx + 1) % talkFrames.length;
              lastTalkSwitch = now;
            }
            applyFrame(talkFrames[talkIdx], false);
          } else if (idleAltFrames.length && now >= nextAltAt) {
            altUntil = now + 900;
            nextAltAt = now + 5000 + Math.random() * 4000;
            applyFrame(idleAltFrames[Math.floor(Math.random() * idleAltFrames.length)], false);
          } else if (now < altUntil) {
            // Hold idle-alt frame briefly
          } else {
            applyFrame(beatPoseFile || idleFrames[0], false);
          }
        }
      }
      requestAnimationFrame(tickPose);
    }

    setupBubblePoseDropdown();
    fetchPoseOverrides();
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

    const TRANSCRIPT_SOURCES = {
      'latam-2': {short: 'LATAM-2', label: 'LATAM STG-2 · Delivered letter', url: '/api/transcripts/latam-2'},
      'latam-3': {short: 'LATAM-3', label: 'LATAM STG-3 · Unsigned letter', url: '/api/transcripts/latam-3'},
      'latam-4': {short: 'LATAM-4', label: 'LATAM STG-4 · Contingency certificate', url: transcriptUrl},
      'stg-29':  {short: 'STG-29',  label: 'STG-29 · Generic letter', url: '/api/transcripts/stg-29'},
    };
    const DEFAULT_SOURCE = 'latam-4';
    let currentSourceId = DEFAULT_SOURCE;
    let currentUrl = transcriptUrl;
    let frameLoaded = false;
    let frameStarted = false;
    let pendingJump = null;

    function detectSourceId(token) {
      const t = String(token || '').toLowerCase();
      if (/stg[_-]?29\b/.test(t)) return 'stg-29';
      const lm = t.match(/latam[_-]?(?:stg[_-]?)?([234])\b/);
      if (lm) return 'latam-' + lm[1];
      const sm = t.match(/stg[_-]?([234])\b/);
      if (sm) return 'latam-' + sm[1];
      return null;
    }

    function parseCrossEventRefs(text, fallbackSource = DEFAULT_SOURCE) {
      const s = String(text || '');
      const refs = [];
      const seen = new Set();
      let lastSrc = fallbackSource;
      const re = /((?:json_)?(?:latam[_-]?(?:stg[_-]?)?[234]|stg[_-]?(?:29|[234]))\s+)?\bseg\.?\s*(\d+)(?:\s*[–\-]\s*(\d+))?\b/gi;
      let m;
      while ((m = re.exec(s))) {
        const explicitSrc = m[1] ? detectSourceId(m[1]) : null;
        if (explicitSrc) lastSrc = explicitSrc;
        const src = explicitSrc || lastSrc;
        const segStart = parseInt(m[2], 10);
        const segEnd = m[3] ? parseInt(m[3], 10) : segStart;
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
        const firstLine = secEl.querySelector('button.line');
        if (firstLine) {
          if (lbl) lbl.textContent = 'Playing audio…';
          firstLine.scrollIntoView({behavior: 'smooth', block: 'center'});
          firstLine.click();
        }
        setTimeout(() => {
          if (activeSecIdx === secIndex) stopSectionFlow();
        }, 600);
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
      frame.src = nextUrl;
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

  function initViolationsPanel() {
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
      const re = /((?:json_)?(?:latam[_-]?(?:stg[_-]?)?[234]|stg[_-]?(?:29|[234]))\s+)?\bseg\.?\s*(\d+)(?:\s*[–\-]\s*(\d+))?\b/gi;
      const lawHint = (container && container.dataset && container.dataset.lawHint) || '';
      const appendPlain = (c, t) => {
        if (typeof window.APPEND_TEXT_WITH_LAW_LINKS === 'function') window.APPEND_TEXT_WITH_LAW_LINKS(c, t, {hint: lawHint});
        else c.appendChild(document.createTextNode(t));
      };
      let lastIndex = 0;
      let lastSrc = 'latam-4';
      const detect = tok => {
        const t = String(tok || '').toLowerCase();
        if (/stg[_-]?29\b/.test(t)) return 'stg-29';
        const lm = t.match(/latam[_-]?(?:stg[_-]?)?([234])\b/);
        if (lm) return 'latam-' + lm[1];
        const sm = t.match(/stg[_-]?([234])\b/);
        if (sm) return 'latam-' + sm[1];
        return null;
      };
      let m;
      while ((m = re.exec(s))) {
        if (m.index > lastIndex) {
          appendPlain(container, s.slice(lastIndex, m.index));
        }
        const explicitSrc = m[1] ? detect(m[1]) : null;
        if (explicitSrc) lastSrc = explicitSrc;
        const src = explicitSrc || lastSrc;
        const segStart = parseInt(m[2], 10);
        const segEnd = m[3] ? parseInt(m[3], 10) : segStart;
        const short = (window.TRANSCRIPT_SOURCES && window.TRANSCRIPT_SOURCES[src] && window.TRANSCRIPT_SOURCES[src].short) || src.toUpperCase();
        const segTxt = segEnd > segStart ? `seg ${segStart}–${segEnd}` : `seg ${segStart}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tr-inline-link';
        btn.textContent = m[0].trim();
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
        lastIndex = re.lastIndex;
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
    const WORD = "[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÿ0-9_'’.\\-]*";
    const CONN = '(?:de|del|la|las|los|do|da|dos|das|of|the|y|e|and|no)';
    const NAME = `${WORD}(?:[\\s,]+(?:${CONN}[\\s,]+)*${WORD}){0,7}`;
    const ART = '(?:Arts?|Artigos?|Art[ií]culos?|Articles?)\\.?\\s*(\\d+(?:[\\s-]*(?:bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies))?(?:\\s*[Nn][°º.o]*\\s*\\d+)?)';
    const TITLE = `[A-ZÁÉÍÓÚÑ][A-Za-zÀ-ÿ'’]*(?:\\s+(?:${CONN}\\s+)*[A-ZÁÉÍÓÚÑ][A-Za-zÀ-ÿ'’]*){0,4}`;
    const CITE_SRC = `(?:(${NAME}),?\\s+)?(${ART})(?:\\s+(?:(?:of|do|da|de)\\s+)?([A-Z][A-Z0-9_]{3,}))?(?:\\s+(?:of|de|do|da|del)\\s+(${NAME}))?(?:\\s*—\\s*(${TITLE})(?=\\s*(?:[.;:,)\\]|\\n]|$)))?`;
    const ELI_SRC = '\\b[A-Z]{2,5}\\.[A-Z0-9]+(?:\\.[A-Za-z0-9_]+)*\\.Art\\.[A-Za-z0-9_]+(?:\\.(?:\\d+|[a-z])(?![A-Za-z0-9_]))?';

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
        refs.push({start: m.index, end: m.index + m[0].length, raw: m[0], cite, eli: ''});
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

    // ---- Law text parsing ----
    // The library stores article text as light markdown ("**Key:** value | **Key:** value",
    // "> quoted statute", "**bold**", "[label](url)", `code`). Turn it into structured DOM
    // (never innerHTML) instead of showing the raw markers.
    function FOLD(s) {
      return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }
    function stripMd(s) {
      return String(s || '')
        .replace(/\[([^\]]+)\]\(https?:\/\/[^)]*\)/g, '$1')
        .replace(/\*\*|`/g, '')
        .replace(/^\s*>\s?/gm, '');
    }
    function inlineMd(parent, text) {
      const s = String(text || '');
      const re = /(\*\*([^*]+?)\*\*)|(`([^`]+?)`)|(\[([^\]]+?)\]\((https?:\/\/[^)\s]+)\))/g;
      let last = 0, m;
      while ((m = re.exec(s))) {
        if (m.index > last) parent.appendChild(document.createTextNode(s.slice(last, m.index)));
        if (m[1]) {
          const el = document.createElement('strong');
          el.textContent = m[2];
          parent.appendChild(el);
        } else if (m[3]) {
          const el = document.createElement('code');
          el.textContent = m[4];
          parent.appendChild(el);
        } else {
          const el = document.createElement('a');
          el.href = m[7]; el.target = '_blank'; el.rel = 'noopener noreferrer';
          el.textContent = m[6];
          parent.appendChild(el);
        }
        last = m.index + m[0].length;
      }
      if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last)));
      return parent;
    }

    const ITEM_RE = /^((?:[a-zñ]\)|\d+[.)°]|\([a-z0-9]+\)))\s+([\s\S]*)$/i;
    const HEAD_RE = /^((?:Art[ií]culo|Artigo|Article|Arts?\.)\s+\d+[°º]?(?:\s+(?:[Bb]is|[Tt]er|[Qq]uater|[A-Z]))?\s*\.?-?)\s+([\s\S]*)$/;
    const FIELD_RE = /^\*\*([^*]+?):\*\*\s*([\s\S]*)$/;

    // text -> {fields:[{key,value}], quote:[paragraph], paras:[paragraph]}
    function parseLawText(text) {
      const out = {fields: [], quote: [], paras: []};
      let para = null, quote = null;
      const flushPara = () => { if (para && para.length) out.paras.push(para.join('\n')); para = null; };
      const flushQuote = () => { if (quote && quote.length) out.quote.push(quote.join(' ')); quote = null; };
      String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach(raw => {
        const line = raw.trim();
        if (line.startsWith('>')) {
          flushPara();
          const q = line.replace(/^>+\s?/, '').trim();
          if (!q) { flushQuote(); return; }
          if (quote && ITEM_RE.test(q)) flushQuote(); // each lettered item is its own paragraph
          (quote = quote || []).push(q);
          return;
        }
        flushQuote();
        if (!line) { flushPara(); return; }
        if (/^\*\*[^*]+?:\*\*/.test(line)) {
          flushPara();
          line.split(/\s+\|\s+(?=\*\*)/).forEach(part => {
            const m = FIELD_RE.exec(part.trim());
            if (m) out.fields.push({key: m[1].trim(), value: m[2].trim()});
            else out.paras.push(part.trim());
          });
          return;
        }
        (para = para || []).push(line);
      });
      flushPara();
      flushQuote();
      return out;
    }

    const PILL_KEYS = ['norm type', 'direction', 'scope'];
    const CHIP_KEYS = ['duty bearers', 'right holders', 'regulated subject'];
    const CLAMP_AT = 1100;

    function renderLawText(container, text, expanded) {
      const p = parseLawText(text);
      const pills = [], facts = [], callouts = [];
      p.fields.forEach(f => {
        const k = FOLD(f.key);
        if (PILL_KEYS.includes(k)) pills.push(f);
        else if (/^relevance/.test(k) || /note|warning/.test(k) || f.key.includes('⚠')) callouts.push(f);
        else facts.push(f);
      });

      if (pills.length) {
        const row = document.createElement('div');
        row.className = 'law-pills';
        pills.forEach(f => {
          const el = document.createElement('span');
          el.className = 'law-pill';
          el.title = f.key;
          el.textContent = f.value;
          row.appendChild(el);
        });
        container.appendChild(row);
      }

      if (p.quote.length) {
        const q = document.createElement('blockquote');
        q.className = 'law-quote';
        p.quote.forEach(par => {
          const d = document.createElement('p');
          const item = ITEM_RE.exec(par);
          const head = item ? null : HEAD_RE.exec(par);
          if (item) {
            d.className = 'law-item';
            const l = document.createElement('span');
            l.className = 'law-item-l';
            l.textContent = item[1];
            d.appendChild(l);
            inlineMd(d, item[2]);
          } else if (head) {
            const n = document.createElement('span');
            n.className = 'law-art-no';
            n.textContent = head[1];
            d.appendChild(n);
            d.appendChild(document.createTextNode(' '));
            inlineMd(d, head[2]);
          } else {
            inlineMd(d, par);
          }
          q.appendChild(d);
        });
        container.appendChild(q);
        if (!expanded && p.quote.join('').length > CLAMP_AT) {
          q.classList.add('law-clamp');
          const more = document.createElement('button');
          more.type = 'button';
          more.className = 'law-more';
          more.textContent = 'Show full article';
          more.onclick = () => {
            const open = q.classList.toggle('law-clamp');
            more.textContent = open ? 'Show full article' : 'Show less';
          };
          container.appendChild(more);
        }
      }

      p.paras.forEach(par => {
        const d = document.createElement('p');
        d.className = 'law-p';
        inlineMd(d, par);
        container.appendChild(d);
      });

      if (facts.length) {
        const dl = document.createElement('dl');
        dl.className = 'law-facts';
        facts.forEach(f => {
          const dt = document.createElement('dt');
          dt.textContent = f.key;
          const dd = document.createElement('dd');
          if (CHIP_KEYS.includes(FOLD(f.key))) {
            f.value.split(/\s*,\s*/).filter(Boolean).forEach(v => {
              const c = document.createElement('span');
              c.className = 'law-chip';
              c.textContent = v.replace(/_/g, ' ');
              dd.appendChild(c);
            });
          } else inlineMd(dd, f.value);
          dl.append(dt, dd);
        });
        container.appendChild(dl);
      }

      callouts.forEach(f => {
        const d = document.createElement('div');
        d.className = 'law-callout ' + (/^relevance/.test(FOLD(f.key)) ? 'rel' : 'warn');
        const t = document.createElement('strong');
        t.textContent = f.key.replace(/^[\s⚠️]+/, '');
        d.appendChild(t);
        inlineMd(d, f.value);
        container.appendChild(d);
      });
      return container;
    }

    // Several articles can share one key (e.g. Art. 3 letra b and letra e, or Art. 50 and Art. 50 A).
    // Pick the one the citation actually names, using the ELI or the "letra x" / "Art. 50 A" suffix.
    function suffixOf(s) {
      const f = FOLD(s);
      const m = /(?:letra|inciso|inc\.?|lit\.?)\s*\(?([a-z])\)?(?![a-z])/.exec(f)
        || /\bart(?:iculo|igo|icle)?s?\.?\s*\d+\s*(?:bis|ter|quater)?\s*[-.]?\s*([a-z])\b(?![a-z0-9])/.exec(f)
        || /\bart\.[0-9a-z_]+\.([a-z])$/.exec(f);
      return m && !'yoeu'.includes(m[1]) ? m[1] : '';
    }
    function chooseArticle(articles, key, hint) {
      if (!key || !articles || !articles.length) return -1;
      const idxs = [];
      articles.forEach((x, i) => { if (x.key === key) idxs.push(i); });
      if (idxs.length <= 1) return idxs.length ? idxs[0] : -1;
      const h = FOLD(hint);
      if (!h) return idxs[0];
      const hs = suffixOf(hint);
      let best = idxs[0], bs = -Infinity;
      idxs.forEach(i => {
        const x = articles[i];
        let sc = 0;
        const as = suffixOf(x.heading) || suffixOf(x.eli);
        if (x.eli && h.includes(FOLD(x.eli))) sc += 10;
        if (hs && hs === as) sc += 5;
        else if (!hs && !as) sc += 2;
        else if (hs !== as) sc -= 1;
        const hd = FOLD(x.heading);
        if (hd && h.includes(hd)) sc += 3;
        if (sc > bs) { bs = sc; best = i; }
      });
      return best;
    }

    function articleBlock(a, isTarget, usedIds) {
      const el = document.createElement('article');
      el.className = 'law-art' + (isTarget ? ' hl' : '');
      let id = 'law-' + a.anchor;
      if (usedIds) {
        const base = id;
        let n = 2;
        while (usedIds.has(id)) id = base + '-' + n++;
        usedIds.add(id);
      }
      el.id = id;
      el.dataset.key = a.key;
      el.dataset.hay = FOLD([a.heading, a.title, a.eli, a.theme, a.tags, stripMd(a.text)].join(' ')).replace(/\s+/g, ' ');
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
      el.appendChild(hd);
      if (a.eli) {
        const e = document.createElement('div');
        e.className = 'law-art-eli';
        e.textContent = a.eli;
        el.appendChild(e);
      }
      const chips = [a.theme ? 'theme: ' + a.theme.replace(/_/g, ' ') : '', ...String(a.tags || '').split('·')].map(x => x.trim()).filter(Boolean);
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
        renderLawText(tx, a.text, isTarget);
        el.appendChild(tx);
      }
      return el;
    }

    function shortLawName(label) {
      const s = String(label || '').split(' — ')[0].trim();
      return s.length > 34 ? s.slice(0, 33).trimEnd() + '…' : s;
    }
    function shortHeading(h) {
      return String(h || '').split(/\s+[-–—]\s+/)[0].trim();
    }

    function renderLaw(law, key, candidates, hint) {
      body.replaceChildren();
      searchEl.value = '';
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
        } else inlineMd(row, srcUrl);
        meta.appendChild(row);
      }
      const fetched = m['Fetched'] || m['Fetched date'];
      if (fetched) {
        const row = document.createElement('div');
        inlineMd(row, 'Fetched ' + fetched);
        meta.appendChild(row);
      }
      body.appendChild(meta);

      // Other laws that also have an article with this number: de-duplicated, skip the law already open.
      const seen = new Set();
      const others = (candidates || []).filter(c => {
        const k = c.law_id + '|' + c.article_key + '|' + c.heading;
        if (seen.has(k) || c.law_id === current.lawId) return false;
        seen.add(k);
        return true;
      });
      if (others.length) {
        const alt = document.createElement('div');
        alt.className = 'law-alt';
        alt.append(document.createTextNode('Also matches:'));
        const LIMIT = 5;
        const mk = c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${shortLawName(c.label)} · ${shortHeading(c.heading)}`;
          b.title = `${c.label} — ${c.heading}`;
          b.onclick = () => showLaw(c.law_id, c.article_key, [], c.heading);
          return b;
        };
        others.slice(0, LIMIT).forEach(c => alt.appendChild(mk(c)));
        if (others.length > LIMIT) {
          const more = document.createElement('button');
          more.type = 'button';
          more.className = 'law-more';
          more.textContent = `+${others.length - LIMIT} more`;
          more.onclick = () => {
            more.remove();
            others.slice(LIMIT).forEach(c => alt.appendChild(mk(c)));
          };
          alt.appendChild(more);
        }
        body.appendChild(alt);
      }

      let target = null;
      if (law.articles && law.articles.length) {
        const ti = chooseArticle(law.articles, key, hint);
        const usedIds = new Set();
        law.articles.forEach((a, i) => {
          const el = articleBlock(a, i === ti, usedIds);
          if (i === ti) target = el;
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

    async function showLaw(id, key, candidates, hint) {
      const my = ++reqId;
      body.replaceChildren(msg('Loading law text…'));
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
      srcLabel.textContent = [law.jurisdiction, law.framework].filter(Boolean).join(' · ') || id;
      const ai = key ? chooseArticle(law.articles || [], key, hint) : -1;
      const art = ai >= 0 ? law.articles[ai] : null;
      rangeLabel.textContent = art ? art.heading : 'Full text';
      renderLaw(law, key, candidates, hint);
      loadIndex().then(() => { select.value = id; }).catch(() => {});
    }

    function showLibrary(message) {
      reqId++;
      current.lawId = null;
      current.articleKey = null;
      srcLabel.textContent = '—';
      rangeLabel.textContent = 'Library';
      body.replaceChildren(msg(message || 'Choose a law above, or click a legal reference in the violations or character display.'));
      loadIndex().then(() => { select.value = ''; }).catch(() => {});
    }

    async function openLaw(target) {
      const t = target || {};
      setOpen(true);
      const my = reqId + 1;
      body.replaceChildren(msg('Looking up citation…'));
      reqId = my;
      const res = await resolveLaw(t);
      if (my !== reqId) return;
      if (!res) {
        showLibrary(`No local text found for “${t.cite || t.eli || 'this citation'}”. Pick a law from the list.`);
        return;
      }
      await showLaw(res.law_id, res.article_key, res.candidates || [], [t.cite, t.eli].filter(Boolean).join(' '));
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
      if (select.value) showLaw(select.value, null, []);
    };
    searchEl.addEventListener('input', () => {
      // accent-insensitive, every word must match (so "informacion veraz" finds "información veraz")
      const toks = FOLD(searchEl.value).split(/\s+/).filter(Boolean);
      let total = 0, shown = 0;
      body.querySelectorAll('.law-art').forEach(el => {
        total++;
        const ok = !toks.length || toks.every(t => el.dataset.hay.includes(t));
        el.hidden = !ok;
        if (ok) shown++;
      });
      let nm = body.querySelector('.law-nomatch');
      if (toks.length && total && !shown) {
        if (!nm) { nm = msg('No article matches this filter.'); nm.classList.add('law-nomatch'); body.appendChild(nm); }
      } else if (nm) nm.remove();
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

  function initThemePanel() {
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
      {
        id: 'fog',
        label: 'Fog',
        tag: 'New · Light',
        desc: 'Cool grey mist with hairlines, light type and one ultramarine dot.',
        swatches: ['#eceff1', '#f6f8f9', '#2b3fb5', '#5a656f']
      },
      {
        id: 'riso',
        label: 'Riso Duo',
        tag: 'New · Print',
        desc: 'Two-ink risograph in blue and pink, printed slightly out of register.',
        swatches: ['#f1f1ee', '#0b5cab', '#e5238a', '#ff6bb5']
      },
      {
        id: 'receipt',
        label: 'Thermal Receipt',
        tag: 'New · Mono',
        desc: 'Dashed rules on thermal paper; finished chapters get crossed off.',
        swatches: ['#cfd3d0', '#f8f8f5', '#17191a', '#5d6361']
      },
      {
        id: 'chalk',
        label: 'Chalkboard',
        tag: 'New · Dark',
        desc: 'Slate board, chalk-yellow headings and wobbly hand-drawn borders.',
        swatches: ['#26302c', '#2c3733', '#f2d16b', '#6b5640']
      },
      {
        id: 'dmg',
        label: 'Handheld LCD',
        tag: 'New · Pixel',
        desc: 'Four olive shades, hard pixel shadows and buttons that press down.',
        swatches: ['#9bbc0f', '#8bac0f', '#306230', '#0f380f']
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