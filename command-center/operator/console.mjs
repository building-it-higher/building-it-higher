import { el, heading, p, tabs, tag } from '/view.mjs';

const byId = id => document.getElementById(id);
const actor = byId('actor');
const workspace = byId('workspace');
let state;
let sourceId = null;
let busy = false;

const latest = proposal => proposal.observations.at(-1);
const titleOf = proposal => latest(proposal).title;
const proposalById = id => state.proposals.find(item => item.id === id);
const panel = (...content) => el('section', {class: 'panel'}, ...content);
const stack = (...content) => el('div', {class: 'stack'}, ...content);
const title = text => el('h2', {}, text);
const meta = text => el('p', {class: 'meta'}, text);
const label = (name, control) => el('label', {}, name, control);
const button = (text, attrs = {}) => el('button', {type: 'button', ...attrs}, text);
const input = (name, value = '', attrs = {}) => el('input', {name, value, required: true, ...attrs});
const area = (name, value = '') => el('textarea', {name, required: true, maxlength: 2400}, value);
const picker = (name, options, value) => el('select', {name}, options.map(([key, text]) =>
  el('option', {value: key, selected: key === value}, text)));

function message(text, isError = false) {
  byId('feedback').textContent = isError ? '' : text;
  byId('error').textContent = isError ? text : '';
  byId('error').classList.toggle('notice', isError);
}

function setControls(container) {
  for (const control of container.querySelectorAll('[data-role], [data-operation]')) {
    const role = control.dataset.role;
    control.disabled = busy || (role && role !== actor.value) || control.hasAttribute('data-blocked');
  }
}

function enableControls() {
  byId('refresh').disabled = busy;
  actor.disabled = busy;
  setControls(workspace);
}

async function request(path, data) {
  const response = await fetch(path, data === undefined ? {cache: 'no-store'} : {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)
  });
  const text = await response.text();
  let result;
  try { result = text ? JSON.parse(text) : {}; }
  catch { throw new Error('The console received an unreadable response (HTTP ' + response.status + ').'); }
  if (!response.ok) throw new Error(result.error || result.message || 'Request failed (HTTP ' + response.status + ').');
  return result;
}

function reopen(focusId) {
  const tab = workspace.querySelector('[role="tab"][aria-selected="true"]');
  if (tab) tab.click();
  else mount();
  enableControls();
  if (focusId) (byId(focusId) || workspace.querySelector('[role="tab"][aria-selected="true"]')).focus();
}

async function mutate(path, data, success, focusId, afterWrite) {
  if (busy) return;
  const trigger = document.activeElement;
  busy = true;
  enableControls();
  let saved = false;
  let retryFocus;
  try {
    await request(path, data);
    saved = true;
    if (afterWrite) afterWrite();
    state = await request('/state');
    busy = false;
    reopen(focusId);
    message(success);
  } catch (error) {
    message((saved ? 'Saved, but the console could not reload. Use Refresh data. ' : '') + error.message, true);
    retryFocus = saved ? byId('refresh') : trigger;
  } finally {
    busy = false;
    enableControls();
    if (retryFocus?.isConnected) retryFocus.focus();
  }
}

function action(data, success, focusId, afterWrite) {
  return mutate('/action', {...data, actor: actor.value}, success, focusId, afterWrite);
}

function switchToSource(id) {
  sourceId = id;
  workspace.querySelectorAll('[role="tab"]')[1].click();
  byId('source-choice').focus();
}

function tracker() {
  return stack(title('Proposal tracker'),
    panel(el('h3',{},'Pilot activity'),
      p(state.activity.catalogReads+' catalog reads since this local server started. Refresh data to update.'),
      meta('Totals include repeat loads. No reader identifiers are recorded.'),
      el('h3',{},'Passport fixture checks'),
      p(state.activity.fixturePasses+' eligible · '+state.activity.fixtureOther+' other outcomes in the built-in examples.'),
      meta('Live membership checks are disconnected.')),
    ...state.proposals.map(proposal => {
      const observation = latest(proposal);
      const revision = proposal.revisions.at(-1);
      const status = !revision ? 'Awaiting first publication' :
        revision.sourceHash === observation.hash ? 'Published against current source' : 'Source changed since publication';
      return panel(tag(status), el('h3', {}, titleOf(proposal)), p(observation.status),
        meta(observation.mode + ' · ' + observation.reference + ' · Observed ' + observation.observed),
        revision && meta('Revision ' + revision.number + ' · Published ' + revision.published),
        button('Open source desk', {onclick: () => switchToSource(proposal.id)}));
    }),
    !state.proposals.length && p('There are no proposals in this instance.'),
    button('Add a proposal', {onclick: () => switchToSource('')}));
}

