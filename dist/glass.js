/* Rizo · Local integration for Simone Andreotti's Glass Hand. See vendor/CREDITS.txt. */
(() => {
  'use strict';
  const root = document.querySelector('[data-glass-hand]');
  if (!root) return;
  const page = root.querySelector('.glass-hand__page');
  const trigger = page.querySelector('[data-glass-hand-trigger]');
  const reset = page.querySelector('[data-glass-clear]');
  const restore = document.querySelector('.glass-restore');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const desktop = matchMedia('(hover: hover) and (pointer: fine)');
  const html = document.documentElement;
  const feedback = window.RizoGlassFeedback?.(root, refreshSnapshot);
  const phaseNames = ['empty','broken','trapped','frenzy','angry'];
  const navigationKeys = new Set(['PageUp','PageDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End',' ']);
  let canvas = root.querySelector('canvas');
  let releaseScene = null, active = false, current = 'calm', refreshTimer = 0;
  let heldScroll = null, gesture = null, coastId = 0, swallowClick = false;
  let didTouch = false, contextTimer = 0, lockedFocus = false;
  const scrollNow = top => window.scrollTo({top, behavior:'instant'});
  const stopCoast = () => { cancelAnimationFrame(coastId); coastId = 0; };

  function finishDrag(animate) {
    const g = gesture;
    gesture = null;
    root.removeAttribute('data-dragging');
    if (!g?.moving) return;
    if (root.hasPointerCapture(g.id)) root.releasePointerCapture(g.id);
    swallowClick = true;
    setTimeout(() => { swallowClick = false; }, 0);
    if (!animate || motion.matches || heldScroll !== null) return;
    const first = g.samples[0], last = g.samples.at(-1);
    if (!first || last.t <= first.t) return;
    let speed = Math.max(-6, Math.min(6,(first.y - last.y)/(last.t - first.t)));
    if (Math.abs(speed) < .02) return;
    let prev = 0, target = window.scrollY, actual = window.scrollY;
    function advance(t) {
      coastId = 0;
      if (heldScroll !== null || Math.abs(window.scrollY - actual) > .75) return;
      const duration = prev ? Math.min(t - prev,50) : 1000/60;
      const damping = Math.exp(-duration/325);
      prev = t;
      const next = target + speed*325*(1 - damping);
      target = Math.min(Math.max(0,html.scrollHeight - innerHeight),Math.max(0,next));
      scrollNow(target);
      actual = window.scrollY;
      speed *= damping;
      if (Math.abs(speed) >= .02 && target === next) coastId = requestAnimationFrame(advance);
    }
    coastId = requestAnimationFrame(advance);
  }
  function sample(g,event) {
    g.samples.push({y:event.clientY,t:event.timeStamp});
    while (event.timeStamp - g.samples[0].t > 100) g.samples.shift();
  }

  // The scene calls this synchronously when a hand captures the pointer.
  const dragScroll = {
    setLocked(value) {
      if (value && heldScroll === null) {
        heldScroll = window.scrollY;
        stopCoast();
        finishDrag(false);
        html.classList.add('glass-locked');
      } else if (!value && heldScroll !== null) {
        const y = heldScroll;
        heldScroll = null;
        html.classList.remove('glass-locked');
        scrollNow(y);
      }
    }
  };
  root.addEventListener('pointerdown', e => {
    stopCoast();
    if (!active || e.button !== 0 || !e.isPrimary || heldScroll !== null || e.ctrlKey) return;
    if (e.target.closest('input,textarea,select,[contenteditable=true]')) return;
    didTouch = e.pointerType === 'touch';
    finishDrag(false);
    gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,top:window.scrollY,actual:window.scrollY,moving:false,samples:[]};
    sample(gesture,e);
  });
  root.addEventListener('pointermove', e => {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) { finishDrag(false); return; }
    if (!g.moving) {
      if (Math.hypot(e.clientX - g.x,e.clientY - g.y) <= 6) return;
      g.moving = true;
      g.top = window.scrollY;
      g.y = e.clientY;
      root.dataset.dragging = '';
      if (root.isConnected) root.setPointerCapture(e.pointerId);
    }
    if (Math.abs(window.scrollY - g.actual)>.5) g.top = window.scrollY;
    g.top = Math.min(Math.max(0,html.scrollHeight-innerHeight),Math.max(0,g.top+g.y-e.clientY));
    scrollNow(g.top);
    g.actual = window.scrollY;
    g.y = e.clientY;
    sample(g,e);
  },{passive:true});
  root.addEventListener('pointerup',e => {
    if (e.pointerId !== gesture?.id) return;
    sample(gesture,e);
    finishDrag(true);
  });
  root.addEventListener('pointercancel',e => {
    if (e.pointerId === gesture?.id) finishDrag(false);
  });
  root.addEventListener('lostpointercapture',e => {
    if (e.target === root && e.pointerId === gesture?.id) finishDrag(false);
  });
  root.addEventListener('dragstart',e => {
    if (active && e.target.closest('a,img')) e.preventDefault();
  });
  window.addEventListener('click',e => {
    if (!swallowClick || !e.detail) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    swallowClick = false;
  },true);
  window.addEventListener('wheel',e => {
    if (active && !e.ctrlKey && e.cancelable && (desktop.matches || heldScroll !== null)) e.preventDefault();
    else stopCoast();
  },{passive:false});
  window.addEventListener('mousedown',e => {
    if (active && e.button === 1 && (desktop.matches || heldScroll !== null)) e.preventDefault();
  });
  window.addEventListener('keydown',e => {
    stopCoast();
    if (e.key === 'Escape' && current !== 'calm') {
      e.preventDefault();
      restart(true);
    } else if (heldScroll !== null && navigationKeys.has(e.key) && !e.altKey && !e.metaKey &&
               !(e.key === ' ' && e.target === restore)) {
      e.preventDefault();
    }
  });
  window.addEventListener('blur',() => { stopCoast(); finishDrag(false); });
  window.addEventListener('scroll',() => {
    if (heldScroll !== null && Math.abs(window.scrollY - heldScroll) > 1) {
      const max = Math.max(0, html.scrollHeight - window.innerHeight);
      if (Math.abs(window.scrollY - Math.min(heldScroll,max)) > 1) scrollNow(heldScroll);
    }
  },{passive:true});

  // Blend the portrait against the glass directly. Its counterpart in the page
  // provides accessible text, layout and a reference for the shatter pass.
  const slot = page.querySelector('.portrait');
  if (slot && window.ResizeObserver) {
    const layer = slot.cloneNode(true);
    layer.setAttribute('aria-hidden','true');
    layer.querySelector('img').alt = '';
    layer.querySelector('img').removeAttribute('data-alt');
    root.insertBefore(layer,page);
    root.dataset.photo = '';
    const fit = () => {
      const rect = slot.getBoundingClientRect(), origin = root.getBoundingClientRect();
      const shake = new DOMMatrix(getComputedStyle(page).transform === 'none' ? '' : getComputedStyle(page).transform);
      Object.assign(layer.style,{
        left: (rect.left - origin.left - shake.m41)+'px',
        top: (rect.top - origin.top - shake.m42)+'px', width:rect.width+'px'
      });
    };
    const resize = new ResizeObserver(fit);
    for (const el of [slot,slot.parentElement,page.querySelector('header'),page]) resize.observe(el);
    new MutationObserver(() => { layer.style.transform = page.style.transform; })
      .observe(page,{attributes:true,attributeFilter:['style']});
    fit();
  }

  // Shards use a frozen snapshot. Bake the portrait as translucent black ink.
  let portraitData = '';
  root.rizoPrepareSnapshot = (original,clone) => {
    const image = original.querySelector('.portrait img');
    const copy = clone.querySelector('.portrait img');
    if (!image || !copy || !image.naturalWidth) return;
    if (!portraitData) {
      const surface = document.createElement('canvas');
      surface.width = image.naturalWidth;
      surface.height = image.naturalHeight;
      const ctx = surface.getContext('2d');
      ctx.drawImage(image,0,0);
      const pixels = ctx.getImageData(0,0,surface.width,surface.height);
      const rgba = pixels.data;
      for (let i=0; i<rgba.length; i+=4) {
        rgba[i+3] *= 1 - (.213*rgba[i] + .715*rgba[i+1] + .072*rgba[i+2])/255;
        rgba[i] = rgba[i+1] = rgba[i+2] = 0;
      }
      ctx.putImageData(pixels,0,0);
      portraitData = surface.toDataURL('image/webp',.92);
    }
    copy.src = portraitData;
    copy.style.filter = 'none';
  };
  function refreshSnapshot() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => releaseScene?.refreshPage?.(),100);
  }
  document.addEventListener('rizo:language',refreshSnapshot);
  for (const el of page.querySelectorAll('details')) {
    el.addEventListener('toggle',() => { if (root.classList.contains('glass-hand--live')) refreshSnapshot(); });
  }
  function reflectStage() {
    const stage = phaseNames.find(s => root.classList.contains('glass-hand--'+s)) || 'calm';
    if (current === stage && document.body.dataset.glassPhase) return;
    current = stage;
    document.body.dataset.glassPhase = stage;
    trigger.dataset.glassStage = stage;
    reset.hidden = !['angry','frenzy'].includes(stage);
    restore.hidden = stage !== 'empty';
    if (stage === 'trapped') {
      lockedFocus = page.contains(document.activeElement);
      dragScroll.setLocked(true);
    }
    page.inert = ['trapped','broken','empty'].includes(stage);
    if (stage === 'empty' && (lockedFocus || !didTouch)) restore.focus({preventScroll:true});
  }
  new MutationObserver(reflectStage).observe(root,{attributes:true,attributeFilter:['class']});

  function stop() {
    feedback?.stop();
    clearTimeout(refreshTimer);
    clearTimeout(contextTimer);
    stopCoast();
    finishDrag(false);
    const dispose = releaseScene;
    releaseScene = null;
    active = false;
    dispose?.();
    dragScroll.setLocked(false);
    root.classList.remove(...phaseNames.map(s=>'glass-hand--'+s),'glass-hand--live','glass-hand--cursorless');
    delete root.dataset.renderer;
    delete root.dataset.shards;
    page.inert = false;
    lockedFocus = false;
    reflectStage();
  }
  function replaceCanvas() {
    const fresh = canvas.cloneNode(false);
    for (const key of ['width','height','style','data-engine']) fresh.removeAttribute(key);
    canvas.replaceWith(fresh);
    canvas = fresh;
  }
  function boot(lite=false) {
    if (active || forced.matches) return;
    if (!lite && window.RizoGlassEngine?.mountGlassHand) {
      try {
        const gl = canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
        if (gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) {
          // A preceding page snapshot can leave unpack flags set on this context.
          // Three.js allocates 3D placeholder textures during initialization.
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
          root.dataset.renderer = 'webgl';
          releaseScene = window.RizoGlassEngine.mountGlassHand(root,canvas,{dragScroll,feedback});
          active = true;
        }
      } catch (error) {
        console.warn('Glass Hand could not initialize WebGL. Switching to the lightweight renderer.',error);
      }
    }
    if (!active) {
      replaceCanvas();
      delete root.dataset.renderer;
      if (window.RizoGlassEngine?.mountGlassHand && window.RizoCanvasRenderer && canvas.getContext('2d')) {
        try {
          root.dataset.renderer = 'lite';
          releaseScene = window.RizoGlassEngine.mountGlassHand(root,canvas,{dragScroll,feedback,makeRenderer:window.RizoCanvasRenderer});
          active = true;
        } catch (error) {
          delete root.dataset.renderer;
          console.warn('Glass Hand is unavailable. The portfolio remains accessible.',error);
        }
      }
    }
    reflectStage();
  }
  function restart(focus=false,lite=false) {
    const wasLite = root.dataset.renderer === 'lite';
    stop();
    if (lite && !wasLite) replaceCanvas();
    boot(lite || wasLite);
    if (focus) trigger.focus({preventScroll:true});
  }
  root.addEventListener('webglcontextlost',e => {
    if (e.target !== canvas) return;
    feedback?.stop();
    clearTimeout(contextTimer);
    contextTimer = setTimeout(() => restart(false,true),3500);
  },true);
  root.addEventListener('webglcontextrestored',() => {clearTimeout(contextTimer);refreshSnapshot();},true);
  reset.addEventListener('click',() => restart(true));
  restore.addEventListener('click',() => restart(true));
  forced.addEventListener('change',() => { stop(); boot(); });
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',e => { if(e.persisted)boot(); });
  boot();
})();
