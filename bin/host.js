import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {provider} from './wallpaper.js';

export function allowed(raw){
  try{
    const url=new URL(raw);
    if(/avatar-overlay|detached-window|graphics-prewarmer/.test(raw))return false;
    return url.protocol==='app:' && ['-','codex','chatgpt'].includes(url.host) && !url.username && !url.password &&
      ['/','/index.html'].includes(url.pathname);
  }catch{return false}
}

export function settings(home,wall=provider()){
  let saving=Promise.resolve();
  return async function request(action,k,v){
    if(action==='we'){
      if(k==='current')return wall.current();
      if(k==='list')return wall.list();
      if(typeof k==='string'&&/^media\/[a-f0-9]{24}$/.test(k))return wall.chunk(k.slice(6),v);
      throw Error('不支持的壁纸操作');
    }
    if(!['prefs','photo'].includes(k))throw Error('不支持的设置');
    const f=path.join(home,'desktop-'+k+'.json');
    if(action==='get'){
      await saving.catch(()=>{});
      try{return JSON.parse(await readFile(f,'utf8'))}catch{return null}
    }
    if(action!=='set'&&!(k==='prefs'&&['save','toggle'].includes(action)))throw Error('未知操作');
    if(action==='toggle'&&typeof v?.enabled!=='boolean')throw Error('开关状态不正确');
    if(k==='photo'&&v!==null&&!(typeof v==='string'&&v.startsWith('data:image/webp;base64,')))throw Error('图片格式不正确');
    if(k==='prefs'&&(!v||Array.isArray(v)||typeof v!=='object'))throw Error('设置格式不正确');
    let data=JSON.stringify(v);
    if(data.length>(k==='photo'?6500000:8192))throw Error('设置内容过大');
    saving=saving.catch(()=>{}).then(async()=>{
      await mkdir(home,{recursive:true});
      // A pending slider change in another window must never undo a switch.
      if(action==='save'||action==='toggle'){
        const old=JSON.parse(await readFile(f,'utf8').catch(e=>{if(e.code==='ENOENT')return 'null';throw e}));
        if(action==='save')data=JSON.stringify({...v,enabled:old?.enabled??true});
        if(action==='toggle'&&old&&Object.keys(v).length===1)data=JSON.stringify({...old,enabled:v.enabled});
      }
      const tmp=f+'.'+randomUUID()+'.tmp';
      await writeFile(tmp,data,{mode:0o600,flag:'wx'});
      await rename(tmp,f);
    });
    await saving;return true;
  };
}

const asset=name=>readFile(new URL('../skin/'+name,import.meta.url),'utf8');
let init;
export async function appearance(){
  if(init)return init;
  const png=await readFile(new URL('../dreamskin/background.png',import.meta.url));
  const css=await asset('glass.css'),skin=await asset('appearance.js');
  init='(async()=>{let counter=0;const map=new Map();'+
    'globalThis.neoAnswer=(id,reply)=>{map.get(id)?.(reply);map.delete(id)};'+
    'const request=(...args)=>new Promise((ok,no)=>{const id=++counter;const timer=setTimeout(()=>{map.delete(id);no(Error("桌面连接超时"))},12000);'+
    'map.set(id,r=>{clearTimeout(timer);if(r.error)no(Error(r.error));else ok(r.data)});neoHost(JSON.stringify([id,...args]))});'+
    'const neoImage='+JSON.stringify('data:image/png;base64,'+png.toString('base64'))+';'+
    'const sheet=new CSSStyleSheet();sheet.replaceSync('+JSON.stringify(css)+');'+
    'document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];await '+skin+
    'const ok=typeof globalThis.neoHealth==="function" && globalThis.neoHealth();'+
    'globalThis.neoMounted=typeof globalThis.neoHealth==="function";return ok})()';
  return init;
}

