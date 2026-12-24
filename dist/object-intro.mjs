// Short explanations are triggered only by a first build/hire, not by normal level increases.
const intro={
 barn:{title:'Коровник построен!',detail:'Коровник увеличивает надой и открывает доильное оборудование и охладитель.',steps:['Молоко собирается через кнопку надоя.','В «Развитии» купи оборудование для следующего этапа.']},
 milker:{title:'Автоматическое доение',detail:'Доильная установка сама запускает новый цикл, пока хватает корма, воды и места в ёмкости.',steps:['Полоска надоя показывает время до следующего цикла.','Улучшай доилку, чтобы собирать больше молока и быстрее.']},
 cooler:{title:'Охлаждение молока',detail:'Охладитель автоматически принимает молоко и делает его дороже. Также растёт общая вместимость.',steps:['Следи за ёмкостью и продавай молоко с главного экрана.','Охлаждённые партии можно отправлять в особые заказы.']},
 lab:{title:'Лаборатория открыта!',detail:'Контроль качества увеличивает цену молока и даёт доступ к премиальным контрактам. Обычная продажа по-прежнему доступна.',steps:['Купи игровой набор 4Sensor на складе ТИАН.','Лаборант автоматически проверит партию при наличии тестов. Можно наблюдать за работой или поставить проверки на паузу.','Проверенное молоко автоматически поступит в запас. Улучшения ускоряют проверку и повышают цену.']},
 pen:{title:'Больше места для стада',detail:'Расширение загона увеличивает допустимое количество коров и надой.',steps:['При заполнении загона сначала расширь его, затем купи корову.']},
 staff:{title:'Новые сотрудники',detail:'Сотрудники доставляют молоко, сопровождают коров на дойку и открывают автоматический уход.',steps:['Улучшение команды повышает надой.','Для автопополнения корма и воды приобрети «Автоуход».']},
 care:{title:'Автоматический уход',detail:'Сотрудники пополняют кормушку и поилку с определённым интервалом.',steps:['На главном экране видно время до следующего ухода.','Улучшай автоуход, чтобы пополнять запасы чаще.']},
 feeder:{title:'Улучшенная кормушка',detail:'Кормушка увеличивает надой и уменьшает расход корма.',steps:['Если показатель низкий, удерживай кнопку корма до заполнения.']},
 drinker:{title:'Улучшенная поилка',detail:'Поилка уменьшает расход воды за каждый цикл.',steps:['До покупки автоухода удерживай кнопку воды для пополнения.']},
 territory:{title:'Развитие территории',detail:'Благоустроенная ферма получает надбавку к выручке от продажи молока.',steps:['Дорожки меняются от песчаных к кирпичным и асфальтовым. Появляются фонари и сезонный декор.']}
};
export function cleanIntros(raw){return{seen:Object.keys(intro).filter(id=>raw?.seen?.includes(id)),pending:Object.keys(intro).filter(id=>raw?.pending?.includes(id)&&!raw?.seen?.includes(id))};}
export function queueIntro(s,id,oldLevel,preview=false){if(preview||oldLevel!==0||!intro[id])return false;const t=s.intros??=cleanIntros();if(t.seen.includes(id)||t.pending.includes(id))return false;t.pending.push(id);return true;}
export function initObjectIntro({getState,save,preview,onlineCommand,onLabGuide}){
 const $=id=>document.getElementById(id),dialog=$('object-intro');let shown=null;
 dialog.addEventListener('cancel',e=>e.preventDefault());
 function acknowledge(id){const t=getState().intros??=cleanIntros();if(!t.seen.includes(id))t.seen.push(id);t.pending=t.pending.filter(k=>k!==id);onlineCommand?.('introAck',[id]);save();}
 $('intro-next').addEventListener('click',()=>{if(!shown)return;const id=shown;shown=null;dialog.close();if(id==='lab'&&onLabGuide){onLabGuide(()=>acknowledge(id));return;}acknowledge(id);});
 function render(s){
  if(preview||dialog.open||document.querySelector('dialog[open]')||document.querySelector('.upgrade-reveal:not([hidden])')||!$('farm-loading').hidden)return;
  const id=s.intros?.pending?.[0],item=intro[id];if(!item)return;
  shown=id;$('intro-next').textContent=id==='lab'?'Показать, как пользоваться →':'Понятно, продолжаем';$('intro-title').textContent=item.title;$('intro-detail').textContent=item.detail;$('intro-steps').replaceChildren(...item.steps.map(step=>{const el=document.createElement('li');el.textContent=step;return el;}));const image=$('upgrade-'+id)?.querySelector('img');$('intro-art').src=image?.getAttribute('src')||'./assets/upgrade-cards/'+id+'-1.webp';dialog.showModal();
 }
 return{render};
}
