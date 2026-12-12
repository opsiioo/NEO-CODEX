import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';

export async function readStatus(home){
  try{return JSON.parse(await readFile(path.join(home,'desktop-status.json'),'utf8'))}
  catch{return null}
}
export function fresh(state,now=Date.now()){
  const age=now-Date.parse(state?.time);
  return age>=0&&age<15000&&Number.isInteger(state?.pid)&&state.pid>0;
}
export function describe(v){
  if(!v)return '旧版插件仍有连接，无法判断窗口是否可见。';
  if(v.focused)return '皮肤开关可用，窗口有焦点。';
  if(v.off)return '皮肤已关闭，可使用右侧开关开启。';
  if(v.background)return '皮肤窗口没有焦点，前台可能是另一个实例。';
  if(v.blocked)return '皮肤开关被遮挡或不在窗口内。';
  if(v.incomplete)return '已连接窗口，玻璃样式尚未就绪。';
  if(v.hidden)return '皮肤页面处于隐藏状态，可能已收进托盘。';
  return '尚未检测到皮肤窗口。';
}
export function liveOwner(state,alive=pid=>{try{process.kill(pid,0);return true}catch{return false}}){
  return fresh(state)&&state.pid!==process.pid&&state.windows>0&&alive(state.pid);
}
// Let the app handle a normal second launch for the SAME profile. The owner
// keeps its pipe and heartbeat. Never attempt to connect to a different profile.
export async function reopen(exe,home,run=spawn){
  const child=run(exe,['--user-data-dir='+path.join(home,'desktop-profile')],{
    cwd:path.dirname(exe),stdio:'ignore',windowsHide:false
  });
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{child.unref();resolve('pending')},6000);
    child.once('error',err=>{clearTimeout(timer);reject(err)});
    child.once('exit',code=>{
      clearTimeout(timer);
      if(code===0)resolve('sent');
      else reject(Error('客户端没有接受打开请求，已保留原有窗口和配置。'));
    });
  });
}
