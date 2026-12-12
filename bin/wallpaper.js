import {nativeHost} from './entry.js';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {readFile,stat,realpath} from 'node:fs/promises';
import {open} from 'node:fs/promises';
import path from 'node:path';
const run=promisify(execFile), options={windowsHide:true,timeout:4000,maxBuffer:1024*1024};
const formats={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif','.mp4':'video/mp4','.webm':'video/webm'};
const mime=f=>formats[path.extname(f).toLowerCase()];
const local=f=>typeof f==='string' && path.isAbsolute(f) && !/^[\\/]{2}/.test(f) && !f.slice(2).includes(':');
const within=(root,f)=>!path.relative(root,f).startsWith('..') && !path.isAbsolute(path.relative(root,f));
const trusted=f=>/(?:^|[\\/])steamapps[\\/](?:workshop[\\/]content[\\/]431960[\\/]\d+|common[\\/]wallpaper_engine[\\/]projects[\\/](?:myprojects|defaultprojects)[\\/][^\\/]+)[\\/]/i.test(f);
const clean=s=>s.replace(/^\uFEFF/,'').trim();
async function currentFile(){
  if(process.platform!=='win32')throw Error('跟随当前壁纸需要 Windows 上运行的 Wallpaper Engine。');
  const system=path.join(process.env.SystemRoot,'System32');
  const helper=process.env.NEO_SKIN_HOME&&nativeHost(process.env.NEO_SKIN_HOME);
  const {stdout}=helper&&process.env.NEO_DESKTOP_HOST===helper?await run(helper,['--wallpaper'],options):await run(path.join(system,'WindowsPowerShell','v1.0','powershell.exe'),
    ['-NoProfile','-NonInteractive','-Command','[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); Get-Process wallpaper64,wallpaper32 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Path'],options).catch(()=>({stdout:''}));
  const app=clean(stdout);
  if(!local(app)||!/[\\/]wallpaper_engine[\\/]wallpaper(32|64)\.exe$/i.test(app))throw Error('请先启动 Steam 版 Wallpaper Engine。');
  const result=await run(app,['-control','getWallpaper'],options);
  const f=clean(result.stdout).replace(/^"|"$/g,'');
  if(!local(f))throw Error('Wallpaper Engine 未返回可用路径，请检查版本与当前显示器。');
  return f;
}
async function api(){
  let r;
  try{r=await fetch('http://127.0.0.1:26384/api/wallpaper/list',{redirect:'error',signal:AbortSignal.timeout(2500)});}
  catch{throw Error('DSH 兼容接口未响应。可改用「跟随当前」，无需此接口。')}
  if(!r.ok)throw Error('本机未提供兼容列表，请使用「跟随当前」。');
  let raw='';for await(const part of r.body){raw+=Buffer.from(part).toString('latin1');if(raw.length>8*1024*1024)throw Error('列表过大');}
  const data=JSON.parse(Buffer.from(raw,'latin1').toString('utf8'));
  return (Array.isArray(data)?data:data.wallpapers||[]).slice(0,2500);
}
export function provider(getCurrent=currentFile,getList=api){
  const items=new Map();
  async function register(input,fromAPI=false){
    let record=fromAPI?input:{file:input};
    let anchor=[record.file,record.preview].find(f=>local(f)&&trusted(f));
    if(!anchor)return;
    const root=await realpath(path.dirname(anchor));
    if(!trusted(root+path.sep)||!local(root))return;
    const json=path.basename(anchor).toLowerCase()==='project.json';
    if(!fromAPI&&(json||!mime(anchor))){
      const file=await realpath(path.join(root,'project.json'));
      if(!within(root,file)||(await stat(file)).size>2097152)return;
      record=JSON.parse(clean(await readFile(file,'utf8')));
    }
    const fallback=!mime(String(record.file||''))||/scene|web|application/i.test(record.type);
    const media=fallback?record.preview:record.file;
    if(typeof media!=='string'||!mime(media)||/^[\\/]{2}/.test(media))return;
    const full=path.resolve(root,media);
    if(!within(root,full)||!local(full))return;
    const file=await realpath(full);
    if(!within(root,file)||!mime(file))return;
    const info=await stat(file);
    if(!info.isFile()||!info.size)return;
    const id=createHash('sha256').update(file+info.mtimeMs).digest('hex').slice(0,24);
    const item={id,type:mime(file),size:info.size,preview:fallback,title:String(record.title||record.name||path.basename(root)).slice(0,90)};
    if(items.size>=4096)items.delete(items.keys().next().value);
    items.set(id,{file,item});return item;
  }
  return {
    async current(){
      const f=await getCurrent();
      const item=await register(f).catch(()=>null);
      if(!item)throw Error('当前项目没有可用媒体或预览图，支持 Steam 标准项目目录。');
      return item;
    },
    async list(){
      const arr=await getList(),result=[];
      for(let i=0;i<arr.length;i+=20)result.push(...await Promise.all(arr.slice(i,i+20).map(o=>register(o,true).catch(()=>null))));
      return result.filter(Boolean);
    },
    async chunk(id,offset){
      const entry=items.get(id);
      if(!entry||!Number.isSafeInteger(offset)||offset<0||offset>=entry.item.size||entry.item.size>104857600||await realpath(entry.file)!==entry.file)throw Error('壁纸不可用，请重新选择。');
      const handle=await open(entry.file,'r');
      try{
        const bytes=Buffer.alloc(Math.min(524288,entry.item.size-offset));
        const {bytesRead}=await handle.read(bytes,0,bytes.length,offset);
        if(bytesRead!==bytes.length)throw Error('壁纸已改变，请重新选择。');
        return bytes.toString('base64');
      }finally{await handle.close()}
    }
  };
}
