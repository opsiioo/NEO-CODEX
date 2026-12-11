(()=>{
const $=s=>document.querySelector(s);
const paths={fold:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M9 4v16',codex:'M6 18a5 5 0 0 1-2-9 6 6 0 0 1 10-5 5 5 0 0 1 7 6 5 5 0 0 1-3 9 7 7 0 0 1-12-1M8 9l3 3-3 3m5-1h3',chat:'M6 20l-3 1 1-5a9 9 0 1 1 3 3z',new:'M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M9 15l1-4 9-9 3 3-9 9z',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',open:'M6 18 18 6M7 6h11v11',send:'M12 20V4m-7 7 7-7 7 7',stop:'M6 6h12v12H6z',image:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M3 17l6-6 6 6 3-3 3 3M16 8a1 1 0 1 0 0 2 1 1 0 1 0 0-2',folder:'M3 19V5h7l2 3h9v11zM3 11h18',settings:'M3 7h6m4 0h8M3 17h10m4 0h4M9 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m4 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',search:'M17 17l5 5M3 10a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0',doc:'M5 3h10l4 4v14H5zM9 11h6m-6 4h6M14 3v5h5',spark:'M12 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9M19 2v5m-2.5-2.5h5'};
function icon(el,id){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(svg.namespaceURI,'path');
  for(let [k,v] of Object.entries({viewBox:'0 0 24 24',stroke:'currentColor','stroke-width':1.7,fill:'none','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true}))svg.setAttribute(k,v);
  p.setAttribute('d',paths[id]);svg.append(p);el.prepend(svg);
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const token=location.hash.slice(1)||sessionStorage.getItem('session');
if(location.hash){sessionStorage.setItem('session',token);history.replaceState(null,'',location.pathname)}
window.neoRequest=async(route,body,signal)=>{
 const res=await fetch('/'+route,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal});
 if(!res.ok)throw Error((await res.json()).error);
 return route.startsWith('we/media/')?res.blob():res.json();
};
let live=false,active=null,chat=[],controller;
const input=$('textarea'),messages=$('#messages'),fold=()=>document.body.classList.toggle('fold');
if(innerWidth<=800)fold();
$('#fold').onclick=$('#unfold').onclick=fold;
$('#settings').onclick=()=>window.neoOpen('glass');
$('#wall').onclick=()=>window.neoOpen('wall');
neoRequest('mode').then(({mode,cwd})=>{
 live=mode==='codex';
 if(live){
  $('.mode').textContent='本机 · 只读';$('#folder').lastChild.textContent=cwd.split(/[\\/]/).pop()||cwd;$('#folder').title=cwd;
  $('#backend').textContent='Codex CLI';$('#note').textContent='使用本机 Codex 只读运行 · 刷新页面会清空对话';
 }
}).catch(()=>{$('#note').textContent='链接已失效，请使用终端中的地址。';$('#send').disabled=true});
function action(list,label,cb,id){
 const b=document.createElement('button');b.className='nav';b.textContent=label;b.onclick=()=>{if(!controller){cb(b);if(innerWidth<=800)document.body.classList.add('fold')}};
 if(id)icon(b,id);$(list).prepend(b);return b;
}
for(const [id,label,text] of [['doc','撰写文档','请根据当前项目撰写一份简洁的使用说明。'],['search','审查代码','请审查当前项目，按影响程度列出值得修复的问题。'],['spark','梳理项目','请梳理当前项目的结构和主要入口，告诉我应该从哪里开始。']])action('#quick',label,()=>{input.value=text;input.focus()},id);
function render(){
 messages.replaceChildren();$('#hero').hidden=!!chat.length;messages.hidden=!chat.length;
 $('#new').classList.toggle('active',!active);
 $('#title').textContent=active?active.textContent:'新对话';
 for(let btn of $('#history').children)btn.classList.toggle('selected',btn===active);
 for(let [who,text] of chat){let el=document.createElement('article');el.className=who;el.textContent=text;messages.append(el)}
 messages.scrollTop=messages.scrollHeight;
}
$('#new').onclick=()=>{if(controller)return;active=null;chat=[];input.value='';render();input.focus();if(innerWidth<=800)document.body.classList.add('fold')};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!controller)$('#composer').requestSubmit()}};
$('#composer').onsubmit=async e=>{
 e.preventDefault();if(controller){controller.abort();return}
 const text=input.value.trim();if(!text)return;input.value='';
 if(!active){const current=chat;$('#recent').hidden=false;active=action('#history',text.slice(0,30),b=>{chat=current;active=b;render()})}
 const prev=chat.filter(x=>x[0]!=='status').slice(-8).map(([w,t])=>w+': '+t).join('\n').slice(-24000);
 chat.push(['user',text],['status',live?'Codex 正在思考…':'点阵动效预览…']);render();
 controller=new AbortController();const signal=controller.signal;
 $('#send').replaceChildren();icon($('#send'),'stop');$('#send').title='停止';document.body.dataset.busy='true';
 try{
  let answer;
  if(live)answer=(await neoRequest('ask',{prompt:prev?'Previous conversation for context:\n'+prev+'\n\nCurrent user request:\n'+text:text},signal)).text;
  else{await new Promise(resolve=>{const t=setTimeout(resolve,2800);signal.addEventListener('abort',()=>{clearTimeout(t);resolve()})});answer='预览完成。运行 neo-skin codex 可在这个界面向本机 Codex 提问。'}
  signal.throwIfAborted();chat[chat.length-1]=['assistant',answer];
 }catch(err){chat[chat.length-1]=['status',signal.aborted?'已停止':err.message]}
 finally{delete document.body.dataset.busy;controller=null;$('#send').replaceChildren();icon($('#send'),'send');$('#send').title='发送';render()}
};
})();
