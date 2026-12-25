import {regionalPerk} from './regional-perks.mjs?v=2421';
import {cities,cityById,activeCity,cityStatus,cityProgress,ensureNetwork,travel,passiveRate,claimNetworkIncome,finishNetwork} from './network.mjs?v=2500';
import {mapPoint,russiaPath,russiaMini} from './map-geometry.mjs?v=241';
const $=id=>document.getElementById(id);
const themeEmoji={forest:'🌲',volga:'🌊',ural:'⛰',siberia:'🌲',field:'🌾',south:'🌻',north:'❄',capital:'🏢'};
const themeColor={forest:'#84a55c',volga:'#6ba3a0',ural:'#8c9283',siberia:'#678b8d',field:'#c1a55b',south:'#d7ad60',north:'#719fb1',capital:'#e85222'};
export function initNetworkUI({getState,action,notify,fmt,onTravel,onFinish}){
 const dialog=$('network-dialog'),svg=$('network-map-svg'),list=$('city-route-list');
 $('map-mini').innerHTML='<path d="'+russiaMini+'" fill="#86a66c" stroke="#688b5c" stroke-width=".8"/>';
 const points=cities.map(c=>mapPoint(c.lat,c.lon));
 const line=(n)=>points.slice(0,n).map((p,i)=>(i?'L':'M')+p.join(',')).join(' ');
 // The map and its route are geographically positioned; route order is a game design.
 svg.innerHTML=`
 <defs><linearGradient id="country-land" x2="1" y2="1"><stop stop-color="#dbe8bb"/><stop offset="1" stop-color="#9ebc83"/></linearGradient><radialGradient id="map-glow"><stop stop-color="#fff3cd"/><stop offset="1" stop-color="#eef3d8"/></radialGradient><pattern id="topo" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M-5 18Q8 5 25 20T43 20" fill="none" stroke="#709667" stroke-width="1" opacity=".14"/></pattern><filter id="pin-glow"><feGaussianBlur stdDeviation="3"/></filter></defs>
 <rect x="-500" y="-400" width="2300" height="1500" fill="#d9e8dd"/>
 <path d="${russiaPath}" fill="url(#country-land)" stroke="#80a26f" stroke-width="2.1" fill-rule="evenodd"/>
 <path d="${russiaPath}" fill="url(#topo)" fill-rule="evenodd" opacity=".95"/>
 <path d="${line(cities.length)}" fill="none" stroke="#f8f6df" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
 <path id="route-locked" d="${line(cities.length)}" fill="none" stroke="#879b83" stroke-width="2.5" stroke-dasharray="6 7" stroke-linejoin="round" opacity=".85"/>
 <path id="route-unlocked" d="" fill="none" stroke="#e85222" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path id="route-next" d="" fill="none" stroke="#e9a23c" stroke-width="4" stroke-dasharray="5 6" stroke-linecap="round"/>
 <g id="city-pins">${cities.map((city,i)=>{const [x,y]=points[i];return `<g class="city-pin ${city.isFinal?'capital-pin':''}" data-city="${city.id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${city.name}"><circle r="13" class="pin-hit" fill="transparent"/><circle r="9" class="pin-ring"/><circle r="6" class="pin-core"/><text class="pin-number" y="2.5" text-anchor="middle">${city.isFinal?'★':i+1}</text><title>${city.name}</title></g>`;}).join('')}</g>
 <g id="map-selection" pointer-events="none"><circle id="map-select-ring" r="16" fill="none" stroke="#e85222" stroke-width="2" stroke-dasharray="3 3"/></g>`;
 list.innerHTML=cities.map(c=>`<button class="city-route-card" data-select-city="${c.id}"><span class="route-number">${c.isFinal?'★':String(c.index+1).padStart(2,'0')}</span><span>${c.name}</span><small></small></button>`).join('');
 let selected='kirov',zoom=1,center=[450,220],drag=null,previous='';
 const labels=$('map-labels');
 labels.innerHTML=cities.map(c=>`<button class="map-city-label" data-label-city="${c.id}">${c.isFinal?'★ ':''}${c.name}</button>`).join('');
 labels.addEventListener('click',e=>{const b=e.target.closest('[data-label-city]');if(b)select(b.dataset.labelCity);});
 function renderLabels(){
   if(!dialog.open)return;
   const s=getState(),n=ensureNetwork(s),w=900/zoom,h=440/zoom,r=svg.getBoundingClientRect();
   const scale=Math.min(r.width/w,r.height/h),offsetX=(r.width-w*scale)/2,offsetY=(r.height-h*scale)/2;
   const origin=[center[0]-w/2,center[1]-h/2],next=cities[n.unlocked.length]?.id;
   const ordered=[selected,n.active,next,'moscow',...cities.filter(c=>zoom>=1.55||['spb','ekb','krasnoyarsk','krasnodar','novosibirsk'].includes(c.id)).map(c=>c.id)].filter(Boolean);
   const seen=new Set(),occupied=[{x:0,y:0,w:95,h:73},{x:r.width-45,y:0,w:45,h:118},{x:0,y:r.height-24,w:r.width,h:24}];
   for(const c of cities){const b=labels.querySelector('[data-label-city="'+c.id+'"]');b.hidden=true;}
   for(const id of ordered){
     if(seen.has(id))continue;seen.add(id);const c=cityById(id),[px,py]=mapPoint(c.lat,c.lon),x=(px-origin[0])*scale+offsetX,y=(py-origin[1])*scale+offsetY;
     if(x<8||x>r.width-8||y<8||y>r.height-20)continue;
     const b=labels.querySelector('[data-label-city="'+id+'"]'),size=Math.min(178,Math.max(64,c.name.length*8.2+22+(c.isFinal?15:0))),important=id===selected||id===n.active||id===next||id==='moscow';b.classList.toggle('important',important);b.classList.toggle('selected',id===selected);b.dataset.status=cityStatus(s,id);
     const positions=[[x-size/2,y-31],[x-size/2,y+12],[x+12,y-11],[x-size-12,y-11]];
     let best=null;for(const [left,top] of positions){const rect={x:Math.max(3,Math.min(r.width-size-3,left)),y:Math.max(4,Math.min(r.height-24,top)),w:size,h:23};if(!occupied.some(a=>rect.x<a.x+a.w&&rect.x+rect.w>a.x&&rect.y<a.y+a.h&&rect.y+rect.h>a.y)){best=rect;break;}}
     if(!best&&id===selected)best={x:Math.max(5,Math.min(r.width-size-5,x-size/2)),y:Math.max(8,y-32),w:size,h:23};
     if(best){b.hidden=false;b.style.left=best.x+'px';b.style.top=best.y+'px';b.style.width=best.w+'px';occupied.push(best);}
   }
 }

 function view(){const w=900/zoom,h=440/zoom;center[0]=Math.max(w/2-70,Math.min(900-w/2+70,center[0]));center[1]=Math.max(h/2-25,Math.min(440-h/2+25,center[1]));svg.setAttribute('viewBox',`${center[0]-w/2} ${center[1]-h/2} ${w} ${h}`);renderLabels();}
 function select(id,focus=true){selected=id;const city=cityById(id);if(focus){zoom=2.15;center=mapPoint(city.lat,city.lon);view();}
  const b=list.querySelector('[data-select-city="'+id+'"]');b?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});render(getState());
 }
 function open(){const s=getState();const n=ensureNetwork(s),next=cities[n.unlocked.length];selected=next&&cityStatus(s,next.id)==='available'?next.id:activeCity(s).id;previous='';zoom=1;center=[450,220];view();dialog.showModal();render(s);list.querySelector('[data-select-city="'+selected+'"]')?.scrollIntoView({block:'nearest',inline:'center'});}
 $('region-map').addEventListener('click',open);$('network-close').addEventListener('click',()=>dialog.close());
 $('map-zoom-in').addEventListener('click',()=>{zoom=Math.min(3.5,zoom*1.35);view();});$('map-zoom-out').addEventListener('click',()=>{zoom=Math.max(1,zoom/1.35);view();});
 $('map-fit').addEventListener('click',()=>{zoom=1;center=[450,220];view();});
 list.addEventListener('click',e=>{const b=e.target.closest('[data-select-city]');if(b)select(b.dataset.selectCity);});
 svg.addEventListener('click',e=>{if(drag?.moved)return;const pin=e.target.closest('[data-city]');if(pin)select(pin.dataset.city);});
 svg.addEventListener('keydown',e=>{const pin=e.target.closest('[data-city]');if(pin&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(pin.dataset.city);}});
 svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,c:[...center],moved:false};});
 svg.addEventListener('pointermove',e=>{if(!drag||e.buttons===0)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6){drag.moved=true;const r=svg.getBoundingClientRect();const scale=Math.min(r.width/(900/zoom),r.height/(440/zoom));center=[drag.c[0]-dx/scale,drag.c[1]-dy/scale];view();}});
 svg.addEventListener('pointerup',()=>{const old=drag;setTimeout(()=>{if(drag===old)drag=null;},0);});
 $('claim-passive').addEventListener('click',()=>action(()=>{const n=claimNetworkIncome(getState());if(n)notify('Доход от прежних хозяйств: +'+fmt(n)+' монет');}));
 $('travel-city').addEventListener('click',()=>action(()=>{
   const s=getState(),city=cityById(selected);if(city.isFinal&&activeCity(s).id==='moscow'&&finishNetwork(s)){dialog.close();onFinish();return;}const result=travel(s,selected);if(!result)return;
   dialog.close();onTravel(city);notify('Добро пожаловать: '+city.name+'!');
 }));
 function render(s){
   const n=ensureNetwork(s),current=activeCity(s);$('region-current').textContent=current.name;
   const next=cities[n.unlocked.length];$('region-next-dot').hidden=!next||cityStatus(s,next.id)!=='available';
   if(!dialog.open)return;
   $('network-count').textContent=n.unlocked.length+' / '+cities.length;
   $('network-progress').style.width=n.unlocked.length/cities.length*100+'%';
   $('passive-amount').textContent=fmt(n.passive);$('passive-rate').textContent=fmt(n.farms?Object.keys(n.farms).length:0)+' '+(Object.keys(n.farms).length===1?'хозяйство':Object.keys(n.farms).length>=2&&Object.keys(n.farms).length<=4?'хозяйства':'хозяйств')+' · '+new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(passiveRate(s))+' монет/сек';
   $('claim-passive').disabled=n.passive<1;
   const key=n.active+':'+n.unlocked.join(',')+':'+selected+':'+Object.values(s.levels).join(':')+':'+JSON.stringify(n.orders)+':'+JSON.stringify(n.revenue)+':'+n.finished;
   if(previous===key)return;previous=key;
   for(const c of cities){
     const status=cityStatus(s,c.id),pin=svg.querySelector('[data-city="'+c.id+'"]'),card=list.querySelector('[data-select-city="'+c.id+'"]');
     pin.dataset.status=status;card.dataset.status=status;card.classList.toggle('selected',c.id===selected);card.querySelector('small').textContent=({active:'Ты здесь',opened:'Открыто',available:'Доступно',locked:'Закрыто'})[status];pin.setAttribute('aria-label',c.name+' · '+card.querySelector('small').textContent);
   }
   $('route-unlocked').setAttribute('d',line(n.unlocked.length));$('route-next').setAttribute('d',next&&cityStatus(s,next.id)==='available'?'M'+points[n.unlocked.length-1].join(',')+'L'+points[n.unlocked.length].join(','):'');
   const city=cityById(selected),p=cityProgress(s,city.id),status=cityStatus(s,city.id),point=mapPoint(city.lat,city.lon);
   $('map-selection').setAttribute('transform',`translate(${point[0]} ${point[1]})`);$('map-select-ring').setAttribute('r',String(16/Math.sqrt(zoom)));renderLabels();
   const prev=cities[city.index-1],prevProgress=prev?cityProgress(s,prev.id):null;
   const shown=['active','opened'].includes(status)?p:prevProgress||p;
   $('city-theme').style.setProperty('--city-color',themeColor[city.theme]);$('city-theme').textContent=themeEmoji[city.theme];
   $('city-chapter').textContent=city.isFinal?'ФИНАЛ · ГОЛОВНОЙ ОФИС':'ЭТАП МАРШРУТА '+String(city.index+1).padStart(2,'0');
   $('city-perk-label').textContent=regionalPerk({network:{active:city.id}}).label;$('city-title').textContent=city.name;$('city-landscape').textContent=city.landscape+' · '+city.description;
   $('city-goal-title').textContent=['active','opened'].includes(status)?(city.isFinal?'Финальная ферма':'Условия развития города'):'Чтобы открыть: '+(prev?.name||'Киров');
   $('city-upgrades').textContent=Math.min(shown.upgrades,shown.city.upgradeGoal)+' / '+shown.city.upgradeGoal;
   $('city-orders').textContent=Math.min(shown.orders,shown.city.orderGoal)+' / '+shown.city.orderGoal;
   $('city-upgrades-fill').style.width=Math.min(100,shown.upgrades/shown.city.upgradeGoal*100)+'%';$('city-orders-fill').style.width=Math.min(100,shown.orders/shown.city.orderGoal*100)+'%';
   $('city-revenue').textContent=fmt(Math.min(shown.revenue,shown.city.revenueGoal||0))+' / '+fmt(shown.city.revenueGoal||0);$('city-revenue-fill').style.width=Math.min(100,shown.revenue/Math.max(1,shown.city.revenueGoal||0)*100)+'%';$('city-infra').replaceChildren(...shown.requirements.map(r=>{const el=document.createElement('span');el.className='city-requirement'+(r.done?' done':'');el.textContent=(r.done?'✓ ':'' )+r.name+' '+Math.min(r.current,r.needed)+'/'+r.needed;return el;}));
   const b=$('travel-city'),finalReady=city.isFinal&&status==='active'&&p.done&&!n.finished;b.disabled=!finalReady&&!['opened','available'].includes(status);b.textContent=finalReady?'🏆 Завершить путь партнёра':city.isFinal&&n.finished?'🏆 Путь завершён':status==='active'?'Вы уже здесь':status==='opened'?'Вернуться на ферму':status==='available'?'Открыть хозяйство в '+city.name:'Глава пока закрыта';
 }
 return{open,render,reset(){if(dialog.open)dialog.close();previous='';}};
}
