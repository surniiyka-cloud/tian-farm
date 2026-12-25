import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanStrategy,strategyOptions,setFarmStrategy,strategyBonus,strategyTime,cityOpportunity,fulfillCityOpportunity,cityPartnerships,leagueWeek,weeklyLeague,enterWeeklyLeague,claimWeeklyMedal,weeklyProgress} from '../dist/strategy-weekly.mjs';
const now=Date.UTC(2026,11,24,12),DAY=86400000;
function sample(){return{rulesRevision:3,economy:2,money:300,earned:200,milk:500,collected:120,orders:7,levels:{cow:5,barn:2,territory:4,milker:2,cooler:1,lab:1},network:{active:'kirov',unlocked:['kirov','kazan'],orders:{kirov:5,kazan:5},xp:20,farms:{}},production:{feed:99,water:99,raw:500,cooled:500,totalMilk:500,totalCooled:500,released:10},tutorial:{finished:true},campaign:{rep:3},dispatch:{cities:{kirov:{routes:4},kazan:{routes:4}}}};}
test('old saves keep exact balance; early equipment and cooldown gates are enforced',()=>{
 const s=sample();assert.equal(strategyBonus(s,'yield'),0);assert.equal(strategyBonus(s,'premium'),0);assert.equal(strategyTime(s,'dispatch'),1);
 s.levels.cow=1;assert.equal(setFarmStrategy(s,'volume',now),false);s.levels.cow=2;
 s.levels.lab=0;assert.equal(setFarmStrategy(s,'premium',now),false);s.levels.cooler=0;assert.equal(setFarmStrategy(s,'express',now),false);s.levels.cooler=1;
 assert.equal(setFarmStrategy(s,'volume',now),true);assert.equal(strategyBonus(s,'yield'),.14);assert.equal(strategyBonus(s,'premium'),-.08);
 assert.equal(setFarmStrategy(s,'balanced',now),false);assert.equal(setFarmStrategy(s,'express',now+DAY),true);assert.equal(strategyTime(s,'dispatch'),.82);
 assert.equal(strategyBonus(s,'route'),.07);assert.equal(strategyBonus(s,'yield'),-.05);
 s.dispatch.cities.kirov.pending={ids:[1,2],arrival:now+2*DAY};assert.equal(setFarmStrategy(s,'balanced',now+2*DAY),false);
 s.network.active='kazan';assert.equal(strategyBonus(s,'yield'),0);assert.equal(strategyTime(s,'dispatch'),1);
 s.network.active='kirov';assert.equal(strategyOptions(s,now+2*DAY).options.find(x=>x.id==='express').selected,true);
});
test('all twenty fictional partners have distinct badge and consume the correct inventory only once',()=>{
 const s=sample();const ids=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];s.network.unlocked=ids;
 const badges=new Set(),clients=new Set();
 for(const id of ids){s.network.active=id;s.network.orders[id]=20;s.dispatch.cities[id]={routes:5};s.production.raw=500;s.production.cooled=500;s.milk=500;const o=cityOpportunity(s);assert.equal(o.ready,true,id);assert.equal(o.city,id);
  badges.add(o.badge);clients.add(o.client);const before=s.money,orders=s.orders,stock=s.production.raw+s.production.cooled+s.milk;
  assert.equal(fulfillCityOpportunity(s),o.reward,id);assert.equal(s.money,before+o.reward);assert.equal(s.orders,orders+1);assert.equal(s.production.raw+s.production.cooled+s.milk,stock-o.milk);
  if(o.grade==='certified'){assert.equal(s.production.raw,500);assert.equal(s.production.cooled,500)}
  if(o.grade==='chilled')assert.equal(s.production.raw,500);
  assert.equal(cityOpportunity(s).claimed,true);assert.equal(fulfillCityOpportunity(s),0);
 }
 assert.equal(badges.size,20);assert.equal(clients.size,20);assert.equal(cityPartnerships(s).length,20);s.network.active='ufa';assert.equal(strategyBonus(s,'yield'),.03);s.network.active='kazan';assert.equal(strategyBonus(s,'yield'),0);assert.equal(strategyBonus(s,'chilled'),.04);
});
test('certified opportunity cannot use raw milk, uncompleted objective or locked city',()=>{
 const s=sample();s.network.active='ekb';assert.equal(fulfillCityOpportunity(s),0);s.network.unlocked.push('ekb');s.milk=0;assert.equal(cityOpportunity(s).ready,false);assert.equal(fulfillCityOpportunity(s),0);s.milk=300;s.production.released=0;assert.equal(cityOpportunity(s).ready,false);s.production.released=2;assert.equal(cityOpportunity(s).ready,true);assert.ok(fulfillCityOpportunity(s)>0);
});
test('weekly league uses verified counter deltas and advances medals only once',()=>{
 const s=sample(),money=s.money;assert.equal(enterWeeklyLeague(s,'milk',now),true);assert.equal(enterWeeklyLeague(s,'delivery',now),false);
 const a=weeklyLeague(s,now).active;assert.equal(a.progress,0);assert.equal(claimWeeklyMedal(s,now),false);s.collected+=a.target;
 assert.equal(claimWeeklyMedal(s,now),true);assert.equal(claimWeeklyMedal(s,now),false);assert.equal(weeklyLeague(s,now).active.tier,1);
 s.collected+=2*a.target;assert.equal(claimWeeklyMedal(s,now),true);assert.equal(weeklyLeague(s,now).active.tier,3);assert.equal(claimWeeklyMedal(s,now),false);assert.equal(s.money,money);
 const before=JSON.stringify(s),p=weeklyProgress(s,now);assert.equal(p.eligible,true);assert.equal(p.category,'milk');assert.equal(p.score,3*a.target);assert.equal(p.normalized,300);assert.equal(JSON.stringify(s),before);
 assert.equal(weeklyProgress(s,now+7*DAY).eligible,false);assert.equal(claimWeeklyMedal(s,now+7*DAY),false);
 assert.equal(enterWeeklyLeague(s,'delivery',now+7*DAY),true);assert.equal(weeklyLeague(s,now+7*DAY).active.progress,0);assert.equal(weeklyLeague(s,now+7*DAY).archive.length,1);
});
test('quality score sums successful verified batches across unlocked farms, not contaminated litres',()=>{
 const s=sample();s.production.released=3;s.production.isolated=500;s.network.farms.kazan={levels:{lab:1},production:{released:2}};s.network.farms.moscow={levels:{lab:1},production:{released:999}};
 assert.equal(enterWeeklyLeague(s,'quality',now),true);assert.equal(weeklyProgress(s,now).score,0);
 s.production.isolated+=100;assert.equal(weeklyProgress(s,now).score,0);s.production.released++;s.network.farms.kazan.production.released++;assert.equal(weeklyProgress(s,now).score,2);
});
test('calendar is Moscow Monday and cleaner preserves safe state while rejecting malformed records',()=>{
 assert.equal(leagueWeek(Date.UTC(2026,11,27,20,59))+7,leagueWeek(Date.UTC(2026,11,27,21)));
 const s=sample();assert.equal(setFarmStrategy(s,'volume',now),true);assert.equal(enterWeeklyLeague(s,'milk',now),true);
 assert.deepEqual(cleanStrategy(JSON.parse(JSON.stringify(s.strategy))),s.strategy);
 const clean=cleanStrategy({cities:{kirov:{mode:'junk',changedDay:-23,partner:true},unknown:{mode:'volume'}},weekly:{week:2,id:'milk',base:0,target:1},medals:{3:{id:'milk',tier:3}}});
 assert.equal(clean.cities.kirov.mode,'balanced');assert.equal(clean.cities.kirov.changedDay,null);assert.equal(clean.cities.unknown,undefined);assert.equal(clean.weekly,null);assert.equal(Object.keys(clean.medals).length,0);
});
