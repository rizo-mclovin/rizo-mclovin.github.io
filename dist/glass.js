(() => {
  "use strict";
  const ROOT = document.body;
  if (!ROOT || ROOT.querySelector(".glass-ambience")) return;
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(pointer:fine)");
  const open = "M 94 375 C 96 354 96 332 93 313 C 91 300 84 288 76 277 C 65 263 58 253 50 245 C 39 232 28 224 16 214 C 7 207 5 199 10 193 C 15 186 24 187 31 191 C 40 195 48 203 55 208 C 62 213 72 219 79 218 C 85 216 88 212 85 204 C 82 195 79 187 75 178 C 68 161 62 148 57 134 L 46 106 C 41 96 41 88 47 83 C 53 78 60 79 65 85 C 69 89 71 96 74 102 C 79 113 83 123 89 136 L 102 162 C 104 167 108 167 109 163 C 110 157 105 143 103 136 C 98 117 93 98 88 79 C 85 67 83 56 83 47 C 82 37 86 30 94 29 C 103 27 110 32 113 41 L 119 67 C 122 78 123 90 126 101 C 129 118 132 133 137 150 C 139 156 143 157 145 151 C 147 139 147 129 147 116 C 148 99 148 81 149 65 L 149 29 C 149 16 151 7 159 5 C 168 3 175 9 177 19 C 179 26 178 33 178 40 L 177 68 C 177 81 178 94 177 107 L 175 144 C 175 152 178 156 182 152 C 185 148 187 138 189 131 C 193 117 196 105 200 92 L 205 72 C 208 63 214 59 220 61 C 228 63 231 70 230 79 C 229 87 226 93 225 100 L 219 126 C 217 137 214 148 213 160 C 212 172 214 183 217 194 C 222 208 223 218 220 230 C 218 244 213 257 207 270 C 202 281 194 294 190 307 C 185 326 191 350 191 375 Z";
  const point = "M 95 375 C 97 354 95 330 90 313 C 86 300 78 285 68 274 C 55 260 49 252 45 239 C 39 225 40 210 44 198 C 47 187 50 182 50 174 C 50 166 45 154 44 143 L 41 118 C 39 101 37 86 36 73 L 34 49 C 33 36 32 23 35 16 C 38 8 44 5 50 7 C 57 8 61 14 63 24 C 65 38 66 52 67 67 L 71 106 C 73 124 74 138 78 151 C 79 155 82 156 85 153 C 90 148 93 139 100 135 C 107 131 116 132 122 137 C 125 139 128 143 131 146 C 138 137 147 133 156 136 C 165 139 171 145 175 154 C 182 151 188 152 194 157 C 202 163 205 171 207 180 C 215 179 223 185 225 196 C 228 207 225 220 222 231 C 217 250 208 267 195 282 C 187 292 182 304 182 317 C 182 334 187 359 190 375 Z";
  const fist = "M 98 375 C 99 355 99 329 94 313 C 90 299 81 286 70 275 C 58 264 45 248 38 235 C 30 221 31 205 37 194 C 35 187 33 179 34 167 C 36 145 37 129 43 114 C 48 101 56 95 65 96 C 73 96 80 100 86 106 C 85 93 88 80 95 70 C 102 61 111 57 120 59 C 128 60 134 65 139 72 C 143 59 151 50 162 48 C 173 46 182 50 188 59 C 193 66 194 78 194 87 C 200 82 206 80 214 82 C 221 84 226 89 229 97 C 234 109 231 125 227 140 C 225 152 226 165 226 175 C 224 201 217 220 207 242 C 200 258 191 270 187 286 C 182 307 185 335 193 375 Z";
  const contours = {"open":"M 87 209 C 99 203 113 207 125 220 C 135 231 137 244 136 253 M 89 224 C 102 219 111 223 118 232 C 127 245 124 268 112 283 M 104 181 C 126 173 151 170 177 178 C 192 182 202 187 207 196 M 126 209 C 149 190 174 185 193 194 M 145 248 C 149 226 165 211 188 209 M 111 307 C 130 301 154 302 181 308 M 112 318 C 129 313 154 314 174 320","point":"M 47 199 C 55 186 68 185 79 188 C 89 191 97 200 104 207 M 84 156 C 87 170 97 175 109 175 C 117 175 125 170 132 159 M 131 147 C 133 164 145 175 157 175 C 167 175 173 170 177 160 M 176 155 C 178 171 190 181 203 181 M 97 231 C 108 217 127 207 151 210 M 111 312 C 128 307 155 308 174 315","fist":"M 39 195 C 47 184 59 177 77 177 C 91 177 102 182 111 190 C 122 198 124 208 117 216 C 110 223 102 222 91 219 C 79 216 71 215 64 220 M 82 111 C 80 137 78 159 81 175 M 136 77 C 135 103 130 130 131 152 M 193 90 C 191 113 186 135 182 151 M 113 251 C 140 256 173 246 195 228 M 106 308 C 123 304 153 305 178 312"};
  const partner = "M 96 375 C 93 347 97 332 95 314 C 93 301 85 285 78 277 C 69 266 65 256 58 247 C 48 233 37 224 28 216 C 17 207 12 199 15 192 C 19 183 28 184 34 188 C 44 194 51 201 60 208 C 68 214 76 223 83 219 C 88 216 88 211 85 203 C 81 191 77 179 73 171 C 66 155 60 144 56 130 L 50 112 C 46 101 47 93 52 90 C 58 86 65 89 69 96 C 74 104 76 110 79 117 C 83 127 88 137 92 147 L 101 167 C 103 172 109 173 110 168 C 112 165 108 150 106 141 C 102 127 99 113 96 102 C 92 85 88 67 87 55 C 85 44 89 37 96 36 C 104 34 111 38 114 47 C 117 60 118 69 121 81 C 124 91 127 103 129 113 C 132 130 134 144 138 155 C 140 160 145 160 146 153 C 147 142 146 128 145 117 L 144 83 C 144 71 143 56 143 44 C 142 30 142 18 147 12 C 152 6 160 6 165 12 C 171 18 172 28 172 41 C 172 56 172 67 173 80 C 174 90 174 104 174 116 L 173 151 C 173 157 176 159 180 156 C 184 153 184 147 186 140 C 189 126 192 111 196 95 C 198 86 200 77 204 69 C 209 62 215 61 220 64 C 226 68 227 75 225 83 C 223 94 221 106 218 116 C 216 125 214 136 211 147 C 208 164 208 183 213 196 C 218 209 217 222 215 233 C 213 245 209 257 202 269 C 196 281 189 294 187 309 C 185 327 189 350 190 375 Z";
  const contour = (id,body,line) => '<g id="'+id+'"><path d="'+body+'" fill="url(#glass-wrist)"/><path d="'+body+'" fill="url(#glass-depth-light)"/>'+(line?'<path class="glass-hand-creases" d="'+line+'" />':'')+'</g>';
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
  defs.innerHTML = '<defs><linearGradient id="glass-wrist" x2="0%" y2="100%"><stop offset="0%" stop-color="currentColor"/><stop offset="62%" stop-color="currentColor"/><stop offset="75%" stop-color="currentColor" stop-opacity=".85"/><stop offset="86%" stop-color="currentColor" stop-opacity=".37"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient><radialGradient id="glass-depth-light" cx="61%" cy="69%" r="55%"><stop offset="0%" stop-color="#737273" stop-opacity=".18"/><stop offset="64%" stop-color="#737273" stop-opacity=".075"/><stop offset="100%" stop-color="#737273" stop-opacity="0"/></radialGradient>'
    + '<mask id="glass-grain" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="375"><rect width="240" height="375" fill="#fff"/><g fill="#000">'+grain+'<path d="M112 136l5 21-4 15 7 5m-56 21 14 7 3 12 14 7m53-77-6 20 10 12-4 13m72 7-11 7 5 11-8 9m-86 12-15 16 5 17m45-9 17-9 8 6 15-7m-73 62 16 9 1 15m15-52 11 7 19-4" fill="none" stroke="#000" stroke-width="1.35" stroke-linecap="round"/></g></mask>'
    + contour("glass-open",open,contours.open)+contour("glass-point",point,contours.point)
    + contour("glass-fist",fist,contours.fist)+contour("glass-open-partner",partner,null)
    + '<g id="glass-print"><use href="#glass-open" mask="url(#glass-grain)"/></g><g id="glass-print-echo"><use href="#glass-open-partner" mask="url(#glass-grain)"/></g></defs>';
  const ambience=make("div","glass-ambience"), light=make("div","glass-light");
  const hands=make("div","glass-hands"), motion=make("div","glass-motion"), fracture=make("div","glass-fracture");
  for(const n of [ambience,hands,fracture]) n.setAttribute("aria-hidden","true");
  const moving=svg("glass-hand glass-hand--open","#glass-open");
  const pointer=svg("glass-hand glass-hand--point","#glass-point");
  const pointerDepth=svg("glass-hand glass-hand--point-depth","#glass-point");
  const pressed=svg("glass-hand glass-hand--pressed","#glass-open");
  motion.append(moving,pointerDepth,pointer,pressed);
  hands.append(motion);
  ambience.append(light);
  ROOT.prepend(defs,ambience,hands,fracture);
  // Optional original Blender render: use its depth-modulated alpha as the
  // broader frosted silhouette. The inline contours remain the crisp/fallback pose.
  const depthSources={open:"open",partner:"open-b",point:"point",fist:"fist"};
  const depthReady=new Set();
  const markDepth=(sprite,pose)=>{
    sprite.dataset.depthPose=pose;
    if(depthReady.has(pose)) sprite.querySelector("use")?.setAttribute("href","#glass-depth-"+pose);
  };
  if(!still.matches){
    for(const [pose,filename] of Object.entries(depthSources)){
      const source=new URL("./assets/glass-hand-"+filename+".webp",document.currentScript?.src||document.baseURI).href;
      const loader=new Image();
      loader.decoding="async";loader.src=source;
      loader.decode().then(()=>{
        const ns=defs.querySelector("defs");
        if(!ns)return;
        const mask=make("mask","",true), bitmap=make("image","",true), group=make("g","",true), silhouette=make("rect","",true);
        mask.id="glass-alpha-"+pose;mask.setAttribute("maskUnits","userSpaceOnUse");
        mask.setAttribute("mask-type","alpha");mask.setAttribute("x","0");mask.setAttribute("y","0");
        mask.setAttribute("width","240");mask.setAttribute("height","375");
        bitmap.setAttribute("href",source);bitmap.setAttribute("width","240");bitmap.setAttribute("height","375");
        mask.append(bitmap);group.id="glass-depth-"+pose;
        silhouette.setAttribute("width","240");silhouette.setAttribute("height","375");
        silhouette.setAttribute("fill","url(#glass-wrist)");silhouette.setAttribute("mask","url(#"+mask.id+")");
        group.append(silhouette);ns.append(mask,group);depthReady.add(pose);
        for(const node of ROOT.querySelectorAll('[data-depth-pose="'+pose+'"]'))markDepth(node,pose);
      }).catch(()=>{}); // Image/renderer can fail harmlessly; use the original drawn path.
    }
  }
  markDepth(moving,"open");markDepth(pointerDepth,"point");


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
      "translate3d("+(lockedPoint?.x??aimX)+"px,"+(lockedPoint?.y??aimY)+"px,0) translate(-50%,-50%)";
  };
  const applyPose=()=>{
    // Both drawings share a wrist. As the fingers fold, blend the contact
    // point from the centre of the palm to the end of the pointing finger.
    const scale=handWidth/240;
    const ax=(128+(72-128)*pose)*scale, ay=(178+(91-178)*pose)*scale;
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
    lastFineTime=performance.now();
    hands.classList.add("is-present");
    planCompanion();
    const target=control(event.target);
    hoverKnocks(target?.matches("[data-glass-mode]")?target:null);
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
    dismissCompanion();endHoverKnocks();
    changePose(false);
  };
  const setStampPositions=()=>{
    for(const mark of stamps) {
      mark.node.style.transform="translate3d("+mark.x+"px,"+(mark.y-scrollY)+"px,0) translate(-53%,-48%) rotate("+mark.angle+"deg) scale("+(mark.mirrored?-mark.scale:mark.scale)+","+mark.scale+")";
    }
  };
  const markAt=(x,y,style={})=>{
    if(still.matches) return;
    const hue=svg("glass-print"+(style.old?" glass-print--echo":""),style.old?"#glass-print-echo":"#glass-print");
    stamps.push({node:hue,x,y:y+scrollY,angle:style.angle??((++stampId*43)%57)-27,scale:style.scale??(.83+(stampId%4)*.051),mirrored:style.mirrored});
    if(stamps.length>10) stamps.shift().node.remove();
    hands.insertBefore(hue,motion); setStampPositions();
  };
  // The second hand belongs to the other side of the glass, not the mouse.
  // It occasionally approaches from the opposite edge and retreats on its own.
  let companion=null, companionWatch=0, companionEnd=0, companionContact=0, companionVisit=0, lastFineTime=0;
  const companionAllowed=()=> (
    fine.matches && innerWidth>=720 && !still.matches && !document.hidden &&
    phase===0 && hands.classList.contains("is-present")
  );
  const dismissCompanion=()=>{
    clearTimeout(companionWatch);clearTimeout(companionEnd);clearTimeout(companionContact);
    companionWatch=companionEnd=companionContact=0;
    if(companion){companion.remove();companion=null;}
  };
  const companionEnter=()=>{
    companionWatch=0;
    if(!companionAllowed() || companion || (companionVisit>0&&performance.now()-lastFineTime>8500)) return;
    const visit=companionVisit++;
    const left=aimX>innerWidth*.48;
    const x=innerWidth*(left ? .34-visit%2*.035 : .70+visit%2*.04);
    const y=innerHeight*(visit%3===0 ? .31 : visit%3===1 ? .57 : .39);
    const tilt=left?72-visit%3*9:-69+visit%3*7;
    const hand=make("div","glass-companion"+(left?" is-mirrored":""));
    hand.style.left=x+"px";hand.style.top=y+"px";
    hand.style.setProperty("--companion-entry", (innerWidth*(left?-.19:.19))+"px");
    hand.style.setProperty("--companion-drop", (visit%3===1?48:-31)+"px");
    hand.style.setProperty("--companion-tilt",tilt+"deg");
    const soft=svg("glass-companion-soft","#glass-open-partner");markDepth(soft,"partner");
    hand.append(soft,svg("glass-companion-crisp","#glass-open-partner"));
    companion=hand;hands.insertBefore(hand,motion);
    if(visit%2===0){
      companionContact=setTimeout(()=>{
        if(companion===hand && companionAllowed()){
          markAt(x,y,{angle:tilt,mirrored:left,scale:.96,old:true});
        }
      },790);
    }
    companionEnd=setTimeout(()=>{
      if(companion===hand){hand.remove();companion=null;}
      planCompanion();
    },1510);
  };
  const planCompanion=()=>{
    if(!companionAllowed() || companionWatch || companion) return;
    if(companionVisit && performance.now()-lastFineTime>8500) return;
    const pause=companionVisit ? [11200,15300,13100][(companionVisit-1)%3] : 6800;
    companionWatch=setTimeout(companionEnter,pause);
  };
  // All transient glass effects use one cancellable queue.
  const queues=new Set();
  let knocking=false;
  const later=(delay,action)=>{
    const timer=setTimeout(()=>{
      queues.delete(timer);
      if(!still.matches && !document.hidden) action();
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
    fracture.style.removeProperty("--glass-shard-page");
    for(const node of hands.querySelectorAll(".glass-hit")) node.remove();
  };
  const impactHand=(x,y,dx,dy,rotation,kind,mirrored=false,duration=760)=>{
    const hit=make("div","glass-hit glass-hit--"+kind+(mirrored?" is-mirrored":""));
    hit.style.setProperty("--slap-duration",duration+"ms");
    hit.style.left=x+"px";hit.style.top=y+"px";
    hit.style.setProperty("--entry-x",dx+"px");hit.style.setProperty("--entry-y",dy+"px");
    hit.style.setProperty("--slap-turn",rotation+"deg");
    const poseId=["fist","pound","grip"].includes(kind)?"#glass-fist":mirrored?"#glass-open-partner":"#glass-open";
    const soft=svg("glass-hit-soft",poseId);markDepth(soft,poseId==="#glass-fist"?"fist":mirrored?"partner":"open");
    hit.append(soft,svg("glass-hit-crisp",poseId));
    (["tap","pound","reach"].includes(kind)?hands:fracture).append(hit);
    later(duration+20,()=>hit.remove());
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
    const texture=stagedTexture;
    if(texture?.url) fracture.style.setProperty("--glass-shard-page","url("+JSON.stringify(texture.url)+")");
    fracture.style.setProperty("--shard-page-width",w+"px");fracture.style.setProperty("--shard-page-height",h+"px");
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
      n.style.setProperty("--shard-page-left",-w*lx/100+"px");n.style.setProperty("--shard-page-top",-h*ly/100+"px");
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
  const palette=(value)=>{
    ROOT.classList.toggle("is-glass-red",value);
    document.querySelectorAll("[data-glass-mode]").forEach(btn=>btn.setAttribute("aria-pressed",String(value)));
    positionLight();
  };
  let phase=0, phaseAt=0, wave=0, lockedPoint=null, hoverButton=null, hoverTimer=0, escapeControl=null;
  const obscured=new Set();
  let stagedTexture=null, textureScroll=0, textureToken=0;
  const obscure=(active)=>{
    if(active){
      for(const el of ROOT.querySelectorAll(".site-header,main,.footer")){
        if(!el.hasAttribute("inert")){el.inert=true;obscured.add(el);}
      }
    } else {
      for(const el of obscured)el.inert=false;
      obscured.clear();
    }
  };
  const prepareTexture=()=>{
    const capture=window.RizoGlassShards;
    if(!capture)return;
    const token=++textureToken, y=scrollY;
    const snapshot=capture.captureAsync ? capture.captureAsync({includePortrait:true})
      : Promise.resolve(capture.capture({includePortrait:true}));
    snapshot.then(result=>{
      if(token===textureToken && result?.url){stagedTexture=result;textureScroll=y;}
    }).catch(()=>{});
  };
  const phaseNames=["calm","angry","frenzy","trapped","shattered"];
  const enter=(value)=>{
    phase=value;phaseAt=performance.now();
    ROOT.dataset.glassPhase=phaseNames[value];
    document.querySelectorAll("[data-glass-mode]").forEach(btn=>btn.dataset.glassStage=String(value));
  };
  const endHoverKnocks=()=>{
    clearTimeout(hoverTimer);hoverTimer=0;hoverButton=null;
  };
  const hoverKnocks=(button)=>{
    if(!button || phase!==0 || still.matches || !fine.matches){endHoverKnocks();return;}
    if(button===hoverButton) return;
    endHoverKnocks();hoverButton=button;
    const beat=()=>{
      if(phase!==0 || hoverButton!==button || !button.matches(":hover") || document.hidden){endHoverKnocks();return;}
      const rect=button.getBoundingClientRect(), mirror=wave++%2===0;
      impactHand(clamp(rect.left+rect.width*.45+(mirror?-25:16),90,innerWidth-95),
        clamp(rect.top+rect.height*.35,110,innerHeight-74),mirror?64:-39,75,mirror?24:-21,"tap",mirror,485);
      hoverTimer=setTimeout(beat,900+noise()*360);
    };
    hoverTimer=setTimeout(beat,250);
  };
  const removeEscape=()=>{
    escapeControl?.remove();escapeControl=null;
  };
  const resetGlass=()=>{
    lockedPoint=null;wave=0;stagedTexture=null;++textureToken;
    for(const mark of stamps) mark.node.remove();
    stamps.length=0; pendingTouch=null;
    dismissCompanion();endHoverKnocks();removeEscape();
    obscure(false);resetFracture();ROOT.classList.remove("is-glass-broken","is-glass-aftermath","is-glass-dragging");
    palette(false);enter(0);
  };
  const trap=(x,y)=>{
    if(phase!==2 || still.matches) return;
    const w=innerWidth,h=innerHeight;
    x=clamp(x,w*.06,w*.94);y=clamp(y,h*.12,h*.88);
    lockedPoint={x,y};enter(3);knocking=true;positionLight();
    if(!stagedTexture || Math.abs(textureScroll-scrollY)>24) later(17,prepareTexture);
    hands.classList.add("is-knocking");fracture.classList.add("is-knocking");
    impactHand(x,y,0,32,-9,"trap",false,440);
    later(350,()=>{if(phase===3){enter(4);crackWeb(x,y,w,h);}});
    later(468,()=>{
      if(phase!==4) return;
      scatter(x,y,w,h);
      const restoreFocus=ROOT.contains(document.activeElement)&&document.activeElement!==ROOT;
      ROOT.classList.add("is-glass-broken");obscure(true);
      escapeControl=make("button","glass-restore");
      escapeControl.type="button";escapeControl.setAttribute("data-glass-clear","");
      escapeControl.textContent=document.querySelector("[data-glass-clear]")?.textContent?.trim()||"Clear glass";
      ROOT.append(escapeControl);if(restoreFocus)escapeControl.focus({preventScroll:true});
      impactHand(x,y,.02*w,.14*h,-8,"lunge",false,870);
    });
    later(1200,()=>{if(phase===4)impactHand(x,y,0,.19*h,11,"grip",false,3280);});
    later(4520,()=>{
      if(phase!==4) return;
      lockedPoint=null;ROOT.classList.add("is-glass-aftermath");
      stagedTexture=null;++textureToken;resetFracture();positionLight();
    });
  };
  const sendHand=(mode)=>{
    const options=mode===1 ? {reach:6,touch:3,step:1000} : {reach:10,touch:6,step:200};
    if(phase!==mode || still.matches) return;
    const age=performance.now()-phaseAt, w=innerWidth,h=innerHeight;
    if(mode===2&&age>=11000){trap(aimX,aimY);return;}
    const limit=fine.matches?options.reach:options.touch;
    if(hands.querySelectorAll(".glass-hit--reach").length<limit){
      const serial=wave++, sign=serial%2 ? 1 : -1, mirror=sign>0;
      const roll=noise();
      const chase=mode===2&&age>=4450&&serial%3===0;
      const range=Math.max(45,Math.min(h*.078,w*.20));
      const x=clamp(chase?aimX+(noise()-.5)*range*.55 : w*(.08+noise()*.84),w*.065,w*.935);
      const y=clamp(chase?aimY+(noise()-.5)*range*.42 : h*(.13+noise()*.73),h*.12,h*.88);
      const duration= mode===1? 1160+noise()*480: 1080+noise()*540;
      const moveIn=duration*.43;
      const swing=sign*(15+roll*52);
      impactHand(x,y,sign*w*(.11+noise()*.18),h*(noise()-.31)*.29,swing,"reach",mirror,duration);
      later(moveIn,()=>{
        if(phase!==mode)return;
        if(mode===1){
          markAt(x,y,{angle:swing,mirrored:mirror,old:serial%2===0,scale:.68+roll*.28});
        } else if(performance.now()-phaseAt>=5000 &&
                  Math.hypot(x-aimX,y-aimY)<range){
          trap(aimX,aimY);
        }
      });
    }
    const gap=mode===1?options.step+Math.max(0,1300-age)*.30+noise()*170:options.step;
    later(gap,()=>sendHand(mode));
  };
  const activate=(event,button)=>{
    if(!event.isTrusted || phase>1) return;
    if(phase===1 && performance.now()-phaseAt<1000) return;
    const target=phase+1;
    enter(target);endHoverKnocks();dismissCompanion();
    const r=button.getBoundingClientRect();
    if(event.detail && Number.isFinite(event.clientX)){
      aimX=event.clientX;aimY=event.clientY;
    } else {
      aimX=r.left+r.width/2;aimY=r.top+r.height/2;
    }
    if(target===2){
      for(const slam of hands.querySelectorAll(".glass-hit--pound")) slam.remove();
      palette(true);
      if(!still.matches){later(185,()=>sendHand(2));later(1100,prepareTexture);}
    } else if(!still.matches){
      const w=innerWidth,h=innerHeight;
      impactHand(clamp(aimX-.12*w,w*.22,w*.76),clamp(aimY-.12*h,h*.24,h*.65),30,106,-14,"pound",false,2800);
      later(400,()=>sendHand(1));
    }
  };
  const press=(x,y)=>{
    if(still.matches || phase>=3 || selection() || performance.now()-lastPress<145) return;
    lastPress=performance.now();
    markAt(x,y);
  };

  document.addEventListener("pointermove",updatePosition,{passive:true});
  document.addEventListener("pointermove",e=>{
    const grab=pendingTouch;
    if(!grab?.desktopDrag||grab.id!==e.pointerId||phase>=3)return;
    const dy=e.clientY-grab.y,dx=e.clientX-grab.x;
    if(!grab.dragged&&Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)*1.14){
      grab.dragged=true;ROOT.classList.add("is-glass-dragging");
      hands.classList.remove("is-pressing");
    }
    if(grab.dragged){e.preventDefault();window.scrollTo({top:Math.max(0,grab.lastScroll-dy),behavior:"instant"});}
  },{passive:false});
  document.addEventListener("pointerdown",e=>{
    if(still.matches || onControl(e.target) || e.button!==0) return;
    pendingTouch={id:e.pointerId,x:e.clientX,y:e.clientY,lastScroll,desktopDrag:e.pointerType==="mouse"&&!e.shiftKey};
    if(e.pointerType!=="touch"){updatePosition(e);hands.classList.add("is-pressing");}
    clearTimeout(pressTimer);
  },{passive:true});
  document.addEventListener("pointerup",e=>{
    const was=pendingTouch;
    pendingTouch=null;ROOT.classList.remove("is-glass-dragging");
    clearTimeout(pressTimer);
    pressTimer=setTimeout(()=>hands.classList.remove("is-pressing"),115);
    if(!was || was.dragged || was.id!==e.pointerId || onControl(e.target) || Math.abs(was.lastScroll-scrollY)>9) return;
    if(Math.hypot(was.x-e.clientX,was.y-e.clientY)>12) return;
    if(e.pointerType==="touch"){ aimX=e.clientX; aimY=e.clientY; positionLight();}
    press(e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener("pointercancel",()=>{pendingTouch=null;ROOT.classList.remove("is-glass-dragging");hands.classList.remove("is-pressing");},{passive:true});
  document.documentElement.addEventListener("pointerleave",hideHand);
  window.addEventListener("blur",hideHand);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){dismissCompanion();endHoverKnocks();if(phase>0&&!ROOT.classList.contains("is-glass-aftermath"))resetGlass();}});
  window.addEventListener("scroll",()=>{lastScroll=scrollY;setStampPositions();},{passive:true});
  document.addEventListener("click",e=>{
    const btn=e.target instanceof Element ? e.target.closest("[data-glass-mode],[data-glass-clear]") : null;
    if(!btn) return;
    e.preventDefault();
    if(btn.hasAttribute("data-glass-mode")) activate(e,btn);
    else {const fromAftermath=btn.classList.contains("glass-restore");resetGlass();if(fromAftermath)document.querySelector("[data-glass-mode]")?.focus({preventScroll:true});}
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&(stamps.length||phase>0)){const restoreFocus=phase===4;resetGlass();if(restoreFocus)document.querySelector("[data-glass-mode]")?.focus({preventScroll:true});}
  });
  still.addEventListener("change",()=>{ if(still.matches){resetGlass();hands.classList.remove("is-present","is-pressing");} });
  window.addEventListener("resize",()=>{handWidth=clamp(innerWidth*.225,168,362);setStampPositions();applyPose();},{passive:true});
  enter(0);
  if(fine.matches && !still.matches){hands.classList.add("is-present");applyPose();}
})();
