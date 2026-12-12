import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {runInNewContext} from 'node:vm';
import {previewSource,manager} from '../bin/host.js';
import {themeSync} from '../bin/theme-sync.js';

async function fixture(t){
 const dir=await mkdtemp(path.join(tmpdir(),'neo-upgrade-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 return dir;
}
test('early style excludes auxiliary windows, frames and web pages',()=>{
 for(const href of ['https://chatgpt.com/','app://-/index.html?path=avatar-overlay','app://-/login','app://-/detached-window.html']){
   const win={};runInNewContext(previewSource(),{window:win,top:win,location:{href},URL});
 }
 runInNewContext(previewSource(),{window:{},top:{}});
 assert.doesNotMatch(previewSource(),/data:image|neoHost|desktop-photo/);
});
test('an eligible desktop target wakes a sleeping scan',async t=>{
 const client={send:async()=>({targetInfos:[]})};
 const scan=manager(client,await fixture(t));
 await scan();
 const wake=scan.waitForChange(3000);
 client.onEvent({method:'Target.targetCreated',params:{targetInfo:{type:'page',url:'app://-/index.html'}}});
 await Promise.race([wake,new Promise((_,fail)=>setTimeout(()=>fail(Error('polling delay')),300).unref())]);
});
test('colour sync saves only appearance fields and preserves later manual changes',async t=>{
 const dir=await fixture(t);
 let desktop={appearanceTheme:'system',appearanceDarkChromeTheme:{fonts:{ui:'Example UI'},contrast:44},sansFontSize:19};
 const original=structuredClone(desktop);
 let writes=0;
 const sync=themeSync(dir,'fixture',async(_,fn)=>fn(async(method,params)=>{
   if(method==='config/read')return {layers:[{name:{type:'user',file:'test.toml'},version:'r1',config:{desktop:structuredClone(desktop)}}]};
   assert.equal(method,'config/batchWrite');
   assert.equal(params.expectedVersion,'r1');
   for(const {keyPath,value} of params.edits){
     assert.ok(['desktop.appearanceTheme','desktop.appearanceDarkChromeTheme'].includes(keyPath));
     desktop[keyPath.split('.')[1]]=structuredClone(value);
   }
   writes++;return {status:'ok'};
 }));
 assert.equal((await sync('status')).active,false);
 await Promise.all([sync('apply'),sync('apply')]);
 assert.equal(writes,1);
 assert.equal(desktop.appearanceDarkChromeTheme.fonts.ui,'Example UI');
 assert.equal(desktop.appearanceTheme,'dark');
 assert.doesNotMatch(await readFile(path.join(dir,'native-colors-v1.json'),'utf8'),/sansFontSize/);
 await sync('restore');assert.deepEqual(desktop,original);
 await sync('apply');
 desktop.appearanceTheme='light';
 await assert.rejects(sync('apply'));
 await sync('restore');
 assert.deepEqual(desktop,{...original,appearanceTheme:'light'});
 assert.equal((await sync('status')).active,false);
 await assert.rejects(sync('malformed'));
});
