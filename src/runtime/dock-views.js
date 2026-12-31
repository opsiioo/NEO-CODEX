/* NEO-CODEX · modified Prism 0.4.4 · GPL-3.0-only */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for Wallpaper Engine support. */
/* Codex Prism Dock · GPL-3.0-only · 2026-12-14 · Modified 2026-12-18
 * Only trusted paths go into SVG. Filenames and labels are always text nodes. */
const paths = {
  glass:'M3 9 12 4 21 9 12 14Z M3 13 12 18 21 13 M3 17 12 22 21 17',
  matrix:'M5 5h.4M12 5h.4M19 5h.4M5 12h.4M12 12h.4M19 12h.4M5 19h.4M12 19h.4M19 19h.4',
  appearance:'M12 3a9 9 0 1 0 0 18c1.7 0 2.1-1.4 1.3-2.6-1.1-1.7.1-3.5 2.2-3.5H18a3 3 0 0 0 3-3C21 7 17 3 12 3ZM7.4 11h.1m2.4-3.8h.1m4.2.1h.1m2.8 3.2h.1',
  wallpaper:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 5 5 3-3 5 5M14.5 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Z',
  motion:'M2 13h4l3.5-9 5 16 3.5-10 2 3h2',
  mascot:'M4 13V4l5 3h6l5-3v9c0 4-3 7-8 7s-8-3-8-7Zm5-1v1m6-1v1m-4 3h2',
  system:'m9 4 1-2h4l1 2 2 1 2.4-.1 2 3.6L20 11v2l1.4 2.5-2 3.6L17 19l-2 1-1 2h-4l-1-2-2-1-2.4.1-2-3.6L4 13v-2L2.6 8.5l2-3.6L7 5l2-1Zm-.5 8a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0Z',
  close:'M6 6l12 12m0-12L6 18', pin:'M8 3h8l-1 7 3 3v2H6v-2l3-3-1-7Zm4 12v6', check:'m5 12 4.2 4.2L19 6.5',
  add:'M12 4v16M4 12h16', heart:'M20 5c-2.5-2.5-6.2-1.6-8 1-1.8-2.6-5.5-3.5-8-1-5.4 5.4 1 10 8 16 7-6 13.4-10.6 8-16Z',
  star:'m12 2.5 3 6.1 6.8 1-4.9 4.7 1.2 6.7-6.1-3.2L5.9 21l1.2-6.7-4.9-4.7 6.8-1Z',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  upload:'M5 15v4q0 1 1 1h12q1 0 1-1v-4M12 16V4m-5 5 5-5 5 5',
  undo:'M4 10h10a6 6 0 0 1 0 12M9 5 4 10l5 5', play:'M7 4v16l13-8Z', arrow:'m9 6 6 6-6 6',
  moon:'M20 14A8 8 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z',
  sun:'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
  hide:'m3 3 18 18M6 7q-2 2-4 5 6 9 13 6m3-2q2-1 4-4-5-8-12-7M9 10q-2 6 5 5',
  reload:'M4 11a8 8 0 1 1 2 7M4 4v7h7', keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm3 4h.1m3 0h.1m3 0h.1m3 0h.1M7 12h.1m3 0h.1m3 0h.1m3 0h.1M9 15h6',
};
function el(tag, cls, ...content) {
  const node = doc.createElement(tag);
  if (cls) node.className = cls;
  for (const item of content) if (item != null && item !== false) node.append(item);
  return node;
}
function icon(name, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = doc.createElementNS(ns,'svg');
  const attr = (item,obj) => Object.entries(obj).forEach(([k,v])=>item.setAttribute(k,v));
  attr(svg,{ width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
    'stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true });
  const path = doc.createElementNS(ns,'path');
  attr(path,{ d: paths[name] });
  svg.append(path);
  return svg;
}
const mark = () => neoMark();
function button(cls,label,run,...content) {
  const node = el('button',cls,...(content.length ? content : [label]));
  node.type = 'button';
  node.setAttribute('aria-label',label);
  node.dataset.focus = label;
  node.onclick = run;
  return node;
}
function action(name,label,run) {
  const node = button('icon-button',label,run,icon(name,16));
  node.title = label;
  return node;
}
const pressed = (b,on) => { setAttr(b,'aria-pressed',!!on);return b; };
const note = label => el('p','hint',label);
const line = (label,control) => el('div','setting',el('span','setting-label',label),control);
const card = (...items) => el('section','dock-group',...items);
const heading = (label,end) => el('div','section-head',el('h3','',label),end);
function toggle(label,on,run,help='') {
  const b = button('switch',label,()=>run(!on),el('span'));
  b.setAttribute('role','switch');
  if(help){b.title=help;b.setAttribute('aria-description',help);}
  setAttr(b,'aria-checked',!!on);
  return b;
}
function prismSwitch(label) {
  return toggle(label,config.enabled,v=>patchConfig({enabled:v}),
    text('总开关。关闭后恢复 Codex 原界面，保留你的 Prism 设置。','Turn off Prism to restore the native interface and keep your preferences.'));
}
function segments(label,pairs,current,pick,cls='') {
  const bar = el('div','segments '+cls);
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label',label);
  for (const [value,title] of pairs) {
    const b = pressed(button('segment',title,()=>pick(value)),current === value);
    b.dataset.focus=label+'/'+value;
    bar.append(b);
  }
  return bar;
}
function slider(title,key,max,group='',unit='%') {
  const value = group ? config[group][key] : config[key];
  const control = el('input','slider');
  const output = el('output','metric');
  Object.assign(control,{type:'range', min:'0',max:String(max),value});
  control.setAttribute('aria-label',title);
  control.dataset.focus=key;
  const update = () => {
    control.style.setProperty('--amount', (+control.value / max * 100)+'%');
    output.textContent = control.value + unit;
  };
  update();
  const change = save => {
    update();
    const patch = { [key]: +control.value };
    patchConfig(group ? { [group]:patch } : patch,save);
  };
  control.oninput = () => change(false);
  control.onchange = () => change(true);
  return el('label','range-row',el('span','',title),control,output);
}
const tabInfo = () => [
  ['appearance',text('外观','Look')],['wallpaper',text('壁纸','Gallery')],
  ['motion',text('动效','Motion')],['mascot',text('伙伴','Pets')],['glass',text('面板','Panel')],['matrix',text('点阵','Dots')],['system',text('系统','System')],
];
function nativeExportCard(ui) {
  const label=text('原生主题导出','Native theme export');
  const group=card(heading(label,toggle(label,config.nativeExport,v=>patchConfig({nativeExport:v}),
    text('显示主题复制工具，方便把当前配色和字体导入 Codex。','Show the tool for copying the current colors and fonts into Codex.'))));
  if (!config.nativeExport) return group;
  const dark=mode()==='dark';
  const variant=dark?text('深色','Dark'):text('浅色','Light');
  const sample=el('span','cp-export-palette',el('i'),el('i'),el('i'),variant);
  const manual=el('textarea','cp-export-code');
  manual.readOnly=manual.hidden=true;
  manual.setAttribute('aria-label',text('主题导入码','Theme import code'));
  manual.spellcheck=false;
  const title=text('复制原生主题','Copy native theme');
  const copy=button('chip primary',title,async()=>{
    let host;
    if (palette()==='host') {
      const style=getComputedStyle(de);
      const ctx=doc.createElement('canvas').getContext('2d');
      const hex=key=>{
        const raw=style.getPropertyValue('--codex-base-'+key).trim();
        if (!ctx || !CSS.supports('color',raw)) return null;
        ctx.fillStyle=raw;
        return ctx.fillStyle;
      };
      host=[mode(),hex('surface'),hex('ink'),hex('accent')];
    }
    const code=nativeTheme({skin:palette(),accent:config.accent,tint:colors.colors?.[1],host,
      uiFont:config.uiFont,codeFont:config.codeFont});
    if (!code) {ui.toast(text('请选择一套 Prism 配色后重试','Choose a Prism palette first'));return;}
    try {
      await navigator.clipboard.writeText(code);
      manual.hidden=true;
      ui.toast(text('已复制。请到设置 → 外观 → ','Copied. Import under Settings → Appearance → ')+variant);
    } catch {
      manual.value=code;
      manual.hidden=false;
      manual.focus(); manual.select();
      ui.toast(text('按 Ctrl+C 复制已选中的主题码','Press Ctrl+C to copy the selected theme'));
    }
  },icon('copy',15),title);
  group.append(el('div','cp-export-line',sample,copy),
    note(text('在设置 → 外观中导入对应主题。仅包含配色和字体，关闭 Prism 后也能用。','Import into the matching theme in Settings → Appearance. Colors and fonts work without Prism.')),manual);
  return group;
}
function calendarSettings(ui){
  const {enabled,show}=heat.prefs;
  const record=text('记录每日 Token 用量','Track daily token usage');
  const display=text('首页显示热力图','Show heatmap on home');
  const clear=text('清空记录','Clear history');
  return card(heading(text('用量热力图','Usage heatmap')),
    line(record,toggle(record,enabled,on=>heat.change({enabled:on}),
      text('只汇总开启后收到的用量数字，不读取历史对话，也不上传。','Count only new usage reports locally. No chat history or uploads.'))),
    note(text('从开启时起，仅在本机保留近 365 天的每日 Token 总量和会话次数。关闭后停止统计，保留已有记录。',
      'Keep up to 365 days of daily token and session counts on this device, starting now. Turning off pauses tracking and keeps history.')),
    enabled && line(display,toggle(display,show,on=>heat.change({show:on}),
      text('隐藏首页卡片时仍会统计。要暂停统计，请关闭上方的记录开关。','Hiding the card keeps tracking active. Turn off tracking above to pause.'))),
    button('chip',clear,()=>ui.ask(text('清空本机所有热力图记录？此操作无法撤销。','Clear all local heatmap data? This cannot be undone.'),
      text('确认清空','Clear data'),()=>heat.change({},true))));
}
function appearanceView(ui) {
  const usageToggle=(key,label,help)=>line(label,toggle(label,config[key],on=>patchConfig({[key]:on}),help));
  const themes = el('div','theme-grid');
  const auto = config.themeMode === 'auto';
  const native = palette() === 'host';
  for (const [key,variant,name] of [
    ['obsidian','dark',text('黑曜','Obsidian')],['warm','dark',text('暖炭','Charcoal')],
    ['crystal','light',text('冷晶','Crystal')],['alabaster','light',text('暖白','Alabaster')],
  ]) {
    const selected = palette() === key;
    const image = el('div','model',el('div','model-side',el('i'),el('i'),el('i')),el('div','model-chat',el('b'),el('i'),el('i'),el('div','model-input',el('span'))));
    const label = el('span','model-name',icon(variant==='dark'?'moon':'sun',14),name,selected && el('span','checked',icon('check',13)));
    const b = button('theme-card',name,() => {
      patchConfig({ enabled:true, themeMode:auto && mode()===variant ? 'auto' : variant, [variant==='dark'?'darkPalette':'lightPreset']:key });
    }, image,label);
    b.dataset.themeKey = key;
    themes.append(pressed(b,selected));
  }
  const follow = text('跟随 Codex','Follow Codex');
  const tone = el('div','swatches');
  for (const [key,label] of [['follow',text('随主题','Theme')],['cobalt',text('钴蓝','Cobalt')],['iris',text('鸢尾','Iris')],['amber',text('琥珀','Amber')],['mono',text('银灰','Silver')]]) {
    const b = pressed(button('dot',label,()=>patchConfig({accent:key}),config.accent===key ? icon('check',14) : el('i')),config.accent===key);
    b.title=label; b.dataset.tone=key;
    tone.append(b);
  }
  const autoLabel=text('壁纸智能取色','Wallpaper colors');

  const autoOn=config.autoTint && config.accent==='follow';
  const tintStrip=el('div','tint-strip',...Array.from({length:4},()=>el('i')));
  tintStrip.setAttribute('aria-hidden','true');
  const nativeLabel=text('原生配色','Native colors');
  const dotLabel=text('Dot 背景适配','Dot background');
  const titleLabel=text('沉浸式标题栏','Immersive title bar');
  const fused=ui.neo.fused();
  const surfaces=card(
    ui.neo.frameControls(),
    note(fused?text('左侧栏独立，右侧壁纸延伸到窗口顶部。','Wallpaper reaches the top of the right pane.'):text('左侧栏与顶栏共用一整块玻璃，右侧保留对话背景。','The sidebar and top bar share one glass sheet.')),
    line(dotLabel,toggle(dotLabel,config.dotBackground,v=>patchConfig({dotBackground:v}),
      text('让 Dot 小窗口也显示你的 Prism 壁纸。','Show your Prism wallpaper in the Dot window too.'))),
    fused&&line(titleLabel,toggle(titleLabel,config.immersiveTitle,v=>patchConfig({immersiveTitle:v}),
      text('把壁纸延伸到顶部菜单后方，可选择透明度和模糊效果。','Extend the wallpaper behind the top menu and choose a finish.'))),
    fused && config.immersiveTitle && segments(text('标题栏样式','Title style'),[
      ['clear',text('通透','Clear')],['mist',text('磨砂','Frosted')],['veil',text('沉浸','Focus')]],
      config.titleStyle,v=>patchConfig({titleStyle:v}),'wide bar-styles'),
    fused && config.immersiveTitle && note(!config.wallpaper.enabled&&!paper.engineActive
      ? text('开启壁纸后，画面会延伸到菜单栏。','Enable wallpaper to extend it behind the menu.')
      : config.titleStyle==='veil' ? text('菜单常驻，悬停或键盘聚焦时提亮。','Menus brighten on hover and keyboard focus.')
      : config.titleStyle==='mist' ? text('只柔化顶部菜单，轻量模式下保留底色。','Softens the top row. Lightweight mode keeps only the tint.')
      : text('壁纸直接延伸至窗口顶端。','Extends wallpaper to the window edge.')));
  const corner=text('圆角','Corners');
  return [
    el('section','themes',heading(text('配色方案','Palette'),el('label','mini-switch',follow,toggle(follow,auto,on=>patchConfig({themeMode:on?'auto':mode()}),
      text('跟随 Codex 的深色或浅色模式切换配色。','Match the light or dark mode selected in Codex.')))),themes),
    ui.neo.sharedSurface(),
    ui.neo.typography(),
    surfaces,
    card(heading(text('对话用量','Conversation usage')),
      usageToggle('contextCapsule',text('上下文胶囊','Context capsule'),text('显示这次对话已使用的上下文比例。','Show how much of the context window this chat has used.')),
      usageToggle('hideNativeRing',text('隐藏原生上下文圆环','Hide native context ring'),text('只隐藏 Codex 自带的圆环。开启上下文胶囊后，可悬停查看原生详情。','Hide the Codex ring. Hover the Context capsule for native details when available.')),
      usageToggle('cacheHitRate',text('缓存命中率','Cache hit rate'),text('显示输入 token 中命中缓存的比例，可选会话累计或本次请求。','Show the share of input tokens served from cache for the session or the latest request.')),
      config.cacheHitRate && segments(text('缓存统计范围','Cache scope'),[
        ['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]],
        config.cacheScope,cacheScope=>patchConfig({cacheScope}),'wide'),
      config.cacheHitRate && note(text('悬停在「缓存」上可对照两项命中率和 token 数。',
        'Hover over Cache to compare both rates and token counts.')),
      usageToggle('outputTps',text('输出速度 · TPS','Output speed · TPS'),text('显示两次用量更新之间平均每秒输出的 token 数，包含等待时间。','Show average output tokens per second between reports, including waits.')),
      config.outputTps && note(text('TPS 是两次用量更新之间每秒输出的 token 数，包含等待时间。新一轮先沿用上次读数，无法确认会话时显示 —。',
        'TPS counts output tokens per second between usage reports, including waits. The previous reading stays until a new one is available for the same chat.'))),
    calendarSettings(ui),
    card(line(el('span','tint-label',autoLabel,tintStrip),
          toggle(autoLabel,autoOn,on=>patchConfig(on?{accent:'follow',autoTint:true}:{autoTint:false}),
            text('从壁纸提取强调色。手动选择强调色会关闭自动取色。','Pick an accent from the wallpaper. Choosing an accent manually overrides it.'))),
      autoOn && !config.wallpaper.enabled && note(text('打开壁纸后，强调色会随画面变化。','Enable a wallpaper to sample its colors.')),
      line(text('强调色','Accent'),tone),
      line(corner,segments(corner,[['sharp',text('利落','Crisp')],['balanced',text('均衡','Balanced')],['soft',text('圆润','Soft')]],config.cornerStyle,v=>patchConfig({cornerStyle:v})))),
    ui.neo.glowControls(),
    ui.neo.codeControls(),
    ui.neo.flowControls(),
    ui.neo.pointerControls(),
    nativeExportCard(ui),
    line(nativeLabel,toggle(nativeLabel,native,on=>patchConfig(on ? {themeMode:'auto',darkPalette:'host',lightPreset:'host'} : {darkPalette:'obsidian',lightPreset:'crystal'}),
      text('使用 Codex 自带的深浅配色，保留 Prism 的其他效果。','Use the built-in Codex palette and keep other Prism effects.'))),
  ];
}
function wallpaperView(ui) {
  const wp = config.wallpaper;
  const update = obj => patchConfig({wallpaper:obj});
  const active = wp.scene || wp.file;
  const names = [
    text('极光湾','Aurora'),text('晚霞','Afterglow'),text('月海','Moonrise'),
    text('雾岚','Haze'),text('暖沙','Dunes'),text('碧湖','Lagoon'),
  ];
  const items = [
    {key:catalogs.spectrum.file,name:text('极光流光','Prism Spectrum'),media:catalogs.spectrum,featured:true},
    ...catalogs.scenes.map((key,i)=>({key,name:names[i],scene:true})),
    ...wp.library.map(m=>({key:m.file,name:m.name,media:m})),
  ];
  const filters = [['all',text('精选','Scenes')],['local',text('本地','Local')],['favorites',text('收藏','Saved')],['recent',text('最近','Recent')]];
  const tabs = segments(text('图库','Gallery'),filters,ui.filter,v=>{ui.filter=v;ui.refresh();},'wide');
  const list = ui.filter==='all' ? items.filter(x=>x.scene || x.featured) : ui.filter==='local' ? items.filter(x=>x.media && !x.featured)
    : wp[ui.filter].map(key=>items.find(x=>x.key===key)).filter(Boolean);
  const tiles = el('div','scene-grid');
  for (const {key,scene,name,media,featured} of list) {
    const selected = key === active && wp.enabled&&!paper.engineActive;
    const fav = wp.favorites.includes(key);
    const thumb = featured ? catalogs.videoPreview : scene ? sceneImage(key)
      : thumbs[key] || (!media.mime.startsWith('video/') && paper.getPreviewUrl(key));
    const tile = el('div',featured ? 'scene-tile featured-video' : 'scene-tile');
    const apply = () => {
      ui.neo.chooseGallery();
      const recent = [key,...wp.recent.filter(x=>x!==key)].slice(0,12);
      if (featured && selected && !paper.getPreviewUrl(key)) {
        if (!ui.busy && sendHost({type:'requestSync'})) ui.loading();
        return;
      }
      if (media && !paper.getPreviewUrl(key)) ui.loading();
      patchConfig({enabled:true,wallpaper:{enabled:true,scene:scene?key:'',recent,
        ...(media && {...media,kind:media.mime.startsWith('video/')?'video':'image'})}});
    };
    const preview = thumb ? el('img','') : icon(media?.mime.startsWith('video/')?'play':'wallpaper',22);
    if (thumb) {preview.src=thumb; preview.alt='';}
    const pick = pressed(button('preview',name,apply,preview,
      el('span','scene-name',name),selected && el('span','checked',icon('check',13))),selected);
    if (featured) {
      pick.append(el('span','scene-video-label',icon('play',12),text('视频','Video'),' · 0:12'));
      pick.title=name+' · 1080p60';
      pick.setAttribute('aria-description',text('演示同款视频壁纸，12 秒循环','Video wallpaper from the demo, 12-second loop'));
    } else pick.title=name;
    const like = pressed(action('heart',(fav?text('取消收藏 ','Unsave '):text('收藏 ','Save '))+name,
      ()=> update({favorites:fav?wp.favorites.filter(f=>f!==key):[key,...wp.favorites]})),fav);
    tile.append(pick,like);
    if (media && !featured && ui.filter==='local') tile.append(action('close',text('移除 ','Remove ')+name,()=>
      ui.ask(text('从图库移除这张壁纸？','Remove from library?'),text('移除','Remove'),()=>sendHost({type:'wallpaperClear',file:key}))));
    tiles.append(tile);
  }
  const title = text('壁纸','Wallpaper');
  const power = toggle(title,wp.enabled&&!paper.engineActive,v=>{
    if(v)ui.neo.chooseGallery();
    update({enabled:v,...(v&&!active?{scene:catalogs.scenes[0]}:{})});
  },
    text('显示所选图片或视频。关闭后仍会保留选择。','Show the selected wallpaper. Turning it off keeps your selection.'));
  power.disabled = !active&&!catalogs.scenes.length;
  const uploadLabel = text('导入图片或视频','Import image or video');
  const upload = button('upload',uploadLabel,ui.pick,icon('upload',16),uploadLabel);
  upload.disabled = ui.busy;
  const empty = ui.filter==='local' ? text('可导入 25 MB 内的图片或 50 MB 内的视频。','Images up to 25 MB or videos up to 50 MB.') :
    ui.filter==='favorites' ? text('点击缩略图上的心形即可收藏。','Select a heart to save a wallpaper.') : text('用过的壁纸会出现在这里。','Recently used wallpapers appear here.');
  const fit=text('填充方式','Fit'),pos=text('对齐','Align'),pause=text('失焦时暂停视频','Pause video on blur');
  return [
    el('section','themes',heading(text('壁纸画廊','Wallpapers'),power),tabs,list.length?tiles:note(empty),upload),
    card(heading(text('光学调节','Optics')),
      ...[['dim',text('底色遮罩','Tint'),90],['blur',text('景深模糊','Blur'),24],['convOverlay',text('对话蒙版','Chat mask'),85]].map(([key,label,max])=>slider(label,key,max,'wallpaper',key==='blur'?'px':'%'))),
    card(line(fit,segments(fit,[['cover',text('铺满','Cover')],['contain',text('完整','Contain')],['native',text('原像素','Native')]],wp.fit,v=>update({fit:v}))),
      segments(pos,[['left','←'],['top','↑'],['center',text('居中','Center')],['bottom','↓'],['right','→']],wp.position,v=>update({position:v}),'wide'),
      wp.fit==='native' && note(text('原像素仅缩小，不放大。画面较小时会留边。','Scales down only. Small sources may have margins.')),
      line(pause,toggle(pause,wp.pauseOnBlur,v=>update({pauseOnBlur:v}),
        text('切换到其他窗口时暂停视频壁纸。只影响视频，不影响字符波纹。','Pause video wallpaper when switching windows. Character ripples are controlled separately.'))),
      config.blurSaver && !wp.pauseOnBlur && note(text('若想切换窗口后继续播放，还需关闭「动效」里的「切换窗口时暂停动效」。','To keep playing, also turn off Pause effects on blur in Motion.'))),
    card(heading(text('引擎渲染清晰度','Engine resolution')),
      segments(text('渲染分辨率','Render resolution'),[['auto',text('自动','Auto')],['720','720p'],['1080','1080p'],['1440','1440p']],wp.quality||'auto',v=>update({quality:v}),'wide'),
      note(text('自动按窗口大小和系统缩放选择 1080p 或 1440p。直放视频和图片使用原始分辨率。','Auto selects 1080p or 1440p based on window size and display scale. Direct video and images retain source resolution.')),
      note(text('场景和网页沿用同一壁纸在桌面保存的组件和动效设置。','Scenes and web projects use saved desktop effects and widgets for the same wallpaper.'))),
  ];
}
function motionView(ui) {
  function option(key,label,hint) {
    const control=toggle(label,config[key],v=>patchConfig({[key]:v}),hint);
    control.dataset.setting=key;
    return el('div','cp-motion-option',el('div','',el('strong','',label),note(hint)),control);
  }
  const previews=el('div','tricks task-previews');
  for(const [kind,name] of [['editing',text('写代码','Coding')],['testing',text('测试','Tests')],['approval',text('待确认','Approval')]]) {
    const b=button('chip',name,()=>{
      if(!effects.preview(kind))ui.toast(text('打开对话后即可预览','Open a conversation to preview'));
    },icon('play',12),name);
    b.dataset.activity=kind;
    b.disabled=!config.enabled || !(config.taskIsland || (moving() && (config.taskFlow || (config.petWorkbench && config.mascot.enabled))));
    previews.append(b);
  }
  const light=text('轻量模式','Lightweight mode'), reduce=text('简化 Codex 动效','Reduce Codex motion');
  const caretTitle=text('平滑光标','Smooth caret'),liga=text('代码连字','Code ligatures');
  function font(key,label,sample) {
    const preview = el('p','font-sample',sample);
    if (config[key]!=='default') preview.style.fontFamily=config[key];
    else if (key==='codeFont') preview.style.fontFamily='var(--font-mono)';
    const input = el('input','font-input');
    input.placeholder=text('输入本机字体名称','Local font name');
    input.value=config[key]==='default'?'':config[key];
    input.dataset.focus=key;
    input.setAttribute('aria-label',label);
    input.maxLength=80;
    input.onkeydown = e => { if (e.key==='Enter') input.blur(); };
    input.onchange = () => patchConfig({[key]:input.value.replace(/[\u0000-\u001f\u007f;"'<>\\]/g,'').trim()||'default'});
    const choices = key==='codeFont' ? ['Cascadia Code','Consolas','JetBrains Mono'] : ['Segoe UI Variable Text','Microsoft YaHei UI','Inter'];
    return card(heading(label),preview,input,el('div','wrap',...['default',...choices].map(val=>pressed(
      button('chip',val==='default'?text('默认','Default'):val,()=>patchConfig({[key]:val})),config[key]===val))));
  }
  return [
    card(heading(text('动效强度','Motion')),
      segments('motion',[['off',text('关闭','Off')],['reduced',text('轻微','Minimal')],['smooth',text('顺滑','Smooth')],['ultra',text('灵动','Ultra')]],config.motionLevel,v=>patchConfig({motionLevel:v}),'wide'),
      line(caretTitle,toggle(caretTitle,config.smoothCaret,v=>patchConfig({smoothCaret:v}),
        text('打字时光标会平滑移动。需要选择顺滑或灵动。','Animate the caret as you type. Requires Smooth or Ultra.'))),
      !moving() && note(text('轻微、关闭或系统减少动态效果时，使用原生光标。','Minimal, Off and reduced motion use the native caret.'))),
    card(heading(text('任务反馈','Task feedback'),icon('motion',16)),
      option('taskFlow',text('任务流光','Task glow'),
        text('任务开始或完成时，输入框边缘会闪过一道光。','A light runs around the input box when a task starts or finishes.')),
      option('taskIsland',text('顶部任务进度','Task progress at the top'),
        text('显示当前步骤和用时，切换对话或窗口可续计。文件数和测试结果由 Codex 提供。','Show the current step and keep time across chats and windows. File counts and test results come from Codex.')),
      option('petWorkbench',text('桌宠工作台','Pet workbench'),
        text('写代码、测试或等待确认时，桌宠会换上对应的道具。','Pets use different props for coding, testing and approval requests.')),
      !config.mascot.enabled && note(text('在「伙伴」中打开桌宠即可看到工作台。','Enable a companion in Pets to see its desk.')),
      previews,note(text('只在本机预览，不会执行命令或发送消息。','Local previews never run commands or send messages.'))),
    card(heading(text('渲染性能','Rendering'),icon('system',16)),
      option('adaptiveFps',text('自适应帧率','Adaptive frame rate'),
        text('卡顿时降低光效帧率。滚动或快速划过左栏时，桌宠会短暂停住。','Slow down lighting effects under load. Pets briefly hold still during scrolls and fast sidebar sweeps.')),
      option('highRefresh',text('高刷新率适配','High refresh rate'),
        text('让边光和玻璃高光更紧跟鼠标。视频壁纸仍按自身帧率播放。','Make edge and glass highlights follow the pointer more closely. Video frame rate is unchanged.')),
      option('longChat',text('长对话优化','Long conversations'),
        text('对话达到 24 轮后，只给屏幕附近和最新一轮的消息绘制气泡特效。','From 24 turns on, draw bubble effects only near the screen and on the latest turn.')),
      option('deepSleep',text('最小化时深度休眠','Free effects when hidden'),
        text('窗口隐藏或最小化后，暂停视频并释放光效和桌宠占用的显存。返回时自动恢复。','Pause video and free graphics memory for lighting and pets while hidden or minimized. Restore them when visible.'))),
    card(heading(text('智能节能','Smart power saving'),icon('motion',16)),
      option('onDemand',text('空闲时暂停装饰','Pause idle effects'),
        text('闲置时暂停桌宠和普通光晕。「持续波动」开启时保留低帧率动画。','After about 5 seconds of inactivity, pause the glow and idle pets. New chat ripples keep moving slowly.')),
      option('smartVideo',text('阅读时降低视频帧率','Lower video FPS when idle'),
        text('静置时极光流光降至 30 帧，导入视频也会尝试降帧。播放速度不变。','When idle, Spectrum drops from 60 to 30 fps. Prism also tries to limit high-FPS imports. Playback speed stays the same.')),
      option('freezeOnScroll',text('滚动时暂停视频','Pause video while scrolling'),
        text('仅暂停画廊视频。滚动和快速划过侧栏时，Wallpaper Engine 继续播放。','Only pauses gallery video. Wallpaper Engine keeps playing while scrolling or sweeping the sidebar.')),
      option('blurSaver',text('切换窗口时暂停动效','Pause effects on blur'),
        text('暂停视频和光效，任务进度照常更新。后台播放需同时关闭此项和「壁纸 → 失焦时暂停视频」。','Pause video and lighting while task progress stays live. For background playback, turn off both this and Pause video on blur in Gallery.')),
      option('inputPriority',text('打字时暂停视频','Pause video while typing'),
        text('仅暂停画廊视频，结束输入约 0.3 秒后续播。Wallpaper Engine 保持播放。','Gallery video resumes about 0.3 s after typing or composition. Wallpaper Engine keeps playing.'))),
    card(heading(text('性能','Performance')),
      line(light,toggle(light,config.performanceMode,v=>patchConfig({performanceMode:v}),
        text('保留壁纸、光标和桌宠，关闭字符波纹、动态边光和玻璃折射。','Keep wallpaper, the caret and pets. Turn off character ripples, moving edges and refraction.'))),
      note(text('关闭字符波纹、动态边光和玻璃折射。保留壁纸、静态光晕、光标和桌宠。','Turn off character ripples, moving edges and refraction. Keep wallpaper, a static glow, the caret and pets.')),
      line(reduce,toggle(reduce,config.reduceCodexMotion,v=>patchConfig({reduceCodexMotion:v}),
        text('缩短 Codex 界面过渡，保留进度提示和 Prism 特效。','Shorten Codex transitions and keep progress indicators and Prism effects.'))),
      note(text('减少左栏、对话和菜单的过渡动画。保留进度提示和 Prism 字符波纹。','Reduce sidebar, chat and menu transitions. Keep progress indicators and Prism ripples.'))),
    font('uiFont',text('界面字体','Interface font'),text('光线穿过棱镜 Aa 0123','Light through glass Aa 0123')),
    font('codeFont',text('代码字体','Code font'),'const hue = x => x * 360'),
    line(liga,toggle(liga,config.codeLigatures,v=>patchConfig({codeLigatures:v}),
      text('支持连字的字体会把 !=、=> 等符号组合显示，复制的代码不变。','Supported fonts join symbols such as != and =>. Copied code stays the same.'))),
  ];
}

function bondPanel() {
  const snapshot = mascot.bond();
  const level = bondCore.resolveBondLevel(snapshot.pets[petLineup(config.mascot)[0]].xp);
  const names = text('轻触,抚摸,甜甜圈,咖啡,唤醒,叠叠乐,抛接,彩虹猫,标点,敬礼,小剧场,交接,复制代码,水波,完成任务,导入壁纸,碰面,迷你蟹',
    'Poke,Pet,Donut,Coffee,Wake,Stack,Toss,Rainbow,Typing,Salute,Theater,Switch,Copy code,Ripple,Complete,Import,Meet,Minis').split(',');
  const progress = el('div','bond-meter',el('i'));
  progress.firstChild.style.width = level.progress*100+'%';
  const entries = el('div','bond-grid', ...bondCore.CODEX_CATALOG.map((e,i)=>{
    const count = snapshot.codex[e.id]?.n || 0;
    const entry = el('span',count?'found':'',names[i]);
    entry.title = count ? names[i]+' × '+count : text('尚未发现','Undiscovered');
    return entry;
  }));
  return el('div','bond',heading(text('互动图鉴','Discoveries'),el('span','metric',Object.keys(snapshot.codex).length+' / '+names.length)),
    el('div','setting','Lv. '+level.lv,el('small','',level.xp+' XP')),progress,entries);
}
function mascotView(ui) {
  const pet = config.mascot, update = obj => patchConfig({mascot:obj});
  const title = text('像素伙伴','Pixel companions');
  const names={cat:text('紫猫','Cat'),clawd:'Clawd',dragon:text('小龙','Dragon'),whale:text('蓝鲸','Whale')};
  const members=petLineup(pet), all=Object.keys(names);
  const custom=text('自由编队','Custom team');
  const winter=text('全员冬装','Winter wardrobe');
  const snow=text('打字落雪','Typing snow');
  const roster=el('div','roster pet-gallery');
  const outfitRow=el('div','outfit-picks');
  const pick=(kind)=>{
    const lineup=members.includes(kind)?members.filter(k=>k!==kind):[...members,kind];
    if(!lineup.length)return ui.toast(text('至少保留一只伙伴','Keep at least one companion'));
    update({lineup});
  };
  for(const [kind,label] of Object.entries(names)){
    const canvas=el('canvas','portrait');
    canvas.width=104;canvas.height=80;
    canvas.setAttribute('aria-hidden','true');
    const wears=pet.winterPets.includes(kind);
    mascotRig.mascotArt.drawMainActor(canvas.getContext('2d'),kind,'idle',0,5,7,4,{winter:pet.winter && wears,reduced:true});
    const index=members.indexOf(kind);
    const active=pet.customTeam ? index>=0 : pet.species===kind;
    const choose=()=>pet.customTeam?pick(kind):patchConfig({enabled:true,mascot:{species:kind,enabled:true}});
    const badge=el('span','pet-index',pet.customTeam && index>=0 ? String(index+1) : icon('check',11));
    badge.setAttribute('aria-hidden','true');
    const tile=pressed(button('portrait-button',label,choose,active && badge,canvas,label),active);
    tile.dataset.species=kind;
    roster.append(tile);
    if(pet.winter){
      const dress=pressed(button('chip',label+text('冬装',' outfit'),()=>{
        const winterPets=wears?pet.winterPets.filter(k=>k!==kind):[...pet.winterPets,kind];
        update({winterPets,winter:!!winterPets.length});
      },wears && icon('check',12),label),wears);
      outfitRow.append(dress);
    }
  }
  function orderRow(){
    const row=el('div','team-slots');
    let dragged=-1;
    const move=(from,to)=>{
      if(from<0 || to<0 || from>=members.length || to>=members.length || from===to)return;
      const lineup=[...members];
      lineup.splice(to,0,...lineup.splice(from,1));
      update({lineup});
    };
    members.forEach((kind,i)=>{
      const btn=button('team-slot',text('设为领队 · ','Lead with ')+names[kind],()=>move(i,0),
        el('span','team-dot'),names[kind]);
      btn.dataset.species=kind;
      btn.title=i?text('移到首位','Move to front'):text('领队 · 负责任务反馈','Leader · Handles tasks');
      btn.draggable=members.length>1;
      btn.onkeydown=e=>{
        if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
          e.preventDefault();
          move(i,i+(e.key==='ArrowLeft'?-1:1));
        }
      };
      btn.ondragstart=e=>{dragged=i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-codex-prism-pet',kind);e.stopPropagation();};
      btn.ondragover=e=>{
        if(dragged<0)return;
        e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';
        btn.classList.add('drop');
      };
      btn.ondragleave=()=>btn.classList.remove('drop');
      btn.ondragend=()=>{dragged=-1;row.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'));};
      btn.ondrop=e=>{
        if(dragged<0)return;
        e.preventDefault();e.stopPropagation();btn.classList.remove('drop');
        move(dragged,i);dragged=-1;
      };
      row.append(btn);
    });
    return row;
  }
  const modeTitle=text('出场阵容','Group'),sizeTitle=text('尺寸','Size'),tiny=text('迷你蟹','Mini crabs');
  const sleep=text('空闲时打盹','Nap when idle');
  const team=card(line(custom,toggle(custom,pet.customTeam,v=>update({customTeam:v,
      lineup:pet.lineup.length?pet.lineup:members}),
        text('自己挑选 1 到 4 只桌宠和出场顺序。关闭后使用预设阵容。','Choose and order one to four pets. Turn off to use a preset group.'))),
    pet.customTeam ? heading(text('出场顺序','Team order'),el('span','metric',members.length+' / 4')) :
      line(modeTitle,segments(modeTitle,[['solo',text('单只','Solo')],['pair',text('双宠','Pair')],['quad',text('全员','All')]],pet.group,v=>update({group:v}))),
    pet.customTeam && orderRow(),
    pet.customTeam && note(text('点头像增减成员，拖动名字排序。点名字设为领队。','Tap a portrait to add or remove. Drag names or use arrow keys to sort. Click a name to lead.')));
  const wardrobe=card(
    line(winter,toggle(winter,pet.winter,v=>update({winter:v,winterPets:pet.winterPets.length?pet.winterPets:all}),
      text('为选中的桌宠穿上冬装。打字落雪可单独开启。','Dress selected pets for winter. Typing snow is independent.'))),
    pet.winter && outfitRow,
    line(snow,toggle(snow,pet.snow,v=>update({snow:v}),
      text('打字时在桌宠附近飘雪，无需开启冬装。','Let snow fall near the pets as you type, with or without winter outfits.'))));
  wardrobe.classList.toggle('winter-wardrobe',pet.winter);
  const taskLabel=text('任务联动','Task reactions');
  const taskButtons=el('div','tricks task-previews');
  for(const [phase,label] of [['working',text('敲键盘','Typing')],['done',text('庆祝','Cheer')],['error',text('抱头','Oops')]]) {
    const preview=button('chip',label,()=>{
      if (!mascot.previewTask(phase)) ui.toast(text('请先打开带输入框的对话','Open a conversation to preview'));
    },icon('play',12),label);
    preview.dataset.previewTask=phase;
    preview.disabled=!config.enabled || !pet.enabled || !moving() || !pet.taskReactions;
    taskButtons.append(preview);
  }
  const actions = el('div','tricks');
  for (const [k,l] of [['poke',text('摸摸','Pet')],['feedDonut',text('甜甜圈','Donut')],['feedCoffee',text('咖啡','Coffee')],
      ['stack',text('叠叠乐','Stack')],['toss',text('抛高高','Toss')],['theater',text('小剧场','Duet')],
      ['slash',text('做计划','Plan')],['switch',text('换班','Switch')],['doze',text('打个盹','Nap')]]) {
    const play=button('chip',l,()=>{
      if(!mascot.play(k)) ui.toast(text('请先打开带输入框的对话','Open a conversation to play'));
    },icon('play',12),l);
    play.disabled=!config.enabled || !pet.enabled || !moving() || (members.length<2 && ['stack','theater','switch'].includes(k));
    actions.append(play);
  }
  const habitats=text('昼夜自动,台灯,灯笼,蜡烛,篝火,水晶,星光瓶,仙人掌,沙漏,咖啡,书堆,黑胶',
    'Auto,Lamp,Lantern,Candle,Campfire,Crystal,Star jar,Cactus,Sandglass,Coffee,Books,Vinyl').split(',');
  return [
    el('section','themes',heading(title,toggle(title,pet.enabled,v=>update({enabled:v}),
      text('在输入框上方显示选中的像素桌宠。','Show your selected pixel companions above the input box.'))),roster),
    team,wardrobe,
    card(line(sizeTitle,segments(sizeTitle,[['sm',text('小巧','Small')],['md',text('标准','Regular')]],pet.size,v=>update({size:v}))),
      line(tiny,toggle(tiny,pet.minis,v=>update({minis:v}),
        text('在主力桌宠旁显示小螃蟹。','Add small crabs beside the main companions.'))),
      line(sleep,toggle(sleep,pet.sleepOnIdle,v=>update({sleepOnIdle:v}),
        text('长时间没有操作时，桌宠会摆出睡觉的姿势。','Let pets take a nap after a long period of inactivity.')))),
    card(heading(taskLabel,toggle(taskLabel,pet.taskReactions,v=>update({taskReactions:v}),
      text('让桌宠在发送、完成、出错和停止时做出动作。','Let pets react to sending, completion, errors and stops.'))),
      taskButtons,note(text('点击预览动作。手动停止时，伙伴会点头收工。','Preview a reaction. Stopping a reply gets a nod.'))),
    card(heading(text('互动','Play')),actions,
      note(!moving()?text('顺滑或灵动模式下可以互动。','Select Smooth or Ultra to play.'):text('拖动伙伴可以换位置，长按可以抚摸。','Drag a companion to move it. Hold to pet it.'))),
    card(heading(text('桌面摆件','Desk ornaments')),
      el('div','tricks',...catalogs.habitats.map((key,i)=>pressed(button('chip',habitats[i],()=>update({habitat:key})),pet.habitat===key)))),
    card(bondPanel()),
  ];
}
function supportCard(ui) {
  const repo = 'https://github.com/XiGuaOhh/codex-prism';
  const star = el('a','chip project-star',icon('star',15),'GitHub Star');
  Object.assign(star, { href:repo, target:'_blank', rel:'noopener noreferrer', title:repo });
  star.dataset.focus='project-star';
  const copy = action('copy',text('复制仓库链接','Copy repository link'),async()=>{
    try {
      await navigator.clipboard.writeText(repo);
      ui.toast(text('已复制仓库链接','Repository link copied'));
    } catch {
      address.hidden=false;
    }
  });
  const address = el('code','source',repo);
  address.hidden=true;
  const actions = el('div','project-actions',star);
  const group = card(heading(text('支持项目','Support Codex Prism'),copy),actions,address);
  const codes = catalogs.support || {};
  const methods = [['wechat',text('微信赞赏','WeChat')],['alipay',text('支付宝','Alipay')]]
    .filter(([id])=>codes[id]);
  if (!methods.length) return group;

  const qr = el('img');
  qr.draggable=false;
  const hint = note('');
  hint.setAttribute('role','status');
  const panel = el('div','support-panel');
  panel.id='prism-support';
  panel.hidden=true;
  const picker = segments(text('赞助方式','Payment method'),methods,methods[0][0],selectMethod,'wide');
  function selectMethod(id) {
    methods.forEach(([key],i)=>pressed(picker.children[i],id===key));
    const wechat = id==='wechat';
    qr.alt=wechat ? text('微信赞赏码','WeChat reward code') : text('支付宝收款码','Alipay payment code');
    hint.textContent=wechat ? text('用微信扫一扫，蟹蟹喵！','Scan with WeChat. Thank you!') :
      text('用支付宝扫一扫，蟹蟹喵！','Scan with Alipay. Thank you!');
    qr.dataset.method=id;
    qr.src=codes[id];
  }
  panel.append(picker,el('div','support-paper',el('div','support-code',qr)),hint);
  const label=text('赞助','Sponsor');
  const sponsor=button('chip project-sponsor',label,()=>{
    panel.hidden=!panel.hidden;
    setAttr(sponsor,'aria-expanded',!panel.hidden);
    if (panel.hidden) qr.removeAttribute('src');
    else {
      selectMethod(methods[0][0]);
      group.scrollIntoView({block:'nearest',container:'nearest'});
    }
  },icon('heart',15),label);
  setAttr(sponsor,'aria-controls',panel.id);
  setAttr(sponsor,'aria-expanded',false);
  actions.append(sponsor);
  group.append(panel);
  return group;
}
function updateCard(ui) {
  const {phase,current,previous,available,bytes,published,base}=ui.update;
  const busy=['checking','fetching','applying'].includes(phase);
  const size=Math.ceil(bytes/1024)+' KB';
  const messages={
    idle:['手动检查 GitHub 正式版，确认后更新界面。','Manually check stable releases on GitHub. Confirm before updating.'],
    checking:['正在检查 GitHub 正式版…','Checking GitHub for releases…'],
    current:published && published!==current ?
      ['本机界面版本高于 GitHub 正式版 v'+published+'，已保留本机版本。','Your local UI is newer than the GitHub release v'+published+'. No changes made.'] :
      ['暂时没有更新的正式版。','No newer release is available.'],
    available:['发现 v'+available+' · '+size+'，安装前将验证发布签名。','v'+available+' available · '+size+'. The signature will be verified.'],
    fetching:['正在下载并验证签名…','Downloading and verifying the signature…'],
    applying:['正在切换并检查所有窗口…','Switching and checking all windows…'],
    installed:['已更新所有窗口，设置和图库已保留。','All windows updated. Settings and gallery preserved.'],
    rolledBack:['已恢复上一版界面。','Previous interface restored.'],
    unpublished:['暂未找到正式发布的版本。','No published release found.'],
    incompatible:['这个版本需要完整安装包。请查看项目发布说明。','This release needs a full install. See the project releases.'],
    network:['无法连接 GitHub 更新接口，请检查网络后重试。','Cannot reach the GitHub API. Check your connection and try again.'],
    timeout:['连接 GitHub 超时，原版本已保留。请稍后重新检查。','GitHub timed out. Your version is unchanged. Check again later.'],
    denied:['GitHub 拒绝访问，请检查网络或稍后重试。','GitHub denied access. Check your connection or try again later.'],
    rate:['GitHub 暂时限制了请求，请稍后重试。','GitHub request limit reached. Try again later.'],
    download:['GitHub 下载失败，当前版本已保留。请重新检查更新。','GitHub download failed. Your version is unchanged. Check again to retry.'],
    rejected:['更新包未通过校验，已拒绝安装。','Update verification failed. Nothing was installed.'],
    expired:['版本信息已过期，请重新检查。','The offer expired. Check again.'],
    interrupted:['更新中断，已保留原版本。请等所有对话窗口加载完毕再试。','Update interrupted. Wait for all chat windows to load and try again. Your version is unchanged.'],
    recovery:['已启用恢复保护，请检查本地安装。','Recovery mode. Check the local installation.'],
    offline:['守护进程未响应，请检查 Prism 是否运行。','No response from the Prism service.'],
  };
  const detail=note(text(...(messages[phase]||messages.idle)));
  if(base && base!==current)detail.append(' ',text('后台仍为 v'+base+'，热更新只替换界面。','Service v'+base+' is unchanged by UI updates.'));
  detail.setAttribute('role','status');
  const check=button('chip',text('检查更新','Check for updates'),ev=>ui.requestUpdate(ev,'check'),icon('reload',14),text('检查更新','Check for updates'));
  check.disabled=busy;
  const actions=el('div','wrap update-actions',check);
  function confirm(action,version,title,question){
    const b=button('chip'+(action==='install'?' primary':''),title,ev=>{
      if(ev.isTrusted) ui.ask(question,title,event=>ui.requestUpdate(event,action,version,current));
    });
    actions.append(b);
  }
  if(phase==='available')confirm('install',available,text('更新到 v','Install v')+available,
    text('从 GitHub 下载并在所有窗口运行 v'+available+' 的界面代码？保留当前设置，可回退一次。','Download v'+available+' from GitHub and run its UI code in all windows? Settings stay in place. One rollback is available.'));
  if(previous && !busy)confirm('rollback',previous,text('回退到 v','Restore v')+previous,
    text('离线恢复到 v'+previous+'？当前更新将被移除。','Restore v'+previous+' offline? The current update will be removed.'));
  const badge=el('span','update-version',el('i'),'v'+current);
  const group=card(heading(text('界面热更新','Live UI updates'),badge),detail,actions);
  group.classList.add('update-card');
  group.dataset.phase=phase;
  return group;
}
function shortcutCard(ui) {
  const state=ui.update.iconRepair;
  const title=text('开始菜单图标','Start menu icon');
  const group=card();
  group.classList.add('shortcut-card');
  if (!state) {
    // The signed UI also runs on 0.2.x and early 0.3.x. No host command there.
    const url='https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd';
    const address=el('code','source',url);
    address.hidden=true;
    const copy=action('copy',text('复制下载链接','Copy download link'),async event=>{
      if (!event.isTrusted) return;
      try {
        await navigator.clipboard.writeText(url);
        ui.toast(text('已复制修复工具链接','Tool link copied'));
      } catch { address.hidden=false; }
    });
    const link=el('a','chip project-star',icon('undo',15),text('下载修复工具','Download repair tool'));
    Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'});
    group.append(heading(title,copy),note(text(
      '图标变成白纸？旧版后台需下载并双击 Repair-Prism-Icon.cmd，运行一次即可，无需重装。',
      'Blank icon? With this older service, download and double-click Repair-Prism-Icon.cmd once. No reinstall needed.')),
      el('div','project-actions',link),address);
    return group;
  }
  const messages={
    ready:['图标变成白纸时，将 Codex 图标单独保存在本机。保留快捷方式名称和自定义图标。',
      'Fix a blank icon with a local copy of the Codex icon. Keeps the shortcut name and custom icons.'],
    busy:['正在检查 Codex (Prism) 快捷方式…','Checking the Codex (Prism) shortcut…'],
    repaired:['图标已修复。重新打开开始菜单即可查看。','Icon repaired. Reopen Start to see the change.'],
    current:['已使用独立图标，无需再次修复。','The shortcut already uses a local icon.'],
    custom:['已保留你的自定义图标。','Your custom icon was preserved.'],
    missing:['未找到 Codex (Prism) 快捷方式或启动文件。','Codex (Prism) shortcut or launcher not found.'],
    foreign:['无法确认快捷方式属于 Prism，已跳过。','Could not verify the Prism shortcut. Skipped.'],
    unavailable:['未找到可用的图标，请检查商店版 Codex 是否已安装。','No usable icon found. Check your Store installation.'],
    failed:['修复失败，请检查文件权限或稍后重试。','Repair failed. Check file permissions or try again later.'],
  };
  const busy=state==='busy';
  const label=busy?text('修复中…','Repairing…'):text('修复图标','Repair icon');
  const fix=button('chip',label,ui.repairIcon,icon(busy?'reload':'undo',14),label);
  fix.disabled=busy;
  const detail=note(text(...(messages[state]||messages.failed)));
  detail.setAttribute('role','status');
  group.dataset.state=state;
  group.append(heading(title,fix),detail);
  return group;
}
function systemView(ui) {
  const title=text('启用 NEO-CODEX','Enable NEO-CODEX');
  const lang=text('界面语言','Language');
  return [
    card(line(title,prismSwitch(title)),
      line(lang,segments(lang,[['auto',text('自动','Auto')],['zh-CN','中文'],['en','EN']],config.language,v=>patchConfig({language:v}))),
      line(text('面板宽度','Dock width'),button('chip',config.dockWidth+' px',()=>patchConfig({dockWidth:424}),config.dockWidth+' px',icon('reload',13)))),
    card(heading('NEO-CODEX',el('span','metric','v'+UI_VERSION)),note(text('本地整合版 · 界面与播放服务随 NEO-CODEX 一起更新。','Local build. The interface and playback service ship together.'))),
    ...(ui.update.iconRepair === 'unsupported' ? [] : [shortcutCard(ui)]),
    card(heading(text('显示页签','Visible tabs')),...tabInfo().slice(0,-1).map(([id,label])=>line(label,toggle(label,!ui.neo.hidden(id),v=>ui.hide(id,!v),text('在面板右侧显示这个页签。隐藏后可在这里恢复。','Show this tab on the right. You can restore hidden tabs here.')))),
      note(text('右键点击右侧页签也可以隐藏。','Right-click a tab to hide it.'))),
    card(heading(text('快捷键','Keyboard'),icon('keyboard')),
      line(text('开关面板','Toggle dock'),el('kbd','','Alt + Shift + P')),
      line(text('切换页签','Switch tab'),el('kbd','','1 – 7')),line(text('收起面板','Close'),el('kbd','','Esc'))),
    card(heading(text('开源致谢','Credits'),el('span','metric','GPL-3.0')),
      note(text('基于 XiGuaOhh / Codex Prism 0.4.4，原作来自 RMvdesi / Obsidian Prism。','Unofficial port of Obsidian Prism by RMvdesi.')),
      el('code','source','github.com/RMvdesi/obsidian-prism'),
      note('0DNANCY · AG Pulse · LLYSH-HANNARI · yiheng8023 · chimney'),
      el('code','source',VERSION)),
    button('upload',text('重置界面设置','Reset appearance'),()=>ui.ask(text('恢复初始设置？保留壁纸图库和收藏。','Restore defaults and keep the gallery?'),text('重置','Reset'),()=>{ui.neo.reset();preferences.reset()})),
  ];
}

/* NEO-CODEX integration · GPL-3.0-only · derived from NEO-SKIN's MIT dot animation.
 * Extra controls stay in a separate renderer preference record so Prism's
 * existing daemon and Wallpaper Engine configuration continue unchanged. */
function neoMark(){
  const c=el('canvas','neo-mark');c.width=c.height=80;c.setAttribute('aria-hidden','true');return c;
}
function mountNeo(host,shadow,ui){
  const key='neo-skin:prism:1';
  const defaults={panelMode:'auto',panelColor:'#15304c',codeScope:'all',codeLight:36,glowMode:'solid',typeTint:false,typeTintColor:'#f2f5ff',buttonTint:false,buttonTintColor:'#9eddff',
    typeShadow:false,typeShadowColor:'#000000',shadowDepth:45,shadowBlur:3,frame:'joined',surfaceMode:'auto',surfaceColor:'#213849',transparency:64,frost:18,chroma:112,
    glowColor:'#9d9bff',runeColor:'#88dafa',flow:true,glowSpeed:100,runeSpeed:100,material:'glass',alpha:62,blur:24,sat:142,shine:38,radius:26,
    tilt:true,click:false,pattern:'wave',shape:'circle',speed:100,count:9,glow:40,color:'#92eaff',
    hideGlass:false,hideMatrix:false};
  const ranges={codeLight:[0,100],shadowDepth:[0,100],shadowBlur:[0,12],glowSpeed:[20,240],runeSpeed:[20,240],transparency:[0,100],frost:[0,48],chroma:[50,180],alpha:[30,94],blur:[0,48],sat:[70,210],shine:[0,100],radius:[8,40],speed:[20,250],count:[5,13],glow:[0,100]};
  const patterns=['wave','bloom','radar','breath','pulse','vortex'];
  const allowed={panelMode:['auto','custom','clear'],glowMode:['solid','spectrum'],codeScope:['home','all'],frame:['joined','split'],surfaceMode:['auto','custom','clear'],material:['glass','classic'],pattern:patterns,shape:['circle','square','diamond']};
  const presets=[[46,18,138,23,26],[65,36,113,28,32],[79,23,160,18,19]];
  function read(){
    const n={...defaults};
    try{
      const o=JSON.parse(win.localStorage.getItem(key));
      if(!o)return n;
      if(o.frame==='native')o.frame='joined';else if(o.frame==='blend')o.frame='split';
      // Import the last explicit composer tint first, then bubble, then sidebar.
      if(!o.surfaceMode){
        const source=['composer','bubble'].find(k=>['custom','clear'].includes(o[k+'Mode']));
        if(source){
          o.surfaceMode=o[source+'Mode'];o.surfaceColor=o[source+'Color'];
          if(Number.isInteger(o[source+'Alpha']))o.transparency=100-o[source+'Alpha'];
        }else if(o.sidebarGlass===false)o.transparency=0;
        else if(Number.isInteger(o.sideTransparency)&&o.sideTransparency!==44)o.transparency=o.sideTransparency;
        if(Number.isInteger(o.sideBlur))o.frost=Math.min(o.sideBlur,48);
        if(Number.isInteger(o.sideSat))o.chroma=Math.min(o.sideSat,180);
      }
      for(const k of Object.keys(n)){
        const v=o[k],r=ranges[k];
        if(r?Number.isInteger(v)&&v>=r[0]&&v<=r[1]:allowed[k]?allowed[k].includes(v):
          (k==='color'||k.endsWith('Color'))?typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v):typeof v==='boolean')n[k]=v;
      }
    }catch{}
    return n;
  }
  let n=read(),timer=0,last=0,preview,disposedNeo=false,pointer=0,saveWarning=false;
  function save(){
    try{win.localStorage.setItem(key,JSON.stringify(n))}
    catch{if(!saveWarning){saveWarning=true;ui.toast(text('本次调整仅在当前窗口生效','Settings apply to this window only'))}}
  }
  function change(patch,refresh=true){
    Object.assign(n,patch);save();sync();if(refresh)ui.refresh();
  }
  const enabled=()=>config.enabled&&moving()&&!config.performanceMode&&!doc.hidden;
  const hidden=id=>id==='glass'?n.hideGlass:id==='matrix'?n.hideMatrix:config.hiddenTabs.includes(id);
  function draw(c,ms){
    const ctx=c.getContext('2d'),size=c.width,N=n.count,cell=size/(N+1);
    const t=ms*.003*n.speed/100;
    ctx.clearRect(0,0,size,size);ctx.fillStyle=n.color;ctx.shadowColor=n.color;ctx.shadowBlur=cell*n.glow/70;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const x=2*i/(N-1)-1,y=2*j/(N-1)-1,r=Math.hypot(x,y),a=Math.atan2(y,x);
      if(r>1.16)continue;
      const p=n.pattern==='wave'?x*3.6+y*1.8:n.pattern==='bloom'?r*6:n.pattern==='radar'?a:n.pattern==='vortex'?a*2+r*5:n.pattern==='pulse'?Math.abs(x)+Math.abs(y):r*1.2;
      const w=n.pattern==='pulse'?Math.pow(Math.abs(Math.cos(t*1.1-p)),6):.5+.5*Math.cos(t-p);
      const amp=(.38+.62*w)*(1-Math.max(0,r-.7)*.68),radius=cell*.4*amp,cx=(i+1)*cell,cy=(j+1)*cell;
      ctx.globalAlpha=.32+amp*.68;ctx.beginPath();
      if(n.shape==='circle')ctx.arc(cx,cy,radius,0,Math.PI*2);
      else if(n.shape==='square')ctx.rect(cx-radius,cy-radius,2*radius,2*radius);
      else{ctx.moveTo(cx,cy-radius*1.25);ctx.lineTo(cx+radius*1.25,cy);ctx.lineTo(cx,cy+radius*1.25);ctx.lineTo(cx-radius*1.25,cy);ctx.closePath()}
      ctx.fill();
    }
  }
  const sideSel='[data-app-shell-left-panel-appearance],[data-app-shell-workspace-row] > aside:not([data-plugin-contextual-sidebar]):has([data-sidebar-navigation-root])';
  let marks=[],sides=[],pending=0;
  function tick(ms){
    timer=0;
    if(disposedNeo||doc.hidden)return;
    const run=enabled();
    if(!run||ms-last>=38||last===0){
      const t=run?ms:200,open=host.dataset.dockOpen==='1';
      for(const c of marks)if(c.isConnected&&(open||c===marks[0]))draw(c,t);

      if(open&&preview?.isConnected)draw(preview,t);
      last=ms;
    }
    if(run)timer=requestAnimationFrame(tick);
  }
  const wake=()=>{cancelAnimationFrame(timer);last=0;tick(performance.now())};
  function bindMarks(){
    marks=Array.from(shadow.querySelectorAll('.neo-mark'));
    wake();
  }
// Blur the wallpaper at its source. The transcript's scroll masks and
  // compositing boundaries must not limit what the glass can sample.
function typography(){
    function tint(key,label){
      const value=key+'Color';
      const picker=colorInput(value,label);
      const active=toggle(label,n[key],on=>change({[key]:on}));
      picker.oninput=()=>{
        n[key]=true;n[value]=picker.value;
        active.setAttribute('aria-checked','true');
        syncTypography();
      };
      picker.onchange=()=>change({[key]:true,[value]:picker.value});
      return line(label,el('div','mini-switch',picker,active));
    }
    const block=card(
      heading(text('文字与按钮','Text and buttons')),
      el('p','neo-scope',text('关闭开关即可沿用主题原色。点击色块选色。','Turn a switch off for theme colors. Select a swatch to customize.')),
      tint('typeTint',text('文字颜色','Text color')),
      tint('buttonTint',text('按钮与图标','Buttons and icons')),
      tint('typeShadow',text('文字与图标阴影','Text and icon shadow')),
      n.typeShadow&&range('shadowDepth',text('阴影深浅','Shadow opacity')),
      n.typeShadow&&range('shadowBlur',text('阴影柔化','Shadow blur'),' px'),
      button('upload',text('恢复默认文字与按钮','Restore text and button defaults'),()=>{
        const patch={};
        for(const k of ['typeTint','typeTintColor','buttonTint','buttonTintColor','typeShadow','typeShadowColor','shadowDepth','shadowBlur'])patch[k]=defaults[k];
        change(patch);
      })
    );
    block.classList.add('neo-unified','neo-type');
    return block;
  }
  function syncTypography(){
    const on=config.enabled;
    setAttr(de,'data-codex-prism-text-tint',on&&n.typeTint?'1':null);
    setAttr(de,'data-codex-prism-button-tint',on&&n.buttonTint?'1':null);
    styleVar('text-tint',n.typeTintColor);
    styleVar('button-tint',n.buttonTintColor);
    const shadow=on&&n.typeShadow&&n.shadowDepth>0
      ? '0 1px '+n.shadowBlur+'px color-mix(in srgb,'+n.typeShadowColor+' '+n.shadowDepth+'%,transparent)' : '';
    styleVar('text-shadow',shadow||'none');
    styleVar('icon-shadow',shadow?'drop-shadow('+shadow+')':'none');
    setAttr(de,'data-codex-prism-type-shadow',shadow?'1':null);
  }

  function wallpaperPanes(){
// Only fade scrolling transcript columns. No changes to the editor,
    // fixed footer, hit targets, selection, or scroll height.
    const faded=new Set();
    function clearFade(node){
      node.removeAttribute('data-neo-transcript');
      node.style.removeProperty('--neo-text-end');
      faded.delete(node);
    }
    // Identify transcript siblings on layout changes, not on every scroll frame.
    let layoutEpoch=0;
    function transcriptColumns(area,element){
      const result=[];
      const stack=Array.from(area.children);
      const transcript='[data-turn-transcript],[data-thread-user-message-navigation-content],[data-user-message-bubble],[data-markdown-text-style],[data-live-response-surface]';
      for(const col of stack){
        if(col===element||col.matches('[data-thread-scroll-footer],[data-composer-placement]'))continue;
        if(col.contains(element)||col.querySelector('[data-thread-scroll-footer]')){
          stack.push(...col.children);
          continue;
        }
        if(!col.matches(transcript)&&!col.querySelector(transcript))continue;
        result.push(col);
      }
      return result;
    }
    function protectEditor(rect){
      const stops=new Map(),next=new Map();
      for(const [element,item] of nodes){
        if(!item.composer||!element.isConnected||!visible.has(element))continue;
        const box=rect(element);
        if(!box.width||!box.height||box.top>=innerHeight||box.bottom<=0)continue;
        const area=element.closest('[data-app-action-timeline-scroll]')||item.scroll||item.pane?.querySelector('[data-app-action-timeline-scroll]');
        if(!area)continue;
        const stop=box.top-2;
        stops.set(area,stop);
        if(item.area!==area||item.epoch!==layoutEpoch){
          item.columns=transcriptColumns(area,element);
          item.area=area;
          item.epoch=layoutEpoch;
        }
        for(const col of item.columns){
          const r=rect(col);
          if(r.height&&r.bottom>stop-18)next.set(col,Math.max(0,stop-r.top).toFixed(1)+'px');
        }
      }
      for(const col of faded)if(!next.has(col))clearFade(col);
      for(const [col,end] of next){
        if(!faded.has(col)){col.setAttribute('data-neo-transcript','');faded.add(col)}
        if(col.style.getPropertyValue('--neo-text-end')!==end)col.style.setProperty('--neo-text-end',end);
      }
      return stops;
    }


    const selector='[data-user-message-bubble],.bg-user-message,[data-composer-surface-variant]';
    const layout=selector+',[data-app-shell-titlebar],[data-app-shell-main-surface],[data-app-action-timeline-scroll],[data-plugin-contextual-sidebar]';
    const nodes=new Map();
    let layer=null,root=null,raf=0,dirty=false,header=null,menu=null,main=null,review=null;
    const schedule=(scan=false)=>{
      dirty=dirty||scan;
      if(!raf&&layer&&!disposedNeo&&!doc.hidden)raf=requestAnimationFrame(renderPanes);
    };
    const resize=new ResizeObserver(()=>schedule());
    const visible=new Set();
    const intersection=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting&&nodes.has(target))visible.add(target);
        else visible.delete(target);
      }
      schedule();
    },{rootMargin:'130px'});
    const mutations=new MutationObserver(records=>{
      if(records.some(r=>r.type==='attributes'||r.target.closest?.('[data-app-action-timeline-scroll],[data-thread-scroll-viewport]')))layoutEpoch++;
      for(const r of records){
        if(r.type==='attributes')return schedule(true);
        for(const node of [...r.addedNodes,...r.removedNodes])
          if(node.nodeType===1&&(node.matches(layout)||node.querySelector(layout)))return schedule(true);
        if(r.target.closest?.('[data-turn-transcript],[data-app-action-timeline-scroll],[data-composer-surface-variant]'))schedule();
      }
    });
    function discard(el,item){
      el.removeAttribute('data-neo-pane');
      item.sheet?.remove();nodes.delete(el);intersection.unobserve(el);visible.delete(el);
    }
    function detach(){
      mutations.disconnect();resize.disconnect();intersection.disconnect();cancelAnimationFrame(raf);raf=0;
      for(const [el,item] of nodes)discard(el,item);
      for(const col of faded)clearFade(col);
      layer?.style.removeProperty('--neo-top-size');
      root=layer=header=menu=main=review=null;
    }
    function scan(){
      layoutEpoch++;
      dirty=false;
      resize.disconnect();
      const active=el=>!el.closest('[hidden],[data-app-shell-active-page="false"],[aria-hidden="true"]');
      const next=new Set([...root.querySelectorAll(layer===root?'[data-composer-surface-variant]':selector)].filter(el=>active(el)&&!el.parentElement?.closest(selector)));
      for(const [el,item] of nodes)if(!next.has(el))discard(el,item);
      main=[...root.querySelectorAll('[data-app-shell-main-surface]')].find(active);
      header=(main||root).querySelector('[data-app-shell-titlebar]');
      menu=root.querySelector('[data-app-shell-frame] > :is(.h-toolbar-sm,[data-app-shell-application-menu-bar]):has(> [role=menubar]),[data-app-shell-frame] > [role=menubar]');
      review=[...root.querySelectorAll('aside[data-plugin-contextual-sidebar]:not([inert],[data-sidebar-collapsed="true"])')].find(active);
      const watches=new Set([root,main,header,menu,review]);
      for(const el of next){
        if(!nodes.has(el)){visible.add(el);intersection.observe(el)}
        const item=nodes.get(el)||{composer:el.matches('[data-composer-surface-variant]')};
        item.scroll=el.closest('[data-app-action-timeline-scroll],[data-thread-scroll-viewport]');
        item.sideChat=el.closest('[role="tabpanel"]:is([data-tab-id^="sidechat:"],[data-tab-id^="sidechat-loading:"]),aside[data-app-shell-focus-area="right-panel"] [role="tabpanel"]:has([data-thread-find-composer])');
        item.pane=item.sideChat||el.closest('[data-app-shell-main-pane],[data-app-shell-main-surface]');
        item.bar=item.pane?.querySelector('[data-app-shell-titlebar]')||header;
        nodes.set(el,item);watches.add(el);watches.add(item.pane);watches.add(item.scroll);
      }
      for(const target of watches)if(target)resize.observe(target);
    }
    function renderPanes(){
      raf=0;
      if(disposedNeo||!layer?.isConnected||doc.hidden)return;
      if(dirty)scan();
      const cache=new Map();
      const rect=el=>{if(!el)return null;if(!cache.has(el))cache.set(el,el.getBoundingClientRect());return cache.get(el)};
      const railBox=rect(review);
      const pageTop=rect(menu)?.bottom||rect(main)?.top||0;
      const menuBottom=railBox?.width && railBox.top>0 ? Math.min(pageTop,railBox.top) : pageTop;
      const rail=de.getAttribute('data-codex-prism-side-ready')?parseFloat(de.style.getPropertyValue('--codex-prism-side-width'))||0:0;
      const stops=protectEditor(rect);
      if(layer===root)return;
      const batch=[];
      for(const [el,item] of nodes){
        // A side chat has its own glass backdrop. A wallpaper sheet under
        // it would be clipped to the main thread and hide the editor tint.
        if(item.sideChat||!visible.has(el)){
          if(item.sheet)batch.push([el,item,null]);
          continue;
        }
        const box=rect(el),pane=rect(item.pane),bar=rect(item.bar),scroll=rect(item.scroll);
        const x=Math.max(rail,pane?.left||0,0),right=Math.min(innerWidth,pane?.right||innerWidth);
        const top=Math.max(0,menuBottom,bar&&bar.height<130?bar.bottom:0,item.composer?0:scroll?.top||0);
        const bottom=Math.min(innerHeight,pane?.bottom||innerHeight,item.composer?innerHeight:Math.min(scroll?.bottom||innerHeight,stops.get(item.scroll)??innerHeight));
        if(!el.isConnected||box.width<1||box.height<1||box.bottom<=top||box.top>=bottom||box.right<=x||box.left>=right){
          if(item.sheet)batch.push([el,item,null]);
          continue;
        }
        const skin=getComputedStyle(el);
        if(skin.visibility==='hidden'||skin.opacity==='0'){if(item.sheet)batch.push([el,item,null]);continue}
        const crop=[top-box.top,box.right-right,box.bottom-bottom,x-box.left].map(v=>Math.max(0,v)+'px').join(' ');
        const style='left:'+box.left+'px;top:'+box.top+'px;width:'+box.width+'px;height:'+box.height+
          'px;border-radius:'+skin.borderRadius+';clip-path:inset('+crop+');';
        if(style!==item.geometry||!item.sheet?.isConnected)batch.push([el,item,style]);
      }
      const height=Math.round(menuBottom>0&&menuBottom<=90?menuBottom:36)+'px';
      if(layer.style.getPropertyValue('--neo-top-size')!==height)layer.style.setProperty('--neo-top-size',height);
      for(const [el,item,style] of batch){
        if(!style){
          item.sheet?.remove();item.sheet=null;item.geometry=null;el.removeAttribute('data-neo-pane');continue;
        }
        const kind=item.composer?'composer':'bubble';
        if(!item.sheet){
          item.sheet=doc.createElement('i');
          item.sheet.className='neo-wall-pane neo-wall-'+kind;
          item.sheet.setAttribute('aria-hidden','true');
        }
        item.sheet.style.cssText=style;item.geometry=style;
        if(!item.sheet.isConnected)layer.append(item.sheet);
        setAttr(el,'data-neo-pane',kind);
      }
    }
    function sync(){
      const host=doc.getElementById('root');
      // With no wallpaper, keep only the transcript mask. No extra glass layers.
      const next=config.enabled&&de.dataset.codexOs!=='linux'
        ? (de.dataset.codexPrismWallpaper==='1'&&doc.getElementById('codex-prism-wallpaper-layer'))||host : null;
      if(next!==layer||root!==host){
        detach();
        if(!next||!host)return;
        layer=next;root=host;
        mutations.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-app-shell-active-page','hidden','aria-hidden','data-app-shell-sidebar-open','data-sidebar-collapsed','data-tab-id']});
        dirty=true;
      }
      schedule();
    }
    listen(doc,'scroll',()=>schedule(),{capture:true,passive:true});
    listen(win,'resize',()=>schedule());
    listen(doc,'visibilitychange',()=>schedule(true));
    listen(doc,'transitionend',()=>schedule(),{capture:true});
    listen(doc,'animationend',()=>schedule(),{capture:true});
    // Engine can swap its layer while both gallery switches are off,
    // without an intervening dock render.
    const media=new MutationObserver(()=>{if(!disposedNeo)sync()});
    media.observe(doc.body,{childList:true});
    media.observe(de,{attributes:true,attributeFilter:['data-codex-prism-wallpaper']});
    return {sync,detach(){media.disconnect();detach()},measure:()=>schedule()};
  }
  const panes=wallpaperPanes();

  function measureSide(){
    if(disposedNeo)return;
    let width=0;
    for(const side of sides){
      if(!side.isConnected||side.closest('[hidden],[inert],[data-app-shell-active-page="false"],[data-app-shell-sidebar-open="false"]'))continue;
      const box=side.getBoundingClientRect();
      if(box.width>=80&&box.height>0&&box.left<96&&box.right<innerWidth*.8&&getComputedStyle(side).visibility!=='hidden')width=Math.max(width,box.right);
    }
    setAttr(de,'data-codex-prism-side-ready',config.enabled&&width>0?'1':null);
    styleVar('side-width',width+'px');panes.measure();
  }
  const resized=new ResizeObserver(measureSide);
  function refreshTargets(){
    if(disposedNeo)return;
    const root=doc.getElementById('root');
    const next=root?Array.from(root.querySelectorAll(sideSel)):[];
    if(next.length!==sides.length||next.some((s,i)=>s!==sides[i])){
      resized.disconnect();sides=next;for(const side of sides)resized.observe(side);
    }
    measureSide();
    bindMarks();
  }
  const anchors='[data-app-shell-left-panel-appearance],[data-sidebar-navigation-root]';
  const changes=new MutationObserver(records=>{
    if(disposedNeo||pending)return;
    const queue=()=>pending=requestAnimationFrame(()=>{pending=0;refreshTargets()});
    for(const rec of records){
      if(rec.type==='attributes'){
        if(rec.attributeName!=='hidden'&&rec.attributeName!=='inert'||sides.some(s=>rec.target.contains(s)))return queue();
        continue;
      }
      if(rec.removedNodes.length&&(sides.some(s=>!s.isConnected)))return queue();
      for(const node of rec.addedNodes)if(node.nodeType===1&&(node.matches(anchors)||node.querySelector(anchors)))return queue();
    }
  });
  changes.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','inert','data-app-shell-active-page','data-app-shell-sidebar-open']});
  listen(win,'resize',measureSide);
  function destroyTargets(){
    changes.disconnect();resized.disconnect();cancelAnimationFrame(pending);
  }

// The installed Prism service attaches to the first media node. Give it
  // its own source-free anchor before it handles a power or tile click.
  let engineApi=null,engineQueued=false,restoreAt=0,restoreTries=0;
  const sourceKey='neo-skin:prism:engine';
  function preferEngine(on){
    try{
      if(on)win.localStorage.setItem(sourceKey,'1');
      else win.localStorage.removeItem(sourceKey);
    }catch{}
  }
  function restoreEngine(){
    // Older services can ignore the first request while the window is mounting.
    if(disposedNeo||!config.enabled||!dock?.engineSupport||location.pathname!=='/index.html'||config.wallpaper.enabled)return;
    if(win.__codexPrismEnginePanel){restoreTries=0;restoreAt=0;return}
    if(restoreTries>=4||performance.now()<restoreAt)return;
    try{
      if(win.localStorage.getItem(sourceKey)!=='1')return;
    }catch{return}
    restoreAt=performance.now()+[800,1800,4000,8000][restoreTries++];
    sendHost({type:'engineGallery'});
  }
  const engineCard='#prism-wallpaper-engine';
  function chooseGallery(){
    preferEngine(false);
    win.__codexPrismEnginePanel?.disable?.();
    paper.engine(false);
  }
  function reconcileEngine(){
    engineQueued=false;
    if(disposedNeo)return;
    const api=win.__codexPrismEnginePanel;
    const card=shadow.querySelector(engineCard);
    const power=card?.querySelector('[aria-label="Wallpaper Engine"]');
    if(api!==engineApi||power){
      engineApi=api;
      const on=power?power.getAttribute('aria-checked')==='true':!!api?.read?.(-1,'')?.on;
      const changed=paper.engine(on);
      if(api&&changed)preferEngine(on);
      else if(api&&on&&config.wallpaper.enabled)preferEngine(true);
      if(on&&config.wallpaper.enabled)patchConfig({wallpaper:{enabled:false}});
      else if(changed)applyAll();
    }
    if(power){
      if(power.disabled&&config.enabled)power.disabled=false;
      const hint=card.querySelector('.hint');
      if(hint&&!config.wallpaper.enabled&&!paper.engineActive&&/请先开启图库壁纸|Enable gallery wallpaper first/.test(hint.textContent))
        hint.textContent=text('选择壁纸或打开开关即可使用，无需开启画廊。','Select a wallpaper or turn this source on directly.');
    }
  }
  function queueEngine(){
    if(!engineQueued){engineQueued=true;queueMicrotask(reconcileEngine)}
  }
  const engineChanges=new MutationObserver(records=>{
    for(const r of records){
      if(r.target.closest?.(engineCard)||Array.from(r.addedNodes).some(e=>e.id==='prism-wallpaper-engine'))return queueEngine();
    }
  });
  engineChanges.observe(shadow,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-checked','disabled']});
  listen(shadow,'click',e=>{
    const btn=e.target.closest?.('#prism-wallpaper-engine :is(.we-pick,[aria-label="Wallpaper Engine"])');
    if(!btn||btn.disabled)return;
    if(!config.enabled){e.stopPropagation();ui.toast(text('请先启用 NEO-CODEX','Enable NEO-CODEX first'));return}
    if(!paper.engineActive){paper.engine(true);preferEngine(true)}
  },{capture:true});
  // Auto-restore can attach after the dock, with its settings page closed.
  listen(win,'neo-prism-engine-ready',reconcileEngine);
  let pollHandle=0,burst=0;
  function pollProvider(){
    if(disposedNeo)return;
    if(win.__codexPrismEnginePanel!==engineApi)queueEngine();
    restoreEngine();
    pollHandle=setTimeout(pollProvider,!engineApi&&burst++<45?80:1000);
  }
  queueEngine();pollHandle=setTimeout(pollProvider,50);
  function releaseProvider(){clearTimeout(pollHandle);engineChanges.disconnect()}
function colorInput(k,label){
    const input=el('input','neo-color');
    input.type='color';input.value=n[k];input.dataset.focus='neo/'+k;
    input.setAttribute('aria-label',label);
    input.oninput=()=>{n[k]=input.value;sync()};
    input.onchange=()=>change({[k]:input.value});
    return input;
  }
function sharedSurface(){
    const label=text('统一材质','Shared finish');
    const power=text('毛玻璃','Frosted glass');
    const custom=n.surfaceMode==='custom',clear=n.surfaceMode==='clear';
    const strength=slider(text('玻璃强度','Glass strength'),'glassStrength',100);
    const scale=strength.querySelector('input');
    const update=scale.oninput;
    scale.oninput=()=>{update();syncFinish()};
    const block=card(
      heading(label,el('label','mini-switch',power,toggle(power,config.liquidGlass,
        v=>patchConfig({liquidGlass:v}),text('同步调整侧栏、气泡和输入框的毛玻璃。','Apply glass to the sidebar, bubbles and composer together.')))),
      el('p','neo-scope',text('侧栏、会话、输入框、Dot、资料空间、代码审查、插件、设置和状态卡片共用材质。','Shared by chat, Dot, Library, Code Review, Plugins, settings, menus and status cards.')),
      segments(text('底色','Tint'),[['auto',text('跟随主题','Theme')],['custom',text('自定义','Custom')],['clear',text('无色','Clear')]],
        n.surfaceMode,v=>change({surfaceMode:v}),'wide'),
      custom&&line(text('统一底色','Shared tint'),colorInput('surfaceColor',text('统一底色','Shared tint'))),
      !clear&&range('transparency',text('透明度','Transparency')),
      config.liquidGlass&&range('frost',text('磨砂半径','Blur radius'),' px'),
      config.liquidGlass&&strength,
      config.liquidGlass&&range('chroma',text('饱和度','Saturation')),
      config.liquidGlass&&config.performanceMode&&note(text('轻量模式下会暂停模糊与折射。','Lightweight mode pauses blur and refraction.')),
      clear&&note(text('已移除底色。选择主题或自定义颜色后可调整透明度。','No tint. Choose Theme or Custom to adjust transparency.'))
    );
    block.classList.add('neo-unified');
    return block;
  }
  function frameControls(){
    const label=text('窗口布局','Layout');
    return line(label,segments(label,[['split',text('左右分栏','Split')],['joined',text('侧栏连顶部','Joined')]],
      n.frame,value=>change({frame:value})));
  }
  function syncFinish(){
    syncTypography();
    setAttr(de,'data-codex-prism-frame',config.enabled?n.frame:null);
    const on=config.enabled&&config.liquidGlass&&!config.performanceMode;
    const strength=on?config.glassStrength/100:0;
    setAttr(de,'data-codex-prism-finish',config.enabled?n.surfaceMode:null);
    styleVar('finish-color',n.surfaceColor);
    styleVar('finish-opacity',(100-n.transparency)+'%');
    styleVar('finish-power',strength);styleVar('editor-blur',on?n.frost+'px':'0px');
    styleVar('finish-filter',on?'blur('+n.frost+'px) saturate('+n.chroma+'%) contrast('+(1+.06*strength).toFixed(3)+')':'none');
  }
  function pointerControls(){
    return card(heading(text('指针交互','Pointer')),flag('tilt',text('壁纸视差','Wallpaper parallax')),flag('click',text('点击水波纹','Click ripples')),
      note(text('视差只用于铺满窗口的壁纸。','Parallax applies to cover-fit wallpapers.')));
  }

function glowControls(){
    const label=text('环境光','Ambient light');
    return card(
      heading(label,toggle(label,config.ambientGlow,v=>patchConfig({ambientGlow:v}))),
      slider(text('光效强度','Intensity'),'intensity',100),
      line(text('光晕配色','Light palette'),segments(text('光晕配色','Light palette'),[
        ['solid',text('单色','Solid')],['spectrum',text('彩色','Multicolor')]
      ],n.glowMode,v=>change({glowMode:v}))),
      n.glowMode==='solid'&&line(text('环境光颜色','Glow color'),colorInput('glowColor',text('环境光颜色','Glow color'))),
      range('glowSpeed',text('动效速度','Glow speed')),
      !n.flow&&note(text('开启「持续波动」后，光晕在闲置时也会流动。','Enable Continuous waves to animate the glow when idle.'))
    );
  }
  function codeControls(){
    const title=text('代码背景动效','Code background');
    const active=config.ripple!=='off';
    return card(
      heading(title,toggle(title,active,on=>{
        if(!on&&active){n.codeScope=config.ripple;save()}
        patchConfig({ripple:on?n.codeScope:'off'});
      })),
      line(text('显示范围','Show in'),segments(text('代码显示范围','Code visibility'),[
        ['home',text('新对话','New chat')],['all',text('全部','All')]
      ],active?config.ripple:n.codeScope,v=>{
        n.codeScope=v;save();
        if(active)patchConfig({ripple:v});else ui.refresh();
      })),
      range('codeLight',text('代码亮度','Code brightness')),
      line(text('代码颜色','Code color'),colorInput('runeColor',text('代码颜色','Code color'))),
      range('runeSpeed',text('波纹速度','Ripple speed')),
      config.performanceMode?note(text('轻量模式会暂停代码背景。','Lightweight mode pauses the code background.')):
        !moving()?note(text('减少动态效果时只显示静态字符。','Reduced motion shows static characters.')):
        note(text('仅调节背景中的字母和数字，不改变会话文字。','Only affects the letters and digits behind the chat.'))
    );
  }
  function flowControls(){
    const label=text('持续波动','Continuous waves');
    return card(heading(label,toggle(label,n.flow,v=>change({flow:v}))),
      note(text('让环境光和波纹在闲置时持续流动。轻量模式或系统减少动态效果时暂停。','Animate idle light and ripples. Paused with lightweight or reduced motion.')));
  }

  function syncOptics(){
    syncFinish();
    const opts={codeLight:n.codeLight/100,glowMode:n.glowMode,flow:n.flow,glowColor:n.glowColor,runeColor:n.runeColor,glowSpeed:n.glowSpeed/100,runeSpeed:n.runeSpeed/100};
    if(JSON.stringify(neoWaves)!==JSON.stringify(opts)){
      neoWaves=opts;
      effects?.tintChanged();
    }
  }

  function sync(){
    restoreEngine();syncOptics();
    host.dataset.neoMaterial=n.material;
    host.dataset.neoPanel=n.panelMode;
    host.style.setProperty('--neo-panel-color',n.panelColor);
    for(const [name,value] of Object.entries({alpha:n.alpha/100,blur:n.blur+'px',sat:n.sat+'%',shine:n.shine/100,color:n.color})){
      host.style.setProperty('--neo-'+name,value);
    }
    setAttr(de,'data-codex-prism-neo',config.enabled?'1':null);
    host.style.setProperty('--neo-dock-radius',n.radius+'px');
    if(!n.tilt||!enabled())setAttr(de,'data-codex-prism-tilt',null);
    refreshTargets();panes.sync();
  }
  listen(win,'storage',e=>{if(e.key===key){n=read();sync();ui.refresh()}});
  listen(doc,'visibilitychange',sync);
  // Reduced motion can change while a resize is deferring the composer scan.
  listen(reducedQuery,'change',event=>{
    if(event.matches){
      for(const lamp of doc.querySelectorAll('.cp-glass-light'))lamp.style.removeProperty('--cp-hot');
      host.style.removeProperty('--neo-pointer');
    }
    sync();
  });
  listen(win,'pointermove',e=>{
    if(!enabled()||e.pointerType==='touch'||pointer)return;
    if(host.dataset.dockOpen==='1')host.style.setProperty('--neo-pointer',e.clientY+'px');
    if(!n.tilt)return;
    const x=e.clientX,y=e.clientY;
    pointer=requestAnimationFrame(()=>{
      pointer=0;
      if(!enabled()||!n.tilt||disposedNeo)return;
      if((config.wallpaper.enabled||paper.engineActive)&&config.wallpaper.fit==='cover'){
        const layer=doc.getElementById('codex-prism-wallpaper-layer');
        if(!layer)return;
        // Scope per-frame updates to the media subtree, not the transcript.
        setAttr(de,'data-codex-prism-tilt','1');
        layer.style.setProperty('--codex-prism-neo-x',((x/Math.max(innerWidth,1)-.5)*-14).toFixed(1)+'px');
        layer.style.setProperty('--codex-prism-neo-y',((y/Math.max(innerHeight,1)-.5)*-14).toFixed(1)+'px');
      }else setAttr(de,'data-codex-prism-tilt',null);

    });
  },{passive:true});
  listen(win,'pointerdown',e=>{
    if(!n.click||!enabled()||e.button!==0||e.composedPath().includes(host))return;
    const ring=el('i','neo-touch');ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';shadow.append(ring);
    const a=ring.animate([{scale:'.16',opacity:1},{scale:1.55,opacity:0}],{duration:480,easing:'ease-out'});
    a.oncancel=a.onfinish=()=>ring.remove();
  },{passive:true});
  function range(k,label,unit='%',step=1){
    const control=el('input','slider'),out=el('output','metric');
    const [min,max]=ranges[k];
    Object.assign(control,{type:'range',min,max,step,value:n[k]});control.dataset.focus='neo/'+k;
    control.setAttribute('aria-label',label);
    function paint(){
      out.textContent=control.value+unit;
      control.style.setProperty('--amount',(+control.value-min)*100/(max-min)+'%');
    }
    paint();
    control.oninput=()=>{n[k]=+control.value;paint();sync()};
    control.onchange=()=>change({[k]:+control.value});
    return el('label','range-row',el('span','',label),control,out);
  }
  const flag=(k,label)=>line(label,toggle(label,n[k],v=>change({[k]:v})));
  const material=()=>{
    const label=text('面板样式','Dock style');
    return el('div','neo-material',line(label,segments(label,[['glass',text('毛玻璃','Frosted')],['classic',text('经典黑','Classic')]],n.material,v=>change({material:v}))));
  };
  function glass(){
    const strip=el('div','neo-presets');
    const keys=['alpha','blur','sat','shine','radius'];
    [text('清透','Clear'),text('柔雾','Mist'),text('深海','Deep')].forEach((label,i)=>{
      const pick=()=>change({...Object.fromEntries(keys.map((k,j)=>[k,presets[i][j]])),material:'glass'});
      strip.append(pressed(button('neo-preset',label,pick,el('span','neo-swatch'),label),
        n.material==='glass'&&keys.every((k,j)=>n[k]===presets[i][j])));
    });
    return [
      card(material(),
        n.material==='glass'&&segments(text('面板底色','Dock tint'),[
          ['auto',text('跟随主题','Theme')],['custom',text('自定义','Custom')],['clear',text('无色','Clear')]
        ],n.panelMode,v=>change({panelMode:v}),'wide neo-panel-tint'),
        n.material==='glass'&&n.panelMode==='custom'&&line(text('面板颜色','Panel color'),colorInput('panelColor',text('面板颜色','Panel color'))),
        n.material==='glass'&&n.panelMode==='clear'&&note(text('移除面板底色，保留磨砂、高光和圆角。','Keep blur, highlights and corners without tint.'))),
      card(heading(text('弹窗预设','Dock presets')),strip,
        n.material==='classic'&&note(text('选择预设可切回毛玻璃。','Pick a preset to switch to glass.'))),
      n.material==='glass'&&card(heading(text('弹窗质感','Dock finish')),
        n.panelMode!=='clear'&&range('alpha',text('底色浓度','Tint opacity')),range('blur',text('磨砂半径','Blur radius'),' px'),
        range('sat',text('饱和度','Saturation')),range('shine',text('边缘高光','Highlights')),
        range('radius',text('弹窗圆角','Dock corners'),' px'))
    ].filter(Boolean);
  }
  function matrix(){
    preview=el('canvas','neo-preview');preview.width=preview.height=188;preview.setAttribute('aria-hidden','true');
    const demo=el('div','neo-stage',preview);
    const picker=el('input','neo-color');picker.type='color';picker.value=n.color;picker.dataset.focus='neo/color';
    picker.setAttribute('aria-label',text('点阵颜色','Dot color'));
    picker.oninput=()=>{n.color=picker.value;sync()};picker.onchange=()=>change({color:picker.value});
    const modes=el('div','neo-grid');
    patterns.forEach((p,i)=>{
      const label=text(['波浪','绽放','雷达','呼吸','心跳','漩涡'][i],['Wave','Bloom','Radar','Breathe','Pulse','Vortex'][i]);
      modes.append(pressed(button('segment',label,()=>change({pattern:p})),p===n.pattern));
    });
    return [
      card(heading(text('顶栏点阵','Title bar dots')),demo,modes,
        note(text('点阵用于顶栏入口和插件标题，首页保留 Codex 图标。','Applies to the title bar and dock. Home uses the Codex icon.'))),
      card(heading(text('点阵细节','Dot detail'),picker),segments(text('形状','Shape'),[['circle',text('圆形','Circle')],['square',text('方形','Square')],['diamond',text('菱形','Diamond')]],n.shape,v=>change({shape:v})),
        range('speed',text('动画速度','Speed')),range('count',text('点阵密度','Density'),'',2),range('glow',text('辉光强度','Glow')))
    ];
  }
  return {sync,wake,bindMarks,material,glass,matrix,hidden,frameControls,fused:()=>n.frame==='split',glowControls,codeControls,flowControls,chooseGallery,sharedSurface,typography,pointerControls,
    hide:(id,v)=>change({[id==='glass'?'hideGlass':'hideMatrix']:v}),
    reset:()=>{n={...defaults};save();sync()},
    destroy(){disposedNeo=true;cancelAnimationFrame(timer);cancelAnimationFrame(pointer);releaseProvider();panes.detach();destroyTargets()}
  };
}
