// Original, stylized dairy complex assets. Every building owns its geometry
// and is unlocked only by the real progression/processing state.
import * as T from './vendor/three/three.module.min.mjs';
import {complexPlan} from './complex-plan.mjs?v=2500';
const m=(color,roughness=.74,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
function mesh(p,g,mat,x=0,y=0,z=0){const a=new T.Mesh(g,mat);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;}
const box=(p,w,h,d,mat,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),mat,x,y,z);
const cyl=(p,a,b,h,mat,x=0,y=0,z=0,n=12)=>mesh(p,new T.CylinderGeometry(a,b,h,n),mat,x,y,z);
const ball=(p,r,mat,x,y,z,sx=1,sy=1,sz=1)=>{const a=mesh(p,new T.SphereGeometry(r,12,8),mat,x,y,z);a.scale.set(sx,sy,sz);return a;};
function rounded(p,w,h,d,r,mat,x=0,y=0,z=0){
 r=Math.min(r,w*.18,h*.18,d*.23);const bevel=r*.24,a=w*.5-bevel,b=h*.5-bevel,q=Math.min(r-bevel,a*.8,b*.8),s=new T.Shape();
 s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:d-bevel*2,steps:1,curveSegments:4,bevelEnabled:bevel>.001,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});geo.translate(0,0,-(d-bevel*2)/2);
 return mesh(p,geo,mat,x,y,z);
}
function pipe(p,pts,r,mat){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),12,r,7,false),mat);}
function palette(winter){
 const glass=m(0x456875,.29,.12);glass.userData.nightWindow=true;
 const lamp=m(0xf8d595,.38,0,{emissive:0xffbc68,emissiveIntensity:0});lamp.userData.nightLamp=true;
 return{plaster:m(0xf0e4cd),cladding:m(0xb9c8bf),dark:m(0x3f5150),roof:m(0x667f72,.63,.14),roofShade:m(0x475f57,.76,.10),orange:m(0xe85222,.50,.04),orangeDark:m(0xb55027,.66,.07),white:m(0xeee9da),cream:m(0xdac6a7),steel:m(0xa6b8b5,.38,.54),bright:m(0xcfd9d4,.31,.52),black:m(0x38423e),rubber:m(0x414844),concrete:m(0x9a9e90),wood:m(0xb38a5c),woodDark:m(0x76513a),hay:m(0xd6ae68),hayLight:m(0xe2c181),glass,cyan:m(0x89b0b0,.35,.08),lamp,snow:m(winter?0xeff4f5:0xbfc3ad),solar:m(0x355971,.34,.29),solarLine:m(0x819ea2,.55,.18),leaf:m(0x5c8066),paper:m(0xe1ccb1)};
}
function gable(p,P,w,d,h,rise,winter,roof=P.roof){
 const length=Math.hypot(w*.5,rise)+.14,ang=Math.atan2(rise,w*.5);
 const shape=new T.Shape();shape.moveTo(-w*.5,h);shape.lineTo(w*.5,h);shape.lineTo(0,h+rise);shape.closePath();
 for(const side of [-1,1]){
  const face=mesh(p,new T.ShapeGeometry(shape),P.plaster,0,0,side*d*.5);if(side<0)face.rotation.y=Math.PI;
  const panel=rounded(p,length,.11,d+.20,.025,roof,side*w*.25,h+rise*.50,0);panel.rotation.z=-side*ang;
  for(let i=0;i<Math.floor(d/.29)+1;i++){const z=-d*.49+i*d/Math.max(1,Math.floor(d/.29));const rib=box(p,length-.06,.032,.025,P.roofShade,side*w*.25,h+rise*.50+.071,z);rib.rotation.z=panel.rotation.z;}
  if(winter){const cap=rounded(p,length-.065,.040,d+.045,.014,P.snow,side*w*.25,h+rise*.50+.092,0);cap.rotation.z=panel.rotation.z;}
  const eave=box(p,.14,.12,d+.28,P.roofShade,side*(w*.5+.035),h-.015,0);
 }
 rounded(p,.13,.11,d+.28,.02,P.roofShade,0,h+rise+.08,0);
}
function lowRoof(p,P,w,d,h,winter,mat=P.roof){
 rounded(p,w+.18,.115,d+.18,.025,mat,0,h,0);
 if(winter)rounded(p,w+.09,.047,d+.09,.020,P.snow,0,h+.075,0);
 for(const side of [-1,1])box(p,.09,.13,d+.26,P.roofShade,side*(w*.5+.085),h-.02,0);
}
function cellarWall(p,P,w,d,h,winter){
 rounded(p,w,h,d,.06,P.plaster,0,h*.5+.14,0);
 // Durable lower wall strip, real frame stiles and metal cladding seams.
 for(const side of [-1,1]){
  box(p,w,.28,.05,P.cladding,0,.26,side*(d*.5+.016));
  box(p,.06,.28,d,P.cladding,side*(w*.5+.016),.26,0);
  for(const z of [-d*.43,d*.43])rounded(p,.11,h+.09,.11,.015,P.white,side*w*.48,h*.5+.16,z);
  for(let z=-d*.36;z<=d*.37;z+=.29)box(p,.035,h*.75,.028,P.cladding,side*(w*.5+.022),h*.55+.21,z);
 }
}
function window(p,P,x,y,z,w,h){
 rounded(p,w+.14,h+.14,.105,.035,P.white,x,y,z);
 rounded(p,w,h,.12,.028,P.glass,x,y,z+.035);
 box(p,.035,h,.032,P.white,x,y,z+.108);box(p,w,.034,.032,P.white,x,y,z+.108);
 const reflection=box(p,w*.28,.055,.015,P.cyan,x-w*.20,y+h*.21,z+.127);reflection.rotation.z=.14;
}
function roller(p,P,x,y,z,w,h,open=false){
 rounded(p,w+.15,h+.12,.105,.035,P.dark,x,y,z);
 rounded(p,w,h,.12,.018,open?P.black:P.steel,x,y,z+.028);
 const n=Math.max(4,Math.floor(h/.13)),from=open?Math.floor(n*.53):0;
 for(let i=from;i<n;i++)box(p,w-.055,.043,.033,P.bright,x,y-h*.5+h*(i+.55)/n,z+.10);
 for(const side of [-1,1])rounded(p,.063,h+.10,.12,.01,P.steel,x+side*(w*.5+.035),y,z+.10);
}
function door(p,P,x,y,z,w=.45,h=.85){rounded(p,w+.10,h+.09,.095,.023,P.white,x,y,z);rounded(p,w,h,.11,.018,P.dark,x,y,z+.026);window(p,P,x,y+h*.18,z+.08,w*.65,h*.35);box(p,.035,.15,.035,P.bright,x+w*.31,y-.08,z+.13);}
function plaque(parent,P,label,x,y,z,w,h){
 rounded(parent,w+.05,h+.05,.067,.028,P.orangeDark,x,y,z);
 rounded(parent,w,h,.069,.021,P.orange,x,y,z+.026);
 if(typeof document==='undefined')return;
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#E85222';ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff9ed';ctx.font='700 51px Montserrat, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,66,475);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const a=mesh(parent,new T.PlaneGeometry(w-.07,h-.045),new T.MeshBasicMaterial({map:tex}),x,y,z+.067);a.castShadow=false;a.userData.ownedTexture=tex;
}
function crate(p,P,x,y,z,w=.35,d=.30){rounded(p,w,w*.75,d,.021,P.paper,x,y+w*.375,z);for(const q of [-1,1])box(p,w*.94,.028,.018,P.wood,x,y+w*.37+q*w*.23,z+d*.5+.01);box(p,.035,w*.75,.023,P.wood,x,y+w*.375,z+d*.51);}
function pallet(p,P,x,z,w=.82,d=.54){for(const q of [-.30,0,.30])box(p,w*.18,.075,d,P.woodDark,x+q*w,.04,z);for(let i=0;i<5;i++)box(p,w,.044,d*.16,P.wood,x,.10,z+(i-2)*d*.19);}
function tank(p,P,x,z,r=.26,h=.70){
 const root=group(p,x,0,z);for(const a of [-1,1])for(const b of [-1,1])box(root,.055,.14,.055,P.dark,a*r*.58,.07,b*r*.55);
 cyl(root,r,r,h,P.steel,0,.14+h*.5,0,18);ball(root,r,P.bright,0,.14+h,0,1,.29,1);ball(root,r,P.steel,0,.14,0,1,.21,1);
 for(const y of [.23,h+.055]){const ring=mesh(root,new T.TorusGeometry(r*.995,.024,7,22),P.bright,0,y,0);ring.rotation.x=Math.PI/2;}
 cyl(root,.095,.10,.045,P.bright,0,.14+h+r*.30+.02,0,12);
 pipe(root,[[r*.60,.23,r*.68],[r+.04,.20,r*.82],[r+.07,.11,r*.85],[r+.16,.11,r*.85]],.028,P.bright);
 const knob=cyl(root,.055,.055,.025,P.orange,r+.09,.15,r*.85,10);return root;
}
function vent(p,P,x,y,z,w=.50,h=.42){
 rounded(p,w,h,.125,.043,P.dark,x,y,z);rounded(p,w-.06,h-.06,.13,.03,P.steel,x,y,z+.024);
 const center=group(p,x,y,z+.103);const ring=mesh(center,new T.TorusGeometry(Math.min(w,h)*.32,.022,8,18),P.dark);
 for(let i=0;i<4;i++){const f=rounded(center,w*.29,.065,.028,.013,P.roofShade,0,Math.min(w,h)*.13,0);f.rotation.z=i*Math.PI/2;}
 return center;
}
function bollard(p,P,x,z,h=.40){cyl(p,.045,.055,h,P.orange,x,h*.5,z,10);cyl(p,.048,.048,.09,P.white,x,h*.74,z,10);}
function canopy(p,P,x,z,w,d,height,winter,orange=true){
 for(const a of [-1,1])for(const b of [-1,1])rounded(p,.09,height,.09,.016,P.dark,x+a*(w*.5-.07),height*.5,z+b*(d*.5-.07));
 rounded(p,w+.13,.09,d+.12,.025,orange?P.orange:P.roof,x,height+.045,z);
 for(const a of [-1,1])box(p,w+.06,.05,.058,P.white,x,height+.05,z+a*(d*.5+.055));
 if(winter)rounded(p,w+.04,.038,d+.035,.015,P.snow,x,height+.113,z);
}
function base(p,P,w,d){rounded(p,w,.12,d,.11,P.concrete,0,.06,0);rounded(p,w-.13,.035,d-.13,.08,P.cream,0,.129,0);}

