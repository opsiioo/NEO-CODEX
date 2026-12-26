// SPDX-License-Identifier: GPL-3.0-only
// Read only the chosen project's saved per-monitor overrides. Keep paths,
// profile data and custom text in the host process, outside the ChatGPT UI.
import fs from 'node:fs/promises';
import path from 'node:path';

const canonical = name => path.win32.normalize(name).toLowerCase();
export function desktopProfile(config, project) {
  const dir = canonical(path.win32.dirname(project));
  const choices = [];
  for (const profile of Object.values(config)) {
    const all = profile?.wproperties;
    if (!all || typeof all !== 'object') continue;
    const selected = profile.general?.wallpaperconfig?.selectedwallpapers || {};
    for (const [file, monitors] of Object.entries(all)) {
      if (canonical(path.win32.dirname(file)) !== dir || !monitors) continue;
      for (const [id, settings] of Object.entries(monitors)) {
        if (!/^Monitor\d+$/i.test(id) || !settings || typeof settings !== 'object') continue;
        const active = selected[id]?.file;
        const match = typeof active === 'string' && canonical(path.win32.dirname(active)) === dir;
        choices.push({settings, score: (match ? 4 : 0) + (id === 'Monitor0' ? 1 : 0)});
      }
    }
  }
  const props = choices.sort((a,b)=>b.score-a.score)[0]?.settings || {};
  const result = Object.create(null);
  for (const k of Object.keys(props).sort()) {
    // Alignment and sound remain controlled by NEO. The engine's CLI uses
    // literal delimiters around the JSON, so never pass a second command.
    if (!/^[\p{L}\p{N}_. -]{1,128}$/u.test(k) || /^(volume|muted?|alignment|hdr|__proto__|constructor|prototype)$/i.test(k)) continue;
    const v = props[k];
    if (typeof v==='boolean' || Number.isFinite(v) ||
        (typeof v==='string' && v.length<=4096 && !/RAW~\(|\)~END|\0/i.test(v))) result[k]=v;
  }
  const json=JSON.stringify(result);
  return json.length<=12000 && json!=='{}' ? json : '';
}

export function desktopReader(item) {
  let last, value='';
  return async () => {
    if (!item.exe || !item.project) return '';
    try {
      const file=path.join(path.dirname(item.exe),'config.json');
      const stat=await fs.lstat(file);
      if (!stat.isFile() || stat.size>16*1024*1024 || last===stat.mtimeMs) return value;
      const data=JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,''));
      value=desktopProfile(data,item.project);
      last=stat.mtimeMs;
    } catch { /* The engine may be saving. Retry without clearing the working profile. */ }
    return value;
  };
}

export function captureHeight(state) {
  if ([720,1080,1440].includes(state.quality)) return state.quality;
  return state.width>1920 || state.height>1080 ? 1440 : 1080;
}
