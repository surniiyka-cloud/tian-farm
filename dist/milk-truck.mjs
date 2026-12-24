import * as T from './vendor/three/three.module.min.mjs';
// Original stylized dairy tanker, front +Z. One shared parent, six articulated
// wheels, and real curved surfaces. No animation depends on frame count or
// network state, allowing the same truck to serve dispatch and route playback.
const makeMat=(color,roughness=.60,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const M={cab:makeMat(0xf4efe6,.31,.05),cabShade:makeMat(0xd8dcd4,.47,.12),brand:makeMat(0xe85222,.35,.08),green:makeMat(0x398849,.38,.07),steel:makeMat(0xd4d8d5,.31,.78,{envMapIntensity:1.15,vertexColors:true}),bright:makeMat(0xbbc5c6,.35,.73,{envMapIntensity:1.1}),darkSteel:makeMat(0x657778,.48,.56),black:makeMat(0x2d393b,.68),rubber:makeMat(0x242b2c,.84),tireSide:makeMat(0x3c4748,.74),frame:makeMat(0x485455,.69,.27),glass:makeMat(0x527986,.21,.27,{envMapIntensity:1.2,side:T.DoubleSide}),sideGlass:makeMat(0x688d96,.26,.18,{side:T.DoubleSide}),light:makeMat(0xfaf0cd,.28,0,{emissive:0xffe6aa,emissiveIntensity:.24}),red:makeMat(0xbe3e30,.38,0,{emissive:0xa93227,emissiveIntensity:.27}),amber:makeMat(0xf0a134,.35,0,{emissive:0xce811d,emissiveIntensity:.2}),logoBase:makeMat(0xf1f0df,.43,.05)};
const grp=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
const mesh=(p,g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;};
const unit=new T.BoxGeometry(1,1,1),cylinders=new Map(),blocks=new Map();
const box=(p,w,h,d,m,x,y,z)=>{const a=mesh(p,unit,m,x,y,z);a.scale.set(w,h,d);return a;};
function cyl(p,r1,r2,h,m,x,y,z,n=24){const key=[r1,r2,h,n].join(':');if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(r1,r2,h,n));return mesh(p,cylinders.get(key),m,x,y,z);}
function rod(p,a,b,m,r=.026){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=cyl(p,r,r,v.length(),m,0,0,0,10);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
function pipe(p,pts,r,m,steps=14){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),steps,r,8,false),m);}
// Beveled, curved frontal surfaces for lights, trim and compact panels.
function block(p,w,h,d,r,m,x,y,z){
 const k=[w,h,d,r].join(':');if(!blocks.has(k)){
  const bevel=Math.min(r*.28,d*.26),a=w*.5-bevel,b=h*.5-bevel,c=Math.min(r-bevel,a*.8,b*.8),s=new T.Shape();
  s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.quadraticCurveTo(a,-b,a,-b+c);s.lineTo(a,b-c);s.quadraticCurveTo(a,b,a-c,b);s.lineTo(-a+c,b);s.quadraticCurveTo(-a,b,-a,b-c);s.lineTo(-a,-b+c);s.quadraticCurveTo(-a,-b,-a+c,-b);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d-bevel*2,steps:1,curveSegments:5,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});g.translate(0,0,-(d-bevel*2)/2);blocks.set(k,g);
 }return mesh(p,blocks.get(k),m,x,y,z);
}
const CAB_RINGS=[[.35,.49,.59,1.96,.14],[.42,.59,.48,2.035,.13],[.55,.635,.465,2.065,.13],[.88,.65,.46,2.055,.15],[1.05,.635,.465,2.005,.13],[1.35,.612,.47,1.87,.13],[1.56,.60,.48,1.79,.15],[1.65,.55,.53,1.73,.19],[1.685,.47,.60,1.63,.19]];
function cabGeo(){
 const pos=[],uv=[],ix=[],N=20;
 for(const [j,[y,w,back,front,r]] of CAB_RINGS.entries()){
  // Four smooth horizontal corner arcs, front rounded more than door sides.
  const corners=[[w-r,front-r,0],[-w+r,front-r,Math.PI/2],[-w+r,back+r,Math.PI],[w-r,back+r,Math.PI*1.5]];
  for(let k=0;k<4;k++)for(let q=0;q<5;q++){
   const [cx,cz,a]=corners[k],angle=a+q*Math.PI/8;pos.push(cx+r*Math.cos(angle),y,cz+r*Math.sin(angle));uv.push((k*5+q)/N,j/(CAB_RINGS.length-1));
  }
  if(j<CAB_RINGS.length-1)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N,c=a+N,d=b+N;ix.push(a,c,b,b,c,d);}
 }
 const lo=pos.length/3,hi=lo+1;pos.push(0,.35,1.25,0,1.685,1.15);uv.push(.5,0,.5,1);
 for(let k=0;k<N;k++){const next=(k+1)%N;ix.push(lo,k,next);const a=(CAB_RINGS.length-1)*N+k,b=(CAB_RINGS.length-1)*N+next;ix.push(hi,b,a);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // The ring ordering above may be viewed from +Z as clockwise; force normals
 // outward using a sample at the flat front face, so backface culling is valid.
 const n=g.attributes.normal;const sample=2*N+4;if(n.getZ(sample)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals();}return g;
}
const cabShell=cabGeo();
function panel(p,points,m){const g=new T.BufferGeometry(),a=points.flat();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const mat=m.clone();mat.side=T.DoubleSide;const o=mesh(p,g,mat);o.castShadow=false;return o;}
function windscreen(p){
 panel(p,[[-.55,1.045,2.028],[.55,1.045,2.028],[.48,1.535,1.829],[-.48,1.535,1.829]],M.black);
 panel(p,[[-.518,1.085,2.020],[.518,1.085,2.020],[.45,1.504,1.842],[-.45,1.504,1.842]],M.glass);
 rod(p,[0,1.08,2.028],[0,1.51,1.852],M.black,.017);
 for(const q of [-1,1]){rod(p,[q*.105,1.10,2.039],[q*.35,1.38,1.916],M.black,.012);rod(p,[q*.25,1.24,1.973],[q*.39,1.41,1.904],M.black,.010);}
}
function door(p,q){
 const x=q*.657,sign=q;
 panel(p,[[x,1.035,.62],[x,1.035,1.86],[q*.619,1.51,1.665],[q*.619,1.51,.61]],M.black);
 panel(p,[[q*.662,1.075,.66],[q*.662,1.075,1.80],[q*.622,1.47,1.644],[q*.622,1.47,.65]],M.sideGlass);
 rod(p,[q*.665,1.075,1.52],[q*.625,1.47,1.46],M.black,.014);
 pipe(p,[[q*.658,1.06,.57],[q*.658,.88,.57],[q*.641,.58,.57],[q*.627,.53,.73],[q*.641,.56,1.45]],.008,M.frame,12);
 const handle=block(p,.12,.045,.025,.02,M.darkSteel,x,.933,.75);handle.rotation.y=q*Math.PI/2;
 // Forward mirror arm and side indicator; mirrors reflect tinted glass, not opaque cubes.
 rod(p,[q*.64,1.31,1.67],[q*.81,1.36,1.83],M.black,.018);rod(p,[q*.81,1.36,1.83],[q*.81,1.51,1.83],M.black,.018);
 const shell=block(p,.18,.22,.07,.045,M.black,q*.82,1.43,1.83);shell.rotation.y=q*.20;
 const glass=block(p,.143,.181,.019,.038,M.sideGlass,q*.82,1.43,1.786);glass.rotation.y=q*.20;
 const light=block(p,.12,.048,.025,.015,M.amber,q*.648,.77,1.85);light.rotation.y=q*Math.PI/2;
 const step=block(p,.29,.085,.38,.026,M.darkSteel,q*.605,.38,.91);step.rotation.y=q*.04;
 for(let i=0;i<5;i++)box(p,.23,.012,.014,M.bright,q*.605,.43,.77+i*.062);
}
const TANK_R=.59,TANK_Y=1.09,TANK_Z=-.82,TANK_H=.88;
const axial=[[0,-1.23],[.16,-1.21],[.32,-1.14],[.45,-1.05],[.54,-.93],[.582,-.80],[TANK_R,-.72],[TANK_R,.72],[.58,.81],[.54,.94],[.44,1.05],[.30,1.15],[.14,1.21],[0,1.23]];
function tankGeo(){const geo=new T.LatheGeometry(axial.map(([x,y])=>new T.Vector2(x,y)),40),a=geo.attributes.position,arr=[];for(let i=0;i<a.count;i++){const f=.91+.09*Math.max(0,Math.min(1,(a.getZ(i)/TANK_R+1)/2));arr.push(f,f,f);}geo.setAttribute('color',new T.Float32BufferAttribute(arr,3));return geo;}
const tankShape=tankGeo();let logoMaterial=null;
function tankerLogo(p,q){
 if(typeof document==='undefined')return;
 if(!logoMaterial){const map=new T.TextureLoader().load('./brand/logo-color.svg');map.colorSpace=T.SRGBColorSpace;logoMaterial=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}
 // The decal is curved to the actual tank, preventing floating rectangles.
 const pos=[],uv=[],ix=[],N=12,H=8;
 for(let y=0;y<=H;y++)for(let z=0;z<=N;z++){const u=z/N,v=y/H,a=(v-.5)*.81;pos.push(q*(TANK_R+.004)*Math.cos(a),TANK_Y+(TANK_R*TANK_H+.004)*Math.sin(a),TANK_Z+q*(.5-u)*1.02);uv.push(u,v);if(y<H&&z<N){const k=y*(N+1)+z,l=k+N+1;ix.push(k,k+1,l,l,k+1,l+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const o=mesh(p,g,logoMaterial);o.castShadow=false;
}
function ring(p,z,r,width,m){const c=cyl(p,r,r,width,m,0,TANK_Y,z,40);c.rotation.x=Math.PI/2;c.scale.z=TANK_H;return c;}
function tank(p){
 const a=mesh(p,tankShape,M.steel,0,TANK_Y,TANK_Z);a.rotation.x=Math.PI/2;a.scale.z=TANK_H;
 for(const z of [TANK_Z-.655,TANK_Z+.655]){ring(p,z,TANK_R+.013,.055,M.green);ring(p,z-.04,TANK_R+.010,.018,M.bright);ring(p,z+.04,TANK_R+.010,.019,M.brand);}
 for(const q of [-1,1]){tankerLogo(p,q);rod(p,[q*.35,.46,TANK_Z-.95],[q*.35,.63,TANK_Z+.95],M.frame,.065);
  // Side under-run guard and practical polished service box.
  block(p,.15,.23,1.20,.04,M.cabShade,q*.54,.47,TANK_Z);
  for(const z of [TANK_Z-.39,TANK_Z+.39]){const vent=block(p,.026,.13,.24,.036,M.darkSteel,q*.626,.47,z);vent.rotation.y=q*Math.PI/2;}
  const stripe=box(p,.025,.052,1.13,M.brand,q*.625,.53,TANK_Z);stripe.rotation.y=q*.001;
 }
 // Hatch necks, hinge and separate fittings on a narrow upper walkway.
 box(p,.33,.041,1.54,M.bright,0,TANK_Y+TANK_R*TANK_H+.042,TANK_Z);
 for(const z of [TANK_Z-.40,TANK_Z+.42]){
  cyl(p,.147,.147,.056,M.darkSteel,0,1.65,z);cyl(p,.159,.159,.055,M.bright,0,1.698,z);cyl(p,.12,.13,.026,M.bright,0,1.735,z);
  rod(p,[-.08,1.753,z],[.08,1.753,z],M.darkSteel,.014);box(p,.075,.038,.045,M.frame,.12,1.713,z+.04);
 }
 // Short, credible safety rail and rear access ladder, not a floating prop.
 for(const q of [-1,1]){
  const x=q*.24;for(const z of [TANK_Z-.52,TANK_Z+.59])rod(p,[x,1.64,z],[x,1.81,z],M.bright,.018);
  rod(p,[x,1.81,TANK_Z-.52],[x,1.81,TANK_Z+.59],M.darkSteel,.018);
  pipe(p,[[q*.20,.52,-1.98],[q*.20,.88,-2.14],[q*.20,1.26,-2.14],[q*.20,1.65,-1.86]],.024,M.bright,16);
 }
 for(let y=.63;y<=1.51;y+=.17){const z=y<.88?-2.06:y>1.3?-2.03:-2.145;rod(p,[-.20,y,z],[.20,y,z],M.darkSteel,.017);}
 // Rear sealed pumping compartment and capped outlet as decorative geometry.
 block(p,.68,.34,.19,.055,M.darkSteel,0,.58,-2.025);block(p,.59,.27,.12,.043,M.cabShade,0,.58,-2.13);
 rod(p,[-.13,.68,-2.20],[-.13,.53,-2.20],M.bright,.044);rod(p,[-.13,.53,-2.20],[.12,.53,-2.20],M.bright,.043);
 const cap=cyl(p,.060,.060,.045,M.bright,.12,.53,-2.20);cap.rotation.z=Math.PI/2;
 const knob=cyl(p,.052,.052,.023,M.brand,-.13,.68,-2.222);knob.rotation.x=Math.PI/2;
}
// The tanker is a single clickable prop and its wheel groups are animated as
// units. Merge static parts sharing material/flags without flattening the
// wheel pivots. This preserves curved geometry and cuts mobile draw calls.
function compact(group){
 const batches=new Map();for(const o of group.children){if(!o.isMesh||Array.isArray(o.material)||!o.geometry.attributes.normal)continue;const key=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow;const list=batches.get(key)||[];list.push(o);batches.set(key,list);}
 for(const list of batches.values()){if(list.length<2)continue;const material=list[0].material,parts=[],positions=[],normals=[],uv=[],colors=[],indices=[];let offset=0;
  for(const o of list){o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),a=g.attributes,p=a.position,n=a.normal,u=a.uv,c=a.color;parts.push(g);for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(u?u.getX(i):0,u?u.getY(i):0);if(material.vertexColors)colors.push(c?c.getX(i):1,c?c.getY(i):1,c?c.getZ(i):1);}
   if(g.index){for(let i=0;i<g.index.count;i++)indices.push(g.index.getX(i)+offset);}else{for(let i=0;i<p.count;i++)indices.push(i+offset);}offset+=p.count;
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(material.vertexColors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeBoundingSphere();const result=mesh(group,geo,material);result.castShadow=list[0].castShadow;result.receiveShadow=list[0].receiveShadow;for(const o of list)group.remove(o);for(const g of parts)g.dispose();
 }
}
const WR=.30;
function wheel(p,x,z){
 const g=grp(p,x,WR,z),side=Math.sign(x);g.userData.radius=WR;const tread=cyl(g,WR,WR,.17,M.rubber,0,0,0,28);tread.rotation.z=Math.PI/2;
 for(const sign of [-1,1]){const shoulder=cyl(g,WR*.96,WR*.96,.026,M.tireSide,sign*.091,0,0,28);shoulder.rotation.z=Math.PI/2;}
 // A continuous rubber ring and inset metallic hub are rendered as geometry.
 const sidewall=mesh(g,new T.TorusGeometry(.227,.036,10,28),M.rubber,side*.098,0,0);sidewall.rotation.y=Math.PI/2;
 const rim=cyl(g,.176,.176,.033,M.bright,side*.101,0,0,24);rim.rotation.z=Math.PI/2;
 const inset=cyl(g,.129,.129,.018,M.darkSteel,side*.121,0,0,22);inset.rotation.z=Math.PI/2;
 const hub=cyl(g,.067,.067,.029,M.bright,side*.135,0,0,16);hub.rotation.z=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,spoke=box(g,.020,.11,.022,M.bright,side*.123,Math.cos(a)*.098,Math.sin(a)*.098);spoke.rotation.x=a;const bolt=cyl(g,.013,.013,.013,M.bright,side*.151,Math.cos(a)*.061,Math.sin(a)*.061,6);bolt.rotation.z=Math.PI/2;}
 return g;
}
function fender(p,q,z){const g=mesh(p,new T.TorusGeometry(WR+.042,.032,8,24,Math.PI),M.black,q*.657,.31,z);g.rotation.y=Math.PI/2;g.scale.z=1.26;}
export function makeMilkTruck(parent){
 const root=grp(parent),body=grp(root);root.userData.action='logistics';root.userData.vehicle='milk-truck';root.userData.front='+Z';
 for(const q of [-1,1])box(body,.125,.15,3.98,M.frame,q*.30,.435,-.015);
 for(const z of [-1.62,-.90,.72,1.82])box(body,1.0,.13,.15,M.frame,0,.43,z);
 mesh(body,cabShell,M.cab);windscreen(body);for(const q of [-1,1])door(body,q);
 // Air intake grille and sculpted two-tone bumper; the small orange bar is brand not paint overspill.
 block(body,.85,.285,.10,.08,M.cabShade,0,.782,2.055);
 block(body,.72,.21,.07,.058,M.black,0,.784,2.116);
 for(let i=0;i<5;i++)block(body,.645,.017,.026,.007,M.darkSteel,0,.70+i*.041,2.163);
 block(body,.985,.068,.11,.028,M.brand,0,.95,2.061);
 block(body,1.19,.17,.12,.055,M.black,0,.53,2.075);block(body,.98,.061,.14,.026,M.cabShade,0,.431,2.091);
 block(body,.24,.076,.027,.02,M.logoBase,0,.47,2.17);
 for(const q of [-1,1]){
  block(body,.22,.13,.074,.036,M.black,q*.445,.635,2.084);
  block(body,.131,.078,.045,.028,M.light,q*.424,.65,2.132);
  block(body,.045,.079,.045,.013,M.amber,q*.511,.65,2.133);
  fender(body,q,1.34);for(const z of [-1.48,-.78])fender(body,q,z);
  block(body,.18,.11,.08,.028,M.black,q*.49,.47,-2.14);
  block(body,.105,.061,.032,.02,M.red,q*.49,.483,-2.193);
  block(body,.032,.050,.034,.01,M.amber,q*.568,.485,-2.193);
  box(body,.16,.23,.07,M.rubber,q*.58,.40,-1.89);
 }
 block(body,1.13,.10,.10,.028,M.darkSteel,0,.37,-2.13);
 for(const q of [-1,1])for(let i=0;i<4;i++){const a=box(body,.075,.035,.02,i%2?M.logoBase:M.brand,q*(.39+i*.071),.37,-2.189);a.rotation.z=q*.50;}
 tank(body);
 const wheels=[];for(const z of [1.34,-.78,-1.48]){const ax=cyl(body,.047,.047,1.32,M.frame,0,WR,z,12);ax.rotation.z=Math.PI/2;for(const q of [-1,1])wheels.push(wheel(root,q*.665,z));}
 compact(body);for(const w of wheels)compact(w);return{root,body,wheels};
}
export function rollMilkTruck(car,distance){if(!Number.isFinite(distance))return;for(const w of car.wheels)w.rotation.x+=distance/(w.userData.radius||WR);}
