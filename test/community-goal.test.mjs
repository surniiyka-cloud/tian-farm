import test from 'node:test';
import assert from 'node:assert/strict';
import {communityGoalStatus,awardCommunityBadge,cleanCommunityBadges,COMMUNITY_TARGET} from '../supabase/functions/farm-game/community-goal.mjs';
const now=Date.UTC(2026,11,24,12),key='2026-new-year';
function player(count=0){return {money:100,earned:20,orders:7,special:{events:{[key]:{day:20811,count}}}};}
test('aggregate never exceeds target and nonparticipants cannot claim',()=>{
 const s=player();const status=communityGoalStatus(s,100000,now);assert.equal(status.total,COMMUNITY_TARGET);assert.equal(status.canClaim,false);assert.equal(awardCommunityBadge(s,COMMUNITY_TARGET,now),false);
 assert.equal(communityGoalStatus(player(1),null,now).available,false);assert.equal(awardCommunityBadge(player(1),null,now),false);assert.equal(awardCommunityBadge(player(1),COMMUNITY_TARGET-1,now),false);
});
test('one actual participant badge per season, no money or ranking changes',()=>{
 const s=player(2);assert.equal(communityGoalStatus(s,COMMUNITY_TARGET,now).canClaim,true);assert.equal(awardCommunityBadge(s,COMMUNITY_TARGET,now),true);
 assert.equal(awardCommunityBadge(s,COMMUNITY_TARGET,now),false);assert.equal(s.money,100);assert.equal(s.earned,20);assert.equal(s.orders,7);assert.deepEqual(s.communityBadges,[key]);
 assert.equal(communityGoalStatus(s,COMMUNITY_TARGET,now).claimed,true);
 assert.deepEqual(cleanCommunityBadges([key,key,'bad',null,'2026-spring']),[key,'2026-spring']);
});
test('ineligible dates do not accept a previous seasonal key or badge payout',()=>{
 const s=player(2);assert.equal(communityGoalStatus(s,COMMUNITY_TARGET,Date.UTC(2027,1,1)).active,false);assert.equal(awardCommunityBadge(s,COMMUNITY_TARGET,Date.UTC(2027,1,1)),false);
});
