import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,relative} from 'node:path';
const root=resolve(import.meta.dirname,'..');
function expand(path,stack=[]){const full=resolve(root,path);if(!relative(root,full).startsWith('src/')||stack.includes(full))throw Error('Invalid include '+path);return readFileSync(full,'utf8').replace(/@@SEIS_INCLUDE:([^@]+)@@/g,(_,p)=>expand(p,[...stack,full]));}
const html=expand('src/index.template.html');const target=resolve(root,'index.html');if(process.argv.includes('--check')){if(readFileSync(target,'utf8')!==html)throw Error('Standalone HTML is stale; run node scripts/build.mjs');console.log('Standalone bundle is reproducible');}else writeFileSync(target,html);
