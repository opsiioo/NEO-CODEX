// SPDX-License-Identifier: GPL-3.0-only
// Modified 2026-12-21 for platform-native catalog paths.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { framePeriod } from './webm.mjs';
import { steamPath, thumbnails } from './windows.mjs';
const check = (value) => {
  if (!value) throw Error('Unsupported wallpaper');
};
async function file(dir, name) {
  check(typeof name === 'string' && name && !/[\\/:]/.test(name));
  const p = path.join(dir, name);
  check((await fs.lstat(p)).isFile());
  return p;
}
async function readJSON(p) {
  check((await fs.stat(p)).size <= 16000000);
  return JSON.parse((await fs.readFile(p, 'utf8')).replace(/^\uFEFF/, ''));
}
async function readAt(handle, start, length) {
  const data = Buffer.alloc(length);
  check((await handle.read(data, 0, length, start)).bytesRead === length);
  return data;
}
async function inspect(pkg) {
  const handle = await fs.open(pkg, 'r');
  try {
    const size = (await handle.stat()).size;
    const header = await readAt(handle, 0, Math.min(65536, size));
    let pos = 0;
    function number() {
      const value = header.readUInt32LE(pos);
      pos += 4;
      return value;
    }
    check(number() === 8 && /^PKGV(0006|0009|0017|0019|0021|0024)$/.test(header.toString('ascii', 4, 12)));
    pos = 12;
    const count = number();
    check(count <= 10000);
    const entries = new Map();
    for (let i = 0; i < count; i++) {
      const n = number();
      check(n <= 4096);
      const key = header.toString('utf8', pos, pos + n);
      pos += n;
      check(!entries.has(key));
      entries.set(key, [number(), number()]);
    }
    function range(key) {
      const [offset, length] = entries.get(key);
      check(pos + offset + length <= size);
      return { start: pos + offset, length };
    }
    const scene = range('scene.json');
    check(scene.length <= 16000000);
    const cfg = JSON.parse(
      (await readAt(handle, scene.start, scene.length)).toString().replace(/^\uFEFF/, ''),
    );
    const sounds = cfg.objects.filter((o) => Object.hasOwn(o, 'sound'));
    const keys = [...entries.keys()].filter((k) => /\.(mp3|ogg|wav|flac|mp4|aac|m4a)$/i.test(k));
    if (!sounds.length && !keys.length) return null;
    check(
      sounds.length === 1 &&
        keys.length === 1 &&
        /\.mp3$/i.test(keys[0]) &&
        sounds[0].sound?.length === 1 &&
        sounds[0].sound[0] === keys[0],
    );
    const track = range(keys[0]);
    check(track.length <= 48000000);
    cfg.objects = cfg.objects.filter((o) => o !== sounds[0]);
    const text = JSON.stringify(cfg);
    check(Buffer.byteLength(text) <= scene.length);
    return { scene, text, track };
  } finally {
    await handle.close();
  }
}
async function movieInfo(p) {
  const f = await fs.open(p, 'r');
  try {
    const { size } = await f.stat();
    check(size <= 536870912);
    for (let pos = 0; pos + 8 <= size; ) {
      const head = await readAt(f, pos, 8);
      let n = head.readUInt32BE(),
        h = 8;
      if (n === 1) {
        n = Number((await readAt(f, pos + 8, 8)).readBigUInt64BE());
        h = 16;
      }
      check(n >= h && pos + n <= size);
      if (head.toString('ascii', 4, 8) === 'moov') {
        const meta = await readAt(f, pos + h, Math.min(n - h, 8000000));
        check(meta.includes('avcC'));
        return meta.includes('mp4a');
      }
      pos += n;
    }
    throw Error('Missing movie metadata');
  } finally {
    await f.close();
  }
}
// Read only the preset's named local media. Never load the dependent HTML or scripts.
async function presetFile(dir, ref, ext, limit) {
  check(typeof ref === 'string' && /^files\/[^/\\:]+$/i.test(ref) && ext.test(ref));
  const folder = path.join(dir, 'files');
  check((await fs.lstat(folder)).isDirectory());
  const p = await file(folder, ref.slice(6));
  const size = (await fs.stat(p)).size;
  check(size > 0 && size <= limit);
  return p;
}
async function webMedia(dir, m) {
  const preset = m.preset;
  if (preset?.selectvideo) {
    try {
      const video = await presetFile(dir, preset.selectvideo, /\.webm$/i, 1024 ** 3);

      let period;
      const handle = await fs.open(video, 'r');
      try {
        const { size } = await handle.stat();
        const header = await readAt(handle, 0, Math.min(65536, size));
        period = framePeriod(header, size);
        check(
          header.readUInt32BE() === 0x1a45dfa3 &&
            header.includes('webm') &&
            (header.includes('V_VP9') || header.includes('V_VP8')),
        );
      } finally {
        await handle.close();
      }
      const music = await presetFile(dir, preset.selectmusic, /\.mp3$/i, 128 * 1024 ** 2).catch(() => null);
      return { kind: 'video', mime: 'video/webm', period, file: video, music, audio: !!music };
    } catch {
      /* A missing preset video can still have a usable cover. */
    }
  }
  const preview = await file(dir, m.preview);
  const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.png': 'image/png' }[
    path.extname(preview).toLowerCase()
  ];
  check(mime && (await fs.stat(preview)).size <= 16 * 1024 ** 2);
  return { kind: 'web', mime, file: preview };
}
async function localOK(dir) {
  const cfg = await readJSON(await file(dir, 'scene.json'));
  check(cfg.objects?.length && !cfg.objects.some((o) => Object.hasOwn(o, 'sound')));
  async function visit(folder) {
    for (const f of await fs.readdir(folder, { withFileTypes: true })) {
      check(!f.isSymbolicLink() && !/\.(mp3|ogg|wav|flac|mp4|m4a|aac)$/i.test(f.name));
      if (f.isDirectory()) await visit(path.join(folder, f.name));
    }
  }
  await visit(dir);
}
async function locate(signal, getSteam) {
  const base = await getSteam(signal);
  check(path.isAbsolute(base));
  const dirs = [base];
  const text = await fs.readFile(path.join(base, 'steamapps', 'libraryfolders.vdf'), 'utf8').catch(() => '');
  for (const match of text.matchAll(/"path"\s+"([^"]+)"/g)) dirs.push(match[1].replaceAll('\\\\', '\\'));
  let exe;
  const libraries=new Set();
  for (const dir of new Set(dirs)) {
    // Windows libraries still require a local drive, excluding UNC and device paths.
    if (!path.isAbsolute(dir) || (process.platform === 'win32' && !/^[A-Za-z]:[\\/]/.test(dir))) continue;
    const steam = path.join(dir, 'steamapps');
    libraries.add(steam);
    exe ||= await file(path.join(steam, 'common', 'wallpaper_engine'), 'wallpaper64.exe').catch(
      () => null,
    );
  }
  if(exe)return {libraries:[...libraries],exe};
  throw Error('Wallpaper Engine unavailable');
}
const movies = new WeakMap();
// Only the exact object discovered by catalog() qualifies. No renderer-supplied
// path, symlink, renamed replacement or changed file is accepted.
export async function checkedMovie(item) {
  const movie = movies.get(item);
  check(movie && movie.file === item.file);
  const { file: p, dir, size, mtime, mime } = movie;
  check((await fs.lstat(dir)).isDirectory());
  if (path.dirname(p) !== dir) check((await fs.lstat(path.dirname(p))).isDirectory());
  const st = await fs.lstat(p);
  check(st.isFile() && st.dev === movie.device && st.ino === movie.inode);
  check(st.mtimeMs === mtime && st.size === size);
  return { file: p, size, mime };
}
// All native projects stay inside Wallpaper Engine. Pass only a validated
// project to that player. Never serve HTML, package data or executables to Codex.
const nativeProjects = new WeakMap();
async function nativeProject(item, meta, entry, pkg = false) {
  const dir=path.dirname(item.project);
  const input=await file(dir,entry);
  if(pkg){
    const handle=await fs.open(input,'r');
    try{
      const head=await readAt(handle,0,16);
      check(head.readUInt32LE(0)===8 && /^PKGV\d{4}$/.test(head.toString('ascii',4,12)) && head.readUInt32LE(12)>0);
    }finally{await handle.close()}
  }
  // Bind the validated project metadata and media identity to this catalog.
  const st=await fs.lstat(input);
  check(st.size>0);
  nativeProjects.set(item,{entry,meta:JSON.stringify(meta),st});
  item.engine=true;
}
async function nativeInput(item){
  const ref=nativeProjects.get(item);
  check(ref);
  const dir=path.dirname(item.project);
  check((await fs.lstat(dir)).isDirectory());
  const project=await file(dir,'project.json');
  check(project===item.project && JSON.stringify(await readJSON(project))===ref.meta);
  const st=await fs.lstat(await file(dir,ref.entry));
  for(const key of ['dev','ino','size','mtimeMs'])check(st[key]===ref.st[key]);
  return {project,cleanup:async()=>{}};
}
const photoTypes={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.gif':'image/gif','.webp':'image/webp','.avif':'image/avif'};
export async function catalog(root, signal, { getSteam = steamPath, previews = thumbnails } = {}) {
  const {libraries,exe}=await locate(signal,getSteam);
  const list=[],seen=new Set(),presets=[];
  const projects=path.join(path.dirname(exe),'projects');
  const sources=[
    ...libraries.map(steam=>['workshop',path.join(steam,'workshop','content','431960')]),
    ['local',path.join(projects,'myprojects')],
    ['builtin',path.join(projects,'defaultprojects')],
    ['backup',path.join(projects,'backup')],
  ];
  for(const [source,parent] of sources){
    const entries=await fs.readdir(parent,{withFileTypes:true}).catch(()=>[]);
    for(const entry of entries){
      signal?.throwIfAborted();
      if(!entry.isDirectory() || (source==='workshop'&&!/^\d+$/.test(entry.name)))continue;
      try{
        const dir=path.join(parent,entry.name),project=await file(dir,'project.json'),m=await readJSON(project);
        const id=source==='workshop'?entry.name:source+'-'+createHash('sha256').update(entry.name).digest('hex').slice(0,12);
        if(seen.has(id))continue;
        const ext=path.extname(String(m.file||'')).toLowerCase();
        const kind=String(m.type||(!m.dependency&&ext==='.json'?'scene':'')).toLowerCase();
        const item={id,kind,title:String(m.title||entry.name).slice(0,90),audio:false,project,exe,source};
        if(m.dependency && m.preset && !m.file){
          const media=await webMedia(dir,m).catch(()=>null);
          if(media) {
            Object.assign(item,media);
            item.size=(await fs.stat(item.file)).size;
          }
          if(media?.kind!=='video'){
            if(/^[0-9]+$/.test(String(m.dependency)) && source==='workshop' && !m.type){
              presets.push([item,m]);
            }else check(media);
          }
        }else if(kind==='web'){
          check(!m.preview || !/\.html?$/i.test(m.preview));
          if(/^\.html?$/.test(ext) && await file(dir,m.file).catch(()=>null)){
            await nativeProject(item,m,m.file);
            item.file=await file(dir,m.preview).catch(()=>'');
          }else{
            Object.assign(item,await webMedia(dir,m));
            item.size=(await fs.stat(item.file)).size;
          }
        }else if(kind==='video'){
          check(/^\.(mp4|webm|m4v|mov|avi|mkv|wmv)$/.test(ext));
          item.file=await file(dir,m.file);
          item.size=(await fs.stat(item.file)).size;
          if(ext==='.webm' && item.size>0 && item.size<=536870912){
            item.mime='video/webm';
          }else{
            try{check(ext==='.mp4');item.audio=await movieInfo(item.file)}
            catch{await nativeProject(item,m,m.file)}
          }
        }else if(kind==='scene'){
          check(ext==='.json' && !/[\\/:]/.test(m.file));
          const pkg=await file(dir,'scene.pkg').catch(()=>null);
          if(pkg && m.file==='scene.json'){
            // Inspect audio only for the formats we can isolate. An unknown
            // layout is still playable by its own engine without rewriting it.
            const data=await inspect(pkg).catch(()=>undefined);
            if(data===undefined)await nativeProject(item,m,'scene.pkg',true);
            else{
              item.pkg=pkg;
              if(data){item.track=data.track;item.audio=true}
            }
          }else{
            const scene=await readJSON(await file(dir,m.file));
            check(Array.isArray(scene.objects));
            await nativeProject(item,m,m.file);
          }
        }else if(['image','picture'].includes(kind)&&photoTypes[ext]){
          item.kind='image';
          item.file=await file(dir,m.file);
          item.mime=photoTypes[ext];
          item.size=(await fs.stat(item.file)).size;
          check(item.size>0 && item.size<=32*1024**2);
        }else continue;
        item.preview=await file(path.join(root,'engine-thumbnails'),id+'.jpg').catch(()=>
          file(dir,m.preview).catch(()=>item.kind==='image'?item.file:''));
        if(item.kind==='video'&&!item.engine){
          const st=await fs.stat(item.file);
          movies.set(item,{file:item.file,dir,size:st.size,mtime:st.mtimeMs,inode:st.ino,device:st.dev,mime:item.mime||'video/mp4'});
        }
        seen.add(id);list.push(item);
      }catch{ /* One incomplete Workshop download must not hide other projects. */ }
    }
  }
  // Resolve only subscribed, validated bases, never a path from preset settings.
  for(const [item,m] of presets){
    const base=list.find(b=>b.source==='workshop' && b.id===String(m.dependency) && b!==item && !presets.some(([p])=>p===b));
    if(base && (base.kind==='scene'||(base.kind==='web'&&base.engine))){
      await nativeProject(item,m,'project.json');
      item.kind=base.kind;
      delete item.file;delete item.mime;
    }else if(!item.file)list.splice(list.indexOf(item),1);
  }
  if(!list.length)return [];
  signal?.throwIfAborted();
  const thumbs=await previews(list.map(a=>a.preview),signal).catch(()=>[]);
  list.forEach((a,i)=>a.thumb=thumbs[i]||'');
  return list;
}
export async function isolate(item) {
  if(item.engine)return nativeInput(item);
  const dir = path.dirname(item.project);
  if (item.kind === 'local') await localOK(dir);
  const data = item.pkg ? await inspect(await file(dir, 'scene.pkg')) : null;
  if (item.kind === 'scene' && !data) return { project: item.project, cleanup: async () => {} };
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'PrismScene-'));
  const cleanup = () => fs.rm(temp, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  try {
    if (data) {
      const copy = path.join(temp, 'scene.pkg');
      await fs.copyFile(item.pkg, copy);
      const f = await fs.open(copy, 'r+');
      try {
        const raw = Buffer.alloc(data.scene.length, 32);
        raw.write(data.text);
        check((await f.write(raw, 0, raw.length, data.scene.start)).bytesWritten === raw.length);
        const silence = Buffer.alloc(data.track.length);
        check((await f.write(silence, 0, silence.length, data.track.start)).bytesWritten === silence.length);
      } finally {
        await f.close();
      }
    } else await fs.cp(dir, temp, { recursive: true });
    const { file: name, general, title, version } = await readJSON(item.project);
    const project = path.join(temp, 'project.json');
    await fs.writeFile(project, JSON.stringify({ file: name, general, title, version, type: 'scene' }));
    return { project, cleanup };
  } catch (e) {
    await cleanup();
    throw e;
  }
}
