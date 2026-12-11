import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {provider} from './wallpaper.js';
const assets={'/':'app/index.html','/app.css':'app/app.css','/app.js':'app/app.js','/skin.css':'extension/skin.css','/skin.js':'extension/skin.js','/alpine.png':'extension/alpine.png'};
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png'};

export function runCodex(prompt,cwd,signal){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.platform==='win32'?'codex.exe':'codex',
      ['-a','never','exec','--sandbox','read-only','--skip-git-repo-check','--ephemeral','--ignore-user-config','--color','never','-'],
      {cwd,windowsHide:true,signal,timeout:300000,shell:false});
    let output='',error='';
    child.stdin.on('error',()=>{});
    child.stdout.setEncoding('utf8').on('data',s=>{output+=s;if(output.length>1500000)child.kill()});
    child.stderr.setEncoding('utf8').on('data',s=>{error=(error+s).slice(-2000)});
    child.on('error',()=>reject(Error('无法启动 Codex，请检查 codex --version 与登录状态。')));
    child.on('close',code=>code===0&&output.trim()?resolve(output.trim()):reject(Error(/login|auth|401/i.test(error)?'请先运行 codex login。':'Codex 未完成，请检查网络、登录与 CLI 版本，或稍后重试。')));
    child.stdin.end(prompt);
  });
}

export function server({mode,key,cwd,wall=provider(),ask=runCodex}){
  let busy=false;
  return createServer(async(req,res)=>{
    const host='127.0.0.1:'+res.socket.localPort, url=req.url;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    const json=(value,status=200)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(value));
    const deny=()=>json({error:'请使用终端中的完整链接重新打开。'},401);
    try{
      if(req.headers.host!==host)return deny();
      if(mode!=='bridge' && Object.hasOwn(assets,url)&&req.method==='GET'){
        const f=assets[url],bytes=await readFile(new URL('../'+f,import.meta.url));
        return res.writeHead(200,{'Content-Type':types[f.split('.').pop()]}).end(bytes);
      }
      if(!key||req.headers.authorization!=='Bearer '+key)return deny();
      if(req.method==='GET'){
        if(url==='/mode'&&mode!=='bridge')return json({mode,cwd:mode==='codex'?cwd:''});
        if(url==='/we/current')return json(await wall.current());
        if(url==='/we/list')return json(await wall.list());
        const m=url.match(/^\/we\/media\/([a-f0-9]{24})$/);
        if(m)return await wall.send(m[1],req.headers.range,res);
      }
      if(url==='/ask'&&mode==='codex'&&req.method==='POST'){
        if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return deny();
        if(busy)return json({error:'已有一个任务正在运行。'},409);
        let input='';req.setEncoding('utf8');
        for await(const s of req){input+=s;if(input.length>60000)return json({error:'输入过长。'},413)}
        const prompt=JSON.parse(input).prompt;
        if(typeof prompt!=='string'||!prompt.trim()||prompt.length>48000)return json({error:'请输入有效内容。'},400);
        if(busy)return json({error:'已有一个任务正在运行。'},409);
        const controller=new AbortController();
        res.on('close',()=>{if(!res.writableEnded)controller.abort()});
        busy=true;
        try{return json({text:await ask(prompt,cwd,controller.signal)})}finally{busy=false}
      }
      json({error:'未启用此功能。'},404);
    }catch(e){
      if(!res.headersSent&&!res.destroyed)json({error:e.code||e instanceof SyntaxError?'服务暂时不可用，请检查项目格式和运行状态。':e.message},400);
    }
  });
}
