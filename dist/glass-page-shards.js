/* Original viewport texture: a bounded Canvas2D paint of this portfolio's visible
 * content. No DOM cloning, foreignObject, network reads or external images. */
(() => {
  "use strict";
  const capPixels=1450000, capTexts=300, roots=".site-header,main,.footer";
  const visible=(r,w,h)=>r.width>0 && r.height>0 && r.right>0 && r.bottom>0 && r.left<w && r.top<h;
  const px=v=>Number.parseFloat(v)||0;
  function paintPortrait(ctx,w,h){
    const img=document.querySelector(".portrait img");
    if(!img?.complete || !img.naturalWidth) return;
    const source=new URL(img.currentSrc||img.src,location.href);
    if(source.origin!==location.origin || !source.pathname.endsWith("/assets/portrait.webp")) return;
    const r=img.getBoundingClientRect(), p=getComputedStyle(img.parentElement);
    if(!visible(r,w,h) || r.width>900 || r.height>900) return;
    const cut=document.createElement("canvas");
    cut.width=Math.ceil(r.width);cut.height=Math.ceil(r.height);
    const c=cut.getContext("2d");
    if(!c) return;
    c.drawImage(img,0,0,cut.width,cut.height);
    c.globalCompositeOperation="destination-in";
    c.save();
    c.translate(cut.width*.5,cut.height*.49);
    c.scale(cut.width*.48,cut.height*.49);
    const fade=c.createRadialGradient(0,0,.46,0,0,1);
    fade.addColorStop(0,"#fff");fade.addColorStop(.62,"#fffd");
    fade.addColorStop(.84,"#fff5");fade.addColorStop(1,"#fff0");
    c.fillStyle=fade;c.fillRect(-1.1,-1.1,2.2,2.2);c.restore();
    ctx.save();
    ctx.globalAlpha=Number(p.opacity)||.66;
    ctx.globalCompositeOperation="multiply";
    ctx.drawImage(cut,r.left,r.top,r.width,r.height);
    ctx.restore();
  }
  function paintLight(ctx,w,h,red) {
    ctx.fillStyle=red?"#8d0b1e":"#e5e9ea";ctx.fillRect(0,0,w,h);
    const base=ctx.createLinearGradient(0,0,0,h);
    base.addColorStop(0,red?"#a61024":"#f1f3f2");
    base.addColorStop(1,red?"#630816":"#d9dfe0");
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    const r=red?document.querySelector(".glass-light")?.getBoundingClientRect():null;
    const cx=r?.width?r.left+r.width/2:w*.52,cy=r?.height?r.top+r.height/2:h*.50;
    if(red && cx>-w*.25 && cx<w*1.25 && cy>-h*.25 && cy<h*1.25){
      const light=ctx.createRadialGradient(cx,cy,2,cx,cy,Math.min(210,w*.36));
      light.addColorStop(0,"#fff1e3");light.addColorStop(.2,"#fbbbaf");
      light.addColorStop(.55,"#dd3645b9");light.addColorStop(1,"#bd0b2300");
      ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
    }
  }
  function paintStructure(ctx,w,h) {
    const panels=document.querySelectorAll(".site-header,.instruction,.panel,.columns article,.project-list details,.footer,.action");
    for(const el of panels){
      const r=el.getBoundingClientRect();
      if(!visible(r,w,h)) continue;
      const c=getComputedStyle(el), bg=c.backgroundColor;
      if(bg && bg!=="transparent" && bg!=="rgba(0, 0, 0, 0)"){
        ctx.fillStyle=bg;ctx.fillRect(r.left,r.top,r.width,r.height);
      }
      for(const [edge,l,t,ew,eh] of [
        ["Top",r.left,r.top,r.width,px(c.borderTopWidth)],
        ["Bottom",r.left,r.bottom-px(c.borderBottomWidth),r.width,px(c.borderBottomWidth)],
        ["Left",r.left,r.top,px(c.borderLeftWidth),r.height],
        ["Right",r.right-px(c.borderRightWidth),r.top,px(c.borderRightWidth),r.height]
      ]){
        if(ew<=0 || eh<=0 || c["border"+edge+"Style"]==="none") continue;
        ctx.fillStyle=c["border"+edge+"Color"];
        ctx.fillRect(l,t,ew,eh);
      }
    }
  }
  function paintText(ctx,w,h){
    const range=document.createRange();
    let painted=0;
    for(const root of document.querySelectorAll(roots)){
      const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      for(let node=walk.nextNode();node && painted<capTexts;node=walk.nextNode()){
        const raw=node.nodeValue, owner=node.parentElement;
        if(!raw?.trim() || !owner || owner.closest("[hidden],svg,.index[aria-hidden],.skip")) continue;
        const c=getComputedStyle(owner);
        if(c.display==="none" || c.visibility!=="visible" || px(c.opacity)===0) continue;
        range.selectNodeContents(node);
        const rects=Array.from(range.getClientRects()).filter(r=>r.width>0 && r.height>0);
        if(!rects.some(r=>visible(r,w,h))) continue;
        const transform=s=>{
          if(c.textTransform==="uppercase") return s.toLocaleUpperCase(document.documentElement.lang);
          if(c.textTransform==="lowercase") return s.toLocaleLowerCase(document.documentElement.lang);
          return s;
        };
        ctx.font=[c.fontStyle,c.fontWeight,c.fontSize,c.fontFamily].join(" ");
        ctx.textBaseline="alphabetic";
        ctx.direction=c.direction;
        ctx.textAlign="left";
        ctx.fillStyle=c.color;
        if("letterSpacing" in ctx) ctx.letterSpacing=c.letterSpacing==="normal"?"0px":c.letterSpacing;
        const metrics=ctx.measureText("Hg");
        const ascent=metrics.fontBoundingBoxAscent || px(c.fontSize)*.77;
        const descent=metrics.fontBoundingBoxDescent || px(c.fontSize)*.23;
        const draw=(text,r)=>{
          if(!text || !visible(r,w,h)) return;
          ctx.fillText(transform(text),r.left,r.top+(r.height+ascent-descent)*.5);
          painted++;
        };
        if(rects.length===1){
          const start=raw.search(/\S/), end=raw.search(/\s*$/);
          range.setStart(node,start);range.setEnd(node,end);
          draw(raw.slice(start,end).replace(/\s+/g," "),range.getBoundingClientRect());continue;
        }
        // Real ranges give the browser's wrap positions instead of guessing widths.
        let line=null,count=0;
        for(const token of raw.matchAll(/\S+/g)){
          if(count++>=180 || painted>=capTexts) break;
          range.setStart(node,token.index);range.setEnd(node,token.index+token[0].length);
          const r=range.getBoundingClientRect();
          if(line && Math.abs(line.rect.top-r.top)<2) line.words.push(token[0]);
          else {
            if(line) draw(line.words.join(" "),line.rect);
            line={rect:r,words:[token[0]]};
          }
        }
        if(line) draw(line.words.join(" "),line.rect);
      }
    }
  }
  const valid=url=>typeof url==="string" && /^data:image\/(webp|png|jpeg);base64,/.test(url);
  function surface({includePortrait=true}={}){
    const w=innerWidth,h=innerHeight;
    if(!w || !h) return null;
    const scale=Math.min(1.15,devicePixelRatio||1,1440/w,1440/h,Math.sqrt(capPixels/(w*h)));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx) return null;
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    paintLight(ctx,w,h,document.body.classList.contains("is-glass-red"));
    if(includePortrait) paintPortrait(ctx,w,h);
    paintStructure(ctx,w,h);paintText(ctx,w,h);
    return {canvas,width:w,height:h};
  }
  window.RizoGlassShards={
    capture(options){
      try {
        const view=surface(options);
        if(!view) return null;
        const url=view.canvas.toDataURL("image/webp",.85);
        return valid(url)?{url,width:view.width,height:view.height}:null;
      } catch {return null;}
    },
    captureAsync(options){
      return new Promise(resolve=>{
        try {
          const view=surface(options);
          if(!view || !view.canvas.toBlob) {resolve(null);return;}
          view.canvas.toBlob(blob=>{
            if(!blob){resolve(null);return;}
            const reader=new FileReader();
            reader.onload=()=>resolve(valid(reader.result)?{url:reader.result,width:view.width,height:view.height}:null);
            reader.onerror=()=>resolve(null);
            reader.onabort=()=>resolve(null);
            reader.readAsDataURL(blob);
          },"image/webp",.85);
        } catch { resolve(null); }
      });
    }
  };
})();
