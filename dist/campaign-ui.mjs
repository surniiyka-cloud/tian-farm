import {rankChallengeStart} from './ranked-challenges.mjs?v=2421';
import {ensureProduction,SENSOR_PACK_SIZE} from './production.mjs?v=2500';
import {productPrice,bonusLabel,bookBonuses,effectNames,shopProducts} from './catalog.mjs?v=2421';
import {initChallenges} from './challenge-ui.mjs?v=2500';
import {products,scenarios,routes,ensureCampaign,buyProduct,currentScenario,answerScenario,routeQuote,deliverRoute,dailyGoals,claimDaily,claimFlyEvent} from './campaign.mjs?v=2500';
import {featureUnlocked} from './achievements.mjs?v=241';
import {farmLevel} from './game.mjs?v=2500';
import {activeLoadout,managementUnlocked,setLoadout} from './farm-management.mjs?v=2500';
import {stockForecast,stockDestination,stockReadiness,stockRecommendation,stockKitHint} from './stock-workbench.mjs?v=2502';
import {expertVisit} from './expert.mjs?v=2500';
import {situationOffer} from './farm-opportunities.mjs?v=2500';
import {miniGameAvailability} from './mini-games.mjs?v=2500';
export function initCampaignUI({getState,action,notify,fmt,icon,onReward,onSensorPurchase,onStockAction}){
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
 let catalogKey='',visibleProducts=[],lastBonusKey='',lastGroupsKey='',lastStockKey='',lastWorkbench='';
 const groups=[
   ['owned','На твоей ферме','Товары уже работают. Открой связанное действие или включи товар в рабочий комплект.'],
   ['open','Поставки ТИАН','Выбирай покупку по реальному эффекту. Сравнение показывает текущую ферму до и после.'],
   ['locked','Будут доступны позже','Улучшай ферму, чтобы открыть новые возможности.']
 ];
 const productCard=p=>{const src=p.image?'./products/'+p.image+'.webp':p.photo;return `<article id="product-${p.id}" class="product-card stock-card"><div class="stock-art"><div class="stock-art-chips"><span class="product-type">${esc(p.group)}</span><span class="stock-state" data-stock-state></span></div><div class="product-art"><img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy"></div></div><div class="stock-copy"><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p></div><div class="stock-effect"><small>ИГРОВОЙ ЭФФЕКТ</small><strong class="product-benefit">${esc(bonusLabel(p))}</strong><span data-stock-stock hidden></span><div class="stock-forecast" data-stock-forecast></div></div><div class="stock-action"><button data-product="${p.id}" class="product-button">${icon('coin')}<span id="product-price-${p.id}"></span></button><button type="button" class="stock-equip" data-stock-go="${p.id}" hidden>Применить на ферме</button><button type="button" class="stock-equip stock-kit-toggle" data-stock-config="${p.id}" hidden>В комплект</button><small data-stock-tip></small></div></article>`;};
 function buildCatalog(){const key=shopProducts.map(p=>p.id).join(',');if(key===catalogKey)return;catalogKey=key;lastGroupsKey='';visibleProducts=shopProducts;$('product-list').innerHTML=groups.map(([id,title,sub])=>id==='locked'?`<details class="stock-section stock-future" data-stock-section="${id}" hidden><summary class="stock-section-head"><div><h2>${title}</h2><p>${sub}</p></div><i>⌄</i></summary><div class="stock-section-grid" data-stock-grid="${id}"></div></details>`:`<section class="stock-section" data-stock-section="${id}" hidden><header class="stock-section-head"><div><h2>${title}</h2><p>${sub}</p></div></header><div class="stock-section-grid" data-stock-grid="${id}"></div></section>`).join('')+'<div class="stock-staging" hidden>'+visibleProducts.map(productCard).join('')+'</div>';const strip=$('bonus-strip');strip.innerHTML='<details class="stock-bonus-details"><summary><span class="stock-bonus-emblem">✦</span><span><b>Постоянные бонусы фермы</b><small data-stock-bonus-caption></small></span><i aria-hidden="true">⌄</i></summary><div data-stock-bonuses class="stock-bonus-values"></div></details>';lastBonusKey='';}
 function renderWorkbench(s){
   const work=$('stock-workbench'),kit=activeLoadout(s),config=managementUnlocked(s),test=s.production?.tests||0,rec=stockRecommendation(s),p=rec&&find(rec.id),visit=config?expertVisit(s):null,op=config?situationOffer(s):null,packing=config?miniGameAvailability(s,'pack'):null;
   const photo=p=>p.image?'./products/'+p.image+'.webp':p.photo;
   const need=op?.choices?.find(o=>o.id==='demo'),needProduct=need&&find(need.product);
   const html='<div class="stock-work-title"><small>ЦЕНТР СНАБЖЕНИЯ</small><h2>Что нужно ферме</h2></div>'+
   (p?'<button class="stock-recommend" data-stock-focus="'+p.id+'"><img src="'+esc(photo(p))+'" alt=""><div><small>'+esc(rec.title)+'</small><b>'+esc(p.name)+'</b><span>'+esc(rec.detail)+'</span></div><strong>'+fmt(productPrice(s,p))+' <svg aria-hidden="true"><use href="#i-coin"/></svg></strong><i>›</i></button>':'<p class="stock-done">Все доступные усиления куплены. Используй товары в рабочих задачах.</p>')+
   (config?'<div class="stock-kit"><div><b>Рабочий комплект</b><small>До +8% за подходящее игровое событие, бонусы к рейсам</small></div><div class="stock-kit-slots">'+Array.from({length:2},(_,i)=>{const q=find(kit[i]);return '<button data-stock-'+(q?'focus="'+q.id+'"':'panel="kit"')+' class="stock-slot" aria-label="'+esc(q?.name||'Добавить товар в комплект')+'">'+(q?'<img src="'+esc(photo(q))+'" alt=""><span>'+esc(q.name)+'</span>':'<b>＋</b><span>Свободное место</span>')+'</button>';}).join('')+'</div></div>':'')+
   '<div class="stock-jobs">'+
   (s.levels.lab?'<button data-stock-panel="lab"><span class="stock-job-icon"><svg><use href="#i-lab"/></svg></span><span><b>4Sensor</b><small>'+fmt(test)+' тестов · '+(test?'проверить молоко':'пополнить запас')+'</small></span><i>›</i></button>':'')+
   (needProduct?'<button data-stock-'+(need.enabled?'panel="situation"':'focus="'+needProduct.id+'"')+'><img src="'+esc(photo(needProduct))+'" alt=""><span><b>'+esc(op.title)+'</b><small>'+esc(need.enabled?'Товар готов к применению':'Нужен '+needProduct.name)+'</small></span><i>›</i></button>':'')+
   (visit?.jobs.some(j=>!j.done)?'<button data-stock-panel="practice"><img src="./assets/staff-city/card-08.webp" alt=""><span><b>Задания специалиста</b><small>Образцы бесплатно · купленный товар даёт +20% к награде</small></span><i>›</i></button>':'')+
   (packing&&(packing.status==='ready'||packing.status==='active')?'<button data-stock-panel="pack"><span class="stock-job-icon"><svg><use href="#i-box"/></svg></span><span><b>Собери поставку ТИАН</b><small>Мини-игра: найди нужные товары</small></span><i>›</i></button>':'')+'</div>';
   if(html!==lastWorkbench){lastWorkbench=html;work.innerHTML=html;}
 }
 $('stock-workbench').addEventListener('click',e=>{const focus=e.target.closest('[data-stock-focus]')?.dataset.stockFocus,panel=e.target.closest('[data-stock-panel]')?.dataset.stockPanel;if(focus){const card=$('product-'+focus),details=card?.closest('details');if(details)details.open=true;card?.scrollIntoView({block:'center',behavior:'smooth'});card?.classList.add('expert-spotlight');setTimeout(()=>card?.classList.remove('expert-spotlight'),1800);}else if(panel==='kit')$('stock-management').click();else if(panel)onStockAction?.(panel);});
 function renderCatalog(s,c,bonus){
   buildCatalog();
   if($('panel-catalog').hidden)return;
   renderWorkbench(s);
   const equipped=activeLoadout(s),config=managementUnlocked(s),tests=ensureProduction(s).tests,level=farmLevel(s),states=[];
   const stockKey=JSON.stringify([s.network?.active,s.levels,s.upgradeInvestments?.[s.network?.active],s.campaign?.owned,Math.floor(s.money),tests,equipped,config,s.management?.cities,s.strategy?.cities,s.production?.auto,s.life?.cities?.[s.network?.active]?.mastered,s.tutorial?.finished]);if(stockKey===lastStockKey)return;lastStockKey=stockKey;
   const activeBonuses=Object.entries(bonus).filter(([,v])=>v),bonusKey=JSON.stringify(activeBonuses);
   if(lastBonusKey!==bonusKey){lastBonusKey=bonusKey;const strip=$('bonus-strip');strip.querySelector('[data-stock-bonus-caption]').textContent=activeBonuses.length?'Бонусы работают сразу после покупки':'Купи первый товар для постоянного усиления';strip.querySelector('[data-stock-bonuses]').innerHTML=activeBonuses.length?activeBonuses.map(([k,v])=>`<span><b>${k.endsWith('Cost')||['feed','water','testDiscount','careSpeed'].includes(k)?'−':'+'}${k==='batch'?v:Math.round(v*100)}${k==='batch'?' л':'%'}</b>${esc(effectNames[k])}</span>`).join(''):'<p>Товары улучшают экономику фермы. Расходные тесты 4Sensor используются в лаборатории.</p>';}
   const manager=$('stock-management'),managerSub=manager.querySelector('small');managerSub.textContent='Выбрать до двух товаров для усиления событий и рейсов. '+equipped.length+' / 2 в комплекте';
   for(const p of visibleProducts){
     const card=$('product-'+p.id);if(!card)continue;const btn=card.querySelector('[data-product]'),equip=card.querySelector('[data-stock-config]'),go=card.querySelector('[data-stock-go]'),badge=card.querySelector('[data-stock-state]'),tip=card.querySelector('[data-stock-tip]'),stock=card.querySelector('[data-stock-stock]'),consumable=s.rulesRevision===3&&p.id==='test',owned=!consumable&&c.owned.includes(p.id),low=!consumable&&level<p.level,cost=productPrice(s,p),cash=s.money>=cost,full=consumable&&tests>10000-SENSOR_PACK_SIZE,assigned=equipped.includes(p.id),group=owned?'owned':low?'locked':'open';
     states.push([p.id,group]);card.dataset.stockKind=group;card.classList.toggle('owned',owned);card.classList.toggle('locked',!owned&&low);card.classList.toggle('affordable',!owned&&!low&&cash&&!full);
     btn.disabled=owned||low||!cash||full;badge.textContent=owned?assigned?'В комплекте':'Куплено':low?'Уровень '+p.level:consumable?'Расходник':cash?'Можно купить':'Нужно накопить';
     const elsewhere=Object.entries(s.management?.cities||{}).find(([id,row])=>id!==s.network?.active&&row.loadout?.includes(p.id));equip.hidden=!owned||!config;equip.disabled=!!elsewhere;equip.textContent=assigned?'✓ В комплекте · снять':elsewhere?'В другом городе':equipped.length>=2?'Сменить комплект':'＋ В рабочий комплект';equip.title=stockKitHint(p.id)+' · бонус за подходящие задания';equip.setAttribute('aria-label',(assigned?'Снять из комплекта: ':'В комплект: ')+p.name);
     const [dest,label]=stockDestination(s,p);go.hidden=(!owned&&!(consumable&&tests>0))||(['academy','event'].includes(dest)&&!featureUnlocked(s,dest));go.textContent=label;go.dataset.stockDestination=dest;
     const f=stockForecast(s,p),prereq=stockReadiness(s,p);const forecast=card.querySelector('[data-stock-forecast]'),html='<small>'+esc(prereq||f.label)+'</small><b>'+esc(f.before)+' <i>→</i> '+esc(f.after)+'</b>';if(forecast.dataset.html!==html){forecast.dataset.html=html;forecast.innerHTML=html;}
     stock.hidden=!consumable;if(consumable){card.querySelector('.product-benefit').textContent=SENSOR_PACK_SIZE+' игровых проверок';stock.textContent='В наличии: '+fmt(tests)+' тестов';}
     $('product-price-'+p.id).textContent=owned?'Бонус активен':low?'С уровня '+p.level:full?'Запас заполнен':cash?'Купить · '+fmt(cost):fmt(cost)+' монет';
     tip.textContent=owned?(stockReadiness(s,p)||'Постоянный эффект действует'):low?'Ещё '+Math.max(1,p.level-level)+' ур. · '+fmt(cost)+' монет':full?'Используй тесты в лаборатории':!cash?'Не хватает '+fmt(Math.ceil(cost-s.money))+' монет':consumable?'Набор из '+SENSOR_PACK_SIZE+' тестов':'Разовая покупка';
     btn.setAttribute('aria-label',owned?`${p.name}: бонус активен`:low?`${p.name}: откроется на уровне ${p.level}`:full?'Запас тестов заполнен':`Купить ${p.name} за ${fmt(cost)} игровых монет`);
   }
   const key=JSON.stringify(states);if(key!==lastGroupsKey){lastGroupsKey=key;for(const [id,g] of states){const target=document.querySelector('[data-stock-grid="'+g+'"]'),card=$('product-'+id);target.append(card);}for(const [g] of groups){const section=document.querySelector('[data-stock-section="'+g+'"]');section.hidden=!states.some(([id,k])=>k===g&&!$('product-'+id).hidden);}}
 }
 $('product-list').addEventListener('error',e=>{if(e.target.tagName==='IMG'){const card=e.target.closest('.product-card');if(card){card.hidden=true;const section=card.closest('.stock-section');if(section&&!section.querySelector('.product-card:not([hidden])'))section.hidden=true;}}},true);
 $('product-list').addEventListener('click',e=>{
   const go=e.target.closest('[data-stock-go]');if(go){onStockAction?.(go.dataset.stockDestination);return;}
   const config=e.target.closest('[data-stock-config]');if(config){if(config.hidden||config.disabled)return;const s=getState(),id=config.dataset.stockConfig,kit=activeLoadout(s);if(kit.length>=2&&!kit.includes(id)){$('stock-management').click();return;}action(()=>{if(setLoadout(getState(),kit.includes(id)?kit.filter(x=>x!==id):[...kit,id]))notify(kit.includes(id)?'Товар снят с комплекта':'Товар добавлен в рабочий комплект');});return;}
   const b=e.target.closest('[data-product]');if(!b)return;
   action(()=>{let s=getState();const ok=buyProduct(s,b.dataset.product);if(ok&&b.dataset.product!=='test')notify('Товар работает на ферме: '+bonusLabel(find(b.dataset.product)));if(ok&&b.dataset.product==='test'&&s.rulesRevision===3){notify('4Sensor: +'+SENSOR_PACK_SIZE+' игровых тестов');onSensorPurchase?.();}});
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
   const bonus=bookBonuses(s);renderCatalog(s,c,bonus);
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
 return{render(s){renderCampaign(s);challenges.render(s);},reset(){lastStockKey='';lastWorkbench='';challenges.reset();currentQuiz=null;quizFeedback='';quizDone=false;visibleDay=null;displayDay=null;quizTerminal=false;}};
}
