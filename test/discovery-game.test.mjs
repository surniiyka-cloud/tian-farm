import test from 'node:test';
import assert from 'node:assert/strict';
import {discoveryCalendar,discoveryOffers,claimDiscovery,discoveryAlbum,seasonalFair,claimSeasonFair,cleanDiscovery} from '../dist/farm-discovery.mjs';
const now=Date.UTC(2026,11,24,12),tomorrow=now+86400000;
function sample(){return{rulesRevision:3,economy:2,money:300,earned:200,levels:{cow:5,barn:2,territory:4,milker:2,cooler:1},network:{active:'kirov',unlocked:['kirov','kazan'],xp:20},production:{feed:90,water:92},tutorial:{finished:true},campaign:{rep:3}};}
test('deterministic sightings rotate at Moscow midnight; ids bound to active city/day',()=>{
 const s=sample(),a=discoveryOffers(s,now),b=discoveryOffers(s,now);
 assert.deepEqual(a,b);assert.equal(a.filter(x=>x.kind==='wildlife').length,2);
 assert.notDeepEqual(a.filter(x=>x.kind==='wildlife').map(x=>x.subject),discoveryOffers(s,tomorrow).filter(x=>x.kind==='wildlife').map(x=>x.subject));
 assert.equal(discoveryCalendar(Date.UTC(2026,11,31,20,59)).day+1,discoveryCalendar(Date.UTC(2026,11,31,21)).day);
 assert.equal(discoveryCalendar(Date.UTC(2027,0,1,1)).fair.key,'2026-new-year');
 const o=a.find(x=>x.subject==='cow');
 assert.equal(claimDiscovery(s,o.id,tomorrow),false);
 s.network.active='kazan';assert.equal(claimDiscovery(s,o.id,now),false);
 s.network.active='moscow';assert.equal(discoveryOffers(s,now).length,0);
 s.network.active='kirov';assert.equal(claimDiscovery(s,'kirov:0:teleport',now),false);
});
test('photo album stores unique seasonal city subjects with no monetary/ranking reward',()=>{
 const s=sample(),before=[s.money,s.earned,s.network.xp,s.campaign.rep],o=discoveryOffers(s,now).find(x=>x.subject==='cow');
 assert.equal(claimDiscovery(s,o.id,now),true);assert.equal(claimDiscovery(s,o.id,now),false);
 const next=discoveryOffers(s,tomorrow).find(x=>x.subject==='cow');
 assert.equal(next.collected,true);assert.equal(claimDiscovery(s,next.id,tomorrow),false);
 s.network.active='kazan';assert.equal(claimDiscovery(s,discoveryOffers(s,now).find(x=>x.subject==='cow').id,now),true);
 assert.equal(discoveryAlbum(s).total,2);assert.equal(discoveryAlbum(s).visited,2);
 assert.deepEqual([s.money,s.earned,s.network.xp,s.campaign.rep],before);
 const copy=sample();copy.discovery=cleanDiscovery(JSON.parse(JSON.stringify(s.discovery)));assert.equal(discoveryAlbum(copy).total,2);
});
test('rare and visitor opportunities require corresponding existing state',()=>{
 const s=sample();assert.equal(discoveryOffers(s,now).some(x=>x.subject==='rare-cow'),false);
 s.levels.cow=7;assert.equal(discoveryOffers(s,now).some(x=>x.subject==='rare-cow'),true);
 s.levels.cow=5;s.life={cities:{kirov:{mastered:true}}};assert.equal(discoveryOffers(s,now).some(x=>x.subject==='rare-cow'),true);
 assert.equal(discoveryOffers(s,now).some(x=>x.subject==='santa'),true);
 s.special={events:{'2026-new-year':{day:discoveryCalendar(now).day}}};assert.equal(discoveryOffers(s,now).some(x=>x.subject==='santa'),false);
 assert.equal(discoveryOffers(s,Date.UTC(2026,2,5)).some(x=>x.subject==='santa'),false);
});
test('exhibition requires actual care, buildings and photos; rank one-time and free',()=>{
 const s=sample(),before=[s.money,s.earned,s.network.xp,s.campaign.rep];
 assert.equal(claimSeasonFair(s,now),false);s.production.feed=40;
 for(const o of discoveryOffers(s,now).slice(0,3))assert.equal(claimDiscovery(s,o.id,now),true);
 assert.equal(claimSeasonFair(s,now),false);
 s.production.feed=90;s.levels.cow=1;s.levels.territory=1;assert.equal(seasonalFair(s,now).attained,1);
 assert.equal(claimSeasonFair(s,now),true);assert.equal(claimSeasonFair(s,now),false);
 s.levels.cow=5;s.levels.barn=2;s.levels.territory=4;assert.equal(seasonalFair(s,now).attained,3);
 assert.equal(claimSeasonFair(s,now),true);assert.equal(claimSeasonFair(s,now),false);
 assert.equal(discoveryAlbum(s).trophies[0].tier,3);assert.equal(seasonalFair(s,Date.UTC(2026,6,1)),null);
 assert.deepEqual([s.money,s.earned,s.network.xp,s.campaign.rep],before);
});
test('cleaner rejects unknown cities, seasons, subjects and malformed day values',()=>{
 const d=cleanDiscovery({cities:{kirov:{photos:{winter:{cow:123,hare:-1,malware:123},invalid:{cow:21}},fairs:{'2026-new-year':3,'bad':3}},unknown:{photos:{winter:{cow:123}}}}});
 assert.deepEqual(d,{version:1,cities:{kirov:{photos:{winter:{cow:123}},fairs:{'2026-new-year':3}}}});
});
