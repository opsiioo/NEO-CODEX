import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getPaths } from '../src/config/store.mjs';
import { buildLaunchPs1Content } from '../src/platform/win-launcher.mjs';

const root=path.resolve(import.meta.dirname,'..');
const pkg=JSON.parse(readFileSync(path.join(root,'package.json'),'utf8'));
const cli=path.join(root,pkg.bin['neo-codex']);
test('CLI version and help run before opening a client',()=>{
  assert.equal(execFileSync(process.execPath,[cli,'--version'],{encoding:'utf8'}).trim(),pkg.version);
  assert.match(execFileSync(process.execPath,[cli,'--help'],{encoding:'utf8'}),/neo-codex\.cmd install/);
  assert.match(buildLaunchPs1Content(process.execPath,cli),/neo-codex\.mjs/);
});
test('Data survives npm package replacement',()=>{
  const paths=getPaths(path.join(root,'example-home'));
  assert.equal(path.basename(paths.root),'.neo-codex');
  assert.equal(path.basename(paths.launcherVbs),'LaunchNEOCodex.vbs');
  assert.ok(!pkg.files.includes('data'));
});
