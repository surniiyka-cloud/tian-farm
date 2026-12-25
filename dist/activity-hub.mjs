// A single guide to the workday. All rewards are still earned in their own
// server-validated game systems; this module only chooses the next action.
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art={care:'./assets/upgrade-cards/care-1.webp',orders:'./assets/upgrade-cards/cooler-2.webp',workshop:'./assets/upgrade-cards/cooler-4.webp',strategy:'./assets/upgrade-cards/territory-3.webp',events:'./assets/staff-city/card-08.webp',auction:'./assets/upgrade-cards/cooler-5.webp',games:'./assets/upgrade-cards/cow-2.webp',life:'./assets/upgrade-cards/barn-3.webp',daily:'./assets/upgrade-cards/territory-1.webp'};
export function initActivityHub({getState,learning,describe,open}){
 const button=document.getElementById('expert-jump');
 const dialog=document.createElement('dialog');dialog.id='activity-hub';dialog.className='activity-hub life-dialog';dialog.setAttribute('aria-label','Дела фермы');dialog.innerHTML=`<header class="activity-hub-head"><div><small>ДОБРО ПОЖАЛОВАТЬ В ХОЗЯЙСТВО</small><h2>Дела фермы</h2><p id="activity-city"></p></div><button id="activity-close" aria-label="Закрыть">×</button></header><div class="activity-hub-body" id="activity-hub-body"></div>`;document.body.append(dialog);
 const body=dialog.querySelector('#activity-hub-body'),city=dialog.querySelector('#activity-city');let last='';
 const tile=(row,featured=false)=>`<article class="activity-tile ${featured?'activity-featured':''}" data-activity-state="${row.ready?'ready':'available'}"><img src="${art[row.id]||art.life}" alt="" loading="lazy"><div class="activity-copy"><small>${escape(featured?'РЕКОМЕНДУЕМ СЕЙЧАС':row.kicker||'')}</small><h3>${escape(row.title)}</h3><p>${escape(row.detail)}</p>${row.badge?`<span class="activity-badge">${escape(row.badge)}</span>`:''}</div><button type="button" data-activity-open="${escape(row.id)}">${escape(row.cta||'Открыть')}<span aria-hidden="true">›</span></button></article>`;
 function paint(s,force=false){
  const hidden=learning()||!s.levels.cow;button.hidden=hidden;if(hidden){if(dialog.open)dialog.close();return;}
  const view=describe(s),available=view.rows.filter(r=>r.unlocked!==false),featured=available.find(r=>r.id===view.recommend)||available.find(r=>r.ready)||available[0];
  button.querySelector('.expert-jump-copy b').textContent='Дела фермы';button.setAttribute('aria-label','Дела фермы и подсказка следующего действия');const caption=button.querySelector('#expert-farm-count');caption.textContent=featured?.short||'Выбери занятие';document.getElementById('expert-ready').hidden=!available.some(r=>r.ready);
  if(!dialog.open)return;
  const next=JSON.stringify([view.city,available,view.recommend,view.next]);if(!force&&last===next)return;last=next;city.textContent=view.city+' · выбери, чем заняться';
  const groups=[['Работа на сегодня',['orders','workshop','care','events','auction']],['Развлечения и развитие',['games','strategy','life','daily']]];
  body.innerHTML=`<div class="activity-welcome"><span>Обычная смена</span><strong>Собирай молоко, выбирай выгодные поставки и развивай хозяйство.</strong><p>Пока техника работает, выбирай короткие задания. Выполненные действия не нужно повторять вручную.</p></div>${featured?tile(featured,true):''}${groups.map(([title,ids])=>{const rows=available.filter(r=>ids.includes(r.id)&&r!==featured);return rows.length?`<section class="activity-group"><h3>${title}</h3><div class="activity-grid">${rows.map(r=>tile(r)).join('')}</div></section>`:'';}).join('')}${view.next?`<div class="activity-next"><b>Дальше откроется</b><span>${escape(view.next)}</span></div>`:''}`;
 }
 function show(){if(learning()||!getState().levels.cow)return;if(!dialog.open)dialog.showModal();last='';paint(getState(),true);body.scrollTop=0;}
 button.addEventListener('click',show);dialog.querySelector('#activity-close').onclick=()=>dialog.close();body.addEventListener('click',e=>{const b=e.target.closest('[data-activity-open]');if(!b)return;const id=b.dataset.activityOpen;dialog.close();open(id);});
 return {open:show,render(s){paint(s);},reset(){if(dialog.open)dialog.close();last='';}};
}
