import * as T from './vendor/three/three.module.min.mjs';
// Cutaway models follow the 20 approved interior sheets: open front and right
// side, tile central aisle, individual stalls, visible gable and rear wall.
const m=(color,roughness=.8,metalness=0,emit=0)=>new T.MeshStandardMaterial({color,roughness,metalness,...(emit?{emissive:0xffe6bc,emissiveIntensity:emit}:{})});
const P={wood:m(0xb27b43),wood2:m(0xc38d52),wood3:m(0xd2a46c),wood4:m(0x946335),cream:m(0xe5d5ba),cream2:m(0xcdbea7),green:m(0x657847),orange:m(0xd77932),steel:m(0xa6a7a1,.48,.45),darkSteel:m(0x6a6d65,.55,.42),dark:m(0x6e5842),tile:m(0xd3c2a8),tile2:m(0xc9b89d),slot:m(0x6e665b),hay:m(0xddb66c),hay2:m(0xe7cb83),hay3:m(0xcda45d),glass:m(0xdad7b3,.42),window:m(0xf8e8c8,.35,0,.35),lamp:m(0xeed4a1,.4,0,.8),white:m(0xf5ebda),black:m(0x3e403a),blue:m(0x779ca8),leaf:m(0x82985a)};
const boxGeo=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,7);
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;}
function mesh(p,geo,mat,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,mat);p.add(o);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;return o;}
const box=(p,w,h,d,mat,x,y,z)=>mesh(p,boxGeo,mat,x,y,z,w,h,d);
const bulb=(p,r,mat,x,y,z,sx=1,sy=1,sz=1)=>mesh(p,sphere,mat,x,y,z,r*sx,r*sy,r*sz);
function beam(p,a,b,mat,w=.09){const v=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(v),c=box(p,w,dir.length(),w,mat,0,0,0);c.position.copy(v.add(q).multiplyScalar(.5));c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return c;}
function cyl(p,r1,r2,h,mat,x,y,z){return mesh(p,new T.CylinderGeometry(r1,r2,h,16),mat,x,y,z);}
const layouts=[
 {rows:1,stalls:1,wall:'wood',rail:'wood3',front:'wood2',windows:2,backWindow:true},
 {rows:2,stalls:1,wall:'wood',rail:'wood3',front:'wood2',windows:3,pendants:1},
 {rows:2,stalls:3,wall:'wood',rail:'steel',front:'wood2',windows:3,pendants:2,vent:true,drains:true},
 {rows:2,stalls:3,wall:'wood',rail:'steel',front:'wood2',windows:3,pendants:2,braces:true,drains:true},
 {rows:2,stalls:3,wall:'wood',rail:'steel',front:'green',windows:3,pendants:2,shelves:true,hose:true,drains:true},
 {rows:2,stalls:4,wall:'wood',rail:'steel',front:'wood2',windows:3,pendants:3,braces:true,backDoors:true,drains:true},
 {rows:2,stalls:4,wall:'wood',rail:'white',front:'cream',windows:3,pendants:3,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'cream2',rail:'steel',front:'green',windows:3,linear:true,vent:true,steelFrame:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,vent:true,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,greenPosts:true,equipment:true,drains:true},
 {rows:2,stalls:4,wall:'wood',rail:'steel',front:'wood2',windows:3,linear:true,vent:true,floorGreen:true,drains:true},
 {rows:2,stalls:4,wall:'wood',rail:'steel',front:'orange',windows:3,linear:true,shelves:true,hose:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,backGlass:true,bench:true,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'cream2',rail:'steel',front:'green',windows:3,linear:true,vent:true,equipment:true,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'cream',windows:3,linear:true,brandWall:true,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'wood',rail:'steel',front:'wood2',windows:3,linear:true,shelves:true,cabinet:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,floorGreen:true,brandWall:true,cabinet:true,backDoors:true,greenPosts:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,backGlass:true,glassService:true,equipment:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,floorOrange:true,brandWall:true,hose:true,equipment:true,orangeStripe:true,drains:true},
 {rows:2,stalls:4,wall:'cream',rail:'steel',front:'green',windows:3,linear:true,floorGreen:true,brandWall:true,greenPosts:true,labCounter:true,greenStripe:true,drains:true}
];
export const interiorCityLayouts=layouts;
let brandMat=null;
function logo(p,x,y,z,w,h,flat=false){if(typeof document==='undefined')return;if(!brandMat){const t=new T.TextureLoader().load('./brand/pegasus.svg');t.colorSpace=T.SRGBColorSpace;brandMat=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}const o=mesh(p,new T.PlaneGeometry(w,h),brandMat,x,y,z);if(flat)o.rotation.x=-Math.PI/2;o.castShadow=false;return o;}
function window(p,x,y,z,w,h,rot=0){const g=group(p,x,y,z);g.rotation.y=rot;box(g,w+.12,h+.12,.10,P.wood3,0,0,0);box(g,w,h,.055,P.window,0,0,.055);for(const q of [-1,1])box(g,w*.5-.045,h-.04,.019,P.glass,q*w*.25,0,.085);box(g,.042,h,.045,P.wood3,0,0,.12);box(g,w,.045,.045,P.wood3,0,0,.12);return g;}
function louver(p,x,y,z,w,h,mat){box(p,w+.08,h+.07,.08,mat,x,y,z);box(p,w,h,.035,P.dark,x,y,z+.046);for(let i=0;i<5;i++){const o=box(p,w-.025,.046,.039,mat,x,y-h/2+(i+.5)*h/5,z+.073);o.rotation.x=-.32;}}
function hay(p,x,z,w,d){box(p,w,.085,d,P.hay,x,.21,z);for(let i=0;i<60;i++){let px=x+(Math.sin(i*17.1)+Math.sin(i*3.1))*.23*w,pz=z+Math.sin(i*5.73)*d*.43;const o=box(p,.14+(i%3)*.035,.013,.024,[P.hay2,P.hay3,P.hay][i%3],px,.26+(i%4)*.006,pz);o.rotation.y=i*2.39;}}
function trough(p,x,z,len){const g=group(p,x,.15,z);box(g,.32,.08,len,P.steel,0,.04,0);box(g,.04,.16,len,P.steel,-.14,.11,0);box(g,.04,.16,len,P.steel,.14,.11,0);for(const q of [-1,1])box(g,.32,.16,.045,P.steel,0,.11,q*len/2);box(g,.23,.062,len-.08,P.hay,0,.105,0);return g;}
function stallRow(p,x,z0,len,count,rail,front,side){
 const wi=1.48,n=count,step=len/n,inner=x-side*wi/2,outer=x+side*wi/2;
 for(let i=0;i<n;i++){const z=z0+(i+.5)*step;hay(p,x,z,wi-.12,step-.12);trough(p,inner-side*.20,z,step-.06);}
 for(let i=0;i<=n;i++){const z=z0+i*step;for(const x0 of [inner,outer])box(p,.10,.86,.10,rail,x0,.57,z);for(const yy of [.36,.65,.88])beam(p,[inner,yy,z],[outer,yy,z],rail,.052);if(i===0||i===n)box(p,wi-.11,.35,.075,front,x,.35,z);}
 for(const xx of [inner,outer]){for(const yy of [.56,.89])beam(p,[xx,yy,z0],[xx,yy,z0+len],rail,.055);for(let i=0;i<n;i++)for(let j=1;j<=4;j++){const pos=z0+i*step+j*step/5;box(p,.05,.43,.045,rail,xx,.66,pos);}}
}
function shelf(p,x,z){for(const q of [-1,1])box(p,.065,1.52,.40,P.wood3,x+q*.53,.92,z);for(const y of [.44,.94,1.42]){box(p,1.13,.08,.42,P.wood3,x,y,z);for(let i=0;i<4;i++){const r=.085+(i%2)*.018;cyl(p,r,r,.20,[P.cream2,P.green,P.steel,P.white][i],x-.39+i*.26,y+.15,z+.015);}}}
function serviceCounter(p,x,z){box(p,1.40,.75,.48,P.cream2,x,.54,z);box(p,1.48,.085,.52,P.steel,x,.96,z);for(const q of [-1,1])box(p,.66,.68,.045,P.green,x+q*.34,.57,z+.26);box(p,.38,.28,.25,P.white,x-.34,1.14,z);box(p,.25,.13,.025,P.blue,x-.34,1.17,z+.14);for(let i=0;i<4;i++)cyl(p,.042,.042,.16,P.steel,x+.09+i*.10,1.06,z+.05);}
function cabinet(p,x,z,green=true){box(p,.64,1.36,.42,green?P.green:P.cream2,x,.84,z);for(const q of [-1,1])box(p,.29,1.25,.04,green?P.green:P.cream,x+q*.15,.84,z+.23);box(p,.065,.19,.04,P.dark,x,.88,z+.26);}
function hose(p,x,z){const g=group(p,x,1.05,z);const ring=mesh(g,new T.TorusGeometry(.23,.026,10,38),P.green,0,0,0);for(let i=0;i<3;i++)mesh(g,new T.TorusGeometry(.19-i*.042,.018,8,32),P.green,0,0,.01);box(g,.29,.12,.08,P.dark,0,.18,-.02);}
function rearEquipment(p,x,z){box(p,.53,.80,.36,P.cream2,x,.65,z);box(p,.43,.29,.05,P.darkSteel,x,1.13,z+.205);box(p,.29,.15,.035,P.blue,x,1.13,z+.24);box(p,.52,.025,.40,P.steel,x,1.10,z);}
export function makeCityInterior(parent,index){
 const stage=Math.max(0,Math.min(19,index|0)),c=layouts[stage],g=group(parent),w=5.1,d=4.8,h=2.40,rise=1.05,rail=P[c.rail],wall=P[c.wall],frame=c.greenPosts?P.green:c.steelFrame?P.darkSteel:P.wood3;
 g.userData={asset:'inside',cityStage:stage,rows:c.rows,stalls:c.stalls};
 box(g,w,.18,d,P.tile2,0,.09,0);for(let i=0;i<9;i++)for(let j=0;j<9;j++){const dx=w/9,dz=d/9;box(g,dx-.013,.025,dz-.013,(i+j)%5===0?P.tile2:P.tile,(i-4)*dx,.193,(j-4)*dz);}
 // Open front and right side. Back & left walls with vertical cladding.
 box(g,w,h,.12,wall,0,h/2+.18,-d/2);box(g,.13,h,d,wall,-w/2,h/2+.18,0);const n=23;for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;box(g,w/n-.013,h-.09,.021,c.wall==='wood'?[P.wood,P.wood2,P.wood4][i%3]:wall,x,h/2+.18,-d/2+.073);}
 for(let i=0;i<21;i++){const z=-d/2+(i+.5)*d/21;box(g,.025,h-.09,d/21-.013,c.wall==='wood'?[P.wood,P.wood2][i%2]:wall,-w/2+.078,h/2+.18,z);}
 const triangle=new T.Shape();triangle.moveTo(-w/2,h+.18);triangle.lineTo(w/2,h+.18);triangle.lineTo(0,h+rise+.18);triangle.closePath();const triMat=wall.clone();triMat.side=T.DoubleSide;mesh(g,new T.ShapeGeometry(triangle),triMat,0,0,-d/2+.010);
 // Cutaway gable frame (no opaque roof obstructs the stalls), side beams.
 for(const x of [-w/2,w/2]){box(g,.16,h+.11,.16,frame,x,h/2+.2,-d/2+.08);if(x<0)box(g,.16,h+.11,.16,frame,x,h/2+.2,d/2-.05);}
 for(const q of [-1,1]){beam(g,[q*w/2,h+.18,-d/2],[0,h+rise+.18,-d/2],P.wood3,.16);beam(g,[q*w/2,h+.18,-d/2+.14],[0,h+rise+.18,-d/2+.14],frame,.10);beam(g,[q*w*.25,h+.18,-d/2+.14],[0,h+rise*.62+.18,-d/2+.14],frame,.105);}
 beam(g,[-w/2,h+.18,-d/2+.12],[w/2,h+.18,-d/2+.12],frame,.16);beam(g,[0,h+.18,-d/2+.12],[0,h+rise+.18,-d/2+.12],frame,.11);
 beam(g,[-w/2,h+.18,-d/2],[-w/2,h+.18,d/2],frame,.16);
 // A shallow cutaway roof strip over the left wall, visible rafters above
 // the open floor, and a front post preserve the characteristic house shape.
 const angle=Math.atan2(rise,w/2),overhang=box(g,.48,.12,d+.12,P.wood3,-w/2+.18,h+.26,0);overhang.rotation.z=angle;
 for(let i=0;i<5;i++)beam(g,[-w/2,h+.18,-d/2+i*d/4],[-w/2+.70,h+.18+.70*Math.tan(angle),-d/2+i*d/4],frame,.09);
 if(stage===0)box(g,.32,.060,.094,P.lamp,0,h+.02,-d/2+.15);
 if(c.braces){for(const x of [-2,0,2])box(g,.18,.13,.035,P.steel,x,h+.13,-d/2+.19);}
 for(let i=0;i<c.windows;i++){const zz=-d/2+.65+i*(d-1.1)/c.windows;window(g,-w/2+.115,1.71,zz,Math.min(.88,(d-1.1)/c.windows-.13),.71,Math.PI/2);}
 if(c.backWindow)window(g,0,1.86,-d/2+.12,.82,.59);
 if(c.vent){louver(g,-.75,2.0,-d/2+.12,.79,.34,frame);louver(g,.67,2.0,-d/2+.12,.95,.34,frame);}
 if(c.greenStripe||c.orangeStripe){const col=c.greenStripe?P.green:P.orange;box(g,w,.17,.041,col,0,1.02,-d/2+.11);box(g,.042,.17,d,col,-w/2+.11,1.02,0);}
 const len=c.stalls===1?2.75:3.40,z0=c.stalls===1?-.9:-1.55;stallRow(g,-1.69,z0,len,c.stalls,rail,P[c.front],-1);if(c.rows===2)stallRow(g,1.69,z0,len,c.stalls,rail,P[c.front],1);
 if(c.drains)for(const q of [-1,1]){box(g,.12,.026,3.54,P.slot,q*.88,.215,.13);for(let k=0;k<30;k++)box(g,.105,.018,.034,P.steel,q*.88,.232,-1.55+k*.117);}
 if(c.floorGreen||c.floorOrange){const col=c.floorOrange?P.orange:P.green;for(const q of [-1,1])box(g,.050,.013,3.34,col,q*.60,.225,.21);logo(g,0,.238,1.05,.44,.25,true);}
 if(c.pendants){for(let i=0;i<c.pendants;i++){const x=(i-(c.pendants-1)/2)*1.25;beam(g,[x,h+.35,-1.6],[x,2.27,-1.6],P.darkSteel,.025);cyl(g,.18,.10,.12,P.darkSteel,x,2.25,-1.6);cyl(g,.16,.16,.025,P.lamp,x,2.184,-1.6);}}
 if(c.linear){box(g,1.65,.052,.09,P.lamp,0,h+.10,-d/2+.23);for(const q of [-1,1]){const L=box(g,1.02,.049,.10,P.lamp,q*1.35,h+.41,-d/2+.22);L.rotation.z=-q*.35;}}
 if(c.backDoors){for(const q of [-1,1]){box(g,.64,1.40,.085,c.wall==='wood'?P.wood3:P.cream2,q*.34,.90,-d/2+.125);box(g,.055,.17,.055,P.dark,q*.07,.91,-d/2+.18);}}
 if(c.backGlass){for(let i=0;i<4;i++)window(g,-1.57+i*1.04,1.67,-d/2+.13,.91,.99,0);}
 if(c.glassService){for(let i=0;i<4;i++)window(g,-1.57+i*1.04,.79,-d/2+.13,.91,.81,0);}
 if(c.bench){box(g,1.0,.13,.43,P.wood3,0,.68,-d/2+.38);for(const q of [-1,1])box(g,.09,.49,.09,P.wood4,q*.39,.43,-d/2+.38);box(g,.26,.24,.25,P.cream2,-.68,.37,-d/2+.38);bulb(g,.18,P.leaf,-.68,.59,-d/2+.38);}
 if(c.shelves)shelf(g,-1.47,-d/2+.37);if(c.hose)hose(g,1.50,-d/2+.22);if(c.cabinet)cabinet(g,1.50,-d/2+.35);if(c.equipment){rearEquipment(g,1.74,-d/2+.30);if(stage>=13)rearEquipment(g,.97,-d/2+.30);}
 if(c.labCounter){serviceCounter(g,-1.03,-d/2+.38);rearEquipment(g,1.65,-d/2+.38);cyl(g,.24,.25,1.02,P.steel,.73,.75,-d/2+.35);}
 if(c.brandWall)logo(g,0,2.09,-d/2+.18,1.02,.55);
 return g;
}
