import { createHash } from 'node:crypto';

export function demand(ok, message) {
  if (!ok) throw new Error(message);
}
export function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(k => JSON.stringify(k)+':'+canonical(value[k])).join(',') + '}';
  return JSON.stringify(value);
}
export const digest = value => createHash('sha256').update(canonical(value)).digest('hex');
export function fields(obj, names) {
  demand(obj && typeof obj === 'object' && !Array.isArray(obj), 'Expected an object');
  demand(Object.keys(obj).sort().join('|') === names.slice().sort().join('|'), 'Unexpected or missing field');
}
export function plain(value, max=2400) {
  demand(typeof value === 'string' && value.trim().length > 0 && value.length <= max, 'Text length outside limit');
  demand(!/[\u0000-\u0008\u000b-\u001f]/.test(value), 'Invalid control character');
  demand(!/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:cfat_|ghp_|github_pat_|xoxb-)[\w-]{8,}|-----BEGIN .*PRIVATE KEY|\br[1-9A-HJ-NP-Za-km-z]{24,34}\b)/i.test(value), 'Private identifier in public text');
  return value;
}
function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + 'T00:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}
export function timestamp(s) {
  const utcFormat = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/;
  demand(typeof s === 'string' && utcFormat.test(s) &&
    isCalendarDate(s.slice(0, 10)) && Number.isFinite(Date.parse(s)), 'Invalid UTC timestamp');
  return s;
}
export const role = {editor:'Fixture editor', reviewer:'Fixture reviewer', publisher:'Fixture publisher'};
const officialHosts = ['app.xaodao.io','xaodao.io','www.xaodao.io'];
export function safeSource(url) {
  const u = new URL(url);
  demand(u.protocol === 'https:' && !u.username && !u.password && !u.port && !u.search && !u.hash, 'Source requires a clean HTTPS URL');
  const daoAnnouncement = u.hostname === 'x.com' && /^\/XAODAOLLC\/status\/\d+$/.test(u.pathname);
  demand(officialHosts.includes(u.hostname) || daoAnnouncement, 'Source host needs review');
  return url;
}
export function checkObservation(o) {
  fields(o,['source','excerpt','observed','status','stage','route','reference','title','mode']);
  for (const k of ['excerpt','status','title','reference']) plain(o[k], k==='excerpt'?2400:180);
  timestamp(o.observed);
  demand(['idea','open','closed','unconfirmed'].includes(o.stage), 'Invalid stage');
  demand(['fixture','public source'].includes(o.mode), 'Invalid evidence mode');
  demand(typeof o.source==='string','Source URL must be text');
  if(o.source) safeSource(o.source);
  else demand(o.mode==='fixture','A public source needs its URL');
  demand(['exact','list','unavailable'].includes(o.route), 'Invalid route');
  if(o.mode==='public source' && o.route==='exact') demand(/^https:\/\/app\.xaodao\.io\/proposal\/[a-f\d-]{36}$/i.test(o.source),'Exact route needs a reviewed official proposal URL');
  if(o.mode==='public source' && o.route==='list') demand(false,'Official list route has not been verified');
}
export function checkBody(body) {
  fields(body,['summary','tradeoffs','unknowns','tasks']);
  for(const k of ['summary','tradeoffs','unknowns']) plain(body[k]);
  demand(Array.isArray(body.tasks) && body.tasks.length<=12,'Invalid follow-through list');
  for(const t of body.tasks) {
    fields(t,['label','owner','due','done']); plain(t.label,150); plain(t.owner,100);
    demand(t.due==='Unscheduled'||isCalendarDate(t.due),'Invalid due date');
    demand(typeof t.done==='boolean','Invalid task state');
  }
}
export const rules = [{version:1, text:'An editor drafts a Brief against a source observation. A separate reviewer approves that revision. A publisher releases it. Official voting stays in the official app.'}];
export const empty = () => ({ schema:1, rules:structuredClone(rules), proposals:[], drafts:[], jobs:[], audit:[] });
export function proposal(state,id) {
  const p=state.proposals.find(p=>p.id===id); demand(p,'Unknown proposal'); return p;
}
export function observe(state,id,observation) {
  demand(typeof id==='string' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(id),'Invalid proposal ID');
  checkObservation(observation);
  let p=state.proposals.find(item=>item.id===id);
  if(!p){p={id,observations:[],revisions:[]};state.proposals.push(p);}
  const last=p.observations.at(-1);
  const hash=digest(observation);
  if(last?.hash===hash) return;
  demand(!last || Date.parse(observation.observed)>Date.parse(last.observed),'A new observation must be later');
  p.observations.push({...observation,hash});
}
export function draft(state,id,body,actor) {
  demand(actor==='editor','Editor role required'); checkBody(body);
  const p=proposal(state,id);
  const item={proposal:id,sourceHash:p.observations.at(-1).hash,body:structuredClone(body),number:p.revisions.length+1};
  const hash=digest(item);
  if(state.drafts.some(d=>d.proposal===id && d.hash===hash)) return hash;
  state.drafts=state.drafts.filter(d=>d.proposal!==id);
  state.drafts.push({...item,hash,reviewed:false});
  return hash;
}
export function transition(state,id,hash,actor,action,now) {
  demand(['review','publish'].includes(action),'Unknown transition'); timestamp(now);
  demand(actor === (action==='review'?'reviewer':'publisher'),'Incorrect editorial role');
  const p=proposal(state,id), d=state.drafts.find(d=>d.proposal===id);
  demand(d && d.hash===hash && d.sourceHash===p.observations.at(-1).hash && d.number===p.revisions.length+1,'Revision or source changed');
  if(action==='review') d.reviewed=true;
  else {
    demand(d.reviewed,'Independent review required');
    const rev={number:d.number,sourceHash:d.sourceHash,body:d.body,published:now,editor:role.editor,reviewer:role.reviewer,publisher:role.publisher};
    p.revisions.push({...rev,hash:digest(rev)});
    state.drafts=state.drafts.filter(item=>item!==d);
  }
}
export function publicCatalog(state) {
  return {schema:1,rules:structuredClone(state.rules),proposals:structuredClone(state.proposals.filter(p=>p.revisions.length))};
}
export function changed(p) { return p.revisions.at(-1)?.sourceHash !== p.observations.at(-1)?.hash; }
