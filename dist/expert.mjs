import {recordCommand} from './command-capture.mjs?v=241';
import {shopProducts,productById,productPrice} from './catalog.mjs?v=2421';
import {cityFactor,cityIndex} from './farm-rules.mjs?v=2421';
import {orderDay,nextOrderDay} from './order-board.mjs?v=2421';
import {addXP} from './farm-play.mjs?v=2421';
// Real product names and descriptions come from the supplied knowledge book.
// Situations and controls are fictional, intentionally not use instructions,
// test protocols, concentrations, health guidance or claims about effectiveness.
const cases=[
 ['fly','Гости в коровнике','Найди средство против летающих насекомых.','spots','Найди три силуэта мух на игровом плане.','Мухи','barn'],
 ['marker','Метки на стаде','Нужен цветной маркер для идентификации животных.','match','Сопоставь номера животных с карточкой.','Метка','cow'],
 ['kb-e945e541f1bc','Учёт поголовья','Найди визуальную ушную бирку для КРС.','match','Найди животных по номерам в ведомости.','Бирка','cow'],
 ['test','Контроль антибиотиков','Выбери экспресс-тест на четыре группы антибиотиков в молоке.','timing','Останови индикатор в зелёной зоне трижды. Это игровая тренировка, не результат теста.','Образец','lab'],
 ['kb-2942be1bac59','Расходники для доения','Выбери однослойную бумагу для вымени.','match','Собери виртуальные комплекты расходников для трёх коров.','Комплект','milker'],
 ['kb-60e1082571ae','Инвентарь доильного зала','Найди стаканчик NON-RETURN для обработки вымени.','sort','Распредели пустые виртуальные карточки инвентаря по совпадающим символам.','Инвентарь','milker'],
 ['kb-bef51ffdcb68','Цветные ошейники','Выбери маркировочный ошейник TIAN.','match','Сопоставь цветные карточки с номерами коров.','Ошейник','cow'],
 ['kb-55a21ca2b5f9','Подготовка доильного зала','Найди пенное средство, предназначенное для этапа до доения.','sort','Разложи карточки игровой смены по отмеченным ячейкам.','Смена','milker'],
 ['kb-7ed9f670667d','Чистый проход','Нужна щётка, предназначенная для подметания пола.','spots','Убери три отметки мусора на игровые площадки.','Проход','barn'],
 ['kb-73c27e134266','После доения','Найди плёнкообразующее средство TIAN JOD.','sort','Разложи символы завершённой игровой смены по ячейкам.','Смена','milker'],
 ['kb-b47f01ffec2a','Вход в хозяйство','Выбери дезинфекционный коврик.','spots','Отметь три входные зоны на условном плане.','Вход','barn'],
 ['kb-f54e0e278198','Инвентарь для танка','Найди щётку, предназначенную для молочных ёмкостей.','spots','Найди три условные отметки на схеме ёмкости.','Ёмкость','cooler'],
 ['kb-7f7044b3ec0d','Комплект сотрудника','Найди усиленные защитные перчатки HIGHRISK ANKAR.','sort','Разложи игровые комплекты по одинаковым пиктограммам.','Комплект','staff'],
 ['kb-ba4f855fc2b0','Кормление молодняка','Найди длинную навесную кормушку.','match','Собери карточки кормления по номерам секций.','Секция','cow'],
 ['kb-3653da3fd1d5','Инвентарь против насекомых','Выбери электрический уничтожитель насекомых ANKAR GC1-60.','spots','Найди три значка насекомых на плане.','Мухи','barn'],
 ['kb-d46b5f155d79','Внимание к температуре','Нужен электронный термометр ANKAR.','timing','Останови значок в зелёной зоне игрового индикатора.','Контроль','cooler'],
 ['kb-f1c621a2a9f2','Фирменная рабочая одежда','Найди фартук с нарукавниками и логотипом TIAN-Трейд.','sort','Подбери три комплекта экипировки по символам.','Комплект','staff'],
 ['kb-718d7ccdfd25','Поение молодняка','Найди индивидуальную поилку для коров и телят.','match','Сопоставь поилки с номерами секций.','Секция','cow'],
 ['ekomilk','Состав молока','Выбери ультразвуковой анализатор состава молока EKOMILK-120.','timing','Трижды поймай зелёную игровую зону для карточек образцов.','Образец','lab'],
 ['kb-19b7a7162716','Инвентарь для молодняка','Найди инфракрасную лампу ANKAR.','sort','Собери три условных карточки оборудования по символам.','Комплект','barn'],
 ['kb-fe4d34315234','Выпойка телят','Найди ведро-поилку для телят ANKAR.','match','Сопоставь карточки секций с номерами в ведомости.','Секция','cow'],
 ['kb-2a8dad232bd6','Знакомство с рефрактометром','Выбери оптический измеритель молозива.','timing','Останови указатель в игровых цветовых зонах, без реальных показаний.','Образец','lab'],
 ['scan','Соматические клетки','Найди EKOMILK-Skan — анализатор соматических клеток молока.','timing','Трижды поймай зелёную зону игровой панели.','Образец','lab'],
 ['kb-939cb6479eb4','Ассортимент для мойки','Найди кислотное беспенное моющее средство ANKAR-SUPERACID-HW.','sort','Сопоставь условные карточки инвентаря, не выполняя реальных процедур.','Инвентарь','cooler'],
 ['kb-25aab1567f3a','Комфорт стада','Найди щётку-чесалку TEXAS для крупного рогатого скота.','spots','Отметь три игровые зоны отдыха животных.','Зона','cow'],
 ['kb-a401d68230cc','Знакомство с GARANT','Найди набор тестов GARANT 20-in-1.','timing','Останови индикатор в зелёной зоне на трёх игровых карточках.','Образец','lab'],
 ['kb-9d49a32ead9c','Учёт надоя','Найди молокомер-пробоотборник WAIKATO.','timing','Поймай зелёную зону на трёх виртуальных карточках надоя.','Надой','milker']
].map(([id,title,brief,mode,instruction,unit,target])=>({id,title,brief,mode,instruction,unit,target}));
export const expertCases=cases;
const byId=new Map(cases.map(c=>[c.id,c]));
const shopIds=new Set(shopProducts.map(p=>p.id));
export const caseById=id=>byId.get(id);
const dayInt=v=>Number.isSafeInteger(v)&&v>=0&&v<1e6?v:0;
const shuffle=(list,seed)=>{const a=[...list];let n=seed>>>0;for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const k=n%(i+1);[a[i],a[k]]=[a[k],a[i]];}return a;};
export function cleanExpert(raw){
 const cities={};
 for(const [key,value] of Object.entries(raw?.cities||{})){if(!/^[a-z]{3,15}$/.test(key)||!value||typeof value!=='object')continue;const ids=[...new Set((Array.isArray(value.ids)?value.ids:[]).filter(id=>byId.has(id)))].slice(0,3);cities[key]={day:dayInt(value.day),ids,done:ids.filter(id=>Array.isArray(value.done)&&value.done.includes(id))};}
 return {version:1,cities,learned:[...new Set((Array.isArray(raw?.learned)?raw.learned:[]).filter(id=>byId.has(id)))],total:Number.isSafeInteger(raw?.total)?Math.max(0,Math.min(1e6,raw.total)):0};
}
export function ensureExpert(s){return s.expert??=cleanExpert();}
const level=s=>1+Math.floor(Object.values(s.levels).reduce((a,b)=>a+b,0)/3);
export function expertAvailable(s){return s.rulesRevision===3&&s.levels.cow>0;}
export function expertVisit(s,now=Date.now()){
 if(!expertAvailable(s))return null;
 const e=ensureExpert(s),city=s.network?.active||'kirov',day=orderDay(now),region=cityIndex(s);
 let record=e.cities[city];if(!record||record.day<day||!record.ids.length){const pool=cases.filter(x=>productById(x.id)?.level<=level(s)&&shopIds.has(x.id)&&s.levels[x.target]>0),minimum=cases.filter(x=>productById(x.id)?.level<=level(s)&&shopIds.has(x.id));const eligible=pool.length>=3?pool:minimum;
 // Rotate towards undiscovered products first; keep today's selection fixed.
 const newIds=shuffle(eligible.filter(x=>!e.learned.includes(x.id)),day*97+region*389),known=shuffle(eligible.filter(x=>e.learned.includes(x.id)),day*121+region*467);
 record=e.cities[city]={day,ids:[...newIds,...known].slice(0,3).map(x=>x.id),done:[]};}
 const jobs=record.ids.map(id=>({...byId.get(id),product:productById(id),done:record.done.includes(id),owned:id==='test'?(s.production?.tests||0)>0:!!s.campaign?.owned?.includes(id),learned:e.learned.includes(id),reward:expertReward(s,id),options:expertOptions(id,day+region*1009)}));
 return{city,day:record.day,jobs,done:record.done.length,learned:e.learned.length,total:cases.length,next:nextOrderDay(now)};
}
export function expertReward(s,id){const p=productById(id);if(!p)return 0;return Math.ceil((32+p.level*16)*cityFactor(cityIndex(s))*((id==='test'?(s.production?.tests||0)>0:s.campaign?.owned?.includes(id))?1.2:1));}
export function expertOptions(id,seed){
 const p=productById(id);if(!p)return[];
 const options=shuffle(shopProducts.filter(q=>q.id!==id&&q.group!==p.group),seed+id.length*101).slice(0,2).map(q=>q.id);
 return shuffle([id,...options],seed+id.length*233);
}
export function createExpertRound(id,seed=1){const c=caseById(id);if(!c)return null;const arr=shuffle([0,1,2,3,4,5],seed+id.length*17),targets=arr.slice(0,3);return {id,selected:false,steps:0,targets,cleared:[],proof:[],mode:c.mode};}
export function selectExpertProduct(round,id){if(!round||round.selected||round.id!==id)return false;round.selected=true;return true;}
export function playExpertRound(round,choice){
 if(!round?.selected||round.steps>=3)return false;
 if(round.mode==='timing'){if(!Number.isFinite(choice)||choice<.38||choice>.64)return false;}
 else if(round.mode==='spots'){if(!round.targets.includes(choice)||round.cleared.includes(choice))return false;round.cleared.push(choice);}
 else{if(choice!==round.targets[round.steps])return false;round.cleared.push(choice);}
 round.proof??=[];round.proof.push(choice);round.steps++;return true;
}
export function completeExpert(s,round,now=Date.now()){recordCommand('completeExpert',[round?.id,round?.proof]);
 if(!round?.selected||round.steps!==3)return null;const v=expertVisit(s,now),job=v?.jobs.find(j=>j.id===round.id);if(!job||job.done||v.day!==orderDay(now))return null;
 const e=ensureExpert(s),first=!e.learned.includes(job.id);e.cities[v.city].done.push(job.id);if(first)e.learned.push(job.id);e.total++;
 const reward=job.reward+(first?Math.ceil(job.reward*.25):0);s.money+=reward;s.earned+=reward;addXP(s,6);if(s.campaign)s.campaign.rep+=2;
 return{reward,first,job,learned:e.learned.length};
}
export const expertProductImage=p=>p?.image?'./products/'+p.image+'.webp':p?.photo||'';
