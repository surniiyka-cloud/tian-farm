import {ensureProduction,refillCare} from './production.mjs?v=2421';
export const holdDelay=300,holdStep=220,refillAmount=10;
export function bindCareHold(root,{getState,action}){
 let active=null;
 const stop=()=>{if(!active)return;const a=active;active=null;clearTimeout(a.timer);a.button.classList.remove('refilling');};
 const start=(button,pointerId,key)=>{
  if(active||button.disabled)return;
  const state=getState(),city=state.network?.active,kind=button.dataset.refill;
  const a={button,pointerId,key,state,city,kind,first:true,timer:null};active=a;button.classList.add('refilling');
  const step=()=>{
   if(active!==a)return;
   if(document.hidden||getState()!==a.state||a.state.network?.active!==a.city||!button.isConnected||!button.getClientRects().length||button.disabled){stop();return;}
   action(()=>refillCare(a.state,kind,refillAmount),{quiet:!a.first});a.first=false;
   if(ensureProduction(a.state)[kind]>=100){stop();return;}
   a.timer=setTimeout(step,holdStep);
  };
  a.timer=setTimeout(step,holdDelay);
 };
 root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-refill]');if(!b||e.button!==0||!e.isPrimary)return;e.preventDefault();start(b,e.pointerId,null);if(active)try{b.setPointerCapture(e.pointerId);}catch{}});
 root.addEventListener('keydown',e=>{const b=e.target.closest('[data-refill]');if(!b||![' ','Enter'].includes(e.key))return;e.preventDefault();if(!e.repeat)start(b,null,e.key);});
 root.addEventListener('click',e=>{if(e.target.closest('[data-refill]')){e.preventDefault();e.stopImmediatePropagation();}},true);
 root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-refill]'))e.preventDefault();});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{if(active?.pointerId===e.pointerId)stop();},true);
 window.addEventListener('keyup',e=>{if(active?.key===e.key)stop();},true);
 window.addEventListener('blur',stop);root.addEventListener('focusout',e=>{if(active?.key&&e.target===active.button)stop();});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 return {stop};
}
