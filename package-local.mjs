import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
if(!/^\d+\.\d+\.\d+$/.test(version))throw new Error('Expected a stable semantic version');
async function asset(relative,encoding){
  const file=path.resolve(dist,relative);
  if(!file.startsWith(dist+path.sep))throw new Error(`Asset outside dist: ${relative}`);
  return fs.readFile(file,encoding);
}
let html=await asset('index.html','utf8');
const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
const scripts=[...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)];
if(!styles.length||!scripts.length)throw new Error('No styles or deferred scripts found');
for(const [tag,file] of styles){
  // The downloadable edition uses system fonts and makes no font request.
  const css=(await asset(file,'utf8')).replace(/^@import[^\n]*(?:\n|$)/gm,'');
  html=html.replace(tag,()=>`<style>\n${css}\n</style>`);
}
const favicon=(await asset('assets/favicon.svg')).toString('base64');
html=html.replace('<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">',
  ()=>`<link rel="icon" href="data:image/svg+xml;base64,${favicon}">`);
const earth=(await asset('assets/earth.jpg')).toString('base64');
html=html.replace('src="assets/earth.jpg"',()=>`src="data:image/jpeg;base64,${earth}"`);
let embedded='';
for(const [tag,file] of scripts){
  const code=await asset(file,'utf8');
  new vm.Script(code,{filename:file});
  if(/<\/script/i.test(code))throw new Error(`Unescaped HTML script terminator in ${file}`);
  html=html.replace(tag,'');
  embedded+=`<script>\n${code}\n</script>\n`;
}
html=html.replace('</body>',()=>embedded+'</body>');
if(/<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"|@import\b/i.test(html)){
  throw new Error('External script, stylesheet or font import remains in the standalone build');
}
if(!html.includes('data:image/jpeg;base64,')||!html.includes('data:image/svg+xml;base64,')){
  throw new Error('Required images were not embedded');
}
if([...html.matchAll(/<script>/g)].length!==scripts.length)throw new Error('Embedded script count differs from source');
const directory=path.join(root,'release');
await fs.mkdir(directory,{recursive:true});
const output=path.join(directory,`deep-time-atlas-v${version}.html`);
await fs.writeFile(output,html,'utf8');
// Keep the user's existing local bookmark working; neither generated copy is tracked.
await fs.writeFile(path.join(root,'时间纪.html'),html,'utf8');
console.log(`Built v${version}: ${scripts.length} scripts, ${styles.length} stylesheets, embedded images.`);
console.log(output);