// Baked geometry reduces draw calls without instancing (the software fallback
// renders these same indexed buffers). Keep animated meshes and texture labels
// outside the compacted static group.
function bakeStatic(root){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),bins=new Map(),tmp=new T.Vector3(),normal=new T.Matrix3(),mx=new T.Matrix4(),remove=[];
 root.traverse(o=>{if(!o.isMesh||o.material?.map||o.userData.ownedTexture||Array.isArray(o.material)||o.userData.animated)return;const geo=o.geometry,p=geo.attributes.position,n=geo.attributes.normal;if(!p||!n)return;let b=bins.get(o.material);if(!b)bins.set(o.material,b={p:[],n:[],i:[]});
  mx.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(mx);const offset=b.p.length/3;
  for(let i=0;i<p.count;i++){tmp.fromBufferAttribute(p,i).applyMatrix4(mx).toArray(b.p,b.p.length);tmp.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(b.n,b.n.length);}
  if(geo.index)for(let i=0;i<geo.index.count;i++)b.i.push(offset+geo.index.getX(i));else for(let i=0;i<p.count;i++)b.i.push(offset+i);
  remove.push(o);
 });
 for(const o of remove){o.removeFromParent();o.geometry.dispose();}
 for(const [mat,b] of bins){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setIndex(b.i);geo.computeBoundingSphere();mesh(root,geo,mat);}
}
function productGroup(parent,P,id){
 const g=group(parent),orange=P.orange,ink=P.white;
 if(id==='yogurt'){for(let i=0;i<2;i++){const x=(i-.5)*.16;cyl(g,.064,.071,.18,ink,x,.095,0,12);cyl(g,.068,.068,.027,orange,x,.198,0,12);box(g,.078,.073,.018,orange,x,.11,.064);}}
 else if(id==='butter'){for(let i=0;i<2;i++){const x=(i-.5)*.17;rounded(g,.15,.115,.20,.012,m(0xffdf8f),x,.067,0);box(g,.13,.040,.205,P.white,x,.07,0);box(g,.06,.037,.21,orange,x,.07,0);}}
 else{const wedge=new T.Shape();wedge.moveTo(-.15,-.09);wedge.lineTo(.12,-.09);wedge.lineTo(-.05,.10);wedge.closePath();const geo=new T.ExtrudeGeometry(wedge,{depth:.15,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,steps:1});const a=mesh(g,geo,m(0xe6b55b),0,.05,0);a.rotation.x=-Math.PI/2;for(let i=0;i<3;i++)ball(g,.028,m(0xb88b43),-.08+i*.035,.18,.01,.58,.4,.58);}
 g.userData.recipe=id;g.visible=false;return g;
}

