import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
function git(args){
  const result=spawnSync('git',args,{cwd:root,encoding:'utf8'});
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(result.stderr.trim()||`git ${args[0]} failed`);
  return result.stdout.trim();
}
git(['rev-parse','--verify','HEAD']);
if(git(['status','--porcelain','--untracked-files=normal'])){
  throw new Error('Commit the source changes before packaging a release. Generated downloads are ignored.');
}
const {version}=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
await import('../package-local.mjs');
const directory=path.join(root,'release'),base=`deep-time-atlas-v${version}`;
await mkdir(directory,{recursive:true});
git(['archive','--format=zip',`--prefix=${base}/`,`--output=${path.join(directory,base+'.zip')}`,
  `--add-file=${path.join(directory,base+'.html')}`,'HEAD']);
const sums=[];
for(const file of [`${base}.html`,`${base}.zip`]){
  sums.push(`${createHash('sha256').update(await readFile(path.join(directory,file))).digest('hex')}  ${file}`);
}
await writeFile(path.join(directory,'SHA256SUMS.txt'),sums.join('\n')+'\n','utf8');
console.log(`Release v${version} packaged from ${git(['rev-parse','HEAD'])}.`);
console.log('Downloads: '+directory);
