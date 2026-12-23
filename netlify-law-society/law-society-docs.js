/* Law Society documents panel (opens from the right).
   Load it only on the Law Society pages:  <script src="law-society-docs.js"></script>
   Docs live in  docs/pdf  and  docs/md. The docs folder is looked for, in order:
     1. next to the page
     2. next to this script
     3. one level above this script (for a script kept in js/ or assets/)
   To set it yourself:  window.LAW_DOCS_BASE = '/path/to/docs/'  before this script. */
(() => {
  const script = document.currentScript && document.currentScript.src;
  const pageId = ((window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.page) || '') + location.pathname;
  if (!(window.LAW_SOCIETY_DOCS === true || /law-society/i.test(pageId))) return;
  if (window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.panels && window.EXPLAINER_CONFIG.panels.docs === false) return;
  if (document.getElementById('lsd-tab')) return;

  // status: primary = law or official text, official = Law Society / Lord President, secondary = news or commentary
  const DOCS = [
    {
      t: 'Regulation of Legal Services (Scotland) Act 2025', g: 'The law', s: 'primary', pdf: 'Regulation of Legal Services (Scotland) Act 2025.pdf',
      d: 'The Act itself (asp 8). Passed 20 May 2025, Royal Assent 27 June 2025.'
    },
    {
      t: 'Explanatory Notes to the Act', g: 'The law', s: 'primary', pdf: 'Explanatory Notes to Regulation of Legal Services (Scotland) Act 2025.pdf', md: 'Regulation of Legal Services (Scotland) Act 2025 — Explanatory Notes.md',
      d: 'Plain-language reading of each section. Used for the ALB rules (ss41–47) and the licensed provider position at Royal Assent.'
    },
    {
      t: 'Commencement No. 1 Regulations 2026', g: 'Dates and commencement', s: 'primary', pdf: 'The Regulation of Legal Services (Scotland) Act 2025 (Commencement No. 1) Regulations 2026.pdf',
      d: 'First commencement order: the early provisions that came into force in 2026.'
    },
    {
      t: 'Commencement No. 2: SSI 2026/357 (Briefly)', g: 'Dates and commencement', s: 'secondary', pdf: 'Scotland_ Regulation of Legal Services Act 2025 Commencement Regulations Issued _ Briefly.pdf', md: 'File 1_ Scotland_ Regulation of Legal Services Act 2025 Commencement Regulations Issued _ Briefly.md',
      d: 'News report confirming provisions on 1 January and 1 July 2027. It does not list which sections, so check the order itself.'
    },
    {
      t: 'Minister’s letter: implementation update, 19 Feb 2026', g: 'Dates and commencement', s: 'official', pdf: 'Letter from the Minister for Victims and Community Safety_ update on implementation, 19 February 2026.pdf',
      d: 'Minister’s update to the committee on how the Act will be implemented.'
    },
    {
      t: 'Law Society: the Act and what changes', g: 'The Law Society’s view', s: 'official', pdf: 'Regulation of Legal Services (Scotland) Act _ Law Society of Scotland.pdf', md: 'File 2_ Regulation of Legal Services (Scotland) Act _ Law Society of Scotland.md',
      d: 'Key changes, s89 in force 5 March 2026, s48 on 1 July 2026, up to three years for entity rules, entity regulation expected early 2030.'
    },
    {
      t: 'Law Society: approach to implementation', g: 'The Law Society’s view', s: 'official', pdf: 'Law Society sets out approach to implement landmark regulatory reforms _ Law Society of Scotland.pdf',
      d: 'The Society’s initial implementation approach. Check here for priorities and licensed provider timing.'
    },
    {
      t: 'Law Society: timeline for firm-level regulation', g: 'The Law Society’s view', s: 'official', pdf: 'Timeline approved for pivotal firm-level regulatory reform _ Law Society of Scotland.pdf',
      d: 'Timeline for regulating firms as businesses (ALB). Check here against the 2030 date.'
    },
    {
      t: 'Law Society strategy (28 pages)', g: 'The Law Society’s view', s: 'official', pdf: 'strategy_28pp.pdf',
      d: 'The Society’s strategy document, for context on direction and priorities.'
    },
    {
      t: 'Constitution of the Law Society of Scotland', g: 'The Law Society’s view', s: 'official', pdf: 'Constitution of the Law Society of Scotland.pdf', md: 'Constitution of the Law Society of Scotland.md',
      d: 'Governance background, including the Regulatory Committee.'
    },
    {
      t: 'Lord President’s Annual Regulatory Report 2025–26', g: 'Oversight', s: 'official', pdf: 'lord-president\'s-annual-regulatory-report-2025-26.pdf', md: 'Lord President\'s Annual Regulatory Report 2025-2026.md',
      d: 'Oversight powers, reviews, ALB rules approval planned June 2029, and the staffing and funding dependencies.'
    }
  ];
  const LABEL = { primary: 'Primary', official: 'Official', secondary: 'Secondary' };
  const files = DOCS.reduce((n, d) => n + !!d.pdf + !!d.md, 0);
  const summary = `${files} files · ${DOCS.length} sources`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- paths ---- */
  const folder = (path, from) => new URL(path.replace(/\/?$/, '/'), from).href;
  const candidates = window.LAW_DOCS_BASE
    ? [folder(window.LAW_DOCS_BASE, document.baseURI)]
    : [folder('docs', document.baseURI), ...(script ? [folder('docs', script), folder('../docs', script)] : [])];
  let base = candidates[0];
  const url = (kind, f) => base + kind + '/' + encodeURIComponent(f);
  const isWeb = /^https?:/.test(location.protocol);

  // True if the server really has the file (not a 404, and not an HTML fallback page).
  async function exists(u) {
    try {
      const r = await fetch(u, { method: 'HEAD' });
      if (r.status === 405 || r.status === 501) return true; // server does not allow HEAD
      return r.ok && !(r.headers.get('content-type') || '').includes('text/html');
    } catch { return false; }
  }
  async function findBase() {
    if (!isWeb) return;
    const probe = DOCS[0].pdf;
    for (const c of [...new Set(candidates)]) {
      if (await exists(c + 'pdf/' + encodeURIComponent(probe))) { base = c; return; }
    }
    console.warn('[law-docs] docs folder not found. Tried:', candidates);
  }

  /* ---- markdown ---- */
  // Small, dependency-free renderer. All source text is escaped; only the tags built here reach the page.
  function markdown(src, from) {
    const lines = src.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
    const toc = [];
    const link = (label, href) => {
      if (href[0] === '#') return `<a href="#" data-a="${esc(href.slice(1))}">${label}</a>`;
      try {
        const u = new URL(href, from);
        if (/^(https?|mailto|file):$/.test(u.protocol)) return `<a href="${esc(u.href)}" target="_blank" rel="noopener">${label}</a>`;
      } catch { }
      return label;
    };
    function inline(text) {
      const kept = [], keep = h => `\u0001${kept.push(h) - 1}\u0001`;
      let t = text
        .replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`))
        .replace(/\\([!-\/:-@[-`{-~])/g, (_, c) => keep(esc(c)))
        .replace(/<br\s*\/?>/gi, () => keep('<br>'))
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]+)\]\(<?((?:[^()\s>]|\([^()\s]*\))+)>?(?:\s+"[^"]*")?\)/g, (_, l, h) => keep(link(inline(l), h)))
        .replace(/<(https?:[^\s>]+)>|\bhttps?:\/\/[^\s<>]*[^\s<>.,;:!?)\]*_]/g, (m, a) => keep(link(esc(a || m), a || m)));
      t = esc(t)
        .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|\W)__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>')
        .replace(/\*(?=[^\s*])([^*]*?[^\s*])\*/g, '<em>$1</em>')
        .replace(/(^|\W)_(?=[^\s_])([^_]*?[^\s_])_(?!\w)/g, '$1<em>$2</em>');
      return t.replace(/\u0001(\d+)\u0001/g, (_, i) => kept[i]);
    }
    const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
    const HEAD = /^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
    const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
    const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim()));
    const isTable = (a, b) => a.includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-*:?\s*)*$/.test(b || '') && b.includes('|');
    const starts = (l, n) => HEAD.test(l) || RULE.test(l) || ITEM.test(l) || /^\s*(>|```|~~~)/.test(l) || isTable(l, n);

    function blocks(ls, depth) {
      let out = '', i = 0, m;
      while (i < ls.length) {
        const l = ls[i];
        if (!l.trim()) { i++; continue; }
        if ((m = l.match(/^\s*(```|~~~)/))) {
          const code = [];
          for (i++; i < ls.length && !ls[i].trim().startsWith(m[1]); i++) code.push(ls[i]);
          i++; out += `<pre><code>${esc(code.join('\n'))}</code></pre>`;
        } else if ((m = l.match(HEAD))) {
          const n = m[1].length, html = inline(m[2]), id = 'lsd-h' + toc.length;
          toc.push({ n, id, text: html.replace(/<[^>]+>/g, '') });
          out += `<h${n} id="${id}" tabindex="-1">${html}</h${n}>`; i++;
        } else if (RULE.test(l)) { out += '<hr>'; i++; }
        else if (/^\s*>/.test(l) && depth < 8) {
          const q = [];
          while (i < ls.length && /^\s*>/.test(ls[i])) q.push(ls[i++].replace(/^\s*>\s?/, ''));
          out += `<blockquote>${blocks(q, depth + 1)}</blockquote>`;
        } else if (isTable(l, ls[i + 1])) {
          const head = cells(l), rows = [];
          for (i += 2; i < ls.length && ls[i].includes('|') && ls[i].trim(); i++) rows.push(cells(ls[i]));
          out += `<div class="lsd-tw"><table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${head.map((_, k) => `<td>${r[k] || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        } else if ((m = l.match(ITEM)) && depth < 8) {
          const indent = m[1].length, ordered = /\d/.test(m[2]), start = parseInt(m[2], 10), items = [];
          while (i < ls.length) {
            const it = ls[i].match(ITEM);
            if (!it || it[1].length !== indent || /\d/.test(it[2]) !== ordered) break;
            const body = [it[3]];
            for (i++; i < ls.length; i++) {
              const x = ls[i], pad = x.match(/^\s*/)[0].length;
              if (!x.trim()) {
                const next = ls.slice(i + 1).find(y => y.trim());
                if (!next || next.match(/^\s*/)[0].length <= indent) break;
                body.push('');
              } else if (pad > indent) body.push(x.slice(Math.min(pad, indent + 2)));
              else if (starts(x, ls[i + 1])) break;
              else body.push(x);
            }
            items.push(blocks(body, depth + 1).replace(/^<p>([\s\S]*?)<\/p>/, '$1'));
            let j = i; while (j < ls.length && !ls[j].trim()) j++;
            if (ls[j] && ITEM.test(ls[j])) i = j;
          }
          const tag = ordered ? 'ol' : 'ul';
          out += `<${tag}${ordered && start !== 1 ? ` start="${start}"` : ''}>${items.map(x => `<li>${x}</li>`).join('')}</${tag}>`;
        } else {
          const p = [l.trim()];
          for (i++; i < ls.length && ls[i].trim() && !starts(ls[i], ls[i + 1]); i++) p.push(ls[i].trim());
          // numbered paragraphs, as in Explanatory Notes: **12\.** text
          const num = p[0].match(/^\*\*(\d+)\\?\.\*\*\s*/);
          if (num) p[0] = p[0].slice(num[0].length);
          out += `<p${num ? ` class="lsd-num" data-lsd-n="${num[1]}."` : ''}>${inline(p.join(' '))}</p>`;
        }
      }
      return out;
    }
    const html = blocks(lines, 0);
    const list = toc.filter(h => h.n <= 3);
    const nav = list.length > 2
      ? `<details class="lsd-toc"><summary>Contents</summary><div>${list.map(h => `<button type="button" data-h="${h.id}" style="--d:${h.n - 1}">${h.text}</button>`).join('')}</div></details>` : '';
    return nav + `<article>${html}</article>`;
  }

  /* ---- styles ---- */
  const css = document.createElement('style');
  css.textContent = `
#lsd-tab{position:fixed;right:0;top:50%;z-index:58;transform:translateY(-50%);writing-mode:vertical-rl;padding:14px 8px;border:1px solid var(--line,#ddd);border-right:0;background:var(--card,#fff);color:var(--fg,#111);font:700 12px system-ui,sans-serif;letter-spacing:.06em;border-radius:10px 0 0 10px;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
#lsd-tab:hover,#lsd-tab:focus-visible{background:var(--c,var(--ac,#e8625e));color:#fff;outline:0}
#lsd-bg{position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.22);opacity:0;visibility:hidden;transition:.22s}
#lsd{position:fixed;top:0;right:0;bottom:0;z-index:70;box-sizing:border-box;width:min(var(--lsd-w,420px),98vw);background:var(--card,#fff);color:var(--fg,#111);border-left:1px solid var(--line,#ddd);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);visibility:hidden;transition:transform .24s cubic-bezier(.4,0,.2,1),width .24s,visibility 0s .24s;display:flex;flex-direction:column;font:14px/1.45 var(--lsd-bf,system-ui,sans-serif)}
body.lsd-open #lsd{transform:none;visibility:visible;transition-delay:0s}
body.lsd-open #lsd-bg{opacity:1;visibility:visible}body.lsd-open #lsd-tab{opacity:0;pointer-events:none}
#lsd.wide{width:min(var(--lsd-w,860px),98vw)}
#lsd-grip{position:absolute;left:-5px;top:0;bottom:0;width:11px;cursor:col-resize;touch-action:none;z-index:2}
#lsd-grip::after{content:"";position:absolute;left:4px;top:50%;width:3px;height:48px;margin-top:-24px;border-radius:3px;background:var(--mut,#888);opacity:.5}
#lsd-grip:hover::after,#lsd-grip:focus-visible::after,#lsd.sizing #lsd-grip::after{background:var(--c,var(--ac,#e8625e));opacity:1;height:96px;margin-top:-48px}
#lsd.sizing{transition:none;user-select:none}#lsd.sizing iframe{pointer-events:none}
@media (max-width:600px){#lsd-grip{display:none}#lsd,#lsd.wide{width:100vw}}
#lsd [hidden]{display:none!important}
#lsd button{font:inherit;cursor:pointer}
#lsd :focus-visible{outline:2px solid var(--c,var(--ac,#e8625e));outline-offset:2px}
.lsd-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:16px 18px 10px}
.lsd-hd>div{min-width:0}.lsd-hd>span{display:flex;gap:6px;flex:none}
.lsd-hd h3{margin:0;font-size:16px}.lsd-hd small{display:block;color:var(--mut,#666);font-size:12px;font-weight:400}
.lsd-x,.lsd-back{border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:inherit;border-radius:8px;min-width:32px;height:32px;padding:0 10px}
.lsd-tools{padding:0 18px 10px;display:grid;gap:8px;border-bottom:1px solid var(--line,#ddd)}
.lsd-tools input{box-sizing:border-box;width:100%;border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:inherit;border-radius:8px;padding:8px 10px;font:inherit}
.lsd-chips{display:flex;gap:6px;flex-wrap:wrap}
.lsd-chips button{border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--mut,#666);border-radius:99px;padding:4px 12px;font-size:12px!important;font-weight:600!important}
.lsd-chips button.on{background:var(--c,var(--ac,#e8625e));border-color:transparent;color:#fff}
#lsd-list{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 18px 24px}
#lsd-list h4{margin:18px 0 6px;font-size:13px;color:var(--mut,#666)}
.lsd-doc{border:1px solid var(--line,#ddd);border-left:3px solid var(--c,var(--ac,#e8625e));border-radius:10px;padding:10px 12px;margin:8px 0;background:var(--bg,#fff)}
.lsd-doc b{display:block;font-size:14px}.lsd-doc p{margin:4px 0 8px;font-size:12.5px;color:var(--mut,#666)}
.lsd-badge{display:inline-block;font-size:11px;font-weight:700;border:1px solid var(--line,#ddd);border-radius:99px;padding:1px 8px;margin-bottom:4px;color:var(--mut,#666)}
.lsd-badge.secondary{border-color:#c28a00;color:#9a6c00}
.lsd-act{display:flex;gap:6px;flex-wrap:wrap}
.lsd-act button,.lsd-act a{border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;text-decoration:none;border-radius:8px;padding:4px 10px;font-size:12px!important;font-weight:600!important}
.lsd-act button:hover,.lsd-act a:hover{border-color:var(--c,var(--ac,#e8625e))}
#lsd-view{flex:1;display:none;flex-direction:column;min-height:0}
#lsd.viewing #lsd-view{display:flex}#lsd.viewing #lsd-intro,#lsd.viewing #lsd-list,#lsd.viewing .lsd-tools{display:none}
#lsd-view iframe{flex:1;border:0;width:100%;background:#fff}
#lsd-doc{flex:1;overflow:auto;overscroll-behavior:contain;border-top:1px solid var(--line,#ddd)}
#lsd-doc>*{max-width:68ch;margin-left:auto;margin-right:auto;padding:0 28px}
#lsd-doc>.lsd-msg{padding-top:20px;white-space:pre-wrap;word-break:break-word;color:var(--mut,#666)}
#lsd-doc article{font:15.5px/1.65 var(--lsd-bf,system-ui,sans-serif);padding-top:8px;padding-bottom:64px;overflow-wrap:break-word}
#lsd-doc article *{animation:none;letter-spacing:normal;text-transform:none}
#lsd-doc :is(h1,h2,h3,h4,h5,h6){font-family:var(--lsd-hf,var(--lsd-bf,system-ui,sans-serif));line-height:1.3;margin:1.8em 0 .6em;padding:0;color:inherit;scroll-margin-top:12px}
#lsd-doc h1{font-size:24px}#lsd-doc h2{font-size:19px;padding-bottom:6px;border-bottom:1px solid var(--line,#ddd)}#lsd-doc h3{font-size:16px}#lsd-doc :is(h4,h5,h6){font-size:14px}
#lsd-doc p{margin:0 0 1em;padding:0;font-size:inherit;color:inherit}
#lsd-doc .lsd-num{position:relative;padding-left:2.8em}
#lsd-doc .lsd-num::before{content:attr(data-lsd-n);position:absolute;left:0;font:600 13px/2 var(--lsd-bf,system-ui,sans-serif);font-variant-numeric:tabular-nums;color:var(--mut,#666)}
#lsd-doc :is(ul,ol){margin:0 0 1em;padding:0 0 0 1.5em}#lsd-doc ul{list-style:disc}#lsd-doc ol{list-style:decimal}
#lsd-doc li{display:list-item;margin:.3em 0;padding:0;font-size:inherit;background:none;border:0;opacity:1}
#lsd-doc blockquote{margin:0 0 1.2em;padding:10px 16px;border-left:3px solid var(--c,var(--ac,#e8625e));background:var(--bg,#f4f4f4)}#lsd-doc blockquote>:last-child{margin-bottom:0}
#lsd-doc a{color:inherit;text-decoration:underline;text-decoration-color:var(--c,var(--ac,#e8625e));text-underline-offset:3px}
#lsd-doc code{font:.85em var(--mono,ui-monospace,Menlo,monospace);background:var(--bg,#f4f4f4);border:1px solid var(--line,#ddd);border-radius:var(--lsd-r,4px);padding:1px 4px}
#lsd-doc pre{overflow:auto;padding:12px;background:var(--bg,#f4f4f4);border:1px solid var(--line,#ddd);border-radius:var(--lsd-r,6px)}#lsd-doc pre code{border:0;background:none;padding:0}
#lsd-doc hr{border:0;border-top:1px solid var(--line,#ddd);margin:2em 0}
#lsd-doc .lsd-tw{overflow-x:auto;margin:0 0 1.2em}
#lsd-doc table{border-collapse:collapse;width:100%;font:13px/1.45 var(--lsd-bf,system-ui,sans-serif)}
#lsd-doc :is(th,td){border-bottom:1px solid var(--line,#ddd);padding:8px 10px;text-align:left;vertical-align:top}#lsd-doc th{border-bottom-width:2px}
.lsd-toc{padding-top:14px!important;font-size:13px}.lsd-toc summary{cursor:pointer;font-weight:700}
.lsd-toc div{max-height:40vh;overflow:auto;padding:6px 0}
#lsd .lsd-toc button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;padding:4px 0 4px calc(var(--d)*14px);font-size:13px}
#lsd .lsd-toc button:hover{text-decoration:underline}
.lsd-empty{color:var(--mut,#666);padding:20px 0}
#lsd-tab.new,#lsd-tab.cue{background:var(--c,var(--ac,#e8625e));border-color:transparent;color:#fff}
#lsd-tab.flash{animation:lsd-flash .9s ease-in-out 3}
@keyframes lsd-flash{50%{background:var(--card,#fff);color:var(--fg,#111);box-shadow:-6px 0 0 6px var(--c,var(--ac,#e8625e))}}
#lsd-tab i{display:inline-block;writing-mode:horizontal-tb;margin-top:8px;min-width:18px;line-height:18px;border-radius:99px;background:#fff;color:#111;font-style:normal;letter-spacing:0;text-align:center}
#lsd-tip{position:fixed;right:44px;top:50%;transform:translateY(-50%);z-index:58;width:min(230px,70vw);text-align:left;padding:12px 14px;border:2px solid var(--c,var(--ac,#e8625e));border-radius:12px;background:var(--card,#fff);color:var(--fg,#111);font:13px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.18);cursor:pointer}
#lsd-tip::after{content:"";position:absolute;right:-7px;top:50%;width:10px;height:10px;margin-top:-6px;background:var(--card,#fff);border:solid var(--c,var(--ac,#e8625e));border-width:2px 2px 0 0;transform:rotate(45deg)}
#lsd-tip[hidden],body.lsd-open #lsd-tip{display:none}
#lsd-intro{margin:12px 0 4px;padding:14px;border:2px solid var(--c,var(--ac,#e8625e));border-radius:12px}
#lsd-intro p{margin:0 0 8px;font-size:13px}
#lsd-intro button{border:0;border-radius:8px;padding:6px 16px;background:var(--c,var(--ac,#e8625e));color:#fff;font-weight:700}
.lsd-doc.now{border-width:2px 2px 2px 5px;border-color:var(--c,var(--ac,#e8625e))}
@media (prefers-reduced-motion:reduce){#lsd,#lsd-bg,#lsd-tab{transition:none!important}#lsd-tab.flash{animation:none}}
@media print{#lsd,#lsd-tab,#lsd-bg,#lsd-tip{display:none!important}}`;
  document.head.appendChild(css);

  /* ---- markup ---- */
  const tab = document.createElement('button');
  tab.id = 'lsd-tab'; tab.type = 'button'; tab.textContent = 'Documents';
  tab.setAttribute('aria-controls', 'lsd'); tab.setAttribute('aria-expanded', 'false');
  const bg = document.createElement('div'); bg.id = 'lsd-bg';
  const side = document.createElement('aside');
  side.id = 'lsd'; side.setAttribute('aria-label', 'Source documents');
  side.innerHTML = `<div id="lsd-grip" role="separator" aria-orientation="vertical" aria-label="Resize panel" tabindex="0" title="Drag to resize, double-click to reset"></div><div class="lsd-hd"><div><h3>Source documents</h3><small>${summary}</small></div><span><button type="button" class="lsd-back" id="lsd-bk" hidden>← List</button><button type="button" class="lsd-x" id="lsd-x" aria-label="Close">×</button></span></div>
<div class="lsd-tools"><input id="lsd-q" type="search" placeholder="Search documents" aria-label="Search documents"><div class="lsd-chips" id="lsd-f"></div></div>
<div id="lsd-list"></div><div id="lsd-view"><div id="lsd-doc" tabindex="0" hidden></div><iframe id="lsd-if" title="Document preview" hidden></iframe></div>`;
  document.body.append(tab, bg, side);
  const $ = s => side.querySelector(s);
  let type = 'all', query = '', request = 0, current = [];

  [['all', 'All'], ['pdf', 'PDF'], ['md', 'Markdown'], ['primary', 'Primary'], ['official', 'Official'], ['secondary', 'Secondary']].forEach(([k, l]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.k = k;
    b.onclick = () => { type = k; paint(); }; $('#lsd-f').appendChild(b);
  });

  function paint() {
    [...$('#lsd-f').children].forEach(b => {
      const on = b.dataset.k === type;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = DOCS.filter(d => {
      if ((type === 'pdf' || type === 'md') && !d[type]) return false;
      if (LABEL[type] && d.s !== type) return false;
      const text = (d.t + ' ' + d.d + ' ' + d.g).toLowerCase().replace(/’/g, "'");
      return words.every(w => text.includes(w.replace(/’/g, "'")));
    });
    let last = '', html = '';
    const here = rows.filter(d => current.includes(DOCS.indexOf(d)));
    [...here, ...rows.filter(d => !here.includes(d))].forEach(d => {
      const now = here.includes(d), group = now ? 'Related to this part of the story' : d.g;
      if (group !== last) { html += `<h4>${esc(group)}</h4>`; last = group; }
      const i = DOCS.indexOf(d);
      const actions = ['pdf', 'md'].filter(k => d[k]).map(k => {
        const name = k.toUpperCase();
        return `<button type="button" data-v="${k}" data-i="${i}">Preview ${name}</button><a href="${esc(url(k, d[k]))}" target="_blank" rel="noopener">Open ${name} ↗</a>`;
      }).join('');
      html += `<div class="lsd-doc${now ? ' now' : ''}"><span class="lsd-badge ${d.s}">${LABEL[d.s]}</span><b>${esc(d.t)}</b><p>${esc(d.d)}</p><div class="lsd-act">${actions}</div></div>`;
    });
    $('#lsd-list').innerHTML = html || '<div class="lsd-empty">No documents match. Try a shorter search or choose All.</div>';
  }

  async function view(kind, d) {
    const id = ++request, doc = $('#lsd-doc'), fr = $('#lsd-if');
    side.classList.add('viewing', 'wide'); $('#lsd-bk').hidden = false;
    $('.lsd-hd h3').textContent = d.t; $('.lsd-hd small').textContent = kind === 'pdf' ? 'PDF preview' : 'Reading view';
    const say = t => { doc.innerHTML = `<div class="lsd-msg">${esc(t)}</div>`; };
    doc.hidden = false; fr.hidden = true; say('Loading…');
    $('#lsd-bk').focus();
    await ready;
    const u = url(kind, d[kind]);
    try {
      if (kind === 'pdf') {
        if (isWeb && !(await exists(u))) throw 0;
        if (id !== request) return;
        doc.hidden = true; fr.hidden = false; fr.src = u;
      } else {
        const r = await fetch(u);
        if (!r.ok) throw 0;
        const text = await r.text();
        if (id === request) { doc.innerHTML = markdown(text, new URL(u, document.baseURI)); doc.scrollTop = 0; }
      }
    } catch {
      if (id === request) say(`Could not load this file. Check that it exists at:\n\n${u}`);
    }
  }

  function back() {
    request++; // ignore anything still loading
    side.classList.remove('viewing', 'wide'); $('#lsd-bk').hidden = true; $('#lsd-if').src = 'about:blank';
    $('.lsd-hd h3').textContent = 'Source documents'; $('.lsd-hd small').textContent = summary;
  }

  function setOpen(on) {
    if (on) { syncTheme(); tip.hidden = true; intro(); }
    else if (!seen) dismissIntro(); // closing the panel counts as having read the intro
    document.body.classList.toggle('lsd-open', on); tab.setAttribute('aria-expanded', String(on));
    if (on) requestAnimationFrame(() => $('#lsd-q').focus({ preventScroll: true }));
    else { back(); tab.focus({ preventScroll: true }); }
  }

  $('#lsd-doc').onclick = e => {
    const c = e.target.closest('[data-h]'), a = e.target.closest('a[data-a]');
    if (!c && !a) return;
    e.preventDefault();
    const slug = t => t.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/ /g, '-');
    const h = c ? $('#' + c.dataset.h) : [...side.querySelectorAll('article :is(h1,h2,h3,h4,h5,h6)')].find(x => slug(x.textContent) === a.dataset.a);
    if (!h) return;
    if (c) c.closest('details').open = false;
    h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true });
  };
  // keep space and arrow keys inside the panel, so reading does not move the story
  side.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });

  /* ---- resize ---- */
  const grip = $('#lsd-grip'), WIDTH_KEY = 'lsd.width';
  function setWidth(w, save) {
    if (w) {
      w = Math.round(Math.max(320, Math.min(w, innerWidth * .98)));
      side.style.setProperty('--lsd-w', w + 'px');
    } else side.style.removeProperty('--lsd-w');
    if (save) try { w ? localStorage.setItem(WIDTH_KEY, w) : localStorage.removeItem(WIDTH_KEY); } catch { }
  }
  try { setWidth(+localStorage.getItem(WIDTH_KEY)); } catch { }
  grip.onpointerdown = e => {
    if (e.button) return;
    e.preventDefault(); grip.setPointerCapture(e.pointerId); side.classList.add('sizing');
  };
  grip.onpointermove = e => { if (side.classList.contains('sizing')) setWidth(innerWidth - e.clientX); };
  grip.onlostpointercapture = () => { side.classList.remove('sizing'); setWidth(parseInt(side.style.getPropertyValue('--lsd-w'), 10), true); };
  grip.ondblclick = () => setWidth(0, true);
  grip.onkeydown = e => {
    const step = { ArrowLeft: 40, ArrowRight: -40 }[e.key];
    if (step) { e.preventDefault(); setWidth(side.offsetWidth + step, true); }
  };

  /* ---- theme ---- */
  // Colours come from the page's CSS variables. Fonts and corners are copied from the page as the theme renders it.
  function syncTheme() {
    const read = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : ''; };
    const set = (k, v) => v ? side.style.setProperty(k, v) : side.style.removeProperty(k);
    set('--lsd-bf', read('#tx p', 'fontFamily') || read('body', 'fontFamily'));
    set('--lsd-hf', read('#tx h2', 'fontFamily'));
    set('--lsd-r', read('#tx .pw', 'borderTopLeftRadius'));
  }
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-style'] });

  /* ---- first visit, and cues while the story plays ---- */
  // Which documents each part of the story relates to. Keys are the part titles; values are PDF file names' beginnings.
  // To change the list, set window.LAW_DOC_CUES before this script.
  const ACT = 'Regulation of Legal Services (Scotland) Act 2025.pdf', NOTES = 'Explanatory Notes', SOCIETY = 'Regulation of Legal Services (Scotland) Act _',
    FIRST = 'The Regulation of Legal Services', SSI = 'Scotland_ Regulation', APPROACH = 'Law Society sets out', TIMELINE = 'Timeline approved', PRESIDENT = 'lord-president';
  const CUES = window.LAW_DOC_CUES || {
    'Why': [ACT, SOCIETY], 'The Act': [ACT, NOTES], 'Dates': [FIRST, SSI, SOCIETY], 'Priorities': [APPROACH],
    'ALB': [NOTES, SOCIETY, TIMELINE], 'Complaints': [NOTES, SOCIETY], 'Requirements': [ACT], 'ABS / LLSP': [NOTES, APPROACH],
    'Waves': [SSI], '1 Jul 2027': [SSI, SOCIETY], 'The loop': [PRESIDENT]
  };
  const INTRO_KEY = 'lsd.intro';
  let seen = false, beat = -1, timer;
  try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch { }
  const tip = document.createElement('button');
  tip.id = 'lsd-tip'; tip.type = 'button'; tip.hidden = true;
  tip.textContent = 'The sources behind this story are here. Tap Documents to see them.';
  document.body.appendChild(tip);

  function paintTab() {
    tab.textContent = 'Documents';
    if (current.length) { const n = document.createElement('i'); n.textContent = current.length; tab.appendChild(n); }
    tab.classList.toggle('new', !seen);
    tab.classList.toggle('cue', current.length > 0);
    tab.setAttribute('aria-label', current.length ? `Documents, ${current.length} related to this part` : 'Documents');
  }
  function showTip() { if (!seen && !document.body.classList.contains('lsd-open')) tip.hidden = false; }
  function dismissIntro() {
    seen = true; tip.hidden = true; clearTimeout(timer);
    try { localStorage.setItem(INTRO_KEY, '1'); } catch { }
    side.querySelector('#lsd-intro')?.remove(); paintTab();
  }
  function intro() {
    if (seen || side.querySelector('#lsd-intro')) return;
    const box = document.createElement('div');
    box.id = 'lsd-intro';
    box.innerHTML = `<p><b>What’s in here</b></p><p>The sources behind this story: the Act and its notes, commencement dates, Law Society publications and the Lord President’s report.</p><p>You can search and filter them, preview a file here or open it in a new tab. Each is labelled Primary, Official or Secondary.</p><p>When the Documents handle lights up, some of them relate to the part you’re on.</p><button type="button">Got it</button>`;
    box.querySelector('button').onclick = () => { dismissIntro(); $('#lsd-q').focus(); };
    $('#lsd-list').before(box);
  }
  function onBeat() {
    const i = parseInt(document.querySelector('#ct')?.textContent, 10) - 1;
    if (!(i >= 0) || i === beat) return;
    beat = i;
    const title = window.M?.[i]?.[0];
    current = (CUES[title] || []).map(p => DOCS.findIndex(d => d.pdf?.startsWith(p))).filter(n => n >= 0);
    paintTab(); paint();
    tab.classList.remove('flash');
    if (current.length) { void tab.offsetWidth; tab.classList.add('flash'); }
    if (i > 0) showTip();
  }
  const counter = document.querySelector('#ct');
  if (counter) new MutationObserver(onBeat).observe(counter, { childList: true, characterData: true, subtree: true });
  paintTab(); onBeat();
  if (!seen) timer = setTimeout(showTip, 12000); // for someone who stays on the first part
  tip.onclick = () => setOpen(true);

  tab.onclick = () => setOpen(true);
  bg.onclick = $('#lsd-x').onclick = () => setOpen(false);
  $('#lsd-bk').onclick = () => { back(); $('#lsd-q').focus(); };
  $('#lsd-q').oninput = e => { query = e.target.value; paint(); };
  $('#lsd-list').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) view(b.dataset.v, DOCS[+b.dataset.i]); };
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !document.body.classList.contains('lsd-open')) return;
    side.classList.contains('viewing') ? back() : setOpen(false);
  });

  paint();
  const ready = findBase().then(paint); // refresh links once the folder is known
})();