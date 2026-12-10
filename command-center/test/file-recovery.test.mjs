import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest,empty} from '../lib/catalog.mjs';
import {pack,previewArchive} from '../lib/portable.mjs';
import {initialState} from '../lib/seed.mjs';
import {serve} from '../lib/server.mjs';

const recoverScript=fileURLToPath(new URL('../recover.mjs',import.meta.url));
const recover=(...args)=>spawnSync(process.execPath,[recoverScript,...args],{encoding:'utf8'});

test('file recovery restores a large catalog exactly and refuses an existing destination',async()=>{
  const directory=mkdtempSync(path.join(tmpdir(),'xao-test-file-recovery-'));
  let server;
  try {
    const sample=initialState().proposals.find(p=>p.id==='handbook');
    const first=sample.observations[0];
    first.excerpt='Public example detail. '.repeat(90);
    const {hash:oldSource,...observation}=first;
    first.hash=digest(observation);
    const revision=sample.revisions[0];
    revision.sourceHash=first.hash;
    const {hash:oldRevision,...content}=revision;
    revision.hash=digest(content);
    const state=empty();
    state.proposals=Array.from({length:2001},(_,n)=>({...sample,id:'example-'+n}));
    const archive=pack(state);
    const serialized=JSON.stringify(archive);
    assert.ok(Buffer.byteLength(serialized)>4*1024*1024);
    assert.throws(()=>previewArchive(archive),/2,000 proposals/);
    const file=path.join(directory,'public-backup.json');
    const target=path.join(directory,'recovered');
    writeFileSync(file,serialized);
    const inspected=recover(file);
    assert.equal(inspected.status,0,inspected.stderr);
    assert.ok(inspected.stdout.includes(archive.sha256));
    assert.equal(existsSync(target),false);
    const saved=recover(file,target);
    assert.equal(saved.status,0,saved.stderr);
    const existing=readFileSync(path.join(target,'state.json'),'utf8');
    const duplicate=recover(file,target);
    assert.notEqual(duplicate.status,0);
    assert.match(duplicate.stderr,/already exists/);
    assert.equal(readFileSync(path.join(target,'state.json'),'utf8'),existing);
    server=await serve({dir:target,memberPort:0,operatorPort:0});
    const exported=await fetch(server.operator+'/export');
    assert.equal(exported.status,200);
    assert.deepEqual(await exported.json(),archive);
  } finally {
    if(server)await server.close();
    rmSync(directory,{recursive:true,force:true});
  }
});

test('a corrupt revision fails offline recovery before the destination is created',()=>{
  const directory=mkdtempSync(path.join(tmpdir(),'xao-test-invalid-archive-'));
  try {
    const archive=pack(initialState());
    archive.catalog.proposals[0].revisions[0].body.summary='Unreviewed replacement text.';
    archive.sha256=digest(archive.catalog);
    const file=path.join(directory,'invalid.json');
    writeFileSync(file,JSON.stringify(archive));
    const target=path.join(directory,'recovered');
    const result=recover(file,target);
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/Revision hash/);
    assert.equal(existsSync(target),false);
  } finally {
    rmSync(directory,{recursive:true,force:true});
  }
});
