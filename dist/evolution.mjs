/* Each individual upgrade track drives permanent visual changes on the farm.
   The original game economy is not altered. */
export const tracks={
 cow:{label:'Стадо',name:'Коровник',icon:'cow',tiers:['Маленький коровник','Новая секция','Семейный коровник','Расширенный коровник','Крупное стадо','Молочная ферма','Племенной комплекс','Флагманский коровник','Агрохолдинг']},
 milker:{label:'Доение',name:'Доильная зона',icon:'milk',tiers:['Ручной сбор','Навес для доения','Доильная станция','Автоматическая линия','Роботизированный зал','Умный комплекс','Цифровая линия','Два роботизированных зала','Передовое доение']},
 cooler:{label:'Танк',name:'Охлаждение',icon:'snow',tiers:['Молочный бидон','Первый танк','Станция охлаждения','Двойные танки','Холодильный цех','Комплекс хранения','Линия холодовой цепи','Молочный терминал','Логистический центр']},
 lab:{label:'Лаборатория',name:'Лаборатория',icon:'lab',tiers:['Учебная лаборатория','Малая лаборатория','Лабораторный блок','Центр качества','Научный корпус','Крупный центр контроля','Цифровая лаборатория','Исследовательский центр','Флагманский центр']}
};
export const thresholds=[0,1,3,6,10,15,20,30,45];
export function stageFor(level){let n=0;for(let i=1;i<thresholds.length;i++) if(level>=thresholds[i])n=i;return n;}
export function nextStage(level){const n=stageFor(level);return thresholds[n+1]??null;}
export function evolution(levels){
 const stage=Object.fromEntries(Object.keys(tracks).map(id=>[id,stageFor(levels[id]||0)]));
 const total=Object.values(levels).reduce((a,b)=>a+b,0);
 const grade=total>=50?5:total>=32?4:total>=20?3:total>=10?2:total>=3?1:0;
 const name=['Маленькое хозяйство','Семейная ферма','Растущее хозяйство','Современная ферма','Молочный комплекс','Агрохолдинг ТИАН'][grade];
 return{stage,grade,name,herd:Math.min(5,Math.max(0,levels.cow||0)),total};
}
