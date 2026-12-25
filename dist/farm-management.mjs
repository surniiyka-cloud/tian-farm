// Optional city management. Defaults preserve the original economy exactly.
// All equipment/product choices are server-validated against the actual farm
// and owned permanent catalog items; no stock is granted by equipping it.
import {shopProducts,productById} from './catalog.mjs?v=2421';
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
const CITY_IDS=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];
const citySet=new Set(CITY_IDS),city=s=>citySet.has(s.network?.active)?s.network.active:'kirov';
const MODES=['balanced','speed','capacity'],EQUIPMENT=['cooler','lab'];
export const SHIFT_LOCK_MS=45000;
export const CONFIG_LOCK_MS=60000;
export const LOADOUT_LIMIT=2;
export const shiftRoles=[
 {id:'milking',name:'Оператор доения',description:'Цикл доения на 6% быстрее',requires:'milker'},
 {id:'care',name:'Специалист ухода',description:'Интервал автоухода на 10% короче',requires:'care'},
 {id:'logistics',name:'Логист',description:'Молоковоз возвращается на 10% быстрее',requires:'cooler'}
];
const roleIds=new Set(shiftRoles.map(x=>x.id));
const equipmentModes={
 balanced:{name:'Стандарт',capacity:1,time:1,description:'Обычная вместимость и время работы'},
 speed:{name:'Скоростная',capacity:.85,time:.82,description:'−18% времени, −15% вместимости'},
 capacity:{name:'Вместительная',capacity:1.20,time:1.15,description:'+20% вместимости, +15% времени'}
};
const stocked=new Set(shopProducts.filter(p=>!p.consumable).map(p=>p.id));
const stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e15?n:0;
const unique=(v,ok,max)=>Array.isArray(v)?[...new Set(v.filter(ok))].slice(0,max):[];
const blank=()=>({roles:[],shiftAt:0,equipment:{cooler:'balanced',lab:'balanced'},equipmentAt:{cooler:0,lab:0},loadout:[]});
function cleanCity(raw){const r=blank();r.roles=unique(raw?.roles,x=>roleIds.has(x),3);r.shiftAt=stamp(raw?.shiftAt);for(const id of EQUIPMENT){r.equipment[id]=MODES.includes(raw?.equipment?.[id])?raw.equipment[id]:'balanced';r.equipmentAt[id]=stamp(raw?.equipmentAt?.[id]);}r.loadout=unique(raw?.loadout,id=>stocked.has(id),LOADOUT_LIMIT);return r;}
export function cleanManagement(raw){const cities={},equipped=new Set();for(const id of CITY_IDS){const v=raw?.cities?.[id];if(!v||typeof v!=='object')continue;const r=cleanCity(v);r.loadout=r.loadout.filter(id=>!equipped.has(id));for(const p of r.loadout)equipped.add(p);cities[id]=r;}return {version:1,cities};}
export function ensureManagement(s){if(!s.management)s.management=cleanManagement();s.management.cities??={};return s.management;}
function row(s,id=city(s)){return ensureManagement(s).cities[id]??=blank();}
function current(s,id=city(s)){return s.management?.cities?.[id]||blank();}
function active(s){return s.rulesRevision===3;}
export const managementUnlocked=s=>active(s)&&s.levels.cow>=1&&!tutorialStep(s);
export function shiftCapacity(s){return Math.max(0,Math.min(3,Number.isInteger(s.levels.staff)?s.levels.staff:0));}
export function roleEligible(s,id){const r=shiftRoles.find(r=>r.id===id);return !!r&&managementUnlocked(s)&&shiftCapacity(s)>0&&(s.levels[r.requires]||0)>0;}
export function activeRoles(s){if(!active(s))return [];return unique(current(s).roles,id=>roleEligible(s,id),shiftCapacity(s));}
export function setShift(s,roles,now=Date.now()){
 if(!managementUnlocked(s)||!Array.isArray(roles)||roles.length>shiftCapacity(s)||roles.some(id=>!roleEligible(s,id))||new Set(roles).size!==roles.length)return false;
 const r=row(s);if(r.roles.length===roles.length&&r.roles.every(id=>roles.includes(id)))return false;
 if(r.shiftAt&&now-r.shiftAt<SHIFT_LOCK_MS)return false;r.roles=[...roles];r.shiftAt=now;recordCommand('setShift',[[...roles]]);return true;
}
export function managementTime(s,kind){
 const roles=activeRoles(s);
 return kind==='milking'&&roles.includes('milking')?.94:kind==='care'&&roles.includes('care')?.90:kind==='dispatch'&&roles.includes('logistics')?.90:1;
}
export function equipmentMode(s,id,cityId=city(s)){
 if(!active(s)||!EQUIPMENT.includes(id)||(s.levels[id]||0)<2)return 'balanced';const mode=current(s,cityId).equipment?.[id];return MODES.includes(mode)?mode:'balanced';
}
export const equipmentMultiplier=(s,id,what='time',cityId=city(s))=>equipmentModes[equipmentMode(s,id,cityId)][what==='capacity'?'capacity':'time'];
// The optional cityId makes old/inactive farm restore safe when passing the
// farm's own levels and the top-level management record.
export function managementTankCapacity(s,cityId=city(s)){return Math.floor((100+150*(s.levels.cooler||0))*equipmentMultiplier(s,'cooler','capacity',cityId));}
export function managementLabCapacity(s,base,cityId=city(s)){return Math.max(1,Math.floor(base*equipmentMultiplier(s,'lab','capacity',cityId)));}
export function canConfigure(s,id,mode,now=Date.now()){
 if(!managementUnlocked(s)||!EQUIPMENT.includes(id)||!MODES.includes(mode)||(s.levels[id]||0)<2)return {ok:false,reason:'Сначала улучши оборудование до 2 уровня'};
 const r=current(s),p=s.production||{};
 if(equipmentMode(s,id)===mode)return {ok:false,reason:'Этот режим уже активен'};
 if(r.equipmentAt[id]&&now-r.equipmentAt[id]<CONFIG_LOCK_MS)return {ok:false,reason:'Следующая настройка через '+Math.ceil((CONFIG_LOCK_MS-(now-r.equipmentAt[id]))/1000)+' с'};
 if(id==='cooler'){
  if((p.cooling||0)>0||(p.coolingLeft||0)>0)return {ok:false,reason:'Дождись завершения охлаждения'};
  const newCap=Math.floor((100+150*(s.levels.cooler||0))*equipmentModes[mode].capacity);
  const total=(s.milk||0)+(p.raw||0)+(p.cooled||0)+(p.cooling||0)+(p.lab?.litres||0);
  if(total>newCap)return {ok:false,reason:'Освободи не менее '+Math.ceil(total-newCap)+' л перед сменой режима'};
 }else if(p.lab)return {ok:false,reason:'Дождись завершения текущего анализа'};
 return {ok:true,reason:''};
}
export function configureEquipment(s,id,mode,now=Date.now()){
 if(!canConfigure(s,id,mode,now).ok)return false;const r=row(s);r.equipment[id]=mode;r.equipmentAt[id]=now;recordCommand('configureEquipment',[id,mode]);return true;
}
// Product loadouts do not change the existing permanent book bonuses. They
// make a chosen owned product useful in the corresponding live scenario.
// A product already equipped at another farm must be unequipped there first.
function otherCity(s,id){return CITY_IDS.find(c=>c!==city(s)&&s.management?.cities?.[c]?.loadout?.includes(id))||null;}
const owned=(s,id)=>stocked.has(id)&&!!s.campaign?.owned?.includes(id);
const effectKinds={
 care:['care','careSpeed','careCost','feed','water','penCost','barnCost'],
 milking:['yield','cycle','milkerCost','staffCost'],
 lab:['lab','batch','testDiscount','academy'],
 logistics:['orders','rawOrders','chilled','raw','sale','orderRefresh','cooling','coolerCost'],
 housekeeping:['territoryCost','daily','xp']
};
export function loadoutKind(id){const p=productById(id);return Object.keys(effectKinds).find(k=>effectKinds[k].includes(p?.effect))||'housekeeping';}
export function activeLoadout(s){if(!active(s))return [];return unique(current(s).loadout,id=>owned(s,id)&&!otherCity(s,id),LOADOUT_LIMIT);}
export function setLoadout(s,ids){
 if(!managementUnlocked(s)||!Array.isArray(ids)||ids.length>LOADOUT_LIMIT||new Set(ids).size!==ids.length||ids.some(id=>!owned(s,id)||otherCity(s,id)))return false;
 const r=row(s);if(r.loadout.length===ids.length&&r.loadout.every(id=>ids.includes(id)))return false;r.loadout=[...ids];recordCommand('setLoadout',[[...ids]]);return true;
}
export function managementScenarioBonus(s,kind,productId=null){
 const ids=activeLoadout(s);if(productId&&ids.includes(productId))return .08;
 const n=ids.filter(id=>loadoutKind(id)===kind).length;return Math.min(.06,n*.035);
}
export function managementOptions(s,now=Date.now()){
 const r=current(s),roles=activeRoles(s),chosen=activeLoadout(s);
 const equipment=Object.fromEntries(EQUIPMENT.map(id=>[id,{level:s.levels[id]||0,mode:equipmentMode(s,id),options:MODES.map(mode=>({id:mode,...equipmentModes[mode],...canConfigure(s,id,mode,now)}))}]));
 const products=shopProducts.filter(p=>!p.consumable&&owned(s,p.id)).map(p=>({id:p.id,name:p.name,group:p.group,photo:p.photo||'',image:p.image||'',kind:loadoutKind(p.id),selected:chosen.includes(p.id),assignedCity:otherCity(s,p.id),benefit:'До +8% за подходящее игровое событие'}));
 return {unlocked:managementUnlocked(s),workers:s.levels.staff||0,shiftCapacity:shiftCapacity(s),shiftWait:r.shiftAt?Math.max(0,Math.ceil((r.shiftAt+SHIFT_LOCK_MS-now)/1000)):0,roles:shiftRoles.map(x=>({...x,eligible:roleEligible(s,x.id),selected:roles.includes(x.id)})),equipment,loadout:chosen,loadoutLimit:LOADOUT_LIMIT,products};
}
