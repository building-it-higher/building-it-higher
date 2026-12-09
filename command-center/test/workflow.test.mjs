import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {empty,digest,publicCatalog,changed,timestamp,checkBody} from '../lib/catalog.mjs';
import {initialState} from '../lib/seed.mjs';
import {apply} from '../lib/editorial.mjs';
import {pack,previewArchive,restore} from '../lib/portable.mjs';
import {serve} from '../lib/server.mjs';

function draftBase(p,existing) {
  return {source:p.observations.at(-1).hash, draft:existing?.hash??null, revision:p.revisions.at(-1)?.hash??null};
}

test('creating a proposal preserves its first source and refuses a duplicate ID',()=>{
 const state=initialState(),id='new-public-source';
 const {hash,...observation}=state.proposals.find(p=>p.id==='treasury-program').observations[0];
 const create={id,actor:'editor',action:'create',observation};
 assert.throws(()=>apply(state,{...create,actor:'publisher'}),/Editor role/);
 assert.throws(()=>apply(state,{...create,observation:{...observation,source:''}}),/URL/);
 apply(state,create);
 const item=state.proposals.find(p=>p.id===id);
 assert.deepEqual(item.observations,[{...observation,hash}]);
 assert.equal(publicCatalog(state).proposals.some(p=>p.id===id),false);
 const later={...observation,observed:'2027-01-01T12:00:00Z'};
 const snapshot=structuredClone(state);
 assert.throws(()=>apply(state,{...create,observation:later}),/already in use/);
 assert.deepEqual(state,snapshot);
 apply(state,{...create,action:'observe',observation:later});
 assert.equal(item.observations.length,2);
});

test('observations and tasks require real calendar dates, including leap years',()=>{
 const state=initialState(),p=state.proposals[0],body=structuredClone(p.revisions[0].body);
 const {hash,...observation}=p.observations[0];
 for(const day of ['2027-02-30','1900-02-29','2028-04-31','2028-00-01','2028-01-00']){
   assert.throws(()=>apply(state,{id:'date-check',action:'observe',actor:'editor',observation:{...observation,observed:day+'T12:34:56Z'}}),/Invalid UTC timestamp/);
   body.tasks[0].due=day;
   assert.throws(()=>checkBody(body),/Invalid due date/);
 }
 assert.equal(state.proposals.some(item=>item.id==='date-check'),false);
 for(const day of ['2000-02-29','2028-02-29','2028-04-30']){
   assert.equal(timestamp(day+'T12:34:56.789Z'),day+'T12:34:56.789Z');
   body.tasks[0].due=day;
   checkBody(body);
 }
 body.tasks[0].due='Unscheduled';
 checkBody(body);
});

test('archive inspection and restore reject an impossible publication date with matching hashes',()=>{
 const archive=pack(initialState()),revision=archive.catalog.proposals[0].revisions[0];
 revision.published='2027-02-30T12:00:00Z';
 const {hash,...content}=revision;
 revision.hash=digest(content);
 archive.sha256=digest(archive.catalog);
 assert.throws(()=>previewArchive(archive),/Invalid UTC timestamp/);
 const destination=empty();
 assert.throws(()=>restore(destination,archive),/Invalid UTC timestamp/);
 assert.deepEqual(destination,empty());
});

test('preview checks the public archive and reports exactly what a restore would import',()=>{
 const archive=pack(initialState()),before=structuredClone(archive);
 assert.deepEqual(previewArchive(archive),{
   sha256:archive.sha256,proposals:5,observations:6,revisions:5,rules:1
 });
 assert.deepEqual(archive,before);
 const invalid=structuredClone(archive);
 invalid.catalog.proposals[0].revisions[0].body.summary='Unreviewed edit';
 invalid.sha256=digest(invalid.catalog);
 assert.throws(()=>previewArchive(invalid),/Revision hash/);
 assert.throws(()=>restore(empty(),invalid),/Revision hash/);
 assert.equal(previewArchive(pack(empty())).proposals,0);
});

