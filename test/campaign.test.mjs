import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore,KEY,sell,tap} from '../dist/game.mjs';
import {ensureCampaign,products,scenarios,buyProduct,answerScenario,routeQuote,deliverRoute,claimDaily,milestones,claimMilestone,dayKey} from '../dist/campaign.mjs';
test('old saves keep exact balance and levels when the campaign is added',()=>{
 const old={version:1,money:16013,milk:924,earned:100000,collected:30000,taps:1000,orders:17,levels:{cow:14,milker:12,cooler:9,lab:8},last:Date.now(),seen:true};
 const {state:s}=restore(JSON.stringify(old),old.last);
 assert.equal(KEY,'tian-farm-v1');assert.deepEqual(s,old);
 ensureCampaign(s);assert.equal(s.money,16013);assert.equal(s.campaign.rep,0);assert.deepEqual(s.levels,old.levels);
 const reloaded=restore(JSON.stringify(s),s.last).state;assert.deepEqual(reloaded.campaign,s.campaign);
});
test('products purchase once with fictional coins; level gating stays intact',()=>{
 const s=fresh();s.money=1000;
 assert.equal(buyProduct(s,'test'),false);assert.equal(s.money,1000);
 assert.equal(buyProduct(s,'fly'),true);assert.equal(s.money,960);
 assert.equal(buyProduct(s,'fly'),false);assert.equal(s.money,960);assert.equal(s.campaign.rep,1);
 s.levels.cow=9;assert.equal(buyProduct(s,'scan'),true);assert.equal(s.campaign.rep,4);
});
test('knowledge scenarios reward once per day; wrong answers never pay',()=>{
 const s=fresh(),q=scenarios[0];ensureCampaign(s);
 assert.equal(answerScenario(s,q.id,'test').status,'wrong');assert.equal(s.money,0);
 const result=answerScenario(s,q.id,q.answer);assert.equal(result.status,'correct');assert.equal(s.money,result.reward);assert.equal(s.campaign.rep,2);
 assert.equal(answerScenario(s,q.id,q.answer).status,'unavailable');assert.equal(s.money,result.reward);
 const r=restore(JSON.stringify(s),s.last).state;assert.ok(r.campaign.solved.includes(q.id));assert.equal(answerScenario(r,q.id,q.answer).status,'unavailable');
});
test('regional order requires product kit, reputation and milk; success spends milk',()=>{
 const s=fresh();s.money=500;ensureCampaign(s);s.milk=100;
 assert.equal(deliverRoute(s,'kirov'),null);assert.equal(s.milk,100);
 buyProduct(s,'fly');buyProduct(s,'marker');const quote=routeQuote(s,'kirov');assert.ok(quote.ready);const before=s.money;
 const r=deliverRoute(s,'kirov');assert.equal(r.pay,quote.pay);assert.equal(s.milk,100-quote.litres);assert.equal(s.money,before+r.pay);assert.equal(s.orders,1);
 assert.equal(s.campaign.delivered.kirov,1);s.milk=0;assert.equal(deliverRoute(s,'kirov'),null);
});
test('daily and story prizes have one-time claim and survive reload',()=>{
 const s=fresh();ensureCampaign(s);s.taps=15;s.collected=80;s.orders=1;s.levels.cow=3;
 answerScenario(s,scenarios[0].id,scenarios[0].answer);
 assert.equal(claimDaily(s,'all'),0);for(const id of ['tap','collect','delivery','quiz'])assert.ok(claimDaily(s,id)>0);
 assert.equal(claimDaily(s,'tap'),0);assert.equal(claimDaily(s,'all'),150);assert.equal(claimDaily(s,'all'),0);
 assert.ok(claimMilestone(s,'start')>0);assert.equal(claimMilestone(s,'start'),0);
 const r=restore(JSON.stringify(s),s.last).state;assert.equal(claimMilestone(r,'start'),0);assert.equal(claimDaily(r,'all'),0);
});
test('day rotation preserves permanent collection and reputation',()=>{
 const now=Date.now(),s=fresh(now);s.money=100;buyProduct(s,'fly');s.taps=30;
 const c=ensureCampaign(s,now+86400000);assert.equal(c.daily.day,dayKey(now+86400000));assert.equal(c.daily.taps,30);assert.ok(c.owned.includes('fly'));assert.equal(c.rep,1);
});
import {claimFlyEvent} from '../dist/campaign.mjs';
test('the fly challenge requires TIAN product ownership and pays once daily',()=>{
 const s=fresh();s.money=100;ensureCampaign(s);
 assert.equal(claimFlyEvent(s,8),0);assert.ok(buyProduct(s,'fly'));
 assert.equal(claimFlyEvent(s,7),0);const reward=claimFlyEvent(s,8);assert.ok(reward>0);
 assert.equal(claimFlyEvent(s,8),0);assert.equal(s.campaign.daily.eventWon,true);
 const r=restore(JSON.stringify(s),s.last).state;assert.ok(r.campaign.daily.eventWon);assert.equal(claimFlyEvent(r,8),0);
});
