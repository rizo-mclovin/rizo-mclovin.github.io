/* Canvas 2D renderer for browsers without floating-point WebGL framebuffers.
   It receives the scene's articulated hand coordinates in centimetres. */
window.RizoCanvasRenderer = function(canvas) {
  'use strict';
  const ctx = canvas.getContext('2d');
  const buffer = () => document.createElement('canvas').getContext('2d');
  const bands = [1, .52, .26, .13, .0625,.042,.03].map(scale => ({scale,ctx:buffer()}));
  const ink = buffer();
  let width = 1, height = 1, cm = 1, ratio = 1, paper, red, inkScale = 0, stained = false;
  function resize(w,h,dpr,unit) {
    width = w; height = h; cm = unit;
    ratio = Math.min(1.35, dpr, 1700 / Math.max(w,h));
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    for (const band of bands) {
      const s = band.scale;
      band.ctx.canvas.width = Math.max(1,Math.round(w*s));
      band.ctx.canvas.height = Math.max(1,Math.round(h*s));
      band.ctx.setTransform(s,0,0,s,0,0);
    }
    const light = (inner,outer) => {
      const g = ctx.createRadialGradient(w*.5,h*.35,0,w*.5,h*.35,Math.max(w,h)*.8);
      g.addColorStop(0,inner); g.addColorStop(1,outer);
      return g;
    };
    paper = light('#f1f2f2','#d5d7d7');
    red = light('#c91b17','#861013');
  }
  // Project two rounded endpoints and join them with a tapered shaft.
  function bone(context,x,y,r,X,Y,R) {
    const len = Math.hypot(X-x,Y-y);
    context.moveTo(x+r,y); context.arc(x,y,r,0,Math.PI*2);
    if (len < .01) return;
    context.moveTo(X+R,Y); context.arc(X,Y,R,0,Math.PI*2);
    const u = (Y-y)/len, v = (x-X)/len;
    context.moveTo(x+u*r,y+v*r); context.lineTo(X+u*R,Y+v*R);
    context.lineTo(X-u*R,Y-v*R); context.lineTo(x-u*r,y-v*r);
    context.closePath();
  }
  function render({hands,halo,red:heat,broken,ink:state,docHeight,scrollY,dt}) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = paper;
    ctx.fillRect(0,0,width,height);
    if (heat>0 || broken) {
      ctx.globalAlpha = broken?1:heat;
      ctx.fillStyle = red;
      ctx.fillRect(0,0,width,height);
      const {x,y,radius,strength} = halo;
      if (strength>0 && radius>0) {
        const g = ctx.createRadialGradient(x,y,0,x,y,radius*1.65);
        g.addColorStop(0,'#fff9ec'); g.addColorStop(.45,'#ffd8d060'); g.addColorStop(1,'#ffd8d000');
        ctx.globalAlpha = strength;
        ctx.fillStyle = g; ctx.fillRect(0,0,width,height);
      }
    }
    if (state.deposit && inkScale===0) {
      inkScale = Math.min(.5,2600/docHeight);
      ink.canvas.width = Math.ceil(width*inkScale);
      ink.canvas.height = Math.ceil(docHeight*inkScale);
    }
    for (const band of bands) {
      const c = band.ctx;
      c.clearRect(0,0,width+16,height+16);
      c.beginPath(); band.visible = false;
    }
    let wet = false;
    if (state.deposit) {
      ink.setTransform(inkScale,0,0,inkScale,0,scrollY*inkScale);
      ink.beginPath();
    }
    for (const {rig,inky} of hands) {
      if (!rig) continue;
      const {a,b} = rig;
      for (let j=0; j<a.length; j+=4) {
        const r = a[j+3]*cm, R = b[j+3]*cm;
        const near = a[j+2]-a[j+3], far = b[j+2]-b[j+3];
        if (Math.min(near,far)>31 || Math.max(r,R)<.15) continue;
        const x = a[j]*cm, y = height-a[j+1]*cm, X=b[j]*cm, Y=height-b[j+1]*cm;
        if (Math.max(x+r,X+R)<0 || Math.min(x-r,X-R)>width ||
            Math.max(y+r,Y+R)<0 || Math.min(y-r,Y-R)>height) continue;
        const steps = Math.min(12,Math.max(1,Math.ceil(Math.abs(far-near)/3)));
        for (let part=0;part<steps;part++) {
          const t = part/steps, u = (part+1)/steps;
          const z = near + (far-near)*(t+u)*.5;
          if (z>31) continue;
          const band = bands[z<.26?0:z<1.65?1:z<3.8?2:z<7.5?3:z<11?4:z<17?5:6];
          bone(band.ctx,x+(X-x)*t,y+(Y-y)*t,r+(R-r)*t,x+(X-x)*u,y+(Y-y)*u,r+(R-r)*u);
          band.visible = true;
        }
        if (state.deposit && inky && (near+far)*.5<.6) {
          bone(ink,x,y,r,X,Y,R);
          wet=true;
        }
      }
    }
    if (wet) { ink.fillStyle = '#140f11dc'; ink.fill(); stained = true; }
    if (stained && heat<1 && !broken) {
      if (state.spread && dt>0) {
        ink.resetTransform();
        ink.globalAlpha=.075;
        ink.drawImage(ink.canvas,0,1);
        ink.globalAlpha=1;
      }
      ctx.globalAlpha = .96*(1-heat);
      ctx.drawImage(ink.canvas,0,-scrollY,width,ink.canvas.height/inkScale);
    }
    ctx.imageSmoothingEnabled = true;
    for (let j=bands.length-1;j>=0;j--) {
      const band = bands[j];
      if (!band.visible) continue;
      band.ctx.fillStyle = heat>.5 ? '#120507' : '#0c090c';
      band.ctx.fill();
      ctx.globalAlpha = [1,.98,.92,.73,.39,.16,.04][j];
      ctx.filter = 'blur('+[.7,2,4,7,13,19,27][j]*ratio+'px)';
      ctx.drawImage(band.ctx.canvas,0,0,width,height);
    }
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  }
  return {
    domOnly:true, canShatter:false, healthy:()=>true, resize, render,
    setPageRaster(){}, degrade(){},
    dispose(){ for (const item of [ink,...bands.map(b=>b.ctx)]) item.canvas.width=1; }
  };
};
