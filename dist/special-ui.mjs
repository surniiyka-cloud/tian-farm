import {festivalOrder,contractOrder,fulfillFestival,fulfillContract} from './special-orders.mjs?v=2421';
import {regionalPerk} from './regional-perks.mjs?v=2421';
import {formatSaleAmount} from './tutorial-core.mjs?v=2415';
export function initSpecialUI({getState,action,fmt,notify,onReward,openOrders,onFestival,onContractArrive,onContractDone}){
 const $=id=>document.getElementById(id);let sig='',announced='',activeContract=null;
 const openContract=()=>{if(!activeContract)return;openOrders();$('contract-order').scrollIntoView({block:'start',behavior:'smooth'});};
 $('contract-invite').addEventListener('click',openContract);
 const open=()=>{openOrders();$('festival-order').scrollIntoView({block:'start',behavior:'smooth'});};
 $('season-badge').addEventListener('click',()=>{if(festivalOrder(getState())?.done===false)open();});
 $('festival-send').addEventListener('click',()=>action(()=>{const o=fulfillFestival(getState());if(o){onReward?.(o.reward);notify(o.bonus?'Коллекционная награда! +'+fmt(o.bonus)+' монет':'Подарок получен!');onFestival?.();}}));
 $('contract-send').addEventListener('click',()=>action(()=>{const n=fulfillContract(getState());if(n){onReward?.(n);notify('Особый контракт выполнен');onContractDone?.();}}));
 const grade=o=>o.grade==='certified'?'Молоко после анализа':o.grade==='chilled'?'Охлаждённое молоко':'Любое молоко, без анализа';
 const timer=o=>{const sec=Math.max(0,Math.ceil((o.deadline-Date.now())/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');};
 const countdown=o=>{const min=Math.max(0,Math.ceil((o.next-Date.now())/60000));return Math.floor(min/60)+' ч '+min%60+' мин';};
 function render(s,learning=false,contractAllowed=!learning){
  const enabled=contractAllowed&&!document.hidden&&!document.querySelector('dialog[open]')&&!document.querySelector('.upgrade-reveal:not([hidden])');
  const f=learning?null:festivalOrder(s),offer=contractOrder(s,Date.now(),{activate:enabled}),c=offer?.status==='active'?offer:null,p=regionalPerk(s),k=JSON.stringify([f,c,p,s.levels.cow,Math.floor(Date.now()/60000)]),badge=$('season-badge');
  activeContract=c;$('contract-invite').hidden=!c;
  if(c){const t=timer(c);$('contract-invite-timer').textContent=t;$('contract-timer').textContent=t;$('contract-invite').classList.toggle('urgent',c.deadline-Date.now()<60000);$('contract-order').classList.toggle('urgent',c.deadline-Date.now()<60000);if(announced!==c.id){announced=c.id;onContractArrive?.(c);}}
  else if(offer?.expired&&announced===offer.id){announced='';notify('Заказчик уехал. Следующий особый контракт завтра.');}

  // The scene updates date text independently, while event affordance is always visible after buying a cow.
  badge.hidden=!!f?.done;badge.classList.toggle('event-link',!!f&&!f.done);badge.classList.toggle('event-ready',!!f?.ready);badge.disabled=!f||f.done;badge.setAttribute('aria-label',f?'Открыть сезонное событие '+f.name:'Календарь фермы');$('regional-perk-name').closest('.regional-perk').hidden=learning;badge.title=f?'Нажми для задания':'Сезон фермы';
  if(k===sig)return;sig=k;
  $('regional-perk-name').textContent=p.name;$('regional-perk-label').textContent=p.label;
  $('festival-order').hidden=!f||f.done;
  if(f){
   $('festival-icon').textContent=f.icon;$('festival-name').textContent=f.name;$('festival-title').textContent=f.title;$('festival-date').textContent='До '+f.end+' · 1 поставка в день';
   $('festival-description').textContent=f.kind==='new-year'?'Помоги собрать молоко для праздничного стола. Дед Мороз оставит подарок и монеты!':'Доставь молоко на праздничную ярмарку и собери коллекцию подарков.';
   $('festival-amount').textContent=(f.done?f.milk:Math.min(f.available,f.milk))+' / '+f.milk+' л';
   $('festival-meter').style.width=(f.done?100:Math.min(100,f.available/f.milk*100))+'%';
   $('festival-pay').textContent=formatSaleAmount(f.reward);$('festival-pay').title=fmt(f.reward);
   $('festival-collection').textContent=Math.min(7,f.count)+' / 7';
   $('festival-gifts').innerHTML=Array.from({length:7},(_,i)=>'<span class="'+(i<f.count?'collected':'')+'" aria-label="Подарок '+(i+1)+(i<f.count?' получен':' ещё не получен')+'">'+(i===2||i===6?'★':'✦')+'</span>').join('');
   $('festival-milestone').textContent=f.count>=7?'Коллекция собрана!':f.count>=3?'Следующий подарок за 7 поставок':'Бонус за 3 подарка';
   $('festival-send').disabled=!f.ready;$('festival-send').textContent=f.done?'Новый подарок через '+countdown(f):f.ready?'Передать молоко и получить подарок':'Нужно ещё '+Math.max(0,f.milk-f.available)+' л';
  }
  $('contract-order').hidden=!c;
  if(c){
   $('contract-name').textContent=c.name;$('contract-grade').textContent=grade(c);$('contract-amount').textContent=(c.done?c.milk:Math.min(c.available,c.milk))+' / '+c.milk+' л';
   $('contract-meter').style.width=(c.done?100:Math.min(100,c.available/c.milk*100))+'%';$('contract-pay').textContent=formatSaleAmount(c.reward);$('contract-pay').title=fmt(c.reward);
   $('contract-send').disabled=!c.ready;$('contract-send').textContent=!c.ready?'Нужно ещё '+Math.max(0,c.milk-c.available)+' л':'Передать партию заказчику';
  }
 }
 return{render,open,openContract,reset(){sig='';announced='';activeContract=null;}};
}
