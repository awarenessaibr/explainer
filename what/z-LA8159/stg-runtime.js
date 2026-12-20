window.STG_RIG=[
["face-base.png",0,0,100,100,1,"face","face","base",1],
["shirt.png",1.44,55.13,97.7,37.55,6,"body","shirt","main",1],
["beard.png",16.67,35.16,65.8,60.99,8,"beard","beard","main",1],
["hand-left.png",0.29,76.56,18.39,10.99,10,"hands","hand-left","open",1],
["hand-right.png",81.03,77.11,18.97,11.17,12,"hands","hand-right","open",1],
["hair-front.png",8.62,0.18,86.21,62.45,14,"head","hair-front","front",1],
["hair-back.png",7.76,0.37,87.36,95.6,16,"head","hair-back","back",1],
["ear-left.png",9.2,27.47,14.37,18.32,17,"ears","ear-left","base",1],
["ear-right.png",77.59,27.47,17.24,20.15,17,"ears","ear-right","base",1],
["mouth-rest.png",36.78,47.25,24.71,8.42,19,"mouth","mouth","rest",1],
["mouth-a.png",36.78,47.25,24.71,8.42,19.01,"mouth","mouth","a",0],
["mouth-e.png",36.78,47.25,24.71,8.42,19.02,"mouth","mouth","e",0],
["mouth-i.png",36.78,47.25,24.71,8.42,19.03,"mouth","mouth","i",0],
["mouth-o.png",36.78,47.25,24.71,8.42,19.04,"mouth","mouth","o",0],
["mouth-u.png",36.78,47.25,24.71,8.42,19.05,"mouth","mouth","u",0],
["mouth-mbp.png",36.78,47.25,24.71,8.42,19.06,"mouth","mouth","mbp",0],
["mouth-fv.png",36.78,47.25,24.71,8.42,19.07,"mouth","mouth","fv",0],
["mouth-l.png",36.78,47.25,24.71,8.42,19.08,"mouth","mouth","l",0],
["mouth-wq.png",36.78,47.25,24.71,8.42,19.09,"mouth","mouth","wq",0],
["mouth-smile.png",36.78,47.25,24.71,8.42,19.1,"mouth","mouth","smile",0],
["mouth-frown.png",36.78,47.25,24.71,8.42,19.11,"mouth","mouth","frown",0],
["mouth-open.png",36.78,47.25,24.71,8.42,19.12,"mouth","mouth","open",0],
["mustache-upper.png",29.02,44.32,38.79,12.27,20,"mustache","mustache","upper",1],
["eye-white-left.png",26.44,26.56,22.99,15.2,21,"eyes","eye-left","open",1],
["pupil-left.png",30.46,32.97,4.31,2.75,22,"pupils","pupil-left","center",1],
["eye-white-right.png",48.28,26.74,22.7,15.38,23,"eyes","eye-right","open",1],
["pupil-right.png",51.44,33.15,4.31,2.75,24,"pupils","pupil-right","center",1],
["eye-highlight-left.png",30.46,32.97,4.31,2.75,25,"highlights","highlight-left","lit",1],
["eye-highlight-right.png",51.44,33.15,4.31,2.75,26,"highlights","highlight-right","lit",1],
["eyelid-half-left.png",26.44,26.56,22.99,15.2,28,"eyelids","eyelid-left","half",0],
["eyelid-closed-left.png",26.44,26.56,22.99,15.2,28,"eyelids","eyelid-left","closed",0],
["eyelid-half-right.png",48.28,26.74,22.7,15.38,28,"eyelids","eyelid-right","half",0],
["eyelid-closed-right.png",48.28,26.74,22.7,15.38,28,"eyelids","eyelid-right","closed",0],
["brow-left-neutral.png",25.57,22.53,21.26,5.86,30,"brows","brow-left","neutral",1],
["brow-right-neutral.png",50.86,22.89,21.26,5.86,30,"brows","brow-right","neutral",1],
["brow-left-raised.png",25.57,22.53,21.26,5.86,31,"brows","brow-left","raised",0],
["brow-right-raised.png",50.86,22.89,21.26,5.86,31,"brows","brow-right","raised",0],
["brow-left-furrowed.png",25.57,22.53,21.26,5.86,32,"brows","brow-left","furrowed",0],
["brow-right-furrowed.png",50.86,22.89,21.26,5.86,32,"brows","brow-right","furrowed",0],
["brow-left-sad.png",25.57,22.53,21.26,5.86,33,"brows","brow-left","sad",0],
["brow-right-sad.png",50.86,22.89,21.26,5.86,33,"brows","brow-right","sad",0]
];

