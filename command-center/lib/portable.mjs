import {canonical,checkBody,checkObservation,demand,digest,empty,fields,plain,publicCatalog,role,rules,timestamp} from './catalog.mjs';
import {readFileSync} from 'node:fs';

export function pack(state){
  const catalog=publicCatalog(state);
  return {format:'xaocommons-public-v1',catalog,sha256:digest(catalog)};
}
function checkRevision(entry,sourceHashes,index){
  fields(entry,['number','sourceHash','body','published','editor','reviewer','publisher','hash']);
  const {hash,...content}=entry;
  demand(entry.number===index+1 && digest(content)===hash,'Revision hash or sequence mismatch');
  demand(entry.editor===role.editor && entry.reviewer===role.reviewer && entry.publisher===role.publisher,'Unexpected editorial roles');
  timestamp(entry.published);checkBody(entry.body);
  demand(sourceHashes.has(entry.sourceHash),'Revision references a missing source');
}
function validateCatalog(envelope,proposalLimit=2000){
  fields(envelope,['format','catalog','sha256']);
  demand(envelope.format==='xaocommons-public-v1' && envelope.sha256===digest(envelope.catalog),'Archive checksum mismatch');
  const c=envelope.catalog;fields(c,['schema','rules','proposals']);
  demand(c.schema===1 && canonical(c.rules)===canonical(rules),'Unsupported schema or rules');
  demand(Array.isArray(c.proposals),'Invalid proposal list');
  demand(c.proposals.length<=proposalLimit,'For more than 2,000 proposals, use the local file recovery command in the README.');
  const ids=new Set();
  for(const p of c.proposals){
    fields(p,['id','observations','revisions']);plain(p.id,60);
    demand(/^[a-z0-9][a-z0-9-]*$/.test(p.id)&& !ids.has(p.id),'Duplicate or invalid proposal');
    ids.add(p.id);
    demand(Array.isArray(p.observations)&&p.observations.length>0&&Array.isArray(p.revisions)&&p.revisions.length>0,'Incomplete history');
    const hashes=new Set();let previous=-Infinity;
    for(const entry of p.observations){
      const {hash,...o}=entry;checkObservation(o);
      demand(hash===digest(o) && !hashes.has(hash) && Date.parse(o.observed)>previous,'Invalid source history');
      previous=Date.parse(o.observed);hashes.add(hash);
    }
    p.revisions.forEach((r,i)=>checkRevision(r,hashes,i));
  }
  return c;
}
export function readArchiveFile(filename){
  const envelope=JSON.parse(readFileSync(filename,'utf8'));
  validateCatalog(envelope,Infinity);
  return envelope;
}
export function previewArchive(envelope){
  const catalog=validateCatalog(envelope);
  return {
    sha256:envelope.sha256,
    proposals:catalog.proposals.length,
    revisions:catalog.proposals.reduce((count,item)=>count+item.revisions.length,0),
    observations:catalog.proposals.reduce((count,item)=>count+item.observations.length,0),
    rules:catalog.rules.length
  };
}
export function restore(destination,envelope){
  demand(!destination.proposals.length&&!destination.drafts.length&&!destination.jobs.length&&!destination.audit.length,'Use an empty restore destination');
  return {...empty(),...structuredClone(validateCatalog(envelope))};
}