const ready='Boolean(document.body && document.querySelector("[data-app-shell-frame],[data-app-shell-main-surface],[data-chatgpt-composer],[data-codex-composer-root],main.main-surface,aside.app-shell-left-panel"))';
export function manager(client,home){
  const call=settings(home),contexts=new Map(),sessions=new Map();
  let lastRequest=null;
  client.onEvent=msg=>{
    const target=contexts.get(msg.sessionId);
    if(!target)return;
    const {method,params}=msg;
    if(method==='Runtime.executionContextsCleared'||(method==='Runtime.executionContextDestroyed'&&params.executionContextId===target.id)){
      contexts.delete(msg.sessionId);return;
    }
    if(method!=='Runtime.bindingCalled'||params.name!=='neoHost'||params.executionContextId!==target.id)return;
    let args;try{args=JSON.parse(params.payload)}catch{return}
    if(!Array.isArray(args)||!Number.isSafeInteger(args[0]))return;
    const [id,action,k,v]=args;
    const reply=r=>{
      if(contexts.get(msg.sessionId)!==target)return;
      return target.evaluate('globalThis.neoAnswer('+id+','+JSON.stringify(r)+')').catch(()=>{});
    };
    call(action,k,v).then(data=>{
      if(action==='toggle'&&k==='prefs'&&typeof v.enabled==='boolean'){
        for(const ctx of contexts.values())if(ctx!==target)
          ctx.evaluate('globalThis.neoSwitch?.('+v.enabled+')').catch(()=>{});
      }
      return reply({data});
    },e=>reply({error:e.code?'本机文件不可用':e.message}));
  };
  async function ensure(t){
    const tid=t.targetId;
    let session=sessions.get(tid);
    if(!session){
      session=(await client.send('Target.attachToTarget',{targetId:tid,flatten:true})).sessionId;
      sessions.set(tid,session);
      await client.send('Runtime.enable',{},session);
    }
    const cmd=(method,params={})=>client.send(method,params,session);
    const previous=contexts.get(session);
    if(previous){
      if(await previous.evaluate('!!globalThis.neoMounted && !!document.getElementById("neo-tools")'))return !!await previous.evaluate('globalThis.neoHealth()');
      contexts.delete(session);
    }
    const {frameTree:{frame}}=await cmd('Page.getFrameTree');
    if(!allowed(frame.url))return false;
    const {executionContextId:id}=await cmd('Page.createIsolatedWorld',{frameId:frame.id,worldName:'neo-skin-desktop-v2'});
    const evaluate=async expression=>{
      const result=await cmd('Runtime.evaluate',{expression,contextId:id,returnByValue:true,awaitPromise:true});
      if(result.exceptionDetails)throw Error('主窗口未接受外观样式。');
      return result.result.value;
    };
    if(!await evaluate(ready))return false;
    if(await evaluate('!!globalThis.neoMounted && !!document.getElementById("neo-tools")'))return true;
    await cmd('Runtime.addBinding',{name:'neoHost',executionContextId:id});
    contexts.set(session,{id,evaluate});
    return !!await evaluate(await appearance());
  }
  return async function scan(){
    const {targetInfos}=await client.send('Target.getTargets');
    const targets=targetInfos.filter(t=>t.type==='page'&&allowed(t.url));
    const live=new Set(targets.map(t=>t.targetId));
    for(const [tid,sid] of sessions)if(!live.has(tid)){
      sessions.delete(tid);contexts.delete(sid);
      await client.send('Target.detachFromTarget',{sessionId:sid}).catch(()=>{});
    }
    let count=0,failed=false;
    for(const t of targets){
      try{if(await ensure(t))count++}
      catch{
        const sessionId=sessions.get(t.targetId);
        contexts.delete(sessionId);sessions.delete(t.targetId);
        if(sessionId)await client.send('Target.detachFromTarget',{sessionId}).catch(()=>{});
        failed=true;
      }
    }
    const change=await readFile(path.join(home,'switch.json'),'utf8').catch(()=>'');
    if(lastRequest===null)lastRequest=change;
    if(count&&change&&change!==lastRequest){
      try{const {enabled}=JSON.parse(change);if(typeof enabled==='boolean'){
        await call('toggle','prefs',{enabled});
        await Promise.all([...contexts.values()].map(c=>c.evaluate('globalThis.neoSwitch('+enabled+')')));
        lastRequest=change;
      }}catch{}
    }
    return {count,failed,candidates:targets.length};
  };
}

