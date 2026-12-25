import {landscapingProfile,nextLandscaping,landscapeProgress} from './landscape-upgrades.mjs?v=2421';
// Versioned farm rules; legacy saves are migrated without removing existing cows.
const cityIds=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];
export const cityIndex=s=>Math.max(0,cityIds.indexOf(s.network?.active||'kirov'));
export const cityFactor=i=>Math.pow(1.235,Math.max(0,Math.min(19,i)));
export const cityPrice=(s,base)=>Math.ceil(base*(s.rulesRevision===3?cityFactor(cityIndex(s)):1));
export const penCapacity=level=>2+2*Math.max(0,Math.min(49,level||0));
export const cityHerdLimit=i=>Math.min(100,10+Math.max(0,i)*2);
export const penLevelFor=n=>Math.max(0,Math.ceil((n-2)/2));
export const penBounds=(level,city=0)=>{const a=Math.min(5,Math.max(0,level||0)),extra=0,w=5.8+a*.60+extra,d=5.0+a*1.10+extra;return{left:1.15-w/2,right:1.15+w/2,back:1.35,front:1.35+d,width:w,depth:d};};
export const equipmentThresholds=[0,1,4,8,15];
export function equipmentStage(level=0,city=0){const local=equipmentThresholds.reduce((a,t,i)=>level>=t?i:a,0),base=Math.floor(Math.max(0,city)/5);return Math.min(4,Math.max(base,Math.min(base+1,local)));}
export const careThresholds=[1,2,4,8,15];
export const staffAppearance=(level=0,city=0)=>progressiveAppearance(level,city);
export const penAppearance=(level=0,city=0)=>Math.min(4,Math.max(0,level||0));
export function careAppearance(level=0,city=0){if(!level)return 0;return careThresholds.reduce((a,t,i)=>level>=t?i:a,0);}
export const objectStage=(id,level=0,city=0)=>id==='territory'?landscapingProfile(level).reference:['feeder','drinker'].includes(id)?feederAppearance(level,city):progressiveIds.has(id)?progressiveAppearance(level,city):id==='pen'?penAppearance(level,city):id==='staff'?staffAppearance(city):id==='care'?careAppearance(level,city):equipmentStage(id==='cooler'?Math.max(0,level-1):level,city);
export const equipmentNext=(level,city)=>{const cur=equipmentStage(level,city);if(cur>=4)return null;return cur>=Math.floor(city/5)+1?null:equipmentThresholds[cur+1];};
export const objectNext=(id,level,city)=>{if(id==='territory')return nextLandscaping(level);if(['feeder','drinker'].includes(id))return feederAppearance(level,city)<cityAppearanceCap(city)?level+1:null;if(progressiveIds.has(id))return level<1?1:progressiveAppearance(level,city)<cityAppearanceCap(city)?level+1:null;if(id==='pen')return penAppearance(level,city)>=4?null:penAppearance(level,city)+1;if(id==='care'){const stage=careAppearance(level,city);return stage>=4?null:careThresholds[stage+1];}const n=equipmentNext(id==='cooler'?Math.max(0,level-1):level,city);return n===null?null:n+(id==='cooler'?1:0);};
// City unlocks the maximum available appearance, never the starting one.
export const cityAppearanceCap=(city=0)=>Math.max(0,Math.min(19,Math.floor(city)||0));
export const feederAppearance=(level=0,city=0)=>Math.min(cityAppearanceCap(city),Math.max(0,Math.floor(level||0)));
export const progressiveAppearance=(level=0,city=0)=>Math.min(cityAppearanceCap(city),Math.max(0,Math.floor(level||0)-1));
const progressiveIds=new Set(['cow','barn','milker','cooler','lab','staff']);
export const labAppearance=progressiveAppearance;
export const coolerAppearance=progressiveAppearance;
export const milkerAppearance=progressiveAppearance;
export const cowAppearance=progressiveAppearance;
export const barnAppearance=progressiveAppearance;
export const visualStage=(level,city)=>Math.min(4,Math.floor(city/5)+(level>=8?1:0));
export function ensureRules(s){if(s.economy!==2)return s;const n=s.network;if(!n)return s;const fix=f=>{f.levels.pen=Math.max(Number.isInteger(f.levels.pen)?f.levels.pen:0,penLevelFor(f.levels.cow||0));f.levels.staff??=0;f.levels.care??=0;for(const id of ['feeder','drinker','territory'])f.levels[id]=Number.isInteger(f.levels[id])?Math.min(100,Math.max(0,f.levels[id])):0;};
 if(s.rulesRevision!==3){let refund=0;for(const p of Object.values(n.play||{})){for(let i=0;i<(p.plots?.length||0);i++)refund+=Math.floor(25*1.50**i);for(let i=0;i<(p.mixer||0);i++)refund+=Math.floor(65*2**i);p.plots=[];p.mixer=0;p.feedQueue=[];p.grain=0;p.clover=0;p.feed=0;}s.money+=refund;s.rulesRevision=3;}
 fix(s);for(const f of Object.values(n.farms||{}))fix(f);return s;
}
export function cowSpawnPoints(count,bounds){if(count<=1)return [[(bounds.left+bounds.right)/2,(bounds.back+bounds.front)/2]];const columns=Math.min(3,count),rows=Math.ceil(count/columns),dx=(bounds.right-bounds.left)/columns,dz=rows>1?(bounds.depth-3.15)/(rows-1):0,pts=[];for(let i=0;i<count;i++){const c=i%columns,r=Math.floor(i/columns);pts.push([bounds.left+dx*(c+.5),rows===1?(bounds.back+bounds.front)/2:bounds.back+1.85+dz*r]);}return pts;}
export const farmPlan={barn:{x:-5.15,z:-3.35,front:-.95},milker:{x:-.55,z:-5.35,front:-3.75},cooler:{x:3.85,z:-4.25,front:-2.75},lab:{x:8.45,z:-4.35,front:-2.75},aisle:.35};
export function workerRoute(to){return to==='lab'?[[3.85,.35],[farmPlan.lab.x,.35],[farmPlan.lab.x,farmPlan.lab.front]]:[[-5.15,-.95],[-5.15,.35],[-.65,.35],[3.85,.35],[3.85,-2.75]];}
export function stageProgress(id,level,city){
 if(id==='territory')return landscapeProgress(level);if(['feeder','drinker'].includes(id)){const stage=feederAppearance(level,city),cap=cityAppearanceCap(city);return {stage,percent:Math.round(100*(stage+1)/(cap+1)),label:stage===cap?'Максимальный облик':`Облик ${stage+1} из ${cap+1} · новый на ур. ${level+1}`};}
 if(progressiveIds.has(id)){const stage=progressiveAppearance(level,city),cap=cityAppearanceCap(city);if(level<1)return {stage,percent:0,label:'Первое строительство'};if(stage===cap)return {stage,percent:100,label:'Максимальный облик'};return {stage,percent:Math.round(100*(stage+1)/(cap+1)),label:`Облик ${stage+1} из ${cap+1} · новый на ур. ${stage+2}`};}
 const classic=id==='cow'||id==='barn',stage=classic?visualStage(level,city):objectStage(id,level,city);
 if(stage===4)return {stage,percent:100,label:'Максимальный облик'};

 if(id==='pen'){const n=stage+1;return{stage,percent:Math.round(100*Math.min(1,level/n)),label:`Новый облик: ур. ${level}/${n}`};}
 if(id==='care'){const next=objectNext(id,level,city);if(next!==null)return {stage,percent:Math.round(100*Math.min(1,level/next)),label:`Новый уход: ур. ${level}/${next}`};return {stage,percent:100,label:'Максимальный облик'};}
 const base=Math.floor(city/5),offset=id==='cooler'?1:0;
 let next=classic?(level<8&&stage===base?8:null):objectNext(id,level,city);
 if(id==='cow'&&next>cityHerdLimit(city))next=null;
 if(next!==null){const start=classic?1:(stage===0?0:equipmentThresholds[stage]+offset);return {stage,percent:Math.round(100*Math.max(0,Math.min(1,(level-start)/Math.max(1,next-start)))),label:`Новый облик: ур. ${level}/${next}`};}
 // A fully unlocked local appearance stays complete even when numerical upgrades remain available.
 return {stage,percent:100,label:'Максимальный облик'};
}

