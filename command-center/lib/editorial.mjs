import {demand,fields,proposal,observe,draft,transition,digest} from './catalog.mjs';

export function apply(state,cmd,now=new Date().toISOString()) {
  demand(cmd && typeof cmd==='object','Invalid command');
  const {actor,action,id}=cmd;
  demand(['editor','reviewer','publisher'].includes(actor),'Unknown fixture role');
  const args={create:['observation'],observe:['observation'],draft:['body','base'],review:['hash'],publish:['hash'],enqueue:['revision'],hold:[],release:[]};
  demand(Object.hasOwn(args,action),'Unknown action');
  fields(cmd,['actor','action','id',...args[action]]);
  if(action==='create'||action==='observe') {
    demand(actor==='editor','Editor role required');
    if(action==='create')demand(!state.proposals.some(p=>p.id===id),'This proposal ID is already in use. Select the existing proposal to add an observation.');
    observe(state,id,cmd.observation);
  } else if(action==='draft') {
    const p=proposal(state,id);
    const previous=state.drafts.find(d=>d.proposal===id);
    fields(cmd.base,['source','draft','revision']);
    demand(cmd.base.source===p.observations.at(-1).hash &&
      cmd.base.draft===(previous?.hash??null) &&
      cmd.base.revision===(p.revisions.at(-1)?.hash??null),
      'The source, draft or published Brief changed. Refresh and review it before saving.');
    draft(state,id,cmd.body,actor);
  }
  else if(action==='review'||action==='publish') transition(state,id,cmd.hash,actor,action,now);
  else {
    demand(actor==='publisher','Publisher role required');
    if(action==='enqueue'){
      const p=proposal(state,id),rev=p.revisions.at(-1);
      demand(rev && rev.hash===cmd.revision && rev.sourceHash===p.observations.at(-1).hash,'Queue needs the current reviewed revision');
      const key=digest([id,rev.hash]);
      if(state.jobs.some(j=>j.id===key)) return;
      state.jobs.push({id:key,proposal:id,revision:rev.hash,status:'held'});
    }else{
      const job=state.jobs.find(j=>j.id===id);demand(job,'Unknown job');
      if(action==='release'){
        const p=proposal(state,job.proposal),r=p.revisions.at(-1);
        demand(r.hash===job.revision && r.sourceHash===p.observations.at(-1).hash,'Source changed. Keep this job held.');
      }
      job.status=action==='release'?'released locally':'held';
    }
  }
  const job=state.jobs.find(j=>j.id===id);
  state.audit.push({action,actor,at:now,proposal:job?.proposal??id});
}
