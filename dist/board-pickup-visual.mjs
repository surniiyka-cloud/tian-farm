import {trafficPlan,routePose,roadSurfaceY,mainLanePoints,roundPolyline} from './traffic-layout.mjs?v=2501';
const clamp=x=>Math.max(0,Math.min(1,x));
const rear=[3.24,-5.95],staging=[5.7,-5.70],walk=[[...rear],[4.12,-5.95],[5.3,-5.95],staging];
// Reuse the same paved loading lane and bridge height as the actual logistics
// vehicle. The model's front points along the path heading at every stage.
export function boardPickupVisual(p,city,now=Date.now()){
 if(!p||now<p.started||now>=p.finished)return null;
 const lane=trafficPlan(city).loading,park=lane.findIndex(([x,z])=>Math.abs(x-4.60)<.01&&Math.abs(z+6.9)<.01);
 const arrival=roundPolyline([...mainLanePoints(-(p.paid?15:29),1.55),...lane.slice(0,park+1)],.55),departure=roundPolyline([...lane.slice(park),...mainLanePoints(14.05,p.paid?20:29).slice(1)],.55);
 let pose,phase,worker=null,doorOpen=0,staged=false,cargoLoaded=false;
 if(now<p.arrived){phase='arriving';pose=routePose(arrival,clamp((now-p.started)/(p.arrived-p.started)));}
 else if(now<p.loaded){
  phase='loading';pose=routePose(arrival,1);const t=clamp((now-p.arrived)/(p.loaded-p.arrived));
  doorOpen=clamp(t/.12)*clamp((1-t)/.12);staged=t<.51;cargoLoaded=t>.91;
  if(t>.06&&t<.98){let q;
   if(t<.44){q=routePose(walk,clamp((t-.10)/.34));worker={...q,carrying:false,walking:t>.10};}
   else if(t<.53){q=routePose(walk,1);worker={...q,carrying:t>=.49,walking:false,lifting:true};}
   else if(t<.89){q=routePose([...walk].reverse(),clamp((t-.53)/.36));worker={...q,carrying:true,walking:true};}
   else{q=routePose([...walk].reverse(),1);worker={...q,carrying:t<.94,walking:false,lifting:true};}
  }
 }else{phase='departing';pose=routePose(departure,clamp((now-p.loaded)/(p.finished-p.loaded)));cargoLoaded=true;}
 return {...pose,y:roadSurfaceY(city,pose.x),phase,doorOpen,worker,staged,cargoLoaded,staging:{x:staging[0],z:staging[1]}};
}
