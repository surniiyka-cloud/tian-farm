import {cityIndex} from './farm-rules.mjs?v=2421';
// A speciality is local to the active farm; standard Kirov economy is unchanged.
const profiles=[
 ['contract',.08,'Вятские партнёры','+8% к особым контрактам'],
 ['cooling',.15,'Волжская прохлада','−15% времени охлаждения'],
 ['yield',.12,'Башкирские пастбища','+12% к надою'],
 ['care',.18,'Камские угодья','−18% времени автоухода'],
 ['lab',.18,'Уральские технологии','−18% времени анализа'],
 ['orders',.12,'Сибирская логистика','+12% к оплате заказов'],
 ['yield',.18,'Алтайские луга','+18% к надою'],
 ['cooling',.22,'Енисейский холод','−22% времени охлаждения'],
 ['raw',.14,'Сурские поля','+14% к цене сырого молока'],
 ['chilled',.14,'Волжская молочная','+14% к цене охлаждённого'],
 ['care',.24,'Кавказские фермы','−24% времени автоухода'],
 ['yield',.22,'Кубанские хозяйства','+22% к надою'],
 ['orders',.18,'Донская логистика','+18% к оплате заказов'],
 ['premium',.15,'Чернозёмное качество','+15% к цене проверенного'],
 ['raw',.20,'Брянские угодья','+20% к цене сырого молока'],
 ['lab',.25,'Владимирские технологии','−25% времени анализа'],
 ['contract',.20,'Волжские контракты','+20% к особым контрактам'],
 ['chilled',.22,'Северная молочная','+22% к цене охлаждённого'],
 ['premium',.22,'Балтийское качество','+22% к цене проверенного'],
 ['contract',.30,'Головной офис ТИАН','+30% к особым контрактам']
];
export function regionalPerk(s){const [kind,value,name,label]=profiles[cityIndex(s)];const mastered=!!s.life?.cities?.[s.network?.active||'kirov']?.mastered,extra=mastered?.04:0;return{kind,value:value+extra,name,label:mastered?label+' · +4 п.п. мастерства':label};}
export function localBonus(s,kind){const p=regionalPerk(s);return s.rulesRevision===3&&p.kind===kind?p.value:0;}
