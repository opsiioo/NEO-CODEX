import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {readFile,writeFile,unlink,mkdir} from 'node:fs/promises';
import {isDeepStrictEqual as same} from 'node:util';
import path from 'node:path';

const keys=['appearanceTheme','appearanceDarkChromeTheme'];
const pick=desktop=>Object.fromEntries(keys.map(k=>[k,desktop?.[k]??null]));
const backupFile='native-colors-v1.json';

// Run the Store client's own configuration API only for an explicit colour
// change. Keep the two affected settings, never a copy of the user config.
async function withConfig(app,fn){
  const exe=path.join(path.dirname(app),'resources','codex.exe');
  const proc=spawn(exe,['app-server','--listen','stdio://'],{
    cwd:path.dirname(exe),stdio:['pipe','pipe','ignore'],windowsHide:true
  });
  let failure=false;
  const fail=()=>{failure=true;proc.stdout.destroy()};
  proc.once('error',fail);
  proc.stdin.on('error',fail);
  const lines=createInterface({input:proc.stdout})[Symbol.asyncIterator]();
  let id=0;
  const timer=setTimeout(()=>{failure=true;proc.kill()},18000);
  const send=m=>proc.stdin.write(JSON.stringify(m)+'\n');
  async function call(method,params){
    send({method,params,id:++id});
    while(!failure){
      const {done,value}=await lines.next();
      if(done)break;
      const msg=JSON.parse(value);
      if(msg.id!==id||msg.method)continue;
      if(msg.error)throw Error('客户端拒绝配色设置或配置已变动，请重试。');
      return msg.result;
    }
    throw Error('配色服务未响应，未确认写入结果。');
  }
  try{
    await call('initialize',{clientInfo:{name:'neo-skin',title:'NEO-SKIN',version:'2.2.0'}});
    send({method:'initialized',params:{}});
    return await fn(call);
  }finally{
    clearTimeout(timer);proc.stdin.end();
    if(proc.exitCode===null)proc.kill();
  }
}
async function userLayer(call){
  const {layers}=await call('config/read',{includeLayers:true});
  const layer=layers?.find(l=>l.name.type==='user'&&!l.name.profile);
  if(!layer?.name.file||!layer.version||layer.disabledReason)throw Error('无法确认个人配置，已跳过同步。');
  const values=pick(layer.config?.desktop);
  // Some app-server builds wrap raw TOML layer numbers in a serde marker.
  const raw=values.appearanceDarkChromeTheme?.contrast?.['$serde_json::private::Number'];
  if(typeof raw==='string'&&/^\d{1,3}$/.test(raw))
    values.appearanceDarkChromeTheme.contrast=Number(raw);
  return {file:layer.name.file,version:layer.version,values};
}
async function readBackup(file){
  try{
    const b=JSON.parse(await readFile(file,'utf8'));
    if(b?.schema!==1||!b.before||!b.after||!b.file||keys.some(k=>!(k in b.before)||!(k in b.after)))throw Error();
    return b;
  }catch(e){
    if(e.code==='ENOENT')return null;
    throw Error('无法验证原配色备份，未改动设置。');
  }
}
export function themeSync(home,app,run=withConfig){
  const file=path.join(home,backupFile);
  let queue=Promise.resolve();
  async function execute(action){
    if(!['status','apply','restore'].includes(action))throw Error('请选择 sync status、apply 或 restore。');
    const saved=await readBackup(file);
    if(action==='status'||(action==='restore'&&!saved))return {active:!!saved,message:saved?'原配色已备份。恢复会保留你后来手动修改过的设置。':''};
    return run(app,async call=>{
      const current=await userLayer(call);
      if(saved&&saved.file!==current.file)throw Error('当前配置与备份不匹配，已取消。');
      const before=current.values;
      const {theme}=JSON.parse((await readFile(new URL('../Codex-theme.txt',import.meta.url),'utf8')).trim().split('codex-theme-v1:')[1]);
      theme.fonts=before.appearanceDarkChromeTheme?.fonts||{};
      const after={appearanceTheme:'dark',appearanceDarkChromeTheme:theme};
      const apply=action==='apply';
      if(apply&&saved&&!same(before,saved.before)&&!same(before,saved.after))
        throw Error('检测到后续手动修改，请先恢复原配色。');
      if(apply&&!saved){
        await mkdir(home,{recursive:true});
        await writeFile(file,JSON.stringify({schema:1,file:current.file,before,after}),{flag:'wx',mode:0o600});
      }
      const changed=keys.filter(k=>apply||same(before[k],saved.after[k]));
      const target=apply?after:saved.before;
      const edits=changed.filter(k=>!same(before[k],target[k])).map(k=>({
        keyPath:'desktop.'+k,value:target[k],mergeStrategy:'replace'
      }));
      if(edits.length){
        const result=await call('config/batchWrite',{filePath:current.file,expectedVersion:current.version,edits});
        if(result.status!=='ok')throw Error('原生配色被其他配置覆盖，已保留备份。');
        const verified=await userLayer(call);
        if(changed.some(k=>!same(verified.values[k],target[k])))throw Error('写入后验证失败，已保留备份。');
      }
      if(!apply)await unlink(file);
      return {active:apply,message:apply?'已同步深色配色，下次启动生效。完整特效仍需要皮肤入口。':
        changed.length===keys.length?'已恢复原配色，下次启动生效。':'已恢复未冲突的配色，保留了后续手动修改。'};
    });
  }
  return action=>{
    const result=queue.then(()=>execute(action));
    queue=result.catch(()=>{});
    return result;
  };
}
