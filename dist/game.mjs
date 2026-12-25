import {cleanMiniGames} from './mini-games.mjs?v=2500';
import {cleanProcessing} from './processing-market.mjs?v=2500';
import {cleanOpportunities} from './farm-opportunities.mjs?v=2500';
import {cleanStrategy} from './strategy-weekly.mjs?v=2500';
import {cleanCommunityBadges} from './community-goal.mjs?v=2500';
import {cleanDiscovery} from './farm-discovery.mjs?v=2500';
import {cleanManagement,managementTankCapacity} from './farm-management.mjs?v=2500';
import {cleanDispatch} from './dispatch-game.mjs?v=2500';
import {cleanLife} from './farm-life.mjs?v=2500';
import {cleanInvestments} from './upgrade-investments.mjs?v=2421';
import {cleanExpert} from './expert.mjs?v=2500';
import {cleanIntros} from './object-intro.mjs?v=2500';
import {cleanSpecial} from './special-orders.mjs?v=2500';
import {cleanTutorial} from './tutorial-core.mjs?v=2500';
import {cleanCampaign} from './campaign.mjs?v=2500';
import {cleanProduction,advanceProduction,ensureSensorEconomy} from './production.mjs?v=2500';
import {cleanNetwork,advanceNetwork,ensureNetwork} from './network.mjs?v=2500';
import {economyPrice} from './economy.mjs?v=2500';
export const KEY = 'tian-farm-v1';
export const TEST_BONUS_ID = '20261223';
export function grantTestCoins(s, token) {
  if (token !== TEST_BONUS_ID || s.testCoinBonus === TEST_BONUS_ID) return false;
  s.money += 1_000_000;
  s.testCoinBonus = TEST_BONUS_ID;
  return true;
}
export function grantTestLevels(s, token) {
  if (token !== '50') return false;
  let changed = false;
  for (const id of Object.keys(s.levels)) {
    if (s.levels[id] < 50) { s.levels[id] = 50; changed = true; }
  }
  return changed;
}
export const upgrades = [
  {id:'cow', name:'Купить бурёнку', icon:'cow', text:'Больше молока за каждую дойку', base:30, growth:1.75},
  {id:'barn', name:'Коровник', icon:'store', text:'Увеличивает надой и комфорт стада', base:90, growth:1.65},
  {id:'milker', name:'Автоматическое доение', icon:'milk', text:'Автоматические циклы дойки', base:60, growth:1.85},
  {id:'cooler', name:'Танк-охладитель', icon:'snow', text:'Больше места для свежего молока', base:100, growth:2},
  {id:'feeder',name:'Кормушка',icon:'leaf',text:'Увеличивает надой и экономит сено',base:55,growth:1.75},
  {id:'drinker',name:'Поилка',icon:'milk',text:'Снижает расход воды',base:65,growth:1.75},
  {id:'territory',name:'Благоустройство',icon:'leaf',text:'Дорожки, озеленение, освещение и бонус к цене',base:180,growth:1.7},
  {id:'pen',name:'Расширение загона',icon:'leaf',text:'Больше места для коров',base:125,growth:1.72},
  {id:'staff',name:'Работники фермы',icon:'cow',text:'Персонал переносит молоко',base:780,growth:1.85},
  {id:'care',name:'Автоматический уход',icon:'store',text:'Автопополнение кормушек и поилок',base:1850,growth:2.1},
  {id:'lab', name:'Лаборатория качества', icon:'lab', text:'Ускоряет игровые проверки и повышает цену', base:220, growth:2.2},
];
export function fresh(now = Date.now()) {
  return {version:1, money:0, milk:0, earned:0, collected:0, taps:0, orders:0,
    levels:{cow:0,milker:0,cooler:0,lab:0}, last:now, seen:false};
}
export const price = (s,id) => s.economy===2?economyPrice(s,id):Math.floor(upgrades.find(u=>u.id===id).base * upgrades.find(u=>u.id===id).growth ** s.levels[id]);
export const perTap = s => 1 + s.levels.cow;
export const perSecond = s => s.levels.milker * (1 + s.levels.cow * .2);
export const capacity=managementTankCapacity;
export const milkPrice = s => 2 + s.levels.lab;
export const farmLevel = s => 1 + Math.floor(Object.values(s.levels).reduce((a,b)=>a+b,0)/3);
export function advance(s,seconds) {
  const made = Math.min(Math.max(0,seconds)*perSecond(s), Math.max(0,capacity(s)-s.milk));
  s.milk += made; s.collected += made; return made;
}
export function tap(s) {
  s.taps++; const n=Math.min(perTap(s),Math.max(0,capacity(s)-s.milk));
  s.milk+=n; s.collected+=n; return n;
}
export function sell(s) {
  const n=Math.floor(s.milk); if(n<1) return 0;
  const reward=n*milkPrice(s); s.milk-=n; s.money+=reward; s.earned+=reward; return reward;
}
export function buy(s,id) {
  if(!upgrades.some(u=>u.id===id)) return false;
  const cost=price(s,id); if(s.money<cost || !Number.isFinite(cost)) return false;
  s.money-=cost; s.levels[id]++; return true;
}
const buyers=['Пекарня «Колос»','Кафе «Доброе утро»','Сыроварня «Луговая»','Городская молочная'];
export function order(s) {
  const milk=25+Math.min(s.orders,15)*15;
  return {name:buyers[s.orders%buyers.length], milk, reward:Math.ceil(milk*milkPrice(s)*1.5)};
}
export function fulfill(s) {
  const o=order(s); if(s.milk<o.milk) return 0;
  s.milk-=o.milk; s.money+=o.reward; s.earned+=o.reward; s.orders++; return o.reward;
}
export function restore(raw,now=Date.now()) {
  try {
    const saved=JSON.parse(raw); if(saved.version!==1) return {state:fresh(now),offline:0};
    const s=fresh(now);
    for(const k of ['money','milk','earned','collected','taps','orders']) {
      if(!Number.isFinite(saved[k]) || saved[k]<0) throw Error('Invalid save'); s[k]=saved[k];
    }
    for(const id of Object.keys(s.levels)) {
      const n=saved.levels?.[id]; if(!Number.isInteger(n)||n<0||n>100) throw Error('Invalid level'); s.levels[id]=n;
    }
    if(saved.economy===2){s.economy=2;const barn=saved.levels?.barn;s.levels.barn=Number.isInteger(barn)?Math.min(100,Math.max(0,barn)):0;if(saved.rulesRevision===3){s.rulesRevision=3;for(const id of ['pen','staff','care','feeder','drinker','territory'])s.levels[id]=Number.isInteger(saved.levels?.[id])?Math.min(100,Math.max(0,saved.levels[id])):0;}}
    if(saved.testCoinBonus===TEST_BONUS_ID) s.testCoinBonus=TEST_BONUS_ID;
    s.seen=!!saved.seen;if(saved.upgradeInvestments)s.upgradeInvestments=cleanInvestments(saved.upgradeInvestments);if(saved.special)s.special=cleanSpecial(saved.special);if(saved.processing)s.processing=cleanProcessing(saved.processing);if(saved.opportunities)s.opportunities=cleanOpportunities(saved.opportunities);if(saved.strategy)s.strategy=cleanStrategy(saved.strategy);if(saved.miniGames)s.miniGames=cleanMiniGames(saved.miniGames);if(saved.intros)s.intros=cleanIntros(saved.intros);if(saved.expert)s.expert=cleanExpert(saved.expert);if(saved.life)s.life=cleanLife(saved.life);if(saved.dispatch)s.dispatch=cleanDispatch(saved.dispatch);if(saved.communityBadges)s.communityBadges=cleanCommunityBadges(saved.communityBadges);if(saved.management)s.management=cleanManagement(saved.management);if(saved.discovery)s.discovery=cleanDiscovery(saved.discovery);const tutorial=cleanTutorial(saved.tutorial);if(tutorial)s.tutorial=tutorial; s.milk=Math.min(s.milk,managementTankCapacity(s,saved.network?.active));
    const elapsed=Number.isFinite(saved.last)?Math.min(7200,Math.max(0,(now-saved.last)/1000)):0;
    if(saved.campaign) s.campaign=cleanCampaign(saved.campaign,s,now);
    if(saved.production?.version===1)s.production=cleanProduction(saved.production,{...s,network:{active:saved.network?.active}});
    if(saved.network?.version===1){s.network=cleanNetwork(saved.network,s);ensureNetwork(s);
      // Historical lifetime counters can be assigned to Kirov only if it was the sole farm.
      if(s.network.unlocked.length===1){if(!Number.isFinite(saved.production?.totalMilk))s.production.totalMilk=s.collected;if(!Number.isFinite(saved.production?.cycles))s.production.cycles=s.taps;}
    }
    if(s.rulesRevision===3&&s.production)ensureSensorEconomy(s);const offline=s.production?advanceProduction(s,elapsed):advance(s,elapsed);if(s.network)advanceNetwork(s,elapsed); s.last=now; return {state:s,offline};
  } catch {return {state:fresh(now),offline:0};}
}
