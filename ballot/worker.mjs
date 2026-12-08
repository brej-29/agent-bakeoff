import {play,expire} from './api.mjs';
// Static files come from the ASSETS binding. Only the game's reveal route reaches the handler.
export default {
 async fetch(request,env){
  if(!new URL(request.url).pathname.endsWith('/api/round'))return env.ASSETS.fetch(request);
  if(!env.REVIEWED_CATALOG||!env.DB||!env.BALLOT_SECRET)return Response.json({error:'Practice service unavailable.'},{status:503});
  return play(request,{db:env.DB,catalog:JSON.parse(env.REVIEWED_CATALOG),key:env.BALLOT_SECRET,client:request.headers.get('CF-Connecting-IP')});
 },
 async scheduled(_event,env){await expire(env.DB);}
};
