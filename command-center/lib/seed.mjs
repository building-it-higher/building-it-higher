import { empty,observe,draft,transition } from './catalog.mjs';
import {addHistoricalBrief} from './historical.mjs';

export function initialState() {
  const state=empty();
  addHistoricalBrief(state);
  const fixtures=[
    ['handbook','Translate the community handbook','Example decision window open','open','exact','Make the handbook available in a second language.','Readers could use the handbook in more settings. Volunteers would need time for independent translation review.'],
    ['reports','Make treasury updates easier to follow','Example decision window open','open','list','Use a consistent format for treasury reports.','A common format makes comparisons easier. It adds review work for each reporting period.'],
    ['welcome','Welcome new contributors','Example idea','idea','unavailable','Write an introductory guide for first-time contributors.','A short guide is easier to keep current, but it may omit specialist tasks.'],
    ['meetup','Document the community meetup','Example decision closed','closed','unavailable','Publish the public outcomes of a community meetup.','A short summary protects participation privacy. It can omit context behind decisions.']
  ];
  for(const [id,title,status,stage,route,summary,tradeoffs] of fixtures){
    const o={source:'',excerpt:summary,observed:'2026-12-08T16:00:00Z',status,stage,route,reference:'EX-'+id.toUpperCase(),title,mode:'fixture'};
    observe(state,id,o);
    const tasks=[{label:'Prepare outline',owner:'Editor',due:'2026-12-08',done:true},{label:'Review outline',owner:'Reviewer',due:'2026-12-09',done:true},{label:'Share delivery update',owner:'Project lead',due:'Unscheduled',done:false}];
    const hash=draft(state,id,{summary,tradeoffs,unknowns:'The example source leaves the final delivery date open.',tasks},'editor');
    transition(state,id,hash,'reviewer','review','2026-12-08T17:00:00Z');
    transition(state,id,hash,'publisher','publish','2026-12-08T18:00:00Z');
    if(id==='reports') observe(state,id,{...o,observed:'2026-12-09T01:00:00Z',excerpt:'The sample reporting period changed after publication.'});
  }
  return state;
}
