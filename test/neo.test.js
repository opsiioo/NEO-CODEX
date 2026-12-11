import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {server} from '../bin/server.js';
import {provider} from '../bin/wallpaper.js';
import {allowed} from '../bin/desktop.js';
const auth={Authorization:'Bearer test-key'};
async function start(t,params){
 const app=server({key:'test-key',...params});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 t.after(()=>{app.closeAllConnections();app.close()});
 return 'http://127.0.0.1:'+app.address().port;
}
async function fixture(t){
 const dir=await mkdtemp(path.join(tmpdir(),'neo-test-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const root=path.join(dir,'Steam','steamapps','workshop','content','431960','1024');
 await mkdir(root,{recursive:true});
 const file=path.join(root,'clip.mp4'),preview=path.join(root,'preview.jpg'),json=path.join(root,'project.json');
 await writeFile(file,'0123456789');await writeFile(preview,'test');
 await writeFile(json,JSON.stringify({file:'clip.mp4',type:'video',title:'Alpine'}));
 return {root,file,preview,json};
}
test('WE resolves only the active project, static fallback is labelled',async t=>{
 const {json}=await fixture(t),wall=provider(async()=>json);
 const current=await wall.current();assert.equal(current.type,'video/mp4');assert.equal(current.preview,false);
 await writeFile(json,JSON.stringify({type:'scene',file:'scene.pkg',preview:'preview.jpg'}));
 const scene=await wall.current();assert.equal(scene.preview,true);assert.equal(scene.type,'image/jpeg');
});
test('list adapter filters out arbitrary media paths and untrusted entries',async t=>{
 const {root,file,preview,json}=await fixture(t);
 const external=path.resolve(root,'..','out.jpg');await writeFile(external,'private');
 const wall=provider(async()=>json,async()=>[{file,title:'A'},{file:external},{type:'web',file:'index.html',preview},{file:'https://invalid.example/test.mp4'}]);
 const list=await wall.list();assert.equal(list.length,2);assert.equal(list[1].preview,true);assert.ok(!JSON.stringify(list).includes('steamapps'));
 await writeFile(json,JSON.stringify({file:'../out.jpg'}));await assert.rejects(wall.current());
});
test('bridge protects media, handles ranges, exposes no chat or file endpoint',async t=>{
 const {json}=await fixture(t);const host=await start(t,{mode:'bridge',wall:provider(async()=>json)});
 assert.equal((await fetch(host+'/we/current')).status,401);
 const row=await (await fetch(host+'/we/current',{headers:auth})).json();
 const url=host+'/we/media/'+row.id;
 const data=await fetch(url,{headers:{...auth,Range:'bytes=2-5'}});
 assert.equal(data.status,206);assert.equal(data.headers.get('content-range'),'bytes 2-5/10');assert.equal(await data.text(),'2345');
 assert.equal((await fetch(url,{headers:{...auth,Range:'bytes=90-'}})).status,416);
 for(const p of ['/ask','/we/file?p=abc','/','/mode'])assert.equal((await fetch(host+p,{headers:auth})).status,404);
});
test('preview cannot run Codex',async t=>{
 const base=await start(t,{mode:'preview'});
 const res=await fetch(base+'/ask',{method:'POST',headers:auth});assert.equal(res.status,404);
 assert.match(await (await fetch(base)).text(),/NEO-SKIN/);
});
test('local chat checks token and origin before asking CLI adapter',async t=>{
 let calls=0;const base=await start(t,{mode:'codex',ask:async msg=>{calls++;return msg}});
 const send=(origin,h=auth)=>fetch(base+'/ask',{method:'POST',headers:{...h,origin,'Content-Type':'application/json'},body:JSON.stringify({prompt:'你好'})});
 assert.equal((await send('https://chatgpt.com')).status,401);
 assert.equal((await send(base,{})).status,401);
 assert.equal((await (await send(base)).json()).text,'你好');assert.equal(calls,1);
});
test('desktop accepts only main UI documents',()=>{
 assert.ok(allowed('app://-/index.html'));assert.ok(allowed('https://chatgpt.com/codex'));
 for(const u of ['https://chatgpt.com.evil.invalid','app://-/detached-window.html','app://fs/','https://chatgpt.com/auth/login','file:///private','https://example.com'])assert.ok(!allowed(u));
});
test('distribution contains no pairing key and a valid dark palette',async()=>{
 const content=await readFile(new URL('../extension/connection.js',import.meta.url),'utf8');
 assert.doesNotMatch(content,/[a-f0-9]{64}/);
 const theme=JSON.parse((await readFile(new URL('../Codex-theme.txt',import.meta.url),'utf8')).split('codex-theme-v1:')[1]);assert.equal(theme.variant,'dark');assert.equal(theme.theme.opaqueWindows,false);
});