function observationForm(proposal) {
  const prior = proposal ? latest(proposal) : {};
  const stages = ['idea', 'open', 'closed', 'unconfirmed'];
  const routes = ['unavailable', 'exact', 'list'];
  const mode = picker('mode', [['fixture','Fixture'], ['public source','Public source']], prior.mode || 'fixture');
  const source = input('source', prior.source, {type:'url', required:mode.value === 'public source'});
  mode.addEventListener('change', () => { source.required = mode.value === 'public source'; });
  const form = el('form', {class: 'fields'}, el('h3', {}, proposal ? 'Record a new observation' : 'First observation'),
    p('Record the time and wording that appeared at the source. The editor role saves observations.'),
    label('Proposal ID', input('id', proposal?.id, {readonly: Boolean(proposal), maxlength: 60, pattern: '[a-z0-9][a-z0-9\\-]{0,59}'})),
    label('Title', input('title', prior.title, {maxlength: 180})),
    label('Source reference', input('reference', prior.reference, {maxlength: 180})),
    label('Evidence mode', mode),
    label('Official source URL (optional for fixtures)', source),
    label('Observed at (UTC)', input('observed', new Date().toISOString())),
    label('Source status wording', input('status', prior.status, {maxlength: 180})),
    label('Stage', picker('stage', stages.map(s => [s,s]), prior.stage || 'unconfirmed')),
    label('Official route', picker('route', routes.map(s => [s,s]), prior.route || 'unavailable')),
    label('Source excerpt', area('excerpt', prior.excerpt)),
    el('button', {type: 'submit', 'data-role': 'editor'}, 'Save observation'));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {id, ...observation} = Object.fromEntries(new FormData(form));
    action({action: proposal ? 'observe' : 'create', id, observation}, 'Observation saved for ' + id + '.', 'source-choice', () => { sourceId = id; });
  });
  return form;
}

function tasksEditor(tasks) {
  const rows = stack();
  const add = button('Add task', {onclick: () => append({}, true)});
  function update() { add.disabled = rows.childElementCount >= 12; }
  function append(task, focus = false) {
    const name = input('task-label', task.label, {maxlength: 150});
    const row = el('fieldset', {'data-task': true, class: 'fields'}, el('legend', {}, 'Follow-through task'),
      label('Task', name), label('Owner', input('owner', task.owner, {maxlength: 100})),
      label('Due date (optional)', input('due', task.due === 'Unscheduled' ? '' : task.due, {type: 'date', required: false})),
      label('Completed', el('input', {type: 'checkbox', name: 'done', checked: task.done})),
      button('Remove task', {onclick: () => {row.remove(); update(); add.focus();}}));
    rows.append(row);
    update();
    if (focus) name.focus();
  }
  tasks.forEach(task => append(task));
  return stack(rows, add);
}

function draftForm(proposal) {
  const existing = state.drafts.find(draft => draft.proposal === proposal.id);
  const base = {source:proposal.observations.at(-1).hash, draft:existing?.hash??null, revision:proposal.revisions.at(-1)?.hash??null};
  const body = existing?.body || proposal.revisions.at(-1)?.body || {};
  const form = el('form', {class: 'fields'}, el('h3', {}, 'Prepare a Brief'),
    p('The editor saves a draft against the latest observation. A new draft needs a fresh review.'),
    label('Summary', area('summary', body.summary)), label('Tradeoffs', area('tradeoffs', body.tradeoffs)),
    label('Unknowns', area('unknowns', body.unknowns)), el('h4', {}, 'Follow-through'),
    tasksEditor(body.tasks || []), el('button', {type:'submit', 'data-role':'editor'}, 'Save draft'));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const tasks = Array.from(form.querySelectorAll('[data-task]'), row => ({
      label: row.elements['task-label'].value, owner: row.elements.owner.value,
      due: row.elements.due.value || 'Unscheduled', done: row.elements.done.checked
    }));
    action({action:'draft', id:proposal.id, base, body:{
      summary:fields.get('summary'), tradeoffs:fields.get('tradeoffs'), unknowns:fields.get('unknowns'), tasks
    }}, 'Draft saved. It is available in the Review queue.', 'source-choice');
  });
  return form;
}

