// Uses web-standard Request and Response for both a Worker and the Node adapter.
export const headers={
  'content-security-policy':"default-src 'none'; script-src 'self' 'sha256-3qCq4kdmrNLruOqwCOyknEPvwax/rd3xUPK/3M0dNwA='; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY','permissions-policy':'camera=(), microphone=(), geolocation=()','cache-control':'no-store'
};
export const mime={'.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
export const memberAssets=Object.freeze(['index.html','app.css','theme.js','app.mjs','view.mjs','passport.mjs','handoff.mjs','manrope.ttf','font-license.txt','catalog.json']);
export async function publicRequest(request,readAsset) {
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{...headers,allow:'GET, HEAD'}});
  const key=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(!memberAssets.includes(key))return new Response(null,{status:404,headers});
  const asset=await readAsset(key);
  if(asset==null) return new Response(null,{status:404,headers});
  return new Response(request.method==='HEAD'?null:asset,{headers:{...headers,'content-type':mime[key.slice(key.lastIndexOf('.'))]}});
}
