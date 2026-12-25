import {initMiniGamesUI} from './mini-games-ui.mjs?v=2500';
import {miniGameStatus} from './mini-games.mjs?v=2500';
import {initActivityHub} from './activity-hub.mjs?v=2500';
import {initProcessingUI} from './processing-ui.mjs?v=2500';
import {processingStatus,localMarketStatus} from './processing-market.mjs?v=2500';
import {initOpportunityUI} from './opportunity-ui.mjs?v=2500';
import {opportunityStatus} from './farm-opportunities.mjs?v=2500';
import {initStrategyUI} from './strategy-ui.mjs?v=2500';
import {strategyOptions,cityOpportunity,weeklyLeague} from './strategy-weekly.mjs?v=2500';
import {initManagementUI} from './management-ui.mjs?v=2500';
import {initDiscoveryUI} from './discovery-ui.mjs?v=2500';
import {initDispatchUI} from './dispatch-ui.mjs?v=2500';
import {initLifeUI} from './life-ui.mjs?v=2500';
import {goalPlan} from './goal-plan.mjs?v=2500';
import {upgradeForecast,upgradeDescriptions} from './upgrade-preview.mjs?v=2500';
import {initMilkingUI} from './milking-ui.mjs?v=2415';
import {development} from './world-development.mjs?v=2501';
import {landscapingProfile} from './landscape-upgrades.mjs?v=2421';
import {skyFrame,clockAngle} from './day-night.mjs?v=2411';
import {beginCommands,endCommands} from './command-capture.mjs?v=241';
import {createRankedClient} from './ranked-client.mjs?v=2500';
import {initRankedUI} from './ranked-ui.mjs?v=246';
import {investmentProgress,investmentPlan} from './upgrade-investments.mjs?v=2421';
import {initBackupUI} from './backup-ui.mjs?v=2500';
import {setupMobileViewport} from './mobile-viewport.mjs?v=241';
import {initExpertUI} from './expert-ui.mjs?v=2500';
import {initObjectIntro,queueIntro} from './object-intro.mjs?v=2500';
import {tutorialStep,tutorialAllowsTab,tutorialAllowsUpgrade} from './tutorial-core.mjs?v=2500';
import {initSpecialUI} from './special-ui.mjs?v=2500';
import {festivalOrder,contractOrder} from './special-orders.mjs?v=2500';
import {formatSaleAmount} from './tutorial-core.mjs?v=2500';
import {initTutorial} from './tutorial-ui.mjs?v=2500';
import {PREVIEW_KEY,initPreviewNetwork} from './preview-network.mjs?v=2500';
import {initAchievements} from './achievement-ui.mjs?v=2500';
import {featureUnlocked} from './achievements.mjs?v=241';
import {createAudioEngine,soundSnapshot,soundChanges} from './audio.mjs?v=241';
import {ensureRules,penCapacity,cityIndex,objectStage,objectNext,stageProgress,visualStage,cowAppearance,barnAppearance,hasVisualTransition} from './farm-rules.mjs?v=2421';
import {assetNames} from './farm-assets.mjs?v=2501';
import {initPlayUI} from './farm-play-ui.mjs?v=2500';
import {ensurePlay,addXP,claimMarket} from './farm-play.mjs?v=2421';
import {initBoard} from './board-ui.mjs?v=2500';
import {boardOrders,activeBoardPickup,settleBoardPickups} from './order-board.mjs?v=2500';
import {ensureEconomy,buyEconomic,upgradeRequirement,saleQuote,sellMarket,marketOrder,fulfillMarket,territoryBonus,marketUnitPrices} from './economy.mjs?v=2500';
import {initNetworkUI} from './network-ui.mjs?v=2500';
import {ensureNetwork,advanceNetwork,recordCityOrders,recordCityRevenue,activeCity,cities} from './network.mjs?v=2500';
import {initProductionUI} from './production-ui.mjs?v=2500';
import {ensureSensorEconomy,ensureProduction,storedMilk,productionSize,milkingCycle,autoCoolingTime,feederYield,drinkerSaving,penYield,staffYield,labDuration,advanceProduction,canMilk,care,milkBatch,startCooling,startLab,needsManualCheck,careInterval} from './production.mjs?v=2500';
import {makeWorld} from './world.mjs?v=2500';
import {initCampaignUI} from './campaign-ui.mjs?v=2502';
import {ensureCampaign} from './campaign.mjs?v=2500';
import {KEY,upgrades,fresh,restore,grantTestCoins,grantTestLevels,price,perTap,perSecond,capacity,milkPrice,farmLevel,advance,tap,sell,buy,order,fulfill} from './game.mjs?v=2500';
import {cowNames,barnNames,milkerCard,coolerCard,labCard,feederCard,drinkerCard,staffCard,territoryCard} from './passports.mjs?v=241';
setupMobileViewport();
const $=id=>document.getElementById(id);
const fullscreenButton=$('fullscreen-game');
const updateFullscreen=()=>{const on=!!(document.fullscreenElement||document.webkitFullscreenElement);fullscreenButton.hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);fullscreenButton.setAttribute('aria-label',on?'Выйти из полноэкранного режима':'Полноэкранный режим');fullscreenButton.title=fullscreenButton.getAttribute('aria-label');fullscreenButton.setAttribute('aria-pressed',String(on));};
fullscreenButton.addEventListener('click',async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement){const exit=document.exitFullscreen||document.webkitExitFullscreen;await exit?.call(document);}else{const enter=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;await enter?.call(document.documentElement);}}catch{notify('Полноэкранный режим недоступен в этом браузере');}updateFullscreen();});
document.addEventListener('fullscreenchange',updateFullscreen);document.addEventListener('webkitfullscreenchange',updateFullscreen);updateFullscreen();
const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const fmt=n=>nf.format(Math.floor(n));
const decimalFormat=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const decimal=n=>decimalFormat.format(n);
const hudNumber=n=>n>=1e6?`${decimal(n/1e6)}м`:n>=1e4?`${decimal(n/1e3)}к`:fmt(n);
const icon=name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const launchParams=new URL(location.href).searchParams,publicRelease=location.hostname.endsWith('.github.io'),previewMode=!publicRelease&&launchParams.get('preview-network')==='1',trainingMode=!publicRelease&&!previewMode&&launchParams.get('training')==='1';const storageKey=previewMode?PREVIEW_KEY:trainingMode?'tian-farm-training-v1':(publicRelease||launchParams.get('fresh-farm')==='1')?'tian-farm-fresh-v2':KEY;
let raw=null, storageOk=true;
try {raw=localStorage.getItem(storageKey);}catch{storageOk=false;}
let {state:s,offline}=restore(raw);ensureCampaign(s);ensureProduction(s);ensureEconomy(s,!raw);ensureNetwork(s);ensureRules(s);ensureSensorEconomy(s,!raw);ensureProduction(s).playMode=true;ensurePlay(s);if(raw&&!s.tutorial&&s.levels.milker>0&&s.levels.cooler>0&&(s.network?.orders?.kirov||0)>0)s.tutorial={version:1,dismissed:true,finished:false,feed:false,water:false,map:false};if(s.tutorial?.dismissed&&!s.tutorial.finished&&s.network?.unlocked?.length===1&&!(s.levels.milker>0&&s.levels.cooler>0&&(s.network?.orders?.kirov||0)>0))s.tutorial.dismissed=false;if(previewMode){initPreviewNetwork(s);ensurePlay(s);document.querySelector('.game-shell').classList.add('preview-mode');$('preview-ribbon').hidden=false;}else if(trainingMode){$('preview-ribbon').hidden=false;$('preview-ribbon').textContent='ОБУЧЕНИЕ · ТЕСТ ↗';}
let toastTimer, lastFrame=Date.now(), lastSave=Date.now(), lastRender=0,lastFullRender=0,restoringBackup=false,rankClient=null,rankUI=null,rankLastSync=0;
let audioStorage=null;try{audioStorage=localStorage;}catch{}const farmAudio=createAudioEngine({storage:audioStorage});
const farmVisible=()=>!document.hidden&&!$('panel-farm').hidden&&!document.querySelector('dialog[open]');
function audioEvent(name,opts={}){farmAudio.play(name,opts);}
// Start from a real click/tap or keyboard activation, never unsolicited autoplay.
for(const type of ['pointerup','click','keydown'])document.addEventListener(type,()=>{if(farmAudio.status==='locked'||farmAudio.status==='paused'||farmAudio.status==='loading')farmAudio.unlock();},{capture:true,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('button:not(:disabled)');if(b&&!['music-toggle','effects-toggle','audio-preview'].includes(b.id))audioEvent('tap',{minInterval:.075});},true);
farmAudio.subscribe((settings,status)=>{for(const channel of ['music','effects']){const range=$(channel+'-volume'),toggle=$(channel+'-toggle');range.value=settings[channel];$(channel+'-value').textContent=settings[channel]+'%';toggle.setAttribute('aria-checked',String(settings[channel]>0));} $('audio-status').textContent=({locked:'Музыка начнётся после первого нажатия.',loading:'Загружается мелодия…',playing:'Фоновая музыка играет.',muted:'Фоновая музыка выключена.',paused:'Звук приостановлен.',unavailable:'Звук недоступен в этом браузере.'})[status];$('audio-preview').disabled=settings.effects===0||status==='unavailable';$('help-dialog').dataset.audioState=status;});
for(const channel of ['music','effects']){$(channel+'-volume').addEventListener('input',e=>farmAudio.set(channel,e.target.value));$(channel+'-volume').addEventListener('change',()=>{if(channel==='effects')audioEvent('coin');});$(channel+'-toggle').addEventListener('click',()=>{farmAudio.toggle(channel);if(channel==='effects'&&farmAudio.settings.effects)audioEvent('tap');});}
$('audio-preview').addEventListener('click',async()=>{await farmAudio.unlock();audioEvent('coin',{minInterval:.04});});
function settingsView(view){for(const b of document.querySelectorAll('[data-settings-view]')){const active=b.dataset.settingsView===view;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;}for(const name of ['sound','guide','backup'])$('settings-'+name).hidden=name!==view;document.querySelector('.settings-content').scrollTop=0;}
for(const b of document.querySelectorAll('[data-settings-view]')){b.addEventListener('click',()=>settingsView(b.dataset.settingsView));b.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const views=['sound','guide','backup'],index=views.indexOf(b.dataset.settingsView),next=views[(index+(e.key==='ArrowRight'?1:-1)+views.length)%views.length];settingsView(next);$('settings-'+next+'-tab').focus();}});}
settingsView('sound');
let skyMode='auto',skyEpoch=Date.now();
try{const skySaved=JSON.parse(localStorage.getItem('tian-farm-sky-v1')||'null');if(skySaved&&['auto','day','night'].includes(skySaved.mode)&&Number.isFinite(skySaved.epoch)){skyMode=skySaved.mode;skyEpoch=skySaved.epoch;}else localStorage.setItem('tian-farm-sky-v1',JSON.stringify({mode:skyMode,epoch:skyEpoch}));}catch{}
const getSky=()=>skyFrame(Date.now(),skyEpoch,skyMode);
function updateSkyUI(){const sky=getSky();$('sky-clock').textContent=sky.time;$('sky-clock').dateTime=sky.time;$('clock-dial').setAttribute('transform','rotate('+clockAngle(sky.hour)+' 48 48)');$('farm-clock').dataset.phase=sky.phase;$('farm-clock').setAttribute('aria-label','Игровые часы: '+sky.time+', '+({day:'день',night:'ночь',dawn:'рассвет',dusk:'закат'})[sky.phase]);for(const b of document.querySelectorAll('[data-sky-mode]'))b.setAttribute('aria-pressed',String(b.dataset.skyMode===skyMode));}
for(const b of document.querySelectorAll('[data-sky-mode]'))b.addEventListener('click',()=>{skyMode=b.dataset.skyMode;try{localStorage.setItem('tian-farm-sky-v1',JSON.stringify({mode:skyMode,epoch:skyEpoch}));}catch{}updateSkyUI();});
updateSkyUI();setInterval(updateSkyUI,1000);
let nextMoo=Date.now()+18000;

