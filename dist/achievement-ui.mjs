import {cityAchievements,claimCityAchievement} from './city-achievements.mjs?v=2421';
import {cityById} from './network.mjs?v=2500';
import {achievements,claimAchievement} from './achievements.mjs?v=241';
const $=id=>document.getElementById(id);
export function initAchievements({getState,action,fmt,icon,onReward}){
 let filter='all',signature='',scope=null,lastActive=null,citySig='';const citySelect=$('achievement-city');const tabs=[...document.querySelectorAll('[data-achievement-filter]')];
 function setFilter(value){filter=value;for(const b of tabs){const active=b.dataset.achievementFilter===value;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));}signature='';render(getState());}
 for(const b of tabs)b.addEventListener('click',()=>setFilter(b.dataset.achievementFilter));
 const entries=s=>scope==='network'?achievements(s):cityAchievements(s,scope).filter(a=>a.unlocked);
 const claim=(s,id)=>id.startsWith('city:')?claimCityAchievement(s,id):claimAchievement(s,id);
 citySelect.addEventListener('change',()=>{scope=citySelect.value;setFilter('all');});
 $('awards-list').addEventListener('click',e=>{const b=e.target.closest('[data-claim-achievement]');if(!b||b.disabled)return;action(()=>{const n=claim(getState(),b.dataset.claimAchievement);if(n)onReward?.(n);});});
 $('claim-all-awards').addEventListener('click',()=>action(()=>{const s=getState();let reward=0;for(const a of entries(s).filter(a=>a.ready))reward+=claim(s,a.id);if(reward)onReward?.(reward);}));
 function render(s){
  const n=s.network,active=n?.active||'kirov',unlocked=n?.unlocked||['kirov'];
  if(active!==lastActive||!scope){scope=active;lastActive=active;signature='';}
  const citiesKey=unlocked.join(':')+':'+active;
  if(citySig!==citiesKey){citySig=citiesKey;citySelect.innerHTML=unlocked.map(id=>`<option value="${id}">${cityById(id).name}${id===active?' · сейчас':''}</option>`).join('')+'<option value="network">Вся сеть · общие</option>';}
  citySelect.value=scope;
  const all=scope==='network'?achievements(s):cityAchievements(s,scope);
  const list=entries(s),ready=list.filter(a=>a.ready),claimed=list.filter(a=>a.claimed);
  const totalReady=achievements(s).filter(a=>a.ready).length+unlocked.reduce((sum,id)=>sum+cityAchievements(s,id).filter(a=>a.ready).length,0);
  $('award-dot').hidden=!totalReady;$('award-dot').textContent=totalReady>9?'9+':totalReady;
  $('achievement-count').textContent=`${claimed.length} / ${all.length}`;$('achievement-total-fill').style.width=(all.length?100*claimed.length/all.length:0)+'%';
  $('achievement-caption').textContent=scope==='network'?'Общие достижения за всю историю сети':cityById(scope).name+' · успехи местной фермы';
  const next=all.filter(a=>a.unlocked===false).reduce((v,a)=>Math.min(v,a.minLevel),Infinity);
  $('achievement-unlocks').textContent=scope==='network'?'Ранее полученные награды и общие цели сохранены':Number.isFinite(next)?`Открыто ${list.length} из ${all.length} · новые с ур. ${next}`:`Открыты все ${all.length} достижения города`;
  $('claim-all-awards').disabled=!ready.length;$('claim-all-awards').textContent=ready.length?'Забрать всё · '+fmt(ready.reduce((a,b)=>a+b.reward,0)):'Забрать всё';if($('panel-awards').hidden)return;
 const visible=filter==='claimed'?claimed:[...ready,...list.filter(a=>!a.ready&&!a.claimed),...claimed],key=JSON.stringify([scope,filter,visible.map(a=>[a.id,Math.min(a.n,a.goal),a.ready,a.claimed])]);if(signature===key)return;signature=key;
 const groups=new Map();for(const a of visible){const group=a.ready&&filter==='all'?'Можно забрать':a.claimed&&filter==='all'?'Полученные награды':a.group;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(a);}
 $('awards-list').innerHTML=groups.size?Array.from(groups.entries()).map(([group,items])=>`<h2 class="achievement-group-title">${group}</h2><div class="achievement-list">${items.map(a=>`<article class="achievement-card ${a.ready?'reward-ready':''} ${a.claimed?'reward-claimed':''}"><span class="achievement-icon">${icon(a.claimed?'check':a.icon)}</span><div class="achievement-copy"><h3>${a.name}</h3><p>${a.desc}</p><div class="achievement-progress"><span>${fmt(Math.min(a.n,a.goal))} / ${fmt(a.goal)}</span><div class="small-track" role="progressbar" aria-label="Прогресс: ${a.name}" aria-valuemin="0" aria-valuemax="${a.goal}" aria-valuenow="${Math.min(a.n,a.goal)}"><i style="width:${100*Math.min(a.n,a.goal)/a.goal}%"></i></div></div></div><button class="achievement-claim" data-claim-achievement="${a.id}" ${a.ready?'':'disabled'} aria-label="${a.claimed?'Получено':`Забрать ${fmt(a.reward)} монет: ${a.name}`}">${a.claimed?'✓':`${icon('coin')}<b>${fmt(a.reward)}</b>`}</button></article>`).join('')}</div>`).join(''):'<div class="achievement-empty">'+'Здесь появятся твои полученные награды.'+'</div>';
 }
 return{render,reset(){filter='all';signature='';scope=null;lastActive=null;citySig='';setFilter('all');}};
}
