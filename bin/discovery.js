import {win32 as path} from 'node:path';
import {stat,readFile,writeFile,mkdir} from 'node:fs/promises';

// Keep each source independent. A missing CLI alias must not erase Store results.
export const probe=String.raw`
$ErrorActionPreference = 'Stop'
try {
  Get-AppxPackage -Name OpenAI.Codex | Where-Object {
    $_.PackageFamilyName -eq 'OpenAI.Codex_2p2nqsd0c76g0' -and $_.InstallLocation
  } | Sort-Object Version -Descending | ForEach-Object { [IO.Path]::Combine($_.InstallLocation,'app') }
} catch {}
try {
  Get-Process -Name ChatGPT | ForEach-Object { if ($_.Path) { [IO.Path]::GetDirectoryName($_.Path) } }
} catch {}
try {
  $repo='HKCU:\Software\Classes\Local Settings\Software\Microsoft\Windows\CurrentVersion\AppModel\Repository\Packages'
  Get-ChildItem -LiteralPath $repo | Where-Object { $_.PSChildName -like 'OpenAI.Codex_*__2p2nqsd0c76g0' } | ForEach-Object {
    $base=$_.GetValue('PackageRootFolder')
    if ($base) { [IO.Path]::Combine($base,'app') }
  }
} catch {}
try {
  $cli=(Get-Command codex.exe -CommandType Application).Source
  if ($cli) { [IO.Path]::GetDirectoryName([IO.Path]::GetDirectoryName($cli)) }
} catch {}
exit 0
`;

export function appFolder(value){
  if(typeof value!=='string')return null;
  const dir=value.trim().replace(/^"|"$/g,'').replace(/[\\/]+$/,'');
  // System drive and secondary Store volumes have different WindowsApps roots.
  if(!/^[A-Z]:\\(?:Program Files\\)?WindowsApps\\OpenAI\.Codex_\d+(?:\.\d+){3}_(?:x64|arm64|x86)__2p2nqsd0c76g0\\app$/i.test(dir))return null;
  return dir;
}

export async function resolveClient({roots='',cached='',searchPath='',isFile}){
  const dirs=[...roots.split(/\r?\n/),...searchPath.split(';').map(p=>path.dirname(p.replace(/^"|"$/g,''))),cached];
  for(const folder of new Set(dirs.map(appFolder).filter(Boolean))){
    const exe=path.join(folder,'ChatGPT.exe');
    if(await isFile(exe)&&await isFile(path.join(folder,'resources','webview.asar')))return exe;
  }
  return null;
}

export async function findClient(home,ps){
  const cache=path.join(home,'desktop-app-path.txt');
  const cached=await readFile(cache,'utf8').catch(()=>'');
  const roots=await ps(probe).catch(e=>e.stdout||'');
  let denied=false;
  const isFile=async f=>{
    try{return (await stat(f)).isFile()}
    catch(e){if(['EACCES','EPERM'].includes(e.code))denied=true;return false}
  };
  const app=await resolveClient({roots,cached,searchPath:process.env.PATH||'',isFile});
  if(!app)throw Error(denied?'已定位商店应用目录，但 Windows 拒绝访问官方程序。请勿更改 WindowsApps 权限。':'未定位到官方桌面程序。请先从开始菜单打开 ChatGPT，保持运行并执行 neo-skin.cmd install，然后再正常退出应用。');
  const folder=path.dirname(app);
  if(folder!==cached.trim()){
    await mkdir(home,{recursive:true});
    await writeFile(cache,folder+'\n','utf8');
  }
  return app;
}
