#!/usr/bin/env node
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {findClient} from './discovery.js';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {pipe} from './pipe.js';
import {manager,appearance} from './host.js';

const home=process.env.NEO_SKIN_HOME||path.join(process.env.LOCALAPPDATA,'NEO-SKIN');
const self=fileURLToPath(import.meta.url);
const shell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
const ps=async (code,env={})=>(await promisify(execFile)(shell,['-NoProfile','-NonInteractive','-Command','[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); '+code],{env:{...process.env,...env},windowsHide:true,timeout:15000})).stdout.trim();
const command=process.argv[2]||'start';
const ui=process.argv.includes('--ui');
const findApp=()=>findClient(home,ps);
async function record(state,windows=0){
  await mkdir(home,{recursive:true});
  await writeFile(path.join(home,'desktop-status.json'),JSON.stringify({state,windows,pid:process.pid,time:new Date().toISOString()}));
}
async function showStatus(){
  const state=JSON.parse(await readFile(path.join(home,'desktop-status.json'),'utf8').catch(()=>'null'));
  if(!state)return console.log('尚未通过桌面皮肤入口启动。');
  const active=Date.now()-Date.parse(state.time)<15000;
  console.log('上次检测',state.time,state.state,active&&state.windows?'当前已加载窗口 '+state.windows:'当前没有已确认的活动窗口。');
}
async function install(){
  const app=await findApp();await appearance();
  await mkdir(home,{recursive:true});
  const entry=path.join(home,'ChatGPT + Codex.cmd');
  const body=['@echo off','setlocal','set "NEO_CLI='+self.replaceAll('%','%%')+'"','set "NEO_NODE='+process.execPath.replaceAll('%','%%')+'"',
    'powershell.exe -NoProfile -NonInteractive -Command "Start-Process -FilePath $env:NEO_NODE -ArgumentList (([char]34).ToString()+$env:NEO_CLI+[char]34+\' start --ui\') -WindowStyle Hidden"','if errorlevel 1 pause'].join('\r\n');
  await writeFile(entry,body+'\r\n');
  console.log('已安装桌面皮肤入口：\n'+entry+'\n官方主程序：\n'+app+'\n请先正常退出托盘中的 ChatGPT，再用此入口打开。未修改官方文件。');
}
async function launch(){
  const exe=await findApp();
  await appearance();
  if(process.argv.includes('--check')){console.log('启动前检查通过：'+exe);return}
  if(process.argv.includes('--wait-for-exit')){
    const isOpen=async()=> (await ps("if(Get-Process -Name ChatGPT -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $env:NEO_EXPECTED_EXE }) { 'open' }; exit 0",{NEO_EXPECTED_EXE:exe}))==='open';
    if(await isOpen()){
      console.log('请先保存工作，然后在右下角系统托盘右键 ChatGPT 并退出。\n此窗口会等候 5 分钟，退出后自动启动皮肤。按 Ctrl+C 可取消。');
      const deadline=Date.now()+300000;
      while(await isOpen()){
        if(Date.now()>deadline)throw Error('等待超时，未关闭任何程序。请从系统托盘退出 ChatGPT 后重试。');
        await wait(1700);
      }
      await wait(1000);
    }
  }
  console.log('正在启动官方 ChatGPT，请保留此终端窗口。');
  const profile=path.join(home,'desktop-profile');
  await mkdir(profile,{recursive:true});
  const child=spawn(exe,['--remote-debugging-pipe','--user-data-dir='+profile],{cwd:path.dirname(exe),stdio:['ignore','ignore','pipe','pipe','pipe'],windowsHide:false});
  let crashpad=false;
  child.stderr.on('data',chunk=>{if(chunk.includes('crash server failed to launch'))crashpad=true});
  await once(child,'spawn');
  const initialRecord=record('等待官方主窗口');
  const client=pipe(child),scan=manager(client,home);
  let started=false,finish=false,seen=false,failed=false;
  child.once('exit',()=>{finish=true});
  await initialRecord;
  const start=Date.now();
  try{
    while(!finish){
      const result=await scan();
      seen ||= result.candidates>0;failed ||= result.failed;
      if(result.count){
        if(!started)console.log('NEO-SKIN 已加载到官方桌面窗口。Alt + Shift + G 调整外观。');
        started=true;
        await record('已加载',result.count);
      }else if(started)await record('等待主窗口');
      if(!started&&Date.now()-start>30000)break;
      await wait(started?3500:650);
    }
  }catch{if(started&&!finish)throw Error('应用连接中断。请用桌面入口重新启动。')}
  finally{client.close();child.stderr.destroy();if(started)await record('已断开')}
  if(!started&&(crashpad||child.exitCode===4294930433)){
    const reason='ChatGPT 的 Crashpad 启动失败，未加载皮肤。请从 Windows 桌面正常运行启动入口，并确认官方 ChatGPT 可单独启动。';
    await record(reason);throw Error(reason);
  }
  if(!started){await record('未连接，请正常退出托盘中的 ChatGPT 后重试');throw Error(failed?'原窗口拒绝加载外观样式。':seen?'无法识别当前客户端的主窗口。':'未与官方客户端建立私有连接。请保存工作并从系统托盘完全退出 ChatGPT，再使用桌面皮肤入口。如果仍失败，该版本可能不支持此方式。')}
}
async function main(){
  if(process.platform!=='win32')throw Error('本版仅支持 Windows 桌面客户端。');
  if(command==='install')return install();
  if(command==='status')return showStatus();
  if(command==='off'||command==='on'){
    await mkdir(home,{recursive:true});
    const enabled=command==='on';
    const {settings}=await import('./host.js');const prefs=settings(home);
    await prefs('set','prefs',{...await prefs('get','prefs'),enabled});
    await writeFile(path.join(home,'switch.json'),JSON.stringify({enabled,at:Date.now()}));
    console.log(enabled?'已请求启用皮肤。':'已请求关闭皮肤。使用原程序图标启动始终不加载 NEO-SKIN。');return;
  }
  if(command==='doctor'){
    const app=await findApp();await appearance();
    console.log('NEO-SKIN 2.0.1 · Windows 桌面专版\n检测到 '+app+'\n样式资源可读。连接情况须在启动后确认。');return showStatus();
  }
  if(command==='theme')return console.log((await readFile(new URL('../Codex-theme.txt',import.meta.url),'utf8')).trim());
  if(['start','desktop','chatgpt','codex'].includes(command))return launch();
  console.log('NEO-SKIN 2.0.1 · Windows 桌面专版\nneo-skin install   安装桌面启动入口\nneo-skin start     打开官方 ChatGPT / Codex 并加载皮肤\nneo-skin doctor    检查安装\nneo-skin status    检查连接\nneo-skin on / off  启用或停用样式\nneo-skin theme     输出深色主题导入码');
}
main().catch(async err=>{
  const message=err.code?'桌面启动失败（'+err.code+'）。请执行 neo-skin doctor 检查。':err.message;
  console.error(message);process.exitCode=1;
  if(ui)await ps("Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show($env:NEO_ERROR,'NEO-SKIN')",{NEO_ERROR:message}).catch(()=>{});
});