function observationDetails(observation) {
  if (!observation) return p('The referenced source observation is missing.');
  return el('details', {}, el('summary', {}, 'Source observation · ' + observation.reference),
    stack(p(observation.title), tag(observation.mode), p(observation.excerpt), p(observation.status),
      meta('Observed ' + observation.observed), observation.source && p(observation.source),
      meta('Source hash · ' + observation.hash)));
}

function sourceDesk() {
  if (sourceId === null) sourceId = state.proposals[0]?.id || '';
  const proposal = proposalById(sourceId);
  const choice = picker('proposal', [['', 'New proposal'], ...state.proposals.map(item => [item.id,titleOf(item)])], proposal?.id || '');
  choice.id = 'source-choice';
  choice.addEventListener('change', () => { sourceId = choice.value; reopen('source-choice'); });
  return stack(title('Source desk'), label('Proposal', choice),
    proposal && panel(el('h3', {}, 'Source history'), ...proposal.observations.slice().reverse().map(observationDetails)),
    panel(observationForm(proposal)), proposal && panel(draftForm(proposal)));
}

function draftBody(body) {
  return el('dl', {}, el('dt', {}, 'Summary'), el('dd', {}, body.summary),
    el('dt', {}, 'Tradeoffs'), el('dd', {}, body.tradeoffs), el('dt', {}, 'Unknowns'), el('dd', {}, body.unknowns),
    el('dt', {}, 'Follow-through'), el('dd', {}, body.tasks.length ? el('ul', {}, body.tasks.map(task =>
      el('li', {}, task.label + ' · ' + task.owner + ' · ' + task.due + ' · ' + (task.done ? 'Done' : 'Open')))) : 'No tasks recorded.'));
}

function reviewQueue() {
  return stack(title('Review queue'), p('A reviewer checks the draft and its source. A publisher releases the reviewed version.'),
    ...state.rules.map(rule => meta('Rule ' + rule.version + ' · ' + rule.text)),
    !state.drafts.length && p('No drafts are waiting for review or publication.'),
    ...state.drafts.map(draft => {
      const proposal = proposalById(draft.proposal);
      const stale = latest(proposal).hash !== draft.sourceHash;
      const controls = [];
      if (stale) controls.push(button('Update draft at source desk', {onclick: () => switchToSource(proposal.id)}));
      else {
        const actionName = draft.reviewed ? 'publish' : 'review';
        const role = draft.reviewed ? 'publisher' : 'reviewer';
        controls.push(button(draft.reviewed ? 'Publish reviewed revision' : 'Approve this revision', {
          'data-role': role, onclick: () => action({action: actionName, id:proposal.id, hash:draft.hash},
            draft.reviewed ? 'Revision published.' : 'Revision approved. Switch to Publisher to publish.', 'review-heading')
        }));
      }
      return panel(tag(stale ? 'Source changed · update draft' : draft.reviewed ? 'Reviewed' : 'Awaiting review'),
        el('h3', {}, titleOf(proposal) + ' · Revision ' + draft.number), draftBody(draft.body),
        observationDetails(proposal.observations.find(item => item.hash === draft.sourceHash)),
        meta('Draft hash · ' + draft.hash), el('div', {class:'actions'}, controls));
    }));
}

function outbox() {
  return stack(title('Outbox and audit'), p('The publisher manages local jobs for published revisions.'),
    ...state.proposals.filter(item => item.revisions.length).map(item => {
      const revision = item.revisions.at(-1);
      const stale = revision.sourceHash !== latest(item).hash;
      const queued = state.jobs.some(job => job.proposal === item.id && job.revision === revision.hash);
      return panel(el('h3', {}, titleOf(item)), meta('Published revision ' + revision.number + ' · ' + revision.published),
        stale ? p('Publish a revision against the latest source before queueing it.') :
        queued ? tag('Already in the outbox') : button('Queue published revision', {'data-role':'publisher', onclick: () =>
          action({action:'enqueue', id:item.id, revision:revision.hash}, 'Published revision queued.', 'outbox-heading')}));
    }),
    title('Jobs'), !state.jobs.length && p('The outbox is empty.'),
    ...state.jobs.slice().reverse().map(job => {
      const held = job.status === 'held';
      const item = proposalById(job.proposal);
      const revision = item.revisions.at(-1);
      const outdated = revision.hash !== job.revision || revision.sourceHash !== latest(item).hash;
      return panel(el('h3', {}, titleOf(item)), tag(job.status), meta('Job ' + job.id),
        held && outdated && p('This job targets an outdated revision. Queue the current publication once it has been reviewed.'),
        meta('Revision · ' + job.revision), button(held ? 'Release job' : 'Hold job', {
          'data-role':'publisher', 'data-blocked':held && outdated, onclick: () => action({action:held ? 'release' : 'hold', id:job.id},
            held ? 'Job released.' : 'Job held.', 'outbox-heading')}));
    }),
    title('Audit history'), !state.audit.length && p('No editorial actions have been recorded.'),
    state.audit.length > 0 && el('ol', {class:'timeline'}, state.audit.slice().reverse().map(entry =>
      el('li', {}, el('strong', {}, entry.action), ' · ' + entry.actor + ' · ' + entry.at, entry.proposal && ' · ' + entry.proposal))));
}

