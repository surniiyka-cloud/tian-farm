import * as T from './vendor/three/three.module.min.mjs';
const m=(color,metalness=0,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness});
const paint={body:m(0x263c43,.45,.28),roof:m(0x1d3039,.4,.32),glass:m(0x6a9ca9,.28,.21),tint:m(0x3c5962,.20,.2),chrome:m(0xb4c7c7,.8,.25),rubber:m(0x282c2e),red:m(0xd05e49),light:m(0xffedc4),dark:m(0x1c272c),orange:m(0xe85222)};
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
function mesh(p,g,mat,x=0,y=0,z=0){const a=new T.Mesh(g,mat);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;}
const box=(p,w,h,d,mat,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),mat,x,y,z);
const ell=(p,r,mat,x,y,z,sx,sy,sz)=>{const a=mesh(p,new T.SphereGeometry(r,16,10),mat,x,y,z);a.scale.set(sx,sy,sz);return a;};
function sideShape(p,points,width,mat){const shape=new T.Shape();points.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();const a=mesh(p,new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:2,steps:1}),mat,width/2,0,0);a.rotation.y=-Math.PI/2;return a;}
export function makeClientCar(parent){
 const root=group(parent);root.userData.action='contract';const body=group(root);
 // Compact business-class sedan, front points along +Z.
 sideShape(body,[[-1.16,.22],[-1.19,.47],[-.9,.61],[.67,.61],[1.13,.48],[1.20,.31],[1.04,.21]],.92,paint.body);
 sideShape(body,[[-.70,.57],[-.43,.93],[.26,.94],[.70,.60]],.78,paint.roof);
 for(const side of [-1,1]){
  const x=side*.45;const win=sideShape(body,[[-.57,.62],[-.37,.87],[.23,.87],[.55,.62]],.014,paint.glass);win.position.x=x;
  box(body,.025,.27,.055,paint.dark,x,.75,-.08);
  for(const z of [-.40,.25])box(body,.035,.035,.13,paint.chrome,side*.48,.54,z);
  box(body,.025,.025,1.66,paint.chrome,side*.48,.43,0);
  ell(body,.12,paint.body,side*.59,.68,.44,.72,.44,.64);
  box(body,.19,.085,.064,paint.light,side*.32,.44,1.15);box(body,.18,.075,.05,paint.red,side*.32,.45,-1.16);
 }
 const windshield=box(body,.72,.035,.37,paint.glass,0,.79,.41);windshield.rotation.x=.69;const rear=box(body,.72,.035,.31,paint.tint,0,.79,-.49);rear.rotation.x=-.69;
 box(body,.42,.13,.055,paint.chrome,0,.34,1.20);for(let i=0;i<5;i++)box(body,.40,.012,.02,paint.dark,0,.30+i*.022,1.235);box(body,.23,.09,.025,paint.light,0,.23,1.24);box(body,.23,.085,.025,paint.light,0,.28,-1.22);
 box(body,.72,.040,.07,paint.chrome,0,.26,-1.17);box(body,.25,.035,.09,paint.orange,0,.51,1.10);
 const wheels=[];for(const x of [-.49,.49])for(const z of [-.73,.72]){const g=group(root,x,.235,z),tire=mesh(g,new T.CylinderGeometry(.235,.235,.13,18),paint.rubber);tire.rotation.z=Math.PI/2;const hub=mesh(g,new T.CylinderGeometry(.125,.125,.02,12),paint.chrome,Math.sign(x)*.075,0,0);hub.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const spoke=box(g,.018,.21,.03,paint.chrome,Math.sign(x)*.089,0,0);spoke.rotation.x=i*Math.PI/5;}wheels.push(g);}
 return{root,body,wheels};
}
export function rollClientCar(car,distance){for(const w of car.wheels)w.rotation.x+=distance/.235;}
