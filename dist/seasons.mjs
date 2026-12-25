// Decorative calendar: device-local dates, refreshed while the farm is open.
// Holidays do not affect production, prices, or saved progress.
export function seasonalTheme(date=new Date()){
 const m=date.getMonth()+1,d=date.getDate();
 const season=m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';
 const event=m===12&&d>=15||m===1&&d<=14?'new-year':m===3&&d>=1&&d<=10?'spring-festival':m===5&&d>=1&&d<=9?'may-fair':m===9&&d>=15||m===10&&d<=15?'harvest':null;
 const daysToNewYear=m===12?32-d:0;
 return {season,event,key:`${season}:${event||'none'}:${event==='new-year'?Math.min(3,Math.max(1,Math.ceil((15-daysToNewYear)/5))):0}`,daysToNewYear,
  title:event==='new-year'?(m===12?`До Нового года · ${daysToNewYear} дн.`:'С Новым годом!'):event==='spring-festival'?'Весенний праздник':event==='may-fair'?'Майская ярмарка':event==='harvest'?'Праздник урожая':{winter:'Зима на ферме',spring:'Весна на ферме',summer:'Лето на ферме',autumn:'Осень на ферме'}[season]};
}
export function cameraLayout(levels,mode,aspect=1){
 const developed=!!(levels.barn||levels.milker||levels.cooler||levels.lab);
 const fit=Math.max(1,.92/aspect);
 if(mode==='close')return {target:[1.2,.85,3.95],radius:8.7*fit};
 if(!developed)return {target:[1.15,.62,3.8],radius:16.5*fit};
 if(levels.barn&&!levels.milker&&!levels.cooler&&!levels.lab)return {target:[-1.25,.85,1.75],radius:20*fit};
 return {target:[.30,1.05,1.25],radius:25.0*fit};
}
// A single fixed camera fits the actual working structures, not the forest.
// As an object or enclosure grows, its footprint increases the required orbit.
export function fitFarmCamera(levels,bounds,aspect=.5,complex=null){
 const points=[];const add=(x,z,w,d,h)=>{for(const xx of [x-w/2,x+w/2])for(const zz of [z-d/2,z+d/2])for(const yy of [0,h])points.push([xx,yy,zz]);};
 add((bounds.left+bounds.right)/2,(bounds.back+bounds.front)/2,bounds.width+1.1,bounds.depth+1.15,levels.cow?1.8:0);
 if(levels.territory)add((bounds.left+bounds.right)/2,(bounds.back+bounds.front)/2,bounds.width+1.9,bounds.depth+1.6,1.6);
 if(levels.barn)add(-5.4,-3.15,5.75,4.7,4.35);if(levels.milker)add(-.55,-5.35,3.8,2.9,2.6);if(levels.cooler)add(3.85,-4.25,3.25,2.4,3.02);if(levels.lab)add(8.45,-4.35,3.9,2.9,3.25);
 // The camera fits actual newly built facilities, not imaginary reserved plots.
 for(const o of complex?.modules||[])add(o.x,o.z,o.width+.18,o.depth+.18,o.height+.12);
 const theta=.36,pitch=Math.atan2(.67,.76),right=[Math.cos(theta),0,-Math.sin(theta)],up=[-Math.sin(theta)*Math.sin(pitch),Math.cos(pitch),-Math.cos(theta)*Math.sin(pitch)],eye=[Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),Math.cos(theta)*Math.cos(pitch)],dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0),ext=axis=>{const values=points.map(p=>dot(p,axis));return (Math.min(...values)+Math.max(...values))/2};
 const centerR=ext(right),centerU=ext(up),centerD=ext(eye),target=right.map((r,i)=>r*centerR+up[i]*centerU+eye[i]*centerD),tan=Math.tan(35*Math.PI/360),a=Math.max(.28,aspect);let radius=0;
 for(const point of points){const diff=point.map((n,i)=>n-target[i]),depth=dot(diff,eye);radius=Math.max(radius,depth+Math.abs(dot(diff,right))/(tan*a*.89),depth+Math.abs(dot(diff,up))/(tan*.70));}
 const edge=complex?.edge?{left:-9,right:Math.max(11,complex.edge.right+.30),back:-8,front:Math.max(12.1,bounds.front+1,complex.edge.front+.25)}:null;
 return {target,radius:Math.max(8.7,radius)*1.015,theta,...(edge?{edge}:{})};
}

// Camera center stays inside the clearing, including the expanded paddock.
// User can inspect close details but cannot drag into the unfilled outer terrain.
export const cameraZoomMin=.34;
export function defaultFarmZoom(aspect){return aspect<.75?.77:.90;}
export function clampFarmView(frame,bounds,aspect,view){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),zoom=clamp(Number.isFinite(view.zoom)?view.zoom:defaultFarmZoom(aspect),cameraZoomMin,1);
 const radius=frame.radius*zoom,theta=frame.theta;
 const halfWidth=radius*Math.tan(35*Math.PI/360)*aspect,halfDepth=radius*Math.tan(35*Math.PI/360)/.67;
 const edge=frame.edge||{left:-9.0,right:11.0,back:-8.0,front:Math.max(12.1,bounds.front+1.0)};
 // At wide zoom, contract the permitted target area rather than allowing a second empty landscape.
 const marginX=Math.min((edge.right-edge.left)/2,Math.max(1.0,halfWidth*.58)),marginZ=Math.min((edge.front-edge.back)/2,Math.max(1.0,halfDepth*.38));
 const x=clamp(view.x,Math.min(frame.target[0],edge.left+marginX),Math.max(frame.target[0],edge.right-marginX));
 const z=clamp(view.z,Math.min(frame.target[2],edge.back+marginZ),Math.max(frame.target[2],edge.front-marginZ));
 return {x,z,zoom,radius,theta};
}
