import {cities,cityProgress,cityById} from './network.mjs?v=2421';
import {penCapacity} from './farm-rules.mjs?v=2421';
import {dailyOrderStatus} from './order-board.mjs?v=2421';
const labels={cow:'Коровы',barn:'Коровник',milker:'Автодоение',cooler:'Охладитель',staff:'Сотрудники',territory:'Благоустройство',care:'Автоуход'};
const fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
export function goalPlan(s,now=Date.now()){
 const network=s.network;if(!network)return {title:'Путь к Москве',text:'Начни с первой коровы',action:'map'};
 const count=network.unlocked.length,frontier=network.unlocked.at(-1),next=cities[count],target=next?next.name:'Москва',title='ПУТЬ К МОСКВЕ · '+count+' / '+cities.length;
 if(network.finished)return {title:'МОСКВА · 20 / 20',text:'Сеть ТИАН создана! Улучшай фермы и рейтинг.',action:'map'};
 if(network.active!==frontier)return {title,text:'Продолжи путь в городе '+cityById(frontier).name,action:'map'};
 const p=cityProgress(s,frontier);
 if(p.done)return {title,text:next?'Доступен новый город: '+target+' →':'Заверши головной комплекс ТИАН →',action:'map'};
 // First finish the most useful infrastructure, then revenue and daily deliveries.
 if(!s.levels.cow)return {title,text:target+': купи первую корову',action:'upgrades',id:'cow'};
 const need=p.requirements.find(x=>x.id==='barn'&&!x.done)||p.requirements.find(x=>x.id==='milker'&&!x.done)||p.requirements.find(x=>x.id==='cooler'&&!x.done)||p.requirements.find(x=>!x.done);
 if(need){
  if(need.id==='cow'&&s.levels.cow>=penCapacity(s.levels.pen))return {title,text:target+': расширь загон для стада',action:'upgrades',id:'pen'};
  return {title,text:target+': '+(labels[need.id]||need.name)+' '+need.current+' / '+need.needed,action:'upgrades',id:need.id};
 }
 if(p.upgrades<p.city.upgradeGoal)return {title,text:target+': улучшения '+p.upgrades+' / '+p.city.upgradeGoal,action:'upgrades'};
 if(p.orders<p.city.orderGoal&&dailyOrderStatus(s,now).remaining>0)return {title,text:target+': поставки '+p.orders+' / '+p.city.orderGoal,action:'orders'};
 if(p.revenue<p.city.revenueGoal)return {title,text:target+': выручка '+fmt(p.revenue)+' / '+fmt(p.city.revenueGoal),action:'farm'};
 if(p.orders<p.city.orderGoal)return {title,text:target+': поставки '+p.orders+' / '+p.city.orderGoal+' · завтра',action:'orders'};
 return {title,text:'Посмотри условия переезда',action:'map'};
}
