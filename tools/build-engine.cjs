// Build a pinned browser dependency with a classic-script entry point for local previews.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const esbuild = require('esbuild');
if (!process.argv[2]) throw Error('Usage: node tools/build-engine.cjs /path/to/glassHandScene.DDgK42Ke.js');
const source = fs.readFileSync(process.argv[2],'utf8');
process.chdir(__dirname);
if (createHash('sha256').update(source).digest('hex')!=='ba562e10505596c3826e00103df3e7166f56b1d336c1125c4073e6c9d7d97946') throw Error('Unexpected scene module');
if(require('three').REVISION!=='185')throw Error('Unexpected renderer revision');
const imports = `import {
   Vector2 as e, BufferAttribute as t, OrthographicCamera as n, UnsignedByteType as r,
   GLSL3 as i, LinearFilter as a, RawShaderMaterial as o, Scene as s, RGBAFormat as c,
   HalfFloatType as l, WebGLRenderTarget as u, Vector3 as d, Mesh as f,
   BufferGeometry as p, Texture as m, Vector4 as h, WebGLRenderer as g
} from 'three';`;
let adapted = imports+'\n'+source.slice(source.indexOf('var _='));
function spliceOnce(find,replacement){
 if(adapted.split(find).length!==2)throw Error('Unmatched '+find);
 adapted=adapted.replace(find,()=>replacement);
}
// Keep the same joint motion and interaction controller for the 2D backup.
spliceOnce('function Qn(e,t,{dragScroll:n}={}){let r=ct(t),',
  'function Qn(e,t,{dragScroll:n,makeRenderer=ct,feedback}={}){let r=makeRenderer(t),');
// Pass contact coordinates from the simulation. Disable the stock motor pulses
// only when the portfolio manages vibration, so one impact has a single owner.
spliceOnce('u=$t({reducedMotion:c})','u=$t({reducedMotion:c,vibrator:feedback?null:undefined})');
spliceOnce('function te(e){e===`pound`?',`
  function te(e,force){
    feedback?.hit(e,f.state.x,f.state.y,force);
    e==="pound"?`);
spliceOnce('n(`slam`,1)','n("slam",1,e.x,e.y)');
spliceOnce('n(`frenzy`,.6)','n("frenzy",.6,e.x,e.y)');
spliceOnce('function W(e,t){u.shake(', 'function W(e,t,x,y){feedback?.hit(e,x,y,t);u.shake(');
spliceOnce('u.pulse(Kt.impactPulse)', 'u.pulse(Kt.impactPulse),feedback?.hit("shatter",g.trapPoint.x,g.trapPoint.y,1)');
// A normal press uses the actual distance between skin and glass. The other
// hands already report impact events. Keep a single pose calculation per frame.
spliceOnce('B.liveliness=o.liveliness,d.pose(B)}function ce',`
  B.liveliness=o.liveliness,contactPose(d.pose(B),o,t.stage)}
  function contactPose(rig,pose,stage) {
    if (feedback?.armed && feedback.contact(rig.contact,pose.x,pose.y,pose.press,stage))
      u.shake(1.85);
    return rig;
  }
  function ce`);
spliceOnce('let n=await vn({root:e,page:i,','let n=r.domOnly?null:await vn({root:e,page:i,');
spliceOnce('n.textContent=`Preparing the glass`', 'n.textContent=document.documentElement.lang==="ru"?"Готовим стекло":"Preparing the glass"');
// Rasterize a same-origin portrait alongside the dynamically translated layout.
// WebGL2 immutable textures cannot be resized by texSubImage2D.
spliceOnce('l.image=e,l.needsUpdate=!0,n.initTexture(l)',
  'l.image&&(l.image.width!==e.width||l.image.height!==e.height)&&l.dispose(),l.image=e,l.needsUpdate=!0,n.initTexture(l)');
spliceOnce('let r=await hn(t);', 'if(location.protocol==="file:"&&document.querySelector(\'link[rel="stylesheet"]\'))return null;let r=await hn(t);');
spliceOnce('u=We(t,a,c,!0);','u=We(t,a,c,!0);e.rizoPrepareSnapshot?.(t,u);');
spliceOnce('p.append(u),f.append(p)', 'p.dataset.renderer="webgl",p.append(u),f.append(p)');
spliceOnce('d.className=document.documentElement.className;', 'd.setAttribute("lang",document.documentElement.lang);d.className=document.documentElement.className;');
spliceOnce('window,`resize`,()=>{G(),q(),clearTimeout(x)', 'window,`resize`,()=>{un=null,G(),q(),clearTimeout(x)');
spliceOnce('return Y(),()=>{J(),e.classList.remove(`glass-hand--live`)}', `
 const stop=()=>{J();e.classList.remove('glass-hand--live')};
 stop.refreshPage=()=>{
    if(_.signal.aborted||!['calm','angry','frenzy'].includes(m.stage))return;
    un=null;
    g.dropRaster();
    if(v)g.preload();else Y();
 };
 stop.hasPage=()=>r.canShatter;
 Y();return stop;`);
// Keep keyboard, language, focus and regular pointer interactions in sync.
spliceOnce('selector:t=`.glass-hand__button, button`','selector:t=`.glass-hand__button, button:not([data-feedback]), summary`');
spliceOnce('e.querySelectorAll(`.glass-hand__button, button`)','e.querySelectorAll(`.glass-hand__button, button:not([data-feedback])`)');
spliceOnce('fe()&&f.down(e.clientX,e.clientY)','fe()&&!e.target.closest?.("[data-feedback]")&&f.down(e.clientX,e.clientY)');
spliceOnce('r.setPageRaster(n),','r.setPageRaster(n),e.dataset.shards=n?"webgl":"dom",');
const banner=`/*! Glass Hand · Simone Andreotti · https://lab.simone-dev.com/glass-hand/
 * Scene DDgK42Ke, adapted for local Rizo Portfolio. See CREDITS.txt.
 * Includes Three.js r185 © 2010-2026 three.js authors, MIT. See THREE-LICENSE.txt. */`;
esbuild.buildSync({absWorkingDir:__dirname,stdin:{contents:adapted,resolveDir:process.cwd(),sourcefile:'glassHandScene.DDgK42Ke.js'},outfile:'../dist/vendor/glass-engine.js',bundle:true,target:'es2021',minify:true,charset:'utf8',banner:{js:banner},format:'iife',platform:'browser',globalName:'RizoGlassEngine',legalComments:'eof'});
