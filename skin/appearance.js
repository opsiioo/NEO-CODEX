(async()=>{
'use strict';
const doc=document.documentElement;
if(document.querySelector('#neo-tools'))return;
const base=neoImage;
const defaults={enabled:true,preset:0,opacity:46,blur:18,round:26,shine:23,lens:60,sat:138,tilt:true,ripple:true,dim:16,soft:0,pattern:'wave',shape:'circle',speed:100,count:9,glow:40,color:'#d6f3ff',animate:true,dots:true,source:'default'};
const get=k=>request('get',k);
const put=(k,v)=>request('set',k,v);
let cfg={...defaults,...await get('prefs')},saveTimer;
const savedPhoto=cfg.source==='photo'?await get('photo').catch(()=>null):null;
const save=(immediate=false)=>{
 clearTimeout(saveTimer);
 const persist=()=>request(immediate?'toggle':'save','prefs',cfg).then(()=>$('#saveError').hidden=true,()=>$('#saveError').hidden=false);
 if(immediate)persist();else saveTimer=setTimeout(persist,70);
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const moving=()=>!reduced.matches&&cfg.enabled&&cfg.animate;
const create=(tag,id)=>{const el=document.createElement(tag);el.id=id;document.body.append(el);return el};
const bg=create('div','neo-backdrop'),host=create('div','neo-tools');
 bg.setAttribute('aria-hidden','true');
bg.style.cssText='position:fixed;inset:0;overflow:hidden;background:#10263b;z-index:-1;pointer-events:none';
const backing=bg.attachShadow({mode:'closed'}),panel=host.attachShadow({mode:'closed'});
const template=`<style>
:host{all:initial;color:#fff;font:14px/1.5 "Segoe UI","Microsoft YaHei UI",sans-serif;position:fixed;inset:0;z-index:2147483640;pointer-events:none;color-scheme:dark}
*{box-sizing:border-box} [hidden]{display:none!important}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer;border:0;background:transparent;border-radius:12px}button{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 11px;transition:background .2s,scale .23s cubic-bezier(.2,1.8,.5,1)}button:hover{background:#fff2}button:active{scale:.93}svg{width:19px;height:19px}button:focus-visible,input:focus-visible{outline:2px solid #b6e1fa;outline-offset:2px}
#launch,#busy,#panel{pointer-events:auto;position:absolute;-webkit-app-region:no-drag;color:#f8fcff;background:linear-gradient(132deg,#f3fcff26,#eef9ff04 50%,#bbdbff13),#0c223b85;backdrop-filter:blur(26px) saturate(145%);border:1px solid #ffffff54;box-shadow:inset 0 1px 0 #ffffff4a,inset 0 -1px 1px #ffffff12,0 17px 52px #02172d45}
#launch{right:15px;top:112px;width:44px;height:44px;border-radius:50%;padding:0}#launch:hover{scale:1.1}#launch canvas{width:27px;height:27px}#busy{pointer-events:none;top:80px;left:50%;transform:translateX(-50%);padding:6px 18px 6px 12px;border-radius:30px;display:flex;align-items:center;gap:10px;font-size:13px}#busy canvas{width:29px;height:29px}
#panel{top:52px;right:18px;width:342px;max-width:calc(100vw - 28px);max-height:calc(100dvh - 68px);border-radius:28px;overflow:auto;scrollbar-width:thin;padding:20px 21px 14px;background:radial-gradient(360px circle at var(--px,0) var(--py,0),#cfeaff24,transparent 70%),linear-gradient(145deg,#e0f4ff1c,transparent 55%,#9aced817),rgb(8 25 43 / max(.52,var(--neo-opacity,.48)));backdrop-filter:blur(max(20px,var(--neo-blur-radius,24px))) saturate(135%);transform-origin:top right}
header,.row,footer,.tabs,.choices,.pair{display:flex;align-items:center;justify-content:space-between;gap:8px}header{margin-bottom:19px}header strong{font-size:16px;letter-spacing:1.8px;font-weight:650;flex:1}header canvas{height:29px;width:29px;margin-right:2px}header button{border-radius:50%;background:#ffffff16;padding:6px}header svg{width:16px;height:16px}.tabs{background:#04142740;border:1px solid #ffffff19;border-radius:17px;padding:4px;gap:2px}.tabs button{padding:7px 4px;flex:1;font-size:13px;color:#e7f4ffce}.tabs button.on{background:#e9f7ff38;color:#fff;box-shadow:0 3px 9px #0c192828,inset 0 1px 1px #ffffff46}
h3{font-weight:500;font-size:12px;margin:22px 0 10px;color:#e6f2ffcd}.choices button{padding:0;flex:1;display:grid;font-size:12px;gap:7px;justify-items:center;justify-content:stretch}.choices button:hover{background:transparent}.sample{width:100%;height:56px;display:block;background-size:cover;background-position:center;border-radius:12px;position:relative;box-shadow:inset 0 0 0 1px #ffffff38}.sample:before{content:"";position:absolute;inset:9px 15px;border:1px solid #ffffff75;background:#f8fcff14;border-radius:9px;backdrop-filter:blur(2px);box-shadow:inset 1px 1px 2px #fffa,0 3px 10px #071d3544}.choices button:nth-child(2) .sample:before{backdrop-filter:blur(7px);background:#ddefff4a}.choices button:nth-child(3) .sample:before{backdrop-filter:blur(5px);background:#0f2746aa}.choices .on .sample{outline:2px solid #c7ecff;outline-offset:2px}.choices .on .sample:after{content:"✓";position:absolute;right:5px;bottom:5px;background:#d7f2ff;color:#102839;border-radius:50%;width:16px;height:16px;line-height:16px;font-weight:700}
label{font-size:13px}output{color:#d6edff;font:12px "Segoe UI";font-variant-numeric:tabular-nums}
.slider{display:block;margin:18px 0 0}input[type=range]{display:block;width:100%;height:5px;border-radius:6px;background:linear-gradient(to right,#b9e4ff var(--fill),#edf7ff33 var(--fill));appearance:none;margin:12px 0 8px;cursor:pointer}input[type=range]::-webkit-slider-thumb{appearance:none;width:15px;height:15px;background:white;border-radius:50%;box-shadow:0 2px 5px #10243555;transition:scale .2s}input[type=range]:active::-webkit-slider-thumb{scale:1.24}
hr{border:none;border-top:1px solid #ebf7ff2b;margin:22px 0 13px}.toggle{height:37px}input[type=checkbox]{appearance:none;width:35px;height:20px;padding:2px;border:1px solid #fff2;border-radius:14px;background:#ecf6ff33;cursor:pointer;margin:0;transition:background .2s}input[type=checkbox]:checked{background:#69baf4}input[type=checkbox]:before{content:'';display:block;background:white;height:14px;width:14px;border-radius:50%;box-shadow:0 1px 4px #27445e66;transition:translate .3s cubic-bezier(.3,1.5,.3,1)}input[type=checkbox]:checked:before{translate:15px}
footer{border-top:1px solid #eaf8ff26;margin-top:16px;padding-top:12px;color:#e0edfbdb;font-size:12px}footer button{padding:6px 0}footer button:hover{background:transparent;color:white}footer svg{width:15px}footer label{display:flex;gap:8px;align-items:center}
#dots{width:96px;height:96px;display:block;margin:16px auto}.pair{margin:12px 0}.pair button,.full,select,input[type=search]{font-size:13px;background:#eef7ff16;border:1px solid #e8f6ff30;padding:10px 9px;border-radius:12px}.pair button{flex:1}.full,input[type=search]{width:100%}.pair button:hover,.full:hover{background:#fff3}select{padding:5px 10px}option{background:#1e3348}#thumb{width:100%;height:117px;object-fit:cover;border-radius:15px;display:block;margin-top:17px}.status{font-size:12px;color:#d8ebff;margin:10px 0;overflow-wrap:anywhere}.error{color:#ffe0bb}#list{max-height:160px;overflow:auto;margin-top:8px}#list button{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;font-size:12px}input[type=color]{height:28px;background:none;border:none;width:40px}#panel .activeSource{background:#c0e5ff38;box-shadow:inset 0 0 0 1px #c5eaff}
#quick{position:absolute;right:15px;top:clamp(54px,14vh,112px);display:grid;justify-items:center;padding:3px 3px 9px;gap:4px;border:1px solid #ffffff54;border-radius:25px;color:#f8fcff;pointer-events:auto;-webkit-app-region:no-drag;background:linear-gradient(142deg,#f0fbff28,#eff9ff04 48%,#abcaff16),#102338a6;backdrop-filter:blur(24px) saturate(145%);box-shadow:inset 0 1px 0 #ffffff54,0 6px 20px #03162c33}
#quick #launch{position:static;width:38px;height:38px;border:0;background:transparent;box-shadow:none;backdrop-filter:none}
#quick #launch:hover{background:#ffffff18}
#quick label{display:flex;align-items:center;height:24px;cursor:pointer}
#quick input:checked{background:#239ce8;border-color:#c8eeff8a}
#saveError{position:absolute;right:70px;top:112px;border-radius:12px;background:#261c19;color:#ffead2;padding:8px 12px;z-index:1}
@media(max-width:520px){#panel{top:12px;right:12px;max-height:calc(100dvh - 24px)}#quick{right:7px}#busy{top:62px}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
<div id="quick" role="group" aria-label="NEO-SKIN">
<button id="launch" title="NEO-SKIN · Alt + Shift + G" aria-label="打开皮肤设置"><canvas width="96" height="96"></canvas></button>
<label><input id="quickSwitch" role="switch" type="checkbox" data-key="enabled" aria-label="启用 NEO-SKIN 皮肤"></label>
</div>
<div id="saveError" role="alert" hidden>未能保存皮肤设置，请检查本机连接。</div>
<div id="busy" role="status" hidden><canvas width="96" height="96"></canvas>思考中</div>
<div id="panel" hidden role="dialog" aria-label="NEO-SKIN">
<header><canvas width="96" height="96"></canvas><strong>NEO-SKIN</strong>
<button id="close" title="收起面板" aria-label="收起面板"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
<div class="tabs"><button data-tab="glass">玻璃质感</button><button data-tab="motion">AI 动效</button><button data-tab="wall">壁纸</button></div>
<section id="glass">
<h3>玻璃预设</h3><div class="choices"><button data-preset="0"><span class="sample"></span>清透</button><button data-preset="1"><span class="sample"></span>柔雾</button><button data-preset="2"><span class="sample"></span>深海</button></div>
<div id="finish"></div><hr><div id="effects"></div>
<hr><div class="row"><b>原生启动配色</b><button id="sync" title="同步或恢复桌面应用的深色外观">同步配色</button></div>
<div class="status" id="syncStatus" role="status">可选。让普通窗口也使用雪山湖畔配色，减少启动时的色差。更改在下次启动生效。</div>
</section>
<section id="motion" hidden><canvas width="192" height="192" id="dots"></canvas>
<label class="pair">运动方式<select data-key="pattern"><option value="wave">波浪</option><option value="bloom">绽放</option><option value="radar">雷达</option><option value="breath">呼吸</option><option value="pulse">心跳</option><option value="vortex">漩涡</option></select></label>
<label class="pair">点阵形状<select data-key="shape"><option value="circle">圆形</option><option value="square">方形</option><option value="diamond">菱形</option></select></label>
<label class="pair">发光颜色<input type="color" data-key="color"></label><div id="motionSliders"></div><hr><div id="animate"></div></section>
<section id="wall" hidden><img id="thumb" alt="当前壁纸"><div class="pair"><button id="default">雪山湖畔</button><button id="upload">上传图片</button></div>
<input id="file" type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif">
<div id="tint"></div><hr><div class="row"><b>Wallpaper Engine</b><output>本机</output></div>
<div class="pair"><button id="follow">跟随当前</button><button id="browse">接口选图</button></div>
<div id="results" hidden><input type="search" id="search" placeholder="搜索接口返回的壁纸"><div id="list"></div></div>
<div class="status" id="status" role="status"></div>
</section>
<footer><button id="reset"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/></svg>恢复默认</button><label>启用皮肤<input type="checkbox" data-key="enabled"></label></footer>
</div>`;
const panelStyle=new CSSStyleSheet();panelStyle.replaceSync(template.slice(7,template.indexOf('</style>')));panel.adoptedStyleSheets=[panelStyle];panel.innerHTML=template.slice(template.indexOf('</style>')+8);
const $=s=>panel.querySelector(s),all=s=>[...panel.querySelectorAll(s)];
const status=(msg,error=false)=>{$('#status').textContent=msg;$('#status').classList.toggle('error',error)};
const shade=document.createElement('div');
shade.style.cssText='position:absolute;inset:0;background:linear-gradient(180deg,#051d354d,transparent 24%,transparent 65%,#081d303d)';
const mediaBox=document.createElement('div');
mediaBox.style.cssText='position:absolute;inset:-2%;transition:translate .65s cubic-bezier(.15,.75,.15,1),filter .25s';
backing.append(mediaBox,shade);
let media,lastId='',objectUrl='',revision=0,watching=false;
function mount(url,video=false){
 const next=document.createElement(video?'video':'img');
 next.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
 if(video){next.muted=true;next.playsInline=true;next.loop=true;next.autoplay=moving()}
 next.onerror=()=>{if(next===media&&url!==base){mount(base);status('媒体无法解码，已回到默认背景。',true)}};
 next.src=url;
 if(objectUrl)URL.revokeObjectURL(objectUrl);
 objectUrl=url.startsWith('blob:')?url:'';
 media=next;mediaBox.replaceChildren(next);
 $('#thumb').hidden=video;$('#thumb').src=video?base:url;
}
mount(savedPhoto?.startsWith('data:image/webp;base64,')?savedPhoto:base);
let samplesReady=false;
const sliders=(box,rows)=>{for(const [key,name,min,max,unit,step=1] of rows){
 const el=document.createElement('label');el.className='slider';
 el.innerHTML='<div class="row"><span>'+name+'</span><output></output></div><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" data-key="'+key+'" data-unit="'+unit+'">';
 $(box).append(el)
}};
sliders('#finish',[['opacity','玻璃不透明度',5,96,'%'],['blur','背景模糊',0,50,' px'],['shine','边缘高光',0,65,'%'],['lens','边缘折射',0,100,'%'],['round','输入框圆角',0,40,' px'],['sat','色彩饱和度',40,200,'%']]);
sliders('#motionSliders',[['speed','动画速度',20,250,'%'],['count','点阵密度',5,13,'',2],['glow','辉光强度',0,100,'%']]);
sliders('#tint',[['dim','壁纸暗度',0,85,'%'],['soft','壁纸虚化',0,30,' px']]);
for(const [box,key,name] of [['effects','tilt','悬停追光与视差'],['effects','ripple','点击水波纹'],['animate','animate','启用动态效果'],['animate','dots','显示 AI 点阵']]){
 const el=document.createElement('label');el.className='row toggle';el.innerHTML=name+'<input type="checkbox" data-key="'+key+'">';$('#'+box).append(el)
}
// Build a signed-distance field for the rounded composer. Red/green encode
// horizontal/vertical sample offsets. Keep the centre neutral for legibility.
const svgNS='http://www.w3.org/2000/svg';
const makeSvg=tag=>document.createElementNS(svgNS,tag);
const filterRoot=makeSvg('svg'),filter=makeSvg('filter'),field=makeSvg('feImage'),warp=makeSvg('feDisplacementMap');
filterRoot.setAttribute('aria-hidden','true');filterRoot.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
filter.id='neo-rim-filter';
function attrs(node,props){for(const [k,v] of Object.entries(props))node.setAttribute(k,v)}
attrs(filter,{x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
attrs(field,{width:'100%',height:'100%',preserveAspectRatio:'none',result:'offsets'});
attrs(warp,{in:'SourceGraphic',in2:'offsets',xChannelSelector:'R',yChannelSelector:'G',scale:18});
filter.append(field,warp);filterRoot.append(filter);document.body.append(filterRoot);
let lensTarget,lensKey='',timer;
function refreshLens(){
 clearTimeout(timer);timer=setTimeout(()=>{
  if(!lensTarget||!cfg.enabled||!cfg.lens)return;
  const w=Math.min(1200,lensTarget.offsetWidth),h=Math.min(450,lensTarget.offsetHeight);
  const key=[w,h,cfg.round].join('_');
  if(key===lensKey||w<42||h<36)return;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),img=ctx.createImageData(w,h),data=img.data;
  const radius=Math.min(w/2,h/2,cfg.round),edge=Math.min(19,h*.23);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(x+y*w)*4,dx=x+.5-w/2,dy=y+.5-h/2;
    let a=Math.abs(dx)-w/2+radius,b=Math.abs(dy)-h/2+radius;
    const len=Math.hypot(Math.max(a,0),Math.max(b,0)),d=radius-len-Math.min(0,Math.max(a,b));
    const t=Math.min(1,Math.max(0,d/edge)),force=120*(1-t)*(1-t);
    const nx=len?Math.max(a,0)/len:Number(a>b),ny=len?Math.max(b,0)/len:Number(a<=b);
    data[i]=128-Math.sign(dx)*force*nx;data[i+1]=128-Math.sign(dy)*force*ny;data[i+3]=255;
  }
  ctx.putImageData(img,0,0);field.setAttribute('href',c.toDataURL());lensKey=key;
  lensTarget.classList.add('neo-lens');
 },60)
}
const resize=new ResizeObserver(refreshLens);
function attachLens(el){
 if(el===lensTarget)return;
 resize.disconnect();lensTarget?.classList.remove('neo-lens');lensTarget=el;lensKey='';
 if(el)resize.observe(el);
}

function apply(){
 warp.setAttribute('scale',cfg.lens*.42);refreshLens();
 doc.classList.toggle('neo-refraction',!!cfg.lens&&cfg.enabled);
 doc.classList.toggle('neo-on',cfg.enabled);bg.hidden=!cfg.enabled;
 for(const [k,v] of Object.entries({opacity:cfg.opacity/100,'blur-radius':cfg.blur+'px',round:cfg.round+'px',shine:cfg.shine/100,sat:cfg.sat+'%'}))doc.style.setProperty('--neo-'+k,v);
 shade.style.backgroundColor='rgb(3 14 26 / '+cfg.dim+'%)';
 mediaBox.style.filter='blur('+cfg.soft+'px)';
 if(!cfg.tilt||!moving())mediaBox.style.translate='0 0';
 
 if(media.tagName==='VIDEO'){if(moving()&&!document.hidden)media.play().catch(()=>{});else media.pause()}
 for(const input of all('[data-key]')){
  let {key,unit}=input.dataset;
  if(input.type==='checkbox')input.checked=cfg[key];else input.value=cfg[key];
  if(input.type==='range'){
   input.style.setProperty('--fill',100*(cfg[key]-Number(input.min))/(input.max-input.min)+'%');
   input.previousSibling.querySelector('output').textContent=cfg[key]+unit;
  }
 }
 all('[data-preset]').forEach((b,i)=>b.classList.toggle('on',cfg.preset===i));
 $('#follow').classList.toggle('activeSource',cfg.source==='follow');$('#follow').textContent=cfg.source==='follow'?'停止跟随':'跟随当前';
 $('#default').classList.toggle('activeSource',cfg.source==='default');

 $('#quickSwitch').title=cfg.enabled?'关闭 NEO-SKIN 皮肤':'开启 NEO-SKIN 皮肤';
 syncBusy();draw(performance.now());
}
all('[data-key]').forEach(input=>input.oninput=()=>{
 const k=input.dataset.key;
 if(k==='enabled'){setEnabled(input.checked,true);return}
 cfg[k]=input.type==='range'?+input.value:input.type==='checkbox'?input.checked:input.value;
 if(input.closest('#finish'))cfg.preset=-1;
 apply();save();
});
all('[data-preset]').forEach((button,i)=>button.onclick=()=>{
 [cfg.opacity,cfg.blur,cfg.shine,cfg.round,cfg.sat]=[[46,18,23,26,138],[57,36,28,32,113],[76,23,13,19,160]][i];cfg.preset=i;
 apply();save();
});
function show(tab){
 $('#panel').hidden=!tab;$('#quick').hidden=!!tab;

 if(!tab){draw(performance.now());return}
 if(tab==='glass'&&!samplesReady){
  samplesReady=true;
  all('.sample').forEach(el=>el.style.backgroundImage='url("'+base+'")');
 }
 all('[data-tab]').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('on',on);$('#'+b.dataset.tab).hidden=!on});
 if(moving())$('#panel').animate([{opacity:0,transform:'scale(.95) translateY(-5px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.95,.27,1.12)'});
 draw(performance.now());
}
function setEnabled(enabled,local=false){
 if(cfg.enabled===enabled)return;
 cfg.enabled=enabled;
 if(!enabled){revision++;attachLens(null);observer.disconnect()}
 else{observe();adapt();resumeWallpaper()}
 apply();
 if(local)save(true);
}
globalThis.neoSwitch=enabled=>setEnabled(enabled);
globalThis.neoRepair=()=>{
 if(!document.body)return false;
 let changed=false;
 for(const node of [bg,host,filterRoot])if(!node.isConnected){document.body.append(node);changed=true}
 if(!document.adoptedStyleSheets.includes(sheet)){
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];changed=true;
 }
 if(changed||doc.classList.contains('neo-on')!==!!cfg.enabled){
  observer.disconnect();
  if(cfg.enabled)observe();
  adapt();apply();
 }
 return true;
};
// A live renderer can belong to a background tab or a window in the tray.
// Only check our own controls, never the text of the underlying application.
globalThis.neoVisibility=()=>{
 if(document.visibilityState!=='visible'||!innerWidth||!innerHeight)return 'hidden';
 const control=$('#panel').hidden?$('#quickSwitch'):$('#close');
 if(!control?.isConnected||!control.checkVisibility({opacityProperty:true,visibilityProperty:true}))return 'blocked';
 const rect=control.getBoundingClientRect();
 const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
 if(!rect.width||!rect.height||hit!==host)return 'blocked';
 if(!cfg.enabled)return 'off';
 if(!globalThis.neoHealth())return 'incomplete';
 return document.hasFocus()?'focused':'background';
};
globalThis.neoHealth=()=>{
 if(!host.isConnected||!bg.isConnected||!panel.querySelector('#panel'))return false;
 if(!cfg.enabled)return bg.hidden;
 const el=document.querySelector('[data-neo-glass]');
 return !!el&&getComputedStyle(el).backdropFilter!=='none'&&getComputedStyle(bg).pointerEvents==='none'&&bg.clientWidth>0&&bg.clientHeight>0&&doc.classList.contains('neo-on');
};
const toggle=()=>show($('#panel').hidden?'glass':null);

$('#close').onclick=()=>show(null);$('#launch').onclick=toggle;
const syncButton=$('#sync');
async function syncTheme(action){
 syncButton.disabled=true;
 try{
  const {active,message}=await request('native',action);
  syncButton.dataset.active=String(active);
  syncButton.textContent=active?'恢复原配色':'同步配色';
  if(message)$('#syncStatus').textContent=message;
 }catch(e){
  if(action!=='status')await syncTheme('status');
  $('#syncStatus').textContent=e.message
 }
 finally{syncButton.disabled=false}
}
syncButton.onclick=e=>{if(e.isTrusted)syncTheme(syncButton.dataset.active==='true'?'restore':'apply')};
syncTheme('status');
all('[data-tab]').forEach(b=>b.onclick=()=>show(b.dataset.tab));
window.addEventListener('keydown',e=>{
 if(e.altKey&&e.shiftKey&&e.code==='KeyG'){e.preventDefault();toggle()}
 if(e.key==='Escape'&&!$('#panel').hidden){e.stopPropagation();show(null)}
},true);
panel.addEventListener('keydown',e=>e.stopPropagation());
function switchBase(reset=false){
 revision++;lastId='';if(reset)cfg={...defaults,enabled:cfg.enabled};cfg.source='default';delete cfg.chosen;
 mount(base);apply();save();put('photo',null);status('上传图片仅保存在本机。连接壁纸服务后可跟随当前项目或从兼容接口选图。');
 $('#results').hidden=true;
}
$('#reset').onclick=()=>switchBase(true);$('#default').onclick=()=>switchBase();
$('#upload').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 const r=++revision;
 try{
  if(!/^image\/(png|webp|jpeg|avif)$/.test(file.type)||file.size>20*1024*1024)throw Error('请选择不超过 20 MB 的 JPG、PNG、WebP 或 AVIF 图片。');
  const img=await createImageBitmap(file),c=document.createElement('canvas');
  const scale=Math.min(1,2400/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
  let photo=c.toDataURL('image/webp',.9);
  if(photo.length>2100000)photo=c.toDataURL('image/webp',.68);
  if(r!==revision)return;
  await put('photo',photo);if(r!==revision)return;
  cfg.source='photo';delete cfg.chosen;lastId='';mount(photo);apply();save();status('已应用图片，仅保存在本机。');
 }catch{status('图片无法读取或保存，请尝试较小的 JPG、PNG、WebP 或 AVIF 图片（最多 20 MB）。',true)}
};
const we=(route,start)=>request('we',route,start);
async function select(item,source,r){
 if(r!==revision)return;
 if(item.id!==lastId){
  if(item.size>100*1024*1024)throw Error('当前媒体超过 100 MB，请切换到较小的项目。');
  let blob;
  {
   const chunks=[];for(let start=0;start<item.size;start+=524288){
    const data=await we('media/'+item.id,start);if(r!==revision)return;
    chunks.push(Uint8Array.from(atob(data),s=>s.charCodeAt(0)));
    status('载入中 '+Math.min(100,Math.round((start+524288)/item.size*100))+'%');
   }
   blob=new Blob(chunks,{type:item.type});
  }
  if(r!==revision)return;
  mount(URL.createObjectURL(blob),item.type.startsWith('video/'));lastId=item.id;
 }
 cfg.source=source;if(source==='api')cfg.chosen=item.id;else delete cfg.chosen;
 apply();save();status((source==='follow'?'跟随中 · ':'')+item.title+(item.preview?' · 仅预览图':item.type.startsWith('video/')?' · 静音循环':' · 图片'));
}
async function follow(clicked=false){
 if(!cfg.enabled){status('请先启用皮肤，再跟随当前壁纸。');return}
 if(watching&&!clicked)return;
 const r=clicked?++revision:revision;watching=true;
 try{const item=await we('current');await select(item,'follow',r)}
 catch(e){if(revision===r)status(e.message,true)}finally{watching=false}
}
$('#follow').onclick=()=>cfg.source==='follow'?switchBase():follow(true);
setInterval(()=>{if(!document.hidden&&cfg.enabled&&cfg.source==='follow')follow()},20000);
let library=[];
function list(){
 const q=$('#search').value.trim().toLowerCase();$('#list').replaceChildren();
 for(const item of library.filter(o=>o.title.toLowerCase().includes(q)).slice(0,100)){
  const b=document.createElement('button');b.textContent=item.title+(item.preview?' · 预览':item.type.startsWith('video/')?' · 视频':'');
  b.onclick=()=>select(item,'api',++revision).catch(e=>status(e.message,true));$('#list').append(b)
 }
}
$('#search').oninput=list;
$('#browse').onclick=async()=>{
 try{status('正在请求本机接口…');library=await we('list');$('#results').hidden=!library.length;list();status(library.length?'可用项目 '+library.length+' 个，显示前 100 个匹配项。':'当前接口没有支持的项目。')}
 catch(e){status(e.message,true)}
};

let busy=false,frame=0;
function syncBusy(){
 busy=!!visible('[data-testid="stop-button"],[data-testid="stop-generating-button"],button[aria-label*="Stop generating" i],button[aria-label*="停止生成"],[data-is-streaming="true"],.result-streaming,button[aria-label="停止"],button[aria-label="Stop"]');
 $('#busy').hidden=!busy||!cfg.enabled||!cfg.dots;
}
function paint(canvas,t){
 if(!canvas||!canvas.getClientRects().length)return;
 const ctx=canvas.getContext('2d'),size=canvas.width,n=canvas.width===96?7:cfg.count,cell=size/(n+1);
 ctx.clearRect(0,0,size,size);
 ctx.fillStyle=cfg.color;ctx.shadowColor=cfg.color;ctx.shadowBlur=cell*cfg.glow/75;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let x=2*i/(n-1)-1,y=2*j/(n-1)-1,r=Math.hypot(x,y),a=Math.atan2(y,x);
  if(r>1.16)continue;
  const p=cfg.pattern==='wave'?x*3.6+y*1.8:cfg.pattern==='bloom'?r*6:cfg.pattern==='radar'?a:cfg.pattern==='vortex'?a*2+r*5:cfg.pattern==='pulse'?Math.abs(x)+Math.abs(y):r*1.2;
  const w=cfg.pattern==='pulse'?Math.pow(Math.abs(Math.cos(t*1.1-p)),6):.5+.5*Math.cos(t-p);
  const amp=(.38+.62*w)*(1-Math.max(0,r-.7)*.68),radius=cell*.40*amp;
  ctx.globalAlpha=.22+amp*.78;
  ctx.beginPath();const cx=(i+1)*cell,cy=(j+1)*cell;
  if(cfg.shape==='circle')ctx.arc(cx,cy,radius,0,Math.PI*2);
  else if(cfg.shape==='square')ctx.rect(cx-radius,cy-radius,2*radius,2*radius);
  else{ctx.moveTo(cx,cy-radius*1.3);ctx.lineTo(cx+radius*1.3,cy);ctx.lineTo(cx,cy+radius*1.3);ctx.lineTo(cx-radius*1.3,cy)}
  ctx.fill();
 }
}
function draw(ms){
 cancelAnimationFrame(frame);
 const t=moving()?ms*.003*cfg.speed/100*(busy?1.65:1):.6;
 all('canvas').forEach(c=>paint(c,t));

 if(moving()&&!document.hidden){const tick=now=>{if(now-ms>=32)draw(now);else frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)}
}
document.addEventListener('visibilitychange',apply);reduced.addEventListener('change',apply);
let pending=false;
const activeSelector='[data-app-shell-active-page="true"]';
function visible(query,root=document){
 return [...root.querySelectorAll(query)].find(node=>!node.closest('[inert],[hidden],[data-app-shell-active-page="false"],[aria-hidden="true"]')&&node.getClientRects().length);
}
function adapt(){
 pending=false;
 if(!cfg.enabled)return;
 const active=visible(activeSelector)||document;
 const scope=visible('main.main-surface,[data-app-shell-main-surface]',active)||active;
 const selected=new Map(),clear=new Set();
 const mark=(node,kind)=>{
   if(!node||node===document.body||node.closest('[role="dialog"],dialog,[role="menu"]'))return;
   selected.set(node,kind);
   for(let p=node.parentElement;p&&p!==document.body;p=p.parentElement)clear.add(p);
 };
 mark(visible('aside[data-app-shell-left-panel-appearance],aside.app-shell-left-panel')||visible('[data-app-shell-leading-sidebar],aside[data-app-shell-page-sidebar]'),'side');
 mark(visible('[data-app-shell-main-titlebar],header.app-header-tint,header[data-app-shell-titlebar]')||visible('[data-app-shell-inline-titlebar],[data-app-shell-page-header]'),'top');
 const target=visible('[data-chatgpt-composer],[data-codex-composer-root],[data-codex-composer]',scope)||visible('[data-chatgpt-composer],[data-codex-composer-root],[data-codex-composer]',active);
 const chromeBox='.composer-surface-chrome,[data-composer-surface-variant][data-composer-radius-variant],[class*="_ComposerLayoutRoot_"]';
 let glass=target?(visible(chromeBox,target)||target.closest(chromeBox)||visible('[data-composer-body]',target)||visible('[data-composer-floating-surface]',target)||target):visible(chromeBox,scope);
 if(glass&&glass.getBoundingClientRect().height>innerHeight*.72)glass=null;
 if(glass){mark(glass,'composer');if(target&&target!==glass)clear.add(target)}
 attachLens(glass);
 for(const el of document.querySelectorAll('[data-neo-glass]'))if(!selected.has(el))el.removeAttribute('data-neo-glass');
 for(const el of document.querySelectorAll('[data-neo-clear]'))if(!clear.has(el))el.removeAttribute('data-neo-clear');
 for(const [el,kind] of selected)if(el.dataset.neoGlass!==kind)el.dataset.neoGlass=kind;
 for(const el of clear)if(!el.hasAttribute('data-neo-clear'))el.setAttribute('data-neo-clear','');
 syncBusy();
}

