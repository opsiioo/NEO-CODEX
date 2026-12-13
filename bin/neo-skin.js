#!/usr/bin/env node
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {installLinks,uninstallLinks,checkLinks,nativeHost} from './entry.js';
import {findClient} from './discovery.js';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {pipe} from './pipe.js';
import {manager,appearance} from './host.js';
import {themeSync} from './theme-sync.js';
import {manageLinks,restoreLinks} from './shortcuts.js';
import {describe,liveOwner,readStatus,fresh,reopen} from './session.js';

const home=process.env.NEO_SKIN_HOME||path.join(process.env.LOCALAPPDATA,'NEO-SKIN');
const native=process.env.NEO_DESKTOP_HOST===nativeHost(home);
const shell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
const ps=async (code,env={})=>(await promisify(execFile)(shell,['-NoProfile','-NonInteractive','-Command','[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); '+code],{env:{...process.env,...env},windowsHide:true,timeout:15000})).stdout.trim();
const command=process.argv[2]||'start';
const ui=process.argv.includes('--ui');
const findApp=()=>findClient(home,native?async()=>process.env.NEO_STORE_PATHS||'':ps);
async function record(state,windows=0,visibility,early,fallback){
  await mkdir(home,{recursive:true});
  await writeFile(path.join(home,'desktop-status.json'),JSON.stringify({state,windows,visibility,early,fallback,pid:process.pid,time:new Date().toISOString()}));
}
async function showStatus(){
  const state=await readStatus(home);
  if(!state)return console.log('尚未通过桌面皮肤入口启动。');
  if(!fresh(state))return console.log('连接记录已过期。上次检测时间',state.time);
  if(!state.windows)return console.log(state.state);
  console.log('连接的皮肤页面',state.windows,describe(state.visibility));
  if(state.visibility)console.log('页面状态',state.visibility);
  if(state.early!==undefined)console.log('提前渲染窗口',state.early,'兼容模式窗口',state.fallback);
  if(!state.visibility?.focused)console.log('再次打开 ChatGPT · NEO-SKIN 可请求唤回已有窗口。');
}
async function install(){
  const app=await findApp();await appearance();
  await mkdir(home,{recursive:true});
  await installLinks(home,app);
  await manageLinks(home,app,'setup');
  console.log('请先从托盘完全退出 ChatGPT，再点击 ChatGPT · NEO-SKIN。主界面右侧的开关会记住你的选择。');
}
async function launch(){
  const exe=await findApp();
  await appearance();
  if(process.argv.includes('--check')){if(!native)console.log('启动前检查通过：'+exe);return}
  if(liveOwner(await readStatus(home))){
    const result=await reopen(exe,home);
    if(!native)console.log(result==='sent'?'已请求打开现有皮肤窗口。':'等待客户端处理打开请求。');
    return;
  }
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
  if(!native)console.log('正在启动官方 ChatGPT，请保留此终端窗口。');
  const profile=path.join(home,'desktop-profile');
  await mkdir(profile,{recursive:true});
  const child=spawn(exe,['--remote-debugging-pipe','--user-data-dir='+profile],{cwd:path.dirname(exe),stdio:['ignore','ignore','pipe','pipe','pipe'],windowsHide:false});
  let crashpad=false;
  child.stderr.on('data',chunk=>{if(chunk.includes('crash server failed to launch'))crashpad=true});
  await once(child,'spawn');
  const initialRecord=record('等待官方主窗口');
  const client=pipe(child),scan=manager(client,home,{nativeTheme:themeSync(home,exe)});
  let started=false,finish=false,seen=false,failed=false;
  child.once('exit',()=>{finish=true});
  await initialRecord;
  const start=Date.now();
  try{
    while(!finish){
      const result=await scan();
      seen ||= result.candidates>0;failed ||= result.failed;
      if(result.count){
        if(!started&&!native)console.log(describe(result.visibility),'Alt + Shift + G 调整外观。');
        started=true;
        await record(describe(result.visibility),result.count,result.visibility,result.early,result.fallback);
      }else if(started)await record('等待主窗口');
      if(!started&&Date.now()-start>30000)break;
      const warmingUp=Date.now()-start<8000;
      await scan.waitForChange(result.candidates>result.count?(warmingUp?100:450):started?2500:warmingUp?160:500);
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
  if(command==='shortcuts'){
    const action=process.argv[3]||'status';
    if(action==='restore')return console.log('已检查并恢复原快捷方式 '+await restoreLinks(home)+' 个。');
    return manageLinks(home,await findApp(),action);
  }
  if(command==='sync'){
    const mode=process.argv[3]||'status';
    const result=await themeSync(home,await findApp())(mode);
    return console.log(result.message||(result.active?'已保存原配色。':'尚未同步原生启动配色。'));
  }
  if(command==='uninstall'){
    const restored=await restoreLinks(home);
    await uninstallLinks(home);
    console.log('已恢复 '+restored+' 个原快捷方式并移除皮肤入口，保留皮肤偏好及登录配置。');return;
  }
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
    console.log('NEO-SKIN 2.3.0 · Windows 桌面专版\n检测到 '+app+'\n样式资源可读。');console.log(await checkLinks(home));return showStatus();
  }
  if(command==='theme')return console.log((await readFile(new URL('../Codex-theme.txt',import.meta.url),'utf8')).trim());
  if(['start','desktop','chatgpt','codex'].includes(command))return launch();
  console.log('NEO-SKIN 2.3.0 · Windows 桌面专版\nneo-skin install   安装入口并选择是否迁移原快捷方式\nneo-skin shortcuts status / setup / locate / restore  检查、迁移、定位或恢复快捷方式\nneo-skin uninstall 恢复原快捷方式并移除皮肤入口\nneo-skin start     打开或唤回皮肤窗口\nneo-skin doctor    检查安装\nneo-skin status    检查连接和皮肤控件\nneo-skin on / off  启用或停用样式\nneo-skin sync status / apply / restore  查看、同步或恢复原生配色\nneo-skin theme     输出深色主题导入码');
}
main().catch(async err=>{
  const message=err.code?'桌面启动失败（'+err.code+'）。请执行 neo-skin doctor 检查。':err.message;
  console.error(message);process.exitCode=1;
  if(ui)await ps("Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show($env:NEO_ERROR,'NEO-SKIN')",{NEO_ERROR:message}).catch(()=>{});
});
