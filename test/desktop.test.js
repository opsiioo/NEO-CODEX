import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import {manager,allowed,settings,appearance} from '../bin/host.js';
import {provider} from '../bin/wallpaper.js';
async function temp(t){
  const dir=await mkdtemp(path.join(os.tmpdir(),'neo-desk-'));
  t.after(async()=>{if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('neo-desk-'))await rm(dir,{recursive:true,force:true})});
  return dir;
}
test('only local desktop pages, never web, auth, overlay or auxiliary windows',()=>{
 for(const url of ['app://codex/','app://-/index.html','app://chatgpt/'])assert.ok(allowed(url));
 for(const url of ['app://-/avatar-overlay-composition-surface.html','app://-/detached-window.html','app://-/?initialRoute=/avatar-overlay','app://fs/','file:///private','https://chatgpt.com','https://chatgpt.com/codex','https://example.com'])assert.ok(!allowed(url));
});
test('the skin ships no chat client, local web server or browser API',async()=>{
 const code=await appearance();
 assert.ok(code.includes('data-chatgpt-composer')&&code.includes('data-codex-composer-root'));
 assert.doesNotMatch(code,/chrome\.runtime|chrome\.storage|fetch\(|localStorage|api\.openai\.com|chatgpt\.com|<textarea|createServer|codex exec/);
});
test('settings use only two dedicated files',async t=>{
 const request=settings(await temp(t));
 await request('set','prefs',{blur:23});assert.equal((await request('get','prefs')).blur,23);
 await assert.rejects(request('get','../credentials'));
 await assert.rejects(request('set','photo','file:///private'));await assert.rejects(request('we','untrusted'));
});
test('an old window saving a slider cannot re-enable the skin',async t=>{
 const prefs=settings(await temp(t));
 await prefs('set','prefs',{enabled:true,blur:14});
 await Promise.all([prefs('toggle','prefs',{enabled:false}),prefs('save','prefs',{enabled:true,blur:22})]);
 assert.deepEqual(await prefs('get','prefs'),{enabled:false,blur:22});
 await prefs('toggle','prefs',{enabled:true});
 assert.deepEqual(await prefs('get','prefs'),{enabled:true,blur:22});
 await assert.rejects(prefs('toggle','prefs',{enabled:'true'}));
});
test('wallpaper data follows the reported media only, video chunks are bounded',async t=>{
 const root=path.join(await temp(t),'steamapps','workshop','content','431960','123');
 await mkdir(root,{recursive:true});const json=path.join(root,'project.json');
 await writeFile(path.join(root,'lake.mp4'),'012345');
 await writeFile(json,JSON.stringify({type:'video',file:'lake.mp4'}));
 const p=provider(async()=>json);const row=await p.current();
 assert.equal(row.type,'video/mp4');assert.equal(Buffer.from(await p.chunk(row.id,1),'base64').toString(),'12345');
 await assert.rejects(p.chunk(row.id,-1));await assert.rejects(p.chunk('unknown',0));
 await writeFile(json,JSON.stringify({type:'scene',file:'scene.pkg',preview:'cover.png'}));
 await writeFile(path.join(root,'cover.png'),'test');assert.equal((await p.current()).preview,true);
 await writeFile(json,JSON.stringify({file:'../wrong.png'}));await assert.rejects(p.current());
});
test('no attachment for browser targets, even if named ChatGPT',async t=>{
 const p={send:async method=>{if(method==='Target.setDiscoverTargets')return {};assert.equal(method,'Target.getTargets');return {targetInfos:[{type:'page',title:'ChatGPT',url:'https://chatgpt.com/'}]}}};
 assert.equal((await manager(p,await temp(t))()).count,0);
});
test('Dream Skin archive input is the three-file simplified format',async()=>{
 const theme=JSON.parse(await readFile(new URL('../dreamskin/theme.json',import.meta.url),'utf8'));
 assert.equal(theme.image,'background.png');assert.equal(theme.appearance,'dark');
 const css=await readFile(new URL('../dreamskin/theme.css',import.meta.url),'utf8');
 assert.match(css,/data-ds-part="composer"/);assert.doesNotMatch(css,/url\(|@import|javascript:/);
});
