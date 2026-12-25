import {activeBoardPickup} from './order-board.mjs?v=2500';
import {boardPickupVisual} from './board-pickup-visual.mjs?v=2500';
import {makeBuyerVehicle,setBuyerLoad,rollBuyerVehicle,makeOrderCans} from './buyer-vehicle.mjs?v=2500';
import {makeWorker,walkWorker} from './farm-models.mjs?v=2500';
// Keeps the visitor independent of the farm's hired crew. Actual loading
// is a time-driven choreography based on the authoritative pickup record.
export function createBoardPickupView(parent,{softShadow,host}){
 const vehicles=new Map();let current=null,visitor=null,staging=null,active=null,city=null,key='',lastPose=null,lastWorker=null;
 function hide(){if(current)current.root.visible=false;if(visitor)visitor.root.visible=false;if(staging)staging.visible=false;lastPose=lastWorker=null;host.dataset.boardPickup='hidden';}
 function update(s,c){
  const next=activeBoardPickup(s),k=next?c.id+':'+next.id+':'+next.started:'';
  active=next;city=c;
  if(k!==key){hide();key=k;current=null;
   if(next){if(!vehicles.has(next.vehicle)){const v=makeBuyerVehicle(parent,next.vehicle);v.root.scale.setScalar(v.scale);v.root.userData.action='orders';softShadow(v.root,0,0,.72,1.65);vehicles.set(next.vehicle,v);}
    current=vehicles.get(next.vehicle);
   }
  }
  if(!next){hide();return;}frame(0);
 }
 function frame(dt=0){
  if(!current||!active||!city)return;
  const q=boardPickupVisual(active,city);if(!q){hide();return;}
  current.root.visible=true;current.root.position.set(q.x,q.y,q.z);current.root.rotation.y=q.yaw;setBuyerLoad(current,q.doorOpen,q.cargoLoaded);
  if(lastPose){const d=Math.hypot(q.x-lastPose.x,q.z-lastPose.z);if(d<2.1)rollBuyerVehicle(current,d/current.scale);}lastPose=q;
  if(q.staged){if(!staging){staging=makeOrderCans(parent,2);softShadow(staging,0,0,.36,.25);}staging.visible=true;staging.position.set(q.staging.x,.035,q.staging.z);}else if(staging)staging.visible=false;
  if(q.worker){
   if(!visitor){visitor=makeWorker(parent,6,'worker',0);visitor.root.scale.setScalar(.91);softShadow(visitor.root,0,0,.24,.28);}
   const w=q.worker;visitor.root.visible=true;visitor.root.position.set(w.x,.04,w.z);visitor.root.rotation.y=w.yaw;visitor.can.visible=w.carrying;visitor.hay.visible=visitor.bucket.visible=false;visitor.board.visible=false;
   const d=lastWorker?Math.min(.22,Math.hypot(w.x-lastWorker.x,w.z-lastWorker.z)):0;
   if(dt>0){walkWorker(visitor,dt,w.walking?d:0);if(w.lifting){visitor.arms[1].rotation.x=-.48;visitor.elbows[1].rotation.x=-.57;visitor.body.position.y=-.035;}}
   lastWorker=w;
  }else if(visitor){visitor.root.visible=false;visitor.can.visible=false;lastWorker=null;}
  host.dataset.boardPickup=q.phase;host.dataset.boardPickupVehicle=current.kind;
 }
 return {update,frame,get vehicleRoot(){return current?.root.visible?current.root:null;},get workerRoot(){return visitor?.root.visible?visitor.root:null;}};
}
