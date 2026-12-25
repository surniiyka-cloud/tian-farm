import {visualStage,cowAppearance,barnAppearance,cityIndex,objectStage,objectNext} from './farm-rules.mjs?v=2421';
import {upgradeRequirement} from './economy.mjs?v=2421';
import {tracks,stageFor,nextStage,evolution} from './evolution.mjs?v=241';
import {passportStage,passportNext,passportImage,cowNames,barnNames,interiorNames,passportRanges,cowPassport,cowCard,barnPassport,barnCard,insidePassport} from './passports.mjs?v=241';
import {mapViewBox,mapGround,mapAnimals,frontFence} from './isometric.mjs?v=241';
const barnTrack={label:'Коровник',name:'Коровник',icon:'store'};
const worldTracks={...tracks,barn:barnTrack};
const $=id=>document.getElementById(id);
const svg=`
<svg viewBox="${mapViewBox}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Изометрическая карта фермы" class="world-art" preserveAspectRatio="xMidYMid meet">
 <defs>
  <linearGradient id="barnwall" x2="0" y2="1"><stop stop-color="#fff5d5"/><stop offset="1" stop-color="#d5aa73"/></linearGradient>
  <linearGradient id="barnroof" x2="0" y2="1"><stop stop-color="#F38B4A"/><stop offset="1" stop-color="#E85222"/></linearGradient>
  <linearGradient id="metal" x2="1" y2="0"><stop stop-color="#8caeac"/><stop offset=".38" stop-color="#f8fff5"/><stop offset=".63" stop-color="#c5dbd1"/><stop offset="1" stop-color="#7eaaa1"/></linearGradient>
  <linearGradient id="labwall" x2="0" y2="1"><stop stop-color="#fff9dc"/><stop offset="1" stop-color="#cee3c7"/></linearGradient>
  <linearGradient id="greenroof" x2="0" y2="1"><stop stop-color="#65bd70"/><stop offset="1" stop-color="#269044"/></linearGradient>
  <g id="treeSmall"><ellipse cy="28" rx="14" ry="5" fill="#5b7f4e" opacity=".25"/><path d="M0 7v24" stroke="#8c704a" stroke-width="5"/><circle cy="0" r="15" fill="#68a66b"/><circle cx="-5" cy="-6" r="10" fill="#89c478"/></g>
  <g id="unitWindow"><rect width="15" height="19" rx="1.5" fill="#7cacb3" stroke="#fff1ce" stroke-width="2"/><path d="M7.5 0v19M0 10h15" stroke="#e3e7d0" stroke-width="1.5"/><path d="M3 4l7 10" stroke="#b9dce1" stroke-width="2" opacity=".8"/></g>
  <g id="solar"><path d="M0 0h25l5 8H5Z" fill="#416b88" stroke="#d3edf0" stroke-width=".8"/><path d="m8 0 5 8m5-8 5 8M2.5 4h25" stroke="#8ecade" stroke-width=".5"/></g>
  <g id="flag"><path d="M0 0v31" stroke="#826f4c" stroke-width="2.4"/><path d="M1 1h22l-5 7 5 7H1Z" fill="#E85222" stroke="#c76535" stroke-width=".6"/><path d="m4 8 3 2 5-6" fill="none" stroke="#fff3cd" stroke-width="1.7" stroke-linecap="round"/></g>
  <g id="coolTank"><ellipse cx="0" cy="27" rx="20" ry="5" fill="#4a784b" opacity=".19"/><path d="M-9 22v7m18-7v7" stroke="#687d74" stroke-width="4"/><rect x="-18" y="-2" width="36" height="26" fill="url(#metal)" rx="12" stroke="#7ea69f" stroke-width="1.2"/><ellipse cx="-18" cy="11" rx="6" ry="11" fill="#b0ccc4" stroke="#809c9a"/><path d="M-3-3v-4h10v4" stroke="#749b94" stroke-width="2" fill="none"/><rect x="4" y="6" width="10" height="7" rx="2" fill="#5b8583"/><path d="M6 9h6" stroke="#9cdedd" stroke-width="1.5"/><path d="M0 5v15" stroke="#fff" opacity=".45"/></g>
  <g id="barnWing"><path d="M0 18 42 21v36L0 51Z" fill="#d2a370"/><path d="m0 18 23-22 26 25-7 5Z" fill="url(#barnroof)" stroke="#ffce91" stroke-width="2"/><path d="M7 25h10v15H7Z" fill="#95c4bb" stroke="#fff1ce" stroke-width="2"/><path d="M25 29h10v15H25Z" fill="#95c4bb" stroke="#fff1ce" stroke-width="2"/></g>
  <g id="labWindow"><rect width="20" height="16" rx="2" fill="#7fbbc4" stroke="#eff9ea" stroke-width="2"/><path d="M2 14 12 2m4 12 4-6" stroke="#d6f5f3" stroke-width="2"/></g>
 </defs>
 ${mapGround}
 <!-- barn: visible permanent construction additions -->
 <g id="obj-cow" class="world-object map-barn" transform="translate(36 17)" role="button" tabindex="0" aria-label="Войти в коровник">
  <image id="barn-passport" href="./assets/passports/barn-1.webp" x="0" y="0" width="150" height="150" preserveAspectRatio="xMidYMax meet"/>
 </g>
 <!-- milking station -->
 <g id="obj-milker" class="world-object map-facility" role="button" tabindex="0" aria-label="Открыть управление" transform="translate(184 46) scale(.83)">
   <ellipse cx="35" cy="77" rx="51" ry="9" fill="#4a754c" opacity=".2"/>
   <g data-track="milker" data-max="0"><path d="M0 64h63" stroke="#fbe8b6" stroke-width="5" stroke-linecap="round"/><path d="M9 35v29m44-29v29" stroke="#efdfae" stroke-width="5"/><path d="M20 53h21l-3 15H23Z" fill="#bad9d4" stroke="#7fa7a1"/><path d="M25 52q6-13 12 0" fill="none" stroke="#7fa7a1" stroke-width="2"/></g>
   <g data-track="milker" data-min="1">
    <path d="m0 31 30-17 58 16-28 18Z" fill="url(#greenroof)" stroke="#d0e7bb" stroke-width="2"/>
    <path d="M5 35v40m73-42v38m-19-24v34" stroke="#a6bda8" stroke-width="5"/>
    <path d="m1 74 53 10 34-15" fill="none" stroke="#e5d6a5" stroke-width="4" stroke-linecap="round"/>
    <rect x="20" y="43" width="37" height="8" rx="3" fill="#ecf1d7"/><text x="38.5" y="49" font-size="5.6" font-weight="800" text-anchor="middle" fill="#38804e">ДОЕНИЕ</text>
    <g transform="translate(25 61)"><use href="#coolTank" transform="scale(.55)"/></g>
   </g>
   <g data-track="milker" data-min="2"><path d="m5 35 26 5v34L5 69Z" fill="#d9e8d2" stroke="#b5c8ae"/><use href="#unitWindow" transform="translate(10 46) scale(.8)"/><rect x="32" y="48" width="14" height="24" rx="2" fill="#98b9ad" stroke="#e7f2db"/><rect x="35" y="52" width="8" height="5" rx="1" fill="#4b9d8b"/><path d="M43 69q11-13 16 0" fill="none" stroke="#688f87" stroke-width="2"/></g>
   <g data-track="milker" data-min="3"><use href="#barnWing" transform="translate(63 25) scale(.62)"/><path d="M62 62h21v-9h12" stroke="#8aa7a0" fill="none" stroke-width="4" stroke-linejoin="round"/></g>
   <g data-track="milker" data-min="4"><use href="#solar" transform="translate(37 24) skewY(10) scale(.8)"/><rect x="50" y="52" width="12" height="15" rx="3" fill="#d9f3ea" stroke="#6ea6a2"/><circle cx="56" cy="56" r="2" fill="#28A83E" class="world-light"/></g>
   <g data-track="milker" data-min="5"><path d="M61 41h33v9H61Z" fill="#f7fcdd" stroke="#91be83"/><text x="77" y="47" text-anchor="middle" font-size="5" font-weight="800" fill="#459458">AUTO PRO</text></g>
   <g data-track="milker" data-min="6"><path d="M12 72h34" stroke="#3cab50" stroke-width="3"/><circle cx="15" cy="39" r="3" fill="#ffeb83" class="world-light"/></g>
   <g data-track="milker" data-min="7"><use href="#coolTank" transform="translate(79 75) scale(.59)"/><use href="#solar" transform="translate(6 28) skewY(10) scale(.65)"/></g>
   <g data-track="milker" data-min="8"><use href="#flag" transform="translate(89 7) scale(.8)"/></g>
 </g>
 <!-- small cooling plot -->
 <g id="obj-cooler" class="world-object map-facility" role="button" tabindex="0" aria-label="Открыть управление" transform="translate(267 85) scale(.77)">
   <ellipse cx="25" cy="57" rx="43" ry="8" fill="#4f764b" opacity=".22"/>
   <g data-track="cooler" data-max="0"><g transform="translate(22 29)"><path d="m-8 3 16 0 4 24h-24Z" fill="url(#metal)" stroke="#9baea0"/><ellipse cy="3" rx="8" ry="3" fill="#dce8d7"/><path d="M-4 0v-4h8v4" stroke="#689d9b" fill="none" stroke-width="2"/></g></g>
   <g data-track="cooler" data-min="1"><use href="#coolTank" transform="translate(22 24) scale(1.05)"/></g>
   <g data-track="cooler" data-min="2"><path d="M4 23v-13h12v-8h8" stroke="#8da9a0" stroke-width="3" fill="none"/><rect x="1" y="0" width="15" height="12" rx="2" fill="#e1ece0" stroke="#a1bba7"/><path d="M5 5h7" stroke="#6f9c99" stroke-width="2"/></g>
   <g data-track="cooler" data-min="3"><use href="#coolTank" transform="translate(52 7) scale(.82)"/></g>
   <g data-track="cooler" data-min="4"><path d="m-4 5 29-19 52 13-27 21Z" fill="#82bccc" fill-opacity=".85" stroke="#d9f1e7" stroke-width="2"/><path d="M-1 9v43m76-52v39m-25-20v40" stroke="#9caea8" stroke-width="3.5"/></g>
   <g data-track="cooler" data-min="5"><use href="#coolTank" transform="translate(63 36) scale(.6)"/><circle class="world-light" cx="12" cy="4" r="3" fill="#28A83E"/></g>
   <g data-track="cooler" data-min="6"><use href="#coolTank" transform="translate(3 55) scale(.55)"/><path d="M32 44h29v-7" stroke="#6b9993" stroke-width="3" fill="none"/></g>
   <g data-track="cooler" data-min="7"><use href="#solar" transform="translate(29 -7) skewY(8) scale(.8)"/><circle cx="59" cy="15" r="3" fill="#28A83E" class="world-light"/></g>
   <g data-track="cooler" data-min="8"><use href="#flag" transform="translate(-1 8) scale(.65)"/></g>
 </g>
 <!-- lab quality centre -->
 <g id="obj-lab" class="world-object map-facility" role="button" tabindex="0" aria-label="Открыть управление" transform="translate(329 85) scale(.8)">
   <ellipse cx="36" cy="95" rx="43" ry="12" fill="#4b744b" opacity=".23"/>
   <g data-track="lab" data-max="0"><path d="M7 52v31m49-31v36" stroke="#c6a26b" stroke-width="4"/><path d="M2 53h59v23L2 70Z" fill="#fff1ce" stroke="#bea774" stroke-width="2"/><text x="30" y="64" font-size="7" font-weight="800" fill="#a16f41" text-anchor="middle">УЧАСТОК</text><text x="30" y="70" font-size="4.4" fill="#a16f41" text-anchor="middle">БУДУЩЕЙ ЛАБОРАТОРИИ</text></g>
   <g data-track="lab" data-min="1">
    <path d="m4 36 46 7v49L4 84Z" fill="url(#labwall)" stroke="#b3c9ae"/><path d="m50 43 23-15v47L50 92Z" fill="#adc4ae" stroke="#9bb19c"/><path d="m-1 33 23-23 53 17-25 16Z" fill="url(#greenroof)" stroke="#c4e3b2" stroke-width="3"/>
    <rect x="10" y="45" width="34" height="11" rx="2" fill="#f4fff0" stroke="#b3d2b2"/><text x="27" y="52.5" font-size="5.6" text-anchor="middle" font-weight="800" fill="#3c7d52">ЛАБОРАТОРИЯ</text>
    <use href="#labWindow" transform="translate(9 59) scale(.7)"/><path d="M27 60h14v27H27Z" fill="#729e9b" stroke="#e7f4d7" stroke-width="2"/>
   </g>
   <g data-track="lab" data-min="2"><path d="m50 53 22-12v30L50 85Z" fill="#8cafaa" stroke="#d6ede0" stroke-width="2"/><path d="m61 48v30m-10-12 20-12" stroke="#d6ede0" stroke-width="1.2"/></g>
   <g data-track="lab" data-min="3"><path d="M9 14h23V5H9Z" fill="#eff4d8" stroke="#c0d0a8"/><path d="m8 5 12-10 15 10" fill="#72b977"/><path d="M16 9h10v6H16Z" fill="#79bdc1" stroke="#ecf6dd"/></g>
   <g data-track="lab" data-min="4"><use href="#solar" transform="translate(32 18) skewY(13) scale(.75)"/><rect x="13" y="48" width="5" height="5" rx="1" fill="#28A83E" class="world-light"/></g>
   <g data-track="lab" data-min="5"><rect x="1" y="32" width="69" height="12" rx="2" fill="#fff" stroke="#b7e0b0"/><text x="36" y="40" font-weight="800" font-size="6.5" text-anchor="middle" fill="#28A83E">ЦЕНТР КАЧЕСТВА</text></g>
   <g data-track="lab" data-min="6"><path d="M12 24h18v6H12Z" fill="#b9e8d2" stroke="#f4fff0"/><circle cx="36" cy="26" r="3" fill="#28A83E" class="world-light"/></g>
   <g data-track="lab" data-min="7"><use href="#labWindow" transform="translate(51 46) scale(.62)"/><use href="#solar" transform="translate(5 26) scale(.6)"/></g>
   <g data-track="lab" data-min="8"><use href="#flag" transform="translate(57 7) scale(.8)"/></g>
 </g>
 <g data-grade="4"><g transform="translate(268 101)"><ellipse cx="0" cy="10" rx="23" ry="4" fill="#64845077"/><rect x="-22" y="-13" width="28" height="17" rx="3" fill="#fff5d8" stroke="#bfac83"/><path d="M6-9h12l8 9v5H6Z" fill="#E85222"/><path d="M9-7h7l5 6H9Z" fill="#afdfe0"/><circle cx="-14" cy="6" r="5" fill="#4a615b"/><circle cx="18" cy="6" r="5" fill="#4a615b"/><text x="-8" y="-3" fill="#28A83E" font-size="6" font-weight="bold" text-anchor="middle">ТИАН</text></g></g>
 ${mapAnimals}
 ${frontFence}
</svg>`;
export function makeWorld({getState,icon,onCollect,onFacility,onMode}){
 const plot=$('world-plot');plot.innerHTML=svg;
 const groups=Array.from(plot.querySelectorAll('[data-track],[data-grade]'));
 const herdCows=Array.from(plot.querySelectorAll('.map-animal'));
 const strip=$('world-levels');strip.innerHTML=Object.entries(worldTracks).map(([id,t])=>`<button class="facility-chip" data-facility="${id}" aria-label="${t.label}"><span>${icon(t.icon)}</span><b id="world-level-${id}">0</b><small>${id==='lab'?'Лаб.':t.label}</small></button>`).join('');
 let previous='',pending=new Set(),mode='map';const hints=$('evolution-message');
 function render(s){
   const v=evolution(s.levels),sig=[cityIndex(s),...Object.values(s.levels)].join(':');
   if(sig!==previous){
     previous=sig;
     $('farm-grade-name').textContent=v.name;
     $('farm-scene').dataset.grade=v.grade;
     for(const g of groups){
       const id=g.dataset.track,show=id?(g.dataset.min===undefined||v.stage[id]>=Number(g.dataset.min))&&(g.dataset.max===undefined||v.stage[id]<=Number(g.dataset.max)):v.grade>=Number(g.dataset.grade);
       g.style.display=show?'':'none';
     }
     const cowLevel=s.levels.cow||0,barnLevel=s.levels.barn??cowLevel,stage=s.rulesRevision===3?cowAppearance(cowLevel,cityIndex(s)):passportStage(cowLevel),barnStage=s.rulesRevision===3?visualStage(barnLevel,cityIndex(s)):passportStage(barnLevel),barnCity=s.rulesRevision===3?barnAppearance(barnLevel,cityIndex(s)):passportStage(barnLevel),visualLevels=[0,10,25,50,75];
     const cowArt=cowPassport(stage);
     const mainCow=$('cow-art');
     mainCow.src=cowArt;mainCow.alt=cowNames[stage];
     $('cow-title').textContent=cowNames[stage];
     $('cow-stage-label').textContent=(cowLevel?'Ур. '+cowLevel:'Старт')+' · '+String(stage+1).padStart(2,'0');
     $('barn-passport').setAttribute('href',barnPassport(barnCity));$('obj-cow').style.display=s.economy===2&&barnLevel===0?'none':'';
     $('inside-art').src=insidePassport(barnCity);
     $('inside-art').alt=interiorNames[barnCity];
     $('inside-title').textContent=barnNames[barnCity];
     $('inside-detail').textContent=interiorNames[barnCity];
     const upgradeCow=$('upgrade-cow')?.querySelector('.upgrade-art img');if(upgradeCow)upgradeCow.src=cowCard(stage);const upgradeBarn=$('upgrade-barn')?.querySelector('.upgrade-art img');if(upgradeBarn)upgradeBarn.src=barnCard(barnCity);
     herdCows.forEach(c=>{const i=Number(c.dataset.cow);c.querySelector('image').setAttribute('href',cowArt);const hide=s.economy===2?i>=cowLevel:i>v.herd;c.style.display=hide?'none':'';c.setAttribute('aria-hidden',String(hide));c.setAttribute('tabindex',hide?'-1':'0');});
     const count=s.economy===2?cowLevel:cowLevel+1,last=count%10,teens=count%100>=11&&count%100<=14;
     $('map-herd-count').textContent=count+' '+(!teens&&last===1?'корова':!teens&&last>=2&&last<=4?'коровы':'коров');
     if(s.economy===2&&cowLevel===0){$('back-paddock-fence').style.display='none';$('front-paddock-fence').style.display='none';}else{$('back-paddock-fence').style.display='';$('front-paddock-fence').style.display='';}
     for(const id of ['milker','cooler','lab']) $('obj-'+id).style.display=s.levels[id]>0?'':'none';
     for(const [id,t] of Object.entries(worldTracks)){
       const n=s.levels[id]||0;
       const artStage=s.rulesRevision===3?(id==='cow'?cowAppearance(n,cityIndex(s)):id==='barn'?barnAppearance(n,cityIndex(s)):visualStage(n,cityIndex(s))):passportStage(n),name=id==='barn'?barnNames[artStage]:id==='cow'?cowNames[artStage]:t.tiers[stageFor(n)],next=s.rulesRevision===3?objectNext(id,n,cityIndex(s)):['cow','barn'].includes(id)?passportNext(n):nextStage(n);
       $('world-level-'+id).textContent=n;const btn=strip.querySelector('[data-facility="'+id+'"]');
       btn.setAttribute('aria-label',`${t.label}: уровень ${n}. ${name}. ${next?'Следующий визуальный этап: '+next:'Максимальный внешний вид'}`);
       btn.classList.toggle('built',n>0);
       const label=$('visual-'+id);if(label){label.textContent=(s.economy===2&&upgradeRequirement(s,id))||`${name}${s.rulesRevision===3&&['cow','barn'].includes(id)?' · развивается с городами':next?' · след. этап: ур. '+next:' · флагманский вид'}`;}
     }

   }
   $('farm-view').classList.toggle('improved',pending.size>0);
 }
 function upgrade(id,oldLevel,newLevel,state){
   pending.add(id);const t=worldTracks[id],c=state?cityIndex(state):0,q=state?(id==='cow'?cowAppearance(newLevel,c):id==='barn'?barnAppearance(newLevel,c):objectStage(id,newLevel,c)):stageFor(newLevel),old=state?(id==='cow'?cowAppearance(oldLevel,c):id==='barn'?barnAppearance(oldLevel,c):objectStage(id,oldLevel,c)):stageFor(oldLevel),name=id==='barn'?barnNames[q]:id==='cow'?cowNames[q]:t.tiers[q];
   $('evolution-preview').hidden=false;
   $('evolution-text').textContent=q>old?`Построено: ${name}!`:`${id==='cow'?'Стадо':t.name} · уровень ${newLevel}`;
   $('farm-view').classList.add('improved');
 }
 function showFarm(){
   document.querySelector('[data-tab="farm"]').click();
 }
 function onFarm(){
   if(!pending.size)return;
   setMode('map');
   for(const id of pending){const el=$('obj-'+id)||$('obj-cow');if(!el)continue;el.classList.remove('upgrade-flash');void el.getBoundingClientRect();el.classList.add('upgrade-flash');setTimeout(()=>el.classList.remove('upgrade-flash'),1900);}
   hints.classList.add('show');hints.textContent='Ферма выросла! '+[...pending].map(id=>id==='cow'?'Новая бурёнка':worldTracks[id].name).join(' · ');
   setTimeout(()=>hints.classList.remove('show'),2300);
   pending.clear();$('evolution-preview').hidden=true;$('farm-view').classList.remove('improved');
 }
 strip.addEventListener('click',e=>{const b=e.target.closest('[data-facility]');if(b)onFacility(b.dataset.facility);});
 $('view-farm-changes').addEventListener('click',showFarm);
 function setMode(value){
   mode=value;if(onMode)onMode(value);
   const scene=$('farm-scene');
   scene.dataset.mode=mode;
   scene.classList.toggle('inside-mode',mode==='inside');
   scene.classList.toggle('overview',mode==='map');
   $('inside-scene').hidden=mode!=='inside';
   $('map-actions').hidden=mode!=='map';
   $('inside-toggle').setAttribute('aria-pressed',String(mode==='inside'));
   $('inside-toggle').textContent=mode==='inside'?'На ферму':'В коровник';$('inside-toggle').setAttribute('aria-label',mode==='inside'?'На ферму':'В коровник');
   $('overview-toggle').setAttribute('aria-pressed',String(mode==='map'));
   $('overview-toggle').textContent=mode==='map'?'К бурёнке':'Карта фермы';$('overview-toggle').setAttribute('aria-label',mode==='map'?'Приблизить стадо':'Общий вид фермы');
 }
 $('inside-toggle').addEventListener('click',()=>{if(getState().economy===2&&getState().levels.barn===0){onFacility('barn');return;}setMode(mode==='inside'?'map':'inside');});
 $('overview-toggle').addEventListener('click',()=>setMode(mode==='map'?'close':'map'));
 $('map-collect').addEventListener('click',onCollect);
 const interact=e=>{
   const cow=e.target.closest('[data-cow]');
   if(cow){onCollect(e);return;}
   if(e.target.closest('#obj-cow')){if(getState().levels.barn>0)setMode('inside');return;}
   const facility=e.target.closest('#obj-milker,#obj-cooler,#obj-lab');if(facility)onFacility(facility.id.slice(4));
 };
 plot.addEventListener('click',interact);
 plot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();interact(e);}});
 setMode('map');
 return{render,upgrade,onFarm,showMap(){setMode('map');},reset(){setMode('map');previous='';pending.clear();$('evolution-preview').hidden=true;$('farm-view').classList.remove('improved');}};
}
