export function riverProfile(z,index=1){return{center:-12.5+Math.sin(z*.105+index*.17)*1.05+Math.cos(z*.051)*.34,halfWidth:1.9+.3*Math.sin(z*.08+index*.11)};}
// Shared visual circulation plan. Coordinates describe the stylized world,
// not a real street map; no traffic or decoration changes the economy.
export const mainRoad={left:-68,right:68,z:-8.9,width:2.72};
export const drivewayX=12.05,drivewayWidth=2.20;
export const footBridgeZ=15.4,footWidth=1.14;
const wet=city=>['volga','north'].includes(city.theme);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function segmentDistance(x,z,a,b,c,d){const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a-dx*t,z-b-dz*t);}
export function polylineDistance(points,x,z){return Math.min(...points.slice(1).map(([a,b],i)=>segmentDistance(x,z,...points[i],a,b)));}
export function roadBridge(city){if(!wet(city))return null;const p=[mainRoad.z-mainRoad.width*.5,mainRoad.z,mainRoad.z+mainRoad.width*.5].map(z=>riverProfile(z,city.index));const left=Math.min(...p.map(r=>r.center-r.halfWidth))-.48,right=Math.max(...p.map(r=>r.center+r.halfWidth))+.48;return{left,right,rampLeft:left-1.6,rampRight:right+1.6,z:mainRoad.z};}
export function roadSurfaceY(city,x){const b=roadBridge(city);if(!b||x<=b.rampLeft||x>=b.rampRight)return .075;if(x>=b.left&&x<=b.right)return .29;const q=x<b.left?(x-b.rampLeft)/(b.left-b.rampLeft):(b.rampRight-x)/(b.rampRight-b.right);return .075+.215*q;}
const loadStart=[[2.45,-8.25],[2.5,-7.55],[2.83,-6.90],[3.38,-6.58],[4.60,-6.58]];
const loadExit=[[4.60,-6.58],[9.90,-6.58],[10.78,-6.70],[11.52,-7.12],[12.15,-7.72],[13.05,-8.25]];
const clientIn=[[10.45,-8.25],[11.25,-8.04],[11.82,-7.49],[12.05,-6.65],[12.05,.65],[11.82,1.42],[11.14,1.86],[10.53,2.52],[10.25,3.35]];
const clientOut=[[10.25,3.35],[10.25,4.14],[10.59,4.81],[11.38,5.25],[11.91,5.94],[12.05,6.65],[12.05,54]];
// The public road goes through the regional landscape, not to a dead end.
// The southbound rural lane continues out of the viewport to other farms.
// The short back lane serves the milk tank without crossing the cow gate.
const plans=new Map();
export function trafficPlan(city){
 const key=wet(city);if(plans.has(key))return plans.get(key);
 const road=mainRoad,loading=[...loadStart,...loadExit.slice(1)],side=[[drivewayX,road.z],[drivewayX,58]];
 const foot=wet(city)?[[-7.55,footBridgeZ],[-18.15,footBridgeZ],[-19.1,13.4],[-19.1,-10.65]]:[[-7.55,footBridgeZ],[-10.6,14.2],[-11.6,12.0],[-11.6,-7.15]];
 const p={road,side,loading,parkingEntry:clientIn.slice(4),parkingExit:clientOut.slice(0,7),foot,wet:key};plans.set(key,p);return p;
}
export function approachPath(bounds,city){const x=bounds.left-1.95;return [[x,.9],[x,bounds.front+.25],[x,bounds.front+2.15],[x-.25,Math.min(14.55,Math.max(bounds.front+3.0,13.5))],[x-.9,14.85],[-7.55,footBridgeZ]];}
export function trafficClearance(city,x,z,r=0,{loading=true,foot=true}={}){
 const p=trafficPlan(city);
 if(x>p.road.left-r&&x<p.road.right+r&&Math.abs(z-p.road.z)<p.road.width/2+r+.14+(z<p.road.z?.54:0))return false;
 if(polylineDistance(p.side,x,z)<drivewayWidth/2+r+.18)return false;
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
const truckOut=[...loadExit,[47,-8.25]],truckIn=[[-47,-8.25],[1.55,-8.25],...loadStart];
export function dispatchVisualPose(route,now){
 if(!route)return null;
 const duration=(route.arrival-route.departure)/1000,elapsed=(now-route.departure)/1000,left=(route.arrival-now)/1000,window=Math.min(13,Math.max(2,duration*.43));
 if(elapsed<0)return null;
 if(elapsed<window)return routePose(truckOut,elapsed/window);
 if(left<=window)return routePose(truckIn,1-Math.max(0,left)/window);
 return null;
}
export const clientArrivalRoute=[[-47,-8.25],...clientIn];
export const clientDepartureRoute=clientOut;
export function publicTrafficPose(t,offset,direction,speed=2.1){const length=mainRoad.right-mainRoad.left,start=direction>0?mainRoad.left:mainRoad.right,d=((t*speed+offset)%length+length)%length;return{x:start+direction*d,z:mainRoad.z+(direction>0?.65:-.65),yaw:direction>0?0:Math.PI,distance:d};}
