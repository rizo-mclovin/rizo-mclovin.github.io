(() => {
  "use strict";
  const ROOT = document.body;
  if (!ROOT || ROOT.querySelector(".glass-ambience")) return;
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(pointer:fine)");
  const open = "M 98 371 C 92 345 96 321 88 304 C 78 282 62 274 47 256 C 36 242 22 232 12 221 C 6 214 5 202 11 196 C 18 188 29 191 38 196 L 64 213 C 71 217 77 219 82 215 C 85 211 82 202 79 195 L 48 111 C 42 96 42 88 48 83 C 56 77 66 80 71 88 C 81 105 91 131 104 159 C 107 165 111 163 110 156 C 107 131 94 73 92 49 C 90 36 93 25 102 23 C 114 20 121 29 123 42 C 128 63 135 118 141 152 C 142 158 146 158 147 151 L 147 25 C 147 13 152 5 161 5 C 171 5 177 14 177 27 L 176 148 C 176 153 181 155 184 148 C 191 126 195 92 201 75 C 205 65 211 60 220 64 C 227 67 229 74 226 85 C 221 113 218 145 216 175 C 216 183 220 191 222 203 C 228 223 225 245 219 260 C 209 285 202 296 203 318 C 203 337 206 350 203 371 Z";
  const point = "M 79 371 C 72 339 80 316 67 289 C 62 276 49 259 43 242 C 36 218 43 192 45 177 C 46 160 40 144 40 128 L 35 38 C 34 21 36 13 43 9 C 53 4 62 11 64 25 L 77 143 C 82 149 84 145 90 137 C 97 128 112 128 120 135 C 128 122 151 123 160 139 C 173 130 191 138 194 156 C 208 151 222 163 224 181 C 227 208 217 236 208 252 C 198 272 181 292 181 312 L 185 371 Z";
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
    + '<g id="glass-print"><use href="#glass-open" mask="url(#glass-grain)"/></g></defs>';
  const ambience=make("div","glass-ambience"), hands=make("div","glass-hands"), fracture=make("div","glass-fracture");
  for(const n of [ambience,hands,fracture]) n.setAttribute("aria-hidden","true");
  const moving=svg("glass-hand glass-hand--open","#glass-open");
  const pointer=svg("glass-hand glass-hand--point","#glass-point");
  hands.append(moving,pointer);
  ROOT.prepend(defs,ambience,hands,fracture);

  let gx=innerWidth*.385, gy=innerHeight*.33, aimX=gx, aimY=gy, rotate=0, aimTurn=0;
  let frame=0, stampId=0, lastScroll=scrollY, lastPress=-Infinity, shattered=false, burstTimer=0, pressTimer=0;
  let pendingTouch=null;
  const stamps=[];
  const controls="button,a,input,textarea,select,summary,label,[role=button],[data-glass-ignore],[contenteditable]";
  const selection=()=> Boolean(window.getSelection()?.toString().trim());
  const onControl=(node)=> Boolean(node instanceof Element && node.closest(controls));
  const paint=()=> {
    frame=0;
    if (still.matches) return;
    const distance=Math.hypot(aimX-gx,aimY-gy);
    gx+=(aimX-gx)*.125; gy+=(aimY-gy)*.125; rotate+=(aimTurn-rotate)*.1;
    const move='translate3d('+gx.toFixed(2)+'px,'+gy.toFixed(2)+'px,0)';
    moving.style.transform=move+' translate(-54%, -48%) rotate('+rotate.toFixed(2)+'deg)';
    pointer.style.transform=move+' translate(-21%, 1%) rotate('+(-7+rotate*.34).toFixed(2)+'deg)';
    hands.style.setProperty("--glass-blur",clamp(11+distance*.037,11,26).toFixed(2)+"px");
    ambience.style.setProperty("--glass-x",aimX.toFixed(1)+"px");
    ambience.style.setProperty("--glass-y",aimY.toFixed(1)+"px");
    if (distance>.55 || Math.abs(aimTurn-rotate)>.5) frame=requestAnimationFrame(paint);
  };
  const schedule=()=> { if(!frame && !still.matches) frame=requestAnimationFrame(paint); };
  const updatePosition=(event)=> {
    if(still.matches || event.pointerType==="touch") return;
    const oldX=aimX, oldY=aimY;
    aimX=event.clientX; aimY=event.clientY;
    aimTurn=clamp((aimX-oldX)*.22+(aimY-oldY)*.035,-15,15);
    hands.classList.add("is-present");
    hands.classList.toggle("is-pointing",onControl(event.target));
    schedule();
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
    hands.insertBefore(hue,moving); setStampPositions();
  };
  const clear=()=>{
    for(const mark of stamps) mark.node.remove();
    stamps.length=0; pendingTouch=null;
    fracture.replaceChildren(); clearTimeout(burstTimer);
  };
  const toggle=(value)=>{
    ROOT.classList.toggle("is-glass-red",value);
    document.querySelectorAll("[data-glass-mode]").forEach(btn=>btn.setAttribute("aria-pressed",String(value)));
    shattered=false; clear();
  };
  const breakAt=(x,y)=>{
    if(still.matches || shattered) return;
    shattered=true;
    const ox=clamp(x/innerWidth*100,7,93),oy=clamp(y/innerHeight*100,7,93);
    const points=[[0,0],[26,0],[49,0],[76,0],[100,0],[100,19],[100,45],[100,78],[100,100],[79,100],[53,100],[25,100],[0,100],[0,69],[0,39],[0,18]];
    const frag=document.createDocumentFragment();
    const percent=(a)=>a.map(n=>n.toFixed(2)+"%").join(" ");
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const center=[ox+(m[0]-ox)*.31,oy+(m[1]-oy)*.31];
      const shard=make("div","glass-shard");
      shard.style.setProperty("--polygon","polygon("+percent(a)+","+percent(b)+","+percent(center)+")");
      shard.style.setProperty("--cx",center[0]+"%");
      shard.style.setProperty("--cy",center[1]+"%");
      shard.style.setProperty("--dx",(m[0]-ox)*4.2+"px");
      shard.style.setProperty("--dy",((m[1]-oy)*3.4+75)+"px");
      shard.style.setProperty("--dz",(15+i%4*29)+"px");
      shard.style.setProperty("--spin",((i*23)%79-38)+"deg");
      frag.append(shard);
    }
    fracture.append(frag);
    clearTimeout(burstTimer); burstTimer=setTimeout(()=>fracture.replaceChildren(),1050);
  };
  const press=(x,y)=>{
    if(still.matches || selection() || performance.now()-lastPress<145) return;
    lastPress=performance.now();
    if(ROOT.classList.contains("is-glass-red") && !shattered) breakAt(x,y);
    else markAt(x,y);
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
    if(e.pointerType==="touch"){ aimX=e.clientX; aimY=e.clientY; schedule();}
    press(e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener("pointercancel",()=>{pendingTouch=null;hands.classList.remove("is-pressing");},{passive:true});
  document.documentElement.addEventListener("pointerleave",()=>hands.classList.remove("is-present","is-pressing"));
  window.addEventListener("blur",()=>hands.classList.remove("is-present","is-pressing"));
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
  window.addEventListener("resize",setStampPositions,{passive:true});
  if(fine.matches && !still.matches){hands.classList.add("is-present");paint();}
})();
