/* Rizo Portfolio · spatial glass impacts. Audio starts on a trusted gesture. */
window.RizoGlassFeedback = function (root, refreshSnapshot) {
  'use strict';
  const sound = root.querySelector('[data-feedback="sound"]');
  const Audio = window.AudioContext || window.webkitAudioContext;
  const bank = window.RizoGlassSamples;
  const hasAudio = Boolean(Audio && bank?.clips);
  const canVibrate = typeof navigator.vibrate === 'function';
  const profiles = {
    tap:     {clip:'tap',   gain:.20, pulse:7},
    knock:   {clip:'knock', gain:.36, pulse:14},
    palm:    {clip:'palm',  gain:.61, pulse:[24,14,8]},
    pound:   {clip:'pound', gain:.53, pulse:27},
    slam:    {clip:'palm',  gain:.69, pulse:[31,15,10]},
    frenzy:  {clip:'palm',  gain:.43, pulse:17},
    shatter: {clip:'break', gain:.72, pulse:[42,19,21,24,9]}
  };
  let audioOn = hasAudio;
  try { audioOn = hasAudio && localStorage.getItem('rizo-glass-sound') !== 'off'; } catch {}
  let context = null, output = null, room = null;
  let lastGesture = -Infinity, lastMotor = -Infinity, lastSound = -Infinity;
  let lastCrowd = -Infinity, lastTap = -Infinity, motorUntil = 0;
  let pending = null, deferredSound = null, deferredPulse = null;
  let interacted = false;
  const voices = new Set();
  const buffers = new Map();
  const preceding = new Map();
  const now = () => performance.now();

  function renderSound() {
    const ru = document.documentElement.lang === 'ru';
    sound.hidden = !hasAudio;
    sound.setAttribute('aria-pressed',String(audioOn));
    sound.setAttribute('aria-label',ru ? 'Звуки стекла' : 'Glass sounds');
    sound.title = (ru ? (audioOn ? 'Выключить звук' : 'Включить звук') :
                        (audioOn ? 'Mute sounds' : 'Enable sounds'))+' (M)';
  }
  renderSound();
  document.addEventListener('rizo:language',renderSound);

  // All clips are short, mono and locally embedded. Convert each to a browser
  // buffer on first use to avoid file:// fetch restrictions and codec delays.
  function sample(key) {
    const clips = bank.clips[key];
    const last = preceding.get(key);
    let index = Math.floor(Math.random()*clips.length);
    if (index === last && clips.length>1) index = (index+1+Math.floor(Math.random()*(clips.length-1)))%clips.length;
    preceding.set(key,index);
    const id = key+index;
    if (buffers.has(id)) return buffers.get(id);
    const raw = atob(clips[index]);
    const buffer = context.createBuffer(1,raw.length/2,bank.rate);
    const channel = buffer.getChannelData(0);
    for (let i=0,j=0; i<channel.length; i++,j+=2) {
      const value = raw.charCodeAt(j) | raw.charCodeAt(j+1)<<8;
      channel[i] = (value<<16>>16)/32768;
    }
    buffers.set(id,buffer);
    return buffer;
  }
  function createGraph() {
    const ctx = new Audio({latencyHint:'interactive'});
    context = ctx;
    // Smooth only peaks of simultaneous hits. The central part is linear.
    const limit = ctx.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i=0; i<curve.length; i++) {
      const x = (i/1024-1)*3, a = Math.abs(x);
      curve[i] = Math.sign(x)*(a<=.62 ? a : .62+.29*Math.tanh((a-.62)/.29));
    }
    limit.curve = curve;
    limit.connect(ctx.destination);
    output = ctx.createGain();
    output.gain.value = 1/3;
    output.connect(limit);
    // Two quiet, filtered reflections keep the direct impact close and dry.
    room = ctx.createBiquadFilter();
    room.type = 'lowpass';
    room.frequency.value = 3250;
    room.Q.value = .45;
    for (const [seconds,amount,side] of [[.021,.077,-.58],[.038,.049,.56]]) {
      const delay = ctx.createDelay(.1), level = ctx.createGain();
      delay.delayTime.value = seconds;
      level.gain.value = amount;
      room.connect(delay);
      delay.connect(level);
      connectStereo(level,output,side);
    }
    ctx.onstatechange = () => { if (ctx===context && ctx.state==='running') flush(); };
  }
  function connectStereo(node,target,side) {
    if (!context.createStereoPanner) { node.connect(target); return null; }
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    node.connect(pan);
    pan.connect(target);
    return pan;
  }
  function unlock() {
    if (!audioOn || document.hidden) return;
    try {
      if (!context || context.state==='closed') createGraph();
      if (context.state!=='running') context.resume().then(flush,()=>{});
      else flush();
    } catch {
      // Audio may be disallowed by the host. Inputs and haptics still work.
      deferredSound = null;
    }
  }
  function play(event) {
    if (!audioOn || document.hidden) return;
    if (!context || context.state!=='running' || !output) {
      deferredSound = event;
      return;
    }
    try {
      const {kind,x,y,profile} = event;
      const final = kind==='shatter';
      const edge = Math.min(1,Math.hypot(x*.72,y*.44));
      const gain = profile.gain*(1-.105*edge)*(.92+Math.random()*.13);
      const src = context.createBufferSource(), envelope = context.createGain();
      src.buffer = sample(profile.clip);
      src.playbackRate.value = final ? 1 : (kind==='palm' ? .985 : 1)+Math.random()*.064-.032;
      envelope.gain.value = gain;
      src.connect(envelope);
      const pan = connectStereo(envelope,output,x*(final ? .28 : .68));
      envelope.connect(room);
      if (voices.size>=6) voices.values().next().value.stop();
      voices.add(src);
      src.onended = () => {
        voices.delete(src);
        src.disconnect(); envelope.disconnect(); pan?.disconnect();
      };
      src.start();
    } catch {
      // A closed or interrupted context must never interrupt the render loop.
      deferredSound = null;
    }
  }
  function vibrate(event) {
    if (!canVibrate || document.hidden) return;
    if (navigator.userActivation?.hasBeenActive===false) {
      deferredPulse = event;
      return;
    }
    const t = now(), pattern = event.profile.pulse;
    if (event.kind!=='shatter' && t-lastMotor<(event.kind==='frenzy'?160:78)) return;
    try {
      if (navigator.vibrate(pattern)) {
        lastMotor = t;
        motorUntil = t+(Array.isArray(pattern) ? pattern.reduce((a,b)=>a+b,0) : pattern);
      }
    } catch {}
  }
  function flush() {
    if (!interacted || document.hidden) return;
    const t = now();
    if (deferredSound && context?.state==='running') {
      const event = deferredSound;
      deferredSound = null;
      if (t-event.time<175) play(event);
    }
    if (deferredPulse && navigator.userActivation?.hasBeenActive!==false) {
      const event = deferredPulse;
      deferredPulse = null;
      if (t-event.time<175) vibrate(event);
    }
  }
  function cancelVibration() {
    deferredPulse = null;
    if (motorUntil>now()) {
      try { navigator.vibrate(0); } catch {}
    }
    motorUntil = 0;
    lastMotor = -Infinity;
  }
  function silence() {
    deferredSound = null;
    for (const src of voices) { try { src.stop(); } catch {} }
    voices.clear();
  }
  function stop() {
    pending = null;
    interacted = false;
    lastSound = lastCrowd = lastTap = -Infinity;
    silence();
    cancelVibration();
  }

  // The engine reports individual finger, fist, crowd and final impacts.
  function hit(kind,px,py) {
    const profile = profiles[kind], time = now();
    if (!profile || document.hidden || !interacted || time-lastGesture>26000) return;
    if (kind==='pound') pending = null;
    if (kind==='tap' && (time-lastTap<230 || root.hasAttribute('data-dragging'))) return;
    if (kind==='frenzy' && time-lastCrowd<88) return;
    if (kind==='tap') lastTap=time;
    if (kind==='frenzy') lastCrowd=time;
    const relative = (p,extent) => Number.isFinite(p) ? Math.max(-1,Math.min(1,2*p/extent-1)) : 0;
    const event = {kind,profile,time,x:relative(px,innerWidth),y:relative(py,innerHeight)};
    if (kind==='shatter' || time-lastSound>=33) {
      lastSound = time;
      play(event);
    }
    vibrate(event);
  }
  function contact(distance,x,y,pressure,stage) {
    if (!pending) return false;
    if (now()-pending.time>420 || root.hasAttribute('data-dragging') ||
        stage!=='calm' && stage!=='angry') {
      pending = null;
      return false;
    }
    if (pressure<.8 || distance>.14 && pressure<.984) return false;
    pending = null;
    hit('palm',x,y);
    return true;
  }
  function engage(event) {
    if (!event.isTrusted || document.hidden || !root.dataset.renderer) return;
    lastGesture = now();
    interacted = true;
    if (!event.target.closest?.('[data-feedback]')) unlock();
    if (deferredPulse) flush();
  }
  root.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button!==0 || event.ctrlKey) return;
    engage(event);
    pending = null;
    if (!event.isTrusted || !root.dataset.renderer || event.target.closest('a,button,summary,input,textarea,select')) return;
    pending = {id:event.pointerId,time:now(),x:event.clientX,y:event.clientY};
  },{passive:true});
  root.addEventListener('pointermove',event => {
    if (event.isTrusted && interacted && event.isPrimary) lastGesture = now();
    if (event.pointerId===pending?.id && Math.hypot(event.clientX-pending.x,event.clientY-pending.y)>6) pending=null;
  },{passive:true});
  root.addEventListener('pointercancel',() => {pending=null;},{passive:true});
  root.addEventListener('pointerup',engage,{passive:true});
  root.addEventListener('touchend',engage,{passive:true});
  root.addEventListener('click',engage,true);
  window.addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.isComposing ||
        event.target.closest?.('input,textarea,select,[contenteditable="true"]')) return;
    if (event.code==='KeyM' && hasAudio && root.dataset.renderer) {
      event.preventDefault();
      toggleSound();
    } else if (event.key==='Enter' || event.key===' ') engage(event);
  });
  function toggleSound() {
    audioOn = !audioOn;
    try { localStorage.setItem('rizo-glass-sound', audioOn ? 'on' : 'off'); } catch {}
    if (audioOn) {
      unlock();
      if (output) output.gain.value = 1/3;
    } else {
      if (output) output.gain.value = 0;
      silence();
    }
    renderSound();
    refreshSnapshot();
  }
  sound.addEventListener('click',toggleSound);
  function pause() {
    stop();
    if (context?.state==='running') context.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',() => {
    stop();
    if (context) {
      context.onstatechange = null;
      context.close().catch(()=>{});
      context = output = room = null;
      buffers.clear();
    }
  });
  return {get armed(){return Boolean(pending);},contact,hit,stop};
};
