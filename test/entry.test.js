import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {mkdtemp,readFile,writeFile,rm,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {installLinks,uninstallLinks,nativeHost,checkLinks} from '../bin/entry.js';
import {findClient} from '../bin/discovery.js';

test('link setup invokes the packaged CLI, is repeatable and keeps preferences on removal',
  {skip:process.platform!=='win32'||!process.env.NEO_TEST_STORE_APP},async t=>{
  const home=await mkdtemp(path.join(os.tmpdir(),'neo-entry 中文 '));
  t.after(async()=>{if(path.dirname(home)===path.resolve(os.tmpdir())&&path.basename(home).startsWith('neo-entry 中文 '))await rm(home,{recursive:true,force:true})});
  const app=await findClient(home,async()=>process.env.NEO_TEST_STORE_APP);
  const prefs=path.join(home,'desktop-prefs.json');
  await writeFile(prefs,'{"enabled":false}');
  const links=(await installLinks(home,app,home)).split(/\r?\n/);
  assert.equal(links.length,2);
  const host=await readFile(nativeHost(home));
  assert.equal(host.readUInt16LE(host.readUInt32LE(60)+24+68),2,'must be Windows GUI, never a console');
  for(const link of links)assert.ok((await stat(link)).size>50);
  assert.match(await checkLinks(home),/当前 CLI/);
  assert.equal((await readFile(path.join(home,'cli','entry.txt'),'utf8')).split('\n')[1],fileURLToPath(new URL('../bin/neo-skin.js',import.meta.url)));
  assert.deepEqual((await installLinks(home,app,home)).split(/\r?\n/),links);
  await uninstallLinks(home,home);
  for(const file of [...links,nativeHost(home)])await assert.rejects(stat(file),{code:'ENOENT'});
  assert.equal(await readFile(prefs,'utf8'),'{"enabled":false}');
});
