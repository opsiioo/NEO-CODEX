import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {access,mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import path from 'node:path';

const run=promisify(execFile);
const source=fileURLToPath(new URL('./DesktopHost.cs',import.meta.url));
const cli=fileURLToPath(new URL('./neo-skin.js',import.meta.url));
const options={windowsHide:true,timeout:30000,encoding:'utf8'};
const exists=f=>access(f).then(()=>true,()=>false);
const invoke=async (exe,args)=>{
  try{return (await run(exe,args,options)).stdout.trim()}
  catch(e){throw Error(e.stderr?.trim()||e.stdout?.trim()||e.message)}
};
export const nativeHost=home=>path.join(home,'cli','NEO-SKIN.exe');
export async function inspectLinks(home,app,testRoot){
  const exe=nativeHost(home);
  if(!await exists(exe))throw Error('请先运行 neo-skin.cmd install。');
  let output;
  try{output=await invoke(exe,['--inspect',app,...(testRoot?[testRoot]:[])])}
  catch{throw Error('快捷方式检查不可用。升级后请执行 neo-skin.cmd install 更新启动入口。')}
  const rows=output.split(/\r?\n/).map((line,i)=>{
    const [key,state,owned,dir]=line.split('\t');
    if(key!==['DesktopDirectory','Programs'][i]||!dir||!path.isAbsolute(dir)||!['absent','official','other'].includes(state))throw Error('无法验证用户快捷方式目录。');
    return {key,state,owned:owned==='yes',label:i?'开始菜单':'桌面',
      original:path.join(dir,'ChatGPT.lnk'),skin:path.join(dir,'ChatGPT · NEO-SKIN.lnk')};
  });
  if(rows.length!==2)throw Error('快捷方式清单不完整。');
  return rows;
}
export async function installLinks(home,app,testRoot){
  const exe=nativeHost(home),dir=path.dirname(exe);
  const compiler=['Framework64','Framework'].map(d=>path.join(process.env.SystemRoot,'Microsoft.NET',d,'v4.0.30319','csc.exe'));
  const csc=await exists(compiler[0])?compiler[0]:compiler[1];
  if(!await exists(csc))throw Error('找不到 Windows .NET Framework 编译器，无法创建免终端入口。');
  await mkdir(dir,{recursive:true});
  const tmp=path.join(dir,randomUUID()+'.exe');
  try{
    await invoke(csc,['/nologo','/target:winexe','/optimize+','/codepage:65001','/r:Microsoft.CSharp.dll','/r:System.Windows.Forms.dll','/out:'+tmp,source]);
    await rename(tmp,exe);
  }catch(e){
    await unlink(tmp).catch(()=>{});
    if(['EPERM','EBUSY','EACCES'].includes(e.code))throw Error('请先从托盘退出通过 NEO-SKIN 启动的 ChatGPT，再重新安装。');
    throw e;
  }
  const config=path.join(dir,'entry.txt');
  await writeFile(config,[process.execPath,cli,''].join('\n'));
  await invoke(exe,['--check']);
  return invoke(exe,['--links',app,...(testRoot?[testRoot]:[])]);
}
export async function uninstallLinks(home,testRoot){
  const exe=nativeHost(home);
  if(!await exists(exe))return;
  await invoke(exe,['--unlink','unused',...(testRoot?[testRoot]:[])]);
  await unlink(exe);
  await unlink(path.join(path.dirname(exe),'entry.txt')).catch(e=>{if(e.code!=='ENOENT')throw e});
}
export async function checkLinks(home){
  const exe=nativeHost(home);
  if(!await exists(exe))return '尚未配置免终端入口，请运行 neo-skin.cmd install。';
  await invoke(exe,['--check']);
  const config=await readFile(path.join(path.dirname(exe),'entry.txt'),'utf8');
  return config.split('\n')[1]===cli?'免终端入口已连接当前 CLI。':'快捷方式指向其他 CLI 版本，请重新运行 neo-skin.cmd install。';
}