function notify(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3000);}
function save(){if(restoringBackup||publicRelease||rankClient?.active)return;s.last=Date.now();try{localStorage.setItem(storageKey,JSON.stringify(s));storageOk=true;}catch{storageOk=false;}$('save-status').textContent=storageOk?'Прогресс сохраняется на устройстве':'Сохранение недоступно в этом браузере';}
function tick(){if(publicRelease&&!rankClient?.ready){lastFrame=Date.now();return;}ensureRules(s);ensureSensorEconomy(s);ensureProduction(s).playMode=true;ensurePlay(s);const now=Date.now();const dt=Math.min(7200,Math.max(0,(now-lastFrame)/1000)),before=soundSnapshot(s);advanceProduction(s,dt);const paid=settleBoardPickups(s,now);if(paid.length&&!document.hidden){coinFeedback(paid.reduce((n,x)=>n+x.reward,0));notify('Машина уехала · оплата получена');}const pending=claimMarket(s,now);if(pending)recordCityRevenue(s,pending);advanceNetwork(s,dt);lastFrame=now;if(dt<2&&farmVisible()){for(const name of soundChanges(before,soundSnapshot(s),'auto'))audioEvent(name,{volume:.42,minInterval:9});if(now>=nextMoo&&s.levels.cow>0){nextMoo=now+25000+Math.random()*18000;audioEvent('moo',{volume:.55,minInterval:20});}}}
const detailFormat=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const detailed=n=>detailFormat.format(n);
let forecastKey='',forecastCache={};
function refreshForecasts(s){const city=s.network?.active||'kirov',key=JSON.stringify([city,s.levels,s.upgradeInvestments?.[city],s.campaign?.owned,s.tutorial?.finished,s.tutorial?.dismissed,s.production?.auto,s.management?.cities?.[city],s.life?.cities?.[city]?.mastered]);if(key===forecastKey)return;forecastKey=key;forecastCache=Object.fromEntries(upgrades.map(u=>[u.id,upgradeForecast(s,u.id)]));}
function showForecast(id,f){const node=$('effect-'+id);const html=(f.rows.length?`<div class="forecast-head"><span>ЧТО ИЗМЕНИТСЯ</span><span>СЕЙЧАС → ПОСЛЕ</span></div>`:'')+f.rows.map(r=>`<div class="forecast-row"><span>${r.label}</span><b><span class="forecast-before">${r.before}</span><i aria-hidden="true">→</i><strong class="${r.changed?'':'same'}">${r.after}</strong></b></div>`).join('')+(f.note?`<small class="forecast-note">${icon('info')}${f.note}</small>`:'');if(node.dataset.html!==html){node.dataset.html=html;node.innerHTML=html;}node.hidden=!html;}
$('upgrade-list').innerHTML=upgrades.map(u=>`<article class="upgrade" id="upgrade-${u.id}"><div class="upgrade-top"><div class="upgrade-art"><img src="./assets/${['cow','barn'].includes(u.id)||Object.hasOwn(assetNames,u.id)?'upgrade-cards/'+u.id+'-1.webp':'upgrades/'+u.id+'.svg'}" alt=""></div><div class="upgrade-copy"><div class="upgrade-meta"><span class="upgrade-level" id="lv-${u.id}"></span><span class="upgrade-status" id="upgrade-status-${u.id}"></span></div><h2>${u.id==='cow'?'Бурёнки':u.name}</h2><p class="upgrade-purpose">${upgradeDescriptions[u.id]||u.text}</p></div></div><div class="upgrade-effect" id="effect-${u.id}"></div><p class="upgrade-requirement" id="upgrade-need-${u.id}" hidden></p><div class="upgrade-footer"><div class="upgrade-visual"><small class="visual-progress" id="visual-${u.id}"></small><div class="object-progress" id="object-progress-${u.id}" role="progressbar" aria-label="Прогресс внешнего вида" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><button class="buy-button" data-buy="${u.id}" aria-label="Купить: ${u.name}"><span class="upgrade-buy-label" id="buy-label-${u.id}">Улучшить</span><span class="upgrade-buy-value">${icon('coin')}<b id="cost-${u.id}"></b></span></button></div></article>`).join('');
const awardsUI=initAchievements({getState:()=>s,action,fmt,icon,onReward:n=>coinFeedback(n)});
const campaignUI=initCampaignUI({getState:()=>s,action,notify,fmt,icon,onReward:n=>coinFeedback(n),onSensorPurchase:()=>productionUI.afterSensorPurchase(),onStockAction:stockNavigate});
const networkUI=initNetworkUI({getState:()=>s,action,notify,fmt,onFinish:()=>{notify('🏆 Сеть ТИАН создана! +2 500 монет');$('travel-destination').textContent='Головной комплекс ТИАН';$('travel-overlay').querySelector('.travel-icon').textContent='🏆';$('travel-overlay').dataset.travel='award';$('travel-overlay').querySelector('small').textContent='ПУТЬ ЗАВЕРШЁН';$('travel-overlay').hidden=false;setTimeout(()=>$('travel-overlay').hidden=true,3200);},onTravel:city=>{world.reset();productionUI.reset();$('travel-overlay').querySelector('.travel-icon').textContent='🚚';$('travel-overlay').dataset.travel='truck';$('travel-overlay').querySelector('small').textContent='НОВЫЙ ГОРОД';$('travel-destination').textContent=city.name;$('travel-overlay').hidden=false;setTimeout(()=>$('travel-overlay').hidden=true,1900);document.querySelector('[data-tab="farm"]').click();}});
const manualMilking=initMilkingUI({getState:()=>s,canMilk,productionSize,fmt:d=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(d),onComplete:()=>action(()=>{const n=milkBatch(s);if(n){popWallet('milk');smallFeedback(n,'milk');audioEvent('milk');}else notify('Дойка пока недоступна');})});
function requestMilk(){
 if(s.levels.milker>0){notify('Автодоение уже работает');return false;}
 if(!canMilk(s)){const p=ensureProduction(s);notify(p.milkingLeft>0?'Молоко ещё копится':p.feed<10||p.water<10?'Бурёнке нужен уход':'Освободи хранилище');return false;}
 return manualMilking.open();
}
const productionUI=initProductionUI({getState:()=>s,action,notify,fmt,icon,requestMilk,onSell:sellNow});
let purchaseInProgress=false;
const expertUI=initExpertUI({getState:()=>s,action,fmt,notify,onReward:n=>coinFeedback(n),learning:()=>!!tutorialStep(s,previewMode),openProduct:id=>{chooseTab('catalog');requestAnimationFrame(()=>{const card=$('product-'+id);card?.scrollIntoView({block:'center',behavior:'smooth'});card?.classList.add('expert-spotlight');setTimeout(()=>card?.classList.remove('expert-spotlight'),2600);});}});
const objectIntro=initObjectIntro({getState:()=>s,save,preview:previewMode,onlineCommand,onLabGuide:done=>productionUI.startLabGuide(done)});
const specialUI=initSpecialUI({getState:()=>s,action,fmt,notify,onReward:n=>coinFeedback(n),openOrders:()=>chooseTab('orders'),onFestival:()=>{chooseTab('farm');requestAnimationFrame(()=>farm3d?.reveal('festival',4200));},onContractArrive:()=>{notify('Для тебя доступен особый контракт!');if(farmVisible()&&!tutorialStep(s,previewMode))farm3d?.update(s);},onContractDone:()=>{chooseTab('farm');requestAnimationFrame(()=>farm3d?.reveal('contract',4200));}});
const boardUI=initBoard({getState:()=>s,action,notify,fmt,icon,onDelivered:n=>coinFeedback(n),onPickup:()=>{setTimeout(()=>{chooseTab('farm');world.showMap();farm3d?.update(s);requestAnimationFrame(()=>farm3d?.reveal('board-pickup',5000));},120);},onWatchPickup:()=>{chooseTab('farm');world.showMap();farm3d?.update(s);requestAnimationFrame(()=>farm3d?.reveal('board-pickup',5000));}});
const dispatchUI=initDispatchUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback,onDepart:()=>{farm3d?.update(s);}});
const playUI=initPlayUI({getState:()=>s,action,notify,fmt,icon,requestMilk,onRevenue:n=>{recordCityRevenue(s,n);coinFeedback(n);},onMilk:n=>{popWallet('milk');smallFeedback(n,'milk');},openHerd:()=>productionUI.open('herd')});
const lifeUI=initLifeUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback,learning:()=>!!tutorialStep(s,previewMode),openExpert:()=>expertUI.open(),go:mode=>{if(mode==='order'){chooseTab('orders');return;}chooseTab('farm');if(mode==='cold'){productionUI.open('cooling');return;}if(mode==='check'){productionUI.open('lab');return;}if(mode==='care')playUI.tools('cow');else if(mode==='milk'){if(canMilk(s))playUI.doCare('milk');else notify('Надой собирается на ферме.');}}});
const processingUI=initProcessingUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback});
const opportunityUI=initOpportunityUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback,go:(tab,product)=>{chooseTab(tab);if(product)requestAnimationFrame(()=>document.getElementById('product-'+product)?.scrollIntoView({block:'center',behavior:'smooth'}));},learning:()=>!!tutorialStep(s,previewMode)});
const strategyUI=initStrategyUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback,learning:()=>!!tutorialStep(s,previewMode),fetchWeekly:()=>rankClient?.active?rankClient.weekly():Promise.resolve(null)});
const miniUI=initMiniGamesUI({getState:()=>s,action,fmt,notify,onReward:coinFeedback});
const activityHub=initActivityHub({getState:()=>s,learning:()=>!!tutorialStep(s,previewMode),describe:describeActivities,open:openActivity});
function stockNavigate(id){
 if(id==='lab'||id==='cooling'){chooseTab('farm');productionUI.open(id);return;}
 if(id==='care'||id==='herd'){chooseTab('farm');productionUI.open('herd');return;}
 if(id==='pack'){miniUI.open('pack');return;}
 if(id==='practice'){expertUI.open();return;}
 if(id==='situation'){opportunityUI.open('situation');return;}
 if(id==='dispatch'){chooseTab('orders');dispatchUI.open();return;}
 if(id==='life'){lifeUI.open();return;}
 chooseTab(id);
}
function openActivity(id){
 if(id==='orders'){chooseTab('orders');return;}
 if(id==='workshop'){processingUI.open('workshop');return;}
 if(id==='care'){chooseTab('farm');playUI.tools('cow');return;}
 if(id==='events'){opportunityUI.open('situation');return;}
 if(id==='auction'){opportunityUI.open('auction');return;}
 if(id==='strategy'){strategyUI.open();return;}
 if(id==='daily'){chooseTab('daily');return;}
 if(id==='games'){miniUI.open();return;}
 if(id==='life'){lifeUI.open();return;}
}
function describeActivities(s){
 const p=ensureProduction(s),board=boardOrders(s),pickup=activeBoardPickup(s),orders=pickup?0:board.filter(o=>o.ready).length,workshop=processingStatus(s),market=localMarketStatus(s),op=opportunityStatus(s),lv=s.levels,mini=miniGameStatus(s),low=p.feed<35||p.water<35,job=workshop.job;
 const rows=[
 {id:'orders',title:'Поставки молока',detail:pickup?'Машина забирает молоко. Можно заняться другими делами, пока покупатель в пути.':orders?'Покупатели готовы забрать молоко. Выбери заказ и дождись машины.':'Проверь, сколько молока нужно для следующего заказа.',short:pickup?'Машина в пути':orders?'Есть заказ':'Заказы',badge:orders?orders+' готово':'',kicker:'ПОКУПАТЕЛИ',ready:orders>0,cta:'К заказам'},
 {id:'workshop',title:'Молочная мастерская',detail:job?(job.ready?'Партия готова! Забери продукцию и найди выгодную цену.':'Мастерская работает. Пока можно заняться фермой.'):'Сделай йогурт, масло или сыр и продай по сегодняшней цене.',short:job?.ready?'Партия готова':'Мастерская',badge:job&&!job.ready?'В производстве':market.featured.length?'Есть выгодный спрос':'',kicker:'ПРОИЗВОДСТВО',unlocked:workshop.unlocked,ready:!!job?.ready||(!job&&workshop.recipes.some(r=>r.ready)),cta:'В мастерскую'},
 {id:'care',title:'Уход за коровами',detail:low?'Пополняй корм и воду, чтобы коровы давали больше молока.':'Проверь животных, их корм и воду. Хороший уход ускоряет работу.',short:low?'Нужен уход':'Уход за стадом',kicker:'СТАДО',ready:low,cta:'К коровам'},
 {id:'events',title:'Ситуации на ферме',detail:'Выбирай решение для хозяйства и применяй подходящие товары ТИАН.',short:'Новая ситуация',kicker:'СОБЫТИЯ',unlocked:!!op.situation,ready:!!op.situation,cta:'Разобраться'},
 {id:'auction',title:'Редкие торги',detail:'Выбирай выгодную заявку, пока покупатель не уехал.',short:'Редкие торги',kicker:'ОСОБЫЕ ЗАКАЗЫ',unlocked:!!(op.auction||op.auctionWaiting),ready:!!op.auctionReady,cta:'На торги'},
 {id:'strategy',title:'План хозяйства',detail:'Выбери своё направление, выполни условия местного партнёра и посоревнуйся с игроками.',short:'План и лига',kicker:'РАЗВИТИЕ',unlocked:lv.cow>=2&&lv.barn>=1,cta:'Выбрать план'},
 {id:'games',title:'Мини-игры',detail:'Загружай молоковоз, ухаживай за коровой и собирай посылки ТИАН. Короткие занятия с наградами.',short:mini.ready?'Мини-игра готова':'Мини-игры',badge:mini.label||'',kicker:'ИНТЕРАКТИВ',unlocked:mini.unlocked,ready:mini.ready,cta:'Играть'},
 {id:'life',title:'Жизнь фермы',detail:'Встречай специалистов, открывай коллекции, управляй сменой и исследуй окрестности.',short:'Жизнь фермы',kicker:'ИССЛЕДОВАНИЕ',cta:'Исследовать'},
 {id:'daily',title:'Задания дня',detail:'Выполняй небольшие цели и получай награды за развитие.',short:'Задания дня',kicker:'НАГРАДЫ',cta:'К заданиям'}
 ];
 const recommend=low?'care':job?.ready?'workshop':orders?'orders':op.auctionReady?'auction':op.situation?'events':mini.ready?'games':rows.find(r=>r.ready)?.id||'life';
 const next=!workshop.unlocked?'Купи охладитель, чтобы открыть производство.':lv.cooler<2?'Вторая ступень охлаждения откроет масло.':lv.lab<1?'Лаборатория откроет сыр.':'Развивай ферму и открывай новые города.';
 return {city:activeCity(s)?.name||'Ферма',rows,recommend,next};
}
const managementUI=initManagementUI({getState:()=>s,action,notify});
const discoveryUI=initDiscoveryUI({getState:()=>s,action,notify,goFarm:()=>{chooseTab('farm');world.showMap();},snapshot:cb=>farm3d?.capturePhoto(cb),fetchCommunity:()=>rankClient?.community(),claimCommunity:()=>rankClient?.claimCommunity()});
$('stock-management').onclick=()=>managementUI.open('stock');
$('manage-open').onclick=()=>{$('life-dialog').close();managementUI.open();};$('discover-open').onclick=()=>{$('life-dialog').close();discoveryUI.open();};

