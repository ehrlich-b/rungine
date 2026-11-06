// Inspect the recorded WebM using the same cached browser as the sandbox check.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require=createRequire(new URL('../../../frontend/package.json',import.meta.url));
const {chromium}=require('@playwright/test');
const evidence=resolve(process.env.HOME_EVIDENCE||'../evidence');
const scratch=resolve('../scratch/inspection');
await mkdir(scratch,{recursive:true});
const report=JSON.parse(await readFile(resolve(evidence,'home-layout.json'),'utf8'));
const allowed=new Set(['analyze.webm',...report.screenshots]);
const server=createServer(async(request,response)=>{
  const name=request.url.slice(1);
  if(request.url==='/'){
    response.setHeader('Content-Type','text/html');
    response.end('<link rel="icon" href="data:,"><video muted src="/analyze.webm"></video>');
  }else if(allowed.has(name)){
    response.setHeader('Content-Type',name.endsWith('.webm')?'video/webm':'image/png');
    response.end(await readFile(resolve(evidence,name)));
  }else{response.statusCode=404;response.end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const video=await page.evaluate(async()=>{
    const video=document.querySelector('video');
    if(video.readyState<2)await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=reject;});
    const sheets=[];let canvas,ctx,count=0,first=0,last=0;
    const nextSheet=()=>{canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1380;ctx=canvas.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,canvas.width,canvas.height);};
    nextSheet();
    await new Promise(async(resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('video playback timed out')),30000);
      video.onerror=()=>reject(new Error('recorded video failed to decode'));
      video.onended=()=>{clearTimeout(timeout);if(count)sheets.push(canvas.toDataURL('image/png'));resolve();};
      const frame=(_now,metadata)=>{
        if(count && count%100===0){sheets.push(canvas.toDataURL('image/png'));nextSheet();}
        const index=count%100,x=index%10*192,y=Math.floor(index/10)*138;
        ctx.drawImage(video,x,y,192,120);ctx.fillStyle='#111';ctx.font='11px monospace';ctx.fillText(`${count+1} · ${metadata.mediaTime.toFixed(2)}s`,x+3,y+133);
        if(!count)first=metadata.mediaTime;last=metadata.mediaTime;count++;
        video.requestVideoFrameCallback(frame);
      };
      video.requestVideoFrameCallback(frame);
      try{await video.play();}catch(error){reject(error);}
    });
    const quality=video.getVideoPlaybackQuality();
    return{width:video.videoWidth,height:video.videoHeight,durationSeconds:video.duration,presentedFrames:count,decodedFrames:quality.totalVideoFrames,droppedFrames:quality.droppedVideoFrames,firstFrameSeconds:first,lastFrameSeconds:last,sheets};
  });
  assert.equal(video.width,960);assert.equal(video.height,600);
  assert(video.durationSeconds>1 && video.presentedFrames>20);
  assert(video.lastFrameSeconds>video.durationSeconds-0.2,'played through the last frame');
  const contactSheets=[];
  for(const [index,url]of video.sheets.entries()){
    const name=`video-${index+1}.png`;
    await writeFile(resolve(scratch,name),Buffer.from(url.split(',')[1],'base64'));contactSheets.push(name);
  }
  assert.equal(contactSheets.length,Math.ceil(video.presentedFrames/100));
  delete video.sheets;
  for(let at=0;at<report.screenshots.length;at+=6){
    const names=report.screenshots.slice(at,at+6);
    const sheet=await page.evaluate(async names=>{
      const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=644;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,canvas.width,canvas.height);
      for(const [i,name]of names.entries()){
        const image=new Image();image.src='/'+name;await image.decode();
        const x=i%3*480,y=Math.floor(i/3)*322;
        ctx.drawImage(image,x,y,480,300);ctx.fillStyle='#111';ctx.font='13px monospace';ctx.fillText(name,x+4,y+317);
      }
      return canvas.toDataURL('image/png');
    },names);
    await writeFile(resolve(scratch,`screenshots-${at/6+1}.png`),Buffer.from(sheet.split(',')[1],'base64'));
  }
  console.log(JSON.stringify({...video,contactSheets},null,2));
}finally{await browser.close();await new Promise(done=>server.close(done));}
