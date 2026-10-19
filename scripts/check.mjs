import {readdir,readFile,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const files=['package-local.mjs','preview.mjs'];
for(const dir of ['dist','tests','scripts']){
  for(const name of await readdir(path.join(root,dir))){
    if(/\.(?:js|mjs|cjs)$/.test(name))files.push(`${dir}/${name}`);
  }
}
for(const file of files){
  const result=spawnSync(process.execPath,['--check',file],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(`Syntax check failed: ${file}`);
}
const html=await readFile(path.join(root,'dist/index.html'),'utf8');
for(const [,asset] of html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css|jpg|png|svg))"/g)){
  if(!/^(?:https?:|data:)/.test(asset))await access(path.join(root,'dist',asset));
}
const {version}=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const displayVersion=version.split('.').slice(0,2).join('.');
if(!html.includes(`v${displayVersion}`))throw new Error('Page and package versions do not match');
console.log(`Checked ${files.length} JavaScript files, page assets and version v${version}.`);
