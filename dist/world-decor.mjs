// Lightweight original stylized scenery. All meshes are decorative; no new
// hit targets, navigation, money or server operations are introduced.
import * as T from './vendor/three/three.module.min.mjs';
import {villagePlan,developmentPlan} from './world-development.mjs?v=2414';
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
function vehicle(p,P){
 const g=group(p),body=material(0xa9c6c2,.5,.1);
 box(g,1.20,.35,.63,body,0,.36,0);box(g,.63,.36,.57,P.roof,-.07,.65,0);box(g,.047,.22,.46,P.window,.28,.66,0);box(g,.045,.21,.45,P.window,-.41,.66,0);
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
export function makeVillage(parent,city,winter,grade=0){
 const root=group(parent),P=palette(winter),plan=villagePlan(city,grade),r=plan.road;
 let range=r.right-r.left;
 if(!plan.capital){
  for(let start=r.left;start<r.right;start+=5){const length=Math.min(5,r.right-start);box(root,length,.045,r.width+.30,P.snow,start+length/2,.027,r.z);box(root,length,.05,r.width,P.asphalt,start+length/2,.05,r.z);}
  if(plan.wet){cyl(root,1.46,1.46,.045,P.snow,r.left,.045,r.z,20);cyl(root,1.29,1.29,.05,P.asphalt,r.left,.071,r.z,20);}
  for(let x=r.left+1;x<r.right-1;x+=2.6)box(root,.86,.009,.055,P.white,x,.081,r.z);
 }
 const smokeMat=material(winter?0xe0e7eb:0xd3dbdb,.95,0,{transparent:true,opacity:.54,depthWrite:false}),smoke=[];
 for(const [houseIndex,h] of plan.houses.entries()){const chimney=cottage(root,h,P,winter);if(houseIndex%3!==0)continue;for(let i=0;i<3;i++){const puff=ball(chimney,.14,smokeMat,0,0,0,1.1,.9,1.0);smoke.push({puff,i,offset:h.x*.08});}}
 const car=vehicle(root,P),birds=[bird(root,P),bird(root,P),bird(root,P)];
 function tick(t,night=0){
  const cycle=(t/23)%1,forward=Math.floor(t/23)%2===0;
  car.g.visible=cycle<.75;
  const u=Math.min(1,cycle/.75),x=forward?r.left-1+(range+2)*u:r.right+1-(range+2)*u;
  if(plan.wet){const q=(t%42)/42;car.g.visible=q<.92;if(q<.42){car.g.position.set(r.right+1-(range+1)*q/.42,.095,r.z-.62);car.g.rotation.y=Math.PI;}else if(q<.50){const a=Math.PI*(q-.42)/.08;car.g.position.set(r.left-.62*Math.sin(a),.095,r.z-.62*Math.cos(a));car.g.rotation.y=Math.PI-a;}else{car.g.position.set(r.left+(range+1)*Math.min(1,(q-.50)/.42),.095,r.z+.62);car.g.rotation.y=0;}}
  else{car.g.position.set(x,.07,r.z+(forward?.62:-.62));car.g.rotation.y=forward?0:Math.PI;}
  for(const w of car.wheels)w.rotation.z=(t*12)*(forward?1:-1);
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
 const svc=group(root,v.service.x,0,v.service.z);
 box(svc,2.38,.05,1.7,k>=3?P.asphalt:k>=2?P.brick:P.sand,0,.045,0);
 for(const x of [-.82,.82])for(const z of [-.60,.60])box(svc,.11,k>=3?1.44:1.06,.11,k>=3?P.steel:P.dark,x,k>=3?.72:.53,z);
 const roof=box(svc,2.0,.13,1.5,k>=3?P.orange:P.wood,0,k>=3?1.48:1.10,0);if(winter)box(svc,1.92,.045,1.42,P.snow,0,roof.position.y+.085,0);
 for(const x of [-.48,0,.48])crate(svc,P,x,.15);
 if(k>=2){
  const park=group(root,v.parking.x,0,v.parking.z);box(park,3.10,.055,2.32,k>=3?P.asphalt:P.brick,0,.052,0);
  for(const x of [-1.02,0,1.02]){box(park,.045,.012,1.92,P.white,x,.088,0);box(park,.68,.085,.12,P.trim,x+.32,.105,-.94);}
  if(k>=3){lantern(park,P,1.42,1.04);lantern(park,P,-1.42,1.04);box(park,2.65,.025,.11,P.orange,0,.091,.93);}
 }
 if(k>=4){
  const annex=group(root,v.annex.x,0,v.annex.z);box(annex,2.65,.13,1.95,P.steel,0,.065,0);box(annex,2.35,1.25,1.63,P.cream,0,.73,0);box(annex,2.55,.14,1.85,P.orange,0,1.43,0);
  if(winter)box(annex,2.43,.04,1.73,P.snow,0,1.52,0);
  windowAt(annex,P,-.62,.89,.86,.59,.53);windowAt(annex,P,.62,.89,.86,.59,.53);
  box(annex,.43,.85,.08,P.dark,0,.53,.88);box(annex,2.65,.075,.36,P.steel,0,.10,1.05);
  for(const x of [-1.18,1.18]){box(annex,.30,.31,.30,P.wood,x,.16,1.28);ball(annex,.22,P.grass,x,.41,1.28,1,.85,1);if(winter)ball(annex,.19,P.snow,x,.54,1.28,1,.4,1);}
 }
 if(k>=5){
  const solar=group(root,v.solar.x,0,v.solar.z);for(const x of [-.69,.69]){box(solar,.12,.80,.13,P.steel,x,.4,0);const pane=box(solar,1.16,.07,1.34,P.solar,x,.87,0);pane.rotation.x=-.30;
   for(let j=0;j<3;j++){const line=box(solar,1.12,.015,.025,P.steel,x,.94+Math.sin(.30)*(j-1)*.32,(j-1)*.32);line.rotation.x=-.30;}}
  lantern(solar,P,1.31,.76);
 }
 return {root,plan:v};
}
export function disposeDecor(o){
 if(!o)return;const gs=new Set(),ms=new Set(),ts=new Set();o.traverse(m=>{if(m.geometry)gs.add(m.geometry);if(m.material)for(const v of Array.isArray(m.material)?m.material:[m.material])ms.add(v);if(m.userData.ownedTexture)ts.add(m.userData.ownedTexture);});o.removeFromParent();for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose();
}

// Low-poly, gently animated woodland animals. Decorative only.
export function makeWildlife(parent,paths,winter){
 const root=group(parent),fur={hare:material(winter?0xe9ece9:0xa8a491),fox:material(0xc76c36),deer:material(0x9c7658),squirrel:material(0xb96c42),cream:material(0xf4e4cb),nose:material(0x392c28),antler:material(0x8c7c64)};
 function create(kind,path,index){
  const g=group(root),h=group(g),legs=[],mat=fur[kind];let tail;
  const limb=(x,z,len,r)=>{const pivot=group(h,x,len,z);cyl(pivot,r*.72,r,len,mat,0,-len*.45,0,6);ball(pivot,r,fur.nose,.025,-len*.94,0,1.2,.52,.9);legs.push(pivot);};
  if(kind==='deer'){
   ball(h,.34,mat,0,.68,0,1.38,.83,.58);ball(h,.20,mat,.34,.92,0,.65,1.60,.76);ball(h,.19,mat,.47,1.19,0,1.25,.78,.70);ball(h,.11,fur.cream,.66,1.16,0,1.1,.70,.82);
   for(const z of [-.12,.12]){ball(h,.095,mat,.37,1.36,z,1.0,1.7,.45);ball(h,.036,fur.nose,.54,1.22,z);bar(h,[.43,1.34,z],[.36,1.62,z*1.6],fur.antler,.038);bar(h,[.38,1.49,z*1.3],[.23,1.60,z*1.8],fur.antler,.026);}
   for(const x of [-.26,.27])for(const z of [-.13,.13])limb(x,z,.49,.055);tail=group(h,-.42,.78,0);ball(tail,.12,fur.cream,-.08,.02,0,1.3,.62,.7);
  }else if(kind==='fox'){
   ball(h,.23,mat,0,.39,0,1.58,.85,.67);ball(h,.21,mat,.36,.53,0,1.10,1,.75);ball(h,.13,fur.cream,.52,.49,0,1.35,.72,.90);ball(h,.046,fur.nose,.67,.52,0);
   for(const z of [-.12,.12]){const ear=cyl(h,0,.09,.19,mat,.29,.76,z,4);ear.rotation.z=-.12;ball(h,.035,fur.nose,.42,.59,z);}
   for(const x of [-.26,.25])for(const z of [-.10,.10])limb(x,z,.25,.043);tail=group(h,-.35,.42,0);ball(tail,.16,mat,-.25,0,0,2.1,.86,.75);ball(tail,.115,fur.cream,-.51,0,0,1.2,.96,.8);
  }else{
   const rabbit=kind==='hare';ball(h,rabbit?.22:.18,mat,-.04,.26,0,1.18,1.04,.82);ball(h,.15,mat,.20,.36,0,1,.95,.85);
   for(const z of [-.075,.075]){ball(h,rabbit?.08:.065,mat,.16,.51+(rabbit?.06:0),z,.66,rabbit?2.45:1.24,.52);if(rabbit)ball(h,.041,fur.cream,.19,.56,z,.35,2.3,.5);ball(h,.029,fur.nose,.27,.39,z);}
   ball(h,.035,fur.nose,.34,.32,0);for(const x of [-.15,.17])for(const z of [-.085,.085])limb(x,z,.13,.057);
   tail=group(h,-.25,.30,0);if(rabbit)ball(tail,.10,fur.cream,-.02,0,0,1,1,1);else{ball(tail,.15,mat,-.14,.20,0,.75,2.05,.74);ball(tail,.105,mat,-.02,.37,0,.85,1.25,.8);}
  }
  g.scale.setScalar(kind==='hare'?1.1:kind==='squirrel'?1.2:1);return{g,h,legs,tail,kind,path,index};
 }
 const kinds=['hare','fox','deer','squirrel','hare'];const animals=paths.slice(0,5).map((path,i)=>create(kinds[i],path,i));
 function tick(t){
  for(const a of animals){const speed=a.kind==='deer'?.115:a.kind==='fox'?.155:.19,q=(t*speed+a.index*.41)%4,forward=q<2,inPath=forward?q:4-q,j=Math.min(1,Math.floor(inPath)),u=inPath-j,[x,z]=a.path[j],[X,Z]=a.path[j+1];
   a.g.position.set(x+(X-x)*u,0,z+(Z-z)*u);a.g.rotation.y=-Math.atan2((Z-z)*(forward?1:-1),(X-x)*(forward?1:-1));
   const gait=t*(a.kind==='deer'?5:a.kind==='fox'?8:10)+a.index;
   for(let i=0;i<a.legs.length;i++)a.legs[i].rotation.z=Math.sin(gait+((i===0||i===3)?0:Math.PI))*.34;
   a.h.position.y=a.kind==='hare'||a.kind==='squirrel'?Math.max(0,Math.sin(gait))*.10:Math.sin(gait*2)*.018;
   if(a.tail)a.tail.rotation.y=Math.sin(t*3+a.index)*.24;
  }
 }
 return{root,tick,count:animals.length};
}
