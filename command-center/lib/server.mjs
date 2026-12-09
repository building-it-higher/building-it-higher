import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {empty,publicCatalog} from './catalog.mjs';
import {initialState} from './seed.mjs';
import {apply} from './editorial.mjs';
import {fileStore} from './file-store.mjs';
import {publicRequest,headers,mime} from './http.mjs';
import {pack,previewArchive,restore} from './portable.mjs';
import {examples,fixtureState} from '../public/passport.mjs';
const base=fileURLToPath(new URL('../',import.meta.url));
const maxBody=4*1024*1024;
function json(res,status,value,extra={}){res.writeHead(status,{...headers,'content-type':mime['.json'],...extra});res.end(JSON.stringify(value));}
async function body(req){
  if(req.headers['content-type']?.split(';')[0]!=='application/json') throw Error('JSON required');
  const chunks=[];let length=0;
  for await(const chunk of req){length+=chunk.length;if(length>maxBody)throw Error('Request too large');chunks.push(chunk);}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function serve({dir,memberPort=4173,operatorPort=4174,blank=false}){
  const store=fileStore(dir,blank?empty:initialState);
  const listeners=[];
  let catalogReads=0;
  const fixturePasses=examples.filter(example=>fixtureState(example)==='pass').length;
  function activity(){
    const lower=Math.floor(catalogReads/10)*10;
    return {catalogReads:lower+'–'+(lower+9),fixturePasses,fixtureOther:examples.length-fixturePasses};
  }
  async function bind(port,isOperator){
    const server=http.createServer(async(req,res)=>{
      try{
        const address='127.0.0.1:'+server.address().port,origin='http://'+address;
        if(req.headers.host!==address){res.writeHead(403,headers);return res.end();}
        const url=new URL(req.url,origin);
        if(url.origin!==origin){res.writeHead(400,headers);return res.end();}
        if(isOperator){
          if(req.method==='POST'){
            if(req.headers.origin!==origin || !['/action','/restore','/archive-preview'].includes(url.pathname)){res.writeHead(403,headers);return res.end();}
            const cmd=await body(req);
            if(url.pathname==='/archive-preview')return json(res,200,previewArchive(cmd));
            if(url.pathname==='/restore') store.write(s=>restore(s,cmd));
            else store.write(s=>{apply(s,cmd);});
            return json(res,200,{saved:true});
          }
          if(req.method!=='GET'){res.writeHead(405,headers);return res.end();}
          if(url.pathname==='/state')return json(res,200,{...store.read(),activity:activity()});
          if(url.pathname==='/export')return json(res,200,pack(store.read()),{'content-disposition':'attachment; filename="public-briefs.json"'});
          const map={'/':'operator/index.html','/index.html':'operator/index.html','/console.mjs':'operator/console.mjs','/app.css':'public/app.css','/view.mjs':'public/view.mjs','/theme.js':'public/theme.js','/manrope.ttf':'public/manrope.ttf'};
          if(!Object.hasOwn(map,url.pathname)){res.writeHead(404,headers);return res.end();}
          const f=map[url.pathname];res.writeHead(200,{...headers,'content-type':mime[path.extname(f)]});return res.end(fs.readFileSync(path.join(base,f)));
        }
        const response=await publicRequest(new Request(url,{method:req.method}),key=>{
          if(key==='catalog.json'){
            const payload=JSON.stringify(publicCatalog(store.read()));
            if(req.method==='GET')catalogReads++;
            return payload;
          }
          const f=path.join(base,'public',key);return fs.existsSync(f)?fs.readFileSync(f):null;
        });
        res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
      }catch(e){
        if(!res.headersSent) json(res,e.code==='EEXIST'?409:400,{error:e.code?'Local storage unavailable':String(e.message).slice(0,140)});
        else res.end();
      }
    });
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});listeners.push(server);
    return 'http://127.0.0.1:'+server.address().port;
  }
  const close=()=>Promise.all(listeners.map(s=>new Promise(r=>s.close(r))));
  try {const member=await bind(memberPort,false),operator=await bind(operatorPort,true);return {member,operator,close};}catch(e){await close();throw e;}
}
