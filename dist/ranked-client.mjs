const ENDPOINT='https://kmkaeaiqujkllfgmbemp.supabase.co/functions/v1/farm-game';
const STORAGE='tian-farm-online-session-v1';
const REQUEST_TIMEOUT=9000;
function connectionError(message){const e=new Error(message);e.retryable=true;return e;}
async function request(body,token){
 // CORS-safelisted POST: no extra browser preflight. Token stays in the HTTPS body, never the URL.
 const headers={'Content-Type':'text/plain;charset=UTF-8'};
 const payload=token?{...body,sessionToken:token}:body;
 const controller=new AbortController();let timer;
 try{
  return await Promise.race([
   (async()=>{
    let r;try{r=await fetch(ENDPOINT,{method:'POST',headers,body:JSON.stringify(payload),credentials:'omit',cache:'no-store',signal:controller.signal});}
    catch{throw connectionError('Не удалось подключиться к серверу игры. Попробуй другую сеть или браузер.');}
    const data=await r.json().catch(()=>null);
    if(!data||typeof data!=='object')throw connectionError('Сервер игры вернул неизвестный ответ. Попробуй ещё раз.');
    if(!r.ok&&!data.state){const e=new Error(data.error||data.message||('Сервер отклонил запрос ('+r.status+').'));e.retryable=r.status>=500;throw e;}
    if(body.op==='resume'&&(!data.state||!data.profile))throw connectionError('Сервер не вернул сохранение. Попробуй подключиться снова.');
    return data;
   })(),
   new Promise((_,reject)=>{timer=setTimeout(()=>{reject(connectionError('Сервер не ответил вовремя. Попробуй подключиться снова.'));controller.abort();},REQUEST_TIMEOUT);})
  ]);
 }finally{clearTimeout(timer);}
}
export function createRankedClient({onState,onStatus}){
 let token='';try{token=localStorage.getItem(STORAGE)||'';}catch{}
 let revision=0,profile=null,ready=false,queue=Promise.resolve(),pending=0;
 function setToken(v){token=v;try{if(v)localStorage.setItem(STORAGE,v);else localStorage.removeItem(STORAGE);}catch{}}
 function accept(r){if(!r?.state||!r.profile)return false;profile=r.profile;revision=r.revision;ready=true;onState(r);onStatus?.();return true;}
 function enqueue(fn){pending++;onStatus?.();const run=queue.then(fn);queue=run.catch(()=>{}).finally(()=>{pending--;onStatus?.();});return run;}
 const resume=()=>enqueue(async()=>{if(!token)return null;try{let r;try{r=await request({op:'resume'},token);}catch(e){if(!e.retryable)throw e;r=await request({op:'resume'},token);}accept(r);return r;}catch(e){ready=false;throw e;}});
 return {get token(){return token;},get active(){return !!token;},get ready(){return ready;},get busy(){return pending>0;},get profile(){return profile;},
  async register(name){return enqueue(async()=>{const r=await request({op:'register',name});setToken(r.token);accept(r);return r;});},
  async login(code){return enqueue(async()=>{const r=await request({op:'resume'},code.trim());setToken(code.trim());accept(r);return r;});},
  resume,
  submit(commands){return enqueue(async()=>{if(!token||!ready)throw Error('Сначала дождись подключения к рейтингу.');const r=await request({op:'action',revision,commands},token);accept(r);return r;});},
  community:()=>request({op:'community'},token),
  claimCommunity:()=>enqueue(async()=>{if(!token||!ready)throw Error('Сначала войди в аккаунт.');const r=await request({op:'communityClaim',revision},token);accept(r);return r;}),
  leaders:()=>request({op:'leaderboard'}),
  weekly:()=>request({op:'weeklyLeaderboard'},token),
  leave(){setToken('');ready=false;profile=null;revision=0;onStatus?.();}
 };
}
