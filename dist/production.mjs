import {strategyBonus,strategyTime} from './strategy-weekly.mjs?v=2500';
import {managementTankCapacity,managementLabCapacity,equipmentMultiplier,managementTime} from './farm-management.mjs?v=2500';
import {herdBonus} from './herd-profiles.mjs?v=2418';
import {trainingFastCycle} from './tutorial-core.mjs?v=2500';
import {effectiveUpgrade,progressBonus} from './upgrade-investments.mjs?v=2421';
import {recordCommand} from './command-capture.mjs?v=241';
import {localBonus} from './regional-perks.mjs?v=2421';
import {bookBonuses,productById,productPrice} from './catalog.mjs?v=2421';
import {ensurePlay,useFeed,addXP} from './farm-play.mjs?v=2421';
/* Fictional gameplay, not a real milk production or laboratory protocol.
   s.milk is ONLY released inventory; all other milk lives in this state. */
const nonnegative=(n,max=1e9)=>Number.isFinite(n)?Math.min(max,Math.max(0,n)):0;
const int=(n,max=1e9)=>Math.floor(nonnegative(n,max));
const tankCapacity=managementTankCapacity;
export const LAB_CHECKS=[
 {id:'test',name:'4Sensor BSCT',label:'Антибиотики',desc:'Экспресс-тест на четыре группы антибиотиков.',image:'4sensor'},
 {id:'ekomilk',name:'EKOMILK-120',label:'Состав молока',desc:'Ультразвуковой анализ шести параметров состава.',image:'ekomilk'},
 {id:'scan',name:'EKOMILK-Skan',label:'Соматические клетки',desc:'Прибор для определения количества соматических клеток.',image:'scan'}
];
const round2=n=>Math.round(n*100)/100;
export const feederYield=s=>progressBonus(effectiveUpgrade(s,'feeder'),.025,.30);
export const feederSaving=s=>progressBonus(effectiveUpgrade(s,'feeder'),.04,.50,.23);
export const drinkerSaving=s=>progressBonus(effectiveUpgrade(s,'drinker'),.06,.50,.23);
export const penYield=s=>progressBonus(effectiveUpgrade(s,'pen'),.02,.20);
export const staffYield=s=>progressBonus(effectiveUpgrade(s,'staff'),.025,.25);
export const productionSize=s=>s.economy===2?(s.levels.cow>0?(s.rulesRevision===3?round2((5*effectiveUpgrade(s,'cow')+2*effectiveUpgrade(s,'barn')+2*effectiveUpgrade(s,'milker'))*(1+(bookBonuses(s).yield||0)+feederYield(s)+penYield(s)+staffYield(s)+localBonus(s,'yield')+herdBonus(s))*(1+strategyBonus(s,'yield'))):Math.round((5*s.levels.cow+2*(s.levels.barn||0)+2*s.levels.milker)*(1+(bookBonuses(s).yield||0)+Math.min(.30,(s.levels.feeder||0)*.025)+Math.min(.20,(s.levels.pen||0)*.02)+Math.min(.25,Math.max(0,(s.levels.staff||0)-1)*.025)+localBonus(s,'yield')))):0):12+6*s.levels.cow+Math.floor(s.levels.milker/2);
const legacyMilking=s=>Math.max(4,Math.round((16-Math.min(12,s.levels.milker))*(1-bookBonuses(s).cycle)));
export const milkingTime=s=>s.rulesRevision!==3?legacyMilking(s):round2(Math.max(.6,(effectiveUpgrade(s,'milker')<=6?11-effectiveUpgrade(s,'milker'):1.7+3.3/(1+.14*(effectiveUpgrade(s,'milker')-6)))*(1-bookBonuses(s).cycle)) + 5);
export const milkingCycle=s=>{const normal=s.rulesRevision===3?(s.production?.auto?round2(milkingTime(s)-5):milkingTime(s)):s.production?.auto?Math.max(5,legacyMilking(s)-5):legacyMilking(s);return trainingFastCycle(s)?Math.min(5,normal):round2(normal*managementTime(s,'milking'));};
export const coolingTime=s=>s.rulesRevision===3?round2(Math.max(.65,(effectiveUpgrade(s,'cooler')<=7?10-effectiveUpgrade(s,'cooler'):1.3+1.7/(1+.1*(effectiveUpgrade(s,'cooler')-7)))*(1-bookBonuses(s).cycle)*(1-(bookBonuses(s).cooling||0))*(1-localBonus(s,'cooling'))*equipmentMultiplier(s,'cooler')*strategyTime(s,'cooling'))):Math.max(3,Math.round((10-Math.min(7,s.levels.cooler))*(1-bookBonuses(s).cycle)*(1-(bookBonuses(s).cooling||0))*(1-localBonus(s,'cooling'))));
export const autoCoolingTime=s=>s.rulesRevision===3?round2(Math.max(.35,coolingTime(s)*.55)):Math.max(1,Math.min(3,coolingTime(s)/3));
export const careInterval=s=>{const base=55*(1-bookBonuses(s).careSpeed)*(1-localBonus(s,'care')),l=Math.max(0,(s.rulesRevision===3?effectiveUpgrade(s,'care'):s.levels.care||0)-1),old=base/(1+.38*l);return s.rulesRevision===3?round2((old>=8?old:3+5/(1+.18*Math.max(0,l-Math.max(0,(base/8-1)/.38))))*managementTime(s,'care')*strategyTime(s,'care')):Math.max(8,Math.round(old));};
export const SENSOR_PACK_SIZE=10;
export const canAutoLab=s=>s.levels.lab>=1;
export const sensorBatchTarget=s=>Math.max(1,Math.min(labCapacity(s),Math.floor(tankCapacity(s)*.7)));
export const hasSensorTests=s=>ensureProduction(s).tests>0;
export const hasAnalyzer=s=>['ekomilk','scan'].some(id=>s.campaign?.owned?.includes(id));
export const labCapacity=s=>managementLabCapacity(s,Math.floor(40+20*Math.max(1,s.rulesRevision===3?effectiveUpgrade(s,'lab'):s.levels.lab||1)+(bookBonuses(s).batch||0)));
export const labDuration=s=>{const raw=(8/(1+.17*Math.max(0,(s.rulesRevision===3?effectiveUpgrade(s,'lab'):s.levels.lab||1)-1)))*(1-bookBonuses(s).lab)*(1-localBonus(s,'lab'));return s.rulesRevision===3?round2(Math.max(.4,raw*equipmentMultiplier(s,'lab'))):Math.max(.7,Math.round(raw*10)/10);};
export function newProduction(s) {
 return {version:1,feed:85,water:85,raw:Math.min(tankCapacity(s),s.milk||0),cooling:0,cooled:0,coolingLeft:0,milkingLeft:0,tests:s.rulesRevision===3?0:3,...(s.rulesRevision===3?{sensorStockVersion:1}:{}),batches:0,released:0,isolated:0,careLeft:0,careEvents:0,totalMilk:0,totalCooled:0,cycles:0,lab:null};
}
export function ensureProduction(s){
 if(!s.production){s.production=newProduction(s);s.milk=0;}
 return s.production;
}
export function cleanProduction(raw,s){
 const p={version:1,feed:nonnegative(raw?.feed,100),water:nonnegative(raw?.water,100),raw:0,cooling:0,cooled:0,coolingLeft:nonnegative(raw?.coolingLeft,60),milkingLeft:nonnegative(raw?.milkingLeft,60),tests:int(raw?.tests,10000),batches:int(raw?.batches),released:int(raw?.released),isolated:int(raw?.isolated),lab:null};
 if(raw?.sensorStockVersion===1)p.sensorStockVersion=1;if(raw?.sensorSpectatorVersion===1)p.sensorSpectatorVersion=1;if(raw?.sensorAutoChosen)p.sensorAutoChosen=true;if(raw?.lastSensorResult&&['passed','isolated'].includes(raw.lastSensorResult.status))p.lastSensorResult={status:raw.lastSensorResult.status,litres:nonnegative(raw.lastSensorResult.litres),number:int(raw.lastSensorResult.number)};p.careLeft=nonnegative(raw?.careLeft,60);p.careEvents=int(raw?.careEvents);p.totalMilk=nonnegative(raw?.totalMilk,1e12);p.totalCooled=nonnegative(raw?.totalCooled,1e12);p.cycles=int(raw?.cycles,1e9);let room=Math.max(0,tankCapacity(s)-s.milk);
 for(const key of ['raw','cooling','cooled']){p[key]=Math.min(room,nonnegative(raw?.[key]));room-=p[key];}
 if(raw?.lab&&room>0&&nonnegative(raw.lab.litres)>0){
  p.lab={number:int(raw.lab.number),litres:Math.min(room,nonnegative(raw.lab.litres)),step:int(raw.lab.step,3),left:nonnegative(raw.lab.left,60),blocked:!!raw.lab.blocked,prepared:!!raw.lab.prepared,duration:nonnegative(raw.lab.duration,60),autoFinish:!!raw.lab.autoFinish};
 }
 if(raw?.auto)p.auto=true;if(raw?.playMode)p.playMode=true;if(raw?.market){p.market=true;p.autoTest=!!raw.autoTest;p.lastAnalysis=LAB_CHECKS.some(x=>x.id===raw.lastAnalysis)?raw.lastAnalysis:null;if(p.lab)p.lab.choice=LAB_CHECKS.some(x=>x.id===raw.lab?.choice)?raw.lab.choice:null;}
 return p;
}
export function ensureSensorEconomy(s,newGame=false){
 if(s.rulesRevision!==3)return s;
 const active=ensureProduction(s);
 const migrate=(p,levels,isActive=false)=>{
  if(!p||p.sensorStockVersion===1)return;
  p.sensorStockVersion=1;
  if(newGame&&isActive)p.tests=0;
  else if(isActive&&s.campaign?.owned?.includes('test')&&p.tests===0)p.tests=SENSOR_PACK_SIZE;
  if(p.lab&&p.lab.choice&&p.lab.choice!=='test'){p.cooled+=p.lab.litres;p.lab=null;}
  else if(p.lab){p.lab.prepared=!!(p.lab.prepared||p.lab.choice==='test');}
  if(!canAutoLab({levels}))p.autoTest=false;
 };
 migrate(active,s.levels,true);
 for(const farm of Object.values(s.network?.farms||{}))migrate(farm.production,farm.levels);
 const simplify=(p,levels)=>{if(!p||p.sensorSpectatorVersion===1)return;p.sensorSpectatorVersion=1;
  if(p.lab){p.lab.autoFinish=true;if(p.lab.step===0&&p.lab.left<=0&&!p.lab.blocked&&!p.lab.choice&&p.tests<1){p.cooled+=p.lab.litres;p.lab=null;}}
 };
 simplify(active,s.levels);for(const farm of Object.values(s.network?.farms||{}))simplify(farm.production,farm.levels);
 return s;
}
export function storedMilk(s){const p=ensureProduction(s);return s.milk+p.raw+p.cooling+p.cooled+(p.lab?.litres||0);}
export function canMilk(s){const p=ensureProduction(s);return p.milkingLeft<=0&&(!p.market||s.levels.cow>0)&&p.feed>=10&&p.water>=10&&storedMilk(s)<tankCapacity(s);}
export function care(s,kind){const p=ensureProduction(s);if(!['feed','water'].includes(kind)||p[kind]>=100)return false;if(kind==='feed'&&p.playMode&&s.rulesRevision!==3&&!useFeed(s))return false;p[kind]=100;if(s.campaign?.stats)s.campaign.stats.careActions=(s.campaign.stats.careActions||0)+1;return true;}
// Manual hold supplies only the amount earned by elapsed hold time.
export function refillCare(s,kind,amount){recordCommand('refillCare',[kind,amount]);
 const p=ensureProduction(s);
 if(!['feed','water'].includes(kind)||!Number.isFinite(amount)||amount<=0||p[kind]>=100||s.levels.cow<1)return 0;
 if(s.rulesRevision!==3)return care(s,kind)?100:0;
 const before=p[kind];p[kind]=Math.min(100,before+amount);
 if(p[kind]===100&&s.campaign?.stats)s.campaign.stats.careActions=(s.campaign.stats.careActions||0)+1;
 return p[kind]-before;
}
export function milkBatch(s){recordCommand('milkBatch',[]);
 const p=ensureProduction(s);
 if(!canMilk(s))return 0;
 const n=Math.min(productionSize(s),tankCapacity(s)-storedMilk(s));if(n<=0)return 0;
 p.raw+=n;const reduction=1-bookBonuses(s).care;p.feed=Math.max(0,p.feed-(p.auto?6:12)*reduction*(1-bookBonuses(s).feed)*(1-(s.rulesRevision===3?feederSaving(s):Math.min(.50,(s.levels.feeder||0)*.04))));p.water=Math.max(0,p.water-(p.auto?5:10)*reduction*(1-bookBonuses(s).water)*(1-(s.rulesRevision===3?drinkerSaving(s):Math.min(.50,(s.levels.drinker||0)*.06))));
 p.milkingLeft=milkingCycle(s);s.collected+=n;s.taps++;p.totalMilk=(p.totalMilk||0)+n;p.cycles=(p.cycles||0)+1;if(p.playMode)addXP(s,Math.max(1,Math.floor(n/5)));return n;
}
export function startCooling(s){recordCommand('startCooling',[]);
 const p=ensureProduction(s);if(p.raw<=0||p.cooling>0||(p.market&&s.levels.cooler<1))return false;
 p.cooling=p.raw;p.raw=0;p.coolingLeft=coolingTime(s);return true;
}
export function startLab(s){
 const p=ensureProduction(s);if(p.lab||p.cooled<=0||(p.market&&s.levels.lab<1)||(s.rulesRevision===3&&p.tests<1))return false;
 p.batches++;
 const litres=s.rulesRevision===3?Math.min(p.cooled,labCapacity(s)):p.cooled;p.lab={number:p.batches,litres,step:0,left:0,blocked:false,choice:null,prepared:false};p.cooled-=litres;return true;
}
export function testKitPrice(s){return s.rulesRevision===3?productPrice(s,productById('test')):Math.max(1,Math.ceil((s.campaign?.owned?.includes('test')?10:15)*(1-bookBonuses(s).testDiscount)));}
export function refillTests(s){
 const p=ensureProduction(s),cost=testKitPrice(s);
 if(s.money>=cost&&p.tests<=10000-(s.rulesRevision===3?SENSOR_PACK_SIZE:5)){s.money-=cost;p.tests+=s.rulesRevision===3?SENSOR_PACK_SIZE:5;if(s.rulesRevision===3&&!p.sensorAutoChosen)p.autoTest=true;return 'paid';}
 if(s.rulesRevision===3)return false;
 // A training sample prevents a zero-balance player becoming locked out of gameplay.
 if(p.tests===0&&s.milk<1){p.tests=1;return 'training';}
 return false;
}
export function setSensorAuto(s,enabled){recordCommand('setSensorAuto',[enabled]);const p=ensureProduction(s);if(!canAutoLab(s))return false;p.autoTest=!!enabled;p.sensorAutoChosen=true;return true;}
export function startSensorCheck(s){recordCommand('startSensorCheck',[]);
 if(s.rulesRevision!==3||!startLab(s))return false;const p=ensureProduction(s);p.lab.autoFinish=true;prepareLabSample(s);
 if(!runLabCheck(s,'test')){p.cooled+=p.lab.litres;p.lab=null;return false;}
 return true;
}
export function prepareLabSample(s){
 const p=ensureProduction(s),lab=p.lab;if(s.rulesRevision!==3||!lab||lab.prepared||lab.blocked||lab.left>0||lab.step>0||p.tests<1)return false;
 lab.prepared=true;return true;
}
export function runLabCheck(s,id){
 const p=ensureProduction(s),lab=p.lab,check=p.market?LAB_CHECKS.find(c=>c.id===id):lab&&LAB_CHECKS[lab.step];
 if(!check||!lab||check.id!==id||lab.blocked||lab.left>0||lab.step>=LAB_CHECKS.length)return false;
 if(p.market){
   if(s.rulesRevision===3){if(id!=='test'||!lab.prepared||p.tests<1)return false;}else{if(lab.number%7===0&&id!=='test')return false;if(id!=='test'&&!s.campaign?.owned?.includes(id))return false;}
   lab.choice=id;
 }
 if(id==='test'){if(p.tests<=0)return false;p.tests--;}
 const owned=s.campaign?.owned?.includes(id);
 lab.left=p.market?(s.rulesRevision===3?labDuration(s):Math.max(.5,(owned?1:2)*(1-bookBonuses(s).lab))):Math.max(2,(owned?4:6)-Math.min(2,s.levels.lab));lab.duration=lab.left;
 return true;
}
export function releaseLab(s){
 const p=ensureProduction(s),lab=p.lab;
 if(!lab||lab.blocked||lab.left>0||lab.step!==LAB_CHECKS.length)return 0;
 const amount=lab.litres;s.milk+=amount;p.released++;if(p.market)p.lastAnalysis=lab.choice||'test';if(s.rulesRevision===3)p.lastSensorResult={status:'passed',litres:amount,number:lab.number};p.lab=null;return amount;
}
export function cancelLabSample(s){const p=ensureProduction(s);if(!p.lab||p.lab.left>0||p.lab.step!==0||p.lab.blocked||p.lab.choice)return false;p.cooled+=p.lab.litres;p.lab=null;return true;}
export function isolateLab(s){
 const p=ensureProduction(s);if(!p.lab?.blocked)return 0;
 const n=p.lab.litres;p.isolated+=n;if(s.rulesRevision===3)p.lastSensorResult={status:'isolated',litres:n,number:p.lab.number};p.lab=null;if(p.auto&&s.campaign){s.campaign.rep+=1;}return n;
}
function advanceManual(s,seconds){
 const p=ensureProduction(s),elapsed=nonnegative(seconds,7200);
 if(p.cooling>0){
   p.coolingLeft=Math.max(0,p.coolingLeft-elapsed);
   if(p.coolingLeft===0){p.totalCooled=(p.totalCooled||0)+p.cooling;p.cooled+=p.cooling;p.cooling=0;}
 }
 if(p.lab?.left>0){
   p.lab.left=Math.max(0,p.lab.left-elapsed);
   if(p.lab.left===0){
     // A fictional incident every seventh batch teaches safe isolation; it
     // does not represent actual test performance or real-world diagnosis.
     if(p.lab.step===0&&p.lab.number%7===0&&(s.rulesRevision!==3||p.lab.choice==='test'))p.lab.blocked=true;
     else if(p.market)p.lab.step=LAB_CHECKS.length;else p.lab.step++;
   }
 }
 let remaining=elapsed,produced=0;
 if(s.levels.milker>0||(p.auto&&!p.playMode)){
   // Time advances in cycles; even long offline periods are bounded by care and storage.
   while(remaining>0){
     if(p.milkingLeft>remaining){p.milkingLeft-=remaining;break;}
     remaining-=p.milkingLeft;p.milkingLeft=0;
     if(!canMilk(s))break;
     produced+=milkBatch(s);
     if(remaining<=0)break;
   }
 }else p.milkingLeft=Math.max(0,p.milkingLeft-remaining);
 return produced;
}

