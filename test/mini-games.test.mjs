import test from 'node:test';
import assert from 'node:assert/strict';
import {miniGamesUnlocked,miniGameStatus,startMiniGame,cancelMiniGame,miniGamePlan,inspectMiniProof,finishMiniGame,cleanMiniGames,MINI_GAME_COOLDOWN,MINI_GAME_MS,MINI_GAME_ATTEMPTS} from '../dist/mini-games.mjs';
import {shopProducts} from '../dist/catalog.mjs';
const now=Date.UTC(2026,11,25,10);
function farm(orders=1){return{money:0,earned:0,levels:{cow:1,barn:0,milker:0,cooler:0,care:0},network:{active:'kirov',unlocked:['kirov'],orders:{kirov:orders},revenue:{kirov:10},xp:0},rankChallenge:{seed:834},campaign:{owned:[],stats:{gamesWon:0}},production:{totalMilk:5,feed:100,water:100},orders,tutorial:{feed:true,water:true,map:false}};}
const solved=plan=>plan.rounds.map(r=>plan.id==='load'?Math.round((r.min+r.max)/2):plan.id==='care'?[r.zone,r.direction,450,24,7]:[r.target,500,25]);
test('practice is optional and available immediately after the first order',()=>{assert.equal(miniGamesUnlocked(farm(0)),false);assert.equal(miniGamesUnlocked(farm(1)),true);assert.equal(miniGameStatus(farm(1),now).ready,true);assert.equal(startMiniGame(farm(0),'care',now),false);});
for(const id of ['load','care','pack'])test(id+' verifies the authoritative plan, elapsed time, exact bounded reward and one reward per day',()=>{
 const s=farm(),a=startMiniGame(s,id,now),plan=miniGamePlan(a),proof=solved(plan),r=inspectMiniProof(plan,proof);assert.ok(r.valid&&r.complete);
 assert.equal(finishMiniGame(s,id,proof,now+100),0);
 s.miniGames=cleanMiniGames(JSON.parse(JSON.stringify(s.miniGames)));assert.deepEqual(miniGamePlan(s.miniGames.active),plan);
 const reward=finishMiniGame(s,id,proof,now+6000);assert.ok(reward>=12&&reward<=80);assert.equal(s.money,reward);assert.equal(s.earned,reward);assert.equal(s.network.xp,5);assert.equal(s.orders,1);
 assert.equal(finishMiniGame(s,id,proof,now+7000),0);assert.equal(startMiniGame(s,id,now+MINI_GAME_COOLDOWN+10000),false);
});
test('wrong but possible gestures are misses; fake products, zones, overflow and impossible timestamps are rejected',()=>{
 const s=farm(),pack=miniGamePlan(startMiniGame(s,'pack',now));assert.ok(pack.rounds.every(r=>r.choices.length===3&&r.choices.every(id=>shopProducts.some(p=>p.id===id))));
 assert.equal(inspectMiniProof(pack,[['counterfeit',600,25]]).valid,false);assert.equal(inspectMiniProof(pack,Array(9).fill(['test',500,25])).valid,false);
 const wrong=pack.rounds[0].choices.find(x=>x!==pack.rounds[0].target);assert.equal(inspectMiniProof(pack,[[wrong,600,25]]).errors,1);
 const care=miniGamePlan(startMiniGame(farm(),'care',now)),zone=care.rounds[0].zone;assert.equal(inspectMiniProof(care,[[zone,care.rounds[0].direction,600,3,7]]).correct,0);
 assert.equal(inspectMiniProof(care,[[999,1,600,25,7]]).valid,false);
 assert.equal(inspectMiniProof(care,[[zone,1,1,25,7]]).valid,false);
});
test('cooldown, daily attempt cap, new day, cross-city and expiration all protect rewards',()=>{
 const s=farm();for(let i=0;i<MINI_GAME_ATTEMPTS;i++){assert.ok(startMiniGame(s,'pack',now+i*MINI_GAME_COOLDOWN));assert.ok(cancelMiniGame(s,now+i*MINI_GAME_COOLDOWN+1000));assert.equal(startMiniGame(s,'pack',now+i*MINI_GAME_COOLDOWN+2000),false);}
 assert.equal(startMiniGame(s,'pack',now+MINI_GAME_ATTEMPTS*MINI_GAME_COOLDOWN+100),false);assert.ok(startMiniGame(s,'pack',now+86400000));
 const t=farm(),a=startMiniGame(t,'load',now),proof=solved(miniGamePlan(a));t.network.active='kazan';assert.equal(finishMiniGame(t,'load',proof,now+5000),0);
 const u=farm(),b=startMiniGame(u,'load',now);assert.equal(finishMiniGame(u,'load',solved(miniGamePlan(b)),now+MINI_GAME_MS+1),0);
});
