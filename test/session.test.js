import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import path from 'node:path';
import {describe,liveOwner,reopen} from '../bin/session.js';

test('unverified, hidden, covered, disabled and unfocused pages never imply foreground',()=>{
  const cases=[undefined,{hidden:1},{blocked:1},{off:1},{background:1},{incomplete:1}];
  const messages=cases.map(describe);
  assert.equal(new Set(messages).size,cases.length);
  for(const msg of messages)assert.doesNotMatch(msg,/窗口有焦点/);
  assert.match(describe({focused:1}),/窗口有焦点/);
});
test('only another live, recently connected host can receive a reopen request',()=>{
  const state={pid:process.pid+1,windows:1,time:new Date().toISOString()};
  assert.equal(liveOwner(state,()=>true),true);
  assert.equal(liveOwner(state,()=>false),false);
  for(const invalid of [null,{}, {...state,windows:0},{...state,pid:process.pid},{...state,time:'2000-01-01'}])
    assert.equal(liveOwner(invalid,()=>true),false);
});
test('normal second launch targets the skin profile, with no second pipe',async()=>{
  const home=path.resolve('test 皮肤'),exe=path.resolve('ChatGPT.exe');
  const fake=code=>(file,args,options)=>{
    assert.equal(file,exe);
    assert.deepEqual(args,['--user-data-dir='+path.join(home,'desktop-profile')]);
    assert.equal(options.stdio,'ignore');
    const child=new EventEmitter();
    queueMicrotask(()=>child.emit('exit',code));
    return child;
  };
  assert.equal(await reopen(exe,home,fake(0)),'sent');
  await assert.rejects(reopen(exe,home,fake(1)),/没有接受/);
});
