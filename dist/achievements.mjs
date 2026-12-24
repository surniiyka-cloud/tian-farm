import {recordCommand} from './command-capture.mjs?v=241';
// Lifetime awards are separate from rotating daily tasks and from the retired
// story chapters. Each coin reward is granted exactly once and persists.
const N=v=>Number.isFinite(v)?Math.max(0,v):0;
const maxLevel=(s,k)=>Math.max(N(s.levels?.[k]),...Object.values(s.network?.farms||{}).map(f=>N(f.levels?.[k])));
const sumLevel=(s,k)=>N(s.levels?.[k])+Object.values(s.network?.farms||{}).reduce((a,f)=>a+N(f.levels?.[k]),0);
const totalLevels=s=>Object.values(s.levels||{}).reduce((a,v)=>a+N(v),0)+Object.values(s.network?.farms||{}).reduce((a,f)=>a+Object.values(f.levels||{}).reduce((b,v)=>b+N(v),0),0);
const totalProduction=(s,k)=>N(s.production?.[k])+Object.values(s.network?.farms||{}).reduce((a,f)=>a+N(f.production?.[k]),0);
const owned=s=>s.campaign?.owned?.length||0,cities=s=>s.network?.unlocked?.length||1,stats=(s,k)=>N(s.campaign?.stats?.[k]),actualRevenue=s=>Object.values(s.network?.revenue||{}).reduce((a,v)=>a+N(v),0);
const a=(id,group,name,desc,icon,goal,reward,progress)=>({id,group,name,desc,icon,goal,reward,progress});
export const achievementDefinitions=[
 a('cow-first','Ферма','Первая бурёнка','Купи первую корову','cow',1,35,s=>sumLevel(s,'cow')),
 a('farm-level2','Ферма','Первое хозяйство','Достигни 2-го уровня одной фермы','leaf',2,80,s=>Math.max(1+Math.floor(Object.values(s.levels||{}).reduce((a,v)=>a+N(v),0)/3),...Object.values(s.network?.farms||{}).map(f=>1+Math.floor(Object.values(f.levels||{}).reduce((a,v)=>a+N(v),0)/3)))),
 a('cow-3','Ферма','Дружное стадо','Собери 3 коровы на одной ферме','cow',3,90,s=>maxLevel(s,'cow')),
 a('cow-5','Ферма','Пять бурёнок','Собери 5 коров на одной ферме','cow',5,180,s=>maxLevel(s,'cow')),
 a('cow-10','Ферма','Большое стадо','Собери 10 коров на одной ферме','cow',10,500,s=>maxLevel(s,'cow')),
 a('cow-total20','Ферма','Молочное хозяйство','Собери 20 коров во всех городах','cow',20,900,s=>sumLevel(s,'cow')),
 a('cow-total50','Ферма','Пять десятков','Собери 50 коров во всех городах','cow',50,2400,s=>sumLevel(s,'cow')),
 a('cow-total100','Ферма','Сотня бурёнок','Собери 100 коров во всех городах','cow',100,5000,s=>sumLevel(s,'cow')),
 a('barn-first','Ферма','Тёплый дом','Построй коровник','store',1,90,s=>maxLevel(s,'barn')),
 a('barn-8','Ферма','Новый коровник','Улучши коровник до 8 уровня','store',8,750,s=>maxLevel(s,'barn')),
 a('pen-1','Ферма','Простор для стада','Расширь загон впервые','leaf',1,100,s=>maxLevel(s,'pen')),
 a('pen-4','Ферма','Просторный загон','Расширь загон до 4 уровня','leaf',4,450,s=>maxLevel(s,'pen')),
 a('staff-first','Ферма','Своя команда','Найми работника','cow',1,250,s=>maxLevel(s,'staff')),
 a('care-first','Ферма','Уход без суеты','Открой автоматический уход','leaf',1,400,s=>maxLevel(s,'care')),
 a('care-5','Ферма','Умный уход','Улучши уход до 5 уровня','leaf',5,1400,s=>maxLevel(s,'care')),
 a('territory-4','Ферма','Уютный двор','Улучши территорию до 4 уровня','leaf',4,450,s=>maxLevel(s,'territory')),
 a('feeder-4','Ферма','Полная кормушка','Улучши кормушку до 4 уровня','leaf',4,250,s=>maxLevel(s,'feeder')),
 a('drinker-4','Ферма','Свежая вода','Улучши поилку до 4 уровня','snow',4,250,s=>maxLevel(s,'drinker')),
 a('upgrades-12','Ферма','Уверенный старт','Сделай 12 улучшений по всей сети','leaf',12,180,totalLevels),
 a('upgrades-50','Ферма','Строитель','Сделай 50 улучшений по всей сети','leaf',50,900,totalLevels),
 a('upgrades-150','Ферма','Промышленный масштаб','Сделай 150 улучшений по всей сети','store',150,3000,totalLevels),
 a('milk-10','Производство','Первое молоко','Собери 10 л молока','milk',10,20,s=>N(s.collected)),
 a('milk-100','Производство','Первый бидон','Собери 100 л молока','milk',100,70,s=>N(s.collected)),
 a('milk-1000','Производство','Молочная тысяча','Собери 1 000 л молока','milk',1000,350,s=>N(s.collected)),
 a('milk-10000','Производство','Молочная река','Собери 10 000 л молока','milk',10000,1600,s=>N(s.collected)),
 a('milk-50000','Производство','Большой завод','Собери 50 000 л молока','milk',50000,5000,s=>N(s.collected)),
 a('cycle-25','Производство','Утренний надой','Заверши 25 циклов дойки','milk',25,120,s=>N(s.taps)),
 a('cycle-100','Производство','Ритм фермы','Заверши 100 циклов дойки','milk',100,400,s=>N(s.taps)),
 a('cycle-500','Производство','Без остановки','Заверши 500 циклов дойки','milk',500,1800,s=>N(s.taps)),
 a('milker-first','Производство','Автодоение','Купи автоматическое доение','milk',1,120,s=>maxLevel(s,'milker')),
 a('cool-first','Производство','Холодная свежесть','Купи охладитель','snow',1,150,s=>maxLevel(s,'cooler')),
 a('care-cycle25','Производство','Заботливая ферма','Заверши 25 циклов автоухода','leaf',25,550,s=>totalProduction(s,'careEvents')),
 a('lab-first','Лаборатория','Качество в приоритете','Построй лабораторию','lab',1,250,s=>maxLevel(s,'lab')),
 a('analyzer-first','Лаборатория','Своя техника','Купи первый анализатор','lab',1,200,s=>['ekomilk','scan'].filter(x=>s.campaign?.owned?.includes(x)).length),
 a('lab-1','Лаборатория','Первая проверка','Заверши игровой анализ партии','lab',1,120,s=>totalProduction(s,'released')),
 a('lab-10','Лаборатория','Лаборант','Заверши 10 игровых анализов','lab',10,420,s=>totalProduction(s,'released')),
 a('lab-50','Лаборатория','Знаток качества','Заверши 50 игровых анализов','lab',50,1800,s=>totalProduction(s,'released')),
 a('order-first','Продажи','Надёжный партнёр','Выполни первый заказ','box',1,50,s=>N(s.orders)),
 a('order-10','Продажи','Постоянные клиенты','Выполни 10 заказов','box',10,250,s=>N(s.orders)),
 a('order-50','Продажи','Молочный маршрут','Выполни 50 заказов','box',50,1000,s=>N(s.orders)),
 a('order-100','Продажи','Безупречный поставщик','Выполни 100 заказов','box',100,2500,s=>N(s.orders)),
 a('revenue-500','Продажи','Первые заработки','Получи 500 монет выручки от продаж','coin',500,100,actualRevenue),
 a('revenue-5000','Продажи','Успешное дело','Получи 5 000 монет выручки','coin',5000,450,actualRevenue),
 a('revenue-50000','Продажи','Крупный бизнес','Получи 50 000 монет выручки','coin',50000,2500,actualRevenue),
 a('revenue-500000','Продажи','Молочный магнат','Получи 500 000 монет выручки','coin',500000,12000,actualRevenue),
 a('products-2','ТИАН и Академия','Комплект от ТИАН','Купи 2 товара на складе','store',2,100,owned),
 a('products-5','ТИАН и Академия','Пять помощников','Купи 5 товаров на складе','store',5,230,owned),
 a('products-10','ТИАН и Академия','Хорошее оснащение','Купи 10 товаров на складе','store',10,550,owned),
 a('products-20','ТИАН и Академия','Сеть партнёров','Купи 20 товаров на складе','store',20,500,owned),
 a('products-27','ТИАН и Академия','Полный комплект','Купи 27 товаров ТИАН','cup',27,1500,owned),
 a('academy-1','ТИАН и Академия','Первый урок','Реши 1 задачу Академии','lab',1,80,s=>s.campaign?.advanced?.length||s.campaign?.solved?.length||0),
 a('academy-3','ТИАН и Академия','Знаток ассортимента','Реши 3 разные задачи Академии','lab',3,150,s=>s.campaign?.advanced?.length||s.campaign?.solved?.length||0),
 a('games-1','ТИАН и Академия','Чемпион испытаний','Получи награду за мини-игру','cup',1,100,s=>stats(s,'gamesWon')),
 a('games-10','ТИАН и Академия','Десять побед','Получи награды за 10 мини-игр','cup',10,650,s=>stats(s,'gamesWon')),
 a('daily-1','Ежедневные дела','Хороший день','Получи приз за все ежедневные дела','calendar',1,120,s=>stats(s,'dailyAll')),
 a('daily-7','Ежедневные дела','Неделя успеха','Заверши 7 полных дней заданий','calendar',7,900,s=>stats(s,'dailyAll')),
 a('daily-30','Ежедневные дела','Месяц дел','Заверши 30 полных дней заданий','calendar',30,5000,s=>stats(s,'dailyAll')),
 a('daily-20','Ежедневные дела','Без дела не сидим','Получи награду за 20 ежедневных дел','calendar',20,600,s=>stats(s,'dailyClaims')),
 a('city-2','Путь по России','Первый регион','Открой второй город','star',2,200,cities),
 a('city-5','Путь по России','Флагманская ферма','Открой 5 городов','star',5,1000,cities),
 a('city-10','Путь по России','Половина пути','Открой 10 городов','star',10,4000,cities),
 a('city-15','Путь по России','От края до края','Открой 15 городов','star',15,8000,cities),
 a('city-20','Путь по России','Дорога в Москву','Открой все 20 городов','cup',20,15000,cities),
 a('finish','Путь по России','Гордость ТИАН','Заверши финальную цель в Москве','cup',1,25000,s=>s.network?.finished?1:0),
];
const known=new Set(achievementDefinitions.map(x=>x.id));
const retired={start:'farm-level2',supply:'products-2',expert:'academy-3',route:'city-2',network:'products-20',master:'city-5'};
export function cleanAchievementClaims(raw,legacy=[]){return [...new Set([...(Array.isArray(raw)?raw:[]),...(Array.isArray(legacy)?legacy.map(k=>retired[k]).filter(Boolean):[])].filter(k=>known.has(k)))];}
export function cleanAwardStats(raw,daily){const r=raw||{},d=daily||{};return{dailyClaims:Math.floor(N(r.dailyClaims??(d.claimed||[]).filter(k=>k!=='all').length)),dailyAll:Math.floor(N(r.dailyAll??Number((d.claimed||[]).includes('all')))),gamesWon:Math.floor(N(r.gamesWon??((d.games||[]).length+(d.eventWon?1:0)))),careActions:Math.floor(N(r.careActions))};}
export function achievements(s){const claimed=new Set(cleanAchievementClaims(s.campaign?.achievements,s.campaign?.claimed));return achievementDefinitions.map(({progress,...d})=>{const n=Math.floor(N(progress(s))),got=claimed.has(d.id);return {...d,n,claimed:got,ready:!got&&n>=d.goal};});}
export function claimAchievement(s,id){recordCommand('claimAchievement',[id]);if(!s.campaign)return 0;const m=achievements(s).find(x=>x.id===id);if(!m?.ready)return 0;s.campaign.achievements=cleanAchievementClaims(s.campaign.achievements,s.campaign.claimed);s.campaign.achievements.push(id);s.money+=m.reward;s.earned+=m.reward;return m.reward;}
export function highestFarmLevel(s){const farms=[s.levels||{},...Object.values(s.network?.farms||{}).map(f=>f.levels||{})];return Math.max(1,...farms.map(l=>1+Math.floor(Object.values(l).reduce((a,v)=>a+N(v),0)/3)));}
export function featureUnlocked(s,id){const lv=highestFarmLevel(s),c=s.campaign||{};return id==='academy'?lv>=3||!!c.advanced?.length||!!c.solved?.length:id==='event'?lv>=5||N(c.stats?.gamesWon)>0:true;}