const tutorialUI=initTutorial({getState:()=>s,preview:previewMode,save,openTab:chooseTab,openCare:()=>playUI.tools('cow'),closeCare:()=>playUI.closeTray(),openMap:()=>$('region-map').click(),closeSettings:()=>closeHelp(),fmt,onlineCommand});
$('tool-care').addEventListener('click',()=>s.levels.cow?playUI.tools('cow'):document.querySelector('[data-tab="upgrades"]').click());
$('tool-market').addEventListener('click',sellNow);$('tool-lab').addEventListener('click',()=>productionUI.open('lab'));$('yield-action').addEventListener('click',()=>canMilk(s)?playUI.doCare('milk'):playUI.tools('cow'));$('yield-sell').addEventListener('click',sellNow);$('tool-inventory').addEventListener('click',()=>playUI.open('inventory'));$('feed-stock').addEventListener('click',()=>playUI.tools('cow'));$('build-plot').addEventListener('click',()=>playUI.build('plot'));$('build-mixer').addEventListener('click',()=>playUI.build('mixer'));
$('farm-goal').addEventListener('click',()=>{const goal=goalPlan(s);if(goal.action==='map'){$('region-map').click();return;}if(goal.action==='farm'){if(saleQuote(s).total>0){$('yield-sell').focus();notify('Продай молоко, чтобы выполнить цель по выручке');}else notify('Собери молоко и продай его');return;}chooseTab(goal.action);if(goal.id)requestAnimationFrame(()=>$('upgrade-'+goal.id)?.scrollIntoView({block:'center',behavior:'smooth'}));});
$('care-quick').addEventListener('click',()=>s.levels.cow?playUI.tools('cow'):document.querySelector('[data-tab="upgrades"]').click());
$('milk-inventory').addEventListener('click',()=>playUI.open('inventory'));
$('level-goals').addEventListener('click',()=>document.querySelector('[data-tab="awards"]').click());$('daily-back').addEventListener('click',()=>document.querySelector('[data-tab="farm"]').click());
let farm3d=null;
const world=makeWorld({getState:()=>s,icon,onCollect:collectMilk,onFacility:id=>{if(id==='barn'&&s.levels.barn<1){notify('Сначала построй коровник');document.querySelector('[data-tab="upgrades"]').click();}else productionUI.open(id==='cooler'?'cooling':id==='lab'?'lab':'herd');},onMode:mode=>farm3d?.setMode(mode)});
function worldAction(kind){
 if(kind==='processing'){processingUI.open('workshop');return true;}if(kind==='catalog'&&tutorialAllowsTab(s,previewMode,'catalog')){chooseTab('catalog');return true;}
 if(discoveryUI.photoMode&&kind.startsWith('photo:'))return discoveryUI.capture(kind);if(kind.startsWith('photo:')){notify('Открой фотоохоту в разделе «Жизнь фермы».');return true;}
 if(kind==='dispatch'||kind==='logistics'){dispatchUI.open();return true;}if(kind==='expert'){if(!tutorialStep(s,previewMode)){expertUI.open();return true;}return false;}
 if(kind.startsWith('plot:')||kind==='mixer')return false;if(kind==='market')return false;if(kind==='cow'){if(canMilk(s))playUI.doCare('milk');else playUI.tools('cow');return true;}if(kind==='feed'||kind==='water'){playUI.doCare(kind);return true;}
 if(kind==='contract'){if(tutorialAllowsTab(s,previewMode,'orders'))specialUI.openContract();return true;}if(kind==='festival'){if(!tutorialStep(s,previewMode)){specialUI.open();return true;}return false;}if(kind==='orders'){document.querySelector('[data-tab="orders"]').click();return true;}
 let success=false;
 action(()=>{
  const p=ensureProduction(s);
  if(kind==='barn'){requestMilk();return;}
  if(kind==='cooling'){productionUI.open('cooling');return;}
  if(kind==='lab'){if(needsManualCheck(s)){productionUI.open('lab');return;}productionUI.open('lab');notify(p.autoTest?'Автоанализ включён.':'Анализ повысит игровую цену партии.');return;}
  if(kind==='cow'){productionUI.open('herd');return;}
 });
 return success;
}
const loading=$('farm-loading'),loadingRetry=$('farm-loading-retry');
let loadingTimer=null,sceneStarted=false;
loadingRetry.addEventListener('click',()=>{save();location.reload();});
function farmSceneReady(){clearTimeout(loadingTimer);loading.hidden=true;}
function farmSceneFailed(err){console.warn('3D farm initialization failed',err);clearTimeout(loadingTimer);loading.hidden=false;loading.dataset.failed='true';$('farm-loading-status').textContent='Не удалось загрузить ферму';$('farm-loading-detail').textContent='Попробуй ещё раз. Твой прогресс сохранён.';loadingRetry.hidden=false;}
function startFarmScene(){
 if(sceneStarted||(publicRelease&&!rankClient?.ready))return;
 sceneStarted=true;
 setTimeout(()=>{
  loadingTimer=setTimeout(()=>{if(!loading.hidden){$('farm-loading-status').textContent='Загрузка занимает чуть больше времени';loadingRetry.hidden=false;}},12000);
  import('./farm3d.mjs?v=2502').then(({makeFarm3D})=>makeFarm3D({getState:()=>s,getSky,onAction:worldAction,onReady:farmSceneReady,onError:farmSceneFailed,onSound:(name)=>{if(farmVisible())audioEvent(name,{volume:.65,minInterval:.4});}})).then(scene3d=>{
   farm3d=scene3d;$('farm-scene').classList.add('webgl-ready');scene3d.setMode($('farm-scene').dataset.mode);scene3d.update(s);
  }).catch(farmSceneFailed);
 },80);
}

