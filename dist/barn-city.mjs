import * as T from './vendor/three/three.module.min.mjs';
import {detailSurface,detailPalette} from './material-detail.mjs?v=2418';
// Twenty architectural configurations correspond one-to-one to the approved
// exterior reference cards (not just five reskins). All are real 3D geometry.
const mat=(color,roughness=.77,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const M={wood:mat(0xb5793e),woodLight:mat(0xd2a367),woodDark:mat(0x80552f),woodDeep:mat(0x654425),cream:mat(0xebdcc3),cream2:mat(0xd8c6a9),stone:mat(0xb6ab95),stoneDark:mat(0x927c62),gray:mat(0x6e6861),greenRoof:mat(0x697b4a,.76),darkRoof:mat(0x565652,.75),tanRoof:mat(0x969184,.8),redRoof:mat(0xaa5a44,.75),greenDoor:mat(0x657849),grayDoor:mat(0xccbfa9),orange:mat(0xe88739),brandOrange:mat(0xe85222),greenStripe:mat(0x507747),steel:mat(0x969c95,.53,.42),iron:mat(0x4c4941,.62,.35),pane:mat(0x7d8c86,.40,.12),glass:mat(0x6e8d8b,.38,.07),amberGlass:mat(0x9b865e,.50,.07),solar:mat(0x394b60,.40,.13),solarEdge:mat(0xa6a7a0,.55,.3),brick:mat(0xad654a),brick2:mat(0xb67a58),mortar:mat(0xccad8a),hay:mat(0xc9a15f),hayDark:mat(0xa7804a),leaf:mat(0x82945b),leaf2:mat(0xa8ad6b),leaf3:mat(0x61794d),light: new T.MeshStandardMaterial({color:0xffe6b9,emissive:0xd9a34b,emissiveIntensity:.3})};
const woods=[0xb0783c,0xbd884c,0xc28b4d,0xaf753d,0xc39357,0xb67d44,0xc18a4d].map(c=>mat(c));
M.glass.userData.nightWindow=true;M.amberGlass.userData.nightWindow=true;M.light.userData.nightLamp=true;
const panels=[0xe8dbc4,0xe5d6be,0xeedfc8,0xe4d5ba,0xe9dbc5].map(c=>mat(c));
const brickMats=[0xac6147,0xb56a4c,0xc38161,0x9f5744].map(c=>mat(c));
const stoneMats=[0xb2a491,0xb9ac99,0xa99a85,0xc1b4a1].map(c=>mat(c));
const geoBox=new T.BoxGeometry(1,1,1),geoSphere=new T.SphereGeometry(1,10,7);
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
const mesh=(p,geometry,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;};
const box=(p,w,h,d,m,x,y,z)=>mesh(p,geoBox,m,x,y,z,w,h,d);
// A soft molded rim catches the light on cabinets, doors and stone plinths.
// The unit geometry is cached; its bound is identical to the former box.
const bevelBoxGeo=new T.BoxGeometry(1,1,1,6,6,6);
{const p=bevelBoxGeo.attributes.position,n=bevelBoxGeo.attributes.normal;const remap=x=>Math.sign(x)*(Math.abs(x)>.49?.5:Math.abs(x)>.30?.465:Math.abs(x)>.12?.43:0);for(let i=0;i<p.count;i++){const a=remap(p.getX(i)),b=remap(p.getY(i)),c=remap(p.getZ(i)),cl=x=>Math.max(-.43,Math.min(.43,x)),u=new T.Vector3(a-cl(a),b-cl(b),c-cl(c)).normalize();p.setXYZ(i,cl(a)+u.x*.07,cl(b)+u.y*.07,cl(c)+u.z*.07);n.setXYZ(i,u.x,u.y,u.z);}p.needsUpdate=true;n.needsUpdate=true;bevelBoxGeo.computeBoundingSphere();}
const easedBox=(p,w,h,d,m,x,y,z)=>mesh(p,bevelBoxGeo,m,x,y,z,w,h,d);
const ball=(p,x,y,z,r,m,sx=1,sy=1,sz=1)=>mesh(p,geoSphere,m,x,y,z,r*sx,r*sy,r*sz);
function beam(p,a,b,m,w=.10,d=w){const v=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(v),c=box(p,w,dir.length(),d,m,0,0,0);c.position.copy(v.add(q).multiplyScalar(.5));c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return c;}
function cyl(p,r1,r2,h,m,x,y,z){return mesh(p,new T.CylinderGeometry(r1,r2,h,20),m,x,y,z);}
function face(p,w,h,rise,z,m){const shape=new T.Shape();shape.moveTo(-w/2,h);shape.lineTo(w/2,h);shape.lineTo(0,h+rise);shape.closePath();const mat=m.clone();mat.side=T.DoubleSide;return mesh(p,new T.ShapeGeometry(shape),mat,0,0,z);}
function materialTexture(){
 detailPalette(M,{timber:['wood','woodLight','woodDark','woodDeep'],plaster:['cream','cream2'],concrete:['stone','stoneDark','mortar','brick','brick2'],roof:['greenRoof','darkRoof','tanRoof','redRoof'],painted:['greenDoor','grayDoor','gray','greenStripe'],steel:['steel','solarEdge'],iron:['iron'],glass:['pane','glass','amberGlass'],solar:['solar']});
 for(const m of woods)detailSurface(m,'timber');for(const m of panels)detailSurface(m,'plaster');for(const m of [...brickMats,...stoneMats])detailSurface(m,'concrete');
}
let logo=null;
function brand(p,x,y,z,w,h){if(typeof document==='undefined')return;if(!logo){const t=new T.TextureLoader().load('./brand/pegasus.svg');t.colorSpace=T.SRGBColorSpace;logo=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}const q=mesh(p,new T.PlaneGeometry(w,h),logo,x,y,z);q.castShadow=false;return q;}
let wordMat=null;function brandWord(p,x,y,z,w,h){if(typeof document==='undefined')return;if(!wordMat){const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 54px Arial';ctx.fillStyle='#e85222';ctx.fillText('ТИАН-ФЕРМА',256,50);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;wordMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide});}const q=mesh(p,new T.PlaneGeometry(w,h),wordMat,x,y,z);q.castShadow=false;}
const configs=[
 {roof:'tanRoof',wall:'wood',door:'wood',windows:1,base:'wood',truss:true,hay:true},
 {roof:'greenRoof',wall:'wood',door:'wood',windows:2,base:'stone',truss:true},
 {roof:'darkRoof',wall:'wood',door:'wood',windows:2,base:'block',awning:'gray',step:true,gutter:true},
 {roof:'greenRoof',wall:'wood',door:'wood',windows:2,base:'stone',vent:3,louver:true,sideLouver:true},
 {roof:'greenRoof',wall:'wood',door:'wood',windows:2,base:'block',vent:3,sideLouver:true,porch:true,gutter:true},
 {roof:'darkRoof',wall:'wood',door:'wood',windows:2,base:'block',truss:true,step:true,lamp:true,gutter:true},
 {roof:'greenRoof',wall:'wood',door:'wood',windows:3,base:'block',vent:2,truss:true,sideLouver:true,lamp:true,gutter:true},
 {roof:'redRoof',wall:'brick',door:'wood',windows:2,base:'stone',vent:2,annex:'right',lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'grayDoor',windows:3,base:'stone',vent:2,louver:true,sideLouver:true,accent:'orange',lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'grayDoor',windows:3,base:'stone',vent:2,sideLouver:true,accent:'green',stripe:'green',logo:true,skylight:true,simpleDoor:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:4,base:'stone',vent:2,boxVent:true,louver:true,accent:'green',lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:4,base:'stone',vent:2,truss:true,awning:'orange',bollards:true,accent:'gray',lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:4,base:'stone',monitor:true,frontWindows:true,accent:'green',gutter:true},
 {roof:'greenRoof',wall:'cream',door:'glass',windows:4,base:'stone',vent:3,annex:'garage',accent:'orange',logo:true,potted:true,glassEntry:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:5,base:'stone',shed:true,solar:true,louver:true,accent:'green',lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:4,base:'stone',vent:3,boxVent:true,louver:true,stripe:'orange',accent:'gray',rearWing:true,lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'greenDoor',windows:4,base:'stone',vent:3,annex:'left',porch:true,truss:true,accent:'gray',stripe:'orange',potted:true,lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'glass',windows:5,base:'stone',vent:3,solar:true,glassFront:true,louver:true,accent:'green',gutter:true},
 {roof:'darkRoof',wall:'cream',door:'greenDoor',windows:5,base:'stone',vent:3,accent:'orange',portal:true,logo:true,potted:true,sideDark:true,lamp:true,gutter:true},
 {roof:'greenRoof',wall:'cream',door:'glass',windows:5,base:'stone',vent:3,solar:true,logo:true,word:true,accent:'orange',portal:true,glassEntry:true,potted:true,silos:true,sideDark:true,gutter:true}
];
export const barnCityConfigs=configs;
function trimMaterial(config){return config.accent==='orange'?M.orange:config.accent==='gray'?M.gray:config.accent==='green'?M.greenDoor:M.woodLight;}
function roofSlopes(p,w,d,h,rise,material,config){
 const shed=config.shed,angle=Math.atan2(rise,shed?w:w/2),tan=Math.tan(angle),over=.16,panels=[];
 if(shed){const len=Math.hypot(w,rise)+2*over;const panel=box(p,len,.13,d+.35,material,0,h+rise/2,0);panel.rotation.z=-angle;panels.push({side:1,cx:0,cy:h+rise/2,len,angle});}
 else{for(const side of [-1,1]){const len=Math.hypot(w/2,rise)+.24,panel=box(p,len,.13,d+.35,material,side*w/4,h+rise/2,0);panel.rotation.z=-side*angle;panels.push({side,cx:side*w/4,cy:h+rise/2,len,angle:side*angle});}box(p,.14,.12,d+.42,material,0,h+rise+.09,0);}
 // Standing seams run down each roof plane, not horizontally.
 for(const a of panels){const ribs=Math.ceil(d/.185);for(let k=0;k<=ribs;k++){const z=-d/2-.12+k*(d+.24)/ribs;const seam=box(p,a.len,.032,.031,material,a.cx,a.cy+.089,z);seam.rotation.z=-a.angle;}
  if((config.solar||config.skylight)&&a.side===1){
   const count=config.solar?3:2,rows=config.solar?3:1;
   for(let i=0;i<count;i++)for(let j=0;j<rows;j++){const x=a.cx+(j-(rows-1)/2)*.49,z=(i-(count-1)/2)*.83,y=a.cy+.145-(x-a.cx)*Math.tan(a.angle),panel=box(p,.48,.045,.78,config.solar?M.solar:M.glass,x,y,z);panel.rotation.z=-a.angle;const f=box(p,.48,.026,.033,M.solarEdge,x,y+.027,z-.39);f.rotation.z=-a.angle;for(let fz=-.25;fz<=.26;fz+=.25){const line=box(p,.45,.008,.014,M.solarEdge,x,y+.035,z+fz);line.rotation.z=-a.angle;}}
  }
 }
 if(config.monitor){const l=.92;box(p,l,.42,d-.48,M.cream,0,h+rise+.13,0);for(const q of [-1,1]){for(let i=0;i<6;i++)louver(p,q*.48,h+rise+.13,-(d-1)/2+i*(d-1)/5,.32,.38,M.greenDoor,q*Math.PI/2);const panel=box(p,.66,.095,d-.24,material,q*.24,h+rise+.41,0);panel.rotation.z=-q*.24;}}
}
function louver(p,x,y,z,w,h,frame,yaw=0){const g=group(p,x,y,z);g.rotation.y=yaw;box(g,w+.12,h+.12,.075,frame,0,0,0);box(g,w,h,.025,M.woodDeep,0,0,.043);for(let i=0;i<5;i++){const slat=box(g,w-.025,.045,.037,frame,0,-h/2+(i+.5)*h/5,.064);slat.rotation.x=-.30;}return g;}
function window(p,x,y,z,w,h,frame,yaw=0,glazed=false){const g=group(p,x,y,z);g.rotation.y=yaw;box(g,w+.13,h+.13,.075,frame,0,0,0);box(g,w,h,.048,glazed?M.amberGlass:M.glass,0,0,.047);box(g,.047,h+.025,.031,frame,0,0,.081);box(g,w+.022,.045,.031,frame,0,0,.081);if(glazed){for(const i of [-1,1]){box(g,w*.21,.18,.012,M.woodDark,i*w*.27,-.11,.075);box(g,w*.18,.029,.015,M.hay,i*w*.27,-.035,.09);}}return g;}
function doors(p,x,z,w,h,config,frame){const g=group(p,x,0,z),glass=config.glassEntry||config.glassFront;
 box(g,w+.14,h+.10,.12,frame,0,h/2+.18,.02);
 if(glass){const n=config.glassFront?6:4,span=w/n;box(g,w,h,.055,M.amberGlass,0,h/2+.18,.101);for(let i=0;i<=n;i++)box(g,.060,h+.03,.045,M.cream2,-w/2+i*span,h/2+.18,.135);box(g,w,.065,.045,M.cream2,0,h*.72+.18,.135);for(const q of [-1,1])box(g,.05,.33,.06,M.iron,q*.08,1.05,.17);}
 else{const doorMat=M[config.door];for(const q of [-1,1]){const x=q*w*.25;easedBox(g,w*.48,h,.092,doorMat,x,h/2+.18,.10);for(let i=1;i<5;i++)box(g,.022,h-.04,.023,config.door==='wood'?M.woodDeep:frame,x-w*.24+i*w*.48/5,h/2+.18,.156);if(!config.simpleDoor){for(const y of [.29,h+.04])box(g,w*.47,.11,.07,frame,x,y,.169);beam(g,[x-w*.20,.33,.173],[x+w*.20,h-.02,.173],doorMat,.09,.062);beam(g,[x+w*.20,.33,.173],[x-w*.20,h-.02,.173],doorMat,.09,.062);}for(const y of [.47,h-.21])box(g,.24,.065,.05,M.iron,x+q*w*.14,y,.204);box(g,.055,.23,.06,M.iron,q*.085,1.08,.208);}}
 return g;
}
function lamp(p,x,y,z){box(p,.12,.17,.10,M.iron,x,y,z);box(p,.096,.155,.14,M.light,x,y-.02,z+.08);box(p,.16,.055,.17,M.iron,x,y+.106,z+.08);}
function planter(p,x,z){box(p,.53,.26,.45,M.cream,x,.17,z);for(let i=0;i<6;i++)ball(p,x+Math.sin(i*2.39)*.16,.33+(i%3)*.06,z+Math.cos(i*2.39)*.12,.155,[M.leaf,M.leaf2,M.leaf3][i%3],.9,1.10,.85);}
function masonry(p,w,d,y0,h,mats,brick=false){const sy=brick?.13:.18,sz=brick?.31:.46,n=Math.ceil(h/sy);for(let r=0;r<n;r++){
 const y=y0+(r+.5)*h/n;
 for(let i=0;i<Math.ceil(w/sz);i++){const count=Math.ceil(w/sz),x=-w/2+(i+.5)*w/count,offset=(r%2?sz*.05:0);for(const q of [-1,1])box(p,w/count-.023,h/n-.021,.04,mats[(i+r*3+q+4)%mats.length],x+offset,y,q*(d/2+.02));}
 const length=Math.ceil(d/sz);for(let i=0;i<length;i++){const z=-d/2+(i+.5)*d/length;for(const q of [-1,1])box(p,.04,h/n-.021,d/length-.024,mats[(i*3+r+q+4)%mats.length],q*(w/2+.025),y,z);}
 }}
function cladding(p,w,d,y0,h,materials){const n=Math.ceil(w/.21),nz=Math.ceil(d/.22);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;for(const q of [-1,1])box(p,w/n-.012,h,.035,materials[(i+q+materials.length)%materials.length],x,y0+h/2,q*(d/2+.013));}for(let i=0;i<nz;i++){const z=-d/2+(i+.5)*d/nz;for(const q of [-1,1])box(p,.035,h,d/nz-.012,materials[(i+2+q)%materials.length],q*(w/2+.012),y0+h/2,z);}}
function vent(p,x,y,z,isBox){if(isBox){box(p,.37,.31,.37,M.steel,x,y+.14,z);box(p,.41,.075,.42,M.gray,x,y+.328,z);for(let i=0;i<3;i++)box(p,.28,.036,.035,M.iron,x,y+.08+i*.073,z+.195);}else{cyl(p,.115,.14,.36,M.steel,x,y+.15,z);cyl(p,.19,.19,.07,M.gray,x,y+.335,z);cyl(p,.112,.12,.055,M.steel,x,y+.396,z);}}
function annex(p,config,w,d,h){const right=['right','garage'].includes(config.annex),q=right?1:-1;const x=q*(w/2+.29),z=d/2-.42,wi=config.annex==='garage'?.95:.82,dep=.95,ht=config.annex==='garage'?1.55:1.75;const g=group(p,x,0,z);
 box(g,wi+.08,.13,dep+.10,M.stone,0,.065,0);box(g,wi,ht,dep,M.cream,0,ht/2+.13,0);box(g,wi+.16,.12,dep+.12,M[config.roof],0,ht+.19,0);box(g,.49,ht-.26,.065,config.annex==='garage'?M.grayDoor:M.greenDoor,0,ht/2+.05,dep/2+.04);for(let i=0;i<5;i++)box(g,.43,.025,.025,M.gray,0,.35+i*.21,dep/2+.08);if(config.annex==='right')window(g,0,1.25,dep/2+.045,.33,.36,M.woodLight);}
export function makeCityBarn(parent,index){
 materialTexture();const stage=Math.max(0,Math.min(19,index|0)),c=configs[stage],g=group(parent),w=c.annex?3.92:4.20+Math.min(stage,12)*.032,d=3.45+Math.min(stage,15)*.027,h=2.28+Math.min(stage,15)*.021,rise=c.shed?.70:.90+Math.min(stage,10)*.015,z=d/2,frame=trimMaterial(c),base=c.base==='block'?.53:c.base==='stone'?.27:.16;
 g.userData={asset:'barn',action:'barn',cityStage:stage,width:w,depth:d,height:h,rise};
 easedBox(g,w+.24,.12,d+.25,M.stone,0,.06,0);
 box(g,w,h,d,M[c.wall],0,h/2+.12,0);
 if(c.wall==='wood')cladding(g,w,d,base,h-base+.12,woods);
 else if(c.wall==='brick'){masonry(g,w,d,base,h-base+.12,brickMats,true);}
 else cladding(g,w,d,base,h-base+.12,panels);
 box(g,w+.055,base,d+.055,c.base==='wood'?M.woodDark:M.stone,0,base/2+.06,0);
 if(c.base==='block')masonry(g,w+.05,d+.05,.07,base-.035,stoneMats,false);
 for(const q of [-1,1])for(const s of [-1,1])box(g,.125,h-base+.08,.125,c.wall==='wood'?M.woodLight:frame,q*w/2,h/2+base*.45,s*d/2);
 if(c.stripe){const sm=c.stripe==='green'?M.greenStripe:M.orange;for(const q of [-1,1]){box(g,.052,.25,d+.025,sm,q*(w/2+.032),.79,0);box(g,w+.03,.25,.052,sm,0,.79,q*(z+.032));}}
 const gableMat=c.wall==='brick'?M.wood:M[c.wall];if(c.shed){const shape=new T.Shape();shape.moveTo(-w/2,h+.12);shape.lineTo(w/2,h+.12);shape.lineTo(-w/2,h+rise+.12);shape.closePath();for(const q of [-1,1]){const m=gableMat.clone();m.side=T.DoubleSide;mesh(g,new T.ShapeGeometry(shape),m,0,0,q*(z+.012));}}
 else{for(const q of [-1,1])face(g,w,h+.12,rise,q*(z+.013),gableMat);for(const q of [-1,1])beam(g,[q*w/2,h+.12,z+.062],[0,h+rise+.12,z+.062],frame,.135,.12);}
 box(g,w,.13,.12,frame,0,h+.075,z+.07);if(c.truss){beam(g,[0,h+.12,z+.085],[0,h+rise+.05,z+.085],frame,.12);for(const q of [-1,1])beam(g,[q*w*.24,h+.12,z+.085],[0,h+rise*.55+.12,z+.085],frame,.105);}
 if(c.louver)louver(g,0,h+.39,z+.07,c.boxVent?.78:.66,.31,frame);
 const dw=c.glassFront?w-.30:c.glassEntry?2.45:1.93,dh=c.glassFront?1.57:1.76;
 doors(g,0,z+.075,dw,dh,c,frame);
 if(c.frontWindows){for(const q of [-1,1])window(g,q*1.52,1.44,z+.05,.69,.79,frame);}
 const windows=c.windows;for(const q of [-1,1])for(let i=0;i<windows;i++){const zz=-d/2+(i+.5)*d/windows,wi=Math.min(.73,d/windows-.16),hh=(c.glassFront||c.sideDark)?.95:.61;const y=(c.glassFront||c.sideDark)?1.50:1.55;if(c.sideLouver)louver(g,q*(w/2+.06),y,zz,wi,hh,frame,q*Math.PI/2);else window(g,q*(w/2+.055),y,zz,wi,hh,c.sideDark?M.gray:frame,q*Math.PI/2,c.glassFront||stage>=10);}
 if(c.sideDark){for(const q of [-1,1])box(g,.038,.72,d,M.gray,q*(w/2+.032),.5,0);}
 roofSlopes(g,w,d,h+.12,rise,M[c.roof],c);
 if(c.vent){for(let i=0;i<c.vent;i++){const x=c.boxVent?.56:.35,zz=-d*.28+i*(d*.56/Math.max(1,c.vent-1)),yy=h+.12+rise-(x/(w/2))*rise;vent(g,x,yy,zz,c.boxVent);}}
 if(c.gutter){for(const q of [-1,1]){const t=cyl(g,.050,.050,d+.28,M.steel,q*(w/2+.10),h+.12,0);t.rotation.x=Math.PI/2;cyl(g,.040,.040,h-.08,M.steel,q*(w/2+.10),h/2+.08,z+.13);}}
 if(c.awning){const a=box(g,dw+.45,.13,.69,M[c.awning],0,2.14,z+.35);a.rotation.x=.21;for(const q of [-1,1])beam(g,[q*(dw/2),1.81,z+.10],[q*(dw/2),2.12,z+.63],M.woodDark,.075);}
 if(c.porch){const g2=group(g,0,0,z+.23);const pw=dw+.78,pd=.61,ph=2.06,pr=.48;for(const q of [-1,1]){box(g2,.17,ph,.17,M.woodLight,q*pw/2,ph/2+.07,pd/2);box(g2,.27,.39,.27,M.stone,q*pw/2,.22,pd/2);beam(g2,[q*pw/2,ph,pd/2],[0,ph+pr,pd/2],M.woodLight,.10);}roofSlopes(g2,pw,pd,ph,pr,M[c.roof],{});}
 if(c.portal){for(const q of [-1,1]){box(g,.16,h+.06,.20,M.brandOrange,q*(dw/2+.18),h/2+.1,z+.13);beam(g,[q*(dw/2+.18),h+.12,z+.16],[0,h+rise+.12,z+.16],M.brandOrange,.16,.18);}box(g,dw+.34,.15,.25,M.brandOrange,0,dh+.28,z+.18);}
 if(c.logo)brand(g,0,h+.40,z+.126,.86,.46);if(c.word)brandWord(g,0,h+.07,z+.14,1.48,.26);
 if(c.lamp||c.porch){for(const q of [-1,1])lamp(g,q*(dw/2+.26),1.83,z+.15);}
 easedBox(g,dw+.20,.075,.55,M.stone,0,.055,z+.26);if(c.step)box(g,dw+.37,.10,.53,M.woodLight,0,.11,z+.32);
 if(c.hay){for(let i=0;i<3;i++){box(g,.47,.35,.42,M.hay,w/2-.30+(i%2)*.14,.28+(i>1?.33:0),z+.23);for(const q of [-1,1])box(g,.025,.36,.43,M.hayDark,w/2-.30+(i%2)*.14+q*.13,.28+(i>1?.33:0),z+.23);}}
 if(c.bollards){for(const q of [-1,1])cyl(g,.065,.073,.51,M.orange,q*(dw/2+.45),.28,z+.39);}
 if(c.potted){for(const q of [-1,1])planter(g,q*(dw/2+.40),z+.36);}
 if(c.annex)annex(g,c,w,d,h);
 if(c.rearWing){const x=-w/2+.35;box(g,.8,1.75,.8,M.cream,x,.99,-d/2-.20);box(g,.98,.12,1.05,M.greenRoof,x,1.94,-d/2-.20);}
 if(c.silos){for(let i=0;i<3;i++){const x=.38+i*.63,zz=-d/2-.39;const r=.265;cyl(g,r,r,2.4+i*.12,M.steel,x,1.48+i*.06,zz);ball(g,x,2.71+i*.12,zz,r,M.steel,1,.50,1);for(const q of [-1,1])box(g,.065,.42,.065,M.steel,x+q*.18,.22,zz);}}
 return g;
}
