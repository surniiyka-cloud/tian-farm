import * as T from './vendor/three/three.module.min.mjs';
import {roadLayout,brickLayout} from './path-layout.mjs?v=241';
import {landscapingPlan} from './landscape-upgrades.mjs?v=2412';
const matt=(color,roughness=.85,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const paint={sand:matt(0xb99c74),snowSand:matt(0xb7986e),sand2:matt(0xe4cda1),brick:matt(0xb66e52),brick2:matt(0xc48265),brick3:matt(0x9f6250),grout:matt(0xd0bfb0),asphalt:matt(0x687d80),curb:matt(0xc9c9b9),metal:matt(0x40514c,.48,.45),gold:matt(0xc5a467,.55,.3),lamp:matt(0xffdf8d,.3,.04,{emissive:0xffcd6a,emissiveIntensity:.8}),white:matt(0xe4e0ce)};
paint.lamp.userData.nightLamp=true;
const g=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
function mesh(p,geo,mat,x=0,y=0,z=0){const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.castShadow=false;a.receiveShadow=true;p.add(a);return a;}
const box=(p,w,h,d,m,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,r1,r2,h,m,x,y,z,n=10)=>mesh(p,new T.CylinderGeometry(r1,r2,h,n),m,x,y,z);
function rectangle(root,[x,z,X,Z],mat,y,h){return box(root,X-x,h,Z-z,mat,(x+X)/2,y,(z+Z)/2);}
function paths(root,entries,surface,winter){
 const {pavement,curbs}=roadLayout(entries,surface==='sand'?.045:.075);
 const base=surface==='sand'?(winter?paint.snowSand:paint.sand):surface==='brick'?paint.grout:paint.asphalt;
 const ground=g(root);ground.userData.pathSurface=surface;
 for(const rect of pavement)rectangle(ground,rect,base,.072,.036);
 if(surface==='brick')for(const {rect,shade} of brickLayout(pavement))rectangle(ground,rect,[paint.brick,paint.brick2,paint.brick,paint.brick3,paint.brick2][shade],.101,.018);
 {const border=g(root);border.userData.roadCurbs=true;for(const rect of curbs)rectangle(border,rect,surface==='sand'?paint.sand2:paint.curb,surface==='sand'?.084:.104,surface==='sand'?.025:.055);}
}
function lamp(p,x,z,tier){const root=g(p,x,0,z);root.userData.landscapeLamp=true;
 cyl(root,.09,.14,.12,paint.metal,0,.06,0);cyl(root,.04,.055,1.12,paint.metal,0,.66,0);
 if(tier<3){box(root,.24,.31,.24,paint.lamp,0,1.36,0);for(const xx of [-.13,.13])for(const zz of [-.13,.13])box(root,.035,.33,.035,paint.metal,xx,1.35,zz);cyl(root,0,.24,.17,paint.metal,0,1.60,0,4);}
 else{const pole=cyl(root,.032,.04,.35,paint.metal,.12,1.27,0);pole.rotation.z=Math.PI/2;box(root,.34,.085,.20,paint.metal,.26,1.30,0);box(root,.29,.035,.16,paint.lamp,.26,1.253,0);if(tier>=4){const arm=cyl(root,.032,.04,.35,paint.metal,-.12,1.27,0);arm.rotation.z=Math.PI/2;box(root,.34,.085,.20,paint.metal,-.26,1.30,0);box(root,.29,.035,.16,paint.lamp,-.26,1.253,0);}if(tier>=5){box(root,.09,.21,.09,paint.gold,0,.27,0);cyl(root,.058,.058,.075,paint.gold,0,1.2,0);}if(tier>=6)cyl(root,.07,.09,.22,paint.gold,0,1.46,0);}
 return root;
}
export function makeFarmLandscaping(parent,{level,bounds,levels,winter=false,development}){
 const p=landscapingPlan(level,bounds,levels,development),root=g(parent);root.userData={asset:'territory',tier:p.tier,surface:p.surface};
 if(p.paths.length)paths(root,p.paths,p.surface,winter);
 for(const [x,z] of p.lights)lamp(root,x,z,p.tier);
 return root;
}
