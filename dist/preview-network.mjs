import {cities,ensureNetwork} from './network.mjs?v=2421';
import {newProduction} from './production.mjs?v=2421';
import {penLevelFor,cityHerdLimit} from './farm-rules.mjs?v=2421';
export const PREVIEW_KEY='tian-farm-all-cities-preview-v1';
export function previewLevels(index){const cap=index+1,cow=Math.min(cityHerdLimit(index),Math.max(6,cap));return{cow,barn:cap,milker:cap,cooler:cap,lab:cap,pen:Math.max(5,penLevelFor(cow)),staff:cap,care:15,feeder:index,drinker:index,territory:index};}
export function initPreviewNetwork(s,force=false){if(!force&&s.network?.previewReady&&s.network.unlocked?.length===cities.length)return false;
 const n=ensureNetwork(s);n.active='kirov';n.unlocked=cities.map(c=>c.id);n.farms={};n.orders={};n.revenue={};n.baselines={};n.boards={};n.cityAwards={};n.play={};n.previewReady=true;n.finished=false;n.passive=0;
 for(const c of cities){const levels=previewLevels(c.index),mock={levels,milk:0,economy:2},production={...newProduction(mock),auto:true,playMode:true,market:true,autoTest:false,tests:30,sensorStockVersion:1,feed:100,water:100,milkingLeft:2,careLeft:8};n.orders[c.id]=0;n.revenue[c.id]=0;n.baselines[c.id]=0;if(c.id===n.active){s.levels=levels;s.milk=0;s.production=production;}else n.farms[c.id]={levels,milk:0,production};}
 s.upgradeInvestments={};s.money=100_000_000;s.seen=true;s.rulesRevision=3;return true;
}
