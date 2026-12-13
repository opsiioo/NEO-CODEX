import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,rm,readFile,writeFile,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {findClient} from '../bin/discovery.js';
import {installLinks,uninstallLinks} from '../bin/entry.js';
import {reportLinks,migrateLinks,restoreLinks} from '../bin/shortcuts.js';

const run=promisify(execFile);
const skip=process.platform!=='win32'||!process.env.NEO_TEST_STORE_APP;
async function fixture(t){
  const home=await mkdtemp(path.join(os.tmpdir(),'neo-links 测试 '));
  t.after(async()=>{
    if(path.dirname(home)===path.resolve(os.tmpdir())&&path.basename(home).startsWith('neo-links 测试 '))await rm(home,{recursive:true,force:true});
  });
  const app=await findClient(home,async()=>process.env.NEO_TEST_STORE_APP);
  await installLinks(home,app,home);
  const report=()=>reportLinks(home,app,home);
  const select=choose=>migrateLinks(home,app,choose,home);
  const restore=()=>restoreLinks(home,home);
  const rows=await report();
  assert.deepEqual(rows.map(r=>r.key),['DesktopDirectory','Programs']);
  assert.ok(rows.every(r=>r.owned&&path.dirname(path.dirname(r.original))===home));
  async function setup(index,target=app,args=''){
    const file=rows[index].original;
    await run(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
      ['-NoProfile','-NonInteractive','-Command',
       '$ErrorActionPreference="Stop";$link=(New-Object -ComObject WScript.Shell).CreateShortcut($env:TEST_LINK);$link.TargetPath=$env:TEST_TARGET;$link.Arguments=$env:TEST_ARGS;$link.Save()'],
      {env:{...process.env,TEST_LINK:file,TEST_TARGET:target,TEST_ARGS:args},windowsHide:true});
    return readFile(file);
  }
  return {home,app,rows,report,select,restore,setup};
}
const all=items=>items.map(r=>r.key);
test('no links, selective migration, repeated install, and byte-exact restore',{skip},async t=>{
  const {home,app,rows,report,select,restore,setup}=await fixture(t);
  assert.equal(await select(()=>assert.fail('no candidates')),0);
  const a=await setup(0),b=await setup(1);
  assert.ok((await report()).every(r=>r.eligible));
  assert.equal(await select(()=>[]),0);
  assert.equal(await select(items=>[items[1].key]),1);
  assert.deepEqual(await readFile(rows[0].original),a);
  await assert.rejects(readFile(rows[1].original),{code:'ENOENT'});
  assert.equal(await select(all),1);
  await installLinks(home,app,home);
  assert.ok((await report()).every(r=>r.saved&&r.owned&&!r.eligible));
  assert.equal(await select(()=>assert.fail('already saved')),0);
  assert.equal(await restore(),2);
  await uninstallLinks(home,home);
  assert.deepEqual(await readFile(rows[0].original),a);
  assert.deepEqual(await readFile(rows[1].original),b);
  assert.equal(await restore(),0);
});
test('custom, changed, corrupt and conflicting shortcuts stay intact',{skip},async t=>{
  const {home,app,rows,report,select,restore,setup}=await fixture(t);
  await setup(0,process.execPath);
  await setup(1,app,'--custom');
  assert.ok((await report()).every(r=>!r.eligible));
  await setup(0);
  await assert.rejects(select(async items=>{await setup(0,process.execPath);return all(items)}),/已改变/);
  await setup(0);
  assert.equal(await select(all),1);
  const added=await setup(0,process.execPath);
  await assert.rejects(restore(),/未覆盖/);
  assert.deepEqual(await readFile(rows[0].original),added);
  await unlink(rows[0].original);
  const dir=path.join(home,'shortcut-backups');
  const saved=path.join(dir,(await readdir(dir))[0]);
  await writeFile(saved,'bad backup');
  await assert.rejects(restore(),/校验失败/);
  await assert.rejects(readFile(rows[0].original),{code:'ENOENT'});
});
