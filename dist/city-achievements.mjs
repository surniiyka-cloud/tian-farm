import {recordCommand} from './command-capture.mjs?v=241';
// Local awards use only the selected farm's actual progress, never network-wide
// totals. The number of regional missions rises by two per city.
import {cityFactor,cityHerdLimit} from './farm-rules.mjs?v=2421';
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
const nice=n=>Math.ceil(n/10)*10;
const levelOf=levels=>1+Math.floor(Object.values(levels||{}).reduce((a,v)=>a+num(v),0)/3);
const russian=n=>new Intl.NumberFormat('ru-RU').format(n);
const definitionsCache=new Map();
export function cityAwardDefinitions(index){
 const c=Math.min(19,Math.max(0,Math.floor(index)||0)),scale=cityFactor(c);
 if(definitionsCache.has(c))return definitionsCache.get(c);
 const rows=[];
 const a=(key,group,name,desc,icon,metric,goal,reward,minLevel=1)=>rows.push({key,group,name,desc,icon,metric,goal,reward:Math.max(5,nice(reward*scale)),minLevel});
 const lvl=(id)=>'levels.'+id;
 a('first-cow','Ферма','Новое хозяйство','Купи первую корову в этом городе','cow',lvl('cow'),1,10);
 a('farm-2','Ферма','Уверенный старт','Достигни 2-го уровня этой фермы','leaf','farmLevel',2,20);
 const herd=Math.min(cityHerdLimit(c),3+Math.floor(c/3));
 a('herd','Ферма','Дружное стадо','Собери '+herd+' коров на этой ферме','cow',lvl('cow'),herd,45);
 a('barn','Ферма','Тёплый коровник','Построй коровник в этом городе','store',lvl('barn'),1,30);
 a('pen','Ферма','Больше пространства','Расширь загон в этом городе','leaf',lvl('pen'),1,35);
 a('milker','Производство','Ритм фермы','Установи доильное оборудование','milk',lvl('milker'),1,50);
 a('cooler','Производство','Свежая партия','Построй охладитель','snow',lvl('cooler'),1,55);
 a('orders','Продажи','Первые покупатели','Выполни первый заказ именно здесь','box','orders',1,20);
 const revenue=nice(400*scale);
 a('revenue','Продажи','Своя выручка','Заработай '+russian(revenue)+' монет на продажах здесь','coin','revenue',revenue,35);
 const milk=100+50*c,cycles=10+2*c;
 a('milk','Производство','Молочная партия','Собери '+russian(milk)+' л молока на этой ферме','milk','totalMilk',milk,30);
 a('cycles','Производство','Рабочий день','Заверши '+cycles+' циклов дойки здесь','milk','cycles',cycles,35);
 a('feeder','Ферма','Сытное стадо','Улучши кормушку','leaf',lvl('feeder'),1,15);
 a('drinker','Ферма','Чистая вода','Улучши поилку','snow',lvl('drinker'),1,15,2);
 a('territory','Ферма','Уютный двор','Облагородь территорию','leaf',lvl('territory'),1,30,2);
 a('staff','Ферма','Своя команда','Найми местного работника','cow',lvl('staff'),1,90,3);
 a('care','Производство','Уход без суеты','Запусти автоматический уход','leaf',lvl('care'),1,120,4);
 a('lab','Лаборатория','Своя лаборатория','Построй лабораторию','lab',lvl('lab'),1,65,3);
 a('analysis','Лаборатория','Первый анализ','Заверши игровой анализ в этом городе','lab','released',1,35,3);
 const builds=[['cow','Стадо','cow'],['barn','Коровник','store'],['milker','Доильная станция','milk'],['cooler','Охлаждение','snow'],['feeder','Кормушка','leaf'],['drinker','Поилка','snow'],['territory','Территория','leaf'],['pen','Загон','leaf'],['lab','Лаборатория','lab'],['care','Автоматический уход','leaf']];
 for(let i=1;i<=c;i++){
   const [id,name,icon]=builds[(i-1)%builds.length],tier=3+Math.floor((i-1)/builds.length)*2,goal=id==='cow'?Math.min(cityHerdLimit(c),herd+tier):id==='pen'?Math.min(Math.floor((cityHerdLimit(c)-2)/2),tier):tier;
   const unlock=2+Math.floor(i/2);
   a('development-'+i,'Развитие города',name+' · этап '+(Math.floor((i-1)/builds.length)+1),'Достигни '+goal+' уровня улучшения в этом городе',icon,lvl(id),goal,45+i*6,unlock);
   const v=i%4;
   if(v===1){const n=4+i*2;a('commerce-'+i,'Продажи','Контракты · '+i,'Выполни '+n+' местных заказов','box','orders',n,40+i*7,unlock);}
   else if(v===2){const n=nice((500+i*350)*scale);a('commerce-'+i,'Продажи','Торговый оборот · '+i,'Получи '+russian(n)+' монет местной выручки','coin','revenue',n,50+i*7,unlock);}
   else if(v===3){const n=300+i*150;a('commerce-'+i,'Производство','Молочный объём · '+i,'Собери '+russian(n)+' л молока в этом городе','milk','totalMilk',n,35+i*6,unlock);}
   else{const n=2+i;a('commerce-'+i,'Лаборатория','Проверенное качество · '+i,'Заверши '+n+' игровых анализов здесь','lab','released',n,45+i*7,unlock);}
 }
 definitionsCache.set(c,rows);return rows;
}
export function cleanCityClaims(raw,index){const allowed=new Set(cityAwardDefinitions(index).map(a=>a.key));return Array.isArray(raw)?[...new Set(raw.filter(k=>allowed.has(k)))]:[];}
export function cityAchievements(s,city=s.network?.active){
 const n=s.network,index=n?.unlocked?.indexOf(city)??-1;if(index<0)return [];
 const farm=city===n.active?s:n.farms?.[city];if(!farm)return [];
 const local={...farm.production,levels:farm.levels,farmLevel:levelOf(farm.levels),orders:n.orders?.[city],revenue:n.revenue?.[city]};
 const claimed=new Set(cleanCityClaims(n.cityAwards?.[city],index));
 return cityAwardDefinitions(index).map(d=>{const [key,field]=d.metric.split('.'),value=num(field?local[key]?.[field]:local[key]),got=claimed.has(d.key),unlocked=local.farmLevel>=d.minLevel||got;return {...d,id:'city:'+city+':'+d.key,n:value,claimed:got,unlocked,ready:unlocked&&!got&&value>=d.goal};});
}
export function claimCityAchievement(s,id){recordCommand('claimCityAchievement',[id]);
 const match=/^city:([a-z]+):([a-z0-9-]+)$/.exec(id);if(!match)return 0;
 const [,city,key]=match,m=cityAchievements(s,city).find(a=>a.key===key);if(!m?.ready)return 0;
 const n=s.network;n.cityAwards??={};n.cityAwards[city]=cleanCityClaims(n.cityAwards[city],n.unlocked.indexOf(city));n.cityAwards[city].push(key);
 s.money+=m.reward;s.earned+=m.reward;return m.reward;
}
