// Bounded real-Wasm acceptance fragments. Evidence must live outside the checkout.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { chromium } from '../frontend/node_modules/playwright/index.mjs';
import { Chess } from '../frontend/node_modules/chess.js/dist/esm/chess.js';

const mode=process.argv[2], root=resolve(import.meta.dirname,'..');
const out=resolve(process.env.UCI_EVIDENCE || resolve(root,'../evidence'));
assert(!out.startsWith(root+'/'), 'keep evidence outside checkout');
mkdirSync(out,{recursive:true});
const fixture=JSON.parse(readFileSync(resolve(root,'scripts/fixtures/browser-uci.json')));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5193','--strictPort'],{cwd:resolve(root,'frontend'),stdio:['ignore','pipe','pipe']});
let serverLog=''; server.stdout.on('data',d=>serverLog+=d); server.stderr.on('data',d=>serverLog+=d);
let browser;
const save=(name,data)=>{writeFileSync(resolve(out,name),JSON.stringify(data,null,2)+'\n');console.log(name,JSON.stringify(data).slice(0,500));};
try {
 for(let i=0;i<100;i++) {try {if((await fetch('http://127.0.0.1:5193')).ok)break;}catch{} await new Promise(r=>setTimeout(r,50));}
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage(); await page.goto('http://127.0.0.1:5193');
 await page.evaluate(()=>{
  const clients=new Map(); window.uciClients=clients;
  window.newUCI=async(id,cooperative,initialize=true)=>{
   const worker=new Worker('/engine/ngn-worker.js'+(cooperative===true?'?cooperative':cooperative===false?'?terminate':''));
   const client={worker,lines:[],pending:null};clients.set(id,client);
   worker.onmessage=({data})=>{client.lines.push(data);if(client.pending?.predicate(data)) {const p=client.pending;client.pending=null;clearTimeout(p.timer);p.resolve({lines:client.lines.slice(p.offset),elapsed:performance.now()-p.at});}};
   worker.onerror=e=>client.pending?.reject(new Error(e.message));
   if(initialize)return window.runUCI(id,['uci','isready'],'readyok');
  };
  window.runUCI=(id,commands,until='bestmove ')=>(new Promise((resolve,reject)=>{
   const c=clients.get(id); const offset=c.lines.length,at=performance.now();
   const timer=setTimeout(()=>reject(new Error('UCI timeout: '+c.lines.slice(offset).join('\n'))),120000);
   c.pending={resolve,reject,offset,at,timer,predicate:l=>l.startsWith(until)};
   for(const cmd of commands)c.worker.postMessage(cmd);
  }));
  window.closeUCI=id=>{clients.get(id)?.worker.terminate();clients.delete(id);};
 });
 const init=(id,coop)=>page.evaluate(({id,coop})=>window.newUCI(id,coop),{id,coop});
 const run=(id,commands,until)=>page.evaluate(({id,commands,until})=>window.runUCI(id,commands,until),{id,commands,until});
 const close=id=>page.evaluate(id=>window.closeUCI(id),id);
 const summary=result=>{
  const infos=result.lines.filter(l=>/^info depth /.test(l)); const info=infos.at(-1)||'';
  return {bestmove:result.lines.findLast(l=>l.startsWith('bestmove '))?.split(' ')[1],depth:Number(info.match(/depth (\d+)/)?.[1]||0),score:info.match(/score ((?:cp|mate) -?\d+)/)?.[1],nodes:Number(info.match(/nodes (\d+)/)?.[1]||0),elapsed:result.elapsed,info};
 };
 if(mode==='protocol') {
  const handshake=await init('main');
  const options=handshake.lines.filter(l=>l.startsWith('option name '));
  for(const name of ['Hash','Threads','MultiPV','Move Overhead','OwnBook','EvalFile','UseNNUE','LMPBase']) assert(options.some(l=>l.startsWith(`option name ${name} `)),name);
  await run('main',['setoption name Hash value 8','setoption name Threads value 2','setoption name Move Overhead value 0','setoption name UseNNUE value false','setoption name OwnBook value true','isready'],'readyok');
  const book=summary(await run('main',['position startpos','go depth 3']));assert(book.bestmove!=='0000');
  await run('main',['setoption name Threads value 1','setoption name UseNNUE value true','setoption name OwnBook value false','setoption name EvalFile value <embedded>','setoption name MultiPV value 3','isready'],'readyok');
  const multi=await run('main',['position startpos','go depth 4']);
  const rows=multi.lines.filter(l=>l.startsWith('info depth 4 '));
  assert.equal(rows.length,3,multi.lines.join('\n'));
  assert.deepEqual(rows.map(l=>Number(l.match(/multipv (\d+)/)[1])),[1,2,3]);
  assert.equal(new Set(rows.map(l=>l.match(/pv ([a-h][1-8][a-h][1-8])/)[1])).size,3);
  const scores=rows.map(l=>Number(l.match(/score cp (-?\d+)/)[1])); assert(scores[0]>=scores[1] && scores[1]>=scores[2]);
  for(const row of rows) {
   const pv=row.split(' pv ')[1].split(' ');assert(pv.length>1,`missing continuation: ${row}`);
   const c=new Chess();for(const m of pv)c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
  }
  const threadedMulti=[];
  for(const threads of [1,2,4]) {
   await run('main',[`setoption name Threads value ${threads}`,'isready'],'readyok');
   // Repeat on the same engine to exercise helper shutdown across searches.
   for(let repeat=0;repeat<2;repeat++) {
    const result=await run('main',['position startpos','go depth 3']);
    const ranked=result.lines.filter(l=>l.startsWith('info depth 3 '));
    assert.equal(ranked.length,3,JSON.stringify({threads,repeat,lines:result.lines}));
    assert.deepEqual(ranked.map(l=>Number(l.match(/multipv (\d+)/)[1])),[1,2,3]);
    const values=ranked.map(l=>Number(l.match(/score cp (-?\d+)/)[1]));
    assert(values[0]>=values[1] && values[1]>=values[2]);
    assert.equal(new Set(ranked.map(l=>l.split(' pv ')[1].split(' ')[0])).size,3);
    for(const row of ranked) {
     const c=new Chess();for(const m of row.split(' pv ')[1].split(' '))c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
    }
    assert.equal(summary(result).bestmove,ranked[0].split(' pv ')[1].split(' ')[0]);
    threadedMulti.push({threads,repeat,...result});
   }
  }
  await run('main',['setoption name Threads value 1','isready'],'readyok');
  const exhausted=[];
  for(const width of [1,3])for(const side of ['w','b'])for(const limit of ['depth 10','nodes 1000000','movetime 1000 depth 10']) {
   await run('main',[`setoption name MultiPV value ${width}`,'isready'],'readyok');
   const c=new Chess();if(side==='b')c.move('e4');
   const clocks=side==='w'?'wtime 0 btime 1000':'wtime 1000 btime 0';
   const result=await run('main',[`position fen ${c.fen()}`,`go ${clocks} ${limit}`]);
   const value=summary(result);assert(value.elapsed<100,JSON.stringify(value));
   assert.equal(value.depth,0,'exhausted clock started a search');
   c.move({from:value.bestmove.slice(0,2),to:value.bestmove.slice(2,4),promotion:value.bestmove[4]});
   exhausted.push({width,side,limit,...value});
  }
  const zeroClocks=await run('main',['position startpos','go wtime 0 btime 0 depth 10']);
  assert.equal(summary(zeroClocks).depth,0);assert(zeroClocks.elapsed<100);
  await run('main',['setoption name MultiPV value 1','ucinewgame','isready'],'readyok');
  const nodes=summary(await run('main',['position startpos','go nodes 1000'])); assert(nodes.nodes<=1000);assert(nodes.bestmove!=='0000');
  const clockGame=new Chess(),clocks=[];let white=1000,black=1000;
  for(let i=0;i<30;i++) {
   const side=clockGame.turn(); const remaining=side==='w'?white:black;
   const result=summary(await run('main',[`position fen ${clockGame.fen()}`,`go wtime ${Math.floor(white)} btime ${Math.floor(black)} winc 10 binc 10`]));
   assert(result.elapsed<remaining,JSON.stringify(result));
   clockGame.move({from:result.bestmove.slice(0,2),to:result.bestmove.slice(2,4),promotion:result.bestmove[4]});
   if(side==='w')white-=result.elapsed-10;else black-=result.elapsed-10;
   clocks.push({...result,side,remaining,white,black});
  }
  const movesToGo=summary(await run('main',['position startpos','go wtime 1000 btime 1000 winc 10 binc 10 movestogo 10 depth 4 nodes 10000']));
  assert(movesToGo.elapsed<1000);
  save('protocol.json',{handshake:handshake.lines,multi:multi.lines,threadedMulti,exhausted,zeroClocks,book,nodes,clocks,movesToGo});
 } else if(mode==='early-stop') {
  const cases=[
   {position:'position fen 4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1',expected:'e1e2'},
   {position:'position startpos moves e2e4 e7e5 g1f3'},
   {position:'position fen 4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1 moves e1e2'},
   {position:'position fen 7k/P7/8/8/8/8/8/7K w - - 0 1'},
   {position:'position fen 7k/6Q1/5K2/8/8/8/8/8 b - - 0 1',expected:'0000'},
   {position:'position fen 7k/5K2/6Q1/8/8/8/8/8 b - - 0 1',expected:'0000'},
  ];
  const samples=[];
  for(const state of ['cold','warm','completed'])for(const item of cases) {
   await page.evaluate(()=>window.newUCI('early',undefined,false));
   if(state!=='cold')await run('early',['uci','isready'],'readyok');
   if(state==='completed')await run('early',['position startpos','go depth 2']);
   const result=await run('early',[item.position,'go infinite','stop']);
   const value=summary(result);
   // A cold sample includes loading the supervisor itself, before it can
   // receive stop. Initialized workers must meet the UCI cancellation bound.
   if(state!=='cold')assert(value.elapsed<100,JSON.stringify(value));
   const words=item.position.split(' '),at=words.indexOf('moves');
   const c=words[1]==='startpos'?new Chess():new Chess(words.slice(2,8).join(' '));
   if(at>=0)for(const m of words.slice(at+1))c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
   const legal=c.moves({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
   if(legal.length)assert(legal.includes(value.bestmove),JSON.stringify({item,value,legal}));
   else assert.equal(value.bestmove,'0000');
   if(item.expected)assert.equal(value.bestmove,item.expected);
   const restart=summary(await run('early',[item.position,'go depth 2']));
   if(legal.length)assert(legal.includes(restart.bestmove));else assert.equal(restart.bestmove,'0000');
   const same=summary(await run('early',['go infinite','stop']));
   assert(same.elapsed<100);if(legal.length)assert(legal.includes(same.bestmove));else assert.equal(same.bestmove,'0000');
   samples.push({state,...item,...value,restart,same});await close('early');
  }
  save('early-stop.json',{samples});
 } else if(mode==='hash') {
  await init('kept');await run('kept',['setoption name Move Overhead value 0','isready'],'readyok');const pairs=[];
  // Same 40 positions, paired in alternating order; each fresh worker loads its
  // evaluator before go so startup is excluded from the 200ms search budget.
  for(let i=0;i<fixture.replay.length;i++) {
   await init('fresh');
   await run('fresh',['setoption name Move Overhead value 0','isready'],'readyok');
   const commands=[`position fen ${fixture.replay[i].fen}`,'go movetime 200'];
   let kept,fresh;
   if(i%2) {fresh=summary(await run('fresh',commands));kept=summary(await run('kept',commands));}
   else {kept=summary(await run('kept',commands));fresh=summary(await run('fresh',commands));}
   await close('fresh'); pairs.push({ply:i,fen:fixture.replay[i].fen,kept,fresh});
  }
  const mean=key=>pairs.reduce((s,p)=>s+p[key].depth,0)/pairs.length;
  const result={moveTime:200,plies:40,keptAverageDepth:mean('kept'),freshAverageDepth:mean('fresh'),pairs};
  save('hash-reuse.json',result);assert(result.keptAverageDepth>result.freshAverageDepth,JSON.stringify(result));
 } else if(mode==='stop') {
  await init('plain',false);await init('cooperative',true);const timings=[];
  for(const id of ['plain','cooperative']) {
   for(let i=0;i<4;i++) {
    await run(id,['ucinewgame','position startpos','go infinite'],'info depth 4 ');
    const stopped=await run(id,['stop']); assert(stopped.elapsed<100,JSON.stringify(stopped));
    const restart=summary(await run(id,['position fen 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1','go depth 3']));assert.equal(restart.bestmove,'d1d8');
    timings.push({id,elapsed:stopped.elapsed,bestmove:summary(stopped).bestmove,restart});
   }
  }
  const warmups=[];
  for(let i=0;i<2;i++)for(const id of ['plain','cooperative'])warmups.push({id,...summary(await run(id,['ucinewgame','position startpos','go nodes 30000']))});
  const trials=[];
  for(let i=0;i<8;i++) {
   const order=i%2?['cooperative','plain']:['plain','cooperative'];const trial={};
   for(const id of order) trial[id]=summary(await run(id,['ucinewgame','position startpos','go nodes 30000']));
   trials.push(trial);
  }
  const rate=id=>trials.reduce((s,t)=>s+30000/t[id].elapsed*1000,0)/trials.length;
  const pairedLosses=trials.map(t=>1-t.plain.elapsed/t.cooperative.elapsed).sort((a,b)=>a-b);
  const loss=(pairedLosses[3]+pairedLosses[4])/2;
  // A measurement may recommend either policy; it is not a correctness
  // assertion that termination must win. Preserve all pairs for the decision.
  save('stop-decision.json',{method:'median paired NPS loss after two warmups per worker',timings,warmups,trials,pairedLosses,plainNps:rate('plain'),cooperativeNps:rate('cooperative'),loss,decision:loss>0.02?'kill':'cooperative',production:'kill; corrected cooperative calibration exceeded 2%'});
 } else if(mode==='parity') {
  const scratch=resolve(out,'../scratch');mkdirSync(scratch,{recursive:true});
  const binary=resolve(scratch,'ngn-native');
  execFileSync('go',['build','-p','2','-o',binary,'./cmd/rungine-browser'],{cwd:resolve(root,'third_party/ngn'),stdio:'inherit'});
  const native=spawn(binary,[],{stdio:['pipe','pipe','inherit']});
  const reader=createInterface({input:native.stdout});let lines=[],pending;
  reader.on('line',line=>{lines.push(line);if(pending && line.startsWith(pending.until)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve({lines:lines.slice(p.offset),elapsed:0});}});
  const nativeRun=(commands,until='bestmove ')=>new Promise((resolve,reject)=>{const offset=lines.length;const timer=setTimeout(()=>reject(new Error('native timeout')),120000);pending={offset,until,resolve,timer};native.stdin.write(commands.join('\n')+'\n');});
  try {
   await init('wasm');await nativeRun(['uci','setoption name Hash value 16','isready'],'readyok');
   const pairs=[];
   for(const fen of fixture.parity) {
    const commands=['ucinewgame',`position fen ${fen}`,'go depth 10'];
    const wasm=summary(await run('wasm',commands)),reference=summary(await nativeRun(commands));
    pairs.push({fen,wasm,native:reference});
    writeFileSync(resolve(out,'parity.json'),JSON.stringify({depth:10,positions:pairs.length,pairs},null,2)+'\n');
    for(const key of ['depth','bestmove','score','nodes'])assert.equal(wasm[key],reference[key],`${fen}: ${key}`);
   }
  console.log('Parity matched bestmove, score and nodes on',pairs.length,'FENs at depth 10');
  } finally {native.stdin.write('quit\n');native.stdin.end();native.kill();reader.close();}
 } else throw new Error('mode must be protocol, early-stop, hash, stop or parity');
} finally {
 await browser?.close();server.kill();
 writeFileSync(resolve(out,`server-${mode}.log`),serverLog);
}
