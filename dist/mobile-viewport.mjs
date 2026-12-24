export function isStandalone(win){return Boolean(win.navigator?.standalone||win.matchMedia?.('(display-mode: standalone)').matches);}
export function setupMobileViewport(win=window,doc=document){
 const root=doc.documentElement;
 const update=()=>{
  const standalone=isStandalone(win);
  root.classList.toggle('installed-app',standalone);
  // Only trust the layout viewport at normal zoom: visualViewport may temporarily shrink for keyboard/zoom.
  const layout=Math.max(0,win.innerHeight||0,root.clientHeight||0);
  const vv=win.visualViewport;
  const visible=vv&&Math.abs(vv.scale-1)<.01?Math.max(0,vv.height||0):0;
  if(standalone){
   // A fixed shell fills the layout viewport; the root's own cream background also covers
   // any OS-reserved region that WebKit does not let the app draw into.
   const height=Math.max(layout,visible);
   if(height)root.style.setProperty('--installed-height',Math.round(height)+'px');
  }else root.style.removeProperty('--installed-height');
 };
 update();win.addEventListener('resize',update,{passive:true});win.addEventListener('orientationchange',update,{passive:true});win.addEventListener('pageshow',update,{passive:true});win.visualViewport?.addEventListener('resize',update,{passive:true});
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)update();});
}
