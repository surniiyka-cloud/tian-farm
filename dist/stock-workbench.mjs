// The warehouse is a supply desk, not a second upgrade tree.
// Forecasts use exactly the economy's existing functions and never perform a
// purchase, write a save, or send an extra command.
import {shopProducts,productById,productPrice,bonusLabel,bookBonuses} from './catalog.mjs?v=2421';
import {productionSize,milkingCycle,autoCoolingTime,careInterval,labDuration,labCapacity,SENSOR_PACK_SIZE} from './production.mjs?v=2500';
import {economyPrice,marketUnitPrices,territoryBonus} from './economy.mjs?v=2500';
import {farmLevel} from './game.mjs?v=2500';
import {loadoutKind} from './farm-management.mjs?v=2500';

const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const n=(x,u='')=>nf.format(x)+(u?' '+u:'');
const metrics={
 yield:['Молока за надой','л',productionSize],
 cycle:['Время до надоя','с',milkingCycle],
 cooling:['Время охлаждения партии','с',autoCoolingTime],
 careSpeed:['Интервал автоухода','с',careInterval],
 lab:['Время проверки партии','с',labDuration],
 batch:['Объём одной проверки','л',labCapacity],
 testDiscount:['Набор 4Sensor','мон.',s=>productPrice(s,productById('test'))],
 ...Object.fromEntries(['milker','pen','care','cooler','staff','barn','territory'].map(k=>[k+'Cost',['Следующее улучшение','мон.',s=>economyPrice(s,k)]])),
 ...Object.fromEntries([['raw','raw'],['chilled','chilled'],['premium','certified'],['sale','raw']].map(([key,grade])=>[key,['Выручка за 100 л '+({raw:'свежего',chilled:'охлаждённого',certified:'проверенного'})[grade],'мон.',s=>{const b=bookBonuses(s);return Math.ceil(100*marketUnitPrices(s)[grade]*(1+b[grade==='certified'?'premium':grade])*(1+b.sale+territoryBonus(s)));}]]))
};
const destinations={
 care:['herd','К уходу'],careSpeed:['herd','К автоуходу'],yield:['herd','К надою'],cycle:['herd','К надою'],feed:['herd','К кормушке'],water:['herd','К поилке'],
 lab:['lab','В лабораторию'],batch:['lab','В лабораторию'],premium:['lab','В лабораторию'],testDiscount:['lab','В лабораторию'],
 cooling:['cooling','К охлаждению'],chilled:['cooling','К охлаждению'],raw:['farm','К продаже'],sale:['farm','К продаже'],orders:['orders','К заказам'],rawOrders:['orders','К заказам'],orderRefresh:['orders','К заказам'],
 xp:['life','К заданиям фермы'],daily:['daily','К заданиям дня'],academy:['academy','В Академию']
};
export function stockDestination(s,p){
 if(p.id==='test')return s.levels.lab?['lab','В лабораторию']:['upgrades','Построить лабораторию'];
 if(p.id==='fly')return ['event','Ловить мух'];
 if(p.effect.endsWith('Cost'))return ['upgrades','В развитие'];
 const [id,label]=destinations[p.effect]||['life','К делам фермы'];
 if((id==='lab'&&!s.levels.lab)||(id==='cooling'&&!s.levels.cooler))return ['upgrades',id==='lab'?'Построить лабораторию':'Построить охладитель'];
 return [id,label];
}
export function stockReadiness(s,p){
 if(p.id==='test'||['lab','batch','premium','testDiscount'].includes(p.effect))return s.levels.lab>0?'':'Нужна лаборатория';
 if(['cooling','chilled'].includes(p.effect))return s.levels.cooler>0?'':'Нужен охладитель';
 if(p.effect==='careSpeed')return s.levels.care>0?'':'Нужен автоматический уход';
 return '';
}
export function stockForecast(s,p){
 const owned=s.campaign?.owned||[];
 const active=owned.includes(p.id)&&!p.consumable;
 if(p.consumable){const count=s.production?.tests||0;return {label:'Запас игровых тестов',before:n(count,'шт.'),after:n(count+SENSOR_PACK_SIZE,'шт.'),active:false};}
 const metric=metrics[p.effect];if(!metric){const before=bookBonuses({...s,campaign:{...s.campaign,owned:owned.filter(id=>id!==p.id)}})[p.effect]||0,after=bookBonuses({...s,campaign:{...s.campaign,owned:[...owned.filter(id=>id!==p.id),p.id]}})[p.effect]||0;const sign=['care','feed','water','orderRefresh'].includes(p.effect)?'−':'+';return {label:'Игровое усиление',before:sign+n(before*100,'%'),after:sign+n(after*100,'%'),active};}
 const [label,unit,measure]=metric;
 const before={...s,campaign:{...s.campaign,owned:owned.filter(id=>id!==p.id)}};
 const after={...s,campaign:{...s.campaign,owned:[...before.campaign.owned,p.id]}};
 return {label,before:n(measure(before),unit),after:n(measure(after),unit),active};
}
export function stockRecommendation(s){
 const p=s.production||{},l=s.levels||{},owned=new Set(s.campaign?.owned||[]),level=farmLevel(s),eligible=q=>q.level<=level&&!owned.has(q.id)&&!stockReadiness(s,q);
 const avail=shopProducts.filter(q=>!q.consumable&&eligible(q)),cheap=q=>q.cost;
 if(l.lab&&p.tests<3)return {id:'test',title:'Пора пополнить тесты',detail:'4Sensor нужен, чтобы проверять партии молока и продавать их дороже.'};
 const priorities=p.feed<40||p.water<40?[p.feed<p.water?'feed':'water','care','careSpeed','yield']:p.raw>0&&l.cooler?['cooling','cycle','chilled','yield']:l.lab?['lab','batch','testDiscount','sale','yield']:['yield','cycle','sale','orders','care'];
 // Early on, give the player something to DO rather than ask to save for a later item.
 if(!owned.size&&level>=5&&eligible(productById('fly')))return {id:'fly',title:'Первое полезное приобретение',detail:'Липучка открывает испытание «Чистый коровник» с ежедневной наградой.'};
 const chosen=priorities.map(k=>avail.filter(q=>q.effect===k).sort((a,b)=>cheap(a)-cheap(b))[0]).find(q=>q&&productPrice(s,q)<=s.money)||avail.filter(q=>productPrice(s,q)<=s.money).sort((a,b)=>cheap(a)-cheap(b))[0]||priorities.map(k=>avail.find(q=>q.effect===k)).find(Boolean)||avail.sort((a,b)=>cheap(a)-cheap(b))[0];
 if(!chosen)return null;
 return {id:chosen.id,title:productPrice(s,chosen)<=s.money?'Полезно прямо сейчас':'Следующая цель снабжения',detail:stockForecast(s,chosen).label+' · '+bonusLabel(chosen)};
}
export function stockKitHint(id){
 return ({care:'Уход за стадом',milking:'Надой и события',lab:'Проверка качества',logistics:'Рейсы и поставки',housekeeping:'Дела хозяйства'})[loadoutKind(id)];
}
