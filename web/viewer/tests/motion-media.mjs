import assert from'node:assert/strict';import{readFile,writeFile,readdir,stat}from'node:fs/promises';import{createServer}from'node:http';import{createRequire}from'node:module';import{resolve}from'node:path';import{createHash}from'node:crypto';
const require=createRequire(new URL('../../../frontend/package.json',import.meta.url));const{chromium}=require('@playwright/test');const out=resolve('../evidence/motion');let bytes;
const server=createServer((q,r)=>{if(q.url==='/clip'){r.setHeader('Content-Type','video/webm');r.setHeader('Accept-Ranges','bytes');const m=q.headers.range?.match(/bytes=(\d+)-(\d*)/);if(m){const start=Number(m[1]),end=m[2]?Number(m[2]):bytes.length-1;r.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':end-start+1});r.end(bytes.subarray(start,end+1))}else{r.setHeader('Content-Length',bytes.length);r.end(bytes)}}else{r.setHeader('Content-Type','text/html');r.end('<video src="/clip" muted></video>')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch();const report={clips:[],stills:[]};
try{
 for(const name of['clip-before.webm','clip.webm']){
  bytes=await readFile(resolve(out,name));const page=await b.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&Number.isFinite(v.duration)},{},{timeout:15000});
  const meta=await page.evaluate(()=>{const v=document.querySelector('video');return{width:v.videoWidth,height:v.videoHeight,duration:v.duration}});
  assert.equal(meta.width,1440);assert.equal(meta.height,900);assert(meta.duration>=15&&meta.duration<=25);
  report.clips.push({path:name,...meta,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});await page.close();
 }
 for(const name of['desktop-dark.png','phone-light.png','short-dark.png']){const raw=await readFile(resolve(out,name));assert.equal(raw.subarray(1,4).toString(),'PNG');report.stills.push({path:name,bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex')})}
 report.mediaBytes=[...report.clips,...report.stills].reduce((sum,item)=>sum+item.bytes,0);assert(report.mediaBytes<=5*1024*1024,'clips and stills exceed 5 MiB');
 for(const clip of report.clips){const frames=JSON.parse(await readFile(resolve(out,clip.path+'-all-frames.json'),'utf8'));assert.equal(frames.name,clip.path);assert(frames.decodedFrames>=375&&frames.decodedFrames<=625);assert.equal(frames.sheets.length,Math.ceil(frames.decodedFrames/64));}
 assert.notEqual(report.clips[0].sha256,report.clips[1].sha256);assert((await readFile('../evidence/motion/visual-review.md','utf8')).includes('Fixed once'));
 await writeFile(resolve(out,'media.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await b.close();await new Promise(r=>server.close(r))}
