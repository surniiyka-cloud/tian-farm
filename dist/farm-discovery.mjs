// Persistent, non-monetary discoveries. Server validates the current date,
// active unlocked farm, existing world subjects and one-time album entries.
// Browser camera/mesh visibility is presentation; it is never trusted for money or XP.
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {cityIndex} from './farm-rules.mjs?v=2421';
const CITY_IDS=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];
export const photoSeasons=['winter','spring','summer','autumn'];
const seasonNames={winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'};
const species=['hare','fox','deer','squirrel'];
const knownSubjects=[...species,'cow','rare-cow','santa',...Array.from({length:6},(_,i)=>'farm-'+i)];
const captions={
 hare:{name:'Лесной заяц',hint:'Отыщи зайца у опушки леса.',emoji:'🐇',kind:'wildlife'},
 fox:{name:'Рыжая лисица',hint:'Посмотри, кто гуляет между деревьями.',emoji:'🦊',kind:'wildlife'},
 deer:{name:'Лесной олень',hint:'Поищи оленя на дальних лесных дорожках.',emoji:'🦌',kind:'wildlife'},
 squirrel:{name:'Белка',hint:'Маленькая гостья прячется у деревьев.',emoji:'🐿️',kind:'wildlife'},
 cow:{name:'Любимая бурёнка',hint:'Сними одну из коров своего стада.',emoji:'🐄',kind:'herd'},
 'rare-cow':{name:'Редкая бурёнка',hint:'Найди корову со знаком отличия в своём стаде.',emoji:'⭐',kind:'herd'},
 santa:{name:'Дед Мороз в гостях',hint:'Успей сфотографировать сани Деда Мороза до отъезда.',emoji:'🎅',kind:'season'},
};
const stages=['Начало хозяйства','Уютный въезд','Площадка отгрузки','Зона обслуживания','Молочный комплекс','Фирменная территория'];
const fairTypes=['new-year','spring','may','harvest'];
const dayAt=now=>Math.floor((now+3*3600000)/86400000);
const validDay=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;
const num=(n,max=100000)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
export function discoveryCalendar(now=Date.now()){
 const d=new Date(now+3*3600000),m=d.getUTCMonth()+1,day=d.getUTCDate(),year=d.getUTCFullYear(),season=m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';
 let fair=null;
 if(m===12&&day>=15||m===1&&day<=14)fair={key:(m===1?year-1:year)+'-new-year',kind:'new-year',name:'Новогодняя выставка',trophy:'Зимняя звезда',emoji:'🎄',end:'14 января'};
 else if(m===3&&day<=10)fair={key:year+'-spring',kind:'spring',name:'Весенняя выставка',trophy:'Весенний венок',emoji:'🌷',end:'10 марта'};
 else if(m===5&&day<=9)fair={key:year+'-may',kind:'may',name:'Майская ярмарка',trophy:'Цветущий двор',emoji:'🌼',end:'9 мая'};
 else if(m===9&&day>=15||m===10&&day<=15)fair={key:year+'-harvest',kind:'harvest',name:'Выставка урожая',trophy:'Золотой колос',emoji:'🌾',end:'15 октября'};
 return {day:dayAt(now),season,seasonName:seasonNames[season],fair};
}
export function cleanDiscovery(raw){
 const cities={};
 for(const c of CITY_IDS){
  const v=raw?.cities?.[c];if(!v||typeof v!=='object')continue;
  const photos={};for(const season of photoSeasons){
   const entries=v.photos?.[season];if(!entries||typeof entries!=='object')continue;
   const clean={};for(const subject of knownSubjects)if(validDay(entries[subject]))clean[subject]=entries[subject];
   if(Object.keys(clean).length)photos[season]=clean;
  }
  const fairs={};const keys=Object.keys(v.fairs||{}).filter(k=>/^20\d\d-(new-year|spring|may|harvest)$/.test(k)).sort().slice(-16);
  for(const key of keys){const tier=num(v.fairs[key],3);if(tier)fairs[key]=tier;}
  if(Object.keys(photos).length||Object.keys(fairs).length)cities[c]={photos,fairs};
 }
 return {version:1,cities};
}
export function ensureDiscovery(s){if(!s.discovery)s.discovery=cleanDiscovery();s.discovery.cities??={};return s.discovery;}
const city=s=>s.network?.active||'kirov';
function available(s){return s.rulesRevision===3&&s.levels?.cow>0&&Array.isArray(s.network?.unlocked)&&s.network.unlocked.includes(city(s))&&!tutorialStep(s);}
function getCity(s){const c=city(s),d=ensureDiscovery(s);return d.cities[c]??={photos:{},fairs:{}};}
export function photoCaption(subject){
 if(captions[subject])return {...captions[subject]};
 const a=/^farm-([0-5])$/.exec(subject||'');if(!a)return null;
 return {name:'Развитие: '+stages[Number(a[1])],hint:'Сними панораму хозяйства в текущем облике.',emoji:'🏡',kind:'farm'};
}
function stageOf(s){const total=Object.values(s.levels||{}).reduce((a,v)=>a+num(v,100),0);let n=0;for(const t of [3,10,20,32,50])if(total>=t)n++;return n;}
function rareCow(s){return s.levels.cow>=7||!!s.life?.cities?.[city(s)]?.mastered;}
const photoId=(c,d,subject)=>c+':'+d+':'+subject;
export function discoveryOffers(s,now=Date.now()){
 if(!available(s))return [];
 const clock=discoveryCalendar(now),row=getCity(s),today=clock.day,k=(today+cityIndex(s)*3)%species.length;
 // Two wildlife species rotate daily. Each is one of the four existing scene models.
 const subjects=[species[k],species[(k+1)%species.length],'cow','farm-'+stageOf(s)];
 if(rareCow(s))subjects.push('rare-cow');
 // The only seasonal visitor with a real animated model is the new-year sleigh.
 if(clock.fair?.kind==='new-year'&&(s.special?.events?.[clock.fair.key]?.day||0)<today)subjects.push('santa');
 return subjects.map((subject,i)=>({id:photoId(city(s),today,subject),subject,city:city(s),day:today,season:clock.season,seasonName:clock.seasonName,featured:i===0,collected:Object.hasOwn(row.photos[clock.season]||{},subject),worldAction:species.includes(subject)?'photo:'+subject:subject==='santa'?'photo:santa':subject==='rare-cow'?'photo:rare-cow':subject==='cow'?'photo:cow':'photo:farm',...photoCaption(subject)}));
}
// The same subject is collected only once per city and season, even if a player
// reconnects, visits another city or submits a later-day copy of the action.
export function claimDiscovery(s,id,now=Date.now()){
 const o=typeof id==='string'&&id.length<=80&&discoveryOffers(s,now).find(x=>x.id===id);
 if(!o||o.collected)return false;
 const row=getCity(s);row.photos[o.season]??={};row.photos[o.season][o.subject]=o.day;
 recordCommand('claimDiscovery',[id]);return true;
}
export function discoveryAlbum(s){
 const d=ensureDiscovery(s),unlocked=s.network?.unlocked||[],entries=[],trophies=[];
 for(const c of CITY_IDS){if(!unlocked.includes(c))continue;const row=d.cities[c];if(!row)continue;
  for(const season of photoSeasons)for(const [subject,day] of Object.entries(row.photos[season]||{})){
   const caption=photoCaption(subject);if(caption)entries.push({city:c,subject,season,seasonName:seasonNames[season],day,...caption});
  }
  for(const [key,tier] of Object.entries(row.fairs||{}))trophies.push({city:c,key,tier,label:['','Бронза','Серебро','Золото'][tier],kind:key.split('-').slice(1).join('-')});
 }
 entries.sort((a,b)=>b.day-a.day||a.city.localeCompare(b.city)||a.subject.localeCompare(b.subject));
 trophies.sort((a,b)=>b.key.localeCompare(a.key)||b.tier-a.tier);
 const counts={wildlife:0,herd:0,farm:0,season:0};for(const e of entries)counts[e.kind]++;
 return {entries,trophies,counts,total:entries.length,visited:new Set(entries.map(e=>e.city)).size,badges:[
  {id:'nature',name:'Друг природы',seen:counts.wildlife,goal:8,complete:counts.wildlife>=8},
  {id:'journey',name:'Путешественник',seen:new Set(entries.map(e=>e.city)).size,goal:5,complete:new Set(entries.map(e=>e.city)).size>=5},
  {id:'growth',name:'История развития',seen:counts.farm,goal:6,complete:counts.farm>=6},
  {id:'fair',name:'Звезда выставок',seen:trophies.filter(t=>t.tier===3).length,goal:3,complete:trophies.filter(t=>t.tier===3).length>=3}
 ]};
}
export function seasonalFair(s,now=Date.now()){
 const clock=discoveryCalendar(now),f=clock.fair;
 if(!f||!available(s))return null;
 const row=getCity(s),p=s.production||{},l=s.levels||{},shots=Object.keys(row.photos[clock.season]||{}).length,
  minimumCare=Math.floor(Math.min(p.feed||0,p.water||0)),current=row.fairs[f.key]||0;
 const levels=[
  {tier:1,label:'Бронза',cow:1,barn:0,territory:1,care:70,photos:1},
  {tier:2,label:'Серебро',cow:3,barn:1,territory:2,care:75,photos:2},
  {tier:3,label:'Золото',cow:5,barn:2,territory:4,care:85,photos:3}
 ];
 const checks=q=>[
  {name:'Коровы',current:l.cow||0,goal:q.cow},{name:'Коровник',current:l.barn||0,goal:q.barn},
  {name:'Благоустройство',current:l.territory||0,goal:q.territory},{name:'Корм и вода',current:minimumCare,goal:q.care,unit:'%'},
  {name:'Снимки текущего сезона',current:shots,goal:q.photos}
 ].filter(x=>x.goal>0).map(x=>({...x,done:x.current>=x.goal}));
 let attained=0;for(const q of levels)if(checks(q).every(x=>x.done))attained=q.tier;
 const next=levels[Math.min(2,current)];
 return {...f,current,attained,ready:attained>current,complete:current===3,label:['Нет награды','Бронза','Серебро','Золото'][current],nextLabel:current===3?'Выставка завершена':next.label,requirements:current===3?[]:checks(next)};
}
export function claimSeasonFair(s,now=Date.now()){
 const f=seasonalFair(s,now);if(!f?.ready)return false;
 // Unlock best achieved rank, never award cash, reputation or ranking XP.
 const row=getCity(s);row.fairs[f.key]=f.attained;
 const keys=Object.keys(row.fairs).sort();for(const k of keys.slice(0,Math.max(0,keys.length-16)))delete row.fairs[k];
 recordCommand('claimSeasonFair',[]);return true;
}