function processing(root,O,P,winter){
 const w=O.width,d=O.depth,S=O.stage,staticRoot=group(root),h=1.36+(S-1)*.21,bodyW=w-.32,bodyD=d-.61,body=group(staticRoot,0,0,-.20);
 base(staticRoot,P,w,d);cellarWall(body,P,bodyW,bodyD,h,winter);
 const z=bodyD*.5;const roof=P.roof;gable(body,P,bodyW+.02,bodyD,h+.15,.45+(S-1)*.05,winter,roof);
 const rollW=.76+S*.08,rollX=-bodyW*.23;roller(body,P,rollX,.14+.58,z,rollW,1.08+S*.04);
 const winX=bodyW*.23;window(body,P,winX,h*.59+.20,z+.012,.63+S*.16,.54);
 // Wide orange eave, actual recessed doorway/receiving pad and safety bollards.
 const canopyZ=d*.5-.29;canopy(staticRoot,P,0,canopyZ,w-.38,.48,h*.87,winter,true);
 for(const a of [-1,1])bollard(staticRoot,P,a*(w*.5-.21),d*.5-.09,.43);
 plaque(staticRoot,P,S===1?'ТИАН · ЦЕХ':S===2?'ТИАН · МОЛОЧНЫЙ ЦЕХ':'ТИАН · ПРОИЗВОДСТВО',0,h+.01,z+.10,w*.76,.23);
 // A compact stainless ventilation duct, vent-stack and roof access ladder.
 const rx=bodyW*.29,rz=-bodyD*.25;
 rounded(body,.42,.25,.38,.035,P.steel,rx,h+.45,rz);
 cyl(body,.078,.078,.27,P.steel,rx,h+.67,rz,12);cyl(body,.12,.105,.07,P.dark,rx,h+.84,rz,12);
 for(const a of [-1,1])box(body,.035,.80,.035,P.steel,-bodyW*.5-.025,h*.45+.09,rz+a*.12);
 for(let i=0;i<6;i++)box(body,.04,.027,.29,P.steel,-bodyW*.5-.03,.25+i*.12,rz);
 if(S>=2){for(const x of [-bodyW*.26,0]){const a=rounded(body,.42,.06,.32,.034,P.cyan,x,h+.42,-bodyD*.16);a.rotation.z=.32;}tank(staticRoot,P,bodyW*.38,d*.5-.37,.19,.54);}
 if(S>=3){const upper=group(body,-bodyW*.27,h*.67,-bodyD*.32);rounded(upper,.86,.54,.73,.038,P.cladding,0,.21,0);lowRoof(upper,P,.91,.76,.53,winter,P.roofShade);window(upper,P,0,.23,.38,.56,.25);}
 // Real loading conveyor and short product rack. Products are animated only
 // while there is an actual paid production job in this city.
 const belt=group(staticRoot,-w*.16,.14,d*.5-.31);rounded(belt,.90,.075,.29,.020,P.dark,0,.12,0);
 for(let i=0;i<7;i++){const q=cyl(belt,.036,.036,.265,P.bright,-.38+i*.126,.169,0,10);q.rotation.x=Math.PI/2;}
 for(const x of [-.35,.35])box(belt,.036,.165,.20,P.steel,x,.07,0);
 const productRoot=group(root,-w*.16,.35,d*.5-.31),products=Object.fromEntries(['yogurt','butter','cheese'].map(id=>[id,productGroup(productRoot,P,id)]));
 const moving=group(root,0,0,0),fans=[];
 const rearFan=group(moving,bodyW*.33,.67,-bodyD*.5-.25);rearFan.rotation.y=Math.PI;const f=vent(rearFan,P,0,0,0,.46,.41); // rear grille, fan remains a real rotating object
 fans.push(f);
 const beaconMat=m(0xeaa342,.34,0,{emissive:0xffae35,emissiveIntensity:.07});const beacon=cyl(moving,.069,.076,.10,beaconMat,-w*.35,h*.88+.21,canopyZ,12);
 bakeStatic(staticRoot);
 function tick(now,job,stock){
  const active=job&&Number.isFinite(job.finish)&&now<job.finish,id=job?.id;
  root.userData.processingJob=active?id:null;root.userData.processingReady=Boolean(id&&!active);
  for(const [key,g] of Object.entries(products))g.visible=key===id;
  // A finished batch stays at the end of the belt until collected.
  if(id&&products[id])products[id].position.x=active?-.34+((now*.0015)%1)*.68:.31;
  for(const f of fans)if(active)f.rotation.z=now*.009;
  beaconMat.emissiveIntensity=active?.65+.38*Math.sin(now*.012):id?.24:.07;
 }
 return {target:root,tick};
}

