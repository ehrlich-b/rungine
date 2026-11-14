import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../../../frontend/package.json',import.meta.url));
const {chromium}=require('@playwright/test');
const {Chess}=require('chess.js');
const browser=await chromium.launch({headless:true});
const report={cases:[],errors:[]};
try {
  const page=await browser.newPage();
  page.on('pageerror',e=>report.errors.push(String(e)));
  await page.setContent('<rungine-viewer></rungine-viewer>');
  await page.addScriptTag({content:await readFile('web/viewer/rungine-viewer.js','utf8')});
  const viewer=page.locator('rungine-viewer');
  for(const annotated of [false,true]) {
    const pgn=`1. e4 ${annotated?'{[%eval 0.25]}':''} (1. d4 d5) e5 2. Nf3 *`;
    const chess=new Chess();chess.loadPgn(pgn);const history=chess.history({verbose:true});
    await viewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0},pgn);
    await viewer.locator('[data-ply="0"]').waitFor();
    const slider=viewer.locator('input[type=range]');
    await slider.focus();
    for(const [key,ply] of [['ArrowUp',1],['ArrowRight',2],['ArrowDown',1],['ArrowLeft',0],['End',3],['Home',0]]) {
      await page.keyboard.press(key);
      await viewer.locator(`[data-ply="${ply}"]`).waitFor();
      assert.equal(await slider.inputValue(),String(ply));
      assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'),ply?history[ply-1].after:history[0].before);
      assert.equal(await slider.evaluate(el=>el===el.getRootNode().activeElement),true);
      report.cases.push({annotated,key,ply});
    }
    const play=viewer.getByRole('button',{name:'Play',exact:true});
    await play.press('ArrowRight');
    await viewer.locator('[data-ply="1"]').waitFor();
    await play.press('ArrowDown');
    const branch=new Chess();branch.move('d4');
    assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'),branch.fen());
    await play.press('ArrowUp');
    assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'),history[0].after);
  }
  assert.deepEqual(report.errors,[]);
  await writeFile('../evidence/keyboard.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
} finally {await browser.close();}
