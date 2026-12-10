import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const patterns=[
  /\b(?:cfat_|cfut_|gh[pousr]_|github_pat_|sk-(?:live-|proj-)|xox[baprs]-)[A-Za-z0-9_-]{12,}/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /https?:\/\/[^/\s:@]+:[^/\s@]+@/i
];
const matches=text=>patterns.some(rule=>rule.test(text));
assert.ok(matches('gh'+'p_'+'X'.repeat(20)));
assert.ok(matches('-----BEGIN '+'PRIVATE KEY-----'));
const names=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const hits=[];
for(const name of names){
  if(/(^|\/)(?:owner-only|held|\.local)(?:\/|$)|(^|\/)\.env(?:\.|$)|\.(?:pem|pfx|key|zip|z01)$/i.test(name)){hits.push(name);continue;}
  const content=execFileSync('git',['show',':'+name],{maxBuffer:32*1024*1024});
  if(matches(content.toString('utf8')))hits.push(name);
}
if(hits.length){console.error('Review flagged paths:',hits.join(', '));process.exitCode=1;}
else console.log('Checked '+names.length+' tracked files. No configured credential or prohibited path patterns matched.');
