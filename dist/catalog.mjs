import {knowledgeProducts} from './catalog-data.mjs?v=241';
import {cityPrice} from './farm-rules.mjs?v=2421';
export const baseProducts=[
 {id:'fly',name:'Липучка для мух TIAN',group:'Дезинсекция',desc:'Ловушка для летающих насекомых в помещениях.',cost:40,level:1,rep:1,effect:'care',bonus:4,benefit:'Открывает испытание «Чистый коровник»',image:'fly'},
 {id:'marker',name:'Маркер ANKAR',group:'Стадо',desc:'Цветная маркировка и идентификация животных.',cost:75,level:1,rep:1,effect:'orders',bonus:3,image:'marker'},
 {id:'test',name:'4Sensor BSCT',group:'Лаборатория',desc:'Экспресс-тест для четырёх групп антибиотиков в молоке.',cost:220,level:2,rep:2,effect:'premium',bonus:5,consumable:true,benefit:'10 игровых проверок',image:'4sensor'},
 {id:'spray',name:'Аэрозоль ANKAR',group:'Стадо',desc:'Маркировочная краска в форме аэрозоля.',cost:210,level:2,rep:2,effect:'sale',bonus:7,image:'spray'},
 {id:'ekomilk',name:'EKOMILK-120',group:'Лаборатория',desc:'Ультразвуковой анализатор состава молока, 6 параметров.',cost:450,level:3,rep:3,effect:'lab',bonus:8,image:'ekomilk'},
 {id:'scan',name:'EKOMILK-Skan',group:'Лаборатория',desc:'Анализатор соматических клеток в молоке.',cost:700,level:4,rep:3,effect:'batch',bonus:60,image:'scan'},
];
const showcaseExtras=[
 ['kb-55a21ca2b5f9','sale',7,210,2],
 ['kb-7f7044b3ec0d','cycle',12,320,3],
 ['kb-939cb6479eb4','cooling',18,850,5],
 ['kb-fe4d34315234','yield',10,570,4],
 // Selected real products from the owner's knowledge book; each adds a
 // distinct fictional game mechanic rather than another duplicate variant.
 ['kb-3653da3fd1d5','careSpeed',12,380,3],
 ['kb-e945e541f1bc','xp',15,95,1],
 ['kb-bef51ffdcb68','orderRefresh',18,185,2],
 ['kb-73c27e134266','raw',7,265,3],
 ['kb-2942be1bac59','daily',10,145,2],
 ['kb-60e1082571ae','milkerCost',8,165,2],
 ['kb-d46b5f155d79','chilled',8,395,3],
 ['kb-25aab1567f3a','penCost',10,920,5],
 ['kb-7ed9f670667d','careCost',10,240,2],
 ['kb-f54e0e278198','coolerCost',12,310,3],
 ['kb-f1c621a2a9f2','staffCost',12,410,3],
 ['kb-ba4f855fc2b0','feed',12,350,3],
 ['kb-718d7ccdfd25','water',15,420,3],
 ['kb-a401d68230cc','testDiscount',20,960,6],
 ['kb-9d49a32ead9c','rawOrders',12,1050,5],
 ['kb-2a8dad232bd6','academy',15,680,4],
 ['kb-19b7a7162716','barnCost',10,490,4],
 ['kb-b47f01ffec2a','territoryCost',8,275,2],

].map(([id,effect,bonus,cost,level])=>({...knowledgeProducts.find(p=>p.id===id),effect,bonus,cost,level,photo:'./products/kb/'+id+'.webp'}));
const extraById=new Map(showcaseExtras.map(p=>[p.id,p]));
export const products=[...baseProducts,...knowledgeProducts.map(p=>extraById.get(p.id)||p)];
// The shop carries one deliberately chosen item per gameplay function. Legacy
// catalog IDs are still retained for existing collections and academy cases.
export const shopProducts=[...baseProducts.filter(p=>p.id!=='spray'),...showcaseExtras].filter(p=>p.photo||p.image).sort((a,b)=>a.cost-b.cost);
const map=new Map(products.map(p=>[p.id,p]));export const productById=id=>map.get(id);
export const productPrice=(s,p)=>Math.ceil(cityPrice(s,p.cost)*(s.rulesRevision===3&&p.id==='test'?1-bookBonuses(s).testDiscount:1));
export const effectNames={careSpeed:'Интервал автоухода',xp:'Опыт за работу',orderRefresh:'Скорость замены заказа',raw:'Цена свежего молока',daily:'Награда за ежедневные дела',milkerCost:'Стоимость доения',chilled:'Цена охлаждённого молока',penCost:'Стоимость расширения загона',careCost:'Стоимость автоухода',coolerCost:'Стоимость охладителя',staffCost:'Стоимость найма',feed:'Расход корма',water:'Расход воды',testDiscount:'Стоимость игровых тестов',rawOrders:'Награда за обычные заказы',academy:'Награда за Академию',barnCost:'Стоимость коровника',territoryCost:'Стоимость благоустройства',sale:'Выручка',cycle:'Скорость производства',care:'Экономия ухода',lab:'Скорость игровых анализов',premium:'Цена проверенного молока',orders:'Награда за заказы',rep:'Репутация',batch:'Вместимость партии анализа',cooling:'Скорость охлаждения',yield:'Объём надоя'};
export const bonusLabel=p=>p.consumable?'Набор · 10 игровых проверок':p.effect==='batch'?`+${p.bonus} л к партии анализа`:p.effect==='rep'?`+${p.rep} репутации`:`${p.effect.endsWith('Cost')||['feed','water','testDiscount','careSpeed'].includes(p.effect)?'−':'+'}${p.bonus}% · ${effectNames[p.effect]||'Игровой бонус'}`;
const limits={careSpeed:30,xp:30,orderRefresh:35,raw:20,daily:25,milkerCost:20,chilled:20,penCost:20,careCost:20,coolerCost:20,staffCost:20,feed:30,water:30,testDiscount:25,rawOrders:25,academy:30,barnCost:20,territoryCost:20,sale:35,cycle:32,care:45,lab:40,premium:35,orders:40,rep:0,batch:60,cooling:30,yield:20};
export function bookBonuses(s){const out=Object.fromEntries(Object.keys(limits).filter(k=>k!=='rep').map(k=>[k,0]));if(s.rulesRevision!==3)return out;for(const id of s.campaign?.owned||[]){if(id==='test')continue;const p=map.get(id);if(p&&p.effect!=='rep'&&p.effect in out)out[p.effect]=Math.min(limits[p.effect],out[p.effect]+(p.bonus||0));}for(const k in out)if(k!=='batch')out[k]/=100;return out;}
