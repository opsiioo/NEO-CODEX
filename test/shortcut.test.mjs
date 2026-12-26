/* Codex Prism · GPL-3.0-only · Real Windows shell links in a temporary profile. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const windows={skip:process.platform!=='win32'};
function profile(t){
  const temp=fs.realpathSync(os.tmpdir());
  const home=fs.mkdtempSync(path.join(temp,"prism-icon-中文 & O'Brien-"));
  t.after(()=>{
    assert.equal(path.dirname(fs.realpathSync(home)),temp);
    fs.rmSync(home,{recursive:true,force:true});
  });
  const appData=path.join(home,'Roaming');
  const data=path.join(home,'.neo-codex');
  const link=path.join(appData,'Microsoft/Windows/Start Menu/Programs/Codex.lnk');
  const root=path.join(home,'WindowsApps','OpenAI.Codex_1.0.0.0_x64__example');
  const source=path.join(root,'app/resources/icon-chatgpt.ico');
  const icon=path.join(data,'Codex-White.ico');
  fs.mkdirSync(path.dirname(link),{recursive:true});
  fs.mkdirSync(path.dirname(source),{recursive:true});
  fs.mkdirSync(data);
  fs.writeFileSync(path.join(data,'LaunchNEOCodex.vbs'),"' fixture");
  const env={...process.env,USERPROFILE:home,APPDATA:appData,TEST_LINK:link,TEST_ICON:source};
  const ps=(...args)=>execFileSync(path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),
    ['-NoProfile','-NonInteractive',...args],{encoding:'utf8',env,windowsHide:true,timeout:20000}).trim();
  const shell=body=>ps('-Command',"$ErrorActionPreference='Stop';[Console]::OutputEncoding=[Text.Encoding]::UTF8;"+
    "$ws=New-Object -ComObject WScript.Shell;$sc=$ws.CreateShortcut($env:TEST_LINK);"+body);
  shell('Add-Type -AssemblyName System.Drawing;$s=[IO.File]::Create($env:TEST_ICON);try{[Drawing.SystemIcons]::Information.Save($s)}finally{$s.Dispose()}');
  const read=()=>JSON.parse(shell('$sc | Select-Object TargetPath,Arguments,WorkingDirectory,Description,IconLocation | ConvertTo-Json -Compress'));
  const run=mode=>ps('-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('../src/platform/win-shortcut.ps1',import.meta.url)),
    '-Mode',mode,'-PackageRoot',root,'-DataRoot',data,'-ShortcutPath',link);
  return {home,env,icon,link,source,data,root,shell,read,run};
}

test('Start menu installation keeps a working independent icon after Store package removal',windows,t=>{
  const {icon,source,data,read,run}=profile(t);
  const bytes=fs.readFileSync(source);
  assert.equal(run('Install'),'repaired');
  fs.unlinkSync(source);
  const result=read();
  assert.equal(result.IconLocation,icon+',0');
  assert.deepEqual(fs.readFileSync(icon),bytes);
  assert.equal(result.Arguments,'//B //NoLogo "'+path.join(data,'LaunchNEOCodex.vbs')+'"');
  assert.equal(result.WorkingDirectory,data);
  assert.equal(path.basename(result.TargetPath).toLowerCase(),'wscript.exe');
});

test('repair migrates the old versioned icon once, without replacing user metadata or a custom icon',windows,t=>{
  const {read,run,icon,link,shell,source}=profile(t);
  assert.equal(run('Repair'),'missing');
  assert.equal(fs.existsSync(link),false);
  run('Install');
  shell("$sc.IconLocation=$env:TEST_ICON.Replace('resources\\icon-chatgpt.ico','ChatGPT.exe')+',0';$sc.Description='My link';$sc.Save()");
  fs.unlinkSync(icon);
  const before=read();
  assert.equal(run('Repair'),'repaired');
  assert.deepEqual(read(),{...before,IconLocation:icon+',0'});
  const stamp=fs.statSync(link).mtimeMs;
  assert.equal(run('Repair'),'current');
  assert.equal(fs.statSync(link).mtimeMs,stamp);
  fs.writeFileSync(icon,'bad');
  assert.equal(run('Repair'),'repaired');
  assert.deepEqual(fs.readFileSync(icon),fs.readFileSync(source));
  shell("$sc.IconLocation='shell32.dll,5';$sc.Save()");
  const custom=fs.readFileSync(link);
  assert.equal(run('Repair'),'custom');
  assert.equal(run('Install'),'custom');
  assert.deepEqual(fs.readFileSync(link),custom);
  shell("$sc.Arguments='some-other-application';$sc.Save()");
  const other=fs.readFileSync(link);
  assert.equal(run('Repair'),'foreign');
  assert.deepEqual(fs.readFileSync(link),other);
});

test('a damaged or unavailable package icon never destroys the saved icon or the shortcut',windows,t=>{
  const {icon,source,link,run}=profile(t);
  run('Install');
  const working=fs.readFileSync(icon);
  const original=fs.readFileSync(link);
  fs.writeFileSync(source,'invalid icon');
  assert.equal(run('Repair'),'unavailable');
  assert.deepEqual(fs.readFileSync(icon),working);
  assert.deepEqual(fs.readFileSync(link),original);
  fs.unlinkSync(source);
  assert.equal(run('Repair'),'unavailable');
  assert.deepEqual(fs.readFileSync(link),original);
});

