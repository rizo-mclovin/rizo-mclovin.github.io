// Run "node tools/standalone.cjs" after editing dist/. No dependencies.
const fs = require('node:fs');
const path = require('node:path');
const parent = path.resolve(__dirname,'..');
const src = path.join(parent,'dist');
const read = name => fs.readFileSync(path.join(src,name),'utf8');
const mime = {'.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
function embed(name) {
  const type = mime[path.extname(name)];
  if (!type) throw new Error('Unsupported asset '+ name);
  return 'data:'+type+';base64,'+fs.readFileSync(path.join(src,name)).toString('base64');
}
const scripts = [];
const licenses = ['vendor/CREDITS.txt','vendor/THREE-LICENSE.txt','assets/fonts/WORK-SANS-OFL.txt','assets/fonts/INTER-OFL.txt']
  .map(file => file+'\n\n'+read(file)).join('\n\n');
const html = read('index.html')
  .replace(/^[ \t]*<link rel="preload"[^>]*>\s*\n/gm,'')
  .replace(/(href|src)="\.\/(assets\/[^"]+\.(?:svg|webp|woff2))"/g,(_,key,file)=>key+'="'+embed(file)+'"')
  .replace(/<link rel="stylesheet" href="\.\/([^"]+)">/g,(_,file)=>{
    const css = read(file).replace(/url\("\.\/(assets\/[^"]+)"\)/g,(_,asset)=>'url("'+embed(asset)+'")');
    if (/<\/style/i.test(css)) throw new Error('Unsafe CSS terminator '+file);
    return '<style>\n'+css+'\n</style>';
  })
  .replace(/^[ \t]*<script src="\.\/([^"]+)" defer><\/script>\s*\n/gm,(_,file)=>{
    const body = read(file).replace(/<\/script/gi,'<\\/script');
    scripts.push('<script>\n'+body+'\n</script>');
    return '';
  })
  .replace('</body>',()=>'<script type="text/plain" id="third-party-notices">\n'+licenses+'\n</script>\n'+scripts.join('\n')+'\n</body>');
if (scripts.length!==6 || /(?:src|href)="\.\/|url\(["']?\.\//.test(html))
  throw new Error('Some dependencies could not be inlined');
const out = path.join(parent,'Rizo Portfolio.html');
fs.writeFileSync(out,html);
console.log('Built',out,fs.statSync(out).size,'bytes');
