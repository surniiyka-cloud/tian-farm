import {ensureTutorial,tutorialStep,tutorialSteps} from './tutorial-core.mjs?v=2415';
import {guidePlan} from './tutorial-guide-plan.mjs?v=2420';
const $=id=>document.getElementById(id);
export function initTutorial({getState,preview,save,openTab,openCare,closeCare,openMap,closeSettings,fmt,onlineCommand}){
 const card=$('tutorial-coach'),stepText=$('tutorial-step'),title=$('tutorial-title'),detail=$('tutorial-detail'),button=$('tutorial-action'),progress=$('tutorial-progress'),resume=$('tutorial-resume');
 const halo=$('coach-spotlight'),arrow=$('coach-arrow');let current=null,lastSig='',lastRoute='',pending=false,target=null,miniTour=0;
 document.body.append(halo,arrow,card);
 function activeTab(){return document.querySelector('.bottom-nav .tab.active')?.dataset.tab||'farm';}
 function clear(){card.hidden=halo.hidden=arrow.hidden=true;target=null;}
 const tours=[
  {title:'Надой и продажа',text:'Зелёная кнопка собирает молоко. Оранжевая продаёт запас. Когда доение автоматическое, просто дождись надоя.',tab:'farm',target:'#live-yield'},
  {title:'Уход за коровами',text:'Открой «Уход» и удерживай корм или воду, чтобы заполнить запас.',tab:'farm',target:'#care-quick'},
  {title:'Развитие фермы',text:'Здесь покупают коров, загон, здания и автоматизацию. Шкала показывает прогресс улучшения.',tab:'upgrades',target:'#upgrade-list .buy-button'},
  {title:'Заказы',text:'Выбирай готовый заказ и отправляй грузовик. Количество поставок ограничено на день.',tab:'orders',target:'#board-grid'},
  {title:'Склад ТИАН',text:'Товары дают бонусы, а тесты 4Sensor нужны для проверки молока в лаборатории.',tab:'catalog',target:'#product-list .product-card'},
  {title:'Новые города',text:'Нажми на название города, чтобы посмотреть условия переезда.',tab:'farm',target:'#region-map'}
 ];
 function position(){
  if(card.hidden)return;let r=target?.getBoundingClientRect();const w=window.innerWidth,h=window.innerHeight,margin=10,cw=Math.min(320,w-24);
  card.style.width=cw+'px';const ch=card.offsetHeight;
  if(!r||!r.width||!r.height||r.bottom<0||r.top>h){halo.hidden=arrow.hidden=true;card.style.left=(w-cw)/2+'px';card.style.top=Math.max(margin,(h-ch)/2)+'px';return;}
  const pad=5, x=Math.max(2,r.left-pad), y=Math.max(2,r.top-pad), rw=Math.min(w-x-2,r.width+pad*2),rh=Math.min(h-y-2,r.height+pad*2);
  Object.assign(halo.style,{left:x+'px',top:y+'px',width:rw+'px',height:rh+'px'});halo.hidden=false;
  const left=Math.max(margin,Math.min(w-cw-margin,r.left+r.width/2-cw/2));
  const below=r.bottom+31+ch<=h-margin,above=r.top-31-ch>=margin;
  const top=below?r.bottom+31:above?r.top-31-ch:Math.max(margin,Math.min(h-ch-margin,r.top>h/2?margin:h-ch-margin));
  card.style.left=left+'px';card.style.top=top+'px';
  arrow.hidden=false;arrow.textContent=below?'▲':'▼';arrow.style.left=Math.max(16,Math.min(w-16,r.left+r.width/2))+'px';arrow.style.top=(below?r.bottom+7:r.top-28)+'px';
 }
 function route(data,step){
  if(pending)return;const sig=[step,data.tab,data.care,data.order,data.upgrade,data.map,miniTour].join('|');
  const needsTab=activeTab()!==data.tab, needsCare=data.care&&$('farm-tool-tray').hidden;
  if(sig===lastRoute&&!needsTab&&!needsCare)return;lastRoute=sig;pending=true;
  requestAnimationFrame(()=>{
   pending=false;if(document.querySelector('dialog[open]'))return;
   if(activeTab()!==data.tab)openTab(data.tab);
   if(data.care)openCare();else if(step&&!miniTour)closeCare?.();
   if(data.order!==undefined){const b=document.querySelector('[data-order-slot="'+data.order+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click();}
   if(data.map&&step==='map'){const map=$('network-dialog');map.dataset.coach='true';openMap();return;}
   requestAnimationFrame(()=>{const el=document.querySelector(data.target||'#__none');if(el&&data.tab!=='farm'&&el.getBoundingClientRect().height>0)el.scrollIntoView({block:'center',behavior:'instant'});render(getState());});
  });
 }
 function render(s){
  const step=tutorialStep(s,preview),tab=activeTab(),modal=document.querySelector('dialog[open]'),cinematic=document.querySelector('.upgrade-reveal:not([hidden])');
  resume.disabled=!!step||preview||s.levels.cow<1;
  resume.textContent=step?'Обучение уже идёт':'Показать управление ещё раз';
  const shell=document.querySelector('.game-shell');shell.classList.toggle('guided-start',!!step);
  if((!step&&!miniTour)||modal||cinematic||!$('farm-loading').hidden){clear();return;}
  if(step)miniTour=0;
  const data=step?guidePlan(s,step,fmt):tours[miniTour-1];if(!data){clear();return;}
  current=data;route(data,step);
  if(tab!==data.tab){clear();return;}
  card.hidden=false;const index=step?tutorialSteps.indexOf(step):miniTour-1,total=step?tutorialSteps.length-1:tours.length;
  const sig=[step,miniTour,data.title,data.text,data.waiting].join(':');
  if(sig!==lastSig){lastSig=sig;card.querySelector('.tutorial-required').textContent=miniTour?'ПОДСКАЗКА':'ОБУЧЕНИЕ';stepText.textContent=step==='done'?'ОБУЧЕНИЕ ЗАВЕРШЕНО':(miniTour?'УПРАВЛЕНИЕ':'ПЕРВЫЕ ШАГИ')+' · '+Math.min(index+1,total)+'/'+total;title.textContent=data.title;detail.textContent=data.text;button.hidden=!!step&&!data.finish;button.textContent=miniTour?(miniTour===total?'Готово':'Далее →'):'Начать играть';progress.firstElementChild.style.width=(100*Math.min(index+1,total)/total)+'%';}
  target=data.target?document.querySelector(data.target):null;position();
 }
 button.addEventListener('click',()=>{if(miniTour){miniTour=miniTour<tours.length?miniTour+1:0;lastRoute='';if(!miniTour)openTab('farm');render(getState());return;}
  if(current?.finish){ensureTutorial(getState()).finished=true;onlineCommand?.('tutorialFinish');save();render(getState());}
 });
 resume.addEventListener('click',()=>{if(resume.disabled)return;miniTour=1;lastRoute='';closeSettings();render(getState());});
 $('region-map').addEventListener('click',()=>{const s=getState();if(tutorialStep(s,preview)==='map'){ensureTutorial(s).map=true;onlineCommand?.('tutorialMap');save();}});
 $('network-dialog').addEventListener('close',()=>{delete $('network-dialog').dataset.coach;render(getState());});
 window.addEventListener('resize',position);document.addEventListener('scroll',position,true);
 return {render};
}
