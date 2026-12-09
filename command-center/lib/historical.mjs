import {observe,draft,transition} from './catalog.mjs';

// The linked public card is the evidence for this summary. Editorial roles here are simulated.
export function addHistoricalBrief(state){
  const id='treasury-program';
  observe(state,id,{
    mode:'public source', title:'A treasury program reaches its decision',reference:'Proposal 66',
    source:'https://x.com/XAODAOLLC/status/2113223852629315626',
    excerpt:'The DAO published a proposal card showing a passed decision and an October 18 close. Its October 22 announcement reported implementation.',
    observed:'2026-12-09T06:52:00Z',status:'Passed',stage:'closed',route:'unavailable'
  });
  const hash=draft(state,id,{
    summary:'The DAO’s published card records approval of a conditional treasury allocation program. The DAO subsequently reported that deployment had begun.',
    tradeoffs:'The card supports the recorded outcome. The subsequent announcement describes implementation from the DAO’s perspective. These sources answer different questions.',
    unknowns:'The full proposal text, tally and proposal-specific app link were unavailable for this observation. The announcement alone cannot verify the transaction or the final allocation.',
    tasks:[{label:'Publish decision card',owner:'DAO',due:'Unscheduled',done:true},{label:'Report implementation',owner:'DAO',due:'Unscheduled',done:true},{label:'Verify the full source document',owner:'Editorial desk',due:'Unscheduled',done:false}]
  },'editor');
  transition(state,id,hash,'reviewer','review','2026-12-09T06:53:00Z');
  transition(state,id,hash,'publisher','publish','2026-12-09T06:54:00Z');
}
