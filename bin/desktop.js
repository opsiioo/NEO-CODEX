// Optional desktop launcher. Use an inherited Chromium pipe, never a TCP listener.
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {once} from 'node:events';
import path from 'node:path';
import {provider} from './wallpaper.js';

export function pipe(child){
  let seq=0,buffer='',pending=new Map();
  const tx=child.stdio[3],rx=child.stdio[4];
  function disconnect(){
    for(const op of pending.values())op.reject(Error('客户端已关闭或不支持私有通道。'));
    pending.clear();
  }
  rx.on('error',disconnect);tx.on('error',disconnect);child.on('exit',disconnect);
  const port={
    onEvent:()=>{},
    send(method,params={},sessionId){
      return new Promise((yes,no)=>{
        if(!tx.writable)return no(Error('无法连接客户端。'));
        const id=++seq,timer=setTimeout(()=>{pending.delete(id);no(Error('客户端未响应私有通道。'))},7000);
        pending.set(id,{resolve:v=>{clearTimeout(timer);yes(v)},reject:e=>{clearTimeout(timer);no(e)}});
        tx.write(JSON.stringify({id,method,params,sessionId})+'\0');
      });
    },
    close(){disconnect();tx.destroy();rx.destroy();child.unref()}
  };
  rx.setEncoding('utf8').on('data',data=>{
    buffer+=data;let pos;
    while((pos=buffer.indexOf('\0'))!==-1){
      const part=buffer.slice(0,pos);buffer=buffer.slice(pos+1);if(!part)continue;
      let msg;try{msg=JSON.parse(part)}catch{continue}
      if(!msg.id){port.onEvent(msg);continue}
      const op=pending.get(msg.id);if(!op)continue;
      pending.delete(msg.id);
      if(msg.error)op.reject(Error(msg.error.message));else op.resolve(msg.result);
    }
  });
  return port;
}
export function allowed(raw){
  try{
    const u=new URL(raw);
    return (u.protocol==='app:'&&u.hostname==='-'&&['/','/index.html'].includes(u.pathname))||
     (['https://chatgpt.com','https://codex.openai.com'].includes(u.origin)&&!/^\/(auth|login|signup)(\/|$)/.test(u.pathname));
  }catch{return false}
}
const readAsset=name=>readFile(new URL('../extension/'+name,import.meta.url),'utf8');
export async function inject(client,target,home,accept=allowed){
  if(target.type!=='page'||!accept(target.url))throw Error('非支持窗口');
  const {sessionId}=await client.send('Target.attachToTarget',{targetId:target.targetId,flatten:true});
  const cmd=(method,params)=>client.send(method,params,sessionId);
  await cmd('Page.enable');
  const {frameTree:{frame}}=await cmd('Page.getFrameTree');
  if(!accept(frame.url))throw Error('窗口地址已变更');
  const {executionContextId:contextId}=await cmd('Page.createIsolatedWorld',{frameId:frame.id,worldName:'neo-skin-v1'});
  const evaluate=async expression=>{
    const result=await cmd('Runtime.evaluate',{expression,contextId,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||'客户端拒绝加载皮肤');
    return result.result.value;
  };
  if(!await evaluate('Boolean(document.body && document.querySelector("main,#root,[data-app-shell-frame],#main"))')){
    await client.send('Target.detachFromTarget',{sessionId});throw Error('等待主界面')
  }
  if(await evaluate('!!document.querySelector("#neo-tools")'))return;
  const wall=provider();
  await mkdir(home,{recursive:true,mode:0o700});
  async function request(action,k,v){
    if(action==='we'){
      if(k==='permit')return true;
      if(k==='current')return wall.current();
      if(k==='list')return wall.list();
      if(/^media\/[a-f0-9]{24}$/.test(k)&&Number.isSafeInteger(v)&&v>=0&&v<104857600){
        const {Writable}=await import('node:stream');
        const parts=[],output=new Writable({write(data,enc,done){parts.push(data);done()}});
        output.writeHead=code=>{if(code!==206)throw Error('请重新选择壁纸');return output};
        const end=once(output,'finish');await wall.send(k.slice(6),'bytes='+v+'-'+(v+524287),output);
        await end;return Buffer.concat(parts).toString('base64');
      }
    }
    if(!['prefs','photo'].includes(k))throw Error('未知设置');
    const f=path.join(home,'desktop-'+k+'.json');
    if(action==='get')return JSON.parse(await readFile(f,'utf8').catch(()=>'null'));
    if(action==='set'&&JSON.stringify(v).length<6500000){await writeFile(f,JSON.stringify(v),{mode:0o600});return true}
    throw Error('无效操作');
  }
  await cmd('Runtime.enable');
  await cmd('Runtime.addBinding',{name:'neoHost',executionContextId:contextId});
  const prev=client.onEvent;
  client.onEvent=msg=>{
    if(msg.sessionId!==sessionId||msg.method!=='Runtime.bindingCalled'||msg.params.executionContextId!==contextId||msg.params.name!=='neoHost')return prev(msg);
    let args;try{args=JSON.parse(msg.params.payload)}catch{return}
    const [id,...params]=args;if(!Number.isSafeInteger(id))return;
    const reply=value=>evaluate('globalThis.neoReturn('+id+','+JSON.stringify(value)+')').catch(()=>{});
    request(...params).then(data=>reply({data}),err=>reply({error:err.code?'本地服务不可用':err.message}));
  };
  const png=await readFile(new URL('../extension/alpine.png',import.meta.url));
  const css=await readAsset('skin.css'),skin=await readAsset('skin.js');
  const init='(async()=>{let id=0;const map=new Map();globalThis.neoReturn=(id,r)=>{map.get(id)?.(r);map.delete(id)};'+
   'const rpc=(...args)=>new Promise(ok=>{map.set(++id,ok);neoHost(JSON.stringify([id,...args]))});'+
   'const chrome={runtime:{getURL:()=>'+JSON.stringify('data:image/png;base64,'+png.toString('base64'))+',onMessage:{addListener(){}},sendMessage:m=>rpc("we",m.we,m.start)},'+
   'storage:{local:{get:async k=>({[k]:(await rpc("get",k)).data}),set:async obj=>{const [k,v]=Object.entries(obj)[0];const r=await rpc("set",k,v);if(r.error)throw Error(r.error)}}}};'+
   'const sheet=new CSSStyleSheet();sheet.replaceSync('+JSON.stringify(css)+');document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];await '+skin+'return !!document.querySelector("#neo-tools")})()';
  if(!await evaluate(init))throw Error('未检测到设置面板');
}
export async function desktop(name,home){
  if(process.platform!=='win32'||!['chatgpt','codex'].includes(name))throw Error('Windows 用法：neo-skin desktop codex 或 neo-skin desktop chatgpt');
  const find=spawn(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
    ['-NoProfile','-NonInteractive','-Command','[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); (Get-Command codex.exe -ErrorAction Stop).Source'],{windowsHide:true,stdio:['ignore','pipe','ignore']});
  let source='';for await(const s of find.stdout)source+=s;
  const root=path.dirname(path.dirname(source.trim()));
  if(!/^[A-Z]:\\Program Files\\WindowsApps\\OpenAI\.(Codex|ChatGPT)_[^\\]+\\app$/i.test(root))throw Error('未找到受支持的 Microsoft Store 客户端。请使用 neo-skin codex 或网页。');
  const exe=path.join(root,name==='codex'?'Codex.exe':'ChatGPT.exe');await stat(exe);
  const child=spawn(exe,['--remote-debugging-pipe'],{stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:false});
  await once(child,'spawn');const client=pipe(child);
  try{
    for(let i=0;i<16;i++){
      const {targetInfos}=await client.send('Target.getTargets');
      const target=targetInfos.find(t=>t.type==='page'&&allowed(t.url));
      if(target){
        try{await inject(client,target,home);console.log('NEO-SKIN 已附加。请保留终端，退出客户端并用原图标重开即可还原。');return}
        catch(e){if(e.message!=='等待主界面')throw e}
      }
      await new Promise(resolve=>setTimeout(resolve,600));
    }
    throw Error('找不到兼容主窗口。');
  }catch(e){client.close();throw Error('桌面模式不可用。请确认已正常退出客户端且该版本支持私有调试管道。可改用 neo-skin codex 或网页扩展。')}
}
