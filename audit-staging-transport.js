/* Disposable loopback Supabase transport for audit corrections. Not loaded by the app. */
(function(root){
'use strict';
function makeAuditStagingTransport({enabled, apiUrl, anonKey, getSession, fetchImpl, projectId, alarmId, actorId, now=()=>Date.now()}) {
  if(enabled!==true) throw Error('Disposable audit staging transport disabled.');
  const base=new URL(apiUrl);
  if(base.protocol!=='http:' || !['127.0.0.1','localhost','[::1]'].includes(base.hostname)
    || base.username || base.password || base.pathname!=='/' || base.search || base.hash)
    throw Error('Only a disposable loopback API origin is permitted.');
  const uuid=v=>typeof v==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
  if(![projectId,alarmId,actorId].every(uuid)) throw Error('Synthetic project, alarm and actor IDs required.');
  // Accept only a legacy anon JWT for the disposable CLI stack, never an admin key.
  let claims;
  try {
    const parts=anonKey.split('.');
    if(parts.length!==3) throw Error();
    claims=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));
  } catch { throw Error('A disposable anon JWT is required.'); }
  if(claims.role!=='anon') throw Error('Only an anon key may be used.');
  if(typeof getSession!=='function' || typeof fetchImpl!=='function') throw Error('Session and fetch adapters required.');
  async function capture(){
    const s=await getSession();
    if(s?.user?.id!==actorId || typeof s.access_token!=='string' || !s.access_token ||
      s.access_token===anonKey || !Number.isFinite(s.expires_at) || s.expires_at*1000<=now())
      throw Error('Sign in to the original synthetic account.');
    return {id:s.user.id,token:s.access_token};
  }
  async function request(path,session,body){
    const response=await fetchImpl(new URL(path,base).href,{
      method:body===undefined?'GET':'POST',
      headers:{apikey:anonKey,Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
      redirect:'error',credentials:'omit',cache:'no-store',
      ...(body===undefined?{}:{body:JSON.stringify(body)}),
      signal:AbortSignal.timeout(15000)
    });
    if(!response.ok) throw Error('Staging request rejected (HTTP '+response.status+').');
    return response.json();
  }
  async function getUserId(){return (await capture()).id;}
  async function rpc(name,params){
    if(name!=='mgs_append_alarm_correction' || params?.p_project_id!==projectId || params?.p_alarm_id!==alarmId)
      throw Error('Only the explicitly selected synthetic alarm is permitted.');
    // Copy the exact envelope before awaiting anything. No shared SDK auth state.
    const body=JSON.parse(JSON.stringify(params));
    const session=await capture();
    const user=await request('/auth/v1/user',session);
    if(user?.id!==actorId) throw Error('Authenticated account mismatch.');
    if((await capture()).token!==session.token) throw Error('Session changed before submission; retry.');
    const data=await request('/rest/v1/rpc/mgs_append_alarm_correction',session,body);
    if((await capture()).token!==session.token) throw Error('Session changed after submission; retry original event.');
    return {data};
  }
  return Object.freeze({getUserId,rpc});
}
const api=Object.freeze({makeAuditStagingTransport});
root.MGSAuditStagingTransport=api;
if(typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