test('public source Brief, real revision, stale hold, review binding, queue and recovery',()=>{
 const s=initialState(),p=s.proposals.find(p=>p.id==='treasury-program'),id=p.id;
 assert.equal(p.observations[0].mode,'public source');
 const first=p.revisions[0], submit=(action,actor,extra={})=>apply(s,{action,actor,id,...extra});
 submit('enqueue','publisher',{revision:first.hash}); submit('enqueue','publisher',{revision:first.hash});
 assert.equal(s.jobs.length,1);
 const o={...p.observations.at(-1)};delete o.hash;o.observed='2026-12-09T07:00:00Z';
 submit('observe','editor',{observation:o});assert.ok(changed(p));
 assert.throws(()=>apply(s,{action:'release',actor:'publisher',id:s.jobs[0].id}),/held/);
 submit('draft','editor',{base:draftBase(p),body:{...first.body,unknowns:'The public card omits the full proposal text and the tally.'}});
 const hash=s.drafts[0].hash;
 assert.throws(()=>submit('review','editor',{hash}),/role/);
 assert.throws(()=>submit('publish','publisher',{hash}),/review/);
 submit('review','reviewer',{hash});
 assert.throws(()=>submit('publish','publisher',{hash:'incorrect'}),/changed/);
 submit('publish','publisher',{hash});assert.equal(changed(p),false);
 assert.equal(p.revisions.length,2);const archive=pack(s);
 assert.deepEqual(Object.keys(archive.catalog).sort(),['proposals','rules','schema']);
 const copied=restore(empty(),JSON.parse(JSON.stringify(archive)));
 assert.deepEqual(pack(copied),archive);assert.throws(()=>restore(s,archive),/empty/);
 for(const mutation of ['hash','extra field','revision','source linkage','private field']){
   const b=structuredClone(archive);const r=b.catalog.proposals[0].revisions[0];
   if(mutation==='hash')b.sha256='bad';
   if(mutation==='extra field')b.catalog.private='bad';
   if(mutation==='revision')r.body.summary='Altered';
   if(mutation==='source linkage'){r.sourceHash='bad';const {hash,...rest}=r;r.hash=digest(rest);}
   if(mutation==='private field')r.body.identity='unexpected';
   if(mutation!=='hash')b.sha256=digest(b.catalog);
   assert.throws(()=>restore(empty(),b));
 }
});
test('resaving the current reviewed draft preserves its approval and permits publication',()=>{
 const state=initialState(),id='handbook',p=state.proposals.find(p=>p.id===id);
 const body=p.revisions[0].body;
 const save=()=>apply(state,{id,actor:'editor',action:'draft',base:draftBase(p,state.drafts[0]),body});
 save();
 assert.equal(state.drafts[0].reviewed,false);
 const {hash}=state.drafts[0];
 apply(state,{id,actor:'reviewer',action:'review',hash});
 const approved=structuredClone(state.drafts[0]);
 save();
 assert.deepEqual(state.drafts,[approved]);
 apply(state,{id,actor:'publisher',action:'publish',hash});
 assert.equal(p.revisions.length,2);
 assert.deepEqual(p.revisions[1].body,body);
});

test('returning to older text or saving against a new observation requires fresh approval',()=>{
 const state=initialState(),id='handbook',p=state.proposals.find(p=>p.id===id);
 const original=p.revisions[0].body;
 const save=body=>apply(state,{id,actor:'editor',action:'draft',base:draftBase(p,state.drafts[0]),body});
 save(original);
 const {hash}=state.drafts[0];
 apply(state,{id,actor:'reviewer',action:'review',hash});
 save({...original,summary:'Different summary'});
 save(original);
 assert.equal(state.drafts[0].hash,hash);
 assert.throws(()=>apply(state,{id,actor:'publisher',action:'publish',hash}),/Independent review/);
 apply(state,{id,actor:'reviewer',action:'review',hash});
 const {hash:sourceHash,...observation}=p.observations.at(-1);
 apply(state,{id,actor:'editor',action:'observe',observation:{...observation,observed:'2027-01-01T00:00:00Z'}});
 save(original);
 const current=state.drafts[0];
 assert.notEqual(current.sourceHash,sourceHash);
 assert.equal(current.reviewed,false);
 assert.throws(()=>apply(state,{id,actor:'publisher',action:'publish',hash:current.hash}),/Independent review/);
});

