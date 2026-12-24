// Each cow has a stable passport based on its city and ordinal, never a paid random roll.
const names=['Зорька','Марта','Милка','Буся','Лада','Ромашка','Ириска','Белка','Маруся','Луна','Дымка','Ночка','Снежка','Веста','Весна','Мята','Роза','Ягодка','Звёздочка','Ася','Нюша','Тучка','Альма','Вишня','Мира','Кнопка','Люся','Фиалка','Мелисса','Рыся'];
export const herdProfile=(city,ordinal,mastered=false)=>{
 const i=Math.max(0,Math.floor(ordinal)),r=(i+city*3)%11,rare=!!mastered&&i===0||i>0&&i%7===6,unusual=!rare&&i>0&&i%4===3,bonus=rare?.06:unusual?.03:0;
 return {ordinal:i+1,name:names[(city*7+i)%names.length]+(i>=names.length?' '+Math.floor(i/names.length+1):''),coat:['Широкие пятна','Белая спинка','Пятнистые бока'][i%3],temperament:['Ласковая','Любопытная','Спокойная','Бодрая'][r%4],rare,unusual,bonus,rarity:rare?'Редкая':unusual?'Особенная':'Обычная',modelVariant:i};
};
export function herdBonus(s){
 if(s.rulesRevision!==3||!s.levels.cow||(!s.tutorial?.finished&&!s.tutorial?.dismissed&&(s.network?.unlocked?.length||1)===1))return 0;
 const index=Math.max(0,(s.network?.unlocked||['kirov']).indexOf(s.network?.active||'kirov')),mastered=!!s.life?.cities?.[s.network?.active||'kirov']?.mastered;
 let total=0;for(let i=0;i<Math.min(100,s.levels.cow);i++)total+=herdProfile(index,i,mastered).bonus;
 return Math.min(.06,total/s.levels.cow);
}
