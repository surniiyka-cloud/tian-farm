import {managementTankCapacity} from './farm-management.mjs?v=2500';
import {labGuideSteps} from './lab-guide.mjs?v=248';
import {investmentProgress} from './upgrade-investments.mjs?v=2421';
import {makeLabSpectator} from './lab-spectator.mjs?v=2500';
import {bindCareHold} from './hold-care.mjs?v=2500';
import {visualStage,cowAppearance,cityIndex,objectStage} from './farm-rules.mjs?v=2421';
import {LAB_CHECKS,ensureProduction,storedMilk,productionSize,milkingCycle,coolingTime,autoCoolingTime,canMilk,care,milkBatch,startCooling,startSensorCheck,setSensorAuto,sensorBatchTarget,canAutoLab,nextStep,needsManualCheck,labDuration,labCapacity,careInterval} from './production.mjs?v=2500';
import {buyEconomic,economyPrice,marketUnitPrices,saleQuote} from './economy.mjs?v=2500';
import {passportImage,cowNames,passportStage,cowPassport,coolerCard} from './passports.mjs?v=241';
const $=id=>document.getElementById(id);
export function initProductionUI({getState,action,notify,fmt,icon,requestMilk,onSell}){
 const dialog=$('production-dialog');
 let current='herd',spectator=null,returnFromShop=false,guideIndex=-1,guideDone=null;
 function show(stage){
  const s=getState();if(s.economy===2&&((stage==='herd'&&s.levels.cow===0)||(stage==='cooling'&&s.levels.cooler===0)||(stage==='lab'&&s.levels.lab===0))){if(dialog.open)dialog.close();notify(stage==='herd'?'Сначала купи корову':stage==='cooling'?'Сначала купи охладитель':'Лаборатория — дополнительное улучшение.');document.querySelector('[data-tab="upgrades"]').click();return;}
  current=stage;dialog.dataset.view=stage;dialog.querySelector('.production-head h2').textContent=({herd:'Уход за животными',cooling:'Охлаждение',lab:'Лаборатория'})[stage];
  dialog.querySelectorAll('[data-production-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.productionTab===stage);b.setAttribute('aria-pressed',String(b.dataset.productionTab===stage));});
  ['herd','cooling','lab'].forEach(id=>$('production-'+id).hidden=id!==stage);
  if(!dialog.open)dialog.showModal();
  if(stage==='lab'){spectator??=makeLabSpectator($('lab-3d-stage'),getState);spectator.start();}else spectator?.stop();
  dialog.querySelector('.production-content').scrollTop=0;render(getState());
 }
 function clearGuide(){
  dialog.querySelectorAll('.lab-guide-focus').forEach(el=>el.classList.remove('lab-guide-focus'));
  $('lab-guide').hidden=true;dialog.classList.remove('lab-guide-active');guideIndex=-1;
 }
 function showGuideStep(){
  const step=labGuideSteps[guideIndex];if(!step)return;
  $('lab-guide').hidden=false;dialog.classList.add('lab-guide-active');
  $('lab-guide-count').textContent='ЛАБОРАТОРИЯ · '+(guideIndex+1)+'/'+labGuideSteps.length;
  $('lab-guide-title').textContent=step.title;$('lab-guide-text').textContent=step.text;
  $('lab-guide-next').textContent=guideIndex===labGuideSteps.length-1?'Готово':'Далее →';
  $('lab-guide-shop').hidden=guideIndex!==labGuideSteps.length-1;
  dialog.querySelectorAll('.lab-guide-focus').forEach(el=>el.classList.remove('lab-guide-focus'));
  const target=dialog.querySelector(step.target);if(target){target.classList.add('lab-guide-focus');requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'smooth'}));}
 }
 function startLabGuide(done){
  if(getState().levels.lab<1)return;
  guideIndex=0;guideDone=done||null;show('lab');showGuideStep();
 }
 function finishLabGuide(shop=false){
  const done=guideDone;guideDone=null;clearGuide();done?.();
  if(shop)$('lab-shop').click();
 }
 $('lab-guide-replay').addEventListener('click',()=>startLabGuide());
 $('lab-guide-next').addEventListener('click',()=>{if(guideIndex===labGuideSteps.length-1)finishLabGuide();else if(guideIndex>=0){guideIndex++;showGuideStep();}});
 $('lab-guide-shop').addEventListener('click',()=>finishLabGuide(true));
 dialog.addEventListener('cancel',e=>{if(guideIndex>=0)e.preventDefault();});
 // Keep the five-step tour non-closeable, without forcing any purchase.
 dialog.addEventListener('click',e=>{if(guideIndex>=0&&e.target.closest('button,a')&&!e.target.closest('#lab-guide')){e.preventDefault();e.stopImmediatePropagation();}},true);
 function run(fn,ok,fail){action(()=>{const r=fn(getState());if(r)notify(typeof ok==='function'?ok(r):ok);else if(fail)notify(fail);});}
 dialog.querySelectorAll('[data-production-tab]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.productionTab)));
 $('lab-shop').addEventListener('click',()=>{returnFromShop=true;dialog.close();document.querySelector('[data-tab="catalog"]').click();requestAnimationFrame(()=>document.getElementById('product-test')?.scrollIntoView({block:'center',behavior:'smooth'}));});
 $('lab-upgrade').addEventListener('click',()=>action(()=>{if(!buyEconomic(getState(),'lab'))notify('Недостаточно монет.');}));
 $('toggle-auto-test').addEventListener('click',()=>action(()=>{const s=getState(),p=ensureProduction(s);if(!setSensorAuto(s,!p.autoTest))return;notify(p.autoTest?'Автоанализ 4Sensor включён':'Автоанализ выключен');}));
 $('production-close').addEventListener('click',()=>dialog.close());
 for(const tab of document.querySelectorAll('.bottom-nav .tab'))tab.addEventListener('click',()=>{if(tab.dataset.tab!=='catalog')returnFromShop=false;});
 const hold=bindCareHold(dialog,{getState,action});dialog.addEventListener('close',()=>{hold.stop();spectator?.stop();});
 $('milk-cycle').addEventListener('click',()=>requestMilk?.());
 $('cool-start').addEventListener('click',()=>run(startCooling,'Партия отправлена на охлаждение.'));
 $('lab-start').addEventListener('click',()=>run(startSensorCheck,'Лаборант приступил к проверке.','Нужны охлаждённое молоко и тест 4Sensor.'));
 $('herd-next').addEventListener('click',()=>show('cooling'));
 $('cool-next').addEventListener('click',()=>show('lab'));$('cool-sale').addEventListener('click',()=>onSell?.());
 $('lab-next').addEventListener('click',()=>{dialog.close();document.querySelector('[data-tab="farm"]').click();});
 for(const b of document.querySelectorAll('[data-production-jump]'))b.addEventListener('click',()=>show(b.dataset.productionJump));
 $('flow-next').addEventListener('click',()=>{const stage=nextStep(getState());if(stage==='sale')$('sell').click();else if(stage==='auto')show('herd');else show(stage);});
 function render(s){
  const p=ensureProduction(s),lab=p.lab,stage=nextStep(s);
  $('flow-raw').textContent=fmt(p.raw);
  $('flow-cooling').textContent=fmt(p.market?p.cooled:p.cooling+p.cooled);
  $('flow-lab').textContent=fmt(p.market?s.milk:lab?.litres||0);
  $('flow-ready').textContent=fmt(s.milk);
  $('flow-next').textContent=({herd:s.levels.cow===0?'Купить корову':'Уход и дойка',cooling:p.cooling>0?'Охлаждение · '+Math.ceil(p.coolingLeft)+' с':'Охладить партию',lab:'Контроль качества',sale:'Продать молоко',auto:'Молоко копится'})[stage];
  $('map-tap').textContent=p.milkingLeft>0?Math.ceil(p.milkingLeft)+' с':productionSize(s)+' л';
  if(!dialog.open)return;
  $('prod-feed').textContent=Math.ceil(p.feed)+'%';$('feed-fill').style.width=p.feed+'%';
  $('prod-water').textContent=Math.ceil(p.water)+'%';$('water-fill').style.width=p.water+'%';
  for(const kind of ['feed','water']){const b=$(kind+'-herd');b.disabled=p[kind]>=100;b.textContent=b.disabled?'Заполнено':'Удерживать';b.style.setProperty('--care-fill',p[kind]+'%');}
  const cowStage=s.rulesRevision===3?cowAppearance(s.levels.cow,cityIndex(s)):passportStage(s.levels.cow),art=$('herd-cow-art'),path=cowPassport(cowStage);if(art.getAttribute('src')!==path)art.src=path;$('herd-cow-name').textContent=cowNames[cowStage];
  $('herd-yield').textContent=productionSize(s).toLocaleString('ru-RU',{maximumFractionDigits:2})+' л';
  $('herd-raw').textContent=fmt(p.raw)+' л';
  $('milk-cycle').disabled=s.levels.milker>0||!canMilk(s);
  const cycle=milkingCycle(s),percent=Math.max(0,Math.min(100,100*(1-p.milkingLeft/cycle)));$('milk-progress-fill').style.width=percent+'%';$('milk-progress').setAttribute('aria-valuenow',String(Math.round(percent)));$('milk-timer').textContent=p.milkingLeft>0?Math.ceil(p.milkingLeft)+' с':'Готово';$('milk-cycle').textContent=s.levels.milker>0?'Автодоение работает':p.milkingLeft>0?'Молоко копится':p.feed<10||p.water<10?'Нужен уход':canMilk(s)?'Собрать молоко':'Танк заполнен';$('herd-auto').textContent=s.levels.care>0?'Автоуход · '+Math.ceil(p.careLeft||0)+' с до пополнения':s.levels.milker>0?'Автодоение · '+cycle+' с':'Ручная дойка · '+cycle+' с';
  const prices=marketUnitPrices(s),quote=saleQuote(s),money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n);
  $('cool-raw').textContent=money(p.raw)+' л';$('cool-working').textContent=money(p.cooling)+' л';$('cool-ready').textContent=money(p.cooled)+' л';
  const tankArt=$('cool-art'),tankSrc=coolerCard(objectStage('cooler',s.levels.cooler,cityIndex(s)));if(tankArt.getAttribute('src')!==tankSrc)tankArt.src=tankSrc;
  $('cool-tank').textContent=money(storedMilk(s))+' / '+fmt(managementTankCapacity(s))+' л';
  $('cool-price-raw').textContent=money(prices.raw)+' мон./л';$('cool-price-chilled').textContent=money(prices.chilled)+' мон./л';
  $('cool-start').hidden=!!p.auto;$('cool-start').disabled=p.raw<=0||p.cooling>0;
  $('cool-start').textContent=p.cooling>0?'Охлаждение · '+Math.ceil(p.coolingLeft)+' с':'Охладить сырое молоко';
  $('cool-status').textContent=p.cooling>0?'Охлаждаем '+money(p.cooling)+' л · '+Math.ceil(p.coolingLeft)+' с':p.raw>0?'Ожидает охлаждения: '+money(p.raw)+' л':p.cooled>0?'Охлаждённое молоко готово к продаже':'Ожидаем следующий надой';
  const coolingDuration=p.auto?autoCoolingTime(s):coolingTime(s);
  $('cool-progress').style.width=p.cooling>0?Math.max(0,Math.min(100,(1-p.coolingLeft/Math.max(.35,coolingDuration))*100))+'%':p.cooled>0?'100%':'0%';
  $('cool-sale').disabled=quote.total<1;$('cool-sale').textContent='Продать доступное молоко · '+fmt(quote.value)+' монет';
  $('cool-next').hidden=s.levels.lab<1;$('cool-next').textContent='Лаборатория · '+money(prices.certified)+' мон./л после проверки →';
  $('cool-lab-info').textContent=s.levels.lab<1?'Лаборатория необязательна. Охлаждённое молоко уже можно продать дороже.':p.autoTest&&p.tests>0?'Автопроверка включена: от '+fmt(sensorBatchTarget(s))+' л часть охлаждённого молока отправляется в лабораторию. Остальное можно продать.':'Проверка необязательна. Можно продать охлаждённое молоко сейчас или проверить партию 4Sensor для более высокой цены.';
  dialog.querySelector('[data-production-tab="lab"]').hidden=s.levels.lab<1;dialog.querySelector('[data-production-tab="cooling"]').hidden=s.levels.cooler<1;
  const automatic=!!p.autoTest&&canAutoLab(s),timing=lab?.left>0,last=p.lastSensorResult,target=sensorBatchTarget(s);
  $('lab-level').textContent='Лаборатория · ур. '+s.levels.lab;
  $('lab-duration').textContent=String(labDuration(s)).replace('.',',')+' с';$('lab-capacity').textContent=labCapacity(s)+' л';$('lab-price').textContent=marketUnitPrices(s).certified+' мон./л';
  const pay=investmentProgress(s,'lab');$('lab-upgrade').innerHTML=(pay.final?'Новый облик':pay.steps>1?'Вложить':'Улучшить')+'<br><b>'+fmt(economyPrice(s,'lab'))+' 🪙</b>';$('lab-upgrade').title=pay.label;$('lab-upgrade').disabled=s.money<economyPrice(s,'lab')||s.levels.lab>=100;
  const autoButton=$('toggle-auto-test');autoButton.disabled=!canAutoLab(s);autoButton.textContent=automatic?'На паузу':'Включить';autoButton.setAttribute('aria-pressed',String(automatic));autoButton.classList.toggle('enabled',automatic);
  $('sensor-auto-status').textContent=automatic&&p.tests<1?'На паузе · тесты закончились':automatic?'Проверяет партии от '+fmt(target)+' л при наличии тестов':'На паузе · тесты не расходуются';
  $('lab-available').textContent=fmt(p.cooled)+' л';$('lab-tests-stock').textContent=fmt(p.tests)+' шт.';$('lab-shop').textContent=p.tests<1?'Купить тесты ↗':'На склад ↗';$('lab-checked-litres').textContent=fmt(s.milk)+' л';
  $('lab-start').disabled=!!lab||p.cooled<1||p.tests<1;$('lab-start').hidden=!!lab||p.cooled<1||p.tests<1;$('lab-start').textContent='Проверить сейчас';
  $('lab-challenge').textContent=timing?'Лаборант проверяет '+fmt(lab.litres)+' л':p.tests<1?'Закончились тесты 4Sensor':automatic?'Ожидаем следующую партию':'Проверка на паузе';
  $('lab-bench-status').textContent=timing?'Один тест 4Sensor · результат автоматически':p.tests<1?'Пополнить запас можно на складе.':automatic?'Начнёт проверку при '+fmt(target)+' л охлаждённого молока.':'Можно включить автоанализ или проверить одну партию.';
  $('sensor-time').textContent=timing?Math.ceil(lab.left)+' с':'—';
  const sensorPercent=timing?100*(1-lab.left/Math.max(.7,lab.duration||labDuration(s))):automatic?Math.min(100,p.cooled/target*100):0;$('sensor-progress').style.width=Math.max(0,Math.min(100,sensorPercent))+'%';$('sensor-progress').parentElement.setAttribute('aria-valuenow',String(Math.round(Math.max(0,Math.min(100,sensorPercent)))));
  $('sensor-result').hidden=!last;$('sensor-result').classList.toggle('blocked',last?.status==='isolated');$('sensor-result-icon').textContent=last?.status==='isolated'?'!':'✓';$('sensor-result-title').textContent=last?.status==='isolated'?'Последняя партия изолирована':'Последняя партия проверена';$('sensor-result-copy').textContent=last?fmt(last.litres)+' л · '+(last.status==='isolated'?'исключены из игровой продажи':'добавлены к проверенному молоку'):'';

 }
 return{open:show,render,startLabGuide,afterSensorPurchase(){if(!returnFromShop)return;returnFromShop=false;document.querySelector('[data-tab="farm"]').click();show('lab');},reset(){returnFromShop=false;guideDone=null;clearGuide();spectator?.stop();if(dialog.open)dialog.close();}};
}
