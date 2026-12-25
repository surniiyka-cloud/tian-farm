import {managementTankCapacity} from './farm-management.mjs?v=2421';

import {investmentPlan,recordInvestment} from './upgrade-investments.mjs?v=2421';
import {upgradeRequirement,marketUnitPrices,territoryBonus} from './economy.mjs?v=2421';
import {productionSize,milkingCycle,autoCoolingTime,feederSaving,drinkerSaving,careInterval,labDuration,labCapacity} from './production.mjs?v=2421';
import {penCapacity,cityIndex,hasVisualTransition} from './farm-rules.mjs?v=2421';
import {landscapingProfile} from './landscape-upgrades.mjs?v=2421';
const n=v=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(v);
const v=(x,unit)=>n(x)+(unit?' '+unit:'');
const row=(label,before,after)=>({label,before,after,changed:before!==after});
const diff=(label,before,after,unit)=>row(label,v(before,unit),v(after,unit));
const percent=(label,before,after)=>diff(label,100*before,100*after,'%');
export const upgradeDescriptions={
 cow:'Больше коров — больше молока за один надой.',
 barn:'Повышает надой и открывает оборудование.',
 milker:'Автоматически собирает молоко; сокращает время между надоями.',
 cooler:'Охлаждает молоко, повышает его цену и увеличивает вместимость.',
 lab:'4Sensor проверяет молоко для более дорогих продаж.',
 pen:'Увеличивает вместимость загона и надой.',
 staff:'Работники помогают ферме и увеличивают надой.',
 care:'Работники автоматически пополняют корм и воду.',
 feeder:'Повышает надой и уменьшает расход корма.',
 drinker:'Вода расходуется медленнее; реже нужно пополнять поилку.',
 territory:'Украшает ферму и повышает выручку от продажи молока.'
};
// A pure forecast of the exact next investment. Never debit money, emit commands
// or modify any data in the player's save. Only the active investment row is copied.
export function projectUpgrade(s,id){
 const plan=investmentPlan(s,id),levels={...s.levels},city=plan.cityId;
 const clone={...s,levels,upgradeInvestments:{...s.upgradeInvestments,[city]:{...s.upgradeInvestments?.[city]}}};
 const complete=s.rulesRevision!==3||recordInvestment(clone,id,plan);
 if(complete)levels[id]=(levels[id]||0)+1;
 return {state:clone,plan,complete,visual:complete&&hasVisualTransition(id,s.levels[id]||0,levels[id],cityIndex(s))};
}
export function upgradeForecast(s,id){
 const description=upgradeDescriptions[id]||'',reason=upgradeRequirement(s,id);
 if(reason)return {description,reason,rows:[],note:'',visual:false};
 const {state:next,plan,complete,visual}=projectUpgrade(s,id),l=s.levels,L=next.levels,rows=[];
 const milk=()=>diff('Молоко за надой',productionSize(s),productionSize(next),'л');
 const push=r=>rows.push(r);
 let note='';
 switch(id){
 case 'cow':if(complete)push(diff('Коров в стаде',l.cow,L.cow,''));push(milk());if(!complete)note='Новая корова появится после финального платежа.';break;
 case 'barn':push(milk());if(!l.barn)note='Откроются автодоение и охладитель.';break;
 case 'milker':push(l.milker?diff('Время до надоя',milkingCycle(s),milkingCycle(next),'с'):row('Доение','Вручную','Авто · '+v(milkingCycle(next),'с')));push(milk());break;
 case 'cooler':push(l.cooler?diff('Вместимость',managementTankCapacity(s),managementTankCapacity(next),'л'):diff('Вместимость',100,managementTankCapacity(next),'л'));push(l.cooler?diff('Охлаждение партии',autoCoolingTime(s),autoCoolingTime(next),'с'):row('Охлаждение','Нет',v(autoCoolingTime(next),'с')));push(l.cooler?diff('Базовая цена охлаждённого',marketUnitPrices(s).chilled,marketUnitPrices(next).chilled,'мон./л'):diff('Базовая цена за литр',marketUnitPrices(s).raw,marketUnitPrices(next).chilled,'мон./л'));if(!complete)note='Объём бака увеличится после финального платежа.';break;
 case 'lab':push(l.lab?diff('Время проверки',labDuration(s),labDuration(next),'с'):row('Проверка 4Sensor','Нет',v(labDuration(next),'с')));push(l.lab?diff('Базовая цена проверенного',marketUnitPrices(s).certified,marketUnitPrices(next).certified,'мон./л'):diff('Базовая цена за литр',marketUnitPrices(s).chilled,marketUnitPrices(next).certified,'мон./л'));if(l.lab)push(diff('Объём проверки',labCapacity(s),labCapacity(next),'л'));else note='Для анализа нужен набор 4Sensor со склада.';break;
 case 'pen':push(diff('Мест для коров',penCapacity(l.pen),penCapacity(L.pen),''));push(milk());if(!complete)note='Ещё 2 места откроются после финального платежа.';break;
 case 'staff':if(complete)push(diff('Сотрудников',l.staff,L.staff,''));push(milk());if(!l.staff)note='Откроется автоматический уход.';else if(!complete)note='Новый работник появится после финального платежа.';break;
 case 'care':push(l.care?diff('Интервал ухода',careInterval(s),careInterval(next),'с'):row('Пополнение','Вручную','Авто · '+v(careInterval(next),'с')));break;
 case 'feeder':push(milk());push(percent('Экономия корма',feederSaving(s),feederSaving(next)));break;
 case 'drinker':push(percent('Экономия воды',drinkerSaving(s),drinkerSaving(next)));break;
 case 'territory':push(percent('Надбавка к продаже',territoryBonus(s),territoryBonus(next)));if(visual)note='Новый вид: '+landscapingProfile(L.territory).name+'.';else if(plan.next!==null)note='Новый вид после заполнения полосы.';break;
 }
 return {description,reason:'',rows,note,visual,complete,plan};
}
