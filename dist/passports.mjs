// The visual art and five level ranges follow the supplied object passports.
export const passportThresholds = [0,10,25,50,75];
export const cowNames=['Бурёнка','Бурёнка с биркой','Коровка с двумя бирками','Зелёный ошейник','Фирменный ошейник','Оранжевый ошейник','Усиленный ремень','Зелёный датчик','Светлый датчик','Фирменная подвеска','Кожаный ремень','Боковой датчик','Усиленная сбруя','Фирменный нагрудник','Фирменная накидка','Умная сбруя','Графитовый ремень','Накидка ТИАН','Молочная звезда','Гордость ТИАН'];
export const cowPassport=i=>`./assets/cow-city/cow-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const cowCard=i=>`./assets/cow-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const barnPassport=i=>`./assets/barn-city/barn-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const barnCard=i=>`./assets/barn-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const barnNames=['Деревянный коровник','Усиленный коровник','Коровник с навесом','Коровник с вентиляцией','Крытая входная группа','Капитальный коровник','Утеплённый коровник','Кирпичный корпус','Светлый панельный коровник','Фирменный коровник','Молочный корпус','Коровник с навесом','Коровник со световым фонарём','Комплекс с остеклением','Солнечный коровник','Модульный комплекс','Современный корпус','Фирменный комплекс','Премиальный комплекс','Головной комплекс ТИАН'];
export const interiorNames=['Первое деревянное стойло','Два ряда стойл','Металлические секции','Усиленные секции','Зона хранения инвентаря','Расширенные стойла','Светлые секции','Стальной каркас','Панельные стены','Технологический блок','Фирменная дорожка','Сервисная зона','Панорамное окно','Вентиляция и приборы','Фирменный интерьер','Складской уголок','Умный коровник','Остеклённая сервисная зона','Флагманская лабораторная зона','Головной интерьер ТИАН'];
export const insidePassport=i=>`./assets/inside-city/inside-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const passportRanges = ['1–9','10–24','25–49','50–74','75–100'];
export function passportStage(level) {
  let stage=0;
  for(let i=1;i<passportThresholds.length;i++) if(level>=passportThresholds[i])stage=i;
  return stage;
}
export function passportNext(level) { return passportThresholds[passportStage(level)+1]??null; }
export function passportImage(kind, level) {
  return `./assets/passports/${kind}-${passportStage(level)+1}.webp`;
}

export const milkerPassport=i=>`./assets/milker-city/milker-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const milkerCard=i=>`./assets/milker-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;

export const coolerPassport=i=>`./assets/cooler-city/cooler-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const coolerCard=i=>`./assets/cooler-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;

export const labPassport=i=>`./assets/lab-city/lab-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const labCard=i=>`./assets/lab-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;

export const feederPassport=i=>`./assets/feeder-city/feeder-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const feederCard=i=>`./assets/feeder-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;

export const drinkerPassport=i=>`./assets/drinker-city/drinker-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const drinkerCard=i=>`./assets/drinker-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;

export const staffPassport=i=>`./assets/staff-city/staff-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const staffCard=i=>`./assets/staff-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const territoryPassport=i=>`./assets/territory-city/territory-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
export const territoryCard=i=>`./assets/territory-city/card-${String(Math.max(0,Math.min(19,i))+1).padStart(2,'0')}.webp`;