const isMaxUpgrade=reason=>/^(?:Максимальн|Достигнут максимальный)/.test(reason);
function render(){
  if(publicRelease&&!rankClient?.ready)return;
  renderFrameUI(true);
}
function renderFrameUI(full){
  if(publicRelease&&!rankClient?.ready)return;
  const cap=capacity(s), p=ensureProduction(s), used=storedMilk(s), rate=productionSize(s)/milkingCycle(s), q=saleQuote(s), whole=q.total, o=marketOrder(s), premium=marketOrder(s,true);
  $('money').textContent=hudNumber(s.money);$('money').title=`${fmt(s.money)} монет`;$('money').setAttribute('aria-label',`${fmt(s.money)} монет`);$('milk').textContent=hudNumber(whole);$('milk').title=`${fmt(whole)} литров на продажу`;$('milk').setAttribute('aria-label',`${fmt(whole)} литров на продажу`);$('capacity').textContent=`/ ${fmt(cap)}`;
  $('level').textContent=farmLevel(s);$('rate').textContent=s.levels.cow===0?'Пустой участок':needsManualCheck(s)?'Нужен контроль':s.levels.milker>0?'Автодоение':'Ручная ферма';
  $('production-label').textContent=s.levels.cow===0?'Купи первую корову':used>=cap?'Танк заполнен':p.feed<10||p.water<10?'Стаду нужен уход':p.milkingLeft>0?'До дойки '+Math.ceil(p.milkingLeft)+' с':'Стадо готово к дойке';
  document.querySelector('.scene-bottom').classList.toggle('producing',rate>0 && used<cap);
  $('storage-text').textContent=`${fmt(used)} / ${fmt(cap)} л`;
  $('storage-fill').style.width=`${Math.min(100,used/cap*100)}%`;
  document.querySelector('.storage-track').classList.toggle('full',used>=cap);
  $('tap-rate').textContent=`${detailed(productionSize(s))} л за дойку`;$('tap-badge').textContent=`${detailed(productionSize(s))} л`;
  $('collect-sub').textContent='Уход и дойка';
  $('live-yield').hidden=s.levels.cow<1;$('tool-lab').hidden=s.levels.lab<1;$('tool-market').hidden=true;
  const cycle=milkingCycle(s),pct=Math.max(0,Math.min(100,100*(1-p.milkingLeft/cycle)));$('yield-fill').style.width=pct+'%';$('yield-fill').parentElement.setAttribute('aria-valuenow',String(Math.round(pct)));$('yield-action').setAttribute('aria-label','Доить корову');$('yield-status').textContent=p.milkingLeft>0?Math.ceil(p.milkingLeft)+' с':p.feed<10||p.water<10?'Уход':used>=cap?'Полный танк':'Готово';$('yield-amount').textContent=detailed(productionSize(s))+' л / '+detailed(cycle)+' с';$('yield-sale').textContent=formatSaleAmount(q.value);$('yield-sale').dataset.long=String($('yield-sale').textContent.length>5);$('yield-sell').title=fmt(q.value)+' монет';$('yield-sell').setAttribute('aria-label','Продать всё молоко · '+fmt(q.value)+' монет');$('yield-sell').disabled=whole<1;
  $('care-quick').classList.toggle('needs-care',s.levels.cow>0&&(p.feed<30||p.water<30));$('sell').disabled=whole<1;$('sell-value').textContent=whole>0?`+${fmt(q.value)} монет · ${fmt(whole)} л`:'Ожидаем надой';
  if(!full){if(farmVisible())farm3d?.update(s);productionUI.render(s);return;}
  lastFullRender=Date.now();
  const upgradeVisible=!$('panel-upgrades').hidden,allowedUpgrades=upgrades.map(u=>({u,cost:price(s,u.id),reason:upgradeRequirement(s,u.id),allowed:tutorialAllowsUpgrade(s,previewMode,u.id)}));
  if(upgradeVisible){refreshForecasts(s);
  for(const {u,cost,reason,allowed} of allowedUpgrades){
    const available=s.money>=cost&&!reason&&allowed,card=$('upgrade-'+u.id),btn=card.querySelector('button');
    $('lv-'+u.id).textContent=`Ур. ${s.levels[u.id]}`;showForecast(u.id,forecastCache[u.id]);const maxed=isMaxUpgrade(reason);btn.classList.toggle('max-upgrade',maxed);$('cost-'+u.id).textContent=maxed?'MAX':cost>=1e6?new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1}).format(cost):fmt(cost);
    btn.disabled=!available;btn.title=reason||'';btn.setAttribute('aria-label',maxed?`${u.name}: максимальный уровень`:`Купить: ${u.name}, ${fmt(cost)} монет${reason?', '+reason:''}`);card.classList.toggle('affordable',available);
    const kind=maxed?'maxed':reason?'locked':!allowed?'tutorial':available?'ready':'funds';
    card.dataset.upgradeState=kind;$('upgrade-status-'+u.id).textContent=({maxed:'Максимум',locked:'Закрыто',tutorial:'По обучению',ready:'Доступно',funds:'Ещё '+hudNumber(Math.max(0,cost-s.money))+' мон.'})[kind];
    const need=$('upgrade-need-'+u.id);need.hidden=!reason||maxed;need.textContent=reason||'';
    $('buy-label-'+u.id).textContent=maxed?'':reason?'Недоступно':forecastCache[u.id]?.complete===false?'Вложить':s.levels[u.id]===0||u.id==='cow'?'Купить':'Улучшить';
    card.querySelector('.upgrade-visual').hidden=!!reason||!(u.id==='cow'||u.id==='barn'||Object.hasOwn(assetNames,u.id));
  }}
  $('order-name').textContent=o.name;$('order-milk').textContent=`${o.milk} л`;$('order-reward').textContent=`${fmt(o.reward)} монет`;
  $('order-fill').style.width=`${Math.min(100,q.total/o.milk*100)}%`;
  $('order-status').textContent=o.ready?'Всё готово! Можно отправлять.':`Нужно ещё ${Math.ceil(o.milk-q.total)} л молока`;
  $('fulfill').disabled=true;$('order-dot').hidden=!boardOrders(s).some(o=>o.ready)&&!festivalOrder(s)?.ready&&!contractOrder(s,Date.now(),{activate:false})?.ready;$('premium-order').hidden=s.levels.lab<1;$('premium-litres').textContent=premium.milk+' л';$('premium-pay').textContent=fmt(premium.reward)+' монет';$('premium-fulfill').disabled=true;
  $('earned').textContent=fmt(s.earned);
  world.render(s);const grade=development(s.levels);const goal=goalPlan(s);$('farm-goal').hidden=!!tutorialStep(s,previewMode);$('farm-goal-title').textContent=goal.title;$('farm-goal-text').textContent=goal.text;$('development-level').textContent='Уровень фермы '+farmLevel(s);$('development-grade').textContent='Этап '+(grade.grade+1)+' из 6 · '+grade.name;$('development-next').textContent=grade.next===null?'Поселение достигло максимального этапа': 'До следующего этапа: '+Math.max(0,grade.next-grade.total)+' завершённых улучшений';$('development-meter').style.width=grade.percent+'%';$('profile-xp').textContent=fmt(s.network?.xp||0);$('profile-reputation').textContent=fmt(s.campaign?.rep||0);$('grade-progress').style.setProperty('--grade',String(grade.grade+1+(grade.next===null?0:grade.percent/100)));$('grade-progress').setAttribute('aria-label',`Этап развития ${grade.grade+1} из 6 · ${grade.name} · прогресс следующего этапа ${grade.percent}%`);$('grade-progress').title=grade.next===null?'Максимальный этап':`${grade.name} · ${grade.total} / ${grade.next} улучшений`;if(upgradeVisible){for(const id of Object.keys(assetNames)){const stage=objectStage(id,s.levels[id],cityIndex(s)),next=objectNext(id,s.levels[id],cityIndex(s)),img=$('upgrade-'+id).querySelector('img');const src=id==='milker'?milkerCard(stage):id==='cooler'?coolerCard(stage):id==='lab'?labCard(stage):id==='feeder'?feederCard(stage):id==='drinker'?drinkerCard(stage):id==='staff'?staffCard(stage):id==='territory'?territoryCard(stage):'./assets/upgrade-cards/'+id+'-'+(stage+1)+'.webp';if(img.getAttribute('src')!==src)img.src=src;$('visual-'+id).textContent=upgradeRequirement(s,id)||assetNames[id][stage]+(next?' · облик: ур. '+next:stage===4?' · высший этап':' · новый облик в другом городе');}for(const u of upgrades){const bar=$('object-progress-'+u.id),hasAppearance=u.id==='cow'||u.id==='barn'||Object.hasOwn(assetNames,u.id);bar.hidden=!hasAppearance;if(!hasAppearance)continue;const progress=investmentProgress(s,u.id);const payButton=$('upgrade-'+u.id).querySelector('button');payButton.dataset.final=String(progress.final);payButton.title=progress.label;const reason=upgradeRequirement(s,u.id);const label=$('visual-'+u.id);const maxed=isMaxUpgrade(reason),percent=maxed?100:progress.percent;
const detail=progress.final?'Следующий платёж изменит облик':progress.percent===100?'Облик завершён':progress.steps===1&&s.levels[u.id]===0?'Первое строительство':'До нового облика: '+(progress.done??0)+' / '+(progress.total??progress.steps)+' вложений';
label.textContent=maxed||reason?'':u.id==='cow'&&s.levels.cow>0?cowNames[cowAppearance(s.levels.cow,cityIndex(s))]+' · '+(progress.percent===100?'Облик завершён':detail):detail;
payButton.title=maxed?'MAX':reason||detail;bar.firstElementChild.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(percent));bar.setAttribute('aria-valuetext',maxed?'MAX':detail);bar.classList.toggle('maxed',percent===100);}}if(farmVisible())farm3d?.update(s);$('farm-scene').dataset.empty=String(s.levels.cow===0);$('farm-scene').dataset.barn=String(s.levels.barn>0);$('empty-start').hidden=s.levels.cow>0;$('first-cow').disabled=s.money<price(s,'cow');$('first-cow').textContent='🐄 Купить корову · '+fmt(price(s,'cow'))+' монет';$('raw-price').textContent=detailed(q.prices.raw)+'/л';$('chilled-price').textContent=detailed(q.prices.chilled)+'/л';$('tested-price').textContent=detailed(q.prices.certified)+'/л';
  const tip=s.levels.milker>0?'Молоко собирается даже без тебя':s.levels.barn>0?'Автодоение — '+fmt(price(s,'milker'))+' монет':s.levels.cow>0?'Коровник — '+fmt(price(s,'barn'))+' монет':'Первая бурёнка — 30 монет';
  $('tip').textContent=tip;
  const available=allowedUpgrades.filter(x=>s.money>=x.cost&&!x.reason).length;
  $('available-upgrades').textContent=allowedUpgrades.filter(x=>s.money>=x.cost&&!x.reason&&x.allowed).length+' доступно';$('buy-badge').hidden=available===0;$('buy-badge').textContent=available;
  $('upgrade-dot').hidden=available===0;
  $('order-hint').textContent=o.milk>cap?'Нужен танк побольше. Загляни в улучшения.':'Обычные заказы принимают молоко любой игровой категории.';
  const track=document.querySelector('.storage-track');track.setAttribute('aria-valuenow',Math.floor(Math.min(100,used/cap*100)));track.setAttribute('aria-valuetext',`${fmt(used)} из ${fmt(cap)} литров`);
  awardsUI.render(s);for(const id of ['academy','event'])document.querySelector('.bottom-nav [data-tab="'+id+'"]').hidden=!featureUnlocked(s,id);document.querySelector('.bottom-nav').style.setProperty('--nav-count',String(5+Number(featureUnlocked(s,'academy'))+Number(featureUnlocked(s,'event'))));campaignUI.render(s);expertUI.render(s);lifeUI.render(s);processingUI.render(s);opportunityUI.render(s);strategyUI.render(s);miniUI.render(s);activityHub.render(s);productionUI.render(s);networkUI.render(s);boardUI.render(s);dispatchUI.render(s);specialUI.render(s,!!tutorialStep(s,previewMode),!tutorialStep(s,previewMode));playUI.render(s);tutorialUI.render(s);if(!purchaseInProgress&&!revealTimer)objectIntro.render(s);const learning=tutorialStep(s,previewMode);$('stock-management').hidden=!!learning||!s.levels.cow;for(const b of document.querySelectorAll('.tab')){const locked=!tutorialAllowsTab(s,previewMode,b.dataset.tab);b.classList.toggle('tutorial-locked',locked);b.setAttribute('aria-disabled',String(locked));} $('region-map').classList.toggle('tutorial-locked',!!learning&&!['map','done'].includes(learning));$('level-goals').classList.toggle('has-award',!$('award-dot').hidden);$('inventory-raw').textContent=fmt(q.items.raw)+' л · '+q.prices.raw+'/л';$('inventory-cold').textContent=fmt(q.items.chilled)+' л · '+q.prices.chilled+'/л';$('inventory-tested').textContent=fmt(q.items.certified)+' л · '+q.prices.certified+'/л';
}
function onlineCommand(kind,args=[]){if(rankClient?.active&&rankClient.ready)rankClient.submit([{kind,args}]).catch(e=>notify(e.message));}
function action(fn,{quiet=false}={}){
 if(publicRelease&&!rankClient?.ready){rankUI?.openEntry();return;}
 if(rankClient?.active&&(!rankClient.ready||rankClient.busy)){if(!quiet)notify(rankClient.ready?'Подтверждаем действие…':'Подключение к серверу…');return;}
 tick();const before=soundSnapshot(s),ordersBefore=s.orders,earnedBefore=s.earned;
 if(rankClient?.active)beginCommands();let commands=[];try{fn();}finally{if(rankClient?.active)commands=endCommands();}
 if(s.orders>ordersBefore){recordCityOrders(s,s.orders-ordersBefore);recordCityRevenue(s,Math.max(0,s.earned-earnedBefore));}
 if(!quiet)for(const name of soundChanges(before,soundSnapshot(s)))audioEvent(name);render();save();
 if(rankClient?.active&&commands.length)rankClient.submit(commands).then(r=>{if(r.conflict||r.rateLimited)notify('Сервер обновил прогресс. Повтори действие.');else if(r.results?.length&&r.results.every(x=>!x))notify('Действие не подтверждено сервером. Проверь условия и повтори.');}).catch(e=>{notify(e.message);rankClient.resume().catch(()=>{});});
}
function burst(x,y,text,kind='milk'){
  const layer=$('float-layer'),bounds=layer.getBoundingClientRect();
  const el=document.createElement('span');el.className=kind==='coin'?'float coin-float':'float';el.textContent=text;el.style.left=`${x-bounds.left-25}px`;el.style.top=`${y-bounds.top-20}px`;layer.append(el);setTimeout(()=>el.remove(),850);
  for(let i=0;i<5;i++){
    const dot=document.createElement('i');dot.className=`particle ${kind==='milk'?'milk-particle':''}`;
    dot.style.left=`${x-bounds.left}px`;dot.style.top=`${y-bounds.top}px`;
    const angle=Math.PI*2*i/5;dot.style.setProperty('--dx',`${Math.cos(angle)*55}px`);dot.style.setProperty('--dy',`${Math.sin(angle)*45-25}px`);layer.append(dot);setTimeout(()=>dot.remove(),700);
  }
}
function smallFeedback(amount,kind='coin'){const layer=$('farm-play-dialog').open?$('farm-play-dialog'):$('float-layer'),el=document.createElement('span');el.className='reward-float '+kind;el.innerHTML=(kind==='coin'?icon('coin'):icon('milk'))+'<b>+'+fmt(amount)+'</b>';layer.append(el);setTimeout(()=>el.remove(),1050);}
function coinFeedback(n){popWallet('coins');smallFeedback(n,'coin');}
function popWallet(kind){const wallet=document.querySelector('.wallet.'+kind);wallet.classList.remove('pop');void wallet.getBoundingClientRect();wallet.classList.add('pop');}
function collectMilk(){if(s.levels.cow===0){notify('Купи первую бурёнку за 30 монет.');return;}productionUI.open('herd');}
$('collect').addEventListener('click',collectMilk);
function sellNow(){action(()=>{const n=sellMarket(s);if(n){recordCityRevenue(s,n);coinFeedback(n);}});}
$('sell').addEventListener('click',sellNow);
let revealTimer=null,revealScroll=0,automaticTab=false;
function chooseTab(id){automaticTab=true;document.querySelector('[data-tab="'+id+'"]').click();automaticTab=false;}
function cancelUpgradeReveal(returnToMenu=false){if(!revealTimer)return;clearTimeout(revealTimer);revealTimer=null;farm3d?.cancelReveal();$('upgrade-reveal').hidden=true;document.querySelector('.game-shell').classList.remove('cinematic-active');if(returnToMenu){chooseTab('upgrades');$('panel-upgrades').scrollTop=revealScroll;requestAnimationFrame(()=>$('panel-upgrades').scrollTop=revealScroll);}}
function runUpgradeReveal(id,level,grade=null){cancelUpgradeReveal(false);revealScroll=$('panel-upgrades').scrollTop;const stage=id==='cow'?cowAppearance(level,cityIndex(s)):id==='barn'?barnAppearance(level,cityIndex(s)):objectStage(id,level,cityIndex(s));const name=grade?grade.name:id==='cow'?cowNames[stage]:id==='barn'?barnNames[stage]:assetNames[id]?.[stage]||upgrades.find(u=>u.id===id).name;$('reveal-title').textContent=grade?'ФЕРМА РАЗВИЛАСЬ':'НОВЫЙ ОБЛИК';$('reveal-name').textContent=name;$('reveal-level').textContent=grade?`Этап ${grade.grade+1} из 6 · ${grade.description}`:'Уровень '+level;chooseTab('farm');world.showMap();playUI.closeTray();document.querySelector('.game-shell').classList.add('cinematic-active');$('upgrade-reveal').hidden=false;requestAnimationFrame(()=>farm3d?.reveal(grade?'development':id,grade?4500:2800));audioEvent('reward',{volume:.75,minInterval:.2});revealTimer=setTimeout(()=>cancelUpgradeReveal(true),grade?4900:3500);}
$('reveal-skip').addEventListener('click',()=>cancelUpgradeReveal(true));
$('upgrade-list').addEventListener('click',e=>{const btn=e.target.closest('[data-buy]');if(!btn)return;let revealId=null,gradeReveal=null;const learning=!!tutorialStep(s,previewMode);purchaseInProgress=true;action(()=>{const id=btn.dataset.buy,old=s.levels[id],before=development(s.levels).grade;if(tutorialAllowsUpgrade(s,previewMode,id)&&buyEconomic(s,id)&&s.levels[id]>old){queueIntro(s,id,old,previewMode);const after=development(s.levels);if(after.grade>before){gradeReveal=after;revealId=id;}else if(hasVisualTransition(id,old,s.levels[id],cityIndex(s)))revealId=id;}});if(revealId&&!learning)runUpgradeReveal(revealId,s.levels[revealId],gradeReveal);purchaseInProgress=false;});
$('first-cow').addEventListener('click',()=>action(()=>{buyEconomic(s,'cow');}));
$('premium-fulfill').disabled=true;
$('fulfill').disabled=true;
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  if(!tutorialAllowsTab(s,previewMode,btn.dataset.tab)){notify('Сначала пройди обучение');return;}if(!featureUnlocked(s,btn.dataset.tab))return;if(revealTimer&&!automaticTab)cancelUpgradeReveal(false);
  document.querySelectorAll('.tab').forEach(b=>{b.classList.toggle('active',b===btn);if(b===btn)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  ['farm','upgrades','catalog','orders','awards','daily','academy','event'].forEach(id=>$('panel-'+id).hidden=id!==btn.dataset.tab);if(btn.dataset.tab==='farm')world.onFarm();else playUI.closeTray();render();
}));
$('region-map').addEventListener('click',e=>{const step=tutorialStep(s,previewMode);if(step&&!['map','done'].includes(step)){e.preventDefault();e.stopImmediatePropagation();notify('Сначала пройди обучение');}},true);
$('travel-city').addEventListener('click',e=>{if(tutorialStep(s,previewMode)){e.preventDefault();e.stopImmediatePropagation();notify('Заверши обучение на ферме');}},true);
const backupUI=initBackupUI({getState:()=>s,save,currentMode:previewMode?'preview':trainingMode?'training':'normal',cityName:id=>cities.find(c=>c.id===id)?.name||id,fmt,applyBackup:state=>{
 if(rankClient?.active)throw Error('Для онлайн-фермы используй секретный код входа. Локальные копии не участвуют в рейтинге.');
 const existing=localStorage.getItem(storageKey);
 // Keep a local rollback copy and never overwrite if the new save can't be written.
 if(existing)localStorage.setItem(storageKey+'.before-restore',existing);
 const raw=JSON.stringify(state);localStorage.setItem(storageKey,raw);
 if(localStorage.getItem(storageKey)!==raw)throw Error('Не удалось записать прогресс на устройстве.');
 restoringBackup=true;location.reload();
}});
const openHelp=()=>{backupUI.reset();settingsView('sound');$('help-dialog').showModal();};
$('about').addEventListener('click',openHelp);
function closeHelp(){s.seen=true;$('help-dialog').close();save();}
$('close-help').addEventListener('click',closeHelp);$('play').addEventListener('click',()=>{closeHelp();document.querySelector('[data-tab="farm"]').click();});
$('help-dialog').addEventListener('cancel',()=>{s.seen=true;save();});
let resetting=false;
$('reset').addEventListener('click',()=>{
  if(rankClient?.active){notify('Онлайн-ферма сохраняется на сервере.');return;}
  if(!resetting){resetting=true;$('reset').textContent='Точно начать заново? Нажми ещё раз';setTimeout(()=>{resetting=false;$('reset').textContent='Начать заново';},5000);return;}
  s=fresh();ensureCampaign(s);ensureProduction(s);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureSensorEconomy(s,true);networkUI.reset();productionUI.reset();campaignUI.reset();awardsUI.reset();boardUI.reset();dispatchUI.reset();specialUI.reset();expertUI.reset();lifeUI.reset();processingUI.reset();opportunityUI.reset();strategyUI.reset();miniUI.reset();activityHub.reset();playUI.reset();ensureProduction(s).playMode=true;ensurePlay(s);world.reset();if(previewMode){initPreviewNetwork(s,true);ensurePlay(s);}s.seen=true;lastFrame=Date.now();resetting=false;$('reset').textContent='Начать заново';save();render();$('help-dialog').close();notify('Новый день. Новая ферма!');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)farmAudio.pause();else farmAudio.resume();tick();save();if(!document.hidden)render();});
