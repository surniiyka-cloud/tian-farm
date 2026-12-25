// Community challenge has no money, XP, leaderboard score or personal data.
// The aggregate is fetched only by the authenticated Edge server using a
// service-role RPC. Client-supplied values must never reach awardCommunityBadge.
import {festival} from './special-orders.mjs?v=2500';
export const COMMUNITY_TARGET=12;
const seasonKeys=/^20[0-9]{2}-(new-year|spring|may|harvest)$/;
const art={
 'new-year':{title:'Общая новогодняя ярмарка',badge:'Помощник Деда Мороза',symbol:'❄'},
 spring:{title:'Общая весенняя ярмарка',badge:'Весенний союз фермеров',symbol:'✿'},
 may:{title:'Общая майская ярмарка',badge:'Праздничный союз фермеров',symbol:'✦'},
 harvest:{title:'Общий праздник урожая',badge:'Хранитель урожая',symbol:'◆'}
};
export function cleanCommunityBadges(raw){return Array.isArray(raw)?[...new Set(raw.filter(k=>typeof k==='string'&&seasonKeys.test(k)))].slice(-80):[];}
export function ownContribution(s,key){const n=s.special?.events?.[key]?.count;return seasonKeys.test(key)&&Number.isSafeInteger(n)&&n>=0?Math.min(40,n):0;}
export function communityGoalStatus(s,aggregate,now=Date.now()){
 const event=festival(now);
 if(!event)return {active:false,badges:communityBadgeList(s)};
 const design=art[event.kind],own=ownContribution(s,event.key),badges=cleanCommunityBadges(s.communityBadges),claimed=badges.includes(event.key);
 const available=Number.isSafeInteger(aggregate)&&aggregate>=0,target=COMMUNITY_TARGET,total=available?Math.min(target,aggregate):null;
 return {active:true,key:event.key,title:design.title,badge:design.badge,symbol:design.symbol,end:event.end,target,total,available,own,claimed,complete:available&&total>=target,canClaim:available&&total>=target&&own>=1&&!claimed,badges:communityBadgeList(s)};
}
export function communityBadgeList(s){return cleanCommunityBadges(s.communityBadges).map(key=>({key,...art[key.slice(5)],year:Number(key.slice(0,4))}));}
// Server only. Must receive aggregate from the restricted RPC, never a body
// field. The caller persists the new state with existing revision-CAS logic.
export function awardCommunityBadge(s,aggregate,now=Date.now()){
 const q=communityGoalStatus(s,aggregate,now);if(!q.canClaim)return false;
 s.communityBadges=cleanCommunityBadges([...(s.communityBadges||[]),q.key]);return true;
}
