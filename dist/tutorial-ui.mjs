import {ensureTutorial,tutorialStep,tutorialSteps} from './tutorial-core.mjs?v=241';
import {price} from './game.mjs?v=241';
import {boardOrders} from './order-board.mjs?v=241';
const $=id=>document.getElementById(id);
export function initTutorial({getState,preview,save,openTab,openCare,openMap,closeSettings,fmt,onlineCommand}){
 const card=$('tutorial-coach'),stepText=$('tutorial-step'),title=$('tutorial-title'),detail=$('tutorial-detail'),button=$('tutorial-action'),progress=$('tutorial-progress'),resume=$('tutorial-resume');let current=null,highlight=null,lastSig='';
 function activeTab(){return document.querySelector('.bottom-nav .tab.active')?.dataset.tab||'farm';}
 function clearHighlight(){if(highlight)highlight.classList.remove('coach-focus');highlight=null;}
 function highlightElement(el){if(el===highlight)return;clearHighlight();if(el&&el.getClientRects().length){highlight=el;el.classList.add('coach-focus');}}
 function focusUpgrade(id){openTab('upgrades');requestAnimationFrame(()=>{$('upgrade-'+id)?.scrollIntoView({block:'center',behavior:'smooth'});});}
 function model(s,step,tab){const p=s.production||{},t=s.tutorial;let out;
  if(step==='cow')out={title:'Купи первую бурёнку',text:'Для первой коровы нужно 30 монет. Начни с неё.',action:'К первой корове',target:tab==='farm'?'#first-cow':'#upgrade-cow',tab:'farm',go:()=>openTab('farm')};
  else if(step==='milk')out={title:'Собери первый надой',text:p.milkingLeft>0?'Дождись заполнения зелёной полоски. Затем нажми на молоко.':'Нажми на кнопку с молоком, чтобы подоить корову.',action:'К надою',target:'#yield-action',tab:'farm',go:()=>openTab('farm')};
  else if(step==='sell')out={title:'Заработай первые монеты',text:'Нажми на оранжевую кнопку с монетами. Молоко продастся, а деньги пойдут на развитие.',action:'К продаже',target:'#yield-sell',tab:'farm',go:()=>openTab('farm')};
  else if(step==='care'){const kind=!t.feed?'feed':'water',what=kind==='feed'?'корм':'вода';out={title:kind==='feed'?'Пополняй кормушку':'Пополняй поилку',text:'Открой уход. Удерживай кнопку «'+what[0].toUpperCase()+what.slice(1)+'» до 100%. Это бесплатно.',action:'Открыть уход',target:'#farm-tool-tray:not([hidden]) [data-refill="'+kind+'"]',tab:'farm',go:()=>{openTab('farm');openCare();}};}
  else if(step==='order'){const list=boardOrders(s).filter(o=>!o.lock&&!o.done),first=list.find(o=>o.ready)||list.find(o=>o.grade==='raw'),need=first?Math.max(0,Math.ceil(first.milk-first.available)):0;out={title:'Выполни первый заказ',text:need>0?'Для ближайшего заказа нужно ещё '+fmt(need)+' л. Собери молоко и открой «Заказы».':'В «Заказах» выбери готовую поставку и отправь грузовик. За неё заплатят больше.',action:'Открыть заказы',target:tab==='orders'?(first?'[data-order-slot="'+first.id+'"]':'#board-grid'):'[data-tab="orders"]',tab:'orders',go:()=>{openTab('orders');requestAnimationFrame(()=>$('board-grid')?.scrollIntoView({block:'center',behavior:'smooth'}));}};}
  else if(['barn','milker','cooler'].includes(step)){const cost=price(s,step),have=s.money>=cost,labels={barn:['Построй коровник','Коровник увеличит надой.'],milker:['Включи автодоение','Теперь молоко будет собираться автоматически.'],cooler:['Купи охладитель','Охлаждённое молоко стоит дороже.']},[head,desc]=labels[step];out={title:head,text:have?desc+' Цена: '+fmt(cost)+' монет. Купи в «Развитии».':desc+' Накопи ещё '+fmt(Math.ceil(cost-s.money))+' монет, продавая молоко или выполняя заказы.',action:have?'К улучшению':'На ферму',target:tab==='upgrades'?'#upgrade-'+step:have?'[data-tab="upgrades"]':'#yield-sell',tab:'upgrades',go:()=>have?focusUpgrade(step):openTab('farm')};}
  else if(step==='map')out={title:'Открой путь в новые города',text:'Нажми на Киров вверху. На карте видны цели для переезда: развитие, выручка и заказы.',action:'Открыть карту',target:'#region-map',tab:'farm',go:()=>{openTab('farm');openMap();}};
  else out={title:'Ты освоил основы!',text:'Дальше расширяй стадо, нанимай персонал и автоматизируй уход. Лаборатория и товары ТИАН необязательны, но дают преимущества.',action:'Начать играть',target:null,tab:'farm',go:()=>{ensureTutorial(getState()).finished=true;onlineCommand?.('tutorialFinish');save();render(getState());}};
  return out;
 }
 function render(s){
  const step=tutorialStep(s,preview),tab=activeTab(),modal=!!document.querySelector('dialog[open]'),cinematic=!!document.querySelector('.upgrade-reveal:not([hidden])');resume.disabled=!!step||preview||s.network?.active!=='kirov'||s.network?.unlocked?.length>1;
  if(!step||modal||cinematic||!['farm','upgrades','orders'].includes(tab)){card.hidden=true;clearHighlight();return;}
  const data=model(s,step,tab);card.hidden=false;current=data;
  const place=tab==='farm'?$('farm-scene'):$('panel-'+tab);
  if(card.parentElement!==place){if(tab==='farm')place.append(card);else place.prepend(card);}
  card.classList.toggle('inline',tab!=='farm');
  const index=tutorialSteps.indexOf(step),sig=[step,data.title,data.text,data.action].join(':');
  if(sig!==lastSig){lastSig=sig;stepText.textContent=step==='done'?'ОБУЧЕНИЕ ЗАВЕРШЕНО':'ПЕРВЫЕ ШАГИ · '+(index+1)+'/'+(tutorialSteps.length-1);title.textContent=data.title;detail.textContent=data.text;button.textContent=data.action;progress.firstElementChild.style.width=(100*Math.min(index+1,tutorialSteps.length-1)/(tutorialSteps.length-1))+'%';}
  const target=data.target?document.querySelector(data.target):null;highlightElement(target);
 }
 button.addEventListener('click',()=>current?.go());

 resume.addEventListener('click',()=>{const s=getState();if(resume.disabled||s.ranked)return;s.tutorial={version:1,dismissed:false,finished:false,feed:false,water:false,map:false};closeSettings();openTab('farm');save();render(s);});
 $('region-map').addEventListener('click',()=>{const s=getState();if(tutorialStep(s,preview)==='map'){ensureTutorial(s).map=true;onlineCommand?.('tutorialMap');save();}});
 return {render};
}
