(() => {
  "use strict";
  const ROOT = document.body;
  if (!ROOT || ROOT.querySelector(".glass-ambience")) return;
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(pointer:fine)");
  const open = "M 98 371 C 92 345 96 321 88 304 C 78 282 62 274 47 256 C 36 242 22 232 12 221 C 6 214 5 202 11 196 C 18 188 29 191 38 196 L 64 213 C 71 217 77 219 82 215 C 85 211 82 202 79 195 L 48 111 C 42 96 42 88 48 83 C 56 77 66 80 71 88 C 81 105 91 131 104 159 C 107 165 111 163 110 156 C 107 131 94 73 92 49 C 90 36 93 25 102 23 C 114 20 121 29 123 42 C 128 63 135 118 141 152 C 142 158 146 158 147 151 L 147 25 C 147 13 152 5 161 5 C 171 5 177 14 177 27 L 176 148 C 176 153 181 155 184 148 C 191 126 195 92 201 75 C 205 65 211 60 220 64 C 227 67 229 74 226 85 C 221 113 218 145 216 175 C 216 183 220 191 222 203 C 228 223 225 245 219 260 C 209 285 202 296 203 318 C 203 337 206 350 203 371 Z";
  const point = "M 79 371 C 72 339 80 316 67 289 C 62 276 49 259 43 242 C 36 218 43 192 45 177 C 46 160 40 144 40 128 L 35 38 C 34 21 36 13 43 9 C 53 4 62 11 64 25 L 77 143 C 82 149 84 145 90 137 C 97 128 112 128 120 135 C 128 122 151 123 160 139 C 173 130 191 138 194 156 C 208 151 222 163 224 181 C 227 208 217 236 208 252 C 198 272 181 292 181 312 L 185 371 Z";
  const fist = "M 91 371 C 91 328 93 309 81 284 C 68 260 55 241 42 224 C 31 210 31 196 40 181 C 32 149 40 114 58 103 C 66 97 75 98 83 101 C 84 78 95 59 111 58 C 122 57 131 62 135 71 C 143 50 160 44 173 52 C 181 56 187 65 189 77 C 200 68 216 73 224 85 C 234 101 230 123 226 142 C 228 166 227 192 216 215 C 207 236 196 250 192 276 C 188 300 198 334 198 371 Z";
  const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const make = (tag,cls,svg=false) => {
    const el = svg ? document.createElementNS(NS,tag) : document.createElement(tag);
    if (cls) el.setAttribute("class",cls);
    return el;
  };
  const svg = (cls,hash) => {
    const el = make("svg",cls,true); el.setAttribute("viewBox","0 0 240 375");
    el.setAttribute("focusable","false"); el.setAttribute("aria-hidden","true");
    const u = make("use","",true); u.setAttribute("href",hash); el.append(u);
    return el;
  };
  let seed=52891;
  const noise=()=> ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const grain=Array.from({length:310},()=> {
    const x=(noise()*240).toFixed(1),y=(noise()*350).toFixed(1);
    const r=(noise()>.92? 1.4+noise()*2.5 : .24+noise()*.90).toFixed(2);
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  }).join("");
  const defs = make("svg","glass-definitions",true);
  defs.setAttribute("aria-hidden","true"); defs.setAttribute("focusable","false");
  defs.innerHTML = '<defs><linearGradient id="glass-wrist" x2="0%" y2="100%"><stop offset="0%" stop-color="currentColor"/><stop offset="67%" stop-color="currentColor"/><stop offset="81%" stop-color="currentColor" stop-opacity=".77"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient>'
    + '<mask id="glass-grain" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="375"><rect width="240" height="375" fill="#fff"/><g fill="#000">'+grain+'<path d="M112 136l5 21-4 15 7 5m-56 21 14 7 3 12 14 7m53-77-6 20 10 12-4 13m72 7-11 7 5 11-8 9m-86 12-15 16 5 17m45-9 17-9 8 6 15-7m-73 62 16 9 1 15m15-52 11 7 19-4" fill="none" stroke="#000" stroke-width="1.35" stroke-linecap="round"/></g></mask>'
    + '<g id="glass-open"><path d="'+open+'" fill="url(#glass-wrist)"/></g>'
    + '<g id="glass-point"><path d="'+point+'" fill="url(#glass-wrist)"/></g>'
    + '<g id="glass-fist"><path d="'+fist+'" fill="url(#glass-wrist)"/></g>'
    + '<g id="glass-print"><use href="#glass-open" mask="url(#glass-grain)"/></g></defs>';
  const ambience=make("div","glass-ambience"), light=make("div","glass-light");
  const hands=make("div","glass-hands"), motion=make("div","glass-motion"), fracture=make("div","glass-fracture");
  for(const n of [ambience,hands,fracture]) n.setAttribute("aria-hidden","true");
  const moving=svg("glass-hand glass-hand--open","#glass-open");
  const pointer=svg("glass-hand glass-hand--point","#glass-point");
  const pressed=svg("glass-hand glass-hand--pressed","#glass-open");
  motion.append(moving,pointer,pressed);
  hands.append(motion);
  ambience.append(light);
  ROOT.prepend(defs,ambience,hands,fracture);

  let gx=innerWidth*.385, gy=innerHeight*.33, aimX=gx, aimY=gy, vx=0, vy=0;
  let angle=0, pose=0, poseVel=0, pointing=false, handWidth=clamp(innerWidth*.225,168,362);
  let frame=0, lastTime=0, releasePose=0, stampId=0, lastScroll=scrollY;
  let lastPress=-Infinity, shattered=false, pressTimer=0, lastPose=-1;
  let pendingTouch=null;
  const stamps=[];
  const controls="button,a,input,textarea,select,summary,label,[role=button],[data-glass-ignore],[contenteditable]";
  const selection=()=> Boolean(window.getSelection()?.toString().trim());
  const control=(node)=> node instanceof Element ? node.closest(controls) : null;
  const onControl=(node)=> Boolean(control(node));

  // A time-based, critically damped follow: quickly closes the gap without overshoot
  // or a low-pass tail that takes longer on lower-refresh screens.
  const spring=(current,velocity,target,rate,dt)=>{
    const delta=current-target, push=(velocity+rate*delta)*dt;
    const fall=Math.exp(-rate*dt);
    return [target+(delta+push)*fall,(velocity-rate*push)*fall];
  };
  const positionLight=()=>{
    if(ROOT.classList.contains("is-glass-red")) light.style.transform=
      "translate3d("+aimX+"px,"+aimY+"px,0) translate(-50%,-50%)";
  };
  const applyPose=()=>{
    // Both drawings share a wrist. As the fingers fold, blend the contact
    // point from the centre of the palm to the end of the pointing finger.
    const scale=handWidth/240;
    const ax=(129+(73-129)*pose)*scale, ay=(179+(56-179)*pose)*scale;
    const rad=angle*Math.PI/180;
    const dx=Math.cos(rad)*ax-Math.sin(rad)*ay, dy=Math.sin(rad)*ax+Math.cos(rad)*ay;
    motion.style.transform="translate3d("+(gx-dx).toFixed(2)+"px,"+(gy+11*pose-dy).toFixed(2)+"px,0) rotate("+angle.toFixed(2)+"deg)";
    if(Math.abs(lastPose-pose)>.003 || pose===0 || pose===1){
      if(lastPose!==pose){
        motion.style.setProperty("--glass-pose",pose.toFixed(3));
        lastPose=pose;
      }
    }
  };
  const paint=(now)=>{
    frame=0;
    if (still.matches) return;
    const dt=clamp(lastTime?(now-lastTime)/1000:1/60,1/120,1/22);
    lastTime=now;
    const tracking=pointing?76:54;
    [gx,vx]=spring(gx,vx,aimX,tracking,dt);
    [gy,vy]=spring(gy,vy,aimY,tracking,dt);
    [pose,poseVel]=spring(pose,poseVel,Number(pointing),26,dt);
    if(Math.abs(pose-Number(pointing))<.004 && Math.abs(poseVel)<.09){
      pose=Number(pointing);poseVel=0;
    }
    pose=clamp(pose,0,1);
    const swing=clamp(vx*.005+vy*.0015,-13,13)*(1-pose*.78);
    angle+=(swing-angle)*(1-Math.exp(-dt*23));
    applyPose();
    positionLight();
    if (Math.hypot(aimX-gx,aimY-gy)>.4||Math.hypot(vx,vy)>7||
        Math.abs(pose-Number(pointing))>.004||Math.abs(poseVel)>.08||Math.abs(angle-swing)>.15){
      frame=requestAnimationFrame(paint);
    } else lastTime=0;
  };
  const schedule=()=> { if(!frame && !still.matches) frame=requestAnimationFrame(paint); };
  const changePose=(value)=>{
    if(pointing===value) return;
    pointing=value;hands.classList.toggle("is-pointing",value);schedule();
  };
  const updatePosition=(event)=> {
    if(still.matches || event.pointerType==="touch") return;
    const input=event.getCoalescedEvents?.().at(-1)||event;
    const nextX=input.clientX, nextY=input.clientY;
    if((nextX-aimX)*vx < -160) vx*=.15;
    if((nextY-aimY)*vy < -160) vy*=.15;
    aimX=nextX; aimY=nextY;
    hands.classList.add("is-present");
    const target=control(event.target);
    if(target){
      clearTimeout(releasePose);releasePose=0;
      changePose(!target.matches("[data-glass-mode],[data-glass-clear],[data-glass-ignore]"));
    } else if(pointing&&!releasePose) {
      releasePose=setTimeout(()=>{releasePose=0;changePose(false);},65);
    }
    schedule();
  };
  const hideHand=()=>{
    clearTimeout(releasePose);releasePose=0;
    hands.classList.remove("is-present","is-pressing");
    changePose(false);
  };
  const setStampPositions=()=>{
    for(const mark of stamps) {
      mark.node.style.transform="translate3d("+mark.x+"px,"+(mark.y-scrollY)+"px,0) translate(-53%,-48%) rotate("+mark.angle+"deg) scale("+mark.scale+")";
    }
  };
  const markAt=(x,y)=>{
    if(still.matches) return;
    const hue=svg("glass-print","#glass-print");
    stamps.push({node:hue,x,y:y+scrollY,angle:((++stampId*43)%57)-27,scale:.83+(stampId%4)*.051});
    if(stamps.length>10) stamps.shift().node.remove();
    hands.insertBefore(hue,motion); setStampPositions();
  };
  // Choreography follows the reference's one-click progression: side strikes,
  // central palm, visible cracks, outward panes, then the closing hand.
  const queues=new Set();
  let knocking=false;
  const later=(delay,action)=>{
    const timer=setTimeout(()=>{
      queues.delete(timer);
      if(knocking && ROOT.classList.contains("is-glass-red") && !still.matches) action();
    },delay);
    queues.add(timer);
  };
  const resetFracture=()=>{
    for(const timer of queues) clearTimeout(timer);
    queues.clear();
    knocking=false;
    hands.classList.remove("is-knocking");
    fracture.classList.remove("is-knocking","is-cracked","is-scattering");
    fracture.replaceChildren();
  };
  const impactHand=(x,y,dx,dy,rotation,kind)=>{
    const hit=make("div","glass-hit glass-hit--"+kind);
    hit.style.left=x+"px";hit.style.top=y+"px";
    hit.style.setProperty("--entry-x",dx+"px");hit.style.setProperty("--entry-y",dy+"px");
    hit.style.setProperty("--slap-turn",rotation+"deg");
    const poseId=kind==="close"?"#glass-fist":"#glass-open";
    hit.append(svg("glass-hit-soft",poseId),svg("glass-hit-crisp",poseId));
    fracture.append(hit);
    later(kind==="center"?900:kind==="close"?720:485,()=>hit.remove());
  };
  const crackWeb=(x,y,w,h)=>{
    const web=make("svg","glass-cracks",true);
    web.setAttribute("viewBox","0 0 "+w+" "+h);
    web.setAttribute("preserveAspectRatio","none");
    const edge=(xDirection,yDirection)=>Math.min(
      xDirection>0?(w-x)/xDirection:xDirection<0?-x/xDirection:Infinity,
      yDirection>0?(h-y)/yDirection:yDirection<0?-y/yDirection:Infinity
    );
    const path=(points,kind,delay)=>{
      const p=make("path","glass-crack glass-crack--"+kind,true);
      p.setAttribute("pathLength","1");
      p.setAttribute("d",points.map(([px,py],i)=>(i?"L":"M")+px.toFixed(1)+" "+py.toFixed(1)).join(" "));
      p.style.setProperty("--crack-delay",delay+"ms");
      web.append(p);
    };
    const rx=Math.min(w,h)*.051,origin=[x,y],spokes=[];
    const angles=[-2.85,-2.21,-1.95,-1.39,-.82,-.35,.03,.57,.91,1.39,2.03,2.51,2.82];
    angles.forEach((a,i)=>{
      const dx=Math.cos(a),dy=Math.sin(a), outer=edge(dx,dy)*(.65+(i%5)*.085);
      const kink=(i%2?1:-1)*rx*(.12+(i%4)*.10);
      const p1=[x+dx*rx*.75+dy*kink*.20,y+dy*rx*.75-dx*kink*.20];
      const p2=[x+dx*rx*1.47-dy*kink*.39,y+dy*rx*1.47+dx*kink*.39];
      const p3=[x+dx*outer*.42+dy*kink*.87,y+dy*outer*.42-dx*kink*.87];
      const p4=[x+dx*outer*.71-dy*kink*1.25,y+dy*outer*.71+dx*kink*1.25];
      const p5=[x+dx*outer,y+dy*outer];
      spokes.push([p1,p2,p3]);
      path([origin,p1,p2,p3,p4,p5],i%4===0?"heavy":"ray",i%3*12);
      if(i%3!==1){
        const turn=a+(i%2===0?.23:-.34), len=outer*.14;
        path([p3,[p3[0]+Math.cos(turn)*len*.39+dy*5,p3[1]+Math.sin(turn)*len*.39-dx*5],
          [p3[0]+Math.cos(turn)*len,p3[1]+Math.sin(turn)*len]],"branch",53+i%5*8);
      }
    });
    for(let i=0;i<spokes.length;i++){
      const a=spokes[i],b=spokes[(i+1)%spokes.length];
      const turns=[0,...(i%4===1?[]:[1]),...(i%3===0?[2]:[])];
      for(const k of turns) {
        const u=a[k],v=b[k],j=(i%2?1:-1)*(k+1);
        path([u,[(u[0]+v[0])*.5+j*2.5,(u[1]+v[1])*.5-j*2],v],"branch",27+k*22+i%4*6);
      }
    }
    const spark=make("div","glass-impact");
    spark.style.left=x+"px";spark.style.top=y+"px";
    fracture.classList.add("is-cracked");
    fracture.prepend(spark,web);
  };
  const scatter=(x,y,w,h)=>{
    const ox=clamp(x/w*100,7,93),oy=clamp(y/h*100,7,93);
    const rim=[[0,0],[26,0],[49,0],[76,0],[100,0],[100,19],[100,45],[100,78],[100,100],[79,100],[53,100],[25,100],[0,100],[0,69],[0,39],[0,18]];
    const inside=rim.map(([u,v],i)=>[ox+(u-ox)*(.24+i%4*.095),oy+(v-oy)*(.24+i%4*.095)]);
    const frag=document.createDocumentFragment();
    const chip=(vertices,i)=>{
      const xs=vertices.map(v=>v[0]),ys=vertices.map(v=>v[1]);
      const lx=Math.min(...xs),ly=Math.min(...ys),bw=Math.max(.1,Math.max(...xs)-lx),bh=Math.max(.1,Math.max(...ys)-ly);
      const cx=xs.reduce((a,b)=>a+b,0)/xs.length, cy=ys.reduce((a,b)=>a+b,0)/ys.length;
      const n=make("div","glass-shard");
      n.style.left=lx+"%";n.style.top=ly+"%";n.style.width=bw+"%";n.style.height=bh+"%";
      n.style.setProperty("--polygon","polygon("+vertices.map(([u,v])=>((u-lx)/bw*100).toFixed(2)+"% "+((v-ly)/bh*100).toFixed(2)+"%").join(",")+")");
      n.style.setProperty("--cx",((cx-lx)/bw*100).toFixed(2)+"%");
      n.style.setProperty("--cy",((cy-ly)/bh*100).toFixed(2)+"%");
      n.style.setProperty("--dx",(cx-ox)*(5.3+i%4*.46)+"px");
      n.style.setProperty("--dy",((cy-oy)*4.5+70+i%5*8)+"px");
      n.style.setProperty("--dz",(16+i%4*24)+"px");
      n.style.setProperty("--spin",((i*23)%99-48)+"deg");
      n.style.setProperty("--chip-delay",(i%5*12)+"ms");
      frag.append(n);
    };
    rim.forEach((a,i)=>{
      const j=(i+1)%rim.length,b=rim[j];
      chip([a,b,inside[j],inside[i]],i);
      if(i%4!==2) chip([[ox,oy],inside[i],inside[j]],i+rim.length);
    });
    fracture.classList.add("is-scattering");
    fracture.append(frag);
  };
  const knockSequence=()=>{
    if(still.matches || shattered || knocking) return;
    shattered=true;knocking=true;
    hands.classList.add("is-knocking");
    fracture.classList.add("is-knocking");
    const w=innerWidth,h=innerHeight,x=w*.53,y=h*.52;
    const beats=[
      [135,.34,.76,-.03,.16,-17], [560,.82,.41,.16,.05,32], [1015,.18,.46,-.18,-.04,-49],
      [1490,.71,.82,.07,.14,19], [1950,.34,.25,-.09,-.14,-22], [2425,.86,.60,.13,.08,45],
      [2910,.16,.72,-.16,.09,-29], [3380,.61,.36,.16,-.12,22]
    ];
    for(const [time,hx,hy,dx,dy,angle] of beats) later(time,()=>impactHand(w*hx,h*hy,w*dx,h*dy,angle,"side"));
    later(3860,()=>impactHand(x,y,.025*w,.13*h,-9,"center"));
    later(4195,()=>crackWeb(x,y,w,h));
    later(4360,()=>scatter(x,y,w,h));
    later(4900,()=>impactHand(x,y,0,.09*h,-8,"close"));
    later(5650,resetFracture);
  };
  const clear=()=>{
    for(const mark of stamps) mark.node.remove();
    stamps.length=0; pendingTouch=null;
    resetFracture();
  };
  const toggle=(value)=>{
    ROOT.classList.toggle("is-glass-red",value);
    document.querySelectorAll("[data-glass-mode]").forEach(btn=>btn.setAttribute("aria-pressed",String(value)));
    shattered=false; clear(); positionLight();
    if(value) knockSequence();
  };
  const press=(x,y)=>{
    if(still.matches || knocking || selection() || performance.now()-lastPress<145) return;
    lastPress=performance.now();
    markAt(x,y);
  };

  document.addEventListener("pointermove",updatePosition,{passive:true});
  document.addEventListener("pointerdown",e=>{
    if(still.matches || onControl(e.target) || e.button!==0) return;
    pendingTouch={id:e.pointerId,x:e.clientX,y:e.clientY,lastScroll};
    if(e.pointerType!=="touch"){updatePosition(e);hands.classList.add("is-pressing");}
    clearTimeout(pressTimer);
  },{passive:true});
  document.addEventListener("pointerup",e=>{
    const was=pendingTouch;
    pendingTouch=null;
    clearTimeout(pressTimer);
    pressTimer=setTimeout(()=>hands.classList.remove("is-pressing"),115);
    if(!was || was.id!==e.pointerId || onControl(e.target) || Math.abs(was.lastScroll-scrollY)>9) return;
    if(Math.hypot(was.x-e.clientX,was.y-e.clientY)>12) return;
    if(e.pointerType==="touch"){ aimX=e.clientX; aimY=e.clientY; positionLight();}
    press(e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener("pointercancel",()=>{pendingTouch=null;hands.classList.remove("is-pressing");},{passive:true});
  document.documentElement.addEventListener("pointerleave",hideHand);
  window.addEventListener("blur",hideHand);
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&knocking)resetFracture();});
  window.addEventListener("scroll",()=>{lastScroll=scrollY;setStampPositions();},{passive:true});
  document.addEventListener("click",e=>{
    const btn=e.target instanceof Element ? e.target.closest("[data-glass-mode],[data-glass-clear]") : null;
    if(!btn) return;
    if(btn.hasAttribute("data-glass-mode")){e.preventDefault();toggle(!ROOT.classList.contains("is-glass-red"));}
    else {e.preventDefault();toggle(false);}
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&(stamps.length||ROOT.classList.contains("is-glass-red"))) toggle(false);
  });
  still.addEventListener("change",()=>{ if(still.matches){clear();hands.classList.remove("is-present","is-pressing");} });
  window.addEventListener("resize",()=>{handWidth=clamp(innerWidth*.225,168,362);setStampPositions();applyPose();},{passive:true});
  if(fine.matches && !still.matches){hands.classList.add("is-present");applyPose();}
})();
