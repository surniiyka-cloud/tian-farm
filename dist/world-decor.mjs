// Lightweight original stylized scenery. All meshes are decorative; no new
// hit targets, navigation, money or server operations are introduced.
import * as T from './vendor/three/three.module.min.mjs';
import {villagePlan,developmentPlan} from './world-development.mjs?v=2501';
import {trafficPlan,roadBridge,roadSurfaceY,mainRoad,drivewayWidth,footWidth,footBridgeZ,routePose,publicTrafficPose,mainRoadZ,sideRoadX} from './traffic-layout.mjs?v=2501';
import {riverProfile} from './landscape-layout.mjs?v=2501';
const material=(color,roughness=.78,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;};
const mesh=(p,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;return m;};
const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,a,b,h,m,x=0,y=0,z=0,n=8)=>mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(p,new T.SphereGeometry(r,8,6),m,x,y,z);o.scale.set(sx,sy,sz);return o;};
const bar=(p,a,b,m,w=.07)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=box(p,w,v.length(),w,m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
function palette(winter){
 const window=material(0x84a8ae,.35,.08);window.userData.nightWindow=true;
 const lamp=material(0xffd48c,.35,0,{emissive:0xffbc68,emissiveIntensity:0});lamp.userData.nightLamp=true;
 return{wood:material(0xb78a60),trim:material(0xf5dfbd),dark:material(0x66514a),cream:material(0xece6d5),orange:material(0xe85222),green:material(0x3c9565),steel:material(0xa6bcb9,.42,.35),window,lamp,asphalt:material(0x7d8b8b),sand:material(0xc0a37c),brick:material(0xb67856),snow:material(winter?0xf1f7fa:0xd9e1c4),roof:material(0x536e76),solar:material(0x33536c,.32,.3),white:material(0xf3f4ea),tire:material(0x313d3b),grass:material(0x7c9a69)};
}
function gable(p,w,d,base,rise,mat,trim,winter){
 const len=Math.hypot(w*.5,rise)+.14,ang=Math.atan2(rise,w*.5);
 for(const side of [-1,1]){const x=side*w*.25,r=box(p,len,.13,d+.26,mat,x,base+rise*.50,0);r.rotation.z=-side*ang;
 if(winter){const snow=box(p,len*.96,.058,d+.18,trim,x,base+rise*.50+.095,0);snow.rotation.z=r.rotation.z;}}
 const shape=new T.Shape();shape.moveTo(-w*.5,base);shape.lineTo(w*.5,base);shape.lineTo(0,base+rise);shape.closePath();
 const geo=new T.ShapeGeometry(shape);mesh(p,geo,mat,0,0,d*.5);const back=mesh(p,geo.clone(),mat,0,0,-d*.5);back.rotation.y=Math.PI;
}
function windowAt(p,P,x,y,z,w=.43,h=.53){
 box(p,w+.12,h+.12,.07,P.trim,x,y,z);box(p,w,h,.08,P.window,x,y,z+.04);box(p,.038,h,.025,P.trim,x,y,z+.09);box(p,w,.038,.025,P.trim,x,y,z+.09);
}
function cottage(p,plan,P,winter){
 const g=group(p,plan.x,0,plan.z),s=plan.scale;g.scale.setScalar(s);
 const rural=['forest','siberia','north'].includes(plan.kind),southern=['south','field'].includes(plan.kind),distant=Math.abs(plan.x)>15||plan.z<-15;
 const w=2.8,d=2.1,h=1.5,rise=southern?.60:.92;
 const wall=material(rural?[0xad8059,0xc3a17c,0x829c83][plan.style]:[0xe0c2a0,0xe6d6b8,0xb7c9bf][plan.style]);
 const roofMat=material([0x6a8188,0xa05f50,0x596e64][plan.style]);
 box(g,w+.18,.13,d+.18,P.dark,0,.065,0);box(g,w,h,d,wall,0,h*.5+.09,0);gable(g,w+.12,d,h+.1,rise,roofMat,P.snow,winter);
 if(rural&&!distant)for(let y=.22;y<h;y+=.22)box(g,w,.035,.035,P.wood,0,y,d/2+.02);
 if(distant){for(const x of [-.77,.77])box(g,.43,.53,.06,P.window,x,.91,d/2+.045);}else{windowAt(g,P,-.77,.91,d/2+.04);windowAt(g,P,.77,.91,d/2+.04);}
 box(g,.45,.83,.08,P.dark,0,.54,d/2+.05);box(g,.62,.12,.38,P.trim,0,.12,d/2+.21);
 box(g,.75,.10,.55,P.roof,0,1.10,d/2+.24);
 box(g,.29,.85,.30,P.dark,-.69,h+rise*.60,-.28);
 box(g,.38,.09,.38,P.trim,-.69,h+rise*.60+.46,-.28);
 if(winter)box(g,.34,.045,.34,P.snow,-.69,h+rise*.60+.53,-.28);
 const path=box(g,.66,.035,1.05,P.sand,0,.04,d/2+.75);
 const smoke=group(g,-.69,h+rise*.60+.57,-.28);return smoke;
}
function vehicle(p,P,color=0xa9c6c2,van=false){
 const g=group(p),body=material(color,.5,.1);
 box(g,1.20,.35,.63,body,0,.36,0);box(g,van?.84:.63,van?.49:.36,.57,van?body:P.roof,-.07,van?.72:.65,0);box(g,.047,.22,.46,P.window,.28,.66,0);box(g,.045,.21,.45,P.window,-.41,.66,0);
 for(const z of [-.30,.30])box(g,.46,.18,.025,P.window,-.06,.68,z);
 const wheels=[];for(const x of [-.39,.39])for(const z of [-.34,.34]){const wheel=group(g,x,.19,z);const tyre=cyl(wheel,.18,.18,.115,P.tire);tyre.rotation.x=Math.PI/2;const hub=cyl(wheel,.088,.088,.12,P.steel);hub.rotation.x=Math.PI/2;wheels.push(wheel);}
 for(const z of [-.20,.20]){box(g,.04,.10,.14,P.lamp,.62,.38,z);box(g,.04,.09,.12,P.orange,-.62,.36,z);}
 return {g,wheels};
}
function bird(p,P){
 const g=group(p),body=ball(g,.10,P.dark,0,0,0,1.3,.75,.75),wings=[];
 for(const side of [-1,1]){const pivot=group(g,0,0,side*.08),wing=box(pivot,.18,.035,.32,P.dark,-.055,0,side*.16);wing.rotation.y=side*.15;wings.push(pivot);}
 return {g,wings};
}
// Continuous road mesh with level changes at the vehicular bridge. Mitered
// side edges leave no disconnected boxes or steps for cars at intersections.
function strip(p,points,width,mat,height=()=>.076){
 const pos=[],idx=[];for(let i=0;i<points.length;i++){const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,y=height(x,z);
  pos.push(x-dz/n*width*.5,y,z+dx/n*width*.5,x+dz/n*width*.5,y,z-dx/n*width*.5);if(i+1<points.length){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,mat);
}
function bridgeRails(root,P,a,b,z,half,y,stone=false){
 const cap=stone?P.steel:P.wood,post=stone?P.dark:P.wood,n=Math.max(2,Math.ceil((b-a)/.86));
 for(const side of [-1,1]){const edge=z+side*half;
  for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,yy=y(x);box(root,.12,.57,.12,post,x,yy+.285,edge);box(root,.15,.07,.15,cap,x,yy+.59,edge);}
  for(const yy of [.22,.48]){const v=box(root,b-a,.065,.09,cap,(a+b)*.5,y((a+b)*.5)+yy,edge);v.castShadow=false;}
 }
}
function villageRoad(root,city,P,winter,grade){
 const p=trafficPlan(city),r=p.road,b=roadBridge(city),points=[...p.main,...(b?[[b.rampLeft,r.z],[b.left,r.z],[b.right,r.z],[b.rampRight,r.z]]:[])].sort((a,b)=>a[0]-b[0]),y=x=>roadSurfaceY(city,x);
 // The city road and service track have persistent surfaces. A separate
 // loading lane is installed once a working farm exists.
 const kerb=material(winter?0xc2c9c4:0xb8b3a5,.86),asphalt=material(0x73807f,.88),service=material(0x87908a,.9),foot=material(winter?0xb7aa99:0xc2b08f,.9);
 if(b){
  const center=(b.left+b.right)/2,len=b.right-b.left;
  // Bridge deck spans the actual water profile across the full road width.
  box(root,len,.26,r.width+1.35,P.steel,center,.155,r.z);
  for(const x of [b.left+.22,b.right-.22])box(root,.42,.29,r.width+1.47,P.dark,x,.105,r.z);
  bridgeRails(root,P,b.left,b.right,r.z,r.width*.5+.62,()=>.29,true);
 }
 strip(root,points,r.width+.34,kerb,x=>y(x)-.012);strip(root,points,r.width,asphalt,x=>y(x));
 const sidewalk=points.map(([x,z])=>[x,z-r.width*.5-.38]);strip(root,sidewalk,.60,kerb,x=>y(x)+.003);
 for(let x=r.left+1;x<r.right-1;x+=3.0){if(x>1.0&&x<3.6||x>10&&x<15.2)continue;const line=box(root,1.14,.010,.052,P.white,x,y(x)+.008,mainRoadZ(x));line.rotation.y=-Math.atan2(mainRoadZ(x+.5)-mainRoadZ(x-.5),1);line.rotation.z=Math.atan2(y(x+.5)-y(x-.5),1);}
 // Soft shoulders and uninterrupted asphalt at the T-junction. Each
 // junction has a curved widening, not a square patch of a second colour.
 function apron(cx,z,half,reach,mat,height){
  for(const sign of [-1,1]){const edge=cx+sign*half,outer=edge+sign*reach,sh=new T.Shape();
   sh.moveTo(edge,-z);sh.lineTo(outer,-z);sh.quadraticCurveTo(edge,-z-reach*.12,edge,-z-reach);sh.closePath();
   const g=new T.ShapeGeometry(sh,12),o=mesh(root,g,mat);o.rotation.x=-Math.PI/2;o.position.y=height;o.castShadow=false;}
 }

 // The driveway is a true through connection. Delivery bay and visitor
 // pull-out remain separate from the cattle/worker circulation.
 strip(root,p.side,drivewayWidth+.30,kerb,()=>.053);strip(root,p.side,drivewayWidth,asphalt,()=>.077);
 apron(p.side[0][0],r.z+r.width*.5-.03,drivewayWidth*.5,1.12,asphalt,.078);
 // Rural access is unmarked at the junction, and gets short dashes on
 // open stretches only. These rotate with the curved centre-line.
 for(let z=-3;z<54;z+=3.25){const line=box(root,.043,.008,.82,P.white,sideRoadX(z),.086,z);line.rotation.y=Math.atan2(sideRoadX(z+.4)-sideRoadX(z-.4),.8);}
 if(grade>=1){
  strip(root,p.loading,1.46,kerb,()=>.048);strip(root,p.loading,1.25,service,()=>.071);
  strip(root,p.parkingEntry,1.58,kerb,()=>.047);strip(root,p.parkingEntry,1.36,service,()=>.067);
  strip(root,p.parkingExit,1.58,kerb,()=>.047);strip(root,p.parkingExit,1.36,service,()=>.067);
  // Mark the milk-cistern loading position, not a random decorative tile.
  strip(root,[[2.9,-6.9],[6.5,-6.9]],1.25,service,()=>.074);
  for(const x of [3.05,6.35])box(root,.07,.011,1.0,P.white,x,.089,-6.9);
  for(let i=0;i<4;i++){const x=3.35+i*.86;const line=box(root,.30,.012,.085,P.orange,x,.09,-7.44);line.rotation.y=Math.PI/5;}
  // The vehicle bay blends into the curves with a rounded pull-out.
  const sh=new T.Shape(),cx=10.05,cz=3.39,w=2,d=2.72,rr=.42;
  sh.moveTo(cx-w/2+rr,-cz-d/2);sh.lineTo(cx+w/2-rr,-cz-d/2);sh.quadraticCurveTo(cx+w/2,-cz-d/2,cx+w/2,-cz-d/2+rr);sh.lineTo(cx+w/2,-cz+d/2-rr);sh.quadraticCurveTo(cx+w/2,-cz+d/2,cx+w/2-rr,-cz+d/2);sh.lineTo(cx-w/2+rr,-cz+d/2);sh.quadraticCurveTo(cx-w/2,-cz+d/2,cx-w/2,-cz+d/2-rr);sh.lineTo(cx-w/2,-cz-d/2+rr);sh.quadraticCurveTo(cx-w/2,-cz-d/2,cx-w/2+rr,-cz-d/2);const bay=mesh(root,new T.ShapeGeometry(sh,10),service);bay.rotation.x=-Math.PI/2;bay.position.y=.069;bay.castShadow=false;
  for(const x of [9.18,10.92])box(root,.052,.012,2.28,P.white,x,.084,3.35);
 }
 // Woodland footpath actually reaches the road on the opposite bank.
 strip(root,p.foot,footWidth+.14,kerb,()=>.031);strip(root,p.foot,footWidth,foot,()=>.049);
 if(p.wet){const river=riverProfile(footBridgeZ,city.index),a=river.center-river.halfWidth-.64,c=river.center+river.halfWidth+.64;
  box(root,c-a,.13,1.46,P.dark,(a+c)*.5,.105,footBridgeZ);
  const n=Math.ceil((c-a)/.26);for(let i=0;i<n;i++){const x=a+(c-a)*(i+.5)/n;box(root,(c-a)/n-.012,.045,1.31,P.wood,x,.19,footBridgeZ);}
  bridgeRails(root,P,a,c,footBridgeZ,.65,()=>.215);
 }
}
function pedestrian(p,P,color){
 const g=group(p),coat=material(color,.9),trousers=material(0x4d5650),skin=material(0xd8ae8a),legs=[];
 ball(g,.15,coat,0,.52,0,.80,1.38,.67);ball(g,.105,skin,0,.76,0,.92,1.08,.88);
 cyl(g,.095,.108,.075,P.dark,0,.855,0,9);
 for(const side of [-1,1]){const leg=group(g,side*.063,.37,0);box(leg,.075,.27,.078,trousers,0,-.12,0);box(leg,.084,.085,.12,P.dark,0,-.265,.028);legs.push(leg);}
 for(const side of [-1,1]){const a=ball(g,.06,coat,side*.136,.53,0,.68,2.15,.70);a.rotation.z=side*.12;}
 return {g,legs};
}
export function makeVillage(parent,city,winter,grade=0){
 const root=group(parent),P=palette(winter),plan=villagePlan(city,grade),r=plan.road;
 villageRoad(root,city,P,winter,grade);
 const smokeMat=material(winter?0xe0e7eb:0xd3dbdb,.95,0,{transparent:true,opacity:.54,depthWrite:false}),smoke=[];
 for(const [houseIndex,h] of plan.houses.entries()){
  // A short door path meets an actual sidewalk for every front-row house.
  if(h.z>-14&&h.z<-10.8){const a=h.z+1.15*h.scale,b=mainRoadZ(h.x)-r.width*.5-.38;if(a<b)box(root,.70,.026,b-a,P.sand,h.x,.048,(a+b)*.5);}
  const chimney=cottage(root,h,P,winter);if(houseIndex%3!==0)continue;for(let i=0;i<3;i++){const puff=ball(chimney,.14,smokeMat,0,0,0,1.1,.9,1.0);smoke.push({puff,i,offset:h.x*.08});}
 }
 // Several cars move in steady one-way lanes and re-enter far beyond the
 // playable view. None turn around beside the river.
 const colors=[0xb68b68,0x557c7e,0xc0d0c4,0x536d88,0xc8ad6b,0x7d9281],cars=colors.map((color,i)=>({...vehicle(root,P,color,i===2||i===5),dir:i<3?1:-1,d:[23,68,109,14,54,102][i],speed:1.55+(i%3)*.28}));
 const birds=[bird(root,P),bird(root,P),bird(root,P)],walkers=[pedestrian(root,P,0x557760),pedestrian(root,P,0xb36a45)];
 let lastTime=null;
 function tick(t,night=0,occupied=[]){
  const dt=lastTime===null?0:Math.min(.10,Math.max(0,t-lastTime)),length=r.right-r.left;lastTime=t;
  const pose=car=>publicTrafficPose(0,car.d,car.dir,0);
  // Same-lane spacing, including the actual contract vehicle/milk tanker, keeps
  // public cars from clipping another vehicle at the farm-road junction.
  for(const car of cars){const p=pose(car),others=[...cars.filter(o=>o!==car).map(o=>({...pose(o),dir:o.dir})),...occupied.filter(o=>o?.visible).map(o=>({x:o.position.x,z:o.position.z,dir:Math.sign(Math.sin(o.rotation.y))||0}))];
   let gap=Infinity;for(const o of others)if(Math.abs((o.z-mainRoadZ(o.x))-(p.z-mainRoadZ(p.x)))<.43&&(!o.dir||o.dir===car.dir)){const d=(o.x-p.x)*car.dir;if(d>=0)gap=Math.min(gap,d);}
   const distance=Math.min(car.speed*dt,Math.max(0,gap-2.6));car.d=(car.d+distance)%length;const q=pose(car);car.g.position.set(q.x,roadSurfaceY(city,q.x),q.z);car.g.rotation.y=q.yaw;for(const w of car.wheels)w.rotation.z-=distance/.18;
  }
  for(const [i,w] of walkers.entries()){const dir=i?1:-1,a=i?-63:63,b=i?63:-63,d=Math.abs(b-a),u=((t*.61+i*38+46)%d);const x=a+dir*u,z=mainRoadZ(x)-r.width*.5-.38;w.g.visible=night<.92;w.g.position.set(x,roadSurfaceY(city,x)+.005,z);w.g.rotation.y=dir*Math.PI/2-Math.atan2(mainRoadZ(x+.2)-mainRoadZ(x-.2),.4);
   for(const [j,l] of w.legs.entries())l.rotation.x=Math.sin(t*7.5+j*Math.PI+i)*.40;}
  for(const {puff,i,offset} of smoke){const q=((t*.19+i/3+offset)%1+1)%1;puff.position.set(q*.62,.05+q*1.12,-q*.23);puff.scale.setScalar(.36+q*1.5);puff.visible=q>.08&&q<.95;}
  for(let i=0;i<birds.length;i++){const b=birds[i],a=t*.18+i*.16,rad=7+i*.42;b.g.visible=night<.76;
   b.g.position.set(1+Math.cos(a)*rad,4.7+Math.sin(a*1.6+i*.8)*.45,-3+Math.sin(a)*rad*.58);b.g.rotation.y=-a+Math.PI/2;
   b.wings.forEach((wing,j)=>wing.rotation.x=(j?1:-1)*Math.sin(t*7.8+i*.8)*.63);}
 }
 return {root,tick};
}
function sign(p,P,w,h,label,modern=false){
 const board=box(p,w,h,.11,modern?P.orange:P.wood,0,1.00,0);
 for(const x of [-w*.40,w*.40])box(p,.10,1.15,.10,modern?P.steel:P.dark,x,.575,0);
 // A tiny canvas label is shared only within this model, and disposed on rebuild.
 const c=document.createElement('canvas');c.width=384;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle=modern?'#e85222':'#f0d7ad';ctx.fillRect(0,0,384,96);ctx.fillStyle=modern?'#fff':'#614a35';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,192,50);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m=mesh(p,new T.PlaneGeometry(w-.12,h-.10),new T.MeshBasicMaterial({map:tex}),0,1.00,.061);m.userData.ownedTexture=tex;
}
function lantern(p,P,x,z){
 const g=group(p,x,0,z);g.userData.landscapeLamp=true;cyl(g,.04,.065,1.29,P.dark,0,.645,0);box(g,.23,.24,.23,P.lamp,0,1.35,0);cyl(g,0,.22,.16,P.dark,0,1.55,0,4);
}
function crate(p,P,x,z){
 box(p,.42,.40,.42,P.wood,x,.20,z);for(const q of [-1,1])box(p,.44,.065,.445,P.trim,x,.20+q*.14,z);
}
export function makeDevelopment(parent,levels,bounds,winter){
 const root=group(parent),P=palette(winter),v=developmentPlan(levels,bounds),k=v.grade;root.userData.grade=k;
 if(!k||!levels.cow)return {root,plan:v};
 const entrance=group(root,v.entrance.x,0,v.entrance.z);sign(entrance,P,k>=4?1.95:1.55,k>=4?.55:.42,k>=4?'ТИАН-ФЕРМА':'ФЕРМА',k>=4);
 for(const x of [-1.12,1.12]){box(entrance,.23,.28,.46,P.wood,x,.14,0);if(winter)box(entrance,.24,.055,.47,P.snow,x,.30,0);else ball(entrance,.16,P.grass,x,.38,0,1,.65,1);}
 // The real feed/materials shed is built by production-complex.mjs.
 if(k>=2){
  const park=group(root,v.parking.x,0,v.parking.z);box(park,2.25,.045,2.85,k>=3?P.asphalt:P.brick,0,.056,0);
  for(const x of [-1.02,0,1.02])box(park,.045,.012,2.42,P.white,x,.085,0);
  if(k>=3){lantern(park,P,-1.23,1.38);box(park,.75,.023,.09,P.orange,-.5,.086,.93);}
 }
 // The processing, cold-storage, dispatch and utility facilities are built in the evolving campus rather than as tiny decorative blocks.
 return {root,plan:v};
}
export function disposeDecor(o){
 if(!o)return;const gs=new Set(),ms=new Set(),ts=new Set();o.traverse(m=>{if(m.geometry)gs.add(m.geometry);if(m.material)for(const v of Array.isArray(m.material)?m.material:[m.material])ms.add(v);if(m.userData.ownedTexture)ts.add(m.userData.ownedTexture);});o.removeFromParent();for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose();
}