function portability() {
  const empty = !state.proposals.length && !state.drafts.length && !state.jobs.length && !state.audit.length;
  const file = el('input', {type:'file', accept:'.json,application/json'});
  const result = el('div', {class:'stack',role:'status','aria-live':'polite','aria-atomic':'true'});
  const actions = el('div', {class:'actions'});
  file.addEventListener('change', async () => {
    actions.replaceChildren();
    result.replaceChildren();
    const selected=file.files[0];
    if(!selected)return;
    const stillSelected=()=>file.isConnected && file.files[0]===selected;
    result.textContent='Checking the backup…';
    try {
      if(selected.size>4*1024*1024)throw new Error('For files over 4 MiB, use the local file recovery command in the README.');
      let envelope;
      try { envelope=JSON.parse(await selected.text()); }
      catch { throw new Error('Choose a readable JSON backup file.'); }
      if(!stillSelected())return;
      const summary=await request('/archive-preview',envelope);
      if(!stillSelected())return;
      result.replaceChildren(el('h4',{},'Backup verified'),
        p(summary.proposals+' proposals · '+summary.observations+' source observations · '+summary.revisions+' published revisions'),
        p('Rules revisions: '+summary.rules),meta('SHA-256 · '+summary.sha256));
      if(empty)actions.append(button('Restore this backup',{'data-operation':true,onclick:()=>
        mutate('/restore',envelope,'Backup restored. The proposal tracker has been updated.','portability-heading')}));
      setControls(actions);
    } catch(error) {
      if(stillSelected())result.textContent='Backup could not be verified. '+error.message;
    }
  });
  return stack(title('Portability'), panel(el('h3', {}, 'Export published records'),
    p('Download a versioned JSON backup of published proposals, observations, revisions and rules.'),
    el('a', {href:'/export', download:'xaocommons-public-backup.json', class:'button secondary'}, 'Download backup')),
    panel(el('h3', {}, 'Check a backup'),
      p(empty ? 'Choose a file to check its contents before restoring it here.' : 'You can check a backup here. Restore requires an empty instance.'),
      el('div',{class:'fields'},label('Backup JSON file',file),result,actions)));
}

function mount() {
  const sections = [['Tracker',tracker], ['Source desk',sourceDesk], ['Review queue',reviewQueue],
    ['Outbox and audit',outbox], ['Portability',portability]];
  const ids = ['tracker-heading', 'desk-heading', 'review-heading', 'outbox-heading', 'portability-heading'];
  workspace.replaceChildren(tabs('Editorial tools', sections.map(([name, render], i) => [name, () => {
    const content = render();
    const head = content.querySelector('h2');
    head.id = ids[i];
    head.tabIndex = -1;
    setControls(content);
    return content;
  }])));
}

async function refresh() {
  if (busy) return;
  busy = true;
  enableControls();
  try {
    state = await request('/state');
    busy = false;
    reopen();
    message('Editorial records loaded.');
  } catch (error) {
    message('Could not load editorial records. ' + error.message, true);
    if (!state) workspace.replaceChildren();
  } finally { busy = false; enableControls(); }
}

byId('intro').append(heading('Editorial workspace', 'Editorial console', 'Record proposal sources, review Briefs and manage local publications.'));
byId('refresh').addEventListener('click', refresh);
actor.addEventListener('change', enableControls);
for (const [key, standard] of [['theme', 'system'], ['reading', 'standard']]) {
  const select = byId(key);
  select.value = document.documentElement.dataset[key] || standard;
  select.addEventListener('change', () => {
    if (select.value === standard) delete document.documentElement.dataset[key];
    else document.documentElement.dataset[key] = select.value;
    try { localStorage.setItem('display.' + key, select.value); } catch {}
  });
}
await refresh();
