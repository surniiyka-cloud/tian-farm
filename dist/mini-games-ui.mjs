import * as T from './vendor/three/three.module.min.mjs';
import {makeMilkTruck} from './milk-truck.mjs?v=2419';
import {SoftwareRenderer} from './software3d.mjs?v=2500';
import {cowPassport} from './passports.mjs?v=241';
import {productById} from './catalog.mjs?v=2421';
import {expertProductImage} from './expert.mjs?v=2500';
import {miniGames,miniGameStatus,miniGameAvailability,startMiniGame,cancelMiniGame,finishMiniGame,miniGamePlan,inspectMiniProof,miniGameReward,MINI_GAME_MS,LOAD_MAX_MS,CARE_POINTS} from './mini-games.mjs?v=2500';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+esc(id)+'"/></svg>';
const photo=id=>expertProductImage(productById(id));
const clamp=(v,n,m)=>Math.max(n,Math.min(m,v));
const quant=t=>clamp(Math.round(t/10)*10,80,5000);
const epoint=(e,r)=>({x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100});
const inside=(e,r)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
// Actual farm truck geometry, not an illustration or emoji. One still render,
// a second once the shared logo has had time to load; no continuous GPU loop.
function mountTruck(host){
 let renderer=null,scene=null,timer=0,env=null,src=null,pmrem=null,closed=false;
 try{
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});}catch{renderer=new SoftwareRenderer();}
  renderer.setPixelRatio(1);const w=Math.max(280,Math.min(460,Math.floor(host.clientWidth||340))),h=Math.round(w*.52);renderer.setSize(w,h,false);
  renderer.domElement.className='tmg-truck-canvas';renderer.domElement.setAttribute('aria-label','Трёхосный молоковоз ТИАН');host.replaceChildren(renderer.domElement);
  scene=new T.Scene();scene.background=new T.Color(0xf1dfc7);scene.userData.daylight=1;scene.userData.groundPalette=['#f5e8d6','#e4cbb2'];
  const hemi=new T.HemisphereLight(0xfff4e3,0x899387,2.1),sun=new T.DirectionalLight(0xffe6c6,2.5),fill=new T.DirectionalLight(0xf0fbff,1.3);sun.position.set(-3,6,5);fill.position.set(6,4,-3);scene.add(hemi,sun,fill);
  if(!renderer.software){
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
   try{const c=document.createElement('canvas');c.width=128;c.height=64;const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,64);g.addColorStop(0,'#e6f4fb');g.addColorStop(.4,'#fff9ec');g.addColorStop(.55,'#ded1bb');g.addColorStop(1,'#858a7d');ctx.fillStyle=g;ctx.fillRect(0,0,128,64);src=new T.CanvasTexture(c);src.colorSpace=T.SRGBColorSpace;src.mapping=T.EquirectangularReflectionMapping;pmrem=new T.PMREMGenerator(renderer);env=pmrem.fromEquirectangular(src);scene.environment=env.texture;scene.environmentIntensity=.85;}catch{}
  }
  const car=makeMilkTruck(scene);const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshStandardMaterial({color:0xb79e80,transparent:true,opacity:.27,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.006;shadow.scale.set(1.05,2.37,1);scene.add(shadow);
  const camera=new T.PerspectiveCamera(33,w/h,.05,30);camera.position.set(5.5,3.35,5.7);camera.lookAt(0,.84,-.06);
  const draw=()=>{if(!closed)try{renderer.render(scene,camera);}catch{}};draw();timer=setTimeout(draw,450);
 }catch{host.innerHTML='<img class="tmg-truck-fallback" src="./assets/cooler-city/card-03.webp" alt="Ёмкости для молока">';}
 return()=>{closed=true;if(timer)clearTimeout(timer);if(renderer&&!renderer.software){try{renderer.dispose();}catch{}}try{env?.dispose();src?.dispose();pmrem?.dispose();}catch{}};
}
function productCard(id,attrs=''){
 const p=productById(id);return '<button type="button" class="tmg-product-card" data-pack-id="'+esc(id)+'" '+attrs+'><img draggable="false" alt="" src="'+esc(photo(id))+'"><small>'+esc(p?.group)+'</small><b>'+esc(p?.name||id)+'</b></button>';
}
export function initMiniGamesUI({getState,action,fmt=n=>String(n),notify=()=>{},onReward=()=>{}}){
 const dialog=document.createElement('dialog');dialog.id='mini-games-dialog';dialog.className='tmg-dialog';dialog.setAttribute('aria-labelledby','tmg-title');
 dialog.innerHTML='<header class="tmg-head"><div class="tmg-head-mark">'+icon('leaf')+'</div><div><small>АКТИВНАЯ ПРАКТИКА · ТИАН</small><h2 id="tmg-title">Мини-игры</h2></div><button type="button" class="tmg-close" aria-label="Закрыть">×</button></header><main class="tmg-body"></main>';
 document.body.append(dialog);const body=dialog.querySelector('.tmg-body'),title=dialog.querySelector('h2'),head=dialog.querySelector('.tmg-head');
 let session=null,lobbyKey='',truckCleanup=null,raf=0,gesture=null,ghost=null,lastMessage='',pref=null,claimBusy=false,pendingClaim=null;
 const setTitle=t=>title.textContent=t;
 const clearVisual=()=>{if(raf)cancelAnimationFrame(raf);raf=0;gesture=null;ghost?.remove();ghost=null;if(truckCleanup){truckCleanup();truckCleanup=null;}};
 const proofResult=()=>session?inspectMiniProof(session.plan,session.proof):null;
 function reset(){clearVisual();session=null;pref=null;claimBusy=false;pendingClaim=null;lobbyKey='';lastMessage='';if(dialog.open)dialog.close();}
 function close(){clearVisual();if(dialog.open)dialog.close();session=null;lobbyKey='';}
 dialog.querySelector('.tmg-close').addEventListener('click',close);dialog.addEventListener('close',()=>{clearVisual();session=null;lobbyKey='';});dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function open(id=null){pendingClaim=null;
  const status=miniGameStatus(getState());if(!status.unlocked){notify('Мини-игры откроются после первого заказа.');return false;}
  pref=miniGames[id]?id:null;if(!dialog.open)dialog.showModal();lobbyKey='';
  const active=status.options.find(x=>x.status==='active');if(active&&(id===null||id===active.id)){resume(active.active);return true;}
  drawLobby(true);return true;
 }
 function drawLobby(force=false){
  if(!dialog.open)return;const status=miniGameStatus(getState()),sig=JSON.stringify(status.options.map(x=>[x.id,x.status,x.reason,x.reward,x.tries]));
  if(!force&&sig===lobbyKey)return;lobbyKey=sig;setTitle('Мини-игры');clearVisual();session=null;
  const rows=status.options.map(x=>{
   const art=x.id==='care'?cowPassport(0):x.id==='pack'?photo('test'):'./assets/cooler-city/card-04.webp',ready=x.ready?'':' disabled',marker=x.status==='won'?'✓':x.status==='active'?'Продолжить':x.status==='ready'?'+'+fmt(x.reward):'—';
   return '<button type="button" class="tmg-lobby-card '+(pref===x.id?'preferred':'')+'" data-mini-start="'+x.id+'"'+ready+'><img src="'+esc(art)+'" alt="" loading="lazy"><div><small>'+esc(x.subtitle)+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p><em>'+esc(x.reason)+'</em></div><strong>'+esc(marker)+'</strong></button>';
  }).join('');
  body.innerHTML='<section class="tmg-intro"><span class="tmg-eyebrow">ТРИ НЕБОЛЬШИХ ЗАНЯТИЯ</span><h3>Разомни руки, развивай ферму</h3><p>Учебные материалы не расходуют молоко и товары. По одной награде за каждое занятие в день.</p><div class="tmg-lobby-progress"><b>'+status.done+' / 3</b><div><i style="width:'+status.done/3*100+'%"></i></div></div></section>'+rows+'<p class="tmg-note">Это игровые упражнения, а не инструктаж по работе с оборудованием или уходу за животными.</p>';
 }
 function resume(active){
  if(!active)return;clearVisual();session={id:active.id,key:active.seed,plan:miniGamePlan(active),proof:[],started:active.started};lastMessage='';claimBusy=false;drawGame();
 }
 function start(id){
  const st=miniGameAvailability(getState(),id);if(st.status==='active'){resume(st.active);return;}let started=false;action(()=>{started=startMiniGame(getState(),id);},{quiet:true});if(started)resume(started);else drawLobby(true);
 }
 function statusLine(r){return '<div class="tmg-runbar"><span>Выполнено <b>'+r.correct+' / '+session.plan.target+'</b></span><span>Попытка <b>'+Math.min(session.proof.length+1,session.plan.maxProof)+' / '+session.plan.maxProof+'</b></span><span id="tmg-clock">2:00</span></div><div class="tmg-progress" role="progressbar" aria-valuenow="'+r.correct+'" aria-valuemax="'+session.plan.target+'"><i style="width:'+r.correct/session.plan.target*100+'%"></i></div>';}
 function gameHeader(r){const cfg=miniGames[session.id];return '<button class="tmg-back" type="button" data-mini-back>‹ Все занятия</button><small class="tmg-eyebrow">'+esc(cfg.subtitle)+'</small><h3 class="tmg-game-title">'+esc(cfg.title)+'</h3><p class="tmg-instruction">'+esc(cfg.description)+'</p>'+statusLine(r);}
 function liveMessage(t,ok=false){const el=body.querySelector('.tmg-message');if(el){el.textContent=t;el.classList.toggle('good',ok);}lastMessage=t;}
 function updateClock(){if(!session)return;const e=body.querySelector('#tmg-clock'),left=Math.max(0,Math.ceil((session.started+MINI_GAME_MS-Date.now())/1000));if(e)e.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');}
 function resultView(r){
  clearVisual();const reward=miniGameReward(getState(),session.id,r.errors);
  setTitle(r.complete?'Отличная работа!':'Попробуем ещё?');
  body.innerHTML='<section class="tmg-result"><div class="tmg-medal">'+(r.complete?'✓':'↻')+'</div><h3>'+ (r.complete?'Занятие завершено':'На сегодня хватит этой попытки') +'</h3><p>'+r.correct+' / '+session.plan.target+' заданий выполнено'+(r.errors?' · '+r.errors+' промахов':'')+'</p>'+
   (r.complete?'<div class="tmg-prize">'+icon('coin')+'<b>+'+fmt(reward)+'</b><span>монет и 5 опыта</span></div><button type="button" class="tmg-primary" data-mini-claim>Забрать награду</button>':'<p>Следующая попытка откроется после короткого перерыва.</p><button type="button" class="tmg-primary" data-mini-cancel>Вернуться к занятиям</button>')+
   '<p class="tmg-message" role="status">'+esc(lastMessage||'')+'</p><button type="button" class="tmg-back" data-mini-back>К занятиям</button></section>';
 }
 function drawGame(){
  if(!session||!session.plan)return;const r=proofResult();if(!r.valid){resultView({...r,failed:true});return;}if(r.complete||r.failed){resultView(r);return;}
  clearVisual();setTitle(miniGames[session.id].title);const round=session.plan.rounds[r.correct];if(session.id==='load')drawLoad(r,round);else if(session.id==='care')drawCare(r,round);else drawPack(r,round);updateClock();
 }
 function record(p){
  if(!session)return;const before=proofResult();session.proof.push(p);const after=proofResult();if(!after.valid){session.proof.pop();liveMessage('Повтори движение немного медленнее.');return;}
  lastMessage=after.correct>before.correct?'Отлично, следующая задача!':'Чуть мимо. Попробуй ещё раз.';
  // Loading view uses the same scene throughout; avoid a new renderer per
  // attempt. Other gestures can rebuild their tiny HTML after release.
  if(session.id==='load'&&!after.complete&&!after.failed)refreshLoad(after,session.plan.rounds[after.correct]);else drawGame();
 }
 function drawLoad(r,round){
  body.innerHTML=gameHeader(r)+'<section class="tmg-load-stage"><div class="tmg-truck-art" aria-label="Молоковоз ТИАН"></div><span class="tmg-art-label">УЧЕБНАЯ СЕКЦИЯ <b id="tmg-load-slot">'+(r.correct+1)+'</b> / 3</span><div class="tmg-load-gauge"><div class="tmg-load-track" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="tmg-load-fill"></i><i class="tmg-load-zone"></i><i class="tmg-load-pointer"></i></div><div><span>0%</span><strong id="tmg-load-volume">0%</strong><span>100%</span></div></div></section><button type="button" id="tmg-hold" class="tmg-hold tmg-primary"><span class="tmg-hold-symbol">'+icon('milk')+'</span><span><b>Удерживай для подачи</b><small>Отпусти, когда указатель в зелёной зоне</small></span></button><p class="tmg-message" role="status">'+esc(lastMessage||'Начни с первого резервуара. Зелёная зона широкая.')+'</p><p class="tmg-keyboard">Клавиатура: удерживай пробел на кнопке.</p>';
  truckCleanup=mountTruck(body.querySelector('.tmg-truck-art'));refreshLoad(r,round);
  const hold=body.querySelector('#tmg-hold');
  function paint(ms){const pct=clamp(ms/LOAD_MAX_MS*100,0,100),track=body.querySelector('.tmg-load-track');if(!track)return;track.setAttribute('aria-valuenow',String(Math.round(pct)));track.querySelector('.tmg-load-fill').style.width=pct+'%';track.querySelector('.tmg-load-pointer').style.left=pct+'%';body.querySelector('#tmg-load-volume').textContent=Math.round(pct)+'%';const z=session.plan.rounds[proofResult().correct];hold.classList.toggle('in-zone',ms>=z.min&&ms<=z.max);}
  function step(now){if(!gesture||gesture.type!=='load')return;paint(now-gesture.t0);raf=requestAnimationFrame(step);}
  function begin(pointer){if(gesture)return;gesture={type:'load',pointer,t0:performance.now()};hold.classList.add('holding');raf=requestAnimationFrame(step);}
  function end(pointer,cancel=false){if(!gesture||gesture.type!=='load'||gesture.pointer!==pointer)return;const ms=Math.min(2400,quant(performance.now()-gesture.t0));gesture=null;if(raf)cancelAnimationFrame(raf);raf=0;hold.classList.remove('holding','in-zone');paint(0);if(!cancel)record(ms);}
  hold.addEventListener('pointerdown',e=>{e.preventDefault();if(gesture)return;hold.setPointerCapture?.(e.pointerId);begin(e.pointerId);});
  hold.addEventListener('pointerup',e=>end(e.pointerId));hold.addEventListener('pointercancel',e=>end(e.pointerId,true));hold.addEventListener('lostpointercapture',e=>end(e.pointerId,true));
  hold.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)begin('key');}});hold.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();end('key');}});
 }
 function refreshLoad(r,round){const zone=body.querySelector('.tmg-load-zone');if(!zone)return;zone.style.left=round.min/LOAD_MAX_MS*100+'%';zone.style.width=(round.max-round.min)/LOAD_MAX_MS*100+'%';body.querySelector('#tmg-load-slot').textContent=r.correct+1;
  const bar=body.querySelector('.tmg-runbar');bar.innerHTML='<span>Выполнено <b>'+r.correct+' / 3</b></span><span>Попытка <b>'+Math.min(session.proof.length+1,session.plan.maxProof)+' / '+session.plan.maxProof+'</b></span><span id="tmg-clock"></span>';const pr=body.querySelector('.tmg-progress');pr.setAttribute('aria-valuenow',r.correct);pr.firstChild.style.width=r.correct/3*100+'%';liveMessage(lastMessage||'Удерживай, отпусти в зелёной зоне.',lastMessage.startsWith('Отлично'));updateClock();}
 function drawCare(r,round){
  const dot=CARE_POINTS[round.zone],dir=round.direction,completed=session.proof.filter((p,i)=>{const a=inspectMiniProof(session.plan,session.proof.slice(0,i)),b=inspectMiniProof(session.plan,session.proof.slice(0,i+1));return b.correct>a.correct;}).map(p=>p[0]);
  body.innerHTML=gameHeader(r)+'<section class="tmg-care-stage"><div class="tmg-cow-art"><img alt="Бурёнка" draggable="false" src="'+esc(cowPassport(0))+'">'+completed.map(z=>'<span class="tmg-brushed" style="--x:'+CARE_POINTS[z].x+'%;--y:'+CARE_POINTS[z].y+'%">✦</span>').join('')+'<button type="button" class="tmg-brush-spot" style="--x:'+dot.x+'%;--y:'+dot.y+'%;--direction:'+dir+'" aria-label="Проведи по шерсти '+(dir>0?'вправо':'влево')+'"><i></i><b>'+(dir>0?'→':'←')+'</b></button></div><div class="tmg-brush-chip"><img src="'+esc(photo('kb-25aab1567f3a'))+'" alt=""><div><small>В УЧЕБНОМ УХОДЕ</small><b>Щётка-чесалка TEXAS</b></div></div></section><p class="tmg-message" role="status">'+esc(lastMessage||'Поставь палец на светящийся круг и проведи по стрелке.')+'</p><p class="tmg-keyboard">Клавиатура: удерживай нужную стрелку на круге.</p>';
  const spot=body.querySelector('.tmg-brush-spot'),arena=body.querySelector('.tmg-cow-art');
  function begin(e){if(gesture)return;const r=arena.getBoundingClientRect(),p=epoint(e,r);gesture={type:'care',pointer:e.pointerId,t0:performance.now(),p,r};spot.setPointerCapture?.(e.pointerId);spot.classList.add('brushing');}
  function move(e){if(!gesture||gesture.pointer!==e.pointerId)return;const p=epoint(e,gesture.r),x=clamp(p.x,3,97),y=clamp(p.y,5,95);spot.style.setProperty('--x',x+'%');spot.style.setProperty('--y',y+'%');}
  function end(e,cancel=false){if(!gesture||gesture.pointer!==e.pointerId)return;const g=gesture,p=epoint(e,g.r);gesture=null;spot.classList.remove('brushing');spot.style.setProperty('--x',dot.x+'%');spot.style.setProperty('--y',dot.y+'%');if(cancel)return;const dx=p.x-g.p.x,dy=p.y-g.p.y;record([round.zone,dx<0?-1:1,quant(performance.now()-g.t0),clamp(Math.round(Math.abs(dx)),0,100),clamp(Math.round(Math.abs(dy)),0,100)]);}
  spot.addEventListener('pointerdown',e=>{e.preventDefault();begin(e)});spot.addEventListener('pointermove',move);spot.addEventListener('pointerup',end);spot.addEventListener('pointercancel',e=>end(e,true));spot.addEventListener('lostpointercapture',e=>end(e,true));
  spot.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();if(!e.repeat&&!gesture){gesture={type:'care-key',pointer:e.key,t0:performance.now()};spot.classList.add('brushing');}});
  spot.addEventListener('keyup',e=>{if(gesture?.type!=='care-key'||gesture.pointer!==e.key)return;e.preventDefault();const ms=quant(performance.now()-gesture.t0);gesture=null;spot.classList.remove('brushing');record([round.zone,e.key==='ArrowRight'?1:-1,ms,24,0]);});
 }
 function drawPack(r,round){
  const target=productById(round.target),done=session.plan.rounds.slice(0,r.correct);
  body.innerHTML=gameHeader(r)+'<div class="tmg-packing-order"><img src="'+esc(photo(round.target))+'" alt="" draggable="false"><div><small>ПОЗИЦИЯ '+(r.correct+1)+' · НАЙДИ НА СКЛАДЕ</small><b>'+esc(target?.name)+'</b><span>'+esc(target?.group)+'</span></div></div><div class="tmg-products">'+round.choices.map(id=>productCard(id)).join('')+'</div><button type="button" class="tmg-dropzone" aria-label="Коробка: положить выбранный товар"><span class="tmg-carton-flap"></span><span class="tmg-carton-content">'+done.map(p=>'<img alt="" src="'+esc(photo(p.target))+'" draggable="false">').join('')+'</span><span class="tmg-box-brand"><img alt="ТИАН" src="./brand/logo-color.svg"><b>Перетащи товар сюда</b></span><span class="tmg-box-tape"></span></button><p class="tmg-message" role="status">'+esc(lastMessage||'Возьми нужную карточку и положи в коробку.')+'</p><p class="tmg-keyboard">Клавиатура: Enter на товаре, затем Enter на коробке.</p>';
  const tray=body.querySelector('.tmg-dropzone');
  let chosen=null,keyAt=0;const clearDrag=()=>{ghost?.remove();ghost=null;tray.classList.remove('over');};
  function begin(e,card){if(gesture)return;e.preventDefault();const id=card.dataset.packId;gesture={type:'pack',pointer:e.pointerId,t0:performance.now(),x:e.clientX,y:e.clientY,id,travel:0};card.setPointerCapture?.(e.pointerId);ghost=document.createElement('div');ghost.className='tmg-drag-ghost';ghost.innerHTML='<img src="'+esc(photo(id))+'" alt="" draggable="false">';dialog.append(ghost);ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}
  function move(e){if(gesture?.type!=='pack'||gesture.pointer!==e.pointerId)return;gesture.travel=Math.max(gesture.travel,Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y));if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}tray.classList.toggle('over',inside(e,tray.getBoundingClientRect()));}
  function end(e,cancel=false){if(gesture?.type!=='pack'||gesture.pointer!==e.pointerId)return;const g=gesture;gesture=null;const hit=inside(e,tray.getBoundingClientRect());clearDrag();if(cancel||!hit){if(!cancel)liveMessage('Положи карточку внутрь коробки.');return;}const distance=clamp(Math.round(Math.max(g.travel,Math.hypot(e.clientX-g.x,e.clientY-g.y))/Math.max(1,body.clientWidth)*100),0,100);record([g.id,quant(performance.now()-g.t0),distance]);}
  for(const card of body.querySelectorAll('[data-pack-id]')){card.addEventListener('pointerdown',e=>begin(e,card));card.addEventListener('pointermove',move);card.addEventListener('pointerup',end);card.addEventListener('pointercancel',e=>end(e,true));card.addEventListener('lostpointercapture',e=>end(e,true));card.addEventListener('keydown',e=>{if(e.code!=='Enter'&&e.code!=='Space')return;e.preventDefault();chosen=card.dataset.packId;keyAt=performance.now();for(const c of body.querySelectorAll('[data-pack-id]'))c.classList.toggle('selected',c===card);tray.focus();});}
  tray.addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='Space')&&chosen){e.preventDefault();const ms=quant(performance.now()-keyAt);record([chosen,ms,24]);chosen=null;}});
 }
 function cancel(){action(()=>cancelMiniGame(getState()),{quiet:true});clearVisual();session=null;drawLobby(true);}
 function claim(){
  if(!session||claimBusy)return;const r=proofResult();if(!r?.complete)return;let reward=0;claimBusy=true;action(()=>{reward=finishMiniGame(getState(),session.id,session.proof);},{quiet:true});claimBusy=false;
  if(reward){pendingClaim={session:{...session,proof:[...session.proof]},reward};onReward(reward);clearVisual();session=null;setTitle('Награда получена');body.innerHTML='<section class="tmg-result"><div class="tmg-medal">✓</div><h3>Молодец!</h3><p>Монеты начислены, а занятие отмечено в твоём профиле.</p><div class="tmg-prize">'+icon('coin')+'<b>+'+fmt(reward)+'</b></div><button type="button" class="tmg-primary" data-mini-back>Следующее занятие</button><button type="button" class="tmg-back" data-mini-close>На ферму</button></section>';}
  else liveMessage('Награда пока проверяется. Подожди немного и попробуй снова.');
 }
 body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.miniStart){start(b.dataset.miniStart);return;}if('miniClaim'in b.dataset){claim();return;}if('miniCancel'in b.dataset){cancel();return;}if('miniBack'in b.dataset){pendingClaim=null;if(session&&!proofResult()?.complete)cancel();else{clearVisual();session=null;drawLobby(true);}return;}if('miniClose'in b.dataset)close();});
 function render(s=getState()){
  if(!dialog.open)return;const status=miniGameStatus(s);if(!status.unlocked){close();return;}
  if(pendingClaim&&!s.miniGames?.won?.includes(pendingClaim.session.id)){const a=s.miniGames?.active;if(a?.id===pendingClaim.session.id&&a.seed===pendingClaim.session.key){session=pendingClaim.session;session.started=a.started;pendingClaim=null;lastMessage='Награда не подтверждена сервером. Попробуй снова.';drawGame();return;}pendingClaim=null;drawLobby(true);return;}
  if(session){const a=s.miniGames?.active;if(a&&a.id===session.id&&a.seed===session.key){session.started=a.started;updateClock();return;}
   if(claimBusy)return;clearVisual();session=null;drawLobby(true);return;
  }
  // Don't replace the reward celebration on routine server/tick renders.
  if(body.querySelector('.tmg-result')&&!body.querySelector('[data-mini-claim]'))return;
  drawLobby(false);
 }
 return{open,render,reset,close,status:()=>miniGameStatus(getState())};
}
