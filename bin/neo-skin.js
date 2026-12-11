#!/usr/bin/env node
import {mkdir,readFile,writeFile,cp,realpath} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {server} from './server.js';
const [command,...args]=process.argv.slice(2);
const home=path.resolve(process.env.NEO_SKIN_HOME||path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'.local','share'),'NEO-SKIN'));
const root=fileURLToPath(new URL('../',import.meta.url)), dest=path.join(home,'extension');
const token=()=>randomBytes(32).toString('hex');
const getKey=async()=>{
  const key=(await readFile(path.join(home,'bridge.key'),'utf8')).trim();
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('配对密钥损坏');
  return key;
};
function openURL(url){
  if(args.includes('--no-open'))return;
  const [bin,...params]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler']:process.platform==='darwin'?['open']:['xdg-open'];
  spawn(bin,[...params,url],{stdio:'ignore',windowsHide:true,detached:true}).on('error',()=>console.error('请手动打开上面的地址。')).unref();
}
async function main(){
  if(command==='desktop'){const {desktop}=await import('./desktop.js');return desktop(args[0],home)}
  if(command==='install'){
    const source=await realpath(path.join(root,'extension'));
    if(path.resolve(dest).toLowerCase()===source.toLowerCase())throw Error('请使用独立的安装目录。');
    await mkdir(home,{recursive:true,mode:0o700});
    try{await writeFile(path.join(home,'bridge.key'),token(),{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e}
    const key=await getKey();
    await cp(source,dest,{recursive:true,filter:f=>path.basename(f)!=='connection.js'});
    await writeFile(path.join(dest,'connection.js'),'self.neoKey = '+JSON.stringify(key)+';\n',{mode:0o600});
    console.log('NEO-SKIN 已准备好。请在 chrome://extensions 或 edge://extensions 打开开发者模式，加载已解压的扩展：\n'+dest+'\n升级后请重新加载扩展。请勿分享此配对目录。');
    return;
  }
  if(command==='theme')return console.log((await readFile(path.join(root,'Codex-theme.txt'),'utf8')).trim());
  if(command==='chatgpt'||command==='web'){
    const url='https://chatgpt.com/'+(command==='web'?'codex':'');console.log(url);openURL(url);return;
  }
  if(!['codex','preview','bridge'].includes(command)){
    console.log('NEO-SKIN 1.0.0\nneo-skin install   安装浏览器扩展文件\nneo-skin preview   本地交互预览\nneo-skin codex     当前目录的 Codex 只读会话\nneo-skin bridge    网页扩展的 Wallpaper Engine 桥接\nneo-skin chatgpt   打开 ChatGPT\nneo-skin web       打开 Codex 网页\nneo-skin desktop codex|chatgpt   实验性 Windows 桌面启动\nneo-skin theme     输出桌面配色导入码');return;
  }
  const bridge=command==='bridge';
  const key=bridge?await getKey().catch(()=>{throw Error('请先运行 neo-skin install')}):token();
  const app=server({mode:command,key,cwd:process.cwd()});
  app.on('error',e=>{console.error(e.code==='EADDRINUSE'?'端口已占用，请检查已启动的服务。':e.message);process.exitCode=1});
  app.listen(bridge?38431:command==='codex'?38432:38433,'127.0.0.1',()=>{
    console.log('NEO-SKIN · '+command+'  |  Ctrl+C 停止');
    if(bridge)return console.log('等待本机扩展连接。');
    if(command==='codex')console.log('发送时调用本机 Codex（只读），工作目录 '+process.cwd());
    const url='http://127.0.0.1:'+app.address().port+'/#'+key;
    console.log('仅供本机使用，请勿分享此链接：\n'+url);
    openURL(url);
  });
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