export function advanceProduction(s,seconds){
 const p=ensureProduction(s);if(!p.auto)return advanceManual(s,seconds);
 let remaining=nonnegative(seconds,7200),made=0;
 // One-second substeps prevent skipped stages during offline time.
 while(remaining>0){
   const slice=Math.min(1,remaining);remaining-=slice;
   if(s.rulesRevision===3&&s.levels.care>0){p.careLeft=Math.max(0,(p.careLeft||0)-slice);if(p.careLeft<=0&&(p.feed<85||p.water<85)){care(s,'feed');care(s,'water');p.careEvents=(p.careEvents||0)+1;p.careLeft=careInterval(s);}}else if(s.rulesRevision!==3&&s.levels.milker>=3){if(p.feed<24)care(s,'feed');if(p.water<24)care(s,'water');}
   made+=advanceManual(s,slice);
   if(p.raw>0&&p.cooling===0&&(!p.market||s.levels.cooler>0)){startCooling(s);p.coolingLeft=autoCoolingTime(s);}
   if(s.rulesRevision===3){
    const automatic=p.autoTest&&canAutoLab(s);
    const lab=p.lab;
    if(lab?.autoFinish){
      if(lab.blocked){isolateLab(s);continue;}
      if(lab.left>0)continue;
      if(lab.step>=LAB_CHECKS.length){releaseLab(s);continue;}
      if(!lab.choice&&p.tests>0){prepareLabSample(s);runLabCheck(s,'test');}else if(!lab.choice&&p.tests<1){cancelLabSample(s);}
      continue;
    }
    if(!lab&&automatic&&p.cooled>=sensorBatchTarget(s)&&p.tests>0){startSensorCheck(s);continue;}
    // Old internal task APIs and pre-2.2.7 serialized batches remain readable;
    // the live game always starts a complete, autonomous observer session.
    if(lab&&!lab.blocked&&lab.left<=0&&lab.step<LAB_CHECKS.length&&automatic&&p.tests>0){prepareLabSample(s);runLabCheck(s,'test');}
    continue;
   }
   if(p.cooled>0&&!p.lab&&(!p.market||(s.levels.lab>0&&p.autoTest)))startLab(s);
   const lab=p.lab;
   if(!lab||lab.blocked||lab.left>0)continue;
   if(lab.step>=LAB_CHECKS.length){releaseLab(s);continue;}
   if(p.market&&!p.autoTest)continue;
   // Every seventh batch is an educational exception: player chooses the
   // appropriate product and handles the fictional positive signal.
   if(s.rulesRevision!==3&&lab.number%7===0&&lab.step===0)continue;
   const check=p.market?LAB_CHECKS.find(c=>c.id===(s.campaign?.owned?.includes('scan')?'scan':s.campaign?.owned?.includes('ekomilk')?'ekomilk':'test')):LAB_CHECKS[lab.step];
   if(s.rulesRevision===3&&p.tests<1)continue;
   if(check.id==='test'&&p.tests<=0){
     if(!refillTests(s)){if(s.milk>=1)continue;else p.tests=1;}
   }
   if(runLabCheck(s,check.id)&&s.rulesRevision!==3)lab.left=Math.max(.4,(s.campaign?.owned?.includes(check.id)?0.7:1.35)*(1-bookBonuses(s).lab));
 }
 return made;
}
export function needsManualCheck(s){const lab=ensureProduction(s).lab;return !!lab&&(lab.blocked||(s.rulesRevision===3&&!lab.autoFinish&&!lab.left&&!ensureProduction(s).autoTest)||(s.rulesRevision!==3&&lab.step===0&&lab.number%7===0&&lab.left===0));}

export function nextStep(s){
 const p=ensureProduction(s);
 if(p.auto){if(p.market&&s.levels.cow===0)return 'herd';if(needsManualCheck(s))return 'lab';if(s.milk>=1||(p.market&&(p.raw>=1||p.cooled>=1)))return 'sale';if(p.feed<18||p.water<18)return 'herd';return 'auto';}
 if(p.lab)return 'lab';
 if(p.cooled>0)return 'lab';
 if(p.cooling>0||p.raw>0)return 'cooling';
 if(s.milk>=1)return 'sale';
 return 'herd';
}
