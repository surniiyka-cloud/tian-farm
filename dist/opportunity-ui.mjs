import {situationOffer,chooseSituation,dismissSituation,auctionOffer,fulfillAuction,opportunityStatus,auctionUnlocked,ensureOpportunities,AUCTION_INTERVAL_DAYS} from './farm-opportunities.mjs?v=2500';
import {productById} from './catalog.mjs?v=2421';
import {expertProductImage} from './expert.mjs?v=2500';
import {cities} from './network.mjs?v=2500';
import {orderDay} from './order-board.mjs?v=2500';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const secs=(until,now)=>Math.max(0,Math.ceil((until-now)/1000));
function timeText(until,now){const n=secs(until,now);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
const gradeText={any:'любого молока',chilled:'охлаждённого молока',certified:'молока после анализа'};
export function initOpportunityUI({getState,action,fmt,notify,onReward,go,learning=()=>false}){
 const dialog=document.createElement('dialog');dialog.id='farm-opportunity-dialog';dialog.className='opportunity-dialog';
 dialog.setAttribute('aria-label','Ситуации и редкие торги');
 dialog.innerHTML='<header class="opportunity-head"><div><small>ВОЗМОЖНОСТИ ДНЯ</small><h2>Ферма в движении</h2></div><button type="button" class="opportunity-close" aria-label="Закрыть">×</button></header><nav class="opportunity-tabs" aria-label="Возможности"><button type="button" data-opportunity-view="situation" aria-pressed="true">'+svg('leaf')+'<span>Ситуации</span></button><button type="button" data-opportunity-view="auction" aria-pressed="false">'+svg('coin')+'<span>Торги</span></button></nav><div class="opportunity-body"></div>';
 document.body.append(dialog);
 const body=dialog.querySelector('.opportunity-body');
 let view='situation',sig='',announced='';
 const cityName=id=>cities.find(c=>c.id===id)?.name||'другой город';
 const fmtXP=(n,r)=>'<span class="opportunity-reward">'+svg('star')+' +'+fmt(n)+' опыта</span>'+(r?'<span class="opportunity-reward rep">'+svg('leaf')+' +'+fmt(r)+' реп.</span>':'');
 const iconCard=(icon,tag,title,detail)=>'<article class="opportunity-hero"><span class="opportunity-emblem">'+svg(icon)+'</span><div><small>'+esc(tag)+'</small><h3>'+esc(title)+'</h3><p>'+esc(detail)+'</p></div></article>';
 const empty=(icon,title,detail)=>'<article class="opportunity-empty"><span>'+svg(icon)+'</span><h3>'+esc(title)+'</h3><p>'+esc(detail)+'</p></article>';
 function situationCard(s,ev){
  if(!ev)return empty('check','Сегодня здесь спокойно','Ситуации обновляются каждый день. Обычная работа и доход не меняются.');
  const choice=o=>{
   const p=o.product?productById(o.product):null,art=p?'<img src="'+esc(expertProductImage(p))+'" alt="" loading="lazy">':'<span class="opportunity-choice-icon">'+svg(o.id==='share'?'milk':'settings')+'</span>';
   const cost=o.milk?'−'+fmt(o.milk)+' л '+gradeText[o.grade]:o.cost?'−'+fmt(o.cost)+' монет':'Без монет';
   return '<article class="opportunity-choice '+(o.enabled?'available':'')+'">'+
     '<div class="opportunity-choice-top">'+art+'<div><span class="opportunity-choice-tag">'+(p?'ТОВАР ТИАН':o.id==='share'?'ПОДДЕРЖКА':'БЫСТРОЕ ДЕЙСТВИЕ')+'</span><h4>'+esc(p?p.name:o.title)+'</h4><p>'+esc(o.effect)+'</p></div></div>'+
     '<div class="opportunity-choice-detail"><span class="opportunity-cost">'+esc(cost)+'</span><div>'+fmtXP(o.xp,o.rep)+'</div></div>'+
     '<button type="button" class="opportunity-main" data-situation-choice="'+o.id+'" '+(o.enabled?'':'disabled')+'>'+(o.enabled?(o.id==='demo'?'Использовать в показе':o.title):esc(o.reason))+'</button>'+
     (p&&!o.enabled?'<button type="button" class="opportunity-link" data-opportunity-product="'+esc(p.id)+'">Посмотреть товар на складе →</button>':'')+'</article>';
  };
  return iconCard('leaf','НЕОБЯЗАТЕЛЬНЫЙ ВЫБОР',ev.title,ev.story)+'<div class="opportunity-note">'+svg('info')+'<span>Выбери одно действие. Эффект и стоимость видны заранее. Можно пропустить без потерь.</span></div><div class="opportunity-choice-grid">'+ev.choices.map(choice).join('')+'</div><div class="opportunity-footer"><small>Сегодня осталось '+ev.remaining+' из 3 ситуаций по сети</small><button type="button" class="opportunity-link" data-situation-skip>Пропустить сегодня</button></div>';
 }
 function auctionCard(s,a,now){
  if(!auctionUnlocked(s))return empty('coin','Редкие торги откроются позже','Построй коровник и выполни первую поставку. Торги подходят текущему уровню хозяйства, покупать тесты ради обычной заявки не нужно.');
  const stored=ensureOpportunities(s);
  if(!a){
   if(stored.auction&&['open','waiting'].includes(stored.auction.status)&&stored.auction.city!==s.network?.active)return empty('box','Торги в другом городе','Заявка закреплена за хозяйством: '+cityName(stored.auction.city)+'.');
   const days=Math.max(0,stored.lastAuctionDay+AUCTION_INTERVAL_DAYS-orderDay(now));
   return empty('check','На сегодня торги завершены',days?'Следующее окно: через '+days+' дн. Можно продолжать обычные поставки.':'Новая заявка появится позже, занимайся фермой как обычно.');
  }
  if(a.status==='waiting')return iconCard('coin','РЕДКОЕ ОКНО','Покупатели готовят заявки','Обычно торги проходят один раз в два дня. Новый запрос появится автоматически.')+'<div class="opportunity-wait"><small>ДО ОТКРЫТИЯ</small><b data-opportunity-timer="arrival">'+timeText(a.arrival,now)+'</b><p>Игру можно продолжать, открывать и закрывать это меню.</p></div>';
  if(a.status!=='open')return empty('check','Торги завершились','Сегодня уже была редкая заявка. Обычные заказы доступны по своему расписанию.');
  return iconCard('coin','ТОРГИ ОТКРЫТЫ','Выбери покупателя','Ставка покупателей постепенно снижается. Прими один заказ по текущей цене и сразу получи монеты.')+
    '<div class="opportunity-auction-time"><div><small>ДО ЗАКРЫТИЯ</small><strong data-opportunity-timer="deadline">'+timeText(a.deadline,now)+'</strong></div><div><small>'+(a.step===3?'НИЖНЯЯ СТАВКА':'ДО СНИЖЕНИЯ ЦЕНЫ')+'</small><strong data-opportunity-timer="drop">'+(a.step===3?'Готово':timeText(a.nextDrop,now))+'</strong></div></div>'+
    '<div class="opportunity-note">'+svg('info')+'<span>Ставок монетами нет: покупатель платит за партию молока. Одна из заявок подходит без охлаждения или анализа.</span></div>'+
    '<div class="opportunity-bid-grid">'+a.bids.map(b=>'<article class="opportunity-bid '+(b.id==='premium'?'premium':'')+'"><div class="opportunity-bid-head"><div><small>'+(b.id==='premium'?'ПОВЫШЕННАЯ КАТЕГОРИЯ':'ОБЫЧНАЯ КАТЕГОРИЯ')+'</small><h4>'+esc(b.name)+'</h4><span>'+esc(b.gradeLabel)+'</span></div><span class="opportunity-bid-price">'+svg('coin')+'<b>'+fmt(b.reward)+'</b><small>монет</small></span></div><div class="opportunity-stock"><span>Нужно '+fmt(b.milk)+' л · есть '+fmt(b.available)+' л</span><strong>'+(b.ready?'Готово':'Не хватает '+fmt(Math.max(0,b.milk-b.available))+' л')+'</strong></div><div class="opportunity-meter" role="progressbar" aria-valuenow="'+Math.min(b.milk,b.available)+'" aria-valuemin="0" aria-valuemax="'+b.milk+'"><i style="width:'+Math.min(100,b.available/b.milk*100)+'%"></i></div><button type="button" class="opportunity-main" data-auction-bid="'+b.id+'" data-auction-token="'+esc(a.token)+'" '+(b.ready?'':'disabled')+'>'+svg('box')+(b.ready?'Отправить · +'+fmt(b.reward):'Собери молоко')+'</button></article>').join('')+'</div>'+
    '<div class="opportunity-footer"><small>Обычные заказы не расходуются.</small><button type="button" class="opportunity-link" data-opportunity-farm>Вернуться к ферме →</button></div>';
 }
 function draw(force=false){
  if(!dialog.open)return;const s=getState(),now=Date.now(),ev=situationOffer(s,now),a=auctionOffer(s,now,{activate:!s.ranked});
  const stamp=JSON.stringify([view,ev?.token,ev?.choices.map(o=>[o.id,o.enabled,o.reason,o.cost,o.milk,o.xp,o.rep,o.effect]),a&&[a.status,a.token,a.arrival,a.step,a.bids?.map(b=>[b.id,b.reward,b.available,b.ready])],s.network?.active,ensureOpportunities(s).lastAuctionDay]);
  if(force||stamp!==sig){sig=stamp;for(const b of dialog.querySelectorAll('[data-opportunity-view]'))b.setAttribute('aria-pressed',String(b.dataset.opportunityView===view));body.innerHTML=view==='auction'?auctionCard(s,a,now):situationCard(s,ev);}
  if(a&&view==='auction')for(const el of body.querySelectorAll('[data-opportunity-timer]')){const k=el.dataset.opportunityTimer,t=k==='arrival'?a.arrival:k==='deadline'?a.deadline:a.nextDrop;el.textContent=k==='drop'&&a.step===3?'Готово':timeText(t,now);}
 }
 function open(next='situation'){if(learning())return;view=next==='auction'?'auction':'situation';sig='';if(!dialog.open)dialog.showModal();draw(true);body.scrollTop=0;}
 dialog.querySelector('.opportunity-close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.opportunity-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-opportunity-view]');if(!b)return;view=b.dataset.opportunityView;draw(true);body.scrollTop=0;});
 body.addEventListener('click',e=>{
  const b=e.target.closest('button:not(:disabled)');if(!b)return;
  if(b.dataset.opportunityProduct){dialog.close();go?.('catalog',b.dataset.opportunityProduct);return;}
  if(b.hasAttribute('data-opportunity-farm')){dialog.close();go?.('farm');return;}
  const s=getState();
  if(b.hasAttribute('data-situation-choice')){const ev=situationOffer(s);if(!ev)return;action(()=>{const done=chooseSituation(getState(),ev.token,b.dataset.situationChoice);if(done){notify('Ситуация завершена · +'+fmt(done.xp)+' опыта'+(done.rep?' и '+done.rep+' реп.':''));}});draw(true);return;}
  if(b.hasAttribute('data-situation-skip')){const ev=situationOffer(s);if(ev)action(()=>dismissSituation(getState(),ev.token));draw(true);return;}
  if(b.dataset.auctionBid){const a=auctionOffer(s,Date.now(),{activate:!s.ranked});if(!a?.token)return;action(()=>{const n=fulfillAuction(getState(),b.dataset.auctionToken,b.dataset.auctionBid);if(n){onReward?.(n);notify('Редкая поставка выполнена! +'+fmt(n)+' монет');}else notify('Заявка изменилась. Проверь остаток молока и таймер.');});draw(true);}
 });
 function render(s){
  if(learning())return;
  const a=auctionOffer(s,Date.now(),{activate:!s.ranked});
  if(a?.status==='open'&&a.offerId!==announced){announced=a.offerId;if(!document.querySelector('dialog[open]'))notify('Редкие торги открылись! Посмотри заявки в возможностях фермы.');}
  if(dialog.open)draw();
 }
 return{open,render,reset(){if(dialog.open)dialog.close();sig='';announced='';view='situation';},status:opportunityStatus};
}
