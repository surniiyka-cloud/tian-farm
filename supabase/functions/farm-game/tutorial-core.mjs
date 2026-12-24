// Tutorial records actual actions; starter benefits are restricted to the active Kirov onboarding.
export const tutorialSteps=['cow','milk','sell','care','order','barn','milker','cooler','map','done'];
export function cleanTutorial(raw){if(!raw||typeof raw!=='object')return null;return {version:1,dismissed:!!raw.dismissed,finished:!!raw.finished,feed:!!raw.feed,water:!!raw.water,map:!!raw.map};}
export function ensureTutorial(s){
 if(!s.tutorial)s.tutorial={version:1,dismissed:false,finished:false,feed:false,water:false,map:false};
 return s.tutorial;
}
export function tutorialStep(s,preview=false){
 if(preview||s.network?.active!=='kirov'||s.network?.unlocked?.length>1)return null;
 const t=ensureTutorial(s),l=s.levels,p=s.production||{},orders=s.network?.orders?.kirov||0,revenue=s.network?.revenue?.kirov||0;
 if(t.dismissed||t.finished)return null;
 if(!l.cow)return 'cow';
 if(!(s.collected>0||p.totalMilk>0||s.taps>0))return 'milk';
 if(!(revenue>0||s.earned>0))return 'sell';
 if(l.care>0){t.feed=true;t.water=true;}else{if(p.feed>=99.9)t.feed=true;if(p.water>=99.9)t.water=true;}
 if(!t.feed||!t.water)return 'care';
 if(!orders)return 'order';
 if(!l.barn)return 'barn';
 if(!l.milker)return 'milker';
 if(!l.cooler)return 'cooler';
 if(!t.map)return 'map';
 return 'done';
}
export const trainingPrices=Object.freeze({barn:25,milker:35,cooler:45});
export function trainingPrice(s,id){
 if(s.rulesRevision!==3||!Object.hasOwn(trainingPrices,id)||(s.levels[id]||0)!==0||tutorialStep(s)!==id)return null;
 return trainingPrices[id];
}
export function trainingDelivery(s){return s.rulesRevision===3&&tutorialStep(s)==='order'&&(s.network?.orders?.kirov||0)===0&&(s.orders||0)===0;}
export function trainingFastCycle(s){return s.rulesRevision===3&&!s.levels.barn&&s.network?.active==='kirov'&&s.network?.unlocked?.length===1&&!s.tutorial?.finished&&!s.tutorial?.dismissed;}
export function formatSaleAmount(value){
 let n=Math.max(0,Math.floor(Number(value)||0));if(!Number.isFinite(n))return '—';
 if(n<1000)return String(n);
 const units=['','к','м','млрд','трлн','квдр'];let power=Math.min(units.length-1,Math.floor(Math.log10(n)/3)),v=n/1000**power;let digits=v<100?1:0;let rounded=Number(v.toFixed(digits));if(rounded>=1000&&power<units.length-1){power++;v=n/1000**power;digits=v<100?1:0;rounded=Number(v.toFixed(digits));}if(power===units.length-1&&rounded>=1000)return n.toExponential(1).replace('.',',');return String(rounded).replace('.',',')+units[power];
}

// During onboarding, only the tabs and upgrade needed for the current goal are enabled.
// Farm and ordinary orders remain available while saving money for an upgrade.
export function tutorialAllowsTab(s,preview,tab){
 const step=tutorialStep(s,preview);if(!step)return true;
 return tab==='farm'||tab==='orders'&&['order','barn','milker','cooler'].includes(step)||tab==='upgrades'&&['barn','milker','cooler'].includes(step);
}
export function tutorialAllowsUpgrade(s,preview,id){
 const step=tutorialStep(s,preview);return !step||step===id;
}