test('a replacement draft and a newer observation invalidate approvals',()=>{
 const s=initialState(),id='handbook',p=s.proposals.find(p=>p.id===id);
 apply(s,{id,actor:'editor',action:'draft',base:draftBase(p),body:p.revisions[0].body});
 const hash=s.drafts[0].hash;apply(s,{id,actor:'reviewer',action:'review',hash});
 apply(s,{id,actor:'editor',action:'draft',base:draftBase(p,s.drafts[0]),body:{...p.revisions[0].body,tradeoffs:'Revised analysis'}});
 assert.throws(()=>apply(s,{id,actor:'publisher',action:'publish',hash}));
 const updated=s.drafts[0].hash;
 const {hash:unused,...o}=p.observations[0];
 apply(s,{id,actor:'editor',action:'observe',observation:{...o,observed:'2026-12-09T09:00:00Z'}});
 assert.throws(()=>apply(s,{id,actor:'reviewer',action:'review',hash:updated}));
});
test('an older editor tab cannot overwrite another draft, publication or source update',()=>{
 const state=initialState(),id='handbook',p=state.proposals.find(p=>p.id===id);
 const original=draftBase(p),body=p.revisions[0].body;
 const save=(base,text)=>apply(state,{id,action:'draft',actor:'editor',base,body:{...body,summary:text}});
 save(original,'First editor');
 const first=state.drafts[0].hash;
 assert.throws(()=>save(original,'Other editor'),/changed/);
 assert.equal(state.drafts[0].hash,first);
 for(const [action,actor] of [['review','reviewer'],['publish','publisher']])apply(state,{id,action,actor,hash:first});
 assert.throws(()=>save(original,'Draft from before publication'),/changed/);
 const published=draftBase(p);
 const {hash,...observation}=p.observations.at(-1);
 apply(state,{id,action:'observe',actor:'editor',observation:{...observation,observed:'2026-12-10T01:00:00Z'}});
 assert.throws(()=>save(published,'Based on an obsolete observation'),/changed/);
 assert.equal(state.drafts.length,0);
 save(draftBase(p),'Editor read the current observation');
 assert.equal(state.drafts[0].sourceHash,p.observations.at(-1).hash);
});
test('two isolated instances publish two real-source revisions, export, restore and serve the same data',async()=>{
 const dirs=[0,1].map(()=>mkdtempSync(path.join(tmpdir(),'xaocommons-test-')));const servers=[];
 try{
  for(const [index,dir] of dirs.entries())servers.push(await serve({dir,memberPort:0,operatorPort:0,blank:index===1}));
  const [a,b]=servers;
  const read=async(url)=>{const r=await fetch(url);assert.equal(r.status,200);return r.json();};
  const post=(origin,route,data,headers={})=>fetch(origin+route,{method:'POST',headers:{'content-type':'application/json',origin,...headers},body:JSON.stringify(data)});
  const publicData=await read(a.member+'/catalog.json'),id='treasury-program',p=publicData.proposals.find(p=>p.id===id);
  const expectedActivity={catalogReads:'0–9',fixturePasses:1,fixtureOther:7};
  assert.deepEqual((await read(a.operator+'/state')).activity,expectedActivity);
  for(let i=0;i<9;i++)await read(a.member+'/catalog.json');
  assert.deepEqual((await read(a.operator+'/state')).activity,{...expectedActivity,catalogReads:'10–19'});
  assert.deepEqual((await read(b.operator+'/state')).activity,expectedActivity);
  assert.equal((await fetch(a.member+'/state')).status,404);
  assert.equal((await post(a.member,'/action',{})).status,405);
  assert.equal((await post(a.operator,'/action',{}, {origin:a.member})).status,403);
  const rejectedHost=await new Promise((resolve,reject)=>{
    http.get(a.operator+'/state',{headers:{Host:'other.example'}},res=>{res.resume();resolve(res.statusCode);}).on('error',reject);
  });
  assert.equal(rejectedHost,403);
  const body={...p.revisions[0].body,unknowns:'Full proposal text and tally remain unverified in this editorial exercise.'};
  assert.equal((await post(a.operator,'/action',{action:'draft',actor:'editor',id,body,base:draftBase(p)})).status,200);
  assert.deepEqual(await read(a.member+'/catalog.json'),publicData);
  const {hash}=(await read(a.operator+'/state')).drafts[0];
  for(const [action,actor] of [['review','reviewer'],['publish','publisher']])assert.equal((await post(a.operator,'/action',{id,action,actor,hash})).status,200);
  const archive=await read(a.operator+'/export');
  assert.equal('activity' in archive.catalog,false);
  const blankState=await read(b.operator+'/state');
  const AState=await read(a.operator+'/state');
  for(const instance of [a,b]){
    const result=await post(instance.operator,'/archive-preview',archive);
    assert.equal(result.status,200);
    assert.deepEqual(await result.json(),previewArchive(archive));
  }
  assert.deepEqual(await read(b.operator+'/state'),blankState);
  assert.deepEqual(await read(a.operator+'/state'),AState);
  assert.equal((await post(b.operator,'/archive-preview',{...archive,sha256:'incorrect'})).status,400);
  assert.equal((await post(b.operator,'/archive-preview',archive,{origin:a.member})).status,403);
  assert.equal((await post(b.member,'/archive-preview',archive)).status,405);
  assert.deepEqual(await read(b.operator+'/state'),blankState);
  assert.equal((await post(b.operator,'/restore',archive)).status,200);
  assert.deepEqual(await read(b.member+'/catalog.json'),await read(a.member+'/catalog.json'));
  assert.equal((await read(b.member+'/catalog.json')).proposals.find(p=>p.id===id).revisions.length,2);
  assert.equal((await post(b.operator,'/restore',archive)).status,400);
  await b.close();servers.pop();
  const reopened=await serve({dir:dirs[1],memberPort:0,operatorPort:0});
  servers.push(reopened);
  assert.equal((await read(reopened.operator+'/export')).sha256,archive.sha256);
 }finally{await Promise.all(servers.map(s=>s.close()));dirs.forEach(d=>rmSync(d,{recursive:true,force:true}));}
});
