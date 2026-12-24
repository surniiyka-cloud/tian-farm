// Use Retina backing pixels where the GPU can sustain them, while bounding memory.
export function renderPixelRatio(dpr=1,width=1,height=1,{software=false,performanceCap=3}={}){
 const area=Math.max(1,width*height);
 const maxPixels=software?620000:3600000;
 const native=Math.max(1,Number(dpr)||1);
 const cap=Math.min(native,software?1.4:3,performanceCap,Math.sqrt(maxPixels/area));
 return Math.max(.75,Math.floor(cap*100)/100);
}
// Keep the canvas at its logical CSS size. Three floors fractional backing sizes;
// comparing against rounded device pixels every frame previously caused reallocations.
export function createCanvasResizer(renderer,host,options={}){
 let last='',ratio=0;
 return function resize(performanceCap=3){
  const width=host.clientWidth,height=host.clientHeight;
  if(!width||!height)return null;
  const dpr=options.devicePixelRatio?.()??globalThis.devicePixelRatio??1;
  const next=renderPixelRatio(dpr,width,height,{software:!!renderer.software,performanceCap});
  const key=[width,height,next].join(':');
  if(key===last)return {width,height,ratio,changed:false};
  if(next!==ratio)renderer.setPixelRatio(next);
  renderer.setSize(width,height,false);
  last=key;ratio=next;
  host.dataset.renderScale=String(ratio);
  return{width,height,ratio,changed:true};
 };
}
// A sustained low frame rate can step down GPU resolution without twitching between levels.
export function createRenderBudget({initial=3,min=1.6}={}){
 let cap=initial,frames=0,total=0;
 return {get cap(){return cap;},sample(ms){
  if(!Number.isFinite(ms)||ms<2||ms>250){frames=0;total=0;return cap;}
  frames++;total+=ms;
  if(frames>=60){if(total/frames>38)cap=Math.max(min,cap-.25);frames=0;total=0;}
  return cap;
 }};
}
