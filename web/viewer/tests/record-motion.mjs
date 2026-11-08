// Reproduce the twenty-second scrub / playback / local analysis sequence.
import {createServer}from'node:http';import{readFile,mkdir,writeFile}from'node:fs/promises';import{createRequire}from'node:module';import{resolve}from'node:path';import{execFileSync}from'node:child_process';
const require=createRequire(new URL('../../../frontend/package.json',import.meta.url));const{chromium}=require('@playwright/test');
const out=resolve('../evidence/motion');const scratch=resolve('../video-scratch');await mkdir(scratch,{recursive:true});
const pages=new Map(await Promise.all(['index.html','analyze.html'].map(async n=>['/'+n,await readFile('web/home/dist/'+n)])));
const server=createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(pages.get(q.url.split('#')[0])??'')});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const b=await chromium.launch({headless:true});const context=await b.newContext({viewport:{width:1440,height:900},colorScheme:'dark',recordVideo:{dir:scratch,size:{width:1440,height:900}}});const p=await context.newPage();const video=p.video();const started=Date.now();
const fixture=await readFile('web/viewer/tests/fixtures/river-engine.pgn','utf8');const name=process.argv[2]??'clip.webm';
try{
 await p.goto(origin+'/index.html#game=black-marlin&ply=20');const v=p.locator('rungine-viewer');await v.locator('[data-ply="20"]').waitFor();await v.evaluate((e,g)=>{e.pgn=g;e.ply=20},fixture);await v.locator('.graph').waitFor();await p.waitForTimeout(600);
 const box=await v.locator('#seek').boundingBox();await p.mouse.move(box.x+box.width*.2,box.y+box.height/2);await p.mouse.down();for(let i=0;i<80;i++){await p.mouse.move(box.x+8+(box.width-16)*(.2+.55*Math.sin(i/35)),box.y+box.height/2);await p.waitForTimeout(35)}await p.mouse.up();
 await v.evaluate(e=>e.ply=18);await v.getByRole('button',{name:'Play',exact:true}).click();await p.waitForTimeout(5200);await v.getByRole('button',{name:'Pause',exact:true}).click();
 await p.locator('#destination').click();await p.locator('#engine[data-fen]').waitFor({timeout:12000});await v.evaluate((e,g)=>{e.pgn=g;e.ply=40},fixture);await v.locator('[data-ghost]').waitFor();
 await p.waitForTimeout(Math.max(0,20200-(Date.now()-started)));
 if(name==='clip.webm')await p.screenshot({path:resolve(out,'desktop-dark.png')});
 await context.close();
 // Keep the original recording in scratch and encode the retained copy to fit the media budget.
 execFileSync('/work/cache/ms-playwright/ffmpeg-1013/ffmpeg-linux',['-y','-i',await video.path(),'-c:v','libvpx-vp9','-crf','38','-b:v','0','-threads','2','-deadline','good','-cpu-used','4',resolve(out,name)],{stdio:'pipe'});
 if(name==='clip.webm')for(const [height,theme,file]of[[844,'light','phone-light.png'],[244,'dark','short-dark.png']]){const c=await b.newContext({viewport:{width:390,height},colorScheme:theme});const pp=await c.newPage();await pp.goto(origin+'/index.html');const vv=pp.locator('rungine-viewer');await vv.locator('[data-ply]').waitFor();await vv.evaluate((e,g)=>{e.pgn=g;e.ply=40},fixture);await vv.locator('.graph').waitFor();await pp.screenshot({path:resolve(out,file)});await c.close()}
 console.log(JSON.stringify({clip:name,width:1440,height:900,elapsedMs:Date.now()-started,sequence:['scrub','play','local NGN analysis']}));
}finally{await b.close();await new Promise(r=>server.close(r))}
