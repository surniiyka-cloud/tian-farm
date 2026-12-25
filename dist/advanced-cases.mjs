import {products} from './catalog.mjs?v=2421';
const find=(name)=>products.find(p=>p.name.toLowerCase()===name.toLowerCase())?.id||products.find(p=>p.name.toLowerCase().includes(name.toLowerCase()))?.id;
export const cases=[
 {id:'lab-set',title:'Комплект для приёмки молока',story:'Покупатель хочет три разные проверки: остаточное содержание антибиотиков, состав молока и соматические клетки. Собери полный комплект оборудования.',answer:['test','ekomilk','scan'],others:['fly','marker',find('ANKAR BEFORE ECO')]},
 {id:'milking-set',title:'Комплект доильного зала',story:'В заявке три позиции: средство до доения, барьерное средство после доения и протирочный материал. Найди всё необходимое.',answer:[find('ANKAR BEFORE OXY FOAM'),find('ANKAR PROFI PANTHENOL'),find('Материал протирочный двухслойный WIPE1')],others:['test','spray',find('Нитриловые перчатки ANKAR')]},
 {id:'herd-set',title:'Идентификация и защита персонала',story:'В хозяйстве нужны цветовая маркировка двух форматов и рабочие перчатки. Выбери карандаш/маркер, аэрозоль и перчатки.',answer:['marker','spray',find('Перчатки нитриловые ANKAR')],others:['fly','scan',find('ANKAR BEFORE ECO')]},
 {id:'workshop-set',title:'Инвентарь для рабочего участка',story:'Комплектуется хозяйственный участок: нужна щётка для ручной мойки, фартук с нарукавниками и средство для рук. Не перепутай с лабораторным оборудованием.',answer:[find('Щётка с круглой ручкой ANKAR'),find('Фартук с нарукавниками с логотипом TIAN-Трейд, цельный без карманов'),find('Жидкое мыло TIAN-SOAP')],others:['test','fly',find('ANKAR PROFI PANTHENOL')]},
].filter(c=>c.answer.every(Boolean));

export function validCaseAnswer(id,answers){const c=cases.find(x=>x.id===id);return !!c&&Array.isArray(answers)&&answers.length===c.answer.length&&new Set(answers).size===answers.length&&answers.every(x=>c.answer.includes(x));}
