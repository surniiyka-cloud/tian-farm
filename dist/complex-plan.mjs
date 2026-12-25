// Campus growth is visual only, derived from actual city progress and
// the authoritative unlocked dairy-processing stage. No new saved levels.
import {evolution} from './evolution.mjs?v=241';
const box=(id,x,z,width,depth,height,stage,kind)=>({id,x,z,width,depth,height,stage,kind});
export function complexPlan(levels,bounds,processing=0,{reserve=false}={}){
 const grade=reserve?5:evolution(levels).grade,stage=reserve?3:Math.max(0,Math.min(3,Math.floor(processing||0))),modules=[];
 if(!levels.cow&&!reserve)return {grade,stage,modules,lanes:[],edge:null,key:'empty'};
 if(grade>=1&&levels.barn>0||reserve)modules.push(box('feed-shed',-7.64,2.1,2.03,1.58,2.05,Math.min(3,Math.max(1,grade)), 'feed'));
 if(stage){const sizes=[[2.58,2.14,2.32],[3.10,2.56,2.62],[3.64,2.96,2.92]][stage-1];modules.push(box('processing',8.75,7.60,...sizes,stage,'processing'));}
 if(grade>=2)modules.push(box('supplies',8.76,11.22,3.10,2.56,2.16,Math.min(3,grade-1),'supplies'));
 if(grade>=3)modules.push(box('cold-storage',8.72,15.00,3.38,2.72,2.35,Math.min(3,grade-2),levels.cooler>0||reserve?'cold':'maintenance'));
 if(grade>=4)modules.push(box('dispatch-hall',4.38,15.93,3.12,2.38,2.12,grade-3,'dispatch'));
 if(grade>=5)modules.push(box('utility',.67,15.93,2.70,2.42,1.92,1,'utility'));
 // A compact service pedestrian spine joins every installed module,
 // keeping machinery, the actual milk-tanker route and the cattle path separate.
 const industrial=modules.filter(m=>m.id!=='feed-shed'),lanes=[];
 let edge=null;if(industrial.length){
  const front=Math.max(bounds.front+1.54,...industrial.map(m=>m.z+m.depth*.5+1.10)),left=Math.min(5.68,...industrial.map(m=>m.x-m.width*.5-.72));
  const spine=6.38,spineEnd=Math.max(...industrial.map(m=>m.z+m.depth*.5+.37)),spineStart=.35;
  lanes.push({points:[[spine,spineStart],[spine,spineEnd]],width:.80,type:'campus'});if(!levels.lab)lanes.push({points:[[levels.cooler?3.85:1.15,.35],[spine,.35]],width:.78,type:'campus'});
  for(const m of industrial){const z=m.z+m.depth*.5+.37;lanes.push({points:[[spine,z],[m.x,z]],width:.70,type:'campus'});}
  if(industrial.some(m=>m.id==='dispatch-hall')){const m=industrial.find(m=>m.id==='dispatch-hall');lanes.push({points:[[m.x,m.z+m.depth*.5+.37],[m.x,front-.55],[10.42,front-.55]],width:.75,type:'campus'});}
  edge={left,right:10.90,front,back:-7.10};
 }
 return {grade,stage,modules,lanes,edge,key:[grade,stage,modules.map(m=>m.id+':'+m.kind+':'+m.stage).join(',')].join(':')};
}
export function complexClearance(plan,x,z,r=0,{paths=true}={}){
 if(!plan)return true;
 const blocks=plan.modules.every(m=>Math.abs(x-m.x)>=m.width*.5+r+.12||Math.abs(z-m.z)>=m.depth*.5+r+.12);
 if(!blocks)return false;
 if(!paths)return true;
 for(const lane of plan.lanes)for(let i=1;i<lane.points.length;i++){const [a,b]=lane.points[i-1],[c,d]=lane.points[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a-dx*t,z-b-dz*t)<lane.width*.5+r+.04)return false;}
 return true;
}
