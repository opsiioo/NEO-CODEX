import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline/promises';
import {lstat,readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import {inspectLinks} from './entry.js';
import {appFolder} from './discovery.js';

const directory=home=>path.join(home,'shortcut-backups');
const digest=data=>createHash('sha256').update(data).digest('hex');
const missing=e=>{if(e.code!=='ENOENT')throw e;return null};
async function fileData(file){
  const info=await lstat(file).catch(missing);
  if(!info)return null;
  if(!info.isFile()||info.isSymbolicLink()||info.size>1024*1024)throw Error('已保留无法验证的文件 '+file);
  return readFile(file);
}
async function backups(home){
  const dir=directory(home);
  const entry=await lstat(dir).catch(missing);
  if(!entry)return new Map();
  if(!entry.isDirectory()||entry.isSymbolicLink())throw Error('备份目录不可用，请检查 '+dir);
  const result=new Map();
  for(const name of await readdir(dir)){
    const m=/^(DesktopDirectory|Programs)-([0-9a-f]{64})\.lnk\.bak$/.exec(name);
    if(!m)continue;
    const file=path.join(dir,name);
    const bytes=await fileData(file);
    if(result.has(m[1])||!bytes||digest(bytes)!==m[2])throw Error('备份重复或校验失败，请检查 '+dir);
    result.set(m[1],{file,bytes});
  }
  return result;
}
export async function reportLinks(home,app,testRoot){
  const rows=await inspectLinks(home,app,testRoot);
  const saved=await backups(home);
  const verified=appFolder(path.dirname(app))&&path.basename(app).toLowerCase()==='chatgpt.exe';
  for(const row of rows){
    row.saved=saved.has(row.key);
    row.eligible=Boolean(verified&&row.owned&&!row.saved&&row.state==='official');
    if(row.eligible)row.hash=digest(await fileData(row.original));
  }
  return rows;
}
function display(rows){
  for(const r of rows){
    const note=r.saved?'已备份原快捷方式':r.state==='other'?'保留自定义或未知快捷方式':r.state==='absent'?'没有可迁移的 ChatGPT.lnk':'检测到官方快捷方式';
    console.log(r.label+' · '+note+'\n  '+(r.owned?'皮肤入口已验证  ':'未验证皮肤入口  ')+r.skin);
  }
  console.log('商店注册的 ChatGPT 和已有固定项不变。要固定皮肤入口，可运行 neo-skin.cmd shortcuts locate。');
}
export async function restoreLinks(home,testRoot){
  const saved=await backups(home);
  if(!saved.size)return 0;
  const rows=await inspectLinks(home,'unused',testRoot);
  const pending=[];
  for(const row of rows){
    const item=saved.get(row.key);
    if(!item)continue;
    const current=await fileData(row.original);
    if(current&&!current.equals(item.bytes))throw Error('该位置已有新文件，未覆盖。请先另存或重命名 '+row.original);
    pending.push({row,item,create:!current});
  }
  for(const {row,item,create} of pending){
    if(create)await writeFile(row.original,item.bytes,{flag:'wx'});
    if(!(await fileData(row.original))?.equals(item.bytes))throw Error('恢复验证失败，已保留备份。');
    await unlink(item.file);
  }
  return pending.length;
}
// Migration is opt-in. Only the two named user links are eligible, and neither
// is ever rewritten to masquerade as an official executable.
export async function migrateLinks(home,app,choose,testRoot){
  const rows=await reportLinks(home,app,testRoot);
  const candidates=rows.filter(r=>r.eligible);
  if(!candidates.length)return 0;
  const selected=await choose(candidates.map(r=>({key:r.key,path:r.original,label:r.label})));
  const chosen=candidates.filter(r=>selected.includes(r.key));
  if(!chosen.length)return 0;
  const latest=await reportLinks(home,app,testRoot);
  const prepared=[];
  for(const row of chosen){
    const fresh=latest.find(r=>r.key===row.key);
    if(!fresh?.eligible||fresh.original!==row.original||fresh.hash!==row.hash)throw Error('快捷方式已改变，请重新检查。');
    prepared.push({...row,file:path.join(directory(home),row.key+'-'+row.hash+'.lnk.bak')});
  }
  await mkdir(directory(home),{recursive:true});
  const created=[];
  try{
    for(const row of prepared){
      const bytes=await fileData(row.original);
      if(!bytes||digest(bytes)!==row.hash)throw Error('原快捷方式已变化。');
      await writeFile(row.file,bytes,{flag:'wx'});
      created.push(row);
      if(!(await fileData(row.file))?.equals(bytes))throw Error('备份校验失败。');
    }
    for(const row of created){
      if(digest(await fileData(row.original))!==row.hash||!await fileData(row.skin))throw Error('入口已变化。');
      await unlink(row.original);
    }
    return created.length;
  }catch(e){
    for(const row of created){
      const bytes=await fileData(row.file);
      if(!bytes||digest(bytes)!==row.hash)continue;
      if(!await fileData(row.original))await writeFile(row.original,bytes,{flag:'wx'});
      if((await fileData(row.original))?.equals(bytes))await unlink(row.file);
    }
    throw Error('迁移未完成，请使用 shortcuts status 检查。'+e.message);
  }
}
async function ask(items){
  if(!process.stdin.isTTY||!process.stdout.isTTY)return [];
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try{
    console.log('\n将选中的原快捷方式备份并移出原位置，保留明确标注的「ChatGPT · NEO-SKIN」入口。\n可运行 neo-skin.cmd shortcuts restore 恢复。直接回车保留原快捷方式。');
    items.forEach((r,i)=>console.log((i+1)+'. '+r.path));
    const answer=(await rl.question('输入要迁移的编号（多个用空格隔开）或回车跳过 > ')).trim();
    if(!answer)return [];
    const indexes=answer.split(/[ ,，]+/);
    if(indexes.some(i=>!['1','2'].includes(i)||!items[Number(i)-1]))return [];
    return indexes.map(i=>items[Number(i)-1].key);
  }finally{rl.close()}
}
export async function manageLinks(home,app,action){
  const rows=await reportLinks(home,app);
  if(action==='locate'){
    const link=rows.find(r=>r.key==='Programs'&&r.owned);
    if(!link)throw Error('请先安装皮肤快捷方式。');
    const child=spawn(path.join(process.env.SystemRoot,'explorer.exe'),['/select,',link.skin],{stdio:'ignore'});
    await once(child,'spawn');child.unref();
    return console.log('右键选中的「ChatGPT · NEO-SKIN」，选择“固定到开始屏幕”。');
  }
  if(!['status','setup'].includes(action))throw Error('请选择 shortcuts status、setup、locate 或 restore。');
  display(rows);
  if(action==='setup'&&rows.some(r=>r.eligible)){
    const count=await migrateLinks(home,app,ask);
    console.log(count?'已迁移 '+count+' 个原快捷方式。备份位置 '+directory(home):'未迁移原快捷方式。');
  }
}
