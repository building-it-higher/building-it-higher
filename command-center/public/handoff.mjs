import {el,p,link} from './view.mjs';
export function officialHandoff(item){
  const o=item.observations.at(-1);
  const box=el('section',{class:'panel stack','aria-label':'Official handoff'});
  const title=el('h2',{},'Official app handoff');
  const receipt=el('p',{role:'status','aria-live':'polite'});
  const mode=o.stage==='open'?o.route:'unavailable';
  if(mode==='unavailable'){
    box.append(title,p(o.stage==='closed'?'This decision has ended. Read the official source for the recorded outcome.':o.stage==='idea'?'This proposal is at the idea stage.':'An official route has not been verified.'));
    return box;
  }
  const isExample=o.mode==='fixture';
  const text=mode==='exact'?'Open official proposal':'Find proposal in official list';
  const detail=mode==='exact'?'The target is a specific proposal.':'Use the title and reference to locate this proposal in the list.';
  box.append(title,p(detail),p(o.reference+' · '+o.title),p('Members choose and sign in the official app. Opening a link does not confirm a vote.'));
  if(isExample){
    const button=el('button',{class:'button'},mode==='exact'?'Simulate exact link':'Simulate list fallback');
    button.onclick=()=>{receipt.textContent='Example handoff viewed. No external site opened. '+o.status+' · observed '+o.observed;};
    box.append(button);
  }else if(mode==='exact' && /^https:\/\/app\.xaodao\.io\/proposal\/[0-9a-f-]{36}$/i.test(o.source)){
    const anchor=link(text,o.source);
    anchor.target='_blank';anchor.rel='noopener noreferrer';
    anchor.onclick=()=>{receipt.textContent='Official proposal link selected at '+new Date().toISOString()+'. The hub does not know whether you voted. Last observed official status: '+o.status+' · '+o.observed;};
    box.append(anchor);
  }else box.append(p('Official destination unavailable.'));
  box.append(receipt);return box;
}
