import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveClient,appFolder} from '../bin/discovery.js';

const store='C:\\Program Files\\WindowsApps\\OpenAI.Codex_26.1209.2770.0_x64__2p2nqsd0c76g0\\app';
const prior=store.replace('2770','2433');
const isFile=async p=>p===store+'\\ChatGPT.exe'||p===store+'\\resources\\webview.asar';
test('PowerShell with no codex.exe or Store query uses the verified installation cache',async()=>{
  assert.equal(await resolveClient({cached:store+'\n',searchPath:'C:\\Windows',isFile}),store+'\\ChatGPT.exe');
});
test('current Store install wins after client update',async()=>{
  assert.equal(await resolveClient({roots:store+'\r\n',cached:prior,isFile:async()=>true}),store+'\\ChatGPT.exe');
  assert.equal(await resolveClient({roots:prior,searchPath:store+'\\resources',isFile}),store+'\\ChatGPT.exe');
});
test('ignore untrusted locations and missing resources',async()=>{
  assert.equal(appFolder(store.replace('Program Files','Users\\Public')),null);
  assert.equal(appFolder(store.replace('2p2nqsd0c76g0','unknown')),null);
  assert.equal(await resolveClient({roots:store,isFile:async f=>f.endsWith('.exe')}),null);
  assert.equal(appFolder(store.replace('C:\\Program Files','D:')),store.replace('C:\\Program Files','D:'));
});
