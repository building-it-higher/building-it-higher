import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {publicRequest} from '../lib/http.mjs';
import worker from '../worker.mjs';

const publicDir=new URL('../public/',import.meta.url);
const files=readdirSync(publicDir).filter(n=>n.endsWith('.js')||n.endsWith('.mjs')||n.endsWith('.html'));
const text=files.map(n=>readFileSync(new URL(n,publicDir),'utf8')).join('\n');
const refusal=[
 [/\b(?:signTransaction|signMessage|submitAndWait)\s*\(/i,'wallet signature','api.signMessage(example)'],
 [/\b(?:sendPayment|sendTransaction|transferFunds)\s*\(/i,'value movement','api.transferFunds(example)'],
 [/(?:@walletconnect\/|xumm-sdk|@xaman\/)/i,'wallet SDK','import "@walletconnect/example"'],
 [/\b(?:walletAddress|nftId|memberId|voteChoice|sendBeacon|indexedDB)\b/i,'member identifier or tracking','data.memberId = example'],
 [/<button[^>]*>\s*(?:vote|upvote|cast (?:your )?vote|submit ballot)\s*<|el\(['"]button['"],[^\n]*?,\s*['"](?:vote|upvote|cast (?:your )?vote|submit ballot)['"]\)/i,'in-product vote','<button>Cast your vote</button>'],
 [/\b(?:cfat_|ghp_|github_pat_|AKIA)[A-Za-z0-9_-]{12,}/,'credential', 'gh'+'p_'+'x'.repeat(25)],
 [/fetch\([^)]*wallet|fetch\([^)]*address/i,'wallet transport','fetch(walletAddress)']
];
for (const [pattern,name,sample] of refusal) test(name+' refusal',()=>{assert.equal(pattern.test(text),false);assert.equal(pattern.test(text+'\n'+sample),true);});
test('public handler and worker adapter restrict routes and preserve output',async()=>{
  const members=new Map([['index.html','MEMBER'],['catalog.json','{}'],['backup.json','internal test data'],['console.mjs','operator code']]);
  const binding={ASSETS:{fetch:async req=>{const value=members.get(new URL(req.url).pathname.slice(1));return new Response(value??null,{status:value?200:404});}}};
  for(const [url,method,code] of [['/','GET',200],['/catalog.json','HEAD',200],['/operator/index.html','GET',404],['/backup.json','GET',404],['/console.mjs','GET',404],['/state','GET',404],['/','POST',405]]){
    const req=new Request('https://preview.invalid'+url,{method});
    const a=await publicRequest(req,k=>members.get(k)), b=await worker.fetch(req,binding);
    assert.equal(a.status,code);assert.equal(b.status,code);assert.deepEqual([...a.headers],[...b.headers]);assert.equal(await a.text(),await b.text());
  }
});
