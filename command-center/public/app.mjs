import {el,p,tag,heading,link,tabs} from './view.mjs';
import {examples,fixtureState,passportStates} from './passport.mjs';
import { officialHandoff } from './handoff.mjs';

const PRODUCT_NAME='XAOcommons';
document.querySelector('[data-name]').textContent=PRODUCT_NAME;
const main=document.querySelector('main');
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();});
const nav=document.querySelector('nav');
const spokes=[['today','Today'],['proposals','Proposals'],['directory','Directory'],['inbox','Inbox'],['more','More']];
const last=p=>p.revisions.at(-1);
const current=p=>p.observations.at(-1);
const stale=p=>last(p).sourceHash!==current(p).hash;
const status=p=>stale(p)?'Source changed · review due':'Published Brief';
const stamp=s=>new Date(s).toISOString().replace('T',' ').replace(/:\d\d(?:\.\d{3})?Z$/,' UTC');
const section=(title,...children)=>el('section',{class:'panel stack'},el('h2',{},title),...children);
let catalog;

function row(item) {
  const o=current(item);
  return el('article',{class:'proposal-row'},el('div',{},el('p',{class:'kicker'},o.reference+' · '+o.mode),
    el('h3',{},link(o.title,'#brief/'+item.id,'')),p(last(item).body.summary),
    el('p',{class:'meta'},o.status+' · Observed '+stamp(o.observed))),tag(status(item)));
}
function today(){
  const list=catalog.proposals;
  const featured=list.find(p=>current(p).mode==='public source')||list[0];
  if(!featured)return [heading('Community desk','Today','Published Briefs appear here.'),link('Browse proposals','#proposals')];
  const o=current(featured);
  const order=el('select',{id:'feed-order'},...['Trending','Latest','Top'].map(name=>el('option',{},name)));
  const stage=el('select',{id:'feed-stage'},...['All stages','Open','Closed','Idea','Unconfirmed'].map(name=>el('option',{},name)));
  const feed=el('div',{class:'list','aria-live':'polite'});
  const ranking=el('p',{class:'meta'});
  function refresh(){
    const items=list.filter(item=>stage.value==='All stages'||current(item).stage===stage.value.toLowerCase());
    const priority=item=>Number(stale(item))*2+Number(current(item).stage==='open');
    const progress=item=>{
      const tasks=last(item).body.tasks;
      return tasks.length?tasks.filter(task=>task.done).length/tasks.length:0;
    };
    const scores={Trending:priority,Latest:()=>0,Top:progress};
    const score=scores[order.value];
    items.sort((a,b)=>score(b)-score(a)||Date.parse(current(b).observed)-Date.parse(current(a).observed)||a.id.localeCompare(b.id));
    ranking.textContent={Trending:'Source changes and open decisions appear first.',Latest:'Newest source observations appear first.',Top:'Briefs with the highest share of completed follow-through appear first.'}[order.value];
    feed.replaceChildren(...(items.length?items.map(row):[p('No published Briefs at this stage.')]));
  }
  order.onchange=stage.onchange=refresh;refresh();
  return [heading('Community desk','Today','Read the evidence behind the decisions that affect the community.'),
    el('section',{class:'hero feature'},el('p',{class:'eyebrow'},'Featured Brief · '+o.mode),el('h2',{},o.title),p(last(featured).body.summary),
    el('div',{class:'actions'},link('Read the Brief','#brief/'+featured.id),tag(o.status)),el('p',{class:'meta'},'Observed '+stamp(o.observed))),
    section('On the desk',el('div',{class:'fields'},el('label',{for:'feed-order'},'Sort feed'),order,el('label',{for:'feed-stage'},'Proposal stage'),stage),ranking,feed)];
}
function proposals(){
  const results=el('div',{class:'list','aria-live':'polite'});
  const filter=el('select',{id:'filter'},...['All proposals','Requires review','Public source','Examples'].map(s=>el('option',{},s)));
  function refresh(){
    const selection=filter.value;
    const items=catalog.proposals.filter(item=>selection==='All proposals'||(selection==='Requires review'&&stale(item))||(selection==='Public source'&&current(item).mode==='public source')||(selection==='Examples'&&current(item).mode==='fixture'));
    results.replaceChildren(...(items.length?items.map(row):[p('No proposals match this filter.')]));
  }
  filter.onchange=refresh;refresh();
  return [heading('Reading room','Proposals','Each Brief links its interpretation to a dated source observation.'),el('div',{class:'filters'},el('label',{for:'filter'},'Show'),filter),results];
}
function brief(item){
  if(!item)return [heading('Reading room','Brief unavailable'),link('Browse proposals','#proposals')];
  const o=current(item), rev=last(item), source=item.observations.find(s=>s.hash===rev.sourceHash), body=rev.body;
  const phases=el('ol',{class:'timeline'},...body.tasks.map(t=>el('li',{},tag(t.done?'Done':'Open'),' '+t.label,el('p',{class:'meta'},t.owner+' · '+t.due))));
  return [link('← Proposals','#proposals',''),heading(o.reference+' · '+o.mode,o.title,body.summary),
    el('div',{class:'actions'},tag(o.status),tag(status(item))),
    p('Official observation · '+stamp(o.observed)),
    stale(item)&&el('p',{class:'notice'},'The source changed after this revision was reviewed. Read the latest observation below.'),
    tabs('Brief depth',[
      ['Summary',()=>el('div',{class:'stack'},el('h2',{},'The decision'),p(body.summary),el('h3',{},'Follow-through · '+body.tasks.filter(t=>t.done).length+' of '+body.tasks.length+' done'),phases)],
      ['Detail',()=>el('div',{class:'stack'},el('h2',{},'Trade-offs'),p(body.tradeoffs),el('h3',{},'Unanswered questions'),p(body.unknowns))],
      ['Source',()=>el('div',{class:'provenance stack'},el('h2',{},'Source and evidence'),p(source.excerpt),source.source&&el('a',{href:source.source,target:'_blank',rel:'noopener noreferrer'},'Read source'),p('Reviewed observation · '+stamp(source.observed)),p('Source SHA-256 · '+source.hash),
        stale(item)&&el('div',{},el('h3',{},'Latest observation'),p(o.excerpt),p(stamp(o.observed))),
        el('h3',{},'Publication history'),...item.revisions.map(r=>el('p',{},'Revision '+r.number+' · '+stamp(r.published)+' · '+r.editor+' → '+r.reviewer+' → '+r.publisher,el('br'),r.hash)))]
    ]),officialHandoff(item)];
}
function passport(){
  const choose=el('select',{id:'fixture'},...passportStates.map(([key,label],i)=>el('option',{value:i},label)));
  const body=el('section',{class:'panel','aria-live':'polite'});
  function display(){const id=fixtureState(examples[Number(choose.value)]);const [,label,next]=passportStates.find(([key])=>key===id);body.replaceChildren(tag('Simulated outcome'),el('h2',{},label),p(next),link('Read public Briefs','#proposals',''));}
  choose.onchange=display;display();
  return [heading('Access preview','Membership check','Sign a message, never a transaction; never a seed phrase.'),el('label',{for:'fixture'},'Inspect a fixture'),choose,body];
}
function preference(key,value){
  if(value==='system'||value==='standard') delete document.documentElement.dataset[key];
  else document.documentElement.dataset[key]=value;
  try { localStorage.setItem('display.'+key,value); } catch {}
}
function more(){
  function pick(label,key,choices,initial){
    const select=el('select',{id:key},...choices.map(v=>el('option',{value:v},v[0].toUpperCase()+v.slice(1))));
    select.value=document.documentElement.dataset[key]||initial;
    select.onchange=()=>preference(key,select.value);
    return el('div',{class:'fields'},el('label',{for:key},label),select);
  }
  return [heading('Personal space','More','Display choices apply to this browser.'),section('Appearance',pick('Theme','theme',['system','light','dark'],'system'),pick('Reading size','reading',['standard','large'],'standard')),
    section('Community access',link('Explore Passport fixtures','#passport'),link('Rules and roles','#rules','button secondary')),p('Connections are not live yet.')];
}
function rulesPage(){return [heading('Project record','Rules and roles'),...catalog.rules.map(r=>section('Rules revision '+r.version,p(r.text))),section('Public activity',p(catalog.proposals.length+' published Briefs · '+catalog.proposals.reduce((n,p)=>n+p.revisions.length,0)+' published revisions.'))];}
function render(focus=true){
  const [route='today',id]=location.hash.slice(1).split('/');
  const page=route||'today', selected=page==='brief'?'proposals':['passport','rules'].includes(page)?'more':page;
  nav.replaceChildren(...spokes.map(([s,l])=>el('a',{class:'nav-link',href:'#'+s,'aria-current':s===selected?'page':null},l)));
  const views={today,proposals,brief:()=>brief(catalog.proposals.find(p=>p.id===id)),more,passport,rules:rulesPage,
    directory:()=>[heading('Community resources','Directory'),section('No confirmed programs yet',p('Programs appear here after review, with an owner and terms.')),p('Connections are not live yet.')],
    inbox:()=>[heading('Personal space','Inbox'),section('No updates yet',p('Connections are not live yet.')),link('Browse proposals','#proposals')]};
  const view=Object.hasOwn(views,page)?views[page]:()=>[heading('Navigation','Page unavailable'),link('Return to Today','#today')];
  main.replaceChildren(...view().filter(Boolean));document.title=(main.querySelector('h1')?.textContent||'Today')+' · '+PRODUCT_NAME;
  if(focus){main.focus({preventScroll:true});scrollTo(0,0);}
}
async function start(){
  const response=await fetch('/catalog.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Catalog unavailable');
  catalog=await response.json();render(false);addEventListener('hashchange',()=>render());
}
start().catch(()=>main.replaceChildren(heading('Community desk','Catalog unavailable','Reload to try again.')));