// Only real construction or a changed model earns a close-up; ordinary numerical buffs do not interrupt the upgrade menu.
export function hasVisualTransition(id,oldLevel,newLevel,city){if(newLevel<=oldLevel)return false;if(id==='pen')return Math.min(5,newLevel)!==Math.min(5,oldLevel);if(id==='territory')return landscapingProfile(oldLevel).tier!==landscapingProfile(newLevel).tier;if(oldLevel===0&&['cow','barn','milker','cooler','lab','staff','care','territory'].includes(id))return true;const stage=n=>id==='cow'?cowAppearance(n,city):id==='barn'?barnAppearance(n,city):objectStage(id,n,city);return stage(newLevel)!==stage(oldLevel);}
// Keep equipment aligned with the farm roads and barn, not the camera.
export function milkerFacing(level,city){return 0;}
export function milkerPoint(level,city,x,z){const a=milkerFacing(level,city);return [farmPlan.milker.x+x*Math.cos(a)+z*Math.sin(a),farmPlan.milker.z-x*Math.sin(a)+z*Math.cos(a)];}

export function milkerWorkPoints(level,city){const lane=milkerAppearance(level,city)===18?-.68:0;const local=(x,z)=>milkerPoint(level,city,lane+x,z);return{approach:local(0,2.0),entry:local(0,1.40),center:local(0,.27),worker:local(.52,.46),cow:local(0,.12)};}
