import {lifeOffers,startLifeEvent,activeLife,finishLifeEvent,abandonLifeEvent,cityMastery,claimCityMastery,lifeStatus} from './farm-life.mjs?v=2500';
import {herdProfile,herdBonus} from './herd-profiles.mjs?v=2418';
import {cowAppearance,cityIndex,objectStage} from './farm-rules.mjs?v=2421';
import {cowCard,milkerCard,coolerCard,labCard} from './passports.mjs?v=241';
import {activeCity,cities} from './network.mjs?v=2500';
import {productById} from './catalog.mjs?v=2421';
import {expertProductImage} from './expert.mjs?v=2500';
export function initLifeUI({getState,action,fmt,notify,onReward,go,openExpert,learning}){
 const $=id=>document.getElementById(id),dialog=$('life-dialog'),body=$('life-body'),button=$('expert-jump');
 let view='events',selected=null,herdCity=null,key='';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const art=(s,target)=>{const i=cityIndex(s);return target==='lab'?labCard(objectStage('lab',s.levels.lab,i)):target==='cooler'?coolerCard(objectStage('cooler',s.levels.cooler,i)):target==='milker'?milkerCard(objectStage('milker',s.levels.milker,i)):cowCard(cowAppearance(s.levels.cow,i));};
 const pic=(s,m)=>'<img src="'+esc(art(s,m.target))+'" alt="" loading="lazy">';
 const meter=(n,g)=>'<div class="life-meter" role="progressbar" aria-valuenow="'+Math.min(g,n)+'" aria-valuemin="0" aria-valuemax="'+g+'"><i style="width:'+Math.min(100,n/Math.max(1,g)*100)+'%"></i></div>';
 const product=(id,small=false)=>{const p=productById(id);return '<img src="'+esc(expertProductImage(p))+'" alt="" loading="lazy"><div><b>'+esc(p.name)+'</b>'+(small?'':'<small>'+esc(p.group)+'</small>')+'</div>';};
 function open(){if(learning()||!getState().levels.cow)return;view='events';selected=null;herdCity=null;key='';if(!dialog.open)dialog.showModal();draw(true);}
 function setView(v){view=v;selected=null;draw(true);body.scrollTop=0;}
 function draw(force=false){
  if(!dialog.open)return;const s=getState(),status=lifeStatus(s),a=activeLife(s),offers=lifeOffers(s),master=cityMastery(s),city=activeCity(s);
  const c=cities.find(c=>c.id===(herdCity||city.id))||city,ls=c.id===city.id?s.levels:s.network?.farms?.[c.id]?.levels||{},count=Math.min(100,ls.cow||0),mastered=!!s.life?.cities?.[c.id]?.mastered;
  const stamp=JSON.stringify([view,selected,c.id,count,status,offers.map(o=>o.id),a&&[a.id,a.ready,a.progress,a.cow],master.n,master.events,master.mastered,master.ready]);if(!force&&stamp===key)return;key=stamp;
  dialog.querySelectorAll('[data-life-tab]').forEach(x=>{x.classList.toggle('selected',x.dataset.lifeTab===view);x.setAttribute('aria-selected',String(x.dataset.lifeTab===view));});
  $('life-city-label').textContent=city.name+' · '+status.events+' событий';
  if(view==='events'){
   const offer=offers.find(x=>x.id===selected);
   if(a){
    const identify=a.mode==='identity',list=Array.from({length:Math.min(100,s.levels.cow)},(_,i)=>i),target=a.cow;let choice=[target,...list.filter(i=>i!==target).slice(0,3)].sort((x,y)=>x-y);
    body.innerHTML='<div class="life-card life-feature">'+pic(s,a)+'<div><small>АКТИВНОЕ СОБЫТИЕ</small><h3>'+esc(a.name)+'</h3><p>'+esc(a.story)+'</p></div></div><div class="life-task"><small>ВЫБРАН ТОВАР ТИАН</small><div class="life-product">'+product(a.product)+'</div><h3>'+esc(a.goal)+'</h3>'+
    (identify?'<p>Найди: <b>№ '+a.cowProfile.ordinal+' · '+esc(a.cowProfile.name)+'</b></p><div class="life-choices">'+choice.map(i=>{const p=herdProfile(city.index,i,master.mastered);return '<button data-life-identify="'+i+'"><img src="'+cowCard(cowAppearance(s.levels.cow,city.index))+'" alt=""><b>№ '+p.ordinal+' · '+esc(p.name)+'</b></button>';}).join('')+'</div>':'<div class="life-progress"><b>'+fmt(a.progress)+' / '+fmt(a.goal)+(a.mode==='care'?'%':a.mode==='milk'||a.mode==='cold'?' л':'')+'</b>'+meter(a.progress,a.goal)+'</div><button class="primary-button" '+(a.ready?'data-life-claim':'data-life-go="'+a.mode+'"')+'>'+(a.ready?'Завершить событие':'Перейти к задаче →')+'</button>')+
    '<p class="life-prize">Награда: '+fmt(a.reward)+' монет · отметка города</p><button class="life-link" data-life-abandon>Отказаться от события</button></div>';
   }else if(offer){
    body.innerHTML='<button class="life-link" data-life-back>‹ Все события</button><div class="life-card life-feature">'+pic(s,offer)+'<div><small>ВЫЕЗДНОЕ ЗАДАНИЕ</small><h3>'+esc(offer.name)+'</h3><p>'+esc(offer.story)+'</p></div></div><h3 class="life-choice-title">Выбери товар из демонстрационного набора</h3><div class="life-choices">'+offer.options.map(id=>'<button data-life-start="'+esc(offer.id)+'" data-life-product="'+esc(id)+'">'+product(id)+'</button>').join('')+'</div><p class="life-note" id="life-hint">Образец для задания бесплатный. Покупка постоянного бонуса — по желанию.</p>';
   }else{
    body.innerHTML='<div class="life-welcome"><small>ЛЮБОПЫТСТВО ВМЕСТО РУТИНЫ</small><h3>Сегодня на ферме</h3><p>Выбери одно событие, реши реальную игровую задачу и заработай отметку города. Можно продолжать обычную работу в своём темпе.</p><span>Доступно по всей сети: '+status.remaining+' из 3 событий сегодня</span></div>'+
     (offers.length?'<div class="life-events">'+offers.map(m=>'<button class="life-card" data-life-offer="'+esc(m.id)+'">'+pic(s,m.target?m:{target:'cow'})+'<div><small>'+esc(m.goal)+'</small><b>'+esc(m.name)+'</b><p>'+esc(m.story)+'</p></div><span>›</span></button>').join('')+'</div>':'<div class="life-empty">Здесь всё выполнено на сегодня. Завтра появятся новые события.</div>')+
     '<button class="life-expert" data-life-expert><img src="./assets/staff-city/card-08.webp" alt=""><span><b>Специалист ТИАН</b><small>Практика с ассортиментом и образцами</small></span><i>›</i></button>';
   }
  }else if(view==='herd'){
   const all=(s.network?.unlocked||[city.id]).map(id=>{const o=cities.find(x=>x.id===id);const levels=id===city.id?s.levels:s.network?.farms?.[id]?.levels||{};return {id,name:o?.name||id,count:levels.cow||0};});
   body.innerHTML='<div class="life-welcome"><small>КОЛЛЕКЦИЯ ХОЗЯЙСТВ</small><h3>Паспорта бурёнок</h3><p>У каждой коровы своё имя, номер, рисунок пятен и характер. Особенные бурёнки дают бонус к надою. За освоение города первая корова получает редкий знак отличия.</p><span>Всего: '+all.reduce((a,b)=>a+b.count,0)+' · Надой здесь: +'+(herdBonus(s)*100).toFixed(1)+'%</span></div><div class="life-city-select"><label for="life-herd-city">Город</label><select id="life-herd-city">'+all.map(o=>'<option value="'+o.id+'" '+(o.id===c.id?'selected':'')+'>'+esc(o.name)+' · '+o.count+'</option>').join('')+'</select></div><div class="life-cow-grid">'+Array.from({length:count},(_,i)=>{const p=herdProfile(c.index,i,mastered);return '<article class="life-cow '+(p.rare?'rare':p.unusual?'unusual':'')+'"><img src="'+cowCard(cowAppearance(count,c.index))+'" alt="" loading="lazy"><small>№ '+p.ordinal+' · '+esc(p.rarity)+'</small><b>'+esc(p.name)+'</b><span>'+esc(p.temperament)+' · '+esc(p.coat)+'</span>'+(p.bonus?'<strong>+'+(p.bonus*100).toFixed(0)+'% к своему надою</strong>':'<span>Стандартный надой</span>')+'</article>';}).join('')+'</div>'+(count?'':'<div class="life-empty">Здесь ещё нет коров.</div>');
  }else{
   body.innerHTML='<div class="life-card life-feature"><img src="'+art(s,master.build==='lab'?'lab':master.build==='cooler'?'cooler':'cow')+'" alt=""><div><small>СПЕЦИАЛИЗАЦИЯ · '+esc(city.name)+'</small><h3>'+esc(master.name)+'</h3><p>'+esc(master.perkLabel)+'. Выполни условия города, чтобы усилить преимущество и получить редкий знак для стада.</p></div></div><div class="life-task"><h3>'+esc(master.label)+'</h3><b>'+fmt(Math.min(master.n,master.goal))+' / '+fmt(master.goal)+'</b>'+meter(master.n,master.goal)+'<h3>Выполнить событие города</h3><b>'+Math.min(1,master.events)+' / 1</b>'+meter(master.events,1)+'<p class="life-prize">Награда: ещё 4 п.п. к специализации, редкая бурёнка и 20 опыта.</p><button class="primary-button" data-life-mastery '+(master.ready?'':'disabled')+'>'+(master.mastered?'Специализация освоена ✓':master.ready?'Освоить специализацию':'Продолжай развивать хозяйство')+'</button></div>';
  }
 }
 // The workday hub owns the farm shortcut; this panel is opened from it.
 $('life-close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.life-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-life-tab]');if(b)setView(b.dataset.lifeTab);});
 body.addEventListener('change',e=>{if(e.target.id==='life-herd-city'){herdCity=e.target.value;draw(true);}});
 body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.lifeOffer){selected=b.dataset.lifeOffer;draw(true);return;}
  if(b.hasAttribute('data-life-back')){selected=null;draw(true);return;}
  if(b.hasAttribute('data-life-expert')){dialog.close();openExpert();return;}
  if(b.dataset.lifeStart){action(()=>{if(startLifeEvent(getState(),b.dataset.lifeStart,b.dataset.lifeProduct)){selected=null;notify('Событие началось!');}else{$('life-hint').textContent='Этот товар для другой задачи. Посмотри описание и попробуй снова.';b.classList.add('wrong');}});return;}
  if(b.hasAttribute('data-life-go')){const mode=b.dataset.lifeGo;dialog.close();go(mode);return;}
  if(b.hasAttribute('data-life-abandon')){action(()=>abandonLifeEvent(getState()));selected=null;return;}
  if(b.hasAttribute('data-life-claim')||b.hasAttribute('data-life-identify')){const answer=b.hasAttribute('data-life-identify')?Number(b.dataset.lifeIdentify):null;action(()=>{const n=finishLifeEvent(getState(),answer);if(n){onReward(n);notify('Событие выполнено! Отметка города получена.');}else notify('Проверь задачу или номер бурёнки.');});return;}
  if(b.hasAttribute('data-life-mastery')){action(()=>{if(claimCityMastery(getState())){notify('Специализация освоена! Редкая бурёнка в стаде.');}});return;}
 });
 function render(s){const hidden=learning()||!s.levels.cow;button.hidden=hidden;if(hidden)return;const a=activeLife(s),o=lifeOffers(s),m=cityMastery(s);$('expert-farm-count').textContent=a?(a.ready?'Награда готова':'Событие активно'):m.ready?'Город готов':o.length?'Есть событие':'Коллекция и город';$('expert-ready').hidden=!(a?.ready||m.ready||o.length);if(dialog.open)draw();}
 return {open,render,reset(){if(dialog.open)dialog.close();view='events';selected=null;herdCity=null;key='';}};
}
