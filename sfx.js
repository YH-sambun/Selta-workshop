// 효과음: 소리 파일 없이 브라우저가 직접 만든다 (박수)
const SFX = (() => {
  let AC = null;
  function ac(){ try{ if(!AC) AC = new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ return null; } return AC; }
  function noise(t0, dur, vol, hz, q){ const a = ac(); if(!a) return; const n = Math.floor(a.sampleRate*dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for(let i=0;i<n;i++) d[i] = (Math.random()*2-1);
    const src = a.createBufferSource(); src.buffer = b; const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = hz||1800; f.Q.value = q||1;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0+dur);
    src.connect(f).connect(g).connect(a.destination); src.start(t0); src.stop(t0+dur); }
  function applause(){ // TV 쇼 화면(show.html) 안에서 열렸으면 바깥 화면의 소리 장치로 낸다 (클릭 기록이 바깥에 있어서)
    try{ if(window.parent !== window && typeof window.parent.applause === "function"){ window.parent.applause(); return; } }catch(e){}
    const a = ac(); if(!a) return; const t = a.currentTime + .05; // 손뼉 소리를 여러 번 겹쳐서 약 3.5초
    for(let i=0;i<180;i++){ const d = Math.pow(Math.random(), .6)*3.4, v = 1.0*(1 - d/4.2)*(.5+Math.random());
      noise(t+d, .035, Math.max(.004, v), 1200+Math.random()*2600, .7); }
    noise(t, 3.6, .2, 1800, .4); }
  function tone(t0, f, dur, vol){ const a = ac(); if(!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0+.01); g.gain.exponentialRampToValueAtTime(.0001, t0+dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0+dur+.05); }
  function chime(){ // 정답 공개 "딩동댕" (맑은 실로폰 소리 3음)
    try{ if(window.parent !== window && typeof window.parent.chime === "function"){ window.parent.chime(); return; } }catch(e){}
    const a = ac(); if(!a) return; const t = a.currentTime + .03;
    [[1046.5,0],[1318.5,.16],[1568,.32]].forEach(([f,d]) => { tone(t+d, f, d===.32 ? 1.2 : .6, .32); tone(t+d, f*2, .3, .06); }); }
  const loc = {};
  function play(name, opts){ opts = opts||{}; // 골든벨 효과음 등: show.html 안이면 바깥 재생기로, 아니면 이 페이지에서
    try{ if(window.parent !== window && typeof window.parent.playSnd === "function"){ window.parent.playSnd(name, opts); return; } }catch(e){}
    stop(name); const au = new Audio("sfx/"+name+".mp3"); au.loop = !!opts.loop; au.volume = Math.min(1, opts.vol||1); loc[name] = au;
    setTimeout(() => { if(loc[name]===au) au.play().catch(()=>{}); }, (opts.delay||0)*1000); }
  function stop(name){ try{ if(window.parent !== window && typeof window.parent.stopSnd === "function"){ window.parent.stopSnd(name); return; } }catch(e){}
    const au = loc[name]; delete loc[name]; if(au){ au.pause(); } }
  // 화면을 처음 누르거나 키를 누르면 소리 장치를 깨워 둔다 (브라우저 자동재생 제한)
  ["pointerdown","keydown"].forEach(ev => addEventListener(ev, () => ac(), {once:true}));
  return {applause, chime, play, stop};
})();
