import * as T from './vendor/three/three.module.min.mjs';
import {makeMilkTruck,rollMilkTruck} from './milk-truck.mjs?v=2419';
// Original small urban milk van, refrigerated shop truck and the already
// approved detailed stainless tanker. All point +Z and have real wheel pivots.
const mat=(color,roughness=.55,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const M={black:mat(0x293438,.68),rubber:mat(0x242b2c,.84),steel:mat(0xb9c6c6,.35,.72),trim:mat(0xdae2dc,.37,.38),glass:mat(0x628f9d,.23,.22,{side:T.DoubleSide}),darkGlass:mat(0x3e5e68,.25,.13,{side:T.DoubleSide}),headlight:mat(0xfff0cc,.3,0,{emissive:0xffe6aa,emissiveIntensity:.24}),red:mat(0xc34c3b,.39,0,{emissive:0x9e3529,emissiveIntensity:.18}),amber:mat(0xeaa04a,.44),darkSteel:mat(0x63767b,.47,.45),cream:mat(0xf8f2e8,.42),van:mat(0xe9d2a7,.45,.05),vanAccent:mat(0xb37839,.43,.06),shop:mat(0xe7eeea,.41,.09),shopAccent:mat(0x40846a,.38,.07),cargo:mat(0xdfe7e2,.55,.08),cabin:mat(0x8d9996,.65)};
const grp=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
const mesh=(p,g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;};
const unit=new T.BoxGeometry(1,1,1),cyls=new Map(),rounded=new Map();
const box=(p,w,h,d,m,x,y,z)=>{const a=mesh(p,unit,m,x,y,z);a.scale.set(w,h,d);return a;};
function cyl(p,r1,r2,h,m,x,y,z,n=24){const k=[r1,r2,h,n].join(':');if(!cyls.has(k))cyls.set(k,new T.CylinderGeometry(r1,r2,h,n));return mesh(p,cyls.get(k),m,x,y,z);}
function rod(p,a,b,m,r=.012){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=cyl(p,r,r,v.length(),m,0,0,0,10);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
function rb(p,w,h,d,r,m,x,y,z){
 const k=[w,h,d,r].join(':');if(!rounded.has(k)){const bevel=Math.min(.025,d*.18,r*.30),a=w*.5-bevel,b=h*.5-bevel,c=Math.max(.002,Math.min(r-bevel,a*.8,b*.8)),s=new T.Shape();
 s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.quadraticCurveTo(a,-b,a,-b+c);s.lineTo(a,b-c);s.quadraticCurveTo(a,b,a-c,b);s.lineTo(-a+c,b);s.quadraticCurveTo(-a,b,-a,b-c);s.lineTo(-a,-b+c);s.quadraticCurveTo(-a,-b,-a+c,-b);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d-bevel*2,steps:1,curveSegments:5,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});g.translate(0,0,-(d-bevel*2)/2);rounded.set(k,g);}
 return mesh(p,rounded.get(k),m,x,y,z);
}
function profile(p,pts,width,m,x=0){
 const s=new T.Shape(),N=pts.length,corner=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),f=Math.min(.20,.10/Math.max(.001,d));return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];};
 for(let i=0;i<N;i++){const a=pts[i],before=corner(a,pts[(i+N-1)%N]),after=corner(a,pts[(i+1)%N]);if(i===0)s.moveTo(...before);else s.lineTo(...before);s.quadraticCurveTo(...a,...after);}s.closePath();
 const bevel=Math.min(.035,width*.2),g=new T.ExtrudeGeometry(s,{depth:Math.max(.002,width-2*bevel),steps:1,curveSegments:8,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});const o=mesh(p,g,m,x+width/2-bevel);o.rotation.y=-Math.PI/2;return o;
}
function panel(p,a,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return mesh(p,g,m);}
// Batch static meshes by material; articulated door and wheel groups stay
// separate. This keeps the visitor fleet within mobile draw-call budgets.
function compact(g){
 const batches=new Map();for(const o of g.children){if(!o.isMesh||Array.isArray(o.material)||!o.geometry.attributes.normal)continue;const k=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow;const list=batches.get(k)||[];list.push(o);batches.set(k,list);}
 for(const list of batches.values()){if(list.length<2)continue;const pos=[],norm=[],uv=[],ix=[],parts=[];let offset=0;for(const o of list){o.updateMatrix();const q=o.geometry.clone().applyMatrix4(o.matrix),a=q.attributes,p=a.position,n=a.normal,u=a.uv;parts.push(q);for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(u?u.getX(i):0,u?u.getY(i):0);}if(q.index){for(let i=0;i<q.index.count;i++)ix.push(q.index.getX(i)+offset);}else for(let i=0;i<p.count;i++)ix.push(i+offset);offset+=p.count;}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeBoundingSphere();const result=mesh(g,geo,list[0].material);result.castShadow=list[0].castShadow;result.receiveShadow=list[0].receiveShadow;for(const o of list)g.remove(o);for(const q of parts)q.dispose();}
}
const wheelGeo=new T.TorusGeometry(.193,.041,10,26);
function wheel(p,x,z,r){
 const side=Math.sign(x),g=grp(p,x,r,z);g.userData.radius=r;
 const t=cyl(g,r,r,.145,M.rubber,0,0,0,26);t.rotation.z=Math.PI/2;const shoulder=cyl(g,r*.93,r*.93,.027,M.black,side*.08,0,0,26);shoulder.rotation.z=Math.PI/2;
 const ring=mesh(g,wheelGeo,M.rubber,side*.10,0,0);ring.rotation.y=Math.PI/2;ring.scale.setScalar(r/.235);
 const rim=cyl(g,r*.61,r*.61,.032,M.steel,side*.105,0,0,22);rim.rotation.z=Math.PI/2;const hub=cyl(g,r*.27,r*.27,.038,M.darkSteel,side*.126,0,0,15);hub.rotation.z=Math.PI/2;
 for(let i=0;i<5;i++){const a=i*2*Math.PI/5,o=box(g,.018,r*.36,.024,M.trim,side*.127,Math.sin(a)*r*.42,Math.cos(a)*r*.42);o.rotation.x=-a;const bolt=cyl(g,.012,.012,.013,M.trim,side*.15,Math.sin(a)*r*.15,Math.cos(a)*r*.15,8);bolt.rotation.z=Math.PI/2;}
 return g;
}
function fender(p,q,z,r,w){const o=mesh(p,new T.TorusGeometry(r+.037,.026,8,22,Math.PI),M.black,q*w,.29,z);o.rotation.y=Math.PI/2;o.scale.z=1.08;}
// Metal milk cans feature a real curved shoulders/body and rounded handle.
const canShape=new T.LatheGeometry([[0,-.17],[.105,-.17],[.123,-.145],[.126,.075],[.118,.11],[.088,.145],[.082,.175],[0,.175]].map(v=>new T.Vector2(...v)),24);
export function makeOrderCans(parent,count=2){
 const g=grp(parent);for(let i=0;i<count;i++){const c=grp(g,(i-(count-1)/2)*.29,0,0);mesh(c,canShape,M.steel,0,.175,0);cyl(c,.091,.091,.028,M.trim,0,.365,0);const h=mesh(c,new T.TorusGeometry(.078,.012,8,18,Math.PI),M.darkSteel,0,.385,0);h.rotation.z=0;h.rotation.y=i*.26;const ring=cyl(c,.127,.127,.018,M.darkSteel,0,.061,0);for(const q of [-1,1])rod(c,[q*.105,.25,-.055],[q*.105,.25,.055],M.darkSteel,.014);}
 return g;
}
let brandMap=null;
function brandDecal(p,q,x,y,z,w,h){
 if(typeof document==='undefined')return;
 if(!brandMap){const map=new T.TextureLoader().load('./brand/logo-color.svg');map.colorSpace=T.SRGBColorSpace;brandMap=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}
 const o=mesh(p,new T.PlaneGeometry(w,h),brandMap,x,y,z);o.rotation.y=q*Math.PI/2;o.castShadow=false;
}
function rearDoors(p,width,y,height,rear,body,accent){
 const doorWidth=width/2-.022,doors=[];
 for(const q of [-1,1]){
  const h=grp(p,q*(width/2-.02),y,rear),center=-q*doorWidth/2;
  rb(h,doorWidth,height,.063,.045,body,center,0,0);rb(h,doorWidth-.10,height-.12,.022,.035,accent,center,-.025,-.041);
  rb(h,doorWidth-.145,height-.19,.022,.035,body,center,-.025,-.055);
  const x=-q*(doorWidth-.10);rb(h,.025,.34,.026,.008,M.darkSteel,x,0,-.058);
  rb(h,.085,.039,.028,.011,M.steel,x+q*.029,.04,-.075);
  for(const yy of [-height*.32,height*.32])rb(h,.055,.09,.04,.015,M.steel,-q*.025,yy,-.05);
  doors.push({h,q});
 }
 return doors;
}
function compactBuyer(parent,kind){
 const van=kind==='van',bodyMat=van?M.van:M.shop,accent=van?M.vanAccent:M.shopAccent,root=grp(parent),body=grp(root),w=van?.58:.62,front=van?1.40:1.55,back=van?-1.40:-1.73,r=van?.24:.28;
 root.userData.vehicle=kind;root.userData.front='+Z';root.userData.action='board-pickup';
 // Wheelbase/chassis and molded aerodynamic cabin shell.
 rb(body,w*1.72,.17,front-back-.16,.045,M.black,0,.34,(front+back)/2);
 const cabPts=van?[[back,.28],[back,.72],[-1.28,1.39],[.37,1.42],[.79,1.28],[1.10,.88],[front,.75],[front,.38],[1.25,.25]]:[[.02,.30],[.05,1.44],[.79,1.50],[1.20,1.23],[1.43,.97],[front,.78],[front,.39],[1.43,.28]];
 profile(body,cabPts,2*w,bodyMat);
 const zLeft=van?.28:.12,zRight=van?.91:1.17,yLow=van?.92:.98,yHigh=van?1.28:1.38;
 for(const q of [-1,1]){
  const x=q*(w+.006);profile(body,[[zLeft,yLow],[zLeft,yHigh],[van?.61:.79,yHigh],[zRight,yLow]],.027,M.black,x);
  profile(body,[[zLeft+.045,yLow+.035],[zLeft+.045,yHigh-.045],[van?.59:.77,yHigh-.045],[zRight-.052,yLow+.035]],.030,M.glass,q*(w+.017));
  rod(body,[x,yLow-.035,zLeft],[x,.43,zLeft],M.darkSteel,.007);rod(body,[x,.43,zLeft],[x,.43,zRight+.055],M.darkSteel,.007);
  rb(body,.027,.037,.13,.011,M.steel,q*(w+.027),yLow-.10,zLeft+.13);
  rod(body,[q*w,yHigh-.16,zRight],[q*(w+.16),yHigh-.14,zRight+.055],M.black,.015);rb(body,.11,.14,.065,.028,M.black,q*(w+.16),yHigh-.12,zRight+.055);rb(body,.085,.108,.015,.025,M.glass,q*(w+.16),yHigh-.12,zRight+.015);
  rb(body,.16,.12,.064,.03,M.headlight,q*w*.72,.70,front+.027);
  rb(body,.10,.045,.04,.01,M.amber,q*w*.70,.56,front+.036);
 }
 panel(body,[[-w*.91,.86,van?1.11:1.44],[w*.91,.86,van?1.11:1.44],[w*.82,van?1.29:1.41,van?.75:.85],[-w*.82,van?1.29:1.41,van?.75:.85]],M.black);
 panel(body,[[-w*.84,.895,van?1.09:1.41],[w*.84,.895,van?1.09:1.41],[w*.76,van?1.255:1.37,van?.78:.90],[-w*.76,van?1.255:1.37,van?.78:.90]],M.glass);
 for(const q of [-1,1])rod(body,[q*.16,.91,van?1.10:1.42],[q*.34,1.14,van?.90:1.14],M.black,.010);
 rb(body,w*1.3,.16,.052,.04,M.black,0,.66,front+.055);for(let i=0;i<5;i++)rb(body,w*1.14,.013,.028,.004,M.steel,0,.603+i*.027,front+.087);
 rb(body,w*1.98,.14,.13,.042,M.darkSteel,0,.42,front+.044);rb(body,.24,.069,.027,.012,M.cream,0,.435,front+.125);rb(body,.33,.045,.048,.012,accent,0,.81,front+.035);
 let cargoWidth=van?1.09:1.30,cargoY=van?.88:1.03,cargoH=van?.91:1.24,rear=back-.028;
 if(van){
  // Dark cargo doorway and rounded rear glazing, surrounded by the body shell.
  rb(body,cargoWidth-.08,cargoH-.075,.024,.05,M.black,0,cargoY,rear+.006);
  for(const q of [-1,1]){rb(body,.020,.10,1.05,.011,accent,q*(w+.027),.65,-.67);brandDecal(body,q,q*(w+.040),1.01,-.65,.76,.29);}
 }else{
  const rearLen=1.71,mid=-.82,bottom=.46,top=1.69;
  // Actual open-ended refrigerated box: rounded walls, floor, roof and rear
  // hinges rather than painting cargo onto a solid block.
  rb(body,cargoWidth,.085,rearLen,.025,M.cargo,0,bottom,mid);
  rb(body,cargoWidth,.10,rearLen,.03,M.cargo,0,top,mid);
  rb(body,cargoWidth,top-bottom,.07,.03,M.cargo,0,cargoY,.04);
  for(const q of [-1,1]){
   const x=q*(cargoWidth/2-.027),wall=rb(body,.064,top-bottom,rearLen,.028,M.cargo,x,cargoY,mid);
   rb(body,.026,.10,rearLen-.07,.012,accent,q*(cargoWidth/2+.011),.71,mid);
   for(const yy of [.60,1.55])rb(body,.025,.035,rearLen-.09,.009,M.steel,q*(cargoWidth/2+.014),yy,mid);
   brandDecal(body,q,q*(cargoWidth/2+.026),1.17,mid,1.05,.36);
  }
  rb(body,.60,.24,.12,.044,M.trim,0,1.52,.11);for(let i=0;i<7;i++)rb(body,.45,.015,.024,.004,M.darkSteel,0,1.44+i*.025,.18);
 }
 const doors=rearDoors(body,cargoWidth,cargoY,cargoH,rear,bodyMat,accent),cargo=makeOrderCans(body,2);cargo.position.set(0,van?.44:.51,rear+.12);cargo.visible=false;
 for(const q of [-1,1]){rb(body,.14,.13,.055,.025,M.red,q*(cargoWidth/2-.04),.48,rear-.025);rb(body,.082,.038,.03,.008,M.amber,q*(cargoWidth/2-.04),.40,rear-.047);}
 rb(body,cargoWidth+.07,.11,.12,.024,M.darkSteel,0,.32,rear+.02);
 const wheels=[],wheelbase=van?[-.82,.91]:[-1.02,1.02];for(const z of wheelbase){const ax=cyl(body,.046,.046,w*2.15,M.darkSteel,0,r,z,14);ax.rotation.z=Math.PI/2;for(const q of [-1,1]){wheels.push(wheel(root,q*(w+.012),z,r));fender(body,q,z,r,w+.017);}}
 compact(body);for(const w of wheels)compact(w);for(const d of doors)compact(d.h);return{root,body,wheels,doors,cargo,kind,scale:van?.90:.84};
}
export function makeBuyerVehicle(parent,kind){
 if(kind==='tanker'){const car=makeMilkTruck(parent);car.kind='tanker';car.scale=.68;car.root.userData.action='board-pickup';return car;}
 return compactBuyer(parent,kind==='box'?'box':'van');
}
export function setBuyerLoad(car,open,loaded){if(!car)return;for(const d of car.doors||[])d.h.rotation.y=-d.q*Math.PI*.53*Math.max(0,Math.min(1,open));if(car.cargo)car.cargo.visible=!!loaded;}
export function rollBuyerVehicle(car,distance){if(!car||!Number.isFinite(distance))return;if(car.kind==='tanker'){rollMilkTruck(car,distance);return;}for(const w of car.wheels)w.rotation.x+=distance/(w.userData.radius||.24);}
