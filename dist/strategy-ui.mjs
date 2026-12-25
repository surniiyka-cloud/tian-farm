import {strategyOptions,setFarmStrategy,cityOpportunity,fulfillCityOpportunity,cityPartnerships,weeklyLeague,enterWeeklyLeague,claimWeeklyMedal} from './strategy-weekly.mjs?v=2500';
import {cities,activeCity} from './network.mjs?v=2500';
import {cowAppearance,cityIndex,objectStage,barnAppearance} from './farm-rules.mjs?v=2421';
import {cowCard,milkerCard,coolerCard,labCard,barnCard} from './passports.mjs?v=241';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cityName=id=>cities.find(c=>c.id===id)?.name||id;
const date=ms=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Moscow'}).format(ms);
const weekDate=week=>date(week*86400000-3*3600000);
const ratio=(n,g)=>Math.min(100,Math.max(0,100*n/Math.max(1,g)));
const meter=(n,g)=>'<div class="strategy-meter" role="progressbar" aria-valuenow="'+Math.min(g,n)+'" aria-valuemin="0" aria-valuemax="'+g+'"><i style="width:'+ratio(n,g)+'%"></i></div>';
const art=(s,type)=>{
 const i=cityIndex(s),l=s.levels||{};
 switch(type){
  case 'milk':case 'volume':return cowCard(cowAppearance(l.cow,i));
  case 'lab':case 'premium':case 'quality':return labCard(objectStage('lab',l.lab,i));
  case 'truck':case 'express':case 'delivery':case 'chilled':return coolerCard(objectStage('cooler',l.cooler,i));
  default:return barnCard(barnAppearance(l.barn,i));
 }
};
const img=(s,type,cls='')=>'<img class="'+cls+'" alt="" loading="lazy" src="'+esc(art(s,type))+'">';
const medal=['','Бронза','Серебро','Золото'];
const medalSymbol=['','◆','◆','◆'];
export function initStrategyUI({getState,action,fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n),notify,onReward,learning=()=>false,fetchWeekly=null}){
 // Only this scoped stylesheet and one dialog are installed. Navigation entry
 // belongs to the central hub; no additional floating HUD buttons.
 if(!document.getElementById('strategy-weekly-styles')){
  const sheet=document.createElement('link');sheet.id='strategy-weekly-styles';sheet.rel='stylesheet';sheet.href=new URL('./strategy-weekly.css?v=2423',import.meta.url).href;document.head.append(sheet);
 }
 let dialog=document.getElementById('strategy-weekly-dialog');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='strategy-weekly-dialog';dialog.className='strategy-weekly-dialog';dialog.setAttribute('aria-labelledby','strategy-weekly-title');dialog.innerHTML='<header class="sw-head"><div class="sw-brand"><img src="./brand/logo-color.svg" alt="ТИАН-Трейд"><div><small id="sw-city"></small><h2 id="strategy-weekly-title">Своя стратегия</h2></div></div><button type="button" class="sw-close" aria-label="Закрыть" data-sw-close>×</button></header><nav class="sw-tabs" role="tablist"><button role="tab" data-sw-tab="strategy">Стратегия</button><button role="tab" data-sw-tab="city">Город</button><button role="tab" data-sw-tab="weekly">Лига недели</button></nav><div class="sw-body" id="sw-body"></div>';document.body.append(dialog);}
 const body=dialog.querySelector('.sw-body');let view='strategy',lastKey='',leagueTable=null,leagueState='idle',leagueToken=0;
 function refreshLeaderboard(){const a=weeklyLeague(getState());if(typeof fetchWeekly!=='function'||!a.active)return;const token=++leagueToken;leagueState='loading';draw(true);Promise.resolve().then(()=>fetchWeekly()).then(v=>{if(token!==leagueToken)return;const q=weeklyLeague(getState());if(v&&v.week===q.week&&v.category===q.active?.id&&Array.isArray(v.leaders)){leagueTable=v;leagueState='ready';}else{leagueTable=null;leagueState='unavailable';}draw(true);}).catch(()=>{if(token!==leagueToken)return;leagueState='unavailable';leagueTable=null;draw(true);});}
 function leaderboard(league){if(typeof fetchWeekly!=='function'||!league.active)return '';const q=leagueTable&&leagueTable.week===league.week&&leagueTable.category===league.active.id?leagueTable:null;let rows='';if(q){rows=q.leaders.slice(0,20).filter(x=>x&&typeof x.name==='string'&&Number.isFinite(x.score)&&x.score>=0).map((x,i)=>'<div class="sw-rank-row"><b>'+(Number.isSafeInteger(x.rank)&&x.rank>0?x.rank:i+1)+'</b><span>'+esc(x.name)+'</span><strong>'+format(x.score,league.active.unit)+'</strong></div>').join('');}return '<article class="sw-opportunity sw-rank"><div class="sw-rank-head"><div><small>РЕАЛЬНЫЕ ИГРОКИ · '+esc(league.active.name.toUpperCase())+'</small><h3>Таблица недели</h3></div><button type="button" class="sw-refresh" data-sw-refresh '+(leagueState==='loading'?'disabled':'')+' aria-label="Обновить рейтинг">↻</button></div>'+(leagueState==='loading'?'<div class="sw-empty">Рейтинг загружается…</div>':q?'<p class="sw-stat-note">'+(Number.isSafeInteger(q.ownRank??q.rank)&&(q.ownRank??q.rank)>0?'Моё место: '+(q.ownRank??q.rank)+' · ':'')+(Number.isSafeInteger(q.total)?'Участников: '+q.total:'')+(q.partial?' · Показана часть участников':'')+'</p>'+(rows||'<div class="sw-empty">Пока нет результатов этой недели.</div>'):'<div class="sw-empty">'+(leagueState==='unavailable'?'Рейтинг сейчас недоступен.':'Нажми обновить, чтобы увидеть участников.')+'</div>')+'</article>';}
 const format=(n,u='')=>fmt(n)+(u?' '+esc(u):'');
 function draw(force=false){
  if(!dialog.open)return;const s=getState(),city=activeCity(s),opt=strategyOptions(s),local=cityOpportunity(s),league=weeklyLeague(s),key=JSON.stringify([view,city.id,opt,local,league,leagueState,leagueTable]);
  if(!force&&key===lastKey)return;lastKey=key;
  dialog.querySelector('#sw-city').textContent=city.name+' · ХОЗЯЙСТВО';
  dialog.querySelectorAll('[data-sw-tab]').forEach(x=>{x.classList.toggle('selected',x.dataset.swTab===view);x.setAttribute('aria-selected',String(x.dataset.swTab===view));});
  if(view==='strategy'){
   const cards=opt.options.map(x=>'<article class="sw-mode '+(x.selected?'current':'')+'">'+img(s,x.id,'sw-mode-art')+'<div class="sw-mode-main"><small>'+esc(x.short)+'</small><h3>'+esc(x.name)+'</h3><p>'+esc(x.description)+'</p><span class="sw-good">'+esc(x.benefit)+'</span><span class="sw-trade">'+esc(x.tradeoff)+'</span><button type="button" class="sw-action" data-sw-select="'+esc(x.id)+'" '+(x.canChoose?'':'disabled')+'>'+(x.selected?'Выбрано ✓':x.canChoose?'Выбрать':esc(x.reason||'Недоступно'))+'</button></div></article>').join('');
   body.innerHTML='<div class="sw-intro"><small>СТРАТЕГИЯ ХОЗЯЙСТВА</small><h3>Какой будет твоя ферма?</h3><p>Выбери одно направление в этом городе. Это действительно меняет производство, цены или скорость доставки. Баланс сохраняет обычные параметры. Менять курс можно раз в сутки.</p></div><div class="sw-stack">'+cards+'</div>';
  }else if(view==='city'){
   const partners=cityPartnerships(s);
   body.innerHTML='<div class="sw-intro"><small>МЕСТНЫЙ ИГРОВОЙ ПАРТНЁР · '+esc(city.name.toUpperCase())+'</small><h3>'+esc(local.client)+'</h3><p>'+esc(local.title)+'. Эта особая поставка выполняется один раз в этом городе и открывает постоянный бонус. Клиент вымышлен для игры.</p></div>'+
    '<article class="sw-opportunity"><div class="sw-feature">'+img(s,local.grade==='certified'?'lab':local.grade==='chilled'?'chilled':'milk')+'<div><small>ЭКСКЛЮЗИВНАЯ НАГРАДА</small><h3>'+esc(local.badge)+'</h3><p class="sw-good">'+esc(local.benefit)+'</p></div></div>'+
    (local.claimed?'<div class="sw-earned"><i>✓</i><div><b>Партнёрство открыто</b><p>Бонус действует только в этом хозяйстве.</p></div></div>':'<div class="sw-require"><small>ПОДГОТОВЬ ХОЗЯЙСТВО</small><b>'+esc(local.objectiveLabel)+'</b><strong>'+format(Math.min(local.current,local.goal))+' / '+format(local.goal,local.objectiveUnit)+'</strong>'+meter(local.current,local.goal)+'<small>ПАРТИЯ ДЛЯ КЛИЕНТА</small><b>'+esc(local.gradeLabel)+'</b><strong>'+format(Math.min(local.stock,local.milk))+' / '+format(local.milk,'л')+'</strong>'+meter(local.stock,local.milk)+'</div><div class="sw-reward"><span>Оплата поставки</span><strong>'+fmt(local.reward)+' монет</strong></div><button type="button" class="sw-action main" data-sw-partner '+(local.ready?'':'disabled')+'>'+(local.ready?'Передать молоко партнёру':esc(local.lock||'Выполни условия поставки'))+'</button>')+'</article>'+
    '<div class="sw-mini-title">Мои партнёрства · '+partners.length+' / 20</div>'+(partners.length?'<div class="sw-partners">'+partners.map(p=>'<div class="sw-partner-item"><i>◆</i><div><b>'+esc(p.badge)+'</b><small>'+esc(cityName(p.city))+' · '+esc(p.benefit)+'</small></div></div>').join('')+'</div>':'<div class="sw-empty">Пока нет значков партнёров. Выполни первую особую поставку.</div>');
  }else{
   const a=league.active;
   body.innerHTML='<div class="sw-intro"><small>ЛИЧНАЯ ЛИГА · ДО '+esc(date(league.end).toUpperCase())+'</small><h3>Испытание недели</h3><p>Выбирай одно направление. Зарабатывай медали за реальные результаты хозяйств до начала следующей недели. Личные медали за результат, а в таблице недели можно сравнить себя с реальными участниками.</p></div>'+
    (a?'<article class="sw-week-active"><div class="sw-feature">'+img(s,a.icon)+'<div><small>'+esc(a.label.toUpperCase())+'</small><h3>'+esc(a.name)+'</h3><p>'+esc(a.description)+'</p></div></div><div class="sw-medals">'+[1,2,3].map(t=>'<div class="sw-medal tier-'+t+' '+(a.tier>=t?'won':'')+'"><i>'+medalSymbol[t]+'</i><b>'+medal[t]+'</b><small>'+format(a.target*t,a.unit)+'</small></div>').join('')+'</div><div class="sw-require"><b>Твой результат</b><strong>'+format(a.progress,a.unit)+'</strong>'+meter(a.progress,a.nextGoal)+'<p class="sw-stat-note">'+(a.complete?'Золото завоёвано!':'Следующая медаль: '+esc(a.nextLabel)+' · '+format(a.nextGoal,a.unit))+'</p></div><button type="button" class="sw-action main" data-sw-week-claim '+(a.ready?'':'disabled')+'>'+(a.ready?'Получить медаль':a.complete?'Все медали получены':'Продолжай работу фермы')+'</button></article>':
     '<div class="sw-stack">'+league.offers.map(x=>'<article class="sw-mode">'+img(s,x.icon,'sw-mode-art')+'<div class="sw-mode-main"><h3>'+esc(x.name)+'</h3><p>'+esc(x.description)+'</p><span class="sw-good">Бронзовая медаль · '+format(x.target,x.unit)+'</span><button type="button" class="sw-action" data-sw-week="'+esc(x.id)+'" '+(x.lock?'disabled':'')+'>'+(x.lock?esc(x.lock):'Вступить в лигу')+'</button></div></article>').join('')+'</div>')+
    leaderboard(league)+'<div class="sw-mini-title">Медали прошлых недель</div>'+(league.archive.length?'<div class="sw-partners">'+league.archive.map(r=>'<div class="sw-partner-item"><i class="sw-history-medal tier-'+r.tier+'">◆</i><div><b>'+esc(r.label)+' · '+esc(r.name)+'</b><small>Неделя с '+esc(weekDate(r.week))+'</small></div></div>').join('')+'</div>':'<div class="sw-empty">Первая медаль появится здесь после выполнения цели.</div>');
  }
 }
 function open(tab='strategy'){
  if(learning())return false;
  view=['strategy','city','weekly'].includes(tab)?tab:'strategy';lastKey='';
  if(!dialog.open)dialog.showModal();draw(true);body.scrollTop=0;if(view==='weekly')refreshLeaderboard();return true;
 }
 function render(){if(dialog.open)draw();}
 function close(){if(dialog.open)dialog.close();lastKey='';leagueToken++;leagueState='idle';leagueTable=null;}
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-sw-close')){close();return;}
  if(b.dataset.swTab){view=b.dataset.swTab;draw(true);body.scrollTop=0;if(view==='weekly')refreshLeaderboard();return;}
  if(b.hasAttribute('data-sw-refresh')){refreshLeaderboard();return;}
  if(b.dataset.swSelect){const id=b.dataset.swSelect;action(()=>{if(setFarmStrategy(getState(),id))notify?.('Стратегия хозяйства изменена.');});return;}
  if(b.hasAttribute('data-sw-partner')){action(()=>{const n=fulfillCityOpportunity(getState());if(n){onReward?.(n);notify?.('Особая поставка завершена. Партнёрство открыто!');}});return;}
  if(b.dataset.swWeek){const id=b.dataset.swWeek;action(()=>{if(enterWeeklyLeague(getState(),id))notify?.('Ты участвуешь в личной лиге недели!');});return;}
  if(b.hasAttribute('data-sw-week-claim')){action(()=>{if(claimWeeklyMedal(getState()))notify?.('Медаль недели добавлена в коллекцию!');});}
 });
 return {open,render,close,reset:close};
}
