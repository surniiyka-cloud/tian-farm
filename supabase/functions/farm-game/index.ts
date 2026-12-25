import {weeklyProgress} from "./strategy-weekly.mjs";
import {festival} from "./special-orders.mjs";
import {communityGoalStatus,awardCommunityBadge} from "./community-goal.mjs";
import { freshRanked, applyRankedCommands, rankProgress } from "./ranked-engine.mjs";
const url=Deno.env.get("SUPABASE_URL")!;
const role=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const origins=new Set(["https://surniiyka-cloud.github.io","https://tian-farm-prototype.kisazavr.chatgpt.site","http://127.0.0.1:4173","http://localhost:4173"]);
const headersFor=(req:Request)=>({"Access-Control-Allow-Origin":origins.has(req.headers.get("origin")||"")?req.headers.get("origin")!:"https://surniiyka-cloud.github.io","Vary":"Origin","Access-Control-Allow-Headers":"content-type, apikey, x-farm-token","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"});
class HttpError extends Error{status:number;constructor(status:number,message:string){super(message);this.status=status;}}
async function rest(path:string,options:RequestInit={}){
 const response=await fetch(url+"/rest/v1/"+path,{...options,headers:{"apikey":role,"Authorization":"Bearer "+role,"Content-Type":"application/json",...(options.headers||{})}});
 const json=await response.json().catch(()=>null);
 if(!response.ok){if(response.status===409)throw new HttpError(409,"Это имя уже занято.");console.error("farm database",response.status,json?.code||"unknown");throw new HttpError(503,"Сервер временно недоступен.");}
 return json;
}
async function sharedTotal(now:number){const event=festival(now);if(!event)return null;try{const n=await rest('rpc/farm_community_goal',{method:'POST',body:JSON.stringify({p_event_key:event.key})});return Number.isSafeInteger(n)&&n>=0?n:null;}catch{return null;}}
const encode=encodeURIComponent;
const hash=async (v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)))).map(x=>x.toString(16).padStart(2,"0")).join("");
function secret(){return Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,"0")).join("");}
const profile=(p:any)=>({id:p.id,name:p.display_name});
const responseState=(p:any,results?:boolean[])=>({profile:profile(p),state:p.state,revision:p.revision,results,serverTime:Date.now()});
async function authenticate(req:Request,body:any){
 // Same secret, validated against its server-side hash. Body transport avoids a CORS preflight.
 const headerToken=req.headers.get("x-farm-token");
 const token=headerToken||(typeof body?.sessionToken==="string"?body.sessionToken:"");
 if(!/^[a-f0-9]{64}$/.test(token))throw new HttpError(401,"Войди по коду сохранённого аккаунта.");
 const key=await hash(token);
 const rows=await rest("farm_players?token_hash=eq."+key+"&select=id,display_name,state,revision,score,cities,xp,last_action_at&limit=1");
 const player=rows?.[0];if(!player)throw new HttpError(401,"Аккаунт не найден.");
 return player;
}
Deno.serve(async(req)=>{
 const headers=headersFor(req);
 const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Недопустимый запрос"},405);
 if(req.headers.get("origin")&&!origins.has(req.headers.get("origin")!))return reply({error:"Недопустимый источник"},403);
 try{
  const raw=await req.text();if(raw.length>64000)throw new HttpError(413,"Запрос слишком длинный.");
  const body=JSON.parse(raw);
  if(!body||typeof body!=="object"||Array.isArray(body))throw new HttpError(400,"Некорректный запрос");
  if(body.op==="leaderboard"){
   const rows=await rest("farm_players?select=display_name,score,cities,xp,total_orders&order=score.desc,cities.desc,xp.desc,created_at.asc&limit=50");
   return reply({leaders:rows.map((p:any,i:number)=>({rank:i+1,name:p.display_name,score:p.score,cities:p.cities,xp:p.xp,orders:p.total_orders}))});
  }
  if(body.op==="register"){
   const name=typeof body.name==="string"?body.name.normalize("NFKC").trim().replace(/\s+/g," "):"";
   if(!/^[\p{L}\p{N} _.-]{2,24}$/u.test(name))throw new HttpError(400,"Имя: от 2 до 24 букв, цифр или пробелов.");
   const nameKey=name.toLocaleLowerCase("ru-RU");
   // Rate-limit registration by a hashed hour bucket. Never expose or store raw IP addresses.
   const ip=(req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
   const bucket=await hash(ip+"|"+Math.floor(Date.now()/3600000));
   const allowed=await rest("rpc/consume_farm_registration",{method:"POST",body:JSON.stringify({p_bucket:bucket,p_expires:new Date(Date.now()+3600000).toISOString()})});
   if(!allowed)throw new HttpError(429,"Слишком много регистраций. Попробуй позже.");
   const token=secret(),state=freshRanked(Date.now());
   const rows=await rest("farm_players",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({display_name:name,name_key:nameKey,token_hash:await hash(token),state})});
   return reply({...responseState(rows[0]),token},201);
  }
  if(!["resume","action","community","communityClaim","weeklyLeaderboard"].includes(body.op))throw new HttpError(400,"Неизвестная операция.");
  const player=await authenticate(req,body),now=Date.now();
  if(body.op==='community')return reply({community:communityGoalStatus(player.state,await sharedTotal(now),now)});
  if(body.op==='weeklyLeaderboard'){
   const own=weeklyProgress(player.state,now);
   if(!own.eligible||!own.category)return reply({week:own.week,category:null,leaders:[],ownRank:null,total:0,partial:false});
   // Only registered opt-in players in this week's category, from server saves.
   // Do not return or expose private state, session hashes, or user IDs.
   const query="farm_players?select=id,display_name,state&state-%3Estrategy-%3Eweekly-%3E%3Eweek=eq."+encode(String(own.week))+"&state-%3Estrategy-%3Eweekly-%3E%3Eid=eq."+encode(own.category)+"&order=id.asc";
   const entries:{id:string,name:string,score:number}[]=[];
   const pageSize=200,maxPages=10;let partial=false;
   for(let page=0;page<maxPages;page++){
    const list=await rest(query+"&limit="+pageSize+"&offset="+(page*pageSize));
    if(!Array.isArray(list))break;
    for(const row of list){const p=weeklyProgress(row.state,now);if(p.eligible&&p.week===own.week&&p.category===own.category&&Number.isFinite(p.score))entries.push({id:row.id,name:row.display_name,score:Math.max(0,Math.floor(p.score))});}
    if(list.length<pageSize)break;if(page===maxPages-1)partial=true;
   }
   if(!entries.some(x=>x.id===player.id))entries.push({id:player.id,name:player.display_name,score:Math.max(0,Math.floor(own.score))});
   entries.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
   return reply({week:own.week,category:own.category,leaders:entries.slice(0,30).map((x,i)=>({rank:i+1,name:x.name,score:x.score})),ownRank:entries.findIndex(x=>x.id===player.id)+1,total:entries.length,partial});
  }

  // Optimistic concurrency: the same revision cannot spend or earn twice.
  if((body.op==="action"||body.op==="communityClaim")&&Number(body.revision)!==Number(player.revision))return reply({...responseState(player),conflict:true},409);
  const commands=body.op==="action"?body.commands:[];
  if(!Array.isArray(commands)||commands.length>80)throw new HttpError(400,"Недопустимый список действий.");
  if((commands.length||body.op==="communityClaim")&&player.last_action_at&&now-Date.parse(player.last_action_at)<125)return reply({...responseState(player),rateLimited:true},429);
  const result=applyRankedCommands(player.state,commands,now);let community=null;if(body.op==='communityClaim'){const total=await sharedTotal(now);const awarded=awardCommunityBadge(result.state,total,now);result.results.push(awarded);community=communityGoalStatus(result.state,total,now);}const progress=rankProgress(result.state);
  const patch={state:result.state,revision:Number(player.revision)+1,score:progress.score,cities:progress.cities,xp:progress.xp,total_orders:progress.orders,updated_at:new Date(now).toISOString(),...((commands.length||body.op==='communityClaim')?{last_action_at:new Date(now).toISOString()}:{})};
  const rows=await rest("farm_players?id=eq."+encode(player.id)+"&revision=eq."+encode(String(player.revision)),{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(patch)});
  if(!rows.length){const latest=await authenticate(req,body);return reply({...responseState(latest),conflict:true},409);}
  return reply({...responseState(rows[0],result.results),...(community?{community}:{})});
 }catch(e){if(e instanceof HttpError)return reply({error:e.message},e.status);console.error("farm handler",e instanceof Error?e.message:"unknown");return reply({error:e instanceof SyntaxError?"Некорректный запрос":"Не удалось выполнить действие."},e instanceof SyntaxError?400:503);}
});