const observer=new MutationObserver(()=>{
 if(!bg.isConnected||!host.isConnected||!filterRoot.isConnected)globalThis.neoRepair?.();
 if(!pending){pending=true;setTimeout(adapt,100)}
});
function observe(){observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-app-shell-active-page','data-is-streaming','data-turn-finishing','aria-label','data-testid','hidden','inert']})}
let last;
window.addEventListener('pointermove',e=>{
 if(!moving()||!cfg.tilt||e.pointerType==='touch')return;
 const {clientX:x,clientY:y}=e;
 mediaBox.style.translate=(x/innerWidth-.5)*14+'px '+(y/innerHeight-.5)*14+'px';
 const glass=e.target.closest?.('[data-neo-glass],.neo-glass');
 if(last&&last!==glass){last.style.removeProperty('--nx');last.style.removeProperty('--ny')}
 if(glass){const b=glass.getBoundingClientRect();glass.style.setProperty('--nx',x-b.left+'px');glass.style.setProperty('--ny',y-b.top+'px')}
 last=glass;
 if(!$('#panel').hidden){const b=$('#panel').getBoundingClientRect();host.style.setProperty('--px',x-b.left+'px');host.style.setProperty('--py',y-b.top+'px')}
},{passive:true});
window.addEventListener('pointerdown',e=>{
 if(!cfg.ripple||!moving()||e.button!==0)return;
 const ring=document.createElement('i');
 ring.style.cssText='position:fixed;pointer-events:none;width:54px;height:54px;border:1px solid #ffffffa0;background:radial-gradient(transparent 45%,#f0fbff40);border-radius:50%;left:'+(e.clientX-27)+'px;top:'+(e.clientY-27)+'px';
 panel.append(ring);
 const anim=ring.animate([{scale:'.14',opacity:1},{scale:'1.55',opacity:0}],{duration:490,easing:'ease-out'});anim.onfinish=()=>ring.remove();
},{passive:true});
status('图片只存于本机。跟随当前会连接已运行的 Wallpaper Engine。');
if(cfg.enabled)observe();
adapt();apply();
function resumeWallpaper(){
 if(cfg.source==='follow')follow();
 if(cfg.source==='api'&&lastId!==cfg.chosen)void(async()=>{
 try{const r=revision;const item=(await we('list')).find(o=>o.id===cfg.chosen);if(item)await select(item,'api',r);else status('之前选取的项目不可用。',true)}
 catch(e){status(e.message,true)}
 })();
}
if(cfg.enabled)resumeWallpaper();
})();
