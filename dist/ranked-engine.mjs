import {startMiniGame,cancelMiniGame,finishMiniGame} from './mini-games.mjs?v=2500';
import {startProcessing,collectProcessing,sellLocalMarket} from './processing-market.mjs?v=2500';
import {situationOffer,auctionOffer,chooseSituation,dismissSituation,fulfillAuction} from './farm-opportunities.mjs?v=2500';
import {setFarmStrategy,fulfillCityOpportunity,enterWeeklyLeague,claimWeeklyMedal} from './strategy-weekly.mjs?v=2500';
import {claimDiscovery,claimSeasonFair} from './farm-discovery.mjs?v=2500';
import {setShift,configureEquipment,setLoadout} from './farm-management.mjs?v=2500';
import {startDispatch,claimDispatch,acceptCooperative} from './dispatch-game.mjs?v=2500';
import {startLifeEvent,finishLifeEvent,abandonLifeEvent,claimCityMastery} from './farm-life.mjs?v=2500';
import {fresh,restore} from './game.mjs?v=2500';
import {ensureEconomy,buyEconomic,sellMarket,fulfillMarket} from './economy.mjs?v=2500';
import {ensureRules,cityIndex} from './farm-rules.mjs?v=2421';
import {ensureProduction,ensureSensorEconomy,refillCare,milkBatch,startCooling,startSensorCheck,setSensorAuto} from './production.mjs?v=2500';
import {ensureNetwork,totalUpgrades,cities,travel,recordCityRevenue,recordCityOrders,claimNetworkIncome,finishNetwork} from './network.mjs?v=2500';
import {ensurePlay,claimMarket} from './farm-play.mjs?v=2421';
import {ensureCampaign,buyProduct,answerScenario,claimDaily,claimFlyEvent,claimAdvancedCase,claimGameChallenge,dayKey} from './campaign.mjs?v=2500';
import {shopProducts} from './catalog.mjs?v=2421';
import {fulfillBoard,discardBoard,startBoardPickup,settleBoardPickups} from './order-board.mjs?v=2500';
import {claimAchievement,featureUnlocked} from './achievements.mjs?v=241';
import {claimCityAchievement} from './city-achievements.mjs?v=2421';
import {fulfillFestival,fulfillContract,contractOrder} from './special-orders.mjs?v=2500';
import {expertVisit,createExpertRound,selectExpertProduct,playExpertRound,completeExpert} from './expert.mjs?v=2500';
import {tutorialStep,tutorialAllowsUpgrade,ensureTutorial} from './tutorial-core.mjs?v=2500';
import {queueIntro,cleanIntros} from './object-intro.mjs?v=2500';
import {rankChallengeStart,rankChallengeValid} from './ranked-challenges.mjs?v=2421';
import {validCaseAnswer} from './advanced-cases.mjs?v=2421';
const upgradeIds=new Set(['cow','barn','milker','cooler','lab','staff','care','pen','feeder','drinker','territory']);
function init(s){ensureEconomy(s);ensureNetwork(s);ensureRules(s);ensureSensorEconomy(s);ensureProduction(s).playMode=true;ensurePlay(s);ensureCampaign(s);s.ranked=true;return s;}
function seed(){const v=new Uint32Array(1);globalThis.crypto?.getRandomValues(v);return v[0]||Math.floor(Math.random()*4294967296);}
function challenge(s,raw,now){s.rankChallenge=raw?.day===dayKey(now)?raw:{day:dayKey(now),seed:seed(),starts:{}};}
export function freshRanked(now=Date.now()){let s=fresh(now);ensureEconomy(s,true);init(s);challenge(s,null,now);return s;}
export function advanceRanked(raw,now=Date.now()){
 const {state:s}=restore(JSON.stringify(raw),now);init(s);challenge(s,raw.rankChallenge,now);s.rankRefill=raw.rankRefill||{};
 settleBoardPickups(s,now);const pending=claimMarket(s,now);if(pending)recordCityRevenue(s,pending);
 tutorialStep(s);contractOrder(s,now,{activate:true});expertVisit(s,now);situationOffer(s,now);auctionOffer(s,now,{activate:true});return s;
}
export function rankProgress(s){return {score:totalUpgrades(s.levels)+Object.values(s.network.farms||{}).reduce((a,f)=>a+totalUpgrades(f.levels),0),cities:s.network.unlocked.length,xp:s.network.xp||0,orders:s.orders||0};}
const text=(v)=>typeof v==='string'&&v.length<=120?v:null;
function execute(s,cmd,now){
 const [a,b,c]=cmd.args||[],learning=tutorialStep(s),lv=s.levels;
 switch(cmd.kind){
 case 'startMiniGame':return startMiniGame(s,a,now);
 case 'cancelMiniGame':return cancelMiniGame(s,now);
 case 'finishMiniGame':return finishMiniGame(s,a,b,now);
 case 'startProcessing':return !learning&&typeof a==='string'&&startProcessing(s,a,now);
 case 'collectProcessing':return !learning&&collectProcessing(s,now);
 case 'sellLocalMarket':return !learning&&typeof a==='string'&&sellLocalMarket(s,a,now);
 case 'chooseSituation':return !learning&&text(a)&&text(b)&&chooseSituation(s,a,b,now);
 case 'dismissSituation':return !learning&&text(a)&&dismissSituation(s,a,now);
 case 'fulfillAuction':return !learning&&text(a)&&text(b)?fulfillAuction(s,a,b,now):0;
 case 'setFarmStrategy':return !learning&&text(a)&&setFarmStrategy(s,a,now);
 case 'fulfillCityOpportunity':return !learning?fulfillCityOpportunity(s):0;
 case 'enterWeeklyLeague':return !learning&&text(a)&&enterWeeklyLeague(s,a,now);
 case 'claimWeeklyMedal':return !learning&&claimWeeklyMedal(s,now);

 case 'buyEconomic':{if(!upgradeIds.has(a)||!tutorialAllowsUpgrade(s,false,a))return false;const old=lv[a]||0,ok=buyEconomic(s,a);if(ok&&lv[a]>old)queueIntro(s,a,old);return ok;}
 case 'milkBatch':return milkBatch(s);
 case 'sellMarket':{const n=sellMarket(s);if(n)recordCityRevenue(s,n);return n;}
 case 'refillCare':{if(!['feed','water'].includes(a))return 0;s.rankRefill??={};if(now-(s.rankRefill[a]||0)<180)return 0;s.rankRefill[a]=now;return refillCare(s,a,10);}
 case 'startCooling':return startCooling(s);
 case 'startSensorCheck':return startSensorCheck(s);
 case 'setSensorAuto':return typeof a==='boolean'&&setSensorAuto(s,a);
 case 'startBoardPickup':return Number.isInteger(a)&&a>=0&&a<6?startBoardPickup(s,a,now):false;
 case 'fulfillBoard':return Number.isInteger(a)&&a>=0&&a<6?fulfillBoard(s,a,now):0;
 case 'discardBoard':return Number.isInteger(a)&&a>=0&&a<6&&discardBoard(s,a,now);
 case 'fulfillMarket':return false; // retired interface cannot bypass the daily board
 case 'buyProduct':return !learning&&shopProducts.some(p=>p.id===a)&&buyProduct(s,a);
 case 'travel':return !learning&&typeof a==='string'&&cities.some(city=>city.id===a)&&travel(s,a);
 case 'claimNetworkIncome':return !learning?claimNetworkIncome(s):0;
 case 'finishNetwork':return !learning&&finishNetwork(s);
 case 'claimAchievement':return !learning&&text(a)?claimAchievement(s,a):0;
 case 'claimCityAchievement':return !learning&&text(a)?claimCityAchievement(s,a):0;
 case 'claimDaily':return !learning&&text(a)?claimDaily(s,a):0;
 case 'answerScenario':return !learning&&featureUnlocked(s,'academy')&&text(a)&&text(b)?answerScenario(s,a,b):false;
 case 'fulfillFestival':return !learning?fulfillFestival(s,now):null;
 case 'fulfillContract':return !learning?fulfillContract(s,now):0;
 case 'setShift':return !learning&&setShift(s,a,now);
 case 'configureEquipment':return !learning&&configureEquipment(s,a,b,now);
 case 'setLoadout':return !learning&&setLoadout(s,a);
 case 'claimDiscovery':return !learning&&claimDiscovery(s,a,now);
 case 'claimSeasonFair':return !learning&&claimSeasonFair(s,now);
 case 'startDispatch':return !learning&&startDispatch(s,a,now);
 case 'claimDispatch':return !learning&&claimDispatch(s,now);
 case 'acceptCooperative':return !learning&&acceptCooperative(s,a,now);
 case 'startLifeEvent':return !learning&&text(a)&&text(b)&&startLifeEvent(s,a,b,now);
 case 'finishLifeEvent':return !learning&&(a===null||Number.isInteger(a))?finishLifeEvent(s,a,now):0;
 case 'abandonLifeEvent':return !learning&&abandonLifeEvent(s,now);
 case 'claimCityMastery':return !learning&&claimCityMastery(s);
 case 'completeExpert': {
  if(learning||!text(a)||!Array.isArray(b)||b.length!==3)return null;const v=expertVisit(s,now);if(!v?.jobs.some(j=>j.id===a&&!j.done))return null;
  const round=createExpertRound(a,v.day+v.done*191);if(!round||!selectExpertProduct(round,a))return null;
  for(const choice of b)if(!playExpertRound(round,choice))return null;return completeExpert(s,round,now);
 }
 case 'claimAdvancedCase':return !learning&&featureUnlocked(s,'academy')&&validCaseAnswer(a,b)?claimAdvancedCase(s,a,b):0;
 case 'challengeStart':return !learning&&featureUnlocked(s,'event')&&rankChallengeStart(s,a,now);
 case 'claimFlyEvent':if(!learning&&featureUnlocked(s,'event')&&rankChallengeValid(s,'fly',a,now)){delete s.rankChallenge.starts.fly;return claimFlyEvent(s,a);}return 0;
 case 'claimGameChallenge':if(!learning&&featureUnlocked(s,'event')&&['memory','sort'].includes(a)&&rankChallengeValid(s,a,c,now)){delete s.rankChallenge.starts[a];return claimGameChallenge(s,a,0,c);}return 0;
 case 'tutorialMap':if(learning==='map'){ensureTutorial(s).map=true;return true;}return false;
 case 'tutorialFinish':if(learning==='done'){ensureTutorial(s).finished=true;return true;}return false;
 case 'introAck':{const t=s.intros??=cleanIntros();if(t.pending.includes(a)){t.seen.push(a);t.pending=t.pending.filter(k=>k!==a);return true;}return false;}
 default:return false;
 }
}
export function applyRankedCommands(raw,commands,now=Date.now()){
 const s=advanceRanked(raw,now),results=[];
 if(!Array.isArray(commands)||commands.length>80)throw Error('Invalid commands');
 for(const cmd of commands){if(!cmd||typeof cmd.kind!=='string'||!Array.isArray(cmd.args)||cmd.args.length>3)throw Error('Invalid command');const orders=s.orders,earned=s.earned;
  const result=execute(s,cmd,now);if(s.orders>orders){recordCityOrders(s,s.orders-orders);recordCityRevenue(s,Math.max(0,s.earned-earned));}results.push(Boolean(result));tutorialStep(s);}
 s.last=now;return{state:s,results,...rankProgress(s)};
}
