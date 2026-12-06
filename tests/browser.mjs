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
 const load=async (text,ok)=>{
   await page.evaluate(()=>{window.__projectLoadResult=null;document.addEventListener('seismodel-project-load',e=>{window.__projectLoadResult=e.detail},{once:true});});
   await page.locator('#file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(text)});
   await page.waitForFunction(()=>window.__projectLoadResult!==null);
   const result=await page.evaluate(()=>({result:window.__projectLoadResult,status:document.getElementById('status').textContent}));
   assert.equal(result.result.ok,ok,JSON.stringify(result));
   console.log('Project load:',JSON.stringify(result));
 };
 await load('{"layers":[]}',false);
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 await load(saved,true);
 assert(await page.evaluate(()=>liveDirty&&!D));
 await generate();
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 const legacy=JSON.parse(saved);delete legacy.elasticMode;delete legacy.convertedInterfaces;await load(JSON.stringify(legacy),true);await generate();
 assert.deepEqual(await page.evaluate(()=>Array.from(D.arr)),baseline.arr);
 // Export actual application writer bytes, independently read by Python.
 await mkdir('test-output',{recursive:true});
 const fixtures=await page.evaluate(()=>{const bytes=parts=>new Blob(parts).arrayBuffer().then(b=>Array.from(new Uint8Array(b)));return Promise.all([bytes(numpyParts(D)),bytes(parquetParts(D,'seismic')),bytes([traceFile(D,false,'seismic',true)])]);});
 for(const [i,name] of ['model.npy','model.parquet','model.sgy'].entries())await writeFile('test-output/'+name,Buffer.from(fixtures[i]));
 await writeFile('test-output/expected.json',JSON.stringify(await page.evaluate(()=>({c:D.c,arr:Array.from(D.arr)}))));
 const benchmark=await page.evaluate(async()=>{const c=D.c,n=Math.min(D.n,32),t=performance.now();traceBlock(c,0,n);const cpuMs=performance.now()-t;const start=performance.now();const gpu=await studioGPUConvolve(new Float32Array([1,2,3]),new Float32Array([2,-1]));return {traces:n,cpuMs,gpuMs:performance.now()-start,backend:gpu.backend,result:Array.from(gpu.data)};});
 assert(benchmark.result.every((v,i)=>Math.abs(v-[2,3,4,-3][i])<1e-5));
 await writeFile('test-output/benchmark.json',JSON.stringify(benchmark,null,2));console.log(benchmark);
 // Depth-domain and multi-row-group fixture; bounded moderate-size stress case.
 await page.evaluate(()=>{const set=(k,v)=>document.getElementById(k).value=v;set('dim','3D');set('lx',760);set('ly',950);set('dx',40);set('dy',50);set('domain','Depth');set('dz',5);set('cpuThreads','all');});
 await generate();
 const depth=await page.evaluate(()=>({c:D.c,arr:Array.from(D.arr)}));
 assert.equal(depth.c.domain,'Depth');assert.equal(depth.c.nx*depth.c.ny,400);assert(depth.arr.length>65536);assert(depth.arr.every(Number.isFinite));
 const depthFiles=await page.evaluate(()=>{const bytes=parts=>new Blob(parts).arrayBuffer().then(b=>Array.from(new Uint8Array(b)));return Promise.all([bytes(numpyParts(D)),bytes(parquetParts(D,'seismic')),bytes([traceFile(D,false,'seismic',true)])]);});
 for(const [i,name] of ['depth.npy','depth.parquet','depth.sgy'].entries())await writeFile('test-output/'+name,Buffer.from(depthFiles[i]));
 await writeFile('test-output/depth-expected.json',JSON.stringify(depth));
 const budgetChecks=await page.evaluate(()=>{const gib=1073741824;return {reject:!studioVolumeBudget({nx:1000,ny:1000,nout:1,domain:'Time',ns:2000},2*gib,0,true).allowed,accept:studioVolumeBudget(D.c,2*gib,0,true).allowed};});
 assert.deepEqual(budgetChecks,{reject:true,accept:true});
 console.log('Depth and bounded stress fixture:',depth.arr.length,'samples');
 // New isolated prestack panel and fluid substitution integration.
 await page.evaluate(()=>{document.getElementById('water').value='0';document.getElementById('geoMode').value='seismic';document.getElementById('lx').value='80';document.getElementById('ly').value='100';});
 await generate();
 await page.evaluate(()=>document.getElementById('pre46Run').click());
 assert.match(await page.locator('#pre46Status').textContent(),/^PP angle gather/);
 await page.evaluate(()=>document.getElementById('pre46Fit').click());
 assert.match(await page.locator('#pre46Status').textContent(),/^PP AVA fit/);
 await page.evaluate(()=>{document.getElementById('pre46Mode').value='PS';document.getElementById('pre46Axis').value='offset';document.getElementById('pre46Max').value='400';document.getElementById('pre46Run').click();});
 assert.match(await page.locator('#pre46Status').textContent(),/^PS offset gather/);
 await page.evaluate(()=>document.getElementById('pre46FluidRun').click());
 assert.match(await page.locator('#pre46FluidStatus').textContent(),/^Vp /);
 assert.deepEqual(errors,[]);
 console.log('Browser regression passed');
}catch(err){await mkdir('test-output',{recursive:true});const diagnostics=await page.evaluate(()=>({status:document.getElementById('status')?.textContent,liveDirty:typeof liveDirty==='undefined'?null:liveDirty,busy:typeof busy==='undefined'?null:busy,projectLoad:window.__projectLoadResult})).catch(e=>({error:e.message}));await writeFile('test-output/browser-failure.json',JSON.stringify({error:err.stack,diagnostics,pageErrors:errors},null,2));console.error(diagnostics,errors);await page.screenshot({path:'test-output/browser-failure.png',fullPage:true}).catch(()=>{});throw err;}finally{await browser.close();await new Promise(r=>server.close(r));}
