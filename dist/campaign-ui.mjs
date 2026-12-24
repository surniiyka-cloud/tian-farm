import {rankChallengeStart} from './ranked-challenges.mjs?v=241';
import {ensureProduction,SENSOR_PACK_SIZE} from './production.mjs?v=2414';
import {productPrice,bonusLabel,bookBonuses,effectNames,shopProducts} from './catalog.mjs?v=241';
import {initChallenges} from './challenge-ui.mjs?v=2414';
import {products,scenarios,routes,ensureCampaign,buyProduct,currentScenario,answerScenario,routeQuote,deliverRoute,dailyGoals,claimDaily,claimFlyEvent} from './campaign.mjs?v=2414';
import {farmLevel} from './game.mjs?v=2414';
export function initCampaignUI({getState,action,notify,fmt,icon,onReward,onSensorPurchase}){
 const $=id=>document.getElementById(id);
 const name=id=>products.find(p=>p.id===id)?.name||id;
 const find=id=>products.find(p=>p.id===id);
 const tab=id=>document.querySelector('[data-tab="'+id+'"]').click();
 const pct=(n,goal)=>Math.max(0,Math.min(100,n/goal*100));
 let currentQuiz=null,quizFeedback='',quizDone=false,displayDay=null,quizTerminal=false;
 let flyScore=0,flyDeadline=0,flyTimer=null,flyActive=false,flyTarget=8;
 function viewOrders(){tab('orders');}
 $('rep-jump').addEventListener('click',()=>tab('awards'));
 $('warehouse-jump').addEventListener('click',()=>tab('catalog'));

 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let catalogKey='',visibleProducts=[];
 function buildCatalog(){const key=shopProducts.map(p=>p.id).join(',');if(key===catalogKey)return;catalogKey=key;visibleProducts=shopProducts;$('product-list').innerHTML=visibleProducts.map(p=>{const src=p.image?'./products/'+p.image+'.webp':p.photo;return `<article id="product-${p.id}" class="product-card"><span class="product-type">${esc(p.group)}</span><div class="product-art"><img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy"></div><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><small class="product-benefit">${esc(bonusLabel(p))}</small><button data-product="${p.id}" class="product-button">${icon('coin')}<span id="product-price-${p.id}"></span></button></article>`;}).join('');}
 $('product-list').addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.closest('.product-card').hidden=true;}},true);$('product-list').addEventListener('click',e=>{
   const b=e.target.closest('[data-product]');if(!b)return;
   action(()=>{let s=getState();const ok=buyProduct(s,b.dataset.product);if(ok&&b.dataset.product==='test'&&s.rulesRevision===3){notify('4Sensor: +'+SENSOR_PACK_SIZE+' игровых тестов');onSensorPurchase?.();}});
 });
 $('region-list').innerHTML=routes.map((r,i)=>`<article class="region-card" id="route-${r.id}"><div class="route-top"><span class="route-number">${i+1}</span><div><h3>${r.name}</h3><span>${r.label}</span></div><b class="region-rep">${icon('star')}${r.rep}</b></div><div class="route-requirements" id="route-requires-${r.id}"></div><div class="route-values"><span id="route-litres-${r.id}">0 л</span><strong id="route-pay-${r.id}">0</strong><small>+${r.award} реп.</small></div><p class="route-status" id="route-status-${r.id}"></p><button class="primary-button route-button" data-route="${r.id}">Отправить</button></article>`).join('');
 $('region-list').addEventListener('click',e=>{const b=e.target.closest('[data-route]');if(!b)return;action(()=>{const r=deliverRoute(getState(),b.dataset.route);if(r)notify(`Поставка выполнена! +${fmt(r.pay)} монет · +${r.rep} реп.`);});});
 function buildDaily(s){
   $('daily-list').innerHTML=dailyGoals(s).map(g=>`<div class="daily-row"><div><b>${g.label}</b><span id="daily-progress-${g.id}">0/${g.goal}</span><div class="small-track"><i id="daily-fill-${g.id}"></i></div></div><button data-daily="${g.id}" class="reward-button">+${g.reward}</button></div>`).join('');
 }
 $('daily-list').addEventListener('click',e=>{const b=e.target.closest('[data-daily]');if(!b)return;action(()=>{const n=claimDaily(getState(),b.dataset.daily);if(n)onReward?.(n);});});
 $('daily-bonus').addEventListener('click',()=>action(()=>{const n=claimDaily(getState(),'all');if(n)onReward?.(n);}));
 function renderQuiz(s,force=false){
   const c=ensureCampaign(s);
   if(displayDay!==c.daily.day){displayDay=c.daily.day;currentQuiz=null;quizFeedback='';quizDone=false;quizTerminal=false;force=true;}
   if((currentQuiz||quizTerminal)&&!force)return;
   if(!currentQuiz)currentQuiz=currentScenario(s);quizTerminal=!currentQuiz;
   $('quiz-panel').innerHTML=currentQuiz?`<article class="quiz-card"><div class="quiz-count"><span>СИТУАЦИЯ ДНЯ</span><b>${c.daily.answered.length}/${scenarios.length}</b></div><h3>${currentQuiz.title}</h3><p>${currentQuiz.question}</p><div class="quiz-options">${currentQuiz.options.map(id=>`<button data-answer="${id}" class="quiz-option" ${quizDone?'disabled':''}>${name(id)}</button>`).join('')}</div><p class="quiz-feedback" id="quiz-feedback" role="status">${quizFeedback}</p>${quizDone?'<button class="primary-button" id="next-quiz">Следующая ситуация</button>':''}</article>`:`<article class="quiz-card quiz-complete"><span>🏆</span><h3>Все ситуации решены!</h3><p>Ты знаешь ассортимент. Завтра будут новые награды за повторение, а сегодня можно продолжать региональные поставки.</p><button class="primary-button" data-regions>К поставкам</button></article>`;
 }
 $('quiz-panel').addEventListener('click',e=>{
   const ans=e.target.closest('[data-answer]');if(ans&&currentQuiz&&!quizDone){
     action(()=>{let s=getState();const result=answerScenario(s,currentQuiz.id,ans.dataset.answer);
       if(result.status==='correct'){quizFeedback=`Верно! ${result.fact} +${result.reward} монет${result.rep?' · +'+result.rep+' реп.':''}`;quizDone=true;renderQuiz(s,true);}
       else if(result.status==='wrong'){$('quiz-feedback').textContent='Не совсем! Вспомни назначение товара и попробуй снова.';ans.classList.add('wrong');}
     });return;
   }
   if(e.target.closest('#next-quiz')){currentQuiz=null;quizFeedback='';quizDone=false;renderQuiz(getState(),true);}
   if(e.target.closest('[data-regions]'))viewOrders('regular');
 });
 function moveFly(){
   const target=$('fly-target'),decoy=$('fly-decoy');
   const left=8+Math.random()*65, top=8+Math.random()*57;
   target.style.left=left+'%';target.style.top=top+'%';
   decoy.style.left=(left>40?8+Math.random()*25:52+Math.random()*20)+'%';decoy.style.top=(top>35?6+Math.random()*16:56+Math.random()*10)+'%';
 }
 function stopFly(won,message){
   if(!flyActive)return;
   flyActive=false;clearInterval(flyTimer);$('fly-target').hidden=true;$('fly-decoy').hidden=true;$('fly-overlay').hidden=false;
   $('fly-overlay').textContent=won?'Победа!':'Раунд окончен';$('fly-message').textContent=message;
   if(won)action(()=>{const n=claimFlyEvent(getState(),flyScore);if(n){$('fly-message').textContent='Отлично! +'+fmt(n)+' монет и +2 репутации.';notify('Чистый коровник! +'+fmt(n)+' монет');}else $('fly-message').textContent='Победа! Награда дня уже получена.';});
   $('fly-start').textContent='Играть ещё';$('fly-start').disabled=false;
 }
 $('fly-start').addEventListener('click',()=>{
   const c=ensureCampaign(getState());if(!c.owned.some(id=>id==='fly'||find(id)?.group==='Дезинсекция')||flyActive)return;
   if(getState().ranked)action(()=>rankChallengeStart(getState(),'fly'));flyTarget=8+Math.min(5,Math.floor(farmLevel(getState())/3));flyScore=0;flyDeadline=Date.now()+15000;flyActive=true;$('fly-score').textContent='0/'+flyTarget;$('fly-time').textContent='15';$('fly-start').disabled=true;$('fly-overlay').hidden=true;$('fly-target').hidden=false;$('fly-decoy').hidden=false;$('fly-message').textContent='Лови только мух!';moveFly();
   flyTimer=setInterval(()=>{const left=Math.max(0,Math.ceil((flyDeadline-Date.now())/1000));$('fly-time').textContent=left;if(!left)stopFly(false,'Время вышло. Попробуй ещё раз!');},150);
 });
 $('fly-target').addEventListener('click',()=>{if(!flyActive)return;if(Date.now()>=flyDeadline){stopFly(false,'Время вышло.');return;}flyScore++;$('fly-score').textContent=flyScore+'/'+flyTarget;if(flyScore>=flyTarget)stopFly(true,'Победа!');else moveFly();});
 $('fly-decoy').addEventListener('click',()=>{if(!flyActive)return;flyDeadline-=2200;$('fly-message').textContent='Бабочка! −2,2 секунды';moveFly();});
 document.querySelectorAll('.tab').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.tab!=='event'&&flyActive)stopFly(false,'Раунд завершён. Начни новый в любое время.');}));
 let visibleDay=null;
 function renderCampaign(s){
   const c=ensureCampaign(s);
   if(!flyActive){const unlocked=c.owned.some(id=>id==='fly'||find(id)?.group==='Дезинсекция');$('fly-start').disabled=!unlocked;if(!unlocked)$('fly-start').textContent='Приобрети товар для дезинсекции';else if($('fly-start').textContent.includes('Приобрети'))$('fly-start').textContent='Начать!';}
   $('rep-count').textContent=c.rep;
   if(!$('panel-catalog').hidden||!catalogKey)buildCatalog();const bonus=bookBonuses(s);$('bonus-strip').innerHTML=Object.entries(bonus).filter(([k,v])=>v).map(([k,v])=>`<span><b>${k.endsWith('Cost')||['feed','water','testDiscount','careSpeed'].includes(k)?'−':'+'}${k==='batch'?v:Math.round(v*100)}${k==='batch'?' л':'%'}</b>${effectNames[k]}</span>`).join('')||'<span>Купленные товары дают игровые бонусы: цена молока, скорость, уход и заказы.</span>';
   for(const p of visibleProducts){
     const card=$('product-'+p.id);if(!card)continue;const btn=card.querySelector('button'),consumable=s.rulesRevision===3&&p.id==='test',owned=!consumable&&c.owned.includes(p.id),low=!consumable&&farmLevel(s)<p.level,cost=productPrice(s,p);
     card.classList.toggle('owned',owned);card.classList.toggle('locked',!owned&&low);
     btn.disabled=owned||low||s.money<cost||(consumable&&ensureProduction(s).tests>10000-SENSOR_PACK_SIZE);
     if(consumable){card.querySelector('.product-benefit').textContent='10 тестов · в наличии '+ensureProduction(s).tests;$('product-price-'+p.id).textContent=fmt(cost)+' монет';btn.setAttribute('aria-label','Купить набор из '+SENSOR_PACK_SIZE+' игровых тестов 4Sensor за '+fmt(cost)+' монет');continue;}
     $('product-price-'+p.id).textContent=owned?'Активен':low?`С ур. ${p.level}`:`${fmt(cost)} монет`;
     btn.setAttribute('aria-label',owned?`${p.name}: в коллекции`:low?`${p.name}: откроется на уровне ${p.level}`:`Купить ${p.name} за ${fmt(cost)} игровых монет`);
   }
   for(const route of routes){
     const r=routeQuote(s,route.id),card=$('route-'+r.id),btn=card.querySelector('[data-route]');
     $('route-litres-'+r.id).textContent=`${fmt(r.litres)} л`;$('route-pay-'+r.id).textContent=`+${fmt(r.pay)} монет`;
     const requirement=$('route-requires-'+r.id),sig=r.required.map(id=>c.owned.includes(id)?'1':'0').join('');
     if(requirement.dataset.sig!==sig){requirement.dataset.sig=sig;requirement.innerHTML=r.required.map(id=>`<span class="${c.owned.includes(id)?'has':''}">${c.owned.includes(id)?'✓ ':''}${name(id)}</span>`).join('');}
     $('route-status-'+r.id).textContent=r.locked?(r.missing.length?`Не хватает товаров: ${r.missing.length}`:`Нужно ещё репутации: ${r.rep-c.rep}`):r.ready?`Всё готово! Поставок: ${r.count}`:`Осталось молока: ${Math.ceil(r.litres-s.milk)} л`;
     btn.disabled=!r.ready;btn.textContent=r.locked?'Маршрут закрыт':'Отправить поставку';card.classList.toggle('route-locked',r.locked);
   }
   if(visibleDay!==c.daily.day){visibleDay=c.daily.day;buildDaily(s);}
   const goals=dailyGoals(s);
   const done=goals.filter(g=>c.daily.claimed.includes(g.id)).length,ready=goals.filter(g=>g.n>=g.goal&&!c.daily.claimed.includes(g.id)).length+(done===goals.length&&!c.daily.claimed.includes('all')?1:0);$('daily-count').textContent=`${done}/${goals.length}`;$('daily-farm-progress').textContent=`${done} из ${goals.length}`;const allClaimed=c.daily.claimed.includes('all');$('daily-jump').hidden=allClaimed;$('board-goals').hidden=allClaimed;$('daily-prize-empty').hidden=!allClaimed;$('daily-dot').hidden=!ready;$('daily-dot').textContent=ready;$('daily-overall-fill').style.width=100*done/goals.length+'%';const left=Math.max(0,86400000-((Date.now()+3*3600000)%86400000)),mins=Math.ceil(left/60000);$('daily-reset-time').textContent=`Обновится через ${Math.floor(mins/60)} ч ${mins%60} мин`;
   for(const g of goals){const btn=document.querySelector('[data-daily="'+g.id+'"]'),claimed=c.daily.claimed.includes(g.id);
     $('daily-progress-'+g.id).textContent=`${fmt(Math.min(g.n,g.goal))}/${g.goal}`;$('daily-fill-'+g.id).style.width=pct(g.n,g.goal)+'%';
     btn.closest('.daily-row').hidden=claimed;btn.disabled=claimed||g.n<g.goal;btn.textContent=claimed?'✓':`+${g.reward}`;
   }
   $('daily-bonus').closest('.daily-prize').hidden=allClaimed;$('daily-bonus').disabled=c.daily.claimed.includes('all')||!goals.every(g=>c.daily.claimed.includes(g.id));
   $('daily-bonus').textContent=c.daily.claimed.includes('all')?'✓ Получено':'Забрать · +'+fmt(Math.ceil(150*(1+bonus.daily)));
   if(s.rulesRevision!==3)renderQuiz(s);
 }
 const challenges=initChallenges({getState,action,notify,fmt,icon});
 return{render(s){renderCampaign(s);challenges.render(s);},reset(){challenges.reset();currentQuiz=null;quizFeedback='';quizDone=false;visibleDay=null;displayDay=null;quizTerminal=false;}};
}