window.STG_RUNTIME=(function(){
  let soundOn=true,audio=null,clips=new Map(),typing=null,current=null;
  function paint(){
    const b=document.querySelector('#sd');
    if(!b)return;
    b.textContent=soundOn?'🔊 Sound on':'🔇 Sound off';
    b.setAttribute('aria-pressed',String(soundOn));
  }
  function stop(){
    if(typing){clearInterval(typing);typing=null;}
    if(audio){
      try{audio.pause();audio.currentTime=0}catch(_){}
      audio=null;
    }
  }
  function load(key,base){
    const cacheKey=base+key;
    if(clips.has(cacheKey))return clips.get(cacheKey);
    const pending=new Promise(resolve=>{
      let i=0,timer;
      const finish=a=>{clearTimeout(timer);resolve(a)};
      timer=setTimeout(()=>finish(null),5000);
      const next=()=>{
        if(i>=2)return finish(null);
        const a=new Audio();
        a.preload='auto';
        a.addEventListener('loadedmetadata',()=>isFinite(a.duration)&&a.duration>0?finish(a):next(),{once:true});
        a.addEventListener('error',next,{once:true});
        a.src=base+'audio/'+key+'.'+['mp3','wav'][i++];
        a.load();
      };
      next();
    });
    clips.set(cacheKey,pending);
    return pending;
  }
  function say(text,key,base){
    stop();
    current={text,key,base,index:0};
    const gd=document.querySelector('#gd'),bub=document.querySelector('#bub');
    if(gd)gd.classList.add('talk');
    if(bub)bub.classList.add('on');
    const paint=()=>{
      const ty=document.querySelector('#ty'),gh=document.querySelector('#gh');
      if(ty)ty.textContent=current.text.slice(0,current.index);
      if(gh)gh.textContent=current.text.slice(current.index);
    };
    paint();
    typing=setInterval(()=>{
      if(!current)return;
      current.index=Math.min(current.text.length,current.index+1);
      paint();
      if(current.index>=current.text.length){clearInterval(typing);typing=null;}
    },42);
    if(!soundOn)return;
    load(key,base).then(a=>{
      if(!a||!soundOn)return;
      audio=a;
      a.currentTime=0;
      const p=a.play();
      if(p&&p.catch)p.catch(()=>{});
    });
  }
  function roam(index){
    const gd=document.querySelector('#gd'),pf=document.querySelector('#pf');
    if(!gd||!pf)return;
    const left=index%2===0;
    const l=left?10:pf.clientWidth-gd.offsetWidth-10;
    const t=pf.clientHeight-gd.offsetHeight-6;
    gd.classList.remove('side-l','side-r');
    gd.classList.add(left?'side-r':'side-l');
    gd.style.transform=`translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`;
  }
  function pause(){
    if(typing){clearInterval(typing);typing=null;}
    if(audio){try{audio.pause()}catch(_){}}
  }
  function resume(){
    if(!current)return;
    const paint=()=>{
      const ty=document.querySelector('#ty'),gh=document.querySelector('#gh');
      if(ty)ty.textContent=current.text.slice(0,current.index);
      if(gh)gh.textContent=current.text.slice(current.index);
    };
    typing=setInterval(()=>{
      if(!current)return;
      current.index=Math.min(current.text.length,current.index+1);
      paint();
      if(current.index>=current.text.length){clearInterval(typing);typing=null;}
    },42);
    if(audio&&!audio.ended){try{const p=audio.play();if(p&&p.catch)p.catch(()=>{})}catch(_){}}
  }
  function init(){
    try{soundOn=localStorage.getItem('atlas.sound')!=='0'}catch(_){}
    paint();
    const b=document.querySelector('#sd');
    if(b)b.onclick=()=>{
      soundOn=!soundOn;
      try{localStorage.setItem('atlas.sound',soundOn?'1':'0')}catch(_){}
      if(!soundOn)stop();
      paint();
    };
  }
  return {init,roam,say,pause,resume,stop};
})();
