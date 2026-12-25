// World presentation only. Nothing here changes the economy or player saves.
import {evolution} from './evolution.mjs?v=241';
import {complexPlan,complexClearance} from './complex-plan.mjs?v=2500';
import {mainRoad,trafficClearance,approachPath,polylineDistance} from './traffic-layout.mjs?v=2501';
export const developmentThresholds=[0,3,10,20,32,50];
export const developmentDescriptions=['Начало пути','Хозяйственный двор и кормовой склад','Склад ТИАН и расширение двора','Холодильный склад и сервисная зона','Производственный комплекс и отгрузка','Крупный комплекс и энергетическая зона'];
export function development(levels){
 const v=evolution(levels),from=developmentThresholds[v.grade],next=developmentThresholds[v.grade+1]??null;
 return {...v,next,percent:next===null?100:Math.round((v.total-from)*100/(next-from)),description:developmentDescriptions[v.grade]};
}
// Village and roadway are outside the playable farm and on the dry side of rivers.
export function villagePlan(city,grade=0){
 const wet=['volga','north'].includes(city.theme),capital=city.theme==='capital',g=Math.min(5,Math.max(0,grade));
 const road={...mainRoad};
 const base=capital?[[-19,-12.5],[19,-12.5]]:wet?[[-25,-12.4],[-19.8,-12.7],[-4.8,-12.5],[1,-13.1],[7,-12.25],[17,-12.5],[22.5,-12.7]]:[[-11.8,-12.7],[-6.8,-12.6],[-.7,-13.5],[5.7,-12.6],[11.3,-13.1],[16.4,-12.5]];
 const additions=capital?[[-23.5,-12.2],[23.5,-12.2],[-18,-17],[18,-17],[-23,-17],[23,-17],[-7,-18],[7,-18],[-13,-18],[13,-18]]:wet?[[-25,-17.2],[-19.6,-17.1],[3.3,-17.2],[-2.8,-17.1],[9.3,-17.2],[16.4,-17.3],[21.5,-17.1],[26.5,-17.3],[20.6,-21.6],[25,-21.8]]:[[-17,-12.5],[21.5,-12.7],[-22,-12.8],[2.5,-17],[-4,-17.2],[8.6,-17.3],[-10,-17.2],[14.4,-17.3],[-15.7,-17.5],[20,-17.5]];
 const houses=[...base,...additions.slice(0,g*2)].map(([x,z],i)=>({x,z,style:(city.index+i)%3,scale:.82+.1*((city.index+i)%3),kind:city.theme}));
 return {road,houses,capital,wet};
}
const villageClearanceCache=new Map();
export function villageClearance(city,x,z,r=0){
 // Reserve future plots so new homes never intersect the already generated forest.
 const key=city.index+':'+city.theme;let layout=villageClearanceCache.get(key);if(!layout){layout=villagePlan(city,5);villageClearanceCache.set(key,layout);}const {road,houses,wet}=layout;
 if(!trafficClearance(city,x,z,r))return false;
 if(city.theme==='capital'&&Math.abs(z+12)<1.9+r&&Math.abs(x)<15.8+r)return false;
 return !houses.some(h=>Math.abs(x-h.x)<1.9*h.scale+r+.45&&Math.abs(z-h.z)<1.55*h.scale+r+.4);
}
// Support infrastructure stays well outside the pen and the worker aisle.
export function developmentPlan(levels,bounds,processing=0,reserve=false){
 const d=development(levels),complex=complexPlan(levels,bounds,processing,{reserve});return {...d,complex,entrance:{x:bounds.left-1.35,z:bounds.front+.52},service:{x:-7.64,z:2.1},parking:{x:9.78,z:3.40},annex:{x:4.38,z:15.93},solar:{x:.67,z:15.93}};
}
export function developmentClearance(plan,x,z,r=0){
 const areas=[];
 if(plan.grade>=1)areas.push([plan.entrance.x,plan.entrance.z,1.3,.7],[plan.service.x,plan.service.z,1.3,1.0]);
 if(plan.grade>=2)areas.push([plan.parking.x,plan.parking.z,1.22,1.65]);
 if(plan.grade>=4)areas.push([plan.annex.x,plan.annex.z,1.4,1.2]);
 if(plan.grade>=5)areas.push([plan.solar.x,plan.solar.z,1.45,1.2]);
 return complexClearance(plan.complex,x,z,r)&&!areas.some(([a,b,w,h])=>Math.abs(x-a)<w+r+.18&&Math.abs(z-b)<h+r+.18);
}

// Tiny wildlife follows short routes in the woodland fringe, not the player yard.
export function wildlifePaths(city,bounds,trees=[],dry=()=>true){
 const candidates=[
  [[-8.5,4.2],[-9.5,6.1],[-8.8,8.5]],[[9.8,5],[10.8,6.7],[10.2,9.3]],
  [[-7.5,9.7],[-9.0,11.3],[-8.5,13.2]],[[10.1,10.6],[11.6,12.2],[10.5,14]],
  [[-10.5,.9],[-11.4,2.1],[-10.8,4]],[[12.5,-.4],[13.2,1.3],[12.6,3.8]],
  [[-7.8,12.2],[-6.1,14.4],[-8.3,15.2]],[[5.9,14.4],[7.4,15.9],[9.2,14.9]],
  [[-9.2,-4],[-9.4,-1.7],[-9.3,.3]],[[12.6,5],[13.1,7],[12.8,9]],
  [[-5.8,11.5],[-5.7,13.4],[-6.8,15.7]],[[8.2,12.4],[9.7,13.6],[10.8,15.1]]
 ];
 const max=developmentPlan({cow:50,barn:1,cooler:1},bounds,3,true),approach=approachPath(bounds,city),safe=(x,z)=>dry(city,x,z,.7)&&villageClearance(city,x,z,.44)&&developmentClearance(max,x,z,.4)&&!(x>-8.9&&x<11.1&&z>-7.3&&z<bounds.front+2.25)&&!(x>5.5&&x<11.15&&z>5.5&&z<18.4)&&!(x>-1.2&&x<11.15&&z>14.45&&z<18.4)&&polylineDistance(approach,x,z)>.94&&!trees.some(t=>Math.hypot(x-t[0],z-t[1])<.57);
 for(const x of [-23,-20.4,-17.6,-15.8,-12.2,-10.7,-9.2,13.9,15.8,17.5,20.2])for(const z of [-4.6,-2,1.1,4.2,7.3,10.4,13.5,16.3,18.6])candidates.push([[x,z],[x+.4,z+.65],[x-.2,z+1.3]]);
 const selected=[];for(const p of candidates){if(selected.some(q=>Math.hypot(p[0][0]-q[0][0],p[0][1]-q[0][1])<2.1))continue;if(!p.slice(1).every(([x,z],i)=>{const [a,b]=p[i];for(let j=0;j<=10;j++){const t=j/10;if(!safe(a+(x-a)*t,b+(z-b)*t))return false;}return true;}))continue;selected.push(p);if(selected.length>=5)break;}return selected;
}