window.addEventListener('pagehide',()=>{farmAudio.pause();tick();save();});window.addEventListener('pageshow',()=>{if(!document.hidden)farmAudio.resume();});
setInterval(()=>{if(document.hidden||restoringBackup)return;tick();const now=Date.now();if(now-lastRender>200){renderFrameUI(now-lastFullRender>=850);lastRender=now;}if(now-lastSave>5000){save();lastSave=now;}},100);
function resetRankViews(){networkUI.reset();productionUI.reset();campaignUI.reset();awardsUI.reset();boardUI.reset();dispatchUI.reset();specialUI.reset();expertUI.reset();lifeUI.reset();processingUI.reset();opportunityUI.reset();strategyUI.reset();miniUI.reset();activityHub.reset();playUI.reset();world.reset();chooseTab('farm');}
if(!previewMode&&!trainingMode){
 rankClient=createRankedClient({onState:r=>{const wasRanked=!!s.ranked,oldCity=s.network?.active,reset=Object.keys(s.levels||{}).some(k=>(s.levels[k]||0)>(r.state.levels?.[k]||0));for(const k of Object.keys(s))delete s[k];Object.assign(s,r.state);s.ranked=true;lastFrame=Date.now();rankLastSync=Date.now();rankUI?.draw();if(!wasRanked||reset||oldCity!==s.network?.active)resetRankViews();render();$('save-status').textContent='Прогресс проверяется и хранится на сервере';startFarmScene();},onStatus:()=>{rankUI?.draw();const status=$('rank-sync-status');status.hidden=!rankClient?.ready||!rankClient?.busy;}});
 rankUI=initRankedUI(rankClient,{required:publicRelease,onRegister:()=>save(),onLeave:()=>{let raw=null;try{raw=localStorage.getItem(storageKey);}catch{}s=restore(raw).state;ensureCampaign(s);ensureProduction(s);ensureEconomy(s,!raw);ensureNetwork(s);ensureRules(s);ensureSensorEconomy(s,!raw);ensureProduction(s).playMode=true;ensurePlay(s);lastFrame=Date.now();resetRankViews();render();save();},notify});
 rankUI.draw();if(publicRelease&&!rankClient.ready)rankUI.openEntry();if(rankClient.active){rankUI.connecting();rankClient.resume().catch(e=>rankUI.connectionError(e));}
 setInterval(()=>{if(rankClient.active&&rankClient.ready&&!rankClient.busy&&!document.hidden&&Date.now()-rankLastSync>=60000)rankClient.resume().catch(e=>rankUI.connectionError(e));},15000);
}else{$('player-profile').hidden=true;$('profile-settings').hidden=true;}
// GitHub Pages may retain an older document in a long-lived browser tab.
 // Detect a new release without auto-reloading mid-game or losing a purchase.
 const buildTag=document.querySelector('meta[name="tian-build"]')?.content;
 let offeredBuild=null,checkingBuild=false,lastBuildCheck=0;
 async function checkBuild(){
  if(!publicRelease||document.hidden||checkingBuild||Date.now()-lastBuildCheck<90000)return;
  checkingBuild=true;lastBuildCheck=Date.now();
  try{const u=new URL('./index.html',location.href);u.searchParams.set('build-check',String(Date.now()));const response=await fetch(u,{cache:'no-store'});if(!response.ok)return;const html=await response.text(),match=html.match(/<meta name="tian-build" content="(\d+)"/);if(match&&match[1]!==buildTag){offeredBuild=match[1];$('build-update').hidden=false;}}catch{}finally{checkingBuild=false;}
 }
 $('build-update').addEventListener('click',()=>{if(rankClient?.busy){notify('Дождись сохранения изменений.');return;}save();const u=new URL(location.href);u.searchParams.set('build',offeredBuild||String(Date.now()));location.replace(u.href);});
 window.addEventListener('focus',checkBuild);document.addEventListener('visibilitychange',checkBuild);setInterval(checkBuild,120000);
 const bonusUrl=new URL(location.href);
const testBonus=!publicRelease&&!rankClient?.active&&grantTestCoins(s,bonusUrl.searchParams.get('test-coins'));
const testLevels=!publicRelease&&!rankClient?.active&&grantTestLevels(s,bonusUrl.searchParams.get('test-levels'));
render();save();if(!publicRelease)startFarmScene();
if((bonusUrl.searchParams.has('test-coins') || bonusUrl.searchParams.has('test-levels')) && storageOk){
  bonusUrl.searchParams.delete('test-coins');
  bonusUrl.searchParams.delete('test-levels');
  history.replaceState(null,'',bonusUrl);
}
if(testLevels)notify('Тестовый режим: все улучшения достигли 50 уровня!');
else if(testBonus)notify('Тестовый бонус: +1 000 000 монет!');
if(!publicRelease && !testBonus && !testLevels && offline>=1)setTimeout(()=>notify(`Пока тебя не было: +${fmt(offline)} л сырого молока`),700);
