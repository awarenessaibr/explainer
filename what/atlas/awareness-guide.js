(() => {
  const assetBase = BASE + 'assets/';
  const guide = document.createElement('div');
  guide.id = 'gd';
  guide.innerHTML = '<div id="av" role="button" tabindex="0" aria-label="Beards, your guide. Activate to ask a question."></div><div id="bub" role="status" aria-live="polite"></div><section id="guide-ask" aria-label="Ask Beards"><div id="guide-questions"></div><form id="guide-form"><input id="guide-input" aria-label="Ask Beards a question" placeholder="Ask about this walkthrough…"><button>Ask</button></form></section>';
  document.querySelector('#pf').append(guide);

  const layers = [
    ['face-base.png',0,0,100,100,1,'base'],['shirt.png',1.44,55.13,97.7,37.55,6,'base'],
    ['beard.png',16.67,35.16,65.8,60.99,8,'base'],['hand-left.png',.29,76.56,18.39,10.99,10,'base'],
    ['hand-right.png',81.03,77.11,18.97,11.17,12,'base'],['hair-back.png',7.76,.37,87.36,95.6,16,'base'],
    ['ear-left.png',9.2,27.47,14.37,18.32,17,'base'],['ear-right.png',77.59,27.47,17.24,20.15,17,'base'],
    ['mouth-rest.png',36.78,47.25,24.71,8.42,19,'mouth-rest'],
    ['mouth-a.png',36.78,47.25,24.71,8.42,19.01,'mouth-a'],
    ['mouth-e.png',36.78,47.25,24.71,8.42,19.02,'mouth-e'],
    ['mouth-i.png',36.78,47.25,24.71,8.42,19.03,'mouth-i'],
    ['mouth-o.png',36.78,47.25,24.71,8.42,19.04,'mouth-o'],
    ['mouth-mbp.png',36.78,47.25,24.71,8.42,19.05,'mouth-mbp'],
    ['mouth-fv.png',36.78,47.25,24.71,8.42,19.06,'mouth-fv'],
    ['mouth-l.png',36.78,47.25,24.71,8.42,19.07,'mouth-l'],
    ['mouth-wq.png',36.78,47.25,24.71,8.42,19.08,'mouth-wq'],
    ['mouth-smile.png',36.78,47.25,24.71,8.42,19.09,'mouth-smile'],
    ['mouth-frown.png',36.78,47.25,24.71,8.42,19.1,'mouth-frown'],
    ['mouth-open.png',36.78,47.25,24.71,8.42,19.11,'mouth-open'],
    ['mustache-upper.png',29.02,44.32,38.79,12.27,20,'base'],
    ['eye-white-left.png',26.44,26.56,22.99,15.2,21,'base'],
    ['pupil-left.png',30.46,32.97,4.31,2.75,22,'base'],
    ['eye-white-right.png',48.28,26.74,22.7,15.38,23,'base'],
    ['pupil-right.png',51.44,33.15,4.31,2.75,24,'base'],
    ['eye-highlight-left.png',30.46,32.97,4.31,2.75,25,'base'],
    ['eye-highlight-right.png',51.44,33.15,4.31,2.75,26,'base'],
    ['eyelid-half-left.png',26.44,26.56,22.99,15.2,28,'lid'],
    ['eyelid-closed-left.png',26.44,26.56,22.99,15.2,28,'lid'],
    ['eyelid-half-right.png',48.28,26.74,22.7,15.38,28,'lid'],
    ['eyelid-closed-right.png',48.28,26.74,22.7,15.38,28,'lid'],
    ['brow-left-neutral.png',25.57,22.53,21.26,5.86,30,'brow-neutral'],
    ['brow-right-neutral.png',50.86,22.89,21.26,5.86,30,'brow-neutral'],
    ['brow-left-raised.png',25.57,22.53,21.26,5.86,31,'brow-raised'],
    ['brow-right-raised.png',50.86,22.89,21.26,5.86,31,'brow-raised'],
    ['brow-left-furrowed.png',25.57,22.53,21.26,5.86,32,'brow-furrowed'],
    ['brow-right-furrowed.png',50.86,22.89,21.26,5.86,32,'brow-furrowed'],
    ['brow-left-sad.png',25.57,22.53,21.26,5.86,33,'brow-sad'],
    ['brow-right-sad.png',50.86,22.89,21.26,5.86,33,'brow-sad'],
    ['hair-front.png',8.62,.18,86.21,62.45,31,'base']
  ];
  const images = [];
  for (const [file,x,y,w,h,z,state] of layers) {
    const img = new Image();
    img.className = 'rl';
    img.alt = '';
    img.draggable = false;
    Object.assign(img.style,{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`,zIndex:String(Math.round(z*100)),opacity:state==='base'?'1':'0'});
    img.src = assetBase + file;
    img.addEventListener('error',() => console.error(`Unable to load Beards asset: ${img.src}`),{once:true});
    document.querySelector('#av').append(img);
    images.push({img,state,file});
  }

  const voiceButton = document.querySelector('#voice');
  const settingsButton = document.querySelector('#cfg-btn');
  const settingsBackdrop = document.querySelector('#cfg-bg');
  const settingsClose = document.querySelector('#cfg-x');
  const settingsPanel = document.querySelector('#cfg-side');
  const balloon = document.querySelector('#bub');
  const askPanel = document.querySelector('#guide-ask');
  const questionList = document.querySelector('#guide-questions');
  const input = document.querySelector('#guide-input');
  const spots = [[.02,.06],[.84,.06],[.03,.55],[.84,.50],[.03,.08],[.84,.52],[.03,.53],[.84,.05],[.03,.08],[.84,.5],[.03,.52],[.84,.07]];
  const narration = [
    'Hi, I’m Beards. This is a working note, not a pitch: I’ll show how the data-readiness problem connects to these projects.',
    'Modus raised ten million dollars to work on business context for AI agents. Funding validates interest in the problem, not any one solution.',
    'One owner knows the data needs work but lacks headcount. Another assumes the system can simply be queried. Both run into the same messy data.',
    'The ideas developed in sequence: a data bridge, Atlas to interpret screen recordings, and Awareness Discovery to find where AI fits.',
    'DataBridge reads from a source system, normalises the information, and exposes it to agents through controlled interfaces.',
    'Hospitality reverses the shape: one venue works with many suppliers, each with a different format.',
    'Atlas turns screen recordings into a structured timeline. Its current event vocabulary still describes coding, not business processes.',
    'Awareness Discovery observes work, reconstructs workflows, checks findings with staff, and assesses opportunities.',
    'These are different layers: discovery helps decide, the bridge connects data, and a context layer can preserve trusted rules.',
    'The honest limits matter: none of these projects proves the full approach, and privacy, off-screen work, and competitors need scrutiny.',
    'The method is to start with a real problem, label evidence, test small, let systems flag and people decide, and accept “no change”.',
    'Start with one business and one process. Observe transparently, share a short evidence-labelled report, and decide what to test next.'
  ];
  const qa = [
    {id:'databridge',q:'What does DataBridge do?',k:['databridge','bridge'],a:'It reads source data, normalises it into a consistent model, and exposes it through controlled API or MCP access. The intended pattern is read-only, scoped, and auditable.'},
    {id:'atlas',q:'What is Atlas?',k:['atlas','recording','screen'],a:'Atlas analyses screen recordings, combines visual changes with OCR and vision captions, then produces a searchable structured timeline. It is not yet tuned for business workflows.'},
    {id:'discovery',q:'What is Awareness Discovery?',k:['discovery','workflow','awareness'],a:'It is a method for observing and reconstructing work, validating it with staff, and assessing where automation may help—including when no change is warranted.'},
    {id:'modus',q:'How does Modus fit?',k:['modus','context','warehouse'],a:'Modus is described here as a context layer for agents. The comparison is about adjacent layers, not a claim that the projects are equivalent.'},
    {id:'proven',q:'What is proven?',k:['prove','proven','evidence','funding'],a:'Very little of the proposed approach is proven in production. The funding round is evidence of investor interest in the problem, not validation of these projects.'},
    {id:'risks',q:'What are the main risks?',k:['risk','privacy','competitor','weak'],a:'Privacy and consent, work that happens off-screen, small budgets, and an unmapped competitor landscape all need testing before making stronger claims.'},
    {id:'next',q:'What should happen next?',k:['next','test','first'],a:'Choose one real business and one process, observe it transparently, create a short report that separates measured facts from estimates, and ask whether it revealed anything useful.'}
  ];
  window.M = M;
  window.QA = qa;
  window.NARRATION_EDITOR_STORY_TEXTS = narration;
  window.NARRATION_EDITOR_CURRENT_INDEX = () => cur;
  window.NARRATION_EDITOR_REFRESH = () => show(cur);
  window.NARRATION_EDITOR_REFRESH_TIMING = () => { if (play) schedule(); };
  window.NARRATION_EDITOR_REPLAY = key => { if (currentKey === key) speak(currentText,key); };
  const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const beatKey = index => `beats/${String(index+1).padStart(2,'0')}-${slug(M[index][0])}`;
  const audioBase = typeof AUDIO_BASE === 'string' ? AUDIO_BASE : BASE + 'audio/';
  const clipCache = new Map();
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
        audio.src = audioBase + key + '.' + ['mp3','wav'][extensionIndex++];
        audio.load();
      };
      timeout = setTimeout(() => resolve(null),5000);
      tryNext();
    });
    clipCache.set(key,promise);
    return promise;
  }
  const narrationPrefsKey = 'awareness.narrations.v1:' + ((window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.page) || location.pathname);
  const saveStatus = document.querySelector('#cfg-save-status');
  const trackPrefs = {durations:{story:Object.create(null),qa:Object.create(null)}};
  try {
    const saved = JSON.parse(localStorage.getItem(narrationPrefsKey) || 'null');
    if (saved && Array.isArray(saved.story)) saved.story.forEach((text,index) => { if (typeof text === 'string' && text.length <= 5000 && index < narration.length) narration[index] = text; });
    if (saved && Array.isArray(saved.qa)) saved.qa.forEach((text,index) => { if (typeof text === 'string' && text.length <= 5000 && index < qa.length) qa[index].a = text; });
    if (saved && saved.durations) for (const kind of ['story','qa']) if (saved.durations[kind] && typeof saved.durations[kind] === 'object') for (const [key,value] of Object.entries(saved.durations[kind])) if (Number.isFinite(+value) && +value >= 1 && +value <= 1800) trackPrefs.durations[kind][key] = +value;
  } catch (error) {
    console.error('Could not load Awareness narration edits:', error);
    if (saveStatus) saveStatus.textContent = 'Could not load saved edits; check the browser console.';
  }
  function saveNarrationEdits() {
    try {
      localStorage.setItem(narrationPrefsKey,JSON.stringify({story:narration,qa:qa.map(item => item.a),durations:trackPrefs.durations}));
      if (saveStatus) saveStatus.textContent = 'Edits are saved locally.';
    } catch (error) {
      console.error('Could not save Awareness narration edits:', error);
      if (saveStatus) saveStatus.textContent = 'Could not save edits locally; check the browser console.';
    }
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
    const summary = document.querySelector(`#${id} summary`);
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
      const markdown = manuscriptMarkdown(document.title,getItems());
      downloadMarkdown(fileName,markdown);
    });
    summary.append(text,download);
  }
  function trackDuration(kind,key) {
    return trackPrefs.durations[kind][key] || 0;
  }
  function addNarrationEditor(list,kind,key,label,text,onChange) {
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
      if (seconds) trackPrefs.durations[kind][key] = seconds;
      else delete trackPrefs.durations[kind][key];
      saveNarrationEdits();
      durationStatus.textContent = seconds ? `Custom timing: ${seconds} seconds` : 'Uses automatic timing';
      if (kind === 'story' && key === beatKey(cur) && window.AWARENESS_REFRESH_TIMING) window.AWARENESS_REFRESH_TIMING();
    });
    durationLabel.append(duration);
    body.append(durationLabel,durationStatus);
    const fieldLabel = document.createElement('label');
    fieldLabel.textContent = 'Narration text';
    const textarea = document.createElement('textarea');
    textarea.className = 'cfg-track-text';
    textarea.rows = 4;
    textarea.maxLength = 5000;
    textarea.value = text;
    textarea.setAttribute('aria-label',`Narration text: ${label}`);
    textarea.addEventListener('change',() => {
      onChange(textarea.value);
      saveNarrationEdits();
    });
    fieldLabel.append(textarea);
    body.append(fieldLabel);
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
        const serverGroup = kind === 'story' ? 'beats' : 'qa';
        const trackName = key.slice(key.indexOf('/')+1);
        const response = await fetch(`/api/audio/${encodeURIComponent(pageId)}/${serverGroup}/${encodeURIComponent(trackName+'.'+extension)}`,{
          method:'POST',
          headers:{'Content-Type':selected.type || (extension==='mp3'?'audio/mpeg':'audio/wav')},
          body:selected
        });
        let result;
        try { result = await response.json(); } catch { throw new Error('The server returned an invalid upload response.'); }
        if (!response.ok) throw new Error(result.error || `Upload failed (${response.status}).`);
        clipCache.delete(key);
        stopAudio();
        fileStatus.textContent = `Saved ${selected.name} (${(selected.size/1024).toFixed(0)} KB).`;
        if (currentKey === key && enabled) speak(currentText,key);
        else loadClip(key).then(audio => {
          if (audio) fileStatus.textContent = `Current file: ${audio.src.toLowerCase().endsWith('.wav')?'WAV':'MP3'} · ${audio.duration.toFixed(1)} seconds`;
        });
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
  }
  if (window.NARRATION_EDITOR_DEFER !== true && document.querySelector('#cfg-story-list')) {
    narration.forEach((text,index) => addNarrationEditor(
      document.querySelector('#cfg-story-list'),
      'story',
      beatKey(index),
      `${String(index+1).padStart(2,'0')} · ${M[index][0]}`,
      text,
      updated => { narration[index] = updated; if (index === cur) { currentQaIndex = -1; speak(updated,beatKey(index)); } }
    ));
    qa.forEach((item,index) => addNarrationEditor(
      document.querySelector('#cfg-qa-list'),
      'qa',
      'qa/'+item.id,
      item.q,
      item.a,
      updated => { item.a = updated; if (currentQaIndex === index) speak(updated,'qa/'+item.id); }
    ));
    setSectionSummary(
      'cfg-story-tracks',
      `Story narrations (${narration.length})`,
      'awareness-ai-story-narrations.md',
      () => narration.map((text,index) => ({heading:`${String(index+1).padStart(2,'0')} · ${M[index][0]}`,text}))
    );
    window.AWARENESS_TRACK_DURATION_MS = index => trackDuration('story',beatKey(index))*1000 || 13000;
    const resetTimingPreferences = () => {
      trackPrefs.durations.story = Object.create(null);
      trackPrefs.durations.qa = Object.create(null);
      document.querySelectorAll('.cfg-track-seconds').forEach(input => input.value = '');
      document.querySelectorAll('.cfg-track-duration-status').forEach(status => {
        status.classList.remove('err');
        status.textContent = 'Uses automatic timing';
      });
      saveNarrationEdits();
      if (window.AWARENESS_REFRESH_TIMING) window.AWARENESS_REFRESH_TIMING();
    };
    window.NARRATION_EDITOR_RESET = resetTimingPreferences;
    const resetButton = document.querySelector('#cfg-rst');
    if (resetButton) resetButton.addEventListener('click',resetTimingPreferences);
    setSectionSummary(
      'cfg-qa-tracks',
      `Q&A narrations (${qa.length})`,
      'awareness-ai-qa-narrations.md',
      () => qa.map(item => ({heading:item.q,text:item.a}))
    );
  }

  let enabled = false, speaking = null, speakTimer = 0, mouthIndex = 0, currentText = '', currentKey = '', currentQaIndex = -1, drag = null, pinned = false, position = [8,8], activeAudio = null, speakRequest = 0;
  try { enabled = localStorage.getItem('awareness.voice') === '1'; } catch {}
  function setMouth(name) {
    const vis = new Set([`mouth-${name}`,'mouth-smile']);
    if (!name) vis.add('mouth-rest');
    for (const {img,state} of images) if (state.startsWith('mouth-')) img.style.opacity = vis.has(state)?'1':'0';
  }
  function setExpression(index) {
    const mood = ['raised','raised','furrowed','neutral','neutral','neutral','sad','furrowed','raised','sad','neutral','raised'][index] || 'neutral';
    for (const {img,state} of images) if (state.startsWith('brow-')) img.style.opacity = state === `brow-${mood}` ? '1':'0';
  }
  function blink() {
    for (const {img,state,file} of images) if (state === 'lid') img.style.opacity = file.startsWith('eyelid-closed-')?'1':'0';
    setTimeout(() => {
      for (const {img,state} of images) if (state === 'lid') img.style.opacity = '0';
      setTimeout(blink,2600+Math.random()*3400);
    },130);
  }
  function stopAudio() {
    if (!activeAudio) return;
    try { activeAudio.pause(); activeAudio.currentTime = 0; } catch {}
    activeAudio = null;
  }
  function finishSpeech(request) {
    if (request !== speakRequest) return;
    clearInterval(speakTimer);
    guide.classList.remove('talk');
    setMouth('');
    speaking = null;
  }
  function startMouth(request,durationMs=0) {
    if (request !== speakRequest) return;
    guide.classList.add('talk');
    clearInterval(speakTimer);
    const interval = durationMs ? Math.max(60,durationMs/8) : 110;
    speakTimer = setInterval(() => {
      const visemes = ['a','e','i','o','mbp','fv','l','wq'];
      setMouth(visemes[mouthIndex++ % visemes.length]);
    },interval);
  }
  function browserSpeak(text,request,durationMs=0) {
    if (request !== speakRequest || !('speechSynthesis' in window)) { finishSpeech(request); return; }
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onstart = () => startMouth(request,durationMs);
    utterance.onend = () => finishSpeech(request);
    utterance.onerror = () => finishSpeech(request);
    speaking = utterance;
    speechSynthesis.speak(utterance);
  }
  function speak(text,key='') {
    currentText = text;
    currentKey = key;
    balloon.textContent = text;
    balloon.classList.add('on');
    const request = ++speakRequest;
    const durationMs = key ? trackDuration(key.startsWith('beats/')?'story':'qa',key)*1000 : 0;
    stopAudio();
    clearInterval(speakTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (!enabled || !text) { finishSpeech(request); return; }
    if (!key) { browserSpeak(text,request,durationMs); return; }
    loadClip(key).then(audio => {
      if (request !== speakRequest) return;
      if (!audio) { browserSpeak(text,request,durationMs); return; }
      activeAudio = audio;
      audio.currentTime = 0;
      audio.onended = () => { if (activeAudio === audio) activeAudio = null; finishSpeech(request); };
      audio.onerror = () => { if (activeAudio === audio) activeAudio = null; browserSpeak(text,request,durationMs); };
      audio.play().then(() => startMouth(request,durationMs)).catch(() => {
        if (activeAudio === audio) activeAudio = null;
        browserSpeak(text,request,durationMs);
      });
    });
  }
  function place(index) {
    if (pinned) return;
    const pf = document.querySelector('#pf');
    const [x,y] = spots[index % spots.length];
    position = [Math.max(4,Math.min(pf.clientWidth-guide.offsetWidth-4,x*pf.clientWidth)),Math.max(4,Math.min(pf.clientHeight-guide.offsetHeight-4,y*pf.clientHeight))];
    guide.style.transform = `translate(${position[0]}px,${position[1]}px)`;
  }
  function guideBeat(index) {
    place(index);
    setExpression(index);
    currentQaIndex = -1;
    askPanel.classList.remove('on');
    speak(typeof narration[index] === 'string' ? narration[index] : M[index][3],beatKey(index));
  }
  function setSettingsOpen(open) {
    if (!settingsButton || !settingsPanel || !settingsClose) return;
    document.body.classList.toggle('cfg-open',open);
    settingsButton.setAttribute('aria-expanded',String(open));
    settingsPanel.setAttribute('aria-hidden',String(!open));
    settingsPanel.inert = !open;
    if (open) settingsClose.focus();
    else settingsButton.focus();
  }
  if (settingsButton) settingsButton.addEventListener('click',() => setSettingsOpen(!document.body.classList.contains('cfg-open')));
  if (settingsBackdrop) settingsBackdrop.addEventListener('click',() => setSettingsOpen(false));
  if (settingsClose) settingsClose.addEventListener('click',() => setSettingsOpen(false));
  const originalShow = show;
  show = function(index) {
    originalShow(index);
    guideBeat(cur);
  };
  function setVoice(on) {
    enabled = on;
    try { localStorage.setItem('awareness.voice',on?'1':'0'); } catch {}
    voiceButton.textContent = on?'🔊 Voice on':'🔇 Voice off';
    voiceButton.setAttribute('aria-pressed',String(on));
    if (!on) {
      ++speakRequest;
      stopAudio();
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      finishSpeech(speakRequest);
    }
    if (on) speak(currentText || narration[cur],currentKey);
  }
  voiceButton.addEventListener('click',() => setVoice(!enabled));
  voiceButton.textContent = enabled?'🔊 Voice on':'🔇 Voice off';
  voiceButton.setAttribute('aria-pressed',String(enabled));
  function answer(question) {
    const text = question.toLowerCase();
    const found = qa.find(item => item.k.some(keyword => text.includes(keyword)));
    currentQaIndex = found ? qa.indexOf(found) : -1;
    speak(found ? found.a : 'I don’t have a prepared answer for that. Try asking about DataBridge, Atlas, Awareness Discovery, Modus, evidence, risks, or what to test next.',found?'qa/'+found.id:'');
    askPanel.classList.add('on');
  }
  for (const item of qa) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.q;
    button.addEventListener('click',() => answer(item.q));
    questionList.append(button);
  }
  document.querySelector('#guide-form').addEventListener('submit',event => {
    event.preventDefault();
    if (input.value.trim()) answer(input.value.trim());
    input.value = '';
  });
  guide.addEventListener('click',event => {
    if (event.target.closest('#bub,#guide-ask')) return;
    askPanel.classList.toggle('on');
    input.focus();
  });
  document.querySelector('#av').addEventListener('keydown',event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); askPanel.classList.toggle('on'); input.focus(); }
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      if (document.body.classList.contains('cfg-open')) setSettingsOpen(false);
      else askPanel.classList.remove('on');
    }
    if ((event.key === 'm' || event.key === 'M') && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) setVoice(!enabled);
  });
  guide.addEventListener('contextmenu',event => { event.preventDefault(); askPanel.classList.toggle('on'); input.focus(); });
  guide.addEventListener('pointerdown',event => {
    if (event.target.closest('#bub,#guide-ask')) return;
    drag = {x:event.clientX,y:event.clientY,origin:position.slice()};
    guide.setPointerCapture(event.pointerId);
  });
  guide.addEventListener('pointermove',event => {
    if (!drag) return;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    if (Math.hypot(dx,dy)>4) guide.classList.add('drag');
    position = [Math.max(4,Math.min(guide.parentElement.clientWidth-guide.offsetWidth-4,drag.origin[0]+dx)),Math.max(4,Math.min(guide.parentElement.clientHeight-guide.offsetHeight-4,drag.origin[1]+dy))];
    guide.style.transform = `translate(${position[0]}px,${position[1]}px)`;
  });
  const release = () => { if (drag && guide.classList.contains('drag')) pinned = true; drag = null; guide.classList.remove('drag'); };
  guide.addEventListener('pointerup',release);
  guide.addEventListener('pointercancel',release);
  setTimeout(blink,1800);
  new ResizeObserver(() => place(cur)).observe(document.querySelector('#pf'));
  guideBeat(cur);
})();
