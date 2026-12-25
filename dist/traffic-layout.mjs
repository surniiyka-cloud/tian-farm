export function riverProfile(z,index=1){return{center:-12.5+Math.sin(z*.105+index*.17)*1.05+Math.cos(z*.051)*.34,halfWidth:1.9+.3*Math.sin(z*.08+index*.11)};}
// Shared visual circulation plan. Coordinates describe the stylized world,
// not a real street map; no traffic or decoration changes the economy.
export const mainRoad={left:-68,right:68,z:-8.9,width:2.72};
export const drivewayX=12.05,drivewayWidth=2.20;
export const footBridgeZ=15.4,footWidth=1.14;
const wet=city=>['volga','north'].includes(city.theme);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
// Keep the bridge and working yard fixed; countryside roads gently follow
// the terrain away from the houses, with no abrupt right angle or dead end.
export function mainRoadZ(x){const d=x<0?Math.max(0,-x-19):Math.max(0,x-15);return mainRoad.z+2.55*smooth(d/15)-1.65*smooth((d-18)/20)+1.2*smooth((d-34)/16);}
export function sideRoadX(z){return drivewayX+.75*smooth((z-6.65)/9)-2.15*smooth((z-19)/12)+3.0*smooth((z-34)/15);}
function sampled(a,b,make,step=.65){const n=Math.max(1,Math.ceil(Math.abs(b-a)/step));return Array.from({length:n+1},(_,i)=>make(a+(b-a)*i/n));}
export const mainRoadPoints=sampled(mainRoad.left,mainRoad.right,x=>[x,mainRoadZ(x)]);
export const sideRoadPoints=sampled(mainRoad.z,58,z=>[sideRoadX(z),z]);
export function mainLanePoints(a,b,offset=.65){return sampled(a,b,x=>[x,mainRoadZ(x)+offset]);}
// Round a polyline using tangent entry/exit and quadratic interpolation.
// Keep selected exact waypoints, notably the real loading/parking stops.
export function roundPolyline(points,radius=.75,keep=[]){
 const out=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],u=Math.hypot(b[0]-a[0],b[1]-a[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]);
  if(u<1e-6||v<1e-6||keep.some(k=>Math.hypot(k[0]-b[0],k[1]-b[1])<1e-5)){out.push(b);continue;}
  const ax=(b[0]-a[0])/u,az=(b[1]-a[1])/u,bx=(c[0]-b[0])/v,bz=(c[1]-b[1])/v;
  if(ax*bx+az*bz>.9995){out.push(b);continue;}
  const d=Math.min(radius,u*.46,v*.46),start=[b[0]-ax*d,b[1]-az*d],end=[b[0]+bx*d,b[1]+bz*d];out.push(start);
  for(let j=1;j<=6;j++){const t=j/6,q=1-t;out.push([q*q*start[0]+2*q*t*b[0]+t*t*end[0],q*q*start[1]+2*q*t*b[1]+t*t*end[1]]);}
 }out.push(points.at(-1));return out;
}
export function segmentDistance(x,z,a,b,c,d){const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a-dx*t,z-b-dz*t);}
export function polylineDistance(points,x,z){let best=Infinity;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),q=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(q<best)best=q;}return Math.sqrt(best);}
export function roadBridge(city){if(!wet(city))return null;const p=[mainRoad.z-mainRoad.width*.5,mainRoad.z,mainRoad.z+mainRoad.width*.5].map(z=>riverProfile(z,city.index));const left=Math.min(...p.map(r=>r.center-r.halfWidth))-.48,right=Math.max(...p.map(r=>r.center+r.halfWidth))+.48;return{left,right,rampLeft:left-1.6,rampRight:right+1.6,z:mainRoad.z};}
export function roadSurfaceY(city,x){const b=roadBridge(city);if(!b||x<=b.rampLeft||x>=b.rampRight)return .075;if(x>=b.left&&x<=b.right)return .29;const q=x<b.left?(x-b.rampLeft)/(b.left-b.rampLeft):(b.rampRight-x)/(b.rampRight-b.right);return .075+.215*q;}
const loadStart=[[2.45,-8.25],[2.65,-7.8],[3.1,-7.3],[3.65,-6.9],[4.60,-6.9]];
const loadExit=[[4.60,-6.9],[11.3,-6.9],[12.15,-7.05],[12.8,-7.42],[13.2,-7.9],[14.05,-8.25]];
const clientIn=[[10.45,-8.25],[11.25,-8.04],[11.82,-7.49],[12.05,-6.65],[12.05,.65],[11.82,1.42],[11.14,1.86],[10.53,2.52],[10.25,3.35]];
const clientOut=[[10.25,3.35],[10.25,4.14],[10.59,4.81],[11.38,5.25],[11.91,5.94],[12.05,6.65],[12.05,54]];
// The public road goes through the regional landscape, not to a dead end.
// The southbound rural lane continues out of the viewport to other farms.
// The short back lane serves the milk tank without crossing the cow gate.
const plans=new Map();
export function trafficPlan(city){
 const key=wet(city);if(plans.has(key))return plans.get(key);
 const road=mainRoad,loading=roundPolyline([...loadStart,...loadExit.slice(1)],.65,[[4.60,-6.9]]),side=sideRoadPoints;
 const foot=wet(city)?[[-7.55,footBridgeZ],[-18.15,footBridgeZ],[-19.1,13.4],[-19.1,-10.65]]:[[-7.55,footBridgeZ],[-10.6,14.2],[-11.6,12.0],[-11.6,-7.15]];
 const p={road,main:mainRoadPoints,side,loading,parkingEntry:roundPolyline(clientIn.slice(4),.75),parkingExit:roundPolyline(clientOut.slice(0,6),.75),foot:roundPolyline(foot,.90),wet:key};plans.set(key,p);return p;
}
export function approachPath(bounds,city){const x=bounds.left-1.95;return roundPolyline([[x,.9],[x,bounds.front+.25],[x,bounds.front+2.15],[x-.25,Math.min(14.55,Math.max(bounds.front+3.0,13.5))],[x-.9,14.85],[-7.55,footBridgeZ]],.65);}
export function trafficClearance(city,x,z,r=0,{loading=true,foot=true}={}){
 const p=trafficPlan(city);
 if(x>p.road.left-r&&x<p.road.right+r&&Math.abs(z-mainRoadZ(x))<p.road.width/2+r+.25+(z<mainRoadZ(x)?.54:0))return false;
 if(polylineDistance(p.side,x,z)<drivewayWidth/2+r+.18)return false;
 if(Math.abs(x-drivewayX)<2.4+r&&z>mainRoad.z-.2-r&&z<mainRoad.z+2.65+r)return false;
 if(loading&&polylineDistance(p.loading,x,z)<.71+r+.07)return false;
 if(polylineDistance(p.parkingEntry,x,z)<.77+r+.09||polylineDistance(p.parkingExit,x,z)<.77+r+.09)return false;
 if(foot&&polylineDistance(p.foot,x,z)<footWidth*.5+r+.12)return false;
 return true;
}
export function routeLength(points){return points.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-points[i][0],z-points[i][1]),0);}
// Arc-length interpolation leaves models pointed along actual direction.
// Corner heading is softened with nearby points, not a backwards U-turn.
export function routePose(points,f){
 const total=routeLength(points);
 function point(d){d=clamp(d,0,total);for(let i=1;i<points.length;i++){const [x,z]=points[i-1],[a,b]=points[i],l=Math.hypot(x-a,z-b);if(d<=l||i===points.length-1){const u=l?clamp(d/l):0;return{x:x+(a-x)*u,z:z+(b-z)*u};}d-=l;}return{x:points[0][0],z:points[0][1]};}
 const d=clamp(f)*total,q=point(d),a=point(d-.30),b=point(d+.30);
 return {...q,yaw:Math.atan2(b.x-a.x,b.z-a.z),distance:d,total};
}
const loading=trafficPlan({theme:'forest'}).loading,park=loading.findIndex(([x,z])=>Math.abs(x-4.60)<.01&&Math.abs(z+6.9)<.01);
const truckOut=roundPolyline([...loading.slice(park),...mainLanePoints(14.05,47).slice(1)],.55),truckIn=roundPolyline([...mainLanePoints(-47,1.55),...loading.slice(0,park+1)],.55);
export function dispatchVisualPose(route,now){
 if(!route)return null;
 const duration=(route.arrival-route.departure)/1000,elapsed=(now-route.departure)/1000,left=(route.arrival-now)/1000,window=Math.min(13,Math.max(2,duration*.43));
 if(elapsed<0)return null;
 if(elapsed<window)return routePose(truckOut,elapsed/window);
 if(left<=window)return routePose(truckIn,1-Math.max(0,left)/window);
 return null;
}
export const clientArrivalRoute=roundPolyline([...mainLanePoints(-47,10.45),...clientIn.slice(1)],.75);
export const clientDepartureRoute=roundPolyline([...clientOut.slice(0,6),...sampled(6.65,54,z=>[sideRoadX(z),z]).slice(1)],.75);
export function publicTrafficPose(t,offset,direction,speed=2.1){const length=mainRoad.right-mainRoad.left,start=direction>0?mainRoad.left:mainRoad.right,d=((t*speed+offset)%length+length)%length;const x=start+direction*d,z=mainRoadZ(x)+(direction>0?.65:-.65),slope=(mainRoadZ(x+.15)-mainRoadZ(x-.15))/.3;return{x,z,yaw:direction>0?-Math.atan(slope):Math.PI-Math.atan(slope),distance:d};}
