import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {mkdir,writeFile} from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url));
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({acceptDownloads:true});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/static.cloudflareinsights.com/**',r=>r.abort());
const idle=()=>page.waitForFunction(()=>!busy&&!!D&&!liveDirty,undefined,{timeout:120000});
const generate=async()=>{await page.evaluate(()=>{document.getElementById('run').click()});await idle();};
try{
 await page.goto('http://127.0.0.1:'+server.address().port);
 await idle();
 await page.evaluate(()=>{const set=(k,v)=>document.getElementById(k).value=v;document.getElementById('liveUpdate').checked=false;set('dim','3D');set('lx',80);set('ly',100);set('dx',40);set('dy',50);set('domain','Time');set('ns',256);set('dt',4);set('cpuThreads','1');});
 await generate();
 const baseline=await page.evaluate(()=>({c:D.c,arr:Array.from(D.arr)}));
 assert.equal(baseline.arr.length,9*256);assert(baseline.arr.every(Number.isFinite));
 await page.evaluate(()=>{document.getElementById('cpuThreads').value='all'});await generate();
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 // Actual cancellation handler and recovery. Start and cancel in the same event turn.
 await page.evaluate(()=>{document.getElementById('run').click();document.getElementById('studioCancelModel').click();});
 await page.waitForFunction(()=>!busy);
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 await generate();
 // Save, malformed load, valid legacy-style reload.
 const saved=await page.evaluate(()=>JSON.stringify({...D.c,importGrid:undefined}));
 const load=async text=>{await page.locator('#file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(text)});};
 await load('{"layers":[]}');await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Project load error'));
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 await load(saved);await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Project loaded'));await generate();
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 const legacy=JSON.parse(saved);delete legacy.elasticMode;delete legacy.convertedInterfaces;await load(JSON.stringify(legacy));await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Project loaded'));await generate();
 // Export actual application writer bytes, independently read by Python.
 await mkdir('test-output',{recursive:true});
 const fixtures=await page.evaluate(()=>{const bytes=parts=>new Blob(parts).arrayBuffer().then(b=>Array.from(new Uint8Array(b)));return Promise.all([bytes(numpyParts(D)),bytes(parquetParts(D,'seismic')),bytes([traceFile(D,false,'seismic',true)])]);});
 for(const [i,name] of ['model.npy','model.parquet','model.sgy'].entries())await writeFile('test-output/'+name,Buffer.from(fixtures[i]));
 await writeFile('test-output/expected.json',JSON.stringify(await page.evaluate(()=>({c:D.c,arr:Array.from(D.arr)}))));
 const benchmark=await page.evaluate(async()=>{const c=D.c,n=Math.min(D.n,32),t=performance.now();traceBlock(c,0,n);const cpuMs=performance.now()-t;const start=performance.now();const gpu=await studioGPUConvolve(new Float32Array([1,2,3]),new Float32Array([2,-1]));return {traces:n,cpuMs,gpuMs:performance.now()-start,backend:gpu.backend,result:Array.from(gpu.data)};});
 assert(benchmark.result.every((v,i)=>Math.abs(v-[2,3,4,-3][i])<1e-5));
 await writeFile('test-output/benchmark.json',JSON.stringify(benchmark,null,2));console.log(benchmark);
 assert.deepEqual(errors,[]);
 console.log('Browser regression passed');
}finally{await browser.close();await new Promise(r=>server.close(r));}
