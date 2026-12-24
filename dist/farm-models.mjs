import * as T from './vendor/three/three.module.min.mjs';
import {staffMembers} from './staff-city.mjs?v=241';
import {darkFur,lightFur,furTileSize} from './cow-fur.mjs?v=241';
// Original rounded 3D calf and worker models, designed around the supplied
// visual passports. The limbs are articulated and animated in world space.
const mat=(color,roughness=.72,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const colors={cream:mat(0xf8f8f6),brown:mat(0x242526),muzzle:mat(0xe4a394),inner:mat(0xa66c63),hoof:mat(0x303133),eye:mat(0x30231d,.3),white:mat(0xfffbf4,.35),nostril:mat(0x9b6155),tag:mat(0xe6b137),orange:mat(0xe85222),gold:mat(0xe9b84d),steel:mat(0xb9c5c6,.35,.55),jacket:mat(0x39684f),trouser:mat(0x40525e),boot:mat(0x3c3935),skin:mat(0xd8a17e),hair:mat(0x6a4835)};
const sphere=new T.SphereGeometry(1,20,14),smallSphere=new T.SphereGeometry(1,12,8),coat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.79});
function mesh(g,geometry,material,x,y,z,sx=1,sy=1,sz=1){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function ball(g,m,x,y,z,sx,sy,sz,small=false){return mesh(g,small?smallSphere:sphere,m,x,y,z,sx,sy,sz);}
function grp(g,x=0,y=0,z=0){const n=new T.Group();n.position.set(x,y,z);g.add(n);return n;}
const tubeGeo=new T.CylinderGeometry(1,1,1,12),cube=new T.BoxGeometry(1,1,1);
function cyl(g,m,x,y,z,r,h,r2=r){return mesh(g,tubeGeo,m,x,y,z,r,h,r2);}
function box(g,m,x,y,z,w,h,d){return mesh(g,cube,m,x,y,z,w,h,d);}
// A shaped dairy-cow surface, rather than stacked ellipsoids. Cross sections
// describe the croup, loin, rib cage, shoulder and brisket independently.
function sculpt(profile,axis='z',paint=null,radial=32,steps=42){
 const spline=new T.CatmullRomCurve3(profile.map(([p,center,width,height])=>new T.Vector3(p,center,width))),heights=new T.CatmullRomCurve3(profile.map(([p,c,w,h])=>new T.Vector3(p,h,0)));
 const verts=[],colorsArr=[],indices=[],uv=[];for(let i=0;i<=steps;i++){const t=i/steps,{x:p,y:center,z:width}=spline.getPoint(t),height=Math.max(.002,heights.getPoint(t).y);for(let j=0;j<=radial;j++){const a=j/radial*2*Math.PI,x=Math.sin(a)*Math.max(.002,width),y=Math.cos(a)*height;const v=axis==='z'?[x,center+y,p]:[x,p,center+y];verts.push(...v);uv.push(j/radial,i/steps);if(paint){const c=paint(...v);colorsArr.push(c.r,c.g,c.b);}if(i<steps&&j<radial){const n=i*(radial+1)+j,k=n+radial+1;indices.push(n,k,n+1,n+1,k,k+1);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(paint)g.setAttribute('color',new T.Float32BufferAttribute(colorsArr,3));g.setIndex(indices);g.computeVertexNormals(); // ensure outward normals, irrespective of axis
 const pos=g.attributes.position,n=g.attributes.normal;const sample=Math.floor(steps/2)*(radial+1);if(axis==='z'?n.getY(sample)<0:n.getZ(sample)<0){for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];g.setIndex(indices);g.computeVertexNormals();}return g;
}
const darkCoat=new T.Color(0x292a2b),lightCoat=new T.Color(0xf4f1eb);
const darkLeather=mat(0x34362e,.85),greenLeather=mat(0x4b7434,.78),orangeLeather=mat(0xd76b28,.76),creamCloth=mat(0xeee0bf,.9),darkCloth=mat(0x5e6250,.9),oliveCloth=mat(0x597948,.86),trimGreen=mat(0x507e3d,.78),trimOrange=mat(0xe47c30,.78),brass=mat(0xdba94e,.42,.35),buckleMat=mat(0x9c9789,.46,.55);
const tagGreen=mat(0x68a62e,.65),fur=mat(0xf1eee8,.84),brownBlack=mat(0x292a2b,.83),pink=mat(0xe8a08a,.50),lip=mat(0xb97763,.68),nostrilMat=mat(0x713a2e,.63),hoofMat=mat(0x433a32,.82),soleMat=mat(0x342c28,.85),iris=mat(0x785238,.33),pupil=mat(0x211711,.25),eyeRim=mat(0x483328,.69),earInner=mat(0x775548,.87);
function shaped(g,profile,material,axis='y'){return mesh(g,sculpt(profile,axis,null,20,22),material,0,0,0);}
function curvedTube(g,pts,r,m,steps=20){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return mesh(g,new T.TubeGeometry(curve,steps,r,8,false),m,0,0,0);}
// The approved cow has a long adult dairy silhouette: raised withers, a deep
// rib cage and brisket, defined haunches, tapering neck, and a long broad face.
// X = width, Y = height, Z = forward.
const bodyProfiles=[
 [-.92,1.10,.005,.006],[-.87,1.13,.205,.28],[-.72,1.11,.345,.40],[-.49,1.08,.405,.445],
 [-.22,1.065,.436,.455],[.03,1.07,.425,.455],[.26,1.095,.395,.445],
 [.47,1.085,.375,.525],[.61,1.16,.318,.42],[.76,1.325,.235,.245],
 [.87,1.45,.181,.164],[.94,1.46,.035,.035]
];
const headProfiles=[
 [-.22,.075,.016,.024],[-.16,.09,.148,.190],[-.055,.078,.208,.246],
 [.075,.04,.215,.248],[.19,-.038,.188,.211],[.30,-.101,.162,.148],
 [.347,-.142,.148,.113],[.370,-.143,.004,.005]
];
const profileCurves=profile=>({curve:new T.CatmullRomCurve3(profile.map(([p,c,w])=>new T.Vector3(p,c,w))),heights:new T.CatmullRomCurve3(profile.map(([p,c,w,h])=>new T.Vector3(p,h,0)))});
const bodyCurve=profileCurves(bodyProfiles),headCurve=profileCurves(headProfiles);
function coatMask(x,y,z,variant,head=false){
 if(head){
  // Wide irregular white forehead blaze, charcoal patches around both eyes
  // and cheeks. The muzzle and lower jaw stay pale like the reference.
  const stripe=.061+.075*T.MathUtils.smoothstep(y,-.05,.26)+.016*Math.sin(y*17+z*13)+.009*Math.sin(z*30-y*25)+variant*.008*Math.cos(y*11+z*9+variant);
  let dark=T.MathUtils.smoothstep(Math.abs(x),stripe-.008,stripe+.018);
  dark*=T.MathUtils.smoothstep(y,-.26,-.12);
  dark*=1-T.MathUtils.smoothstep(z,.29,.385);
  return dark;
 }
 // The approved cow has two large, individually shaped charcoal
 // patches on its shoulders and flank with a broad cream belly and white
 // rib stripe; coat boundaries wrap naturally around the curved surface.
 const side=Math.abs(x);
 const spots=[[.31,1.255,.49,.33,.32,.34],[.32,1.235,-.40,.33,.32,.40],[.18,1.455,-.50,.36,.19,.33],[.27,1.18,.06,.22,.15,.105],[.09,1.39,.69,.22,.20,.16]];
 let v=0;
 for(let k=0;k<spots.length;k++){const [px,py,pz,rx,ry,rz]=spots[k],shift=variant*.038*Math.sin(k*2.7+variant+(x<0?2:0)),d=Math.hypot((side-px)/rx,(y-py+shift*.55)/ry,(z-pz+shift)/rz),edge=1+.09*Math.sin(z*16+y*12+k)*Math.cos(y*13-z*8)+.035*Math.sin(z*31-y*29+k);v=Math.max(v,1-T.MathUtils.smoothstep(d,edge-.025,edge+.042));}
 return v;
}
function coatColor(x,y,z,variant,head=false){return lightCoat.clone().lerp(darkCoat,coatMask(x,y,z,variant,head));}
const earGeo=sculpt([[-.10,0,.020,.008],[-.045,0,.075,.057],[.045,.007,.10,.079],[.145,.017,.087,.063],[.22,.031,.004,.006]],'z',null,24,24);
const cowGeos=new Map(),cowMaterials=new Map();
function cowSurface(variant,head){variant=Math.abs(variant)%3;const key=variant+':'+head;if(!cowGeos.has(key)){const g=sculpt(head?headProfiles:bodyProfiles,'z',(x,y,z)=>coatColor(x,y,z,variant,head),head?36:48,head?38:58);cowGeos.set(key,g);}return cowGeos.get(key);}
function cowMaterial(variant,head){
 if(typeof document==='undefined')return coat;variant=Math.abs(variant)%3;const key=variant+':'+head;if(cowMaterials.has(key))return cowMaterials.get(key);
 const {curve,heights}=head?headCurve:bodyCurve,canvas=document.createElement('canvas'),W=variant?384:768,H=variant?384:head?512:768;canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(W,H),sin=[],cos=[];for(let i=0;i<W;i++){const a=i/(W-1)*Math.PI*2;sin.push(Math.sin(a));cos.push(Math.cos(a));}
 for(let j=0;j<H;j++){const t=1-j/(H-1),{x:z,y:cy,z:w}=curve.getPoint(t),h=Math.max(.002,heights.getPoint(t).y);for(let i=0;i<W;i++){
  const x=sin[i]*Math.max(w,.002),y=cy+cos[i]*h,v=coatMask(x,y,z,variant,head),u=(i+Math.floor(j*.33))%furTileSize,vr=j%furTileSize,k=(j*W+i)*4,f=vr*furTileSize+u,grain=(darkFur[f]*v+lightFur[f]*(1-v))*1.65;
  // Source-derived high-frequency hair detail with fine, coherent strands.
  const hair=Math.sin(i*2.7+j*.17)*1.0+Math.cos(i*1.14+j*.26)*.65+grain;
  im.data[k]=244*(1-v)+41*v+hair;im.data[k+1]=241*(1-v)+42*v+hair;im.data[k+2]=235*(1-v)+43*v+hair;im.data[k+3]=255;
 }}
 ctx.putImageData(im,0,0);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;const material=new T.MeshStandardMaterial({color:0xffffff,map,roughness:.85});cowMaterials.set(key,material);return material;
}
// Small accessories use real rounded shapes and wrap the actual anatomical
// surface — never a floating cylinder or another brightly colored sphere.
const roundRectGeom=new Map();
function roundedBox(parent,material,x,y,z,w,h,d,r=.02){
 const key=[w,h,d,r].join(':');let geo=roundRectGeom.get(key);if(!geo){r=Math.min(r,w*.25,h*.25,d*.45);const a=w/2-r,b=h/2-r,shape=new T.Shape();shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();geo=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r,curveSegments:2});geo.translate(0,0,-(d-2*r)/2);roundRectGeom.set(key,geo);}return mesh(parent,geo,material,x,y,z);
}
let logoMat=null;function logoMaterial(){if(typeof document==='undefined')return null;if(!logoMat){const map=new T.TextureLoader().load('./brand/pegasus.svg');map.colorSpace=T.SRGBColorSpace;logoMat=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}return logoMat;}
function placeLogo(parent,x,y,z,w,h,yaw=0){const m=logoMaterial();if(!m)return;const q=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);q.rotation.y=yaw;q.castShadow=false;return q;}
function collarPoint(a,width=0){const t=.80-.045*Math.cos(a)+width*.43;return bodyPoint(t,a,.035);}
function bandMesh(g,width,m,offset=0){const p=[],uv=[],idx=[],N=52;for(let j=0;j<=N;j++){const a=j/N*Math.PI*2;for(const w of [-width/2,width/2]){const v=collarPoint(a,w+offset);p.push(...v);uv.push(j/N,w/width+.5);}if(j<N){const n=j*2;idx.push(n,n+2,n+1,n+1,n+2,n+3);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();const mat=m.clone();mat.side=T.DoubleSide;return mesh(g,geo,mat,0,0,0);}
function collarEdge(g,offset,m){const pts=Array.from({length:53},(_,i)=>collarPoint(i/52*Math.PI*2,offset));return curvedTube(g,pts,.009,m,52);}
function collar(g,material,width=.11,piping=null){bandMesh(g,width,material);if(piping){collarEdge(g,-width*.48,piping);collarEdge(g,width*.48,piping);}}
function buckle(g,x=0,y=1.005,z=.928){const b=grp(g,x,y,z);for(const q of [-1,1]){roundedBox(b,buckleMat,q*.047,0,0,.014,.078,.015,.006);roundedBox(b,buckleMat,0,q*.036,0,.101,.014,.015,.006);}roundedBox(b,buckleMat,.007,0,.009,.009,.066,.015,.004);return b;}
function tag(g,x,y,z,side=1){const group=grp(g,x,y,z);group.rotation.y=side*.40;mesh(group,new T.TorusGeometry(.026,.010,8,20),tagGreen,0,.045,0);roundedBox(group,tagGreen,0,-.027,0,.134,.153,.036,.018);for(const q of [-1,1])roundedBox(group,creamCloth,0,-.018,q*.020,.060,.014,.006,.003);return group;}
function sensor(g,x,y,z,material=greenLeather,side=0){const a=grp(g,x,y,z);a.rotation.y=side;roundedBox(a,brownBlack,0,0,-.005,.177,.104,.047,.021);roundedBox(a,material,0,0,.022,.151,.083,.037,.018);roundedBox(a,material===creamCloth?trimOrange:creamCloth,0,.003,.045,.080,.016,.009,.006);return a;}
function hangTag(g,x,y,z,material,branded=false){const a=grp(g,x,y,z);mesh(a,new T.TorusGeometry(.025,.013,8,18),trimOrange,0,.081,0);roundedBox(a,material,0,0,0,.157,.137,.033,.019);if(branded)placeLogo(a,0,0,.020,.112,.064);return a;}
function medal(g,x,y,z,side=0){const a=grp(g,x,y,z);a.rotation.y=side;const c=mesh(a,new T.CylinderGeometry(.062,.062,.025,32),brass,0,0,0);c.rotation.x=Math.PI/2;mesh(a,new T.TorusGeometry(.049,.005,8,32),buckleMat,0,0,.015);placeLogo(a,0,0,.017,.075,.044);return a;}
// Fit garment meshes to the exact ribcage coordinates. A narrow shoulder
// harness, full saddle cape, or front bib follows the cow, not world space.
function bodyPoint(t,a,eps=.015){const {x:z,y:c,z:w}=bodyCurve.curve.getPoint(t),h=bodyCurve.heights.getPoint(t).y;return [(w+eps)*Math.sin(a),c+(h+eps)*Math.cos(a),z];}
function saddlePatch(g,t0,t1,a0,a1,material,trim=null,offset=.025){
 const N=32,M=18,p=[],uv=[],ix=[],point=(i,j)=>{const u=i/N,v=j/M,t=t0+(t1-t0)*u,corner=.10*Math.pow(Math.abs(2*u-1),5),a=a0+(a1-a0)*(corner+(1-2*corner)*v);return bodyPoint(t,a,offset);};
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){p.push(...point(i,j));uv.push(i/N,j/M);if(i<N&&j<M){const k=i*(M+1)+j,l=k+M+1;ix.push(k,l,k+1,k+1,l,l+1);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const mat=material.clone();mat.side=T.DoubleSide;const piece=mesh(g,geo,mat,0,0,0);if(trim){for(const j of [0,M])curvedTube(g,Array.from({length:N+1},(_,i)=>point(i,j)),.018,trim,32);for(const i of [0,N])curvedTube(g,Array.from({length:M+1},(_,j)=>point(i,j)),.018,trim,24);}return piece;
}
function cape(g,material=creamCloth,trim=trimGreen,type='full',branded=true){
 const t0=type==='short'?.34:.12,t1=type==='short'?.69:.70,a=type==='short'?1.35:1.75;saddlePatch(g,t0,t1,-a,a,material,trim,.025);
 if(branded){for(const q of [-1,1]){const m=logoMaterial();if(!m)continue;const tmid=(t0+t1)/2;const p=bodyPoint(tmid,q*1.15,.050);placeLogo(g,p[0]+q*.018,p[1],p[2],.30,.16,q*Math.PI/2);}}
}
function bib(g,material=creamCloth,trim=trimGreen){
 collar(g,trim,.10,trimGreen);
 const shape=[[-.185,1.18,.79],[-.195,1.04,.89],[-.15,.88,.86],[0,.79,.90],[.15,.88,.86],[.195,1.04,.89],[.185,1.18,.79]];
 const arr=[0,1.02,.92,...shape.flat()],ix=[];for(let j=0;j<shape.length-1;j++)ix.push(0,j+1,j+2);ix.push(0,shape.length,1);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setIndex(ix);geo.computeVertexNormals();const m=material.clone();m.side=T.DoubleSide;mesh(g,geo,m,0,0,0);curvedTube(g,[...shape,shape[0]],.013,trim,26);placeLogo(g,0,.984,.933,.16,.08);
}
export const cowAccessoryNames=['Без аксессуаров','Зелёная ушная бирка','Две ушные бирки','Зелёный ошейник','Зелёно-оранжевый ошейник','Оранжевый ошейник','Широкий оранжевый ремень','Тёмный ремень и зелёный датчик','Светлый датчик','Фирменная подвеска','Тёмно-зелёный ремень','Боковой светлый датчик','Усиленный ремень и зелёная метка','Кремовый фирменный нагрудник','Фирменная накидка','Зелёная сбруя с датчиком','Графитовый ремень и оранжевая метка','Кремовая накидка с пегасом','Медаль на нагруднике','Финальная накидка и медаль'];
function accessories(body,head,stage){
 const g=grp(body);g.userData.cowAccessories=stage;g.userData.accessoryName=cowAccessoryNames[stage];
 if(stage>=1)tag(head,.361,.078,.050,1);if(stage===2||stage===6)tag(head,-.361,.078,.050,-1);
 if(stage===3){collar(g,greenLeather,.105);buckle(g);}
 else if(stage===4){collar(g,greenLeather,.128);bandMesh(g,.035,orangeLeather,.010);buckle(g);}
 else if(stage===5||stage===6){collar(g,orangeLeather,stage===6?.145:.11);buckle(g);if(stage===6){for(let i=0;i<5;i++){const a=Math.PI-.18-i*.14,pt=collarPoint(a,.03);ball(g,brownBlack,pt[0],pt[1],pt[2]+.01,.010,.010,.009,true);}}}
 else if(stage===7||stage===8){collar(g,darkLeather,.105,trimOrange);sensor(g,0,1.00,.948,stage===7?greenLeather:creamCloth);}
 else if(stage===9){collar(g,greenLeather,.15,trimOrange);hangTag(g,0,.83,.94,creamCloth,true);}
 else if(stage===10){collar(g,greenLeather,.125);collarEdge(g,-.05,brass);buckle(g);}
 else if(stage===11){collar(g,greenLeather,.125);buckle(g);sensor(g,.255,1.25,.78,creamCloth,Math.PI*.42);}
 else if(stage===12){collar(g,orangeLeather,.17);collarEdge(g,-.073,buckleMat);collarEdge(g,.073,buckleMat);buckle(g);hangTag(g,0,.84,.945,tagGreen);}
 else if(stage===13){bib(g,creamCloth,greenLeather);}
 else if(stage===14){cape(g,creamCloth,trimGreen);collar(g,greenLeather,.15,trimOrange);buckle(g);}
 else if(stage===15){cape(g,darkCloth,trimOrange,'short',false);bib(g,oliveCloth,trimOrange);sensor(g,0,1.01,.96,creamCloth);buckle(g,.17,1.23,.84);}
 else if(stage===16){collar(g,darkLeather,.145,brass);sensor(g,0,1.00,.95,greenLeather);hangTag(g,.24,1.04,.83,trimOrange);}
 else if(stage===17){cape(g,creamCloth,trimOrange);collar(g,greenLeather,.11,trimGreen);buckle(g);}
 else if(stage===18){bib(g,creamCloth,greenLeather);cape(g,creamCloth,trimGreen,'short',false);medal(g,0,.98,.963);}
 else if(stage===19){cape(g,creamCloth,trimOrange);collar(g,greenLeather,.137,trimOrange);buckle(g);medal(g,.444,1.08,-.41,Math.PI/2);medal(g,-.444,1.08,-.41,-Math.PI/2);}
 return g;
}
export function makeCalf(parent,stage=0,variant=0,rare=false){
 stage=Math.max(0,Math.min(19,Math.floor(stage)||0));const root=grp(parent),body=grp(root),torso=mesh(body,cowSurface(variant,false),cowMaterial(variant,false),0,0,0),legs=[];
 // Anatomical leg sections: broad attached thigh/shoulder, narrowing hock,
 // long shin and cloven hooves; the articulated sections overlap at joints.
 for(const x of [-.245,.245])for(const z of [-.59,.465]){
  const rear=z<0,leg=grp(body,x,rear?.91:.94,z);
  shaped(leg,rear?[[-.41,.10,.060,.076],[-.30,.09,.083,.100],[-.15,-.005,.134,.170],[.09,-.015,.181,.213],[.25,.015,.145,.158]]:[[-.42,.015,.073,.079],[-.31,.012,.089,.092],[-.17,.005,.115,.129],[.05,.01,.153,.157],[.28,.01,.152,.181]],fur);
  const knee=grp(leg,0,-.385,rear?.089:.017);
  shaped(knee,[[-.44,.035,.068,.073],[-.27,.025,.057,.065],[-.14,-.013,.059,.063],[-.038,0,.077,.081],[.065,0,.087,.091]],fur);
  const hoof=grp(knee,0,rear?-.455:-.485,.065);for(const q of [-1,1]){const h=shaped(hoof,[[-.062,.018,.008,.009],[-.052,.014,.042,.065],[-.016,.005,.045,.080],[.027,-.007,.042,.071],[.058,-.014,.028,.047],[.069,-.02,.004,.006]],hoofMat);h.position.x=q*.046;h.rotation.x=-.12;}legs.push({leg,knee,rear});
 }
 // Defined udder belongs to the anatomy at every city, not just an upgrade.
 ball(body,pink,0,.675,-.475,.205,.172,.252);
 for(const x of [-.085,.085])for(const z of [-.56,-.39]){const teat=shaped(body,[[-.085,0,.024,.024],[-.038,0,.031,.032],[.033,0,.041,.039]],pink);teat.position.set(x,.51,z);}
 const head=grp(body,0,1.53,.766);head.rotation.x=-.11;mesh(head,cowSurface(variant,true),cowMaterial(variant,true),0,0,0);
 // A broad soft muzzle, recessed paired nostrils, a fine curved mouth seam,
 // a defined lower jaw, and warm integrated brown eyes like the passport.
 const snout=shaped(head,[[.238,-.134,.115,.08],[.31,-.153,.183,.134],[.386,-.15,.207,.115],[.465,-.145,.174,.098],[.493,-.147,.070,.057],[.507,-.145,.002,.003]],pink,'z');
 ball(head,pink,0,-.235,.392,.153,.058,.099);
 curvedTube(head,[[-.151,-.208,.449],[-.089,-.235,.469],[0,-.241,.477],[.089,-.235,.469],[.151,-.208,.449]],.008,lip,17);
 const ears=[];
 for(const q of [-1,1]){
  const ear=grp(head,q*.166,.159,-.037);ear.rotation.y=q*Math.PI/2;ear.rotation.z=q*.10;mesh(ear,earGeo,brownBlack,0,0,.064,1.0,1.05,1.06);
  const inside=ball(ear,earInner,-q*.072,.012,.121,.023,.066,.132,true);inside.rotation.x=.06;ball(ear,brownBlack,-q*.083,.008,.065,.016,.035,.056,true);ears.push(ear);
  const eye=grp(head,q*.195,.051,.157);eye.rotation.y=q*.80;eye.rotation.z=-q*.12;ball(eye,eyeRim,0,0,0,.065,.044,.024,true);ball(eye,brownBlack,0,0,.018,.058,.036,.014,true);ball(eye,iris,0,.001,.030,.038,.033,.011,true);ball(eye,pupil,0,.002,.039,.025,.019,.005,true);ball(eye,colors.white,-.013,.013,.046,.008,.007,.004,true);
  curvedTube(eye,[[-.063,.004,.014],[-.034,.037,.025],[.015,.040,.026],[.061,.012,.014]],.006,eyeRim,12);
  const nose=grp(head,q*.108,-.119,.472);nose.rotation.y=q*.17;nose.rotation.z=q*.29;
  ball(nose,lip,0,0,0,.060,.038,.012,true);ball(nose,nostrilMat,q*.006,.002,.010,.044,.025,.006,true);
  // Subtle rounded brow mass follows actual head, not separate white eyeballs.
  const brow=ball(head,brownBlack,q*.17,.103,.119,.052,.034,.064,true);brow.rotation.z=-q*.2;
 }
 // Hornless Holstein forehead with fine ivory waves.
 for(let i=0;i<7;i++){const c=(i-3),fluff=ball(head,fur,c*.035,.279,.010+Math.cos(i*1.3)*.035,.035,.026,.075,true);fluff.rotation.z=c*.12;fluff.rotation.x=-.35;}
 const tail=grp(body,0,1.32,-.858);curvedTube(tail,[[0,0,0],[.012,-.19,-.045],[.035,-.38,-.052],[.012,-.57,-.045]],.029,fur);const brush=ball(tail,brownBlack,.012,-.60,-.045,.046,.106,.046,true);brush.rotation.z=.1;
 const outfit=accessories(body,head,stage);if(rare){const p=bodyPoint(.48,1.10,.055),q=bodyPoint(.48,-1.10,.055);medal(outfit,p[0],p[1],p[2],Math.PI/2);medal(outfit,q[0],q[1],q[2],-Math.PI/2);root.userData.rareCow=true;}
 body.scale.set(.97,1,.90);root.userData.action='cow';root.userData.cowStage=stage;root.scale.setScalar(variant===0?1.00:.94+(variant%3)*.025);
 return {root,body,head,tail,legs,ears,outfit,phase:variant*.87,animation:'Idle',stage};
}
export function animateCalf(c,dt){c.phase+=dt;const walking=c.animation==='Walk',eating=c.animation==='Eating',stride=walking?Math.sin(c.phase*7.4)*.31:0;for(let i=0;i<c.legs.length;i++){const {leg,knee,rear}=c.legs[i],s=stride*(i===0||i===3?1:-1);leg.rotation.x+=(s-leg.rotation.x)*Math.min(1,dt*11);const bend=walking?Math.max(0,-s)*(rear?1.0:.72):0;knee.rotation.x+=(bend-knee.rotation.x)*Math.min(1,dt*12);}const tilt=eating?.65+Math.sin(c.phase*3.1)*.09:-.11+Math.sin(c.phase*2.15)*.022;c.head.rotation.x+=(tilt-c.head.rotation.x)*Math.min(1,dt*6);c.head.position.y+=((eating?1.23:1.53)-c.head.position.y)*Math.min(1,dt*5);c.body.position.y=walking?Math.abs(Math.sin(c.phase*7.4))*.025:Math.sin(c.phase*2)*.006;c.tail.rotation.z=Math.sin(c.phase*2.7)*.28;for(let i=0;i<c.ears.length;i++)c.ears[i].rotation.x=Math.sin(c.phase*1.9+i)*.06;}
// Articulated stylized adults. Continuous sculpted clothing and face, distinct
// workwear/accessories from the twenty approved sheets. Animation/prop contract unchanged.
const workerMats={shirt:mat(0xdac6a6),cream:mat(0xece0c7),gray:mat(0x514f48),gray2:mat(0x68665c),dark:mat(0x383b35),olive:mat(0x5c6e43),orange:mat(0xe77c29),white:mat(0xf5f2e9),reflect:mat(0xc8c7b9),plaidDark:mat(0x87785d),plaidLight:mat(0xc6aa88),leather:mat(0x6e4d32),sole:mat(0x4a3a2e),seam:mat(0x77705e),beard:mat(0x664332),grayHair:mat(0xa6a198),skin:mat(0xe2ad8d),skinShadow:mat(0xc68a6e),skinLight:mat(0xeabfa0),hair:mat(0x63442e),brow:mat(0x523626),eyeWhite:mat(0xfaf3e9,.44),iris:mat(0x71503a,.35),teeth:mat(0xf5e9d8)};
let workerTextures=false;function uniformTextures(){if(workerTextures||typeof document==='undefined')return;workerTextures=true;for(const key of ['plaidDark','plaidLight']){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=key==='plaidDark'?'#9c8b73':'#e5d7bd';ctx.fillRect(0,0,128,128);for(let n=0;n<128;n+=32){ctx.fillStyle=key==='plaidDark'?'#50463988':'#9c826b55';ctx.fillRect(n,0,10,128);ctx.fillRect(0,n,128,10);ctx.fillStyle='#eee2c65c';ctx.fillRect(n+18,0,3,128);ctx.fillRect(0,n+18,128,3);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);workerMats[key].map=t;workerMats[key].color.set(0xffffff);workerMats[key].needsUpdate=true;}}
const cloth=(k,fallback='gray')=>workerMats[k]||workerMats[fallback],detail=(p,m,x,y,z,w,h,d,r=.012)=>roundedBox(p,m,x,y,z,w,h,d,r);
function workerPocket(p,x,y,z,w,h,body,accent=null){detail(p,body,x,y,z,w,h,.025,.014);detail(p,accent||body,x,y+h*.35,z+.017,w+.012,.038,.025,.008);if(accent)detail(p,workerMats.reflect,x,y+h*.35,z+.031,.026,.014,.006,.003);}
function faceWorker(body,c){
 const M=workerMats,fem=!!c.female,skin=M.skin,hair=c.grayHair?M.grayHair:M.hair,head=grp(body,0,1.52,.012);
 // Head is approximately one seventh of the standing height; ears, jaw and nose are shaped.
 shaped(head,[[-.132,.025,.030,.037],[-.105,.029,.067,.067],[-.060,.019,.099,.085],[.025,0,.108,.102],[.096,-.008,.102,.095],[.126,-.016,.070,.075],[.144,-.027,.007,.012]],skin,'y');
 ball(head,skin,0,-.077,.065,.067,.043,.041,true);for(const q of [-1,1]){ball(head,skin,q*.105,-.008,.005,.024,.038,.023,true);ball(head,M.skinShadow,q*.116,-.008,.017,.010,.023,.009,true);ball(head,M.eyeWhite,q*.041,.023,.092,.028,.015,.013,true);ball(head,M.iris,q*.041,.023,.105,.015,.014,.006,true);ball(head,colors.eye,q*.041,.023,.11,.008,.010,.004,true);ball(head,M.eyeWhite,q*.041-.004,.029,.114,.004,.004,.002,true);const brow=ball(head,M.brow,q*.042,.047,.104,.022,.005,.008,true);brow.rotation.z=-q*.12;ball(head,skin,q*.068,-.024,.082,.022,.030,.026,true);}
 ball(head,skin,0,-.010,.113,.023,.035,.025,true);ball(head,M.skinShadow,0,-.038,.112,.026,.009,.012,true);curvedTube(head,[[-.032,-.066,.106],[0,-.073,.115],[.032,-.065,.106]],.0048,M.beard,13);ball(head,M.skinLight,0,-.081,.101,.027,.008,.012,true);
 if(c.beard){ball(head,c.grayHair?M.grayHair:M.beard,0,-.091,.028,.084,.044,.081,true);for(const q of [-1,1])ball(head,c.grayHair?M.grayHair:M.beard,q*.073,-.052,.049,.036,.060,.058,true);curvedTube(head,[[-.032,-.057,.110],[0,-.052,.122],[.032,-.057,.110]],.006,c.grayHair?M.grayHair:M.beard,12);}
 // Swept sculpted hair locks, not a helmet shape.
 ball(head,hair,0,.089,-.033,.108,.063,.099,true);ball(head,hair,0,.01,-.076,.105,.102,.045,true);
 if(fem){ball(head,hair,0,.01,-.095,.105,.119,.052);ball(head,hair,.036,-.02,-.121,.056,.060,.055,true);for(const q of [-1,1]){const lock=ball(head,hair,q*.092,.041,.018,.026,.083,.051,true);lock.rotation.z=q*.25;}}
 else for(let j=0;j<6;j++){const q=(j-2.5)*.032;const a=ball(head,hair,q,.120+Math.sin(j*.7)*.010,.012,.030,.038,.067,true);a.rotation.x=-.30;a.rotation.z=-.28;}
 if(c.glasses||c.goggles){const y=c.goggles?.122:.023,z=c.goggles?.109:.113,material=c.goggles?M.leather:M.dark;for(const q of [-1,1]){const ring=mesh(head,new T.TorusGeometry(c.goggles?.044:.032,.005,6,20),material,q*.042,y,z);ring.scale.y=c.goggles?.62:.72;}detail(head,material,0,y+.004,z,.025,.007,.008,.002);}
 if(c.cap){const cm=cloth(c.cap);ball(head,cm,0,.122,-.015,.113,.061,.103,true);const brim=ball(head,cm,0,.105,.085,.091,.014,.081,true);brim.rotation.x=-.12;if(c.logo)placeLogo(head,0,.143,.087,.065,.034);}
 if(c.hat){const cm=cloth(c.hat);ball(head,cm,0,.12,-.008,.115,.078,.109,true);cyl(head,cm,0,.084,.002,.112,.041);for(let n=0;n<16;n++){const a=n*Math.PI/8;curvedTube(head,[[Math.sin(a)*.111,.08,Math.cos(a)*.109],[Math.sin(a)*.11,.12,Math.cos(a)*.108],[Math.sin(a)*.082,.16,Math.cos(a)*.08]],.0036,cm,8);}}
 return head;
}
export function makeWorker(parent,stage=0,role='worker',member=0){
 uniformTextures();const stageN=Math.max(0,Math.min(19,Math.floor(stage)||0)),list=staffMembers(stageN),c=list[Math.max(0,Math.min(list.length-1,member))],M=workerMats,root=grp(parent),body=grp(root),fem=!!c.female,lab=!!c.lab,base=cloth(c.top),sleeve=cloth(c.sleeve,c.top),pants=M.gray,boot=M.leather,accent=cloth(c.accent,'orange'),w=fem?.172:.191,depth=fem?.116:.131;
 const torso=shaped(body,[[.765,0,w*.74,depth*.81],[.84,0,w*.83,depth*.97],[1.02,0,w*.94,depth],[1.17,0,w,depth*.96],[1.27,0,w*.67,depth*.82],[1.32,0,.063,.064]],base,'y');
 if(c.shoulder){const y=1.19;shaped(body,[[1.13,0,w*1.012,depth*1.015],[y,0,w*1.012,depth*1.006],[1.27,0,w*.69,depth*.84]],cloth(c.shoulder),'y');}
 // Collars, high visibility bands, bibs, zips and pockets.
 for(const q of [-1,1]){const collar=detail(body,c.jacket?base:c.lab?M.white:cloth(c.top),q*.055,1.277,.095,.074,.071,.033,.009);collar.rotation.z=q*.37;}
 if(c.overall||c.apron){detail(body,M.gray,0,1.006,depth+.012,.265,.298,.035,.021);for(const q of [-1,1]){detail(body,c.apron?accent:M.dark,q*.096,1.18,.13,.033,.226,.030,.007);detail(body,colors.steel,q*.096,1.098,.151,.033,.025,.012,.006);}workerPocket(body,0,1.014,.166,.193,.114,M.gray,c.logo?accent:null);if(c.logo)placeLogo(body,0,1.008,.193,.105,.052);if(c.apron){detail(body,M.gray,0,.738,.13,.29,.45,.055,.024);for(const q of [-1,1])workerPocket(body,q*.077,.654,.168,.117,.15,M.gray);}}
 else if(c.vest||c.vestDark){const v=c.vest?M.orange:M.gray;for(const q of [-1,1]){detail(body,v,q*.105,1.025,.105,.16,.48,.083,.02);workerPocket(body,q*.106,.925,.159,.124,.15,M.gray,c.vest?M.orange:null);if(c.reflect)detail(body,M.reflect,q*.10,.98,.158,.145,.035,.014,.005);}if(c.logo)placeLogo(body,-.105,1.15,.161,.095,.043);}
 else {for(const q of [-1,1]){if(c.pockets||c.jacket)workerPocket(body,q*.092,1.055,.128,.116,.105,base,c.jacket?accent:null);if(c.jacket){const p=detail(body,accent,q*.114,.88,.13,.027,.13,.019,.006);p.rotation.z=q*.26;}if(c.reflect)detail(body,M.reflect,q*.098,1.16,.139,.166,.028,.014,.005);}if(c.logo)placeLogo(body,-.101,1.107,.159,.091,.043);}
 if(c.jacket||c.vestDark||c.vest)detail(body,accent,0,1.035,depth+.017,.013,.43,.014,.003);else for(let j=0;j<5;j++)ball(body,M.seam,0,.88+j*.072,depth+.018,.009,.009,.005,true);
 if(c.badge){detail(body,M.white,.12,1.008,.165,.075,.09,.019,.007);detail(body,accent,.12,1.042,.177,.054,.014,.004,.002);}
 if(c.hood){const hood=mesh(body,new T.TorusGeometry(.125,.042,8,22,Math.PI*1.6),M.dark,0,1.26,-.04);hood.rotation.x=Math.PI*.5;}
 if(lab){for(const q of [-1,1]){detail(body,M.white,q*.080,.778,.052,.17,.50,.23,.023);const lapel=detail(body,M.white,q*.062,1.185,.147,.10,.19,.019,.006);lapel.rotation.z=q*.23;workerPocket(body,q*.091,.835,.174,.132,.136,M.white); }placeLogo(body,-.104,1.13,.158,.10,.048);}
 detail(body,M.dark,0,.793,.02,w*1.77,.048,depth*1.94,.014);detail(body,colors.steel,0,.793,depth+.025,.053,.036,.016,.005);
 ball(body,M.skin,0,1.341,0,.056,.071,.06,true);const head=faceWorker(body,c);
 const legs=[],knees=[],ankles=[];for(const x of [-.098,.098]){const leg=grp(body,x,.79,0),knee=grp(leg,0,-.365,-.002),ankle=grp(knee,0,-.29,.018);
 shaped(leg,[[-.39,0,.071,.080],[-.28,0,.088,.093],[-.07,0,.091,.105],[.02,0,.096,.107]],pants,'y');ball(knee,pants,0,0,0,.079,.087,.082,true);
 shaped(knee,[[-.285,.018,.067,.077],[-.19,0,.073,.085],[-.08,-.008,.078,.084],[.025,0,.079,.084]],pants,'y');
 const cargo=grp(leg,Math.sign(x)*.075,-.18,.025);cargo.rotation.y=Math.sign(x)*Math.PI*.35;workerPocket(cargo,0,0,.009,.101,.165,pants,c.jacket||c.overall||c.vest?accent:null);
 for(let n=0;n<3;n++)curvedTube(knee,[[-.056,-.175-n*.027,.059],[0,-.185-n*.027,.076],[.051,-.175-n*.027,.058]],.004,M.gray2,8);
 if(c.knee)detail(knee,M.dark,0,.005,.083,.13,.14,.026,.013);if(c.reflect)detail(knee,M.reflect,0,-.175,0,.149,.043,.162,.01);if(c.greenCuffs)detail(knee,M.olive,0,-.155,0,.149,.19,.159,.025);
 ball(ankle,boot,0,-.020,.030,.081,.080,.125,true);detail(ankle,M.sole,0,-.103,.028,.16,.045,.243,.012);for(let j=0;j<3;j++)detail(ankle,M.seam,0,.034-j*.013,.082+j*.012,.076,.008,.014,.002);legs.push(leg);knees.push(knee);ankles.push(ankle);}
 const arms=[],elbows=[],hands=[];for(const x of [-w-.033,w+.033]){const arm=grp(body,x,1.203,0);arm.rotation.z=x*.43;const roll=!!c.rolled&&!c.jacket&&!lab,elbow=grp(arm,0,-.183,0),hand=grp(elbow,0,-.182,.029);
 shaped(arm,[[-.21,0,.061,.060],[-.13,0,.075,.078],[-.035,0,.074,.073],[.032,0,.052,.059],[.064,0,.005,.006]],sleeve,'y');ball(arm,c.shoulder?cloth(c.shoulder):sleeve,0,.009,0,.074,.069,.074,true);ball(elbow,roll?M.skin:sleeve,0,0,0,.055,.061,.058,true);
 shaped(elbow,[[-.167,.004,.042,.047],[-.09,0,.053,.055],[.01,0,.061,.058]],roll?M.skin:sleeve,'y');if(roll)detail(arm,sleeve,0,-.17,0,.126,.040,.126,.009);else detail(elbow,c.jacket?M.dark:sleeve,0,-.135,0,.093,.037,.097,.008);
 if(c.reflect)detail(arm,M.reflect,0,-.13,.003,.126,.032,.136,.009);ball(hand,M.skin,0,0,0,.047,.063,.048,true);ball(hand,M.skin,-Math.sign(x)*.032,.016,.029,.021,.028,.019,true);arms.push(arm);elbows.push(elbow);hands.push(hand);}
 const can=grp(hands[1],0,-.165,.011);cyl(can,colors.steel,0,0,0,.13,.34);cyl(can,colors.steel,0,.18,0,.10,.045);cyl(can,colors.steel,0,.20,0,.08,.05);mesh(can,new T.TorusGeometry(.10,.017,7,18,Math.PI),colors.steel,0,.20,0);can.visible=false;
 const hay=grp(hands[1],0,-.09,.111);box(hay,mat(0xc69b4c),0,0,0,.32,.24,.25);for(let i=0;i<5;i++)box(hay,mat(0xebc46b),0,-.10+i*.045,.132,.30,.015,.015);for(const x of [-.09,.09])box(hay,colors.brown,x,0,.134,.018,.25,.018);hay.visible=false;
 const bucket=grp(hands[1],0,-.145,.016);cyl(bucket,colors.steel,0,0,0,.12,.23,.09);cyl(bucket,mat(0x75b9d1),0,.105,0,.105,.025);mesh(bucket,new T.TorusGeometry(.105,.014,7,18,Math.PI),colors.steel,0,.105,0);bucket.visible=false;
 const board=grp(body,0,1.008,.263);detail(board,M.dark,0,0,0,.222,.28,.036,.015);detail(board,M.gray2,0,0,.022,.187,.241,.006,.004);detail(board,colors.steel,0,.12,.024,.069,.023,.012,.004);board.rotation.x=-.24;board.visible=!!c.tablet&&role!=='worker'&&role!=='care';if(board.visible){arms[0].rotation.x=-.73;arms[1].rotation.x=-.73;arms[0].rotation.z=.38;arms[1].rotation.z=-.38;}
 if(fem)body.scale.set(.93,.975,.95);
 root.userData.worker=true;root.userData.staffStage=stageN;root.userData.staffMember=member;return{root,body,head,legs,knees,ankles,arms,elbows,hands,can,hay,bucket,board,stage:stageN,role,member,phase:0,config:c};
}
// Distance-driven gait: planted stance, bent swing knee, opposing arms, restrained
// vertical bob. Smooth stopping prevents a foot snapping back between waypoints.
export function walkWorker(w,dt,distance=0){
 const speed=distance/Math.max(.001,dt),goal=Math.min(1,speed/1.05),b=1-Math.exp(-dt*10);w.walkBlend=(w.walkBlend||0)+(goal-(w.walkBlend||0))*b;
 if(distance>0)w.phase=(w.phase||0)+distance*6.45;const strength=w.walkBlend,carrying=w.can.visible||w.hay.visible||w.bucket.visible;for(let i=0;i<2;i++){const p=w.phase+i*Math.PI,stride=Math.sin(p)*.31*strength,k=Math.max(0,Math.sin(p-.6))*.53*strength;w.legs[i].rotation.x+=(stride-w.legs[i].rotation.x)*b;if(w.knees)w.knees[i].rotation.x+=(k-w.knees[i].rotation.x)*b;if(w.ankles)w.ankles[i].rotation.x+=((-k*.56-stride*.26)-w.ankles[i].rotation.x)*b;
 const armGoal=i===1&&carrying?-.08:-stride*.63;w.arms[i].rotation.x+=(armGoal-w.arms[i].rotation.x)*b;if(w.elbows)w.elbows[i].rotation.x+=((i===1&&carrying?-.32:-.10-Math.max(0,-stride)*.50)-w.elbows[i].rotation.x)*b;}
 w.body.position.y+=(Math.abs(Math.sin(w.phase))*.021*strength-w.body.position.y)*b;w.body.rotation.z=Math.sin(w.phase)*.012*strength;w.head.rotation.y=Math.sin(w.phase*.5)*.021*strength;
}
export function animateWorker(w,t){if(t===0){walkWorker(w,.12,0);return;}w.phase=(t-.24)*6.45;w.walkBlend=1;walkWorker(w,.24,.24);}
