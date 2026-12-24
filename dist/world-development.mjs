// World presentation only. Nothing here changes the economy or player saves.
import {evolution} from './evolution.mjs?v=241';
export const developmentThresholds=[0,3,10,20,32,50];
export const developmentDescriptions=['Начало пути','Уютный въезд и хозяйственная зона','Площадка для отгрузки и подъезд','Парковка и крытая зона обслуживания','Оформленный молочный комплекс','Фирменная территория и солнечная энергия'];
export function development(levels){
 const v=evolution(levels),from=developmentThresholds[v.grade],next=developmentThresholds[v.grade+1]??null;
 return {...v,next,percent:next===null?100:Math.round((v.total-from)*100/(next-from)),description:developmentDescriptions[v.grade]};
}
// Village and roadway are outside the playable farm and on the dry side of rivers.
export function villagePlan(city){
 const wet=['volga','north'].includes(city.theme),capital=city.theme==='capital';
 const road={left:wet?-6.65:-29,right:29,z:-8.9,width:2.55};
 const houses=capital?[]:(wet?[[ -4.8,-12.5],[1.0,-13.1],[7.0,-12.25]]:[[-6.8,-12.6],[-.7,-13.5],[5.7,-12.6],[11.3,-13.1]]).map(([x,z],i)=>({x,z,style:(city.index+i)%3,scale:.82+.1*((city.index+i)%3),kind:city.theme}));
 return {road,houses,capital,wet};
}
export function villageClearance(city,x,z,r=0){
 const {road,houses,wet}=villagePlan(city);
 if(wet&&Math.hypot(x-road.left,z-road.z)<1.50+r)return false;
 if(x>road.left-r&&x<road.right+r&&Math.abs(z-road.z)<road.width/2+r+.25)return false;
 if(city.theme==='capital'&&Math.abs(z+12)<1.9+r&&Math.abs(x)<15.8+r)return false;
 return !houses.some(h=>Math.abs(x-h.x)<1.9*h.scale+r+.45&&Math.abs(z-h.z)<1.55*h.scale+r+.4);
}
// Support infrastructure stays well outside the pen and the worker aisle.
export function developmentPlan(levels,bounds){
 const d=development(levels);return {...d,entrance:{x:bounds.left-1.35,z:bounds.front+.52},service:{x:-7.9,z:2.1},parking:{x:8.1,z:3.35},annex:{x:8.2,z:5.95},solar:{x:8.2,z:8.9}};
}
export function developmentClearance(plan,x,z,r=0){
 const areas=[];
 if(plan.grade>=1)areas.push([plan.entrance.x,plan.entrance.z,1.3,.7],[plan.service.x,plan.service.z,1.3,1.0]);
 if(plan.grade>=2)areas.push([plan.parking.x,plan.parking.z,1.75,1.3]);
 if(plan.grade>=4)areas.push([plan.annex.x,plan.annex.z,1.4,1.2]);
 if(plan.grade>=5)areas.push([plan.solar.x,plan.solar.z,1.45,1.2]);
 return !areas.some(([a,b,w,h])=>Math.abs(x-a)<w+r+.18&&Math.abs(z-b)<h+r+.18);
}
