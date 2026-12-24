import {expertVisit,createExpertRound,selectExpertProduct,playExpertRound,completeExpert,expertProductImage,ensureExpert,caseById} from './expert.mjs?v=2415';
import {productById,productPrice,bonusLabel} from './catalog.mjs?v=241';
import {formatSaleAmount} from './tutorial-core.mjs?v=2415';
export function initExpertUI({getState,action,fmt,notify,onReward,openProduct,learning}){
 const $=id=>document.getElementById(id),dialog=$('expert-dialog'),body=$('expert-body');
 const preloaded=new Set();
 let active=null,round=null,view='jobs',hint='',result=null,lastVisit='',lastKey='',pointer=0,animation=0,phaseStart=0;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const symbols=['●','◆','✿','▲','★','■'];
 const flyMark='<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="17" rx="4" ry="7" fill="#6d553c"/><ellipse cx="11" cy="12" rx="5" ry="7" transform="rotate(-38 11 12)" fill="#b5cdd1" stroke="#7b9698"/><ellipse cx="21" cy="12" rx="5" ry="7" transform="rotate(38 21 12)" fill="#b5cdd1" stroke="#7b9698"/><circle cx="16" cy="7" r="3" fill="#614b3b"/><path d="M12 17l-5 5m5-2-4 6m12-9 5 5m-5-2 4 6" fill="none" stroke="#614b3b" stroke-width="1.5" stroke-linecap="round"/></svg>';

 const amount=n=>formatSaleAmount(n);
 const img=(p,cls='')=>'<img class="'+cls+'" src="'+esc(expertProductImage(p))+'" alt="'+esc(p.name)+'" draggable="false">';
 const visit=()=>learning()?null:expertVisit(getState());
 function stop(){if(animation)cancelAnimationFrame(animation);animation=0;}
 function open(){
  const v=visit();if(!v)return;active=null;round=null;view='jobs';hint='';result=null;lastKey='';draw(v,true);if(!dialog.open)dialog.showModal();
 }
 $('expert-jump').addEventListener('click',open);$('expert-catalog').addEventListener('click',open);
 $('expert-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>stop());
 function timer(){
  stop();phaseStart=performance.now();pointer=0;
  function step(now){if(!dialog.open||view!=='play'||round?.mode!=='timing')return;const span=$('expert-indicator');if(!span)return;const phase=((now-phaseStart)/(2300-round.steps*180))%2;pointer=phase<1?phase:2-phase;span.style.left=(pointer*100)+'%';animation=requestAnimationFrame(step);}
  animation=requestAnimationFrame(step);
 }
 function productCard(p,extra=''){return '<div class="expert-product">'+img(p)+'<div><small>'+esc(p.group)+'</small><b>'+esc(p.name)+'</b><p>'+esc(p.desc)+'</p>'+extra+'</div></div>';}
 function draw(v,force=false){
  if(!v)return;
  const job=v.jobs.find(x=>x.id===active);if(active&&!job){active=null;round=null;view='jobs';}
  const key=JSON.stringify([v.day,v.city,v.jobs.map(j=>[j.id,j.done,j.owned,j.reward]),view,active,round?.steps,hint,result?.reward]);
  if(!force&&key===lastKey)return;lastKey=key;stop();
  $('expert-count').textContent=v.done+' / '+v.jobs.length;
  $('expert-collection-count').textContent=v.learned+' / '+v.total;
  $('expert-heading').textContent=view==='jobs'?'Визит специалиста':view==='result'?'Отличная работа!':job?.title||'Визит специалиста';
  if(view==='jobs'){
   body.innerHTML='<div class="expert-welcome"><div class="expert-head-art"><img src="./assets/staff-city/card-08.webp" alt="Специалист ТИАН"></div><div><small>ПРАКТИКА ТИАН</small><h3>Задания от специалиста</h3><p>Попробуй реальные товары в игровых ситуациях. Новые задания каждый день, образцы для тренировки бесплатно.</p></div></div><div class="expert-job-list">'+v.jobs.filter(j=>!j.done).map(j=>'<button class="expert-job '+(j.done?'done':'')+'" data-expert-job="'+esc(j.id)+'" '+(j.done?'disabled':'')+'>'+img(j.product)+'<div><small>'+esc(j.product.group)+'</small><b>'+esc(j.title)+'</b><span>'+ (j.done?'Выполнено':j.learned?'Знакомый товар':'Новое знакомство')+'</span></div><strong>'+(j.done?'✓':'+'+amount(j.reward))+'</strong></button>').join('')+'</div>'+(v.done>=v.jobs.length?'<p class="expert-note">Все задания на сегодня выполнены.</p>':'')+'<p class="expert-note">Попробовав товар, ты найдёшь его на складе. Покупка постоянного игрового бонуса необязательна.</p>';
   return;
  }
  if(view==='choose'){
   body.innerHTML='<button data-expert-back class="expert-back">‹ Все задания</button><div class="expert-task"><small>ШАГ 1 · ПОДБОР ТОВАРА</small><h3>'+esc(job.brief)+'</h3><p>Выбери один из демонстрационных образцов.</p></div><div class="expert-choices">'+job.options.map(id=>{const p=productById(id);return '<button class="expert-choice" data-expert-choice="'+esc(id)+'">'+img(p)+'<b>'+esc(p.name)+'</b><small>'+esc(p.group)+'</small></button>';}).join('')+'</div><p id="expert-hint" class="expert-hint" role="status">'+esc(hint)+'</p><p class="expert-note">Это знакомство с назначением товаров, не реальная инструкция.</p>';
   return;
  }
  if(view==='play'){
   const step=round.steps,remaining=3-step,mode=round.mode;let game='';
   if(mode==='timing'){
    game='<div class="expert-instrument"><span>ВИРТУАЛЬНЫЙ ИНДИКАТОР · '+esc(job.unit)+' '+(step+1)+'</span><div class="expert-timing"><i></i><b id="expert-indicator"></b></div><button class="primary-button" data-expert-hit>Зафиксировать</button><small>Останавливай указатель в зелёной зоне</small></div>';
   }else if(mode==='spots'){
    game='<div class="expert-hotspots">'+Array.from({length:6},(_,i)=>{const target=round.targets.includes(i),done=round.cleared.includes(i);return '<button data-expert-cell="'+i+'" class="expert-hotspot '+(target?'target':'')+(done?' done':'')+'" aria-label="'+(done?'Готово':target?'Отмеченная игровая зона':'Свободная зона')+'" '+(done?'disabled':'')+'>'+(done?'✓':target?(job.unit==='Мухи'?flyMark:job.unit==='Ёмкость'?'◉':'✦'):'·')+'<small>'+ (i+1)+'</small></button>';}).join('')+'</div>';
   }else{
    const target=round.targets[step],values=mode==='sort'?symbols:Array.from({length:6},(_,i)=>String(101+i));
    const cowGame=mode==='match'&&['Метка','Бирка','Ошейник'].includes(job.unit);
    game='<div class="expert-match-target"><span>'+esc(job.unit)+' '+(step+1)+'</span><b>'+values[target]+'</b></div><div class="expert-match-grid '+(cowGame?'expert-cow-grid':'')+'">'+values.map((symbol,i)=>'<button data-expert-cell="'+i+'" aria-label="'+esc(symbol)+'" class="'+(round.cleared.includes(i)?'done':'')+'" '+(round.cleared.includes(i)?'disabled':'')+'>'+(cowGame?'<img src="./assets/cow-city/cow-01.webp" alt="" draggable="false">':'')+'<span>'+esc(symbol)+'</span>'+(round.cleared.includes(i)?'<i>✓</i>':'')+'</button>').join('')+'</div>';
   }
   body.innerHTML='<button data-expert-back class="expert-back">‹ Все задания</button><div class="expert-task"><small>ШАГ 2 · ИГРОВАЯ ПРАКТИКА</small><h3>'+esc(job.title)+'</h3><p>'+esc(job.instruction)+'</p></div>'+productCard(job.product, '<span class="expert-demo">'+(job.owned?'Товар на твоей ферме':'Демо-образец ТИАН')+'</span>')+'<div class="expert-game"><div class="expert-progress-label"><span>Выполнено</span><strong>'+step+' / 3</strong></div><div class="expert-meter"><i style="width:'+100*step/3+'%"></i></div>'+game+'</div><p id="expert-hint" class="expert-hint" role="status">'+esc(hint)+'</p><p class="expert-note">Игровая модель не отображает реальный результат анализа или применения.</p>';
   if(mode==='timing'){if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('expert-indicator').style.left='50%';pointer=.5;}else timer();}
   return;
  }
  if(view==='result'&&result){
   const p=result.job.product,first=result.first,owned=p.id==='test'?(getState().production?.tests||0)>0:!!getState().campaign?.owned?.includes(p.id);
   body.innerHTML='<div class="expert-success"><span>✓</span><h3>'+ (first?'Новый товар изучен!':'Задание выполнено!')+'</h3><div class="expert-pay">+'+fmt(result.reward)+' монет</div><small>+2 репутации'+(first?' · бонус за знакомство':'')+'</small></div>'+productCard(p,'<span class="expert-demo">✓ Опыт применения в игре</span>')+'<div class="expert-permanent"><b>На ферме</b><p>'+esc(bonusLabel(p))+'</p><small>'+ (owned?'Товар уже куплен':'Стоимость на складе: '+fmt(productPrice(getState(),p))+' монет')+'</small></div><button class="primary-button" data-expert-shop="'+esc(p.id)+'">Посмотреть товар на складе</button><button class="expert-back full" data-expert-back>Следующее задание</button>';
  }
 }
 body.addEventListener('click',e=>{
  const v=visit();if(!v)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-expert-back')){active=null;round=null;result=null;view='jobs';hint='';draw(v,true);return;}
  if(b.dataset.expertShop){dialog.close();openProduct(b.dataset.expertShop);return;}
  if(b.dataset.expertJob){const job=v.jobs.find(j=>j.id===b.dataset.expertJob);if(!job||job.done)return;active=job.id;round=createExpertRound(active,v.day+v.done*191);view='choose';hint='';draw(v,true);return;}
  if(b.dataset.expertChoice){if(selectExpertProduct(round,b.dataset.expertChoice)){hint='';view='play';draw(v,true);}else{hint='Этот товар для другой задачи. Посмотри название и назначение, попробуй ещё.';$('expert-hint').textContent=hint;b.classList.add('wrong');}return;}
  if(b.hasAttribute('data-expert-cell')||b.hasAttribute('data-expert-hit')){
   const choice=b.hasAttribute('data-expert-hit')?pointer:Number(b.dataset.expertCell);
   if(!playExpertRound(round,choice)){hint=round.mode==='timing'?'Чуть мимо! Попробуй ещё, попытки не ограничены.':'Поищи нужную метку. Попробуй ещё.';$('expert-hint').textContent=hint;b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),300);return;}
   hint='Отлично!';if(round.steps===3){action(()=>{result=completeExpert(getState(),round);if(result){view='result';hint='';onReward?.(result.reward);}else{view='jobs';hint='';active=null;round=null;notify('Задание обновилось. Выбери следующее.');}});draw(visit(),true);}else draw(v,true);
  }
 });
 function render(s){
  const v=visit(),e=ensureExpert(s),count=e.learned.length;
  $('expert-jump').hidden=!v||v.done>=v.jobs.length;$('expert-catalog').hidden=!v||v.done>=v.jobs.length;
  if(v){for(const id of v.jobs.flatMap(j=>[j.id,...j.options])){const path=expertProductImage(productById(id));if(path&&!preloaded.has(path)){preloaded.add(path);const image=new Image();image.src=path;}}$('expert-farm-count').textContent=v.done===v.jobs.length?'До завтра':v.done+' из '+v.jobs.length;$('expert-ready').hidden=v.done===v.jobs.length;$('expert-catalog-count').textContent=count+' / '+v.total;}
  const stamp=e.learned.join(',');
  if(stamp!==lastVisit||document.querySelector('.product-card:not([data-expert-rendered])')){lastVisit=stamp;document.querySelectorAll('.product-card[id^="product-"]').forEach(card=>{card.dataset.expertRendered='true';const art=card.querySelector('.product-art');if(!art)return;let badge=art.querySelector('.expert-tried');const has=e.learned.includes(card.id.slice(8));if(has&&!badge){badge=document.createElement('span');badge.className='expert-tried';badge.textContent='✓ Изучено';art.append(badge);}else if(!has)badge?.remove();});}
  if(dialog.open&&v)draw(v);
 }
 return{render,open,reset(){if(dialog.open)dialog.close();active=null;round=null;view='jobs';hint='';lastKey='';stop();}};
}
