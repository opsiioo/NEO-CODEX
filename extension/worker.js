importScripts('connection.js');
const origins = ['http://127.0.0.1/*'];
chrome.action.onClicked.addListener(async tab => {
  try { await chrome.tabs.sendMessage(tab.id,{toggle:true}); }
  catch { await chrome.tabs.create({url:"https://chatgpt.com/"}); }
});
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  if(!s.tab || !m.we) return;
  (async()=>{
    if(!self.neoKey) throw Error("请先运行 neo-skin install，加载安装目录中的扩展。");
    if(m.we==='permit'){
      if(!await chrome.permissions.request({origins})) throw Error('未授权访问本地桥接。');
      return true;
    }
    if(!await chrome.permissions.contains({origins})) throw Error("请点击连接，允许访问本机服务。");
    if(!/^(current|list|media\/[a-f0-9]{24})$/.test(m.we)) throw Error("无效请求");
    let headers={Authorization:"Bearer "+self.neoKey};
    if(m.we.startsWith('media/')){
      const n=m.start;
      if(!Number.isSafeInteger(n)||n<0||n>100*1024*1024) throw Error('无效偏移');
      headers.Range='bytes='+n+'-'+(n+524287);
    }
    const r=await fetch('http://127.0.0.1:38431/we/'+m.we,{headers,redirect:'error',signal:AbortSignal.timeout(12000)})
      .catch(()=>{throw Error('请在本机运行 neo-skin bridge，并保持窗口开启。')});
    if(!r.ok) throw Error(r.status===401?'请重新加载 CLI 安装的扩展。':(await r.json()).error);
    if(!headers.Range)return r.json();
    if(r.status!==206)throw Error('媒体分段无效');
    const a=new Uint8Array(await r.arrayBuffer());
    let bin='';for(let i=0;i<a.length;i+=8192) bin+=String.fromCharCode(...a.subarray(i,i+8192));
    return btoa(bin);
  })().then(data=>reply({data}),err=>reply({error:err.message}));
  return true;
});