// Rounded original 3-D woodland wildlife. Body surfaces are continuous lofts,
// articulated limbs pivot naturally and painted coat detail follows geometry.
// Each animal group is the sole photo target; safe paths remain unchanged.
export function makeWildlife(parent,paths,winter){
 const root=group(parent),fur={
  hare:winter?0xe8ebe5:0x9c9888,fox:0xc96b33,deer:0x9f7756,squirrel:0xb96c42,
  hareDark:winter?0x91938d:0x625e51,foxDark:0x564137,deerDark:0x73513a,squirrelDark:0x855039,
  cream:0xf5ebd8,pink:0xc8998a,nose:0x372d29,antler:0x8c7c64
 };
 const C=Object.fromEntries(Object.entries(fur).map(([k,v])=>[k,new T.Color(v)]));
 const paint=material(0xffffff,.82,0,{vertexColors:true}),eyePaint=material(0x282422,.34),eyeRim=material(0x56483b,.64),glint=material(0xffffff,.32),nosePaint=material(fur.nose,.55),hoofPaint=material(0x473b32,.76),antlerPaint=material(fur.antler,.78);
 const creamPaint=material(fur.cream,.84),pinkPaint=material(fur.pink,.78);
 const sphere=new T.SphereGeometry(1,12,8);
 const ell=(p,mat,x,y,z,sx,sy,sz)=>{const a=mesh(p,sphere,mat,x,y,z);a.scale.set(sx,sy,sz);return a;};
 const smooth=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
 const col=(base,dark,belly)=>(t,n)=>C[base].clone().lerp(C[dark],smooth(.10,.92,n.y)*.37).lerp(C[belly],smooth(.12,.95,-n.y)*.70);
 const plain=(base,dark=base)=>(t,n)=>C[base].clone().lerp(C[dark],smooth(.2,.98,n.y)*.23);
 const tailColor=(kind,t,tint=.66)=>C[kind].clone().lerp(C.cream,smooth(tint,.94,t));
 // Swept sculpted mesh. Elliptical sections follow a smooth 3-D centreline,
 // so a rib cage, neck, jaw, leg or curled tail has no visible sphere joints.
 function loft(p,profile,color,N=16,M=20){
  N=Math.max(8,Math.round(N*.85));M=Math.max(10,Math.round(M*.80));
  const center=new T.CatmullRomCurve3(profile.map(q=>new T.Vector3(q[0],q[1],q[2])),false,'centripetal');
  const radii=new T.CatmullRomCurve3(profile.map(q=>new T.Vector3(q[3],q[4],0)),false,'catmullrom',.45);
  const pos=[],rgb=[],uv=[],ix=[];
  for(let i=0;i<=M;i++){const t=i/M,P=center.getPoint(t),D=center.getTangent(t).normalize(),U=new T.Vector3(-D.y,D.x,0);if(U.lengthSq()<.0001)U.set(0,1,0);U.normalize();const V=D.clone().cross(U).normalize(),r=radii.getPoint(t);
   for(let j=0;j<=N;j++){const a=j/N*2*Math.PI,n=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(V,Math.sin(a));const v=P.clone().addScaledVector(U,Math.max(.001,r.x)*Math.cos(a)).addScaledVector(V,Math.max(.001,r.y)*Math.sin(a)),c=color(t,n,v,P);pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);uv.push(j/N,t);if(i<M&&j<N){const k=i*(N+1)+j,l=k+N+1;ix.push(k,k+1,l,l,k+1,l+1);}}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  // Smooth the UV seam normals: it is one closed surface, not a sharp ridge.
  const norm=geo.attributes.normal;for(let i=0;i<=M;i++){const k=i*(N+1),l=k+N,v=new T.Vector3(norm.getX(k)+norm.getX(l),norm.getY(k)+norm.getY(l),norm.getZ(k)+norm.getZ(l)).normalize();norm.setXYZ(k,v.x,v.y,v.z);norm.setXYZ(l,v.x,v.y,v.z);}norm.needsUpdate=true;
  return mesh(p,geo,paint);
 }
 function eye(p,x,y,z,r,side){ell(p,eyeRim,x,y,z,r*1.14,r*.91,r*.33);ell(p,eyePaint,x+.008,y+.001,z+side*r*.21,r*.79,r*.77,r*.31);const h=ell(p,glint,x+.017,y+r*.25,z+side*r*.45,r*.24,r*.23,r*.14);h.castShadow=false;}
 function ear(p,base,tip,width,depth,baseColor,darkColor,innerColor){
  const a=group(p,...base),v=new T.Vector3(...tip).sub(new T.Vector3(...base)),len=v.length(),at=t=>[v.x*t,v.y*t,v.z*t];
  const points=[...at(0),width*.40,depth*.7,...at(.23),width,depth,...at(.53),width*.87,depth*.82,...at(.84),width*.49,depth*.48,...at(1),.002,.002];
  const profile=[];for(let i=0;i<points.length;i+=5)profile.push(points.slice(i,i+5));
  loft(a,profile,(t,n)=>C[baseColor].clone().lerp(C[darkColor],smooth(.68,1,t)*.65).lerp(C[innerColor],smooth(.30,.90,n.x)*smooth(.09,.30,t)*(1-smooth(.72,.93,t))*.82),12,16);
  return a;
 }
 function paw(p,x,y,z,len,w,coat=hoofPaint){return ell(p,coat,x,y,z,len,w*.58,w);}
 function leg(body,x,y,z,kind,rear){
  const pivot=group(body,x,y,z),short=kind==='hare'||kind==='squirrel',long=kind==='deer';
  const dark=kind+'Dark',r=long?.055:kind==='fox'?.060:rear?.085:.056,L=long?.62:kind==='fox'?.33:rear?.23:.20,upper=L*(rear?.51:.54),bend=rear?-L*.19:L*.035;
  loft(pivot,[[0,.03,0,r*.8,r*.85],[0,-.045,0,r*(rear?1.54:1.04),r*(rear?1.18:.93)],[bend*.55,-upper*.62,0,r*.74,r*.70],[bend,-upper,0,r*.53,r*.54]],plain(kind,dark),12,14);
  const knee=group(pivot,bend,-upper,0),lower=L-upper,end=rear?L*.21:-L*.03;
  loft(knee,[[0,.028,0,r*.57,r*.60],[0,-lower*.24,0,r*.62,r*.57],[end*.62,-lower*.70,0,r*.46,r*.48],[end,-lower+.025,0,r*.43,r*.46]],(t,n)=>C[kind].clone().lerp(C[dark],kind==='fox'?smooth(.12,.82,t):long?smooth(.6,1,t)*.80:.15),10,10);
  paw(knee,end+(short?.036:.021),-lower+.025,0,short?(rear?.105:.073):long?.056:.060,r*(short?.78:.72),long||kind==='fox'?hoofPaint:creamPaint);
  if(long){const q=ell(knee,hoofPaint,end+.005,-lower+.031,0,.041,.039,r*.73);q.castShadow=false;}
  return{pivot,knee,rear};
 }
 function create(kind,path,index){
  const g=group(root),h=group(g),legs=[],ears=[];g.userData.action='photo:'+kind;g.userData.wildlife=kind;let tail,head;
  if(kind==='deer'){
   // Slim shoulder, deep ribcage, tapered croup and continuous angled neck.
   loft(h,[[-.51,.71,0,.012,.014],[-.43,.715,0,.185,.155],[-.26,.70,0,.245,.205],[-.02,.715,0,.225,.180],[.22,.72,0,.255,.191],[.39,.76,0,.218,.153],[.47,.94,0,.150,.113],[.48,1.14,0,.115,.096],[.53,1.22,0,.062,.060]],col(kind,'deerDark','cream'),20,36);
   head=group(h,.49,1.16,0);
   loft(head,[[-.08,.005,0,.03,.025],[.01,.035,0,.112,.102],[.14,.043,0,.135,.113],[.25,.010,0,.093,.092],[.34,-.037,0,.065,.060],[.395,-.047,0,.042,.044]],(t,n)=>col(kind,'deerDark','cream')(t,n).lerp(C.cream,smooth(.57,.98,t)*.35),18,24);
   ell(head,nosePaint,.402,-.047,0,.038,.033,.048);
   for(const q of [-1,1]){eye(head,.179,.060,q*.101,.032,q);ears.push(ear(head,[-.015,.113,q*.055],[-.075,.295,q*.165],.059,.028,'deer','deerDark','cream'));
    const branch=(pts,r)=>loft(head,pts.map((p,i)=>[...p,r*(1-i/(pts.length-1))+.002,r*.86*(1-i/(pts.length-1))+.002]),()=>C.antler,10,12);
    branch([[.035,.13,q*.063],[.011,.23,q*.083],[-.002,.31,q*.103],[-.06,.40,q*.14]],.025);branch([[.003,.25,q*.103],[.028,.29,q*.137],[.09,.34,q*.157]],.017);branch([[-.012,.32,q*.103],[-.076,.36,q*.124],[-.14,.39,q*.155]],.016);
   }
   for(const x of [-.30,.31])for(const z of [-.12,.12])legs.push(leg(h,x,.61,z,kind,x<0));
   tail=group(h,-.455,.78,0);loft(tail,[[0,0,0,.058,.052],[-.09,.035,0,.072,.062],[-.20,.005,0,.018,.024],[-.23,-.025,0,.002,.003]],(t,n)=>C.deer.clone().lerp(C.cream,smooth(.12,.8,t)*.75),12,15);
  }else if(kind==='fox'){
   // Long low body, full hindquarters and tapered chest/neck to the broad fox skull.
   loft(h,[[-.43,.41,0,.006,.008],[-.36,.41,0,.16,.14],[-.21,.39,0,.195,.16],[.02,.40,0,.164,.133],[.22,.43,0,.18,.142],[.34,.49,0,.151,.117],[.41,.56,0,.116,.095],[.43,.58,0,.030,.026]],col(kind,'foxDark','cream'),20,30);
   head=group(h,.35,.55,0);
   loft(head,[[-.10,.014,0,.029,.026],[.01,.042,0,.135,.139],[.13,.027,0,.146,.120],[.22,-.005,0,.088,.083],[.31,-.035,0,.048,.045],[.356,-.042,0,.018,.020]],(t,n)=>C.fox.clone().lerp(C.foxDark,smooth(.1,.9,n.y)*.22).lerp(C.cream,smooth(.05,.82,-n.y)*.9+smooth(.65,1,t)*.1),18,22);
   ell(head,nosePaint,.36,-.038,0,.034,.029,.039);
   for(const q of [-1,1]){eye(head,.154,.055,q*.108,.030,q);ears.push(ear(head,[.012,.125,q*.087],[-.055,.377,q*.128],.078,.055,'fox','foxDark','pink'));}
   for(const x of [-.28,.27])for(const z of [-.105,.105])legs.push(leg(h,x,.325,z,kind,x<0));
   tail=group(h,-.37,.43,0);loft(tail,[[0,0,0,.082,.070],[-.13,.025,0,.133,.123],[-.32,.006,0,.147,.133],[-.50,-.050,.01,.121,.113],[-.68,-.06,.02,.065,.062],[-.78,-.012,.03,.003,.004]],(t,n)=>tailColor(kind,t,.63).lerp(C.foxDark,smooth(.2,.95,n.y)*.13*(1-t)),18,24);
  }else if(kind==='hare'){
   // Compact muscular hindquarters, long hare head and recognizable long ears.
   loft(h,[[-.31,.27,0,.007,.008],[-.23,.27,0,.215,.165],[-.07,.27,0,.235,.18],[.10,.29,0,.175,.125],[.22,.35,0,.116,.10],[.27,.39,0,.042,.047]],col(kind,'hareDark','cream'),20,28);
   head=group(h,.18,.39,0);
   loft(head,[[-.09,.02,0,.02,.02],[0,.04,0,.102,.101],[.10,.04,0,.122,.105],[.18,-.012,0,.084,.085],[.235,-.035,0,.050,.055],[.26,-.041,0,.023,.025]],col(kind,'hareDark','cream'),18,20);
   ell(head,nosePaint,.259,-.034,0,.025,.023,.029);
   for(const q of [-1,1]){eye(head,.122,.055,q*.092,.033,q);ears.push(ear(head,[.015,.119,q*.061],[-.055,.47,q*.085],.056,.039,'hare','hareDark','pink'));}
   for(const x of [-.18,.18])for(const z of [-.095,.095])legs.push(leg(h,x,x<0?.225:.195,z,kind,x<0));
   tail=group(h,-.277,.31,0);loft(tail,[[0,0,0,.036,.035],[-.05,.03,0,.081,.068],[-.12,.035,0,.063,.050],[-.161,.04,0,.003,.004]],()=>C.cream,14,14);
  }else{
   // Red squirrel: lean body and gently curled, continuous brush tail.
   loft(h,[[-.255,.27,0,.005,.006],[-.18,.275,0,.161,.136],[-.025,.285,0,.172,.143],[.11,.34,0,.130,.104],[.205,.40,0,.077,.073],[.223,.43,0,.030,.03]],col(kind,'squirrelDark','cream'),18,24);
   head=group(h,.175,.43,0);
   loft(head,[[-.08,.01,0,.022,.021],[.005,.014,0,.105,.093],[.085,.02,0,.105,.085],[.162,-.025,0,.065,.058],[.213,-.04,0,.027,.035],[.229,-.043,0,.010,.016]],col(kind,'squirrelDark','cream'),18,20);
   ell(head,nosePaint,.229,-.04,0,.024,.021,.027);
   for(const q of [-1,1]){eye(head,.102,.045,q*.081,.027,q);ears.push(ear(head,[-.001,.088,q*.061],[-.025,.236,q*.078],.048,.033,'squirrel','squirrelDark','pink'));}
   for(const x of [-.15,.15])for(const z of [-.081,.081])legs.push(leg(h,x,x<0?.225:.195,z,kind,x<0));
   tail=group(h,-.20,.29,0);loft(tail,[[0,0,0,.066,.059],[-.19,.10,0,.110,.107],[-.31,.28,0,.162,.148],[-.30,.49,0,.171,.149],[-.17,.65,0,.126,.112],[.015,.67,0,.060,.060],[.085,.60,0,.004,.004]],(t,n)=>C.squirrel.clone().lerp(C.squirrelDark,smooth(.05,.95,n.y)*.29).lerp(C.cream,smooth(.69,1,t)*.18),20,30);
  }
  g.scale.setScalar(kind==='hare'?.98:kind==='squirrel'?.86:kind==='fox'?.94:.96);h.position.y=.03;return{g,h,legs,tail,kind,path,index,head,ears,yaw:null};
 }
 const kinds=['hare','fox','deer','squirrel','hare'];const animals=paths.slice(0,5).map((path,i)=>create(kinds[i],path,i));let previous=NaN;
 function tick(t){
  if(!Number.isFinite(t))return;const dt=Number.isFinite(previous)?Math.max(0,Math.min(.2,t-previous)):1;previous=t;
  for(const a of animals){const speed=a.kind==='deer'?.115:a.kind==='fox'?.155:.19,q=((t*speed+a.index*.41)%4+4)%4,forward=q<2,inPath=forward?q:4-q,j=Math.min(1,Math.floor(inPath)),u=inPath-j,[x,z]=a.path[j],[X,Z]=a.path[j+1];
   a.g.position.set(x+(X-x)*u,0,z+(Z-z)*u);const yaw=-Math.atan2((Z-z)*(forward?1:-1),(X-x)*(forward?1:-1));if(a.yaw===null)a.yaw=yaw;else a.yaw+=Math.atan2(Math.sin(yaw-a.yaw),Math.cos(yaw-a.yaw))*Math.min(1,dt*8);a.g.rotation.y=a.yaw;
   const hop=a.kind==='hare'||a.kind==='squirrel',gait=t*(a.kind==='deer'?5:a.kind==='fox'?8:10)+a.index;
   for(let i=0;i<a.legs.length;i++){const l=a.legs[i],phase=gait+(hop?(l.rear?0:Math.PI):((i===0||i===3)?0:Math.PI)),step=Math.sin(phase);l.pivot.rotation.z=step*(hop?.43:a.kind==='deer'?.26:.34);l.knee.rotation.z=Math.max(0,-step)*(hop?.44:.37)*(l.rear?-1:1);}
   a.h.position.y=.03+(hop?Math.max(0,Math.sin(gait))*.10:Math.sin(gait*2)*.012);
   if(a.tail){a.tail.rotation.y=Math.sin(t*3+a.index)*(a.kind==='deer'?.12:.23);a.tail.rotation.z=Math.sin(gait*.5)*(a.kind==='squirrel'?.10:.045);}
   if(a.head)a.head.rotation.z=Math.sin(gait*.5+a.index)*.035;
   for(let i=0;i<a.ears.length;i++)a.ears[i].rotation.y=Math.sin(t*2.35+a.index+i*.8)*.055;
  }
 }
 return{root,tick,count:animals.length};
}
