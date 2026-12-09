import {play,stats,expire} from './api.mjs';
// Static files come from the ASSETS binding. Only the reveal route and the live counts reach the handler.
// The same Worker answers at its own address and behind the portfolio forwarder at /agent-bakeoff/.
const prefix='/agent-bakeoff';
// The asset server tidies URLs (numbers.html to numbers) with redirects that know nothing of the prefix. Put it back.
function keepPrefix(res,prefixed,origin){
 const to=res.headers.get('Location');
 if(!prefixed||res.status<300||res.status>=400||!to)return res;
 const next=new URL(to,origin);
 if(next.origin!==origin||next.pathname.startsWith(prefix+'/'))return res;
 const headers=new Headers(res.headers);headers.set('Location',prefix+next.pathname+next.search);
 return new Response(res.body,{status:res.status,headers});
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname===prefix)return Response.redirect(url.origin+prefix+'/'+url.search,301);
  const path=url.pathname.startsWith(prefix+'/')?url.pathname.slice(prefix.length):url.pathname;
  if(path==='/api/stats'&&request.method==='GET'&&env.DB)return stats(env.DB);
  if(path!=='/api/round'){url.pathname=path;return keepPrefix(await env.ASSETS.fetch(new Request(url,request)),path!==new URL(request.url).pathname,url.origin)}
  if(!env.REVIEWED_CATALOG||!env.DB||!env.BALLOT_SECRET)return Response.json({error:'Practice service unavailable.'},{status:503});
  return play(request,{db:env.DB,catalog:JSON.parse(env.REVIEWED_CATALOG),key:env.BALLOT_SECRET,client:request.headers.get('CF-Connecting-IP')});
 },
 async scheduled(_event,env){await expire(env.DB);}
};