function feedShed(root,O,P,winter){
 const w=O.width,d=O.depth,h=1.30+O.stage*.09,g=group(root);base(g,P,w,d);
 // Purposeful open-front materials depot: a timber frame, raised floor,
 // corrugated blue-green roof and textured-looking stacks of real hay.
 for(const x of [-w*.42,w*.42])for(const z of [-d*.38,d*.38])rounded(g,.12,h,.12,.02,P.woodDark,x,h*.5+.14,z);
 rounded(g,w-.14,h*.69,.075,.025,P.wood,0,h*.41+.14,-d*.41);
 for(let i=0;i<5;i++)box(g,w-.18,.032,.028,P.woodDark,0,.24+i*.16,-d*.36);
 for(const side of [-1,1]){box(g,.075,h*.52,d*.78,P.wood,side*w*.46,h*.36+.14,0);for(let z=-d*.32;z<d*.36;z+=.19)box(g,.032,h*.52,.034,P.woodDark,side*w*.49,h*.36+.14,z);}
 lowRoof(g,P,w,d,h+.16,winter);
 for(let i=0;i<3;i++){const x=-w*.29+i*.36,y=.14+(i===1?.37:0);rounded(g,.52,.33,.41,.075,i===1?P.hayLight:P.hay,x,y+.17,-.17);
  for(const q of [-.13,.13]){box(g,.025,.34,.43,P.woodDark,x+q,y+.17,-.17);for(let j=0;j<4;j++)box(g,.33,.016,.018,P.hayLight,x-.04,y+.07+j*.066,.048);}}
 pallet(g,P,w*.28,.20,.48,.42);crate(g,P,w*.28,.13,.20,.35,.30);
 plaque(g,P,'КОРМА',0,h+.015,d*.48,w*.52,.20);bakeStatic(g);
}
function supplies(root,O,P,winter){
 const g=group(root),w=O.width,d=O.depth,h=1.47,body=group(g,0,0,-.15),D=d-.37;
 base(g,P,w,d);cellarWall(body,P,w-.23,D,h,winter);lowRoof(body,P,w-.09,D+.05,h+.16,winter,P.roofShade);
 const z=D*.5;
 roller(body,P,-w*.22,.70,z,.92,1.16,true);roller(body,P,w*.20,.70,z,.94,1.18,false);
 for(const x of [-w*.28,-w*.09]){pallet(g,P,x,d*.5-.38,.40,.45);crate(g,P,x,.14,d*.5-.38,.32,.29);if(x<-.5)crate(g,P,x,.39,d*.5-.39,.25,.25);}
 // Sheltered dock and roof rain pipe distinguish the store from a dwelling.
 canopy(g,P,0,d*.5-.26,w-.25,.49,1.34,winter,true);
 for(const a of [-1,1]){bollard(g,P,a*w*.40,d*.5-.10);pipe(g,[[a*w*.40,1.59,-d*.34],[a*w*.47,1.48,-d*.34],[a*w*.47,.25,-d*.34]],.032,P.steel);}
 plaque(g,P,'СКЛАД ТИАН',0,1.52,z+.10,w*.67,.22);
 bakeStatic(g);
}
function coldStorage(root,O,P,winter){
 const g=group(root),w=O.width,d=O.depth,h=1.48,body=group(g,-.30,0,-.15),W=w-1.10,D=d-.37;
 base(g,P,w,d);cellarWall(body,P,W,D,h,winter);lowRoof(body,P,W+.04,D,h+.16,winter);
 const z=D*.5;roller(body,P,-W*.15,.74,z,1.05,1.23,false);door(body,P,W*.34,.62,z,.40,.90);
 for(let i=0;i<3;i++){const x=-W*.36+i*.36;box(body,.28,.24,.055,P.dark,x,h-.02,z+.03);for(let y=0;y<4;y++)box(body,.25,.024,.036,P.steel,x,h-.11+y*.055,z+.071);}
 // Separate stainless tanks and visible cold-chain pipe assembly.
 if(O.kind==='cold'){tank(g,P,w*.37,-d*.24,.34,.91);tank(g,P,w*.37,d*.10,.29,.73);pipe(g,[[w*.37,.88,d*.10],[w*.32,1.17,d*.02],[w*.18,1.17,-d*.14],[w*.18,.76,-d*.18]],.044,P.bright);}
 else{rounded(g,.65,.82,.59,.045,P.cladding,w*.36,.54,-d*.02);for(let i=0;i<5;i++)box(g,.55,.04,.024,P.dark,w*.36,.32+i*.105,d*.27);}
 plaque(g,P,O.kind==='cold'?'ХОЛОДНЫЙ СКЛАД':'СЕРВИС',-.30,1.47,z+.10,W*.76,.23);
 for(const x of [-1.25,.25])bollard(g,P,x,d*.5-.11);bakeStatic(g);
}
function dispatchHall(root,O,P,winter){
 const g=group(root),w=O.width,d=O.depth,h=1.56;
 base(g,P,w,d);const body=group(g,0,0,-.43),D=d-.89;cellarWall(body,P,w-.28,D,h,winter);lowRoof(body,P,w-.12,D,h+.16,winter);
 roller(body,P,-w*.18,.72,D*.5,1.05,1.25,true);roller(body,P,w*.20,.72,D*.5,.92,1.25,false);
 canopy(g,P,0,d*.5-.41,w-.16,.84,1.34,winter);for(const x of [-w*.41,w*.41])bollard(g,P,x,d*.5-.14,.51);
 const positions=[[-.55,.61],[.06,.64],[.58,.62]];for(let i=0;i<positions.length;i++){const [x,z]=positions[i];pallet(g,P,x,z,.49,.44);crate(g,P,x,.14,z,.32,.27);if(i===0)crate(g,P,x,.37,z,.27,.25);}
 plaque(g,P,'ОТГРУЗКА',0,1.48,D*.5-.40,w*.57,.21);
 // Recessed loading bay stripes and wheel stops, not a fake parked vehicle.
 for(const x of [-w*.34,w*.34])box(g,.058,.022,.65,P.orange,x,.158,d*.25);
 bakeStatic(g);
}
function utility(root,O,P,winter){
 const g=group(root),w=O.width,d=O.depth;base(g,P,w,d);
 const rack=group(g,0,.98,-.25);rack.rotation.x=-.24;
 for(const x of [-w*.37,w*.37])for(const z of [-.53,.39])rounded(g,.09,1.03,.09,.013,P.dark,x,.58,z);
 rounded(rack,w-.20,.095,1.31,.023,P.steel,0,.05,0);
 rounded(rack,w-.30,.062,1.23,.019,P.solar,0,.115,0);
 for(let i=1;i<5;i++)box(rack,.025,.023,1.22,P.solarLine,(i/5-.5)*(w-.30),.153,0);
 for(let i=1;i<4;i++)box(rack,w-.30,.019,.018,P.solarLine,0,.153,(i/4-.5)*1.23);
 rounded(g,.67,.67,.45,.04,P.cladding,-w*.24,.48,d*.30);
 box(g,.45,.22,.025,P.dark,-w*.24,.56,d*.30+.24);box(g,.035,.14,.024,P.steel,-w*.24+.21,.42,d*.30+.25);
 tank(g,P,w*.28,d*.30,.23,.63);pipe(g,[[w*.28,.50,d*.30],[w*.17,.58,d*.36],[.18,.58,d*.36],[.18,.16,d*.36]],.035,P.bright);
 plaque(g,P,'ЭНЕРГИЯ',0,.67,d*.5-.12,.82,.18);bakeStatic(g);
}

export function makeComplex(parent,levels,bounds,city,winter,stage){
 const plan=complexPlan(levels,bounds,stage),root=group(parent),targets=[],ticks=[];
 root.userData.asset='production-complex';root.userData.stage=plan.grade;
 for(const o of plan.modules){const model=group(root,o.x,0,o.z);model.userData.asset=o.id;
  if(o.id==='processing'){model.userData.action='processing';const p=processing(model,o,palette(winter),winter);targets.push(p.target);ticks.push(p.tick);}
  else if(o.id==='feed-shed')feedShed(model,o,palette(winter),winter);
  else if(o.id==='supplies'){supplies(model,o,palette(winter),winter);model.userData.action='catalog';targets.push(model);}
  else if(o.id==='cold-storage'){coldStorage(model,o,palette(winter),winter);if(o.kind==='cold'){model.userData.action='cooling';targets.push(model);}}
  else if(o.id==='dispatch-hall'){dispatchHall(model,o,palette(winter),winter);if(levels.cooler>0){model.userData.action='logistics';targets.push(model);}}
  else if(o.id==='utility')utility(model,o,palette(winter),winter);
 }
 return {root,plan,targets,tick(now,job,stock){for(const f of ticks)f(now,job,stock);}};
}
