// SPDX-License-Identifier: GPL-3.0-only
import { spawn, execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const powershell = path.join(
  process.env.SystemRoot || 'C:\\Windows',
  'System32',
  'WindowsPowerShell',
  'v1.0',
  'powershell.exe',
);
const cwd = fileURLToPath(new URL('.', import.meta.url));
const args = ['-NoProfile', '-NonInteractive', '-NoLogo', '-Command'];
const init =
  "$ErrorActionPreference='Stop'; Add-Type -Path (Join-Path (Get-Location) 'WindowsScene.cs') -ReferencedAssemblies System.Drawing; ";
export async function steamPath(signal) {
  const { stdout } = await promisify(execFile)(
    powershell,
    [
      ...args,
      '[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-ItemProperty -LiteralPath HKCU:\\Software\\Valve\\Steam -ErrorAction Stop).SteamPath',
    ],
    { windowsHide: true, signal, timeout: 6000 },
  );
  return stdout.trim();
}
export async function thumbnails(files, signal) {
  if (!files.length) return [];
  return new Promise((resolve, reject) => {
    const child = execFile(
      powershell,
      [...args, init + '[PrismScene]::Thumbnails()'],
      { cwd, windowsHide: true, maxBuffer: 8388608, signal, timeout: 20000 },
      (error, stdout) => {
        if (error) reject(error);
        else resolve(stdout.split(/\r?\n/).map((data) => (data ? 'data:image/jpeg;base64,' + data : '')));
      },
    );
    child.stdin.on('error', () => {});
    child.stdin.end(files.map((f) => Buffer.from(f).toString('base64')).join('\n') + '\n');
  });
}
export function capture(exe, project, height, properties='') {
  return spawn(powershell, [...args, init + '[PrismScene]::Capture()'], {
    cwd,
    windowsHide: true,
    env: { ...process.env, PRISM_WE_EXE: exe, PRISM_WE_PROJECT: project,
      NEO_WE_HEIGHT:String(height),NEO_WE_PROPERTIES:Buffer.from(properties).toString('base64') },
  });
}

export async function sceneRunning(exe, signal) {
  const { stdout } = await promisify(execFile)(
    powershell,
    [
      ...args,
      "if (Get-Process -Name wallpaper64,wallpaper32 -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $env:PRISM_WE_EXE -or $_.Path -eq (Join-Path (Split-Path $env:PRISM_WE_EXE) 'wallpaper32.exe') }) { 'yes' }",
    ],
    { windowsHide: true, signal, timeout: 5000, env: { ...process.env, PRISM_WE_EXE: exe } },
  );
  return stdout.trim() === 'yes';
}
