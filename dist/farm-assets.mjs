import {makeFarmLandscaping} from './landscape-farm.mjs?v=2501';
// Passport-based, fully three-dimensional farm furniture and scenery.
// All coordinates are local to each object. Every tier keeps a consistent
// footprint so the existing animal and worker navigation remains valid.
import * as T from './vendor/three/three.module.min.mjs';
import {makeCityTerritory,territoryCityNames} from './territory-city.mjs?v=2500';
import {staffCityNames} from './staff-city.mjs?v=241';
import {makeCityDrinker,drinkerCityNames} from './drinker-city.mjs?v=2418';
import {makeCityFeeder,feederCityNames} from './feeder-city.mjs?v=2418';
import {makeCityLab,labCityNames} from './lab-city.mjs?v=2418';
import {makeCityStorage,storageCityNames} from './storage-city.mjs?v=2418';
import {makeCityMilker,milkerCityNames} from './milker-city.mjs?v=2418';
const m=(color,roughness=.76,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const palette={
 wood:m(0xa06636),wood2:m(0xc58947),wood3:m(0x81502c),dark:m(0x5a3a22),grain:m(0x714421),
 cream:m(0xf6e6c9),white:m(0xfff9eb),stone:m(0xb9a893),stone2:m(0xa6a49a),grout:m(0x867c6d),
 steel:m(0xb9b5ad,.31,.70),steelDark:m(0x696b68,.37,.56),steelLight:m(0xe4ded0,.27,.54),
 orange:m(0xe85a20,.49),green:m(0x40953e,.5),leaf:m(0x638d37),leaf2:m(0x88af45),leaf3:m(0x3f742c),
 black:m(0x383633),rubber:m(0x40372c),hay:m(0xe5b34d),hay2:m(0xf6ce64),hay3:m(0xb8822d),
 water:m(0x5daac7,.22,.05),waterLight:m(0x9ad5e2,.2),glass:m(0xacc4bc,.17,.05,{transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide}),
 led:m(0x8bee56,.35,0,{emissive:0x5fca28,emissiveIntensity:.7}),screen:m(0x18352e,.25),
 lamp:m(0xffe4a4,.35,0,{emissive:0xf5b34a,emissiveIntensity:.5}), snow:m(0xf1f6f7),
 pink:m(0xe99db7),purple:m(0xa475b9),blossom:m(0xf8ddaa)
};
const P=palette;
let texturesReady=false;
function initTextures(){if(texturesReady||typeof document==='undefined')return;texturesReady=true;
 const make=(straw=false)=>{const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#ded9cc';c.fillRect(0,0,256,128);let seed=179;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<220;i++){const y=rnd()*128,x=rnd()*256,len=straw?9+rnd()*24:35+rnd()*180;c.strokeStyle=i%4===0?'#aaa49a':'#eee9df';c.globalAlpha=.12+rnd()*.16;c.lineWidth=straw?.7+rnd()*1.7:.6+rnd()*1.1;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+len*.28,y+(rnd()-.5)*(straw?20:4),x+len*.70,y+(rnd()-.5)*(straw?20:5),x+len,y+(rnd()-.5)*(straw?22:5));c.stroke();}
 if(!straw){c.globalAlpha=.15;for(let i=0;i<3;i++){const x=40+i*86,y=36+i*27;for(let k=1;k<5;k++){c.strokeStyle=k%2?'#8f8272':'#efe6d6';c.beginPath();c.ellipse(x,y,5+k*5,1.8+k,0,0,Math.PI*2);c.stroke();}}}
 c.globalAlpha=1;const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 const wood=make(),hay=make(true);for(const mat of [P.wood,P.wood2,P.wood3,P.dark]){mat.map=wood;mat.needsUpdate=true;}for(const mat of [P.hay,P.hay2]){mat.map=hay;mat.needsUpdate=true;}
}
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
function put(parent,geo,mat,x=0,y=0,z=0){initTextures();const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a}
function cube(p,w,h,d,mat,x=0,y=0,z=0){return put(p,new T.BoxGeometry(w,h,d),mat,x,y,z)}
// Actual bevels, rather than a flat rectangle with a painted border.
function round(p,w,h,d,mat,x=0,y=0,z=0,r=.04){if(Math.min(w,h,d)<.055||r<.012)return cube(p,w,h,d,mat,x,y,z);r=Math.min(r,w*.48,h*.48,d*.48);const g=new T.BoxGeometry(w,h,d,3,3,3),v=g.attributes.position;const q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();for(let i=0;i<v.count;i++){q.fromBufferAttribute(v,i);a.set(T.MathUtils.clamp(q.x,-w/2+r,w/2-r),T.MathUtils.clamp(q.y,-h/2+r,h/2-r),T.MathUtils.clamp(q.z,-d/2+r,d/2-r));b.subVectors(q,a);if(b.lengthSq()>1e-8)b.normalize().multiplyScalar(r);a.add(b);v.setXYZ(i,a.x,a.y,a.z);}g.computeVertexNormals();return put(p,g,mat,x,y,z)}
function cyl(p,r1,r2,h,mat,x=0,y=0,z=0,n=16){return put(p,new T.CylinderGeometry(r1,r2,h,n),mat,x,y,z)}
function orb(p,r,mat,x,y,z,sx=1,sy=1,sz=1,n=12){const a=put(p,new T.SphereGeometry(r,n,8),mat,x,y,z);a.scale.set(sx,sy,sz);return a}
function rod(p,a,b,r,mat=P.steel,n=10){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=cyl(p,r,r,v.length(),mat,0,0,0,n);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function line(p,pts,r=.035,mat=P.steel,n=6){const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));return put(p,new T.TubeGeometry(curve,Math.max(8,pts.length*5),r,n,false),mat)}
function ring(p,r,t,mat,x,y,z,vertical=false){const a=put(p,new T.TorusGeometry(r,t,6,24),mat,x,y,z);if(!vertical)a.rotation.x=Math.PI/2;return a}
function lathe(p,profile,mat,x,y,z,n=24){return put(p,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),mat,x,y,z)}
function nail(p,x,y,z){orb(p,.024,P.steelLight,x,y,z,1,1,.45,8)}
function board(p,w,h,d,x,y,z,variant=0){const a=round(p,w,h,d,[P.wood,P.wood2,P.wood3][variant%3],x,y,z,.025);if(w>.3&&h>.065){cube(p,w*.88,.009,.006,P.grain,x,y-h*.20,z+d/2+.004)}return a}
function straw(p,x,y,z,w=1.1,d=.52,n=28){for(let i=0;i<n;i++){const a=i*2.399,b=(i*17%29)/28,c=(i*13%31)/30;const xx=x+(b-.5)*w,zz=z+(c-.5)*d,yy=y+.025*Math.sin(i)+.016*Math.cos(i*1.1);rod(p,[xx,yy,zz],[xx+Math.cos(a)*.12,yy+.026,zz+Math.sin(a)*.12],.009,i%3?P.hay2:P.hay3,5)}}
function lcd(p,x,y,z,w=.32,h=.25,orientation=0){const g=group(p,x,y,z);g.rotation.y=orientation;round(g,w+.085,h+.075,.10,P.steelDark,0,0,0,.03);round(g,w,h,.025,P.screen,0,0,.061,.018);for(let i=0;i<4;i++)round(g,.031,h*(.18+i*.16),.008,P.led,-w*.31+i*w*.2,-h*.30+h*(.18+i*.16)/2,.078,.004);return g}
let brandTex;
function getBrand(){if(!brandTex&&typeof document!=='undefined'){brandTex=new T.TextureLoader().load('./brand/logo-color.svg');brandTex.colorSpace=T.SRGBColorSpace;}return brandTex}
export function decal(p,w,h,x,y,z,rotation=0){const tex=getBrand();const a=put(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex||null,color:0xffffff,transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z);a.rotation.y=rotation;a.castShadow=false;a.receiveShadow=false;a.userData.brandDecal=true;return a}
function cylindricalDecal(p,r,h,y,z){const a=put(p,new T.CylinderGeometry(r,r,h,18,1,true,-.69,1.38),new T.MeshBasicMaterial({map:getBrand()||null,transparent:true,side:T.DoubleSide,depthWrite:false}),0,y,z);a.castShadow=false;a.receiveShadow=false;a.userData.brandDecal=true;return a;}
function logoPanel(p,w,h,x,y,z,rotation=0){const q=group(p,x,y,z);q.rotation.y=rotation;round(q,w+.08,h+.07,.06,P.cream,0,0,0,.045);decal(q,w,h,0,0,.036);return q}
function pipeTap(p,x,y,z,scale=1){const g=group(p,x,y,z);g.scale.setScalar(scale);cyl(g,.085,.09,.08,P.steelDark,0,.04,0);line(g,[[0,.03,0],[0,.32,0],[0,.40,.03],[0,.40,.23],[0,.31,.29]],.044,P.steel);ring(g,.055,.013,P.steelLight,0,.3,.29);return g}
function can(p,x,z,s=1,y=0){const g=group(p,x,y,z);g.scale.setScalar(s);lathe(g,[[0,0],[.18,0],[.205,.035],[.205,.36],[.192,.43],[.125,.49],[.123,.54],[.15,.55],[.15,.59],[.11,.60],[0,.60]],P.steel);ring(g,.144,.012,P.steelLight,0,.584,0);ring(g,.20,.012,P.steelDark,0,.06,0);for(const q of [-1,1])line(g,[[q*.15,.46,0],[q*.25,.44,0],[q*.25,.32,0],[q*.19,.28,0]],.018,P.steelDark);return g}
function pail(p,x,z,filled=true,scale=1){const g=group(p,x,0,z);g.scale.setScalar(scale);lathe(g,[[0,0],[.255,0],[.26,.025],[.32,.42],[.325,.45],[.29,.46],[.28,.43],[.23,.04],[0,.04]],P.steel);ring(g,.315,.022,P.steelLight,0,.447,0);ring(g,.253,.017,P.steelDark,0,.05,0);if(filled)cyl(g,.282,.282,.025,P.water,0,.376,0,24);const handle=put(g,new T.TorusGeometry(.35,.016,6,24,Math.PI),P.steelDark);handle.position.set(0,.37,0);return g}
function arch(p,x,z,w,h,mat=P.steel,r=.055){line(p,[[x-w/2,.12,z],[x-w/2,h-.17,z],[x-w/2+.12,h,z],[x+w/2-.12,h,z],[x+w/2,h-.17,z],[x+w/2,.12,z]],r,mat)}
// Keep the contents separate from the vessel so their depth represents production state.
function basin(p,w,d,h,y,metal,water){const sides=metal?P.steel:P.wood2,bottom=metal?P.steelDark:P.wood3;round(p,w-.10,.10,d-.08,bottom,0,y,0,.025);for(const z of [-d/2+.05,d/2-.05])round(p,w,h,.10,sides,0,y+h/2,z,.03);for(const x of [-w/2+.05,w/2-.05])round(p,.10,h,d-.12,sides,x,y+h/2,0,.03);
 const content=group(p,0,y+.045,0);if(water){round(content,w-.22,h*.73,d-.20,P.water,0,h*.365,0,.015);for(let i=0;i<3;i++)round(content,w*.52,.010,.018,P.waterLight,(i-1)*.06,h*.75,(i-1)*d*.20,.003);}else {round(content,w-.18,h*.62,d-.18,P.hay,0,h*.31,0,.025);straw(content,0,h*.73,0,w-.24,d-.22,95)}p.userData.content=content;}
export function setTroughFill(g,percent){const value=T.MathUtils.clamp(percent/100,0,1),content=g?.userData.content;if(!content)return false;content.visible=value>.008;content.scale.y=Math.max(.006,value);if(g.userData.waterSurface){content.position.y=T.MathUtils.lerp(g.userData.fillMin,g.userData.fillMax,value);content.scale.set(1,1,1);for(const q of content.children)q.scale.set(.78+.22*value,1,.78+.22*value);}else if(g.userData.pailWater){content.position.y=.045+value*.335;content.scale.set(.74+value*.26,1,.74+value*.26);}g.userData.fill=value;return true;}
export function makeTrough(p,stage,water=false,automationAttached=false){return water?makeCityDrinker(p,stage):makeCityFeeder(p,stage);}
export function makeStorage(p,stage){return makeCityStorage(p,stage);}

export function makeMilker(p,stage){return makeCityMilker(p,stage);}

function gable(p,w,base,rise,depth,z,mat){const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,rise);shape.lineTo(w/2,0);shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.02,bevelThickness:.02});return put(p,geo,mat,0,base,z)}
export function makeLaboratory(p,stage){return makeCityLab(p,stage);}

function shrub(p,x,z,r=.35,type='green',winter=false,y=0){const g=group(p,x,y,z),colors=[P.leaf,P.leaf2,P.leaf3];for(let i=0;i<8;i++){const a=i*2.399,rr=r*(i%3===0?.34:.53);orb(g,r*.58,colors[i%3],Math.cos(a)*rr,r*(.58+(i%3)*.10),Math.sin(a)*rr,1,.85,1,9);}
 if(type!=='green'&&!winter)for(let i=0;i<6;i++){const a=i*2.399,rr=r*.53;for(let j=0;j<4;j++)orb(g,r*.15,type==='purple'?P.purple:type==='pink'?P.pink:type==='orange'?P.orange:P.blossom,Math.cos(a)*rr+(j%2-.5)*r*.16,r*(.94+(j%2)*.10),Math.sin(a)*rr+(Math.floor(j/2)-.5)*r*.15,1,.72,1,8);}
 if(winter)for(let i=0;i<3;i++)orb(g,r*.47,P.snow,(i-1)*r*.42,r*.97,Math.cos(i)*r*.15,1,.38,1,9);return g}
export function planter(p,x,z,size=.65,type='white',winter=false,style='box'){const g=group(p,x,0,z);if(style==='round'){lathe(g,[[0,0],[size*.43,0],[size*.51,.07],[size*.54,.28],[size*.50,.32],[size*.43,.32],[size*.40,.12],[0,.12]],P.stone,0,0,0,14);}
 else{round(g,size,.29,size*.76,P.wood3,0,.15,0,.035);for(const q of [-1,1])for(let i=0;i<2;i++)board(g,size-.08,.11,.045,0,.09+i*.12,q*size*.38,i);for(const x of [-size*.40,size*.40])for(const z of [-size*.30,size*.30]){round(g,.075,.32,.076,P.steelDark,x,.17,z,.013);nail(g,x,.24,z+.045);}}
 shrub(g,0,0,size*.53,type,winter,.28);return g}
function crate(p,x,z,s=.55,y=0,bottles=false){const g=group(p,x,y,z);round(g,s,.11,s,P.wood3,0,.055,0,.02);for(const a of [-1,1])for(const b of [-1,1])round(g,.085,s*.78,.085,P.wood2,a*s*.41,s*.39,b*s*.41,.014);
 for(let i=0;i<3;i++){for(const a of [-1,1]){board(g,s-.045,s*.205,.065,0,.13+i*s*.20,a*s*.45,i);round(g,.065,s*.205,s-.045,[P.wood,P.wood2,P.wood3][i],a*s*.45,.13+i*s*.20,0,.012);}}
 if(!bottles){for(let i=0;i<4;i++)board(g,s-.08,.045,s*.21,0,s*.80,(i-1.5)*s*.23,i);rod(g,[-s*.37,.12,s*.48],[s*.37,s*.70,s*.48],.035,P.wood2);}
 else for(const a of [-1,1])for(const b of [-1,1]){const xx=a*s*.19,zz=b*s*.19;lathe(g,[[0,.11],[.065,.11],[.067,.36],[.038,.42],[.034,.49],[.046,.49],[.046,.52],[0,.52]],P.white,xx,0,zz,10);}
 return g}
function pallet(p,x,z,s=.77,y=0){const g=group(p,x,y,z);for(const xx of [-s*.36,0,s*.36])round(g,s*.13,.09,s*.70,P.wood3,xx,.055,0,.02);for(let i=0;i<5;i++)board(g,s,.058,s*.14,0,.127,(i-2)*s*.17,i);return g}
function barrel(p,x,z,s=.70,side=false){const g=group(p,x,side?s*.40:0,z);g.scale.setScalar(s);if(side)g.rotation.z=Math.PI/2;lathe(g,[[0,0],[.31,0],[.34,.04],[.39,.25],[.40,.48],[.34,.72],[.31,.76],[0,.76]],P.wood,0,0,0,20);for(let i=0;i<12;i++){let a=i*Math.PI/6;line(g,[[Math.cos(a)*.32,.04,Math.sin(a)*.32],[Math.cos(a)*.40,.38,Math.sin(a)*.40],[Math.cos(a)*.32,.72,Math.sin(a)*.32]],.012,P.grain,5);}for(const y of [.10,.37,.65]){const r=y===.37?.404:.352;ring(g,r,.026,P.steelDark,0,y,0);}ring(g,.315,.019,P.wood2,0,.76,0);return g}
function bale(p,x,z,kind='square',scale=.75,y=0){const g=group(p,x,y,z);g.scale.setScalar(scale);if(kind==='round'){const a=cyl(g,.37,.37,.60,P.hay,0,.38,0,18);a.rotation.z=Math.PI/2;for(let i=0;i<3;i++){const r=.10+i*.10;const a=ring(g,r,.020,i%2?P.hay2:P.hay3,.305,.38,0,true);a.rotation.y=Math.PI/2;}}
 else if(kind==='wrapped'){round(g,.69,.66,.57,P.white,0,.34,0,.10);for(const z of [-.25,.25])line(g,[[-.30,.16,z],[-.29,.59,z],[0,.67,z],[.29,.59,z],[.30,.16,z]],.013,P.cream,5);}
 else {round(g,.67,.40,.51,P.hay,0,.22,0,.055);for(const x of [-.19,.19]){round(g,.024,.42,.53,P.grain,x,.22,0,.006);}straw(g,0,.435,0,.59,.46,15);}
 return g}
function sack(p,x,z,s=.7){const g=group(p,x,0,z);g.scale.setScalar(s);lathe(g,[[0,0],[.23,0],[.28,.05],[.29,.36],[.23,.56],[.19,.64],[.25,.67],[.25,.71],[.18,.72],[.16,.65],[0,.65]],P.cream);ring(g,.22,.025,P.wood2,0,.67,0);for(let i=0;i<9;i++)orb(g,.038,P.hay2,(i%3-1)*.08,.69,Math.floor(i/3)*.09-.09,1,.6,1,7);return g}
function bench(p,x,z,angle=0,metal=true){const g=group(p,x,0,z);g.rotation.y=angle;for(const x of [-.51,.51]){const mat=metal?P.steelDark:P.wood3;rod(g,[x,.04,-.23],[x,.38,-.16],.042,mat);rod(g,[x,.04,.22],[x,.37,.16],.042,mat);rod(g,[x,.37,-.20],[x,.79,-.26],.045,mat);if(metal)line(g,[[x,.37,.17],[x,.56,.17],[x,.58,-.16],[x,.44,-.22]],.035,mat);}for(let i=0;i<3;i++)board(g,1.14,.055,.14,0,.39,(i-1)*.14,i);for(let i=0;i<3;i++)board(g,1.14,.115,.065,0,.51+i*.13,-.24,i);return g}
function lightPost(p,x,z,kind='lantern'){const g=group(p,x,0,z);if(kind==='bollard'){cyl(g,.14,.15,.68,P.steelDark,0,.35,0,12);cyl(g,.119,.119,.25,P.lamp,0,.60,0,12);cyl(g,.15,.15,.06,P.steelDark,0,.75,0,12);return g;}
 cyl(g,.13,.16,.12,P.steelDark,0,.06,0,12);cyl(g,.053,.064,1.05,P.steelDark,0,.65,0,10);ring(g,.07,.018,P.steelLight,0,.28,0);
 if(kind==='curve'){line(g,[[0,1.15,0],[0,1.45,0],[.17,1.57,0],[.37,1.47,0]],.045,P.steelDark);cyl(g,.105,.23,.15,P.steelDark,.37,1.36,0,16);orb(g,.11,P.lamp,.37,1.28,0,1,.78,1);return g;}
 cyl(g,.12,.19,.09,P.steelDark,0,1.20,0,4);round(g,.25,.29,.25,P.lamp,0,1.38,0,.025);for(const x of [-.13,.13])for(const z of [-.13,.13])rod(g,[x*.87,1.21,z*.87],[x,1.55,z],.017,P.steelDark);cyl(g,0,.22,.16,P.steelDark,0,1.61,0,4);orb(g,.04,P.steelDark,0,1.72,0,1,1,1,8);return g}
function sign(p,x,z,kind='orders'){const g=group(p,x,0,z);if(kind==='arrows'){round(g,.12,1.45,.12,P.wood3,0,.75,0,.03);for(let i=0;i<2;i++){const b=board(g,.82,.16,.10,(i?-.17:.17),.90+i*.25,0,i);const arrow=cyl(g,0,.13,.17,P.wood2,i?-.62:.62,.90+i*.25,0,4);arrow.rotation.z=(i?1:-1)*Math.PI/2;}return g;}
 for(const q of [-.55,.55])round(g,.13,1.33,.14,P.wood3,q,.66,0,.025);round(g,1.20,.78,.105,P.wood3,0,.94,0,.025);round(g,1.07,.62,.030,P.cream,0,.94,.068,.015);
 for(const side of [-1,1]){let roof=round(g,1.4,.09,.47,P.wood2,0,1.40,side*.17,.023);roof.rotation.x=side*-.26;}
 if(kind==='orders'){for(let i=0;i<3;i++){round(g,.26,.42,.02,P.white,-.32+i*.32,.94,.10,.009);for(let j=0;j<3;j++)round(g,.17,.016,.006,P.grain,-.32+i*.32,1.03-j*.085,.113,.002);orb(g,.021,P.orange,-.32+i*.32,1.13,.117,1,1,.8,8);}g.userData.action='orders';}
 else decal(g,.88,.44,0,.94,.10);
 return g}
function flag(p,x,z){const g=group(p,x,0,z);rod(g,[0,.04,0],[0,2.1,0],.035,P.steelDark);orb(g,.055,P.steelDark,0,2.12,0,1,1,1,8);round(g,.78,1.04,.035,P.cream,.45,1.53,0,.015);rod(g,[0,2.05,0],[.88,2.05,0],.025,P.steelDark);decal(g,.63,.36,.45,1.55,.022);return g}
function monument(p,x,z,winter=false){const g=group(p,x,0,z);const geo=new T.IcosahedronGeometry(.63,1),v=geo.attributes.position;for(let i=0;i<v.count;i++){if(v.getY(i)<-.30)v.setY(i,-.30);v.setX(i,v.getX(i)*1.24);v.setZ(i,v.getZ(i)*.67);}geo.computeVertexNormals();put(g,geo,P.stone,0,.34,0);logoPanel(g,.73,.37,0,.42,.36);shrub(g,-.7,.15,.28,'white',winter);shrub(g,.65,.17,.25,'orange',winter);return g}
function wheelbarrow(p,x,z,s=.85){const g=group(p,x,0,z);g.scale.setScalar(s);const foot=[[-.34,.08,.28],[.34,.08,.28]];const q=round(g,.71,.30,.48,P.orange,0,.46,0,.08);round(g,.59,.08,.38,P.hay,.0,.59,0,.05);straw(g,0,.66,0,.51,.31,12);const wheel=cyl(g,.16,.16,.085,P.rubber,0,.18,-.34,16);wheel.rotation.z=Math.PI/2;const hub=cyl(g,.075,.075,.097,P.orange,0,.18,-.34,16);hub.rotation.z=Math.PI/2;for(const x of [-.26,.26]){rod(g,[x,.31,-.34],[x,.39,.62],.034,P.steelDark);rod(g,[x,.39,.62],[x,.51,.85],.031,P.wood3);rod(g,[x,.35,.32],[x,.07,.36],.027,P.steelDark);}return g}
function tools(p,x,z){const g=group(p,x,0,z);for(const [i,xx] of [-.13,.17].entries()){const tool=group(g,xx,0,0);tool.rotation.z=i===0?-.12:.12;rod(tool,[0,.20,0],[0,1.02,0],.028,P.wood2);round(tool,.14,.10,.045,P.orange,0,1.03,0,.021);if(i===0){round(tool,.17,.25,.05,P.steelDark,0,.13,0,.04);}else{rod(tool,[-.09,.22,0],[.09,.22,0],.025,P.steelDark);for(let j=0;j<4;j++)rod(tool,[-.09+j*.06,.22,0],[-.09+j*.06,.04,.02],.015,P.steelDark);}}return g}
function hose(p,x,z){const g=group(p,x,0,z);round(g,.12,1.02,.12,P.wood3,0,.51,0,.025);const a=cyl(g,.26,.26,.12,P.steelDark,0,.66,.12,20);a.rotation.x=Math.PI/2;for(let i=0;i<4;i++)ring(g,.22-i*.03,.027,P.orange,0,.66,.20+i*.008,true);line(g,[[.18,.49,.25],[.30,.17,.25],[.14,.07,.39]],.028,P.orange);return g}
function wash(p,x,z){const g=group(p,x,0,z);round(g,.66,.32,.49,P.stone,0,.16,0,.045);round(g,.49,.025,.34,P.water,0,.33,0,.025);for(const z of [-.21,.21])round(g,.66,.08,.065,P.stone,0,.32,z,.018);for(const x of [-.30,.30])round(g,.065,.08,.44,P.stone, x,.32,0,.016);pipeTap(g,.18,.35,-.18,.80);return g}
function rock(p,x,z,r=.25){const g=group(p,x,0,z);orb(g,r,P.stone2,0,r*.48,0,1.2,.7,.84,8);orb(g,r*.6,P.stone,.25,r*.29,.09,1.15,.62,1,8);return g}
export function makeFence(p,x1,z1,x2,z2,stage=0){const n=Math.max(1,Math.round(Math.hypot(x2-x1,z2-z1)/1.03)),mat=stage>=2?P.steelDark:P.wood3,rail=stage>=3?P.steel:P.wood2;for(let i=0;i<=n;i++){const t=i/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;round(p,.14,.80,.14,mat,x,.40,z,.022);round(p,.17,.05,.17,stage>=3?P.steelLight:P.wood2,x,.82,z,.01);}
 for(const y of stage>=3?[.20,.43,.66]:[.30,.60]){if(stage>=3)rod(p,[x1,y,z1],[x2,y,z2],.052,rail);else{const A=new T.Vector3(x1,y,z1),B=new T.Vector3(x2,y,z2),vector=B.clone().sub(A);const b=round(p,.095,.13,vector.length(),rail,0,0,0,.012);b.position.copy(A.add(B).multiplyScalar(.5));b.rotation.y=Math.atan2(vector.x,vector.z);}}
}
// Two hinged leaves close the entire 2.30 m gate opening. The latch and hinges
// remain on the gate, so the opening is visibly one real moving object.
export function makePenGate(p,z,stage=0){
 const g=group(p,0,0,z),leaves=[],frame=stage>=2?P.steelDark:P.wood3,rail=stage>=2?P.steel:P.wood2;
 for(const q of [-1,1]){
  const x=q<0?0:2.30,dir=q<0?1:-1,hinge=group(g,x,0,0),len=1.095;hinge.userData.gateDirection=dir;leaves.push(hinge);
  for(const a of [.04,len])round(hinge,.075,.78,.075,frame,dir*a,.41,0,.013);
  for(const y of stage>=3?[.19,.39,.62]:[.25,.58])round(hinge,len,.075,.07,rail,dir*len/2,y,0,.013);
  rod(hinge,[dir*.07,.23,0],[dir*(len-.06),.61,0],.028,frame);for(const y of [.22,.61])cyl(hinge,.043,.043,.09,P.steelDark,dir*.037,y,-.022,10);
  if(q<0){round(hinge,.14,.044,.055,P.steelLight,dir*(len-.015),.57,.046,.006);round(hinge,.06,.10,.045,P.steelDark,dir*(len+.025),.57,.041,.009);}
 }
 g.userData.leaves=leaves;g.userData.asset='pen-gate';g.userData.open=0;return g;
}
export function setPenGate(g,amount){if(!g)return;const a=T.MathUtils.clamp(amount,0,1);g.userData.open=a;for(const hinge of g.userData.leaves)hinge.rotation.y=hinge.userData.gateDirection*a*Math.PI*.51;}
// A small open-front shelter along the far fence, preserving the clear
// central gate and the entire walking area between both feeding points.
export function makePenShelter(p,stage,bounds,winter=false){const w=Math.min(2.65,Math.max(1.40,-bounds.left-.12)),d=.90+.11*stage,g=group(p,bounds.left-d*.62-.15,0,bounds.back+1.78);g.rotation.y=Math.PI/2;g.userData.asset='pen';g.userData.stage=stage;const pole=stage>=3?P.steelDark:P.wood3,cover=stage>=3?P.steel:P.wood2,h=1.78+stage*.065;
 for(const x of [-w/2+.08,w/2-.08]){round(g,.12,h,.12,pole,x,h/2,-.20,.02);round(g,.12,h-.12,.12,pole,x,(h-.12)/2,d*.48,.02);rod(g,[x,h-.11,d*.45],[x,h-.42,d*.15],.046,pole);}
 for(let j=0;j<5;j++)board(g,w-.10,.12,.065,0,.35+j*.21,-.24,j);
 const roof=group(g,0,h+.033,.20);roof.rotation.x=.14;round(roof,w+.25,.10,d+.38,cover,0,0,0,.035);for(let i=0;i<Math.ceil(w/.24);i++)round(roof,.025,.02,d+.30,stage>=3?P.steelDark:P.wood3,-w/2+.11+i*.24,.06,0,.009);round(roof,w+.26,.14,.08,pole,0,-.015,d/2+.19,.025);
 if(winter)round(roof,w+.21,.06,d+.34,P.snow,0,.074,0,.025);
 if(stage>=2){for(const x of [-w/2+.13,w/2-.13])round(g,.19,.16,.19,P.stone,x,.085,.45,.028);}
 if(stage>=4){logoPanel(roof,Math.min(.82,w*.5),.31,0,.07,d*.15);const panel=roof.children.at(-1);panel.rotation.x=-Math.PI/2;const mast=group(p,bounds.left-.38,0,bounds.back+.17);rod(mast,[0,0,0],[0,2.1,0],.035,P.steel);round(mast,.49,.65,.025,P.cream,.25,1.63,0,.016);decal(mast,.40,.23,.25,1.62,.017);cyl(g,.09,.10,.08,P.steelDark,w/2-.11,.83,d*.45);orb(g,.073,P.lamp,w/2-.11,.94,d*.45,1,1.24,1);}
 return g;}
// Auto-care equipment is mounted directly over existing containers. No extra
// trough is placed in the animal's path. Outlet coordinate is used for feed FX.
export function makeCareModule(p,stage,water=false,integrated=null){if(stage<1||water&&stage<2)return null;const g=group(p,0,0,-.095);g.userData.asset='care';g.userData.stage=stage;g.userData.water=water;
 if(integrated?.userData.integrated){g.userData.outlet=integrated.userData.outlet.clone();g.userData.outlet.z+=.095;
 if(!water&&stage>=3){const brush=group(g,-.78,.93,-.33);rod(g,[.05,.22,-.05],[.05,.14,.15],.039,P.steel);cyl(brush,.14,.13,.35,P.orange,0,-.04,0,18);for(let i=0;i<16;i++){const a=i*Math.PI*2/16;rod(brush,[Math.cos(a)*.13,-.20,Math.sin(a)*.13],[Math.cos(a)*.17,.12,Math.sin(a)*.17],.015,P.hay2,5);}cyl(brush,.14,.14,.045,P.steelLight,0,.13,0);g.userData.brush=brush;}return g;}
 if(!water){for(const x of [-.40,.40])rod(g,[x,.04,-.19],[x,1.31,-.19],.047,P.steelDark);round(g,.91,.08,.51,P.steelDark,0,.09,-.10,.026);
 if(stage===1){const hopper=lathe(g,[[0,.61],[.15,.62],[.41,.84],[.45,1.24],[.43,1.29],[0,1.29]],P.steel,0,0,0,4);hopper.rotation.y=Math.PI/4;round(g,.85,.08,.67,P.steelLight,0,1.29,0,.035);round(g,.78,.115,.035,P.orange,0,1.08,.32,.022);}
 else if(stage===2){lathe(g,[[0,.56],[.17,.60],[.37,.78],[.37,1.32],[.34,1.43],[.06,1.51],[0,1.51]],P.steel,0,0,-.08);ring(g,.37,.025,P.orange,0,.98,-.08);ring(g,.33,.022,P.steelLight,0,1.39,-.08);}
 else if(stage===3){round(g,.85,.43,.54,P.steel,0,1.05,-.08,.065);round(g,.80,.12,.034,P.orange,0,1.04,.21,.022);}
 else{round(g,1.05,.60,.67,P.cream,0,1.21,-.09,.075);round(g,1.08,.15,.69,P.orange,0,.96,-.09,.045);logoPanel(g,.60,.26,0,1.25,.25);lcd(g,.36,.95,.27,.15,.13);}
 const chute=round(g,.32,.12,.35,P.steel,0,.62,.18,.035);chute.rotation.x=.62;straw(g,0,.668,.23,.22,.21,14);g.userData.outlet=new T.Vector3(0,.64,.26);
 }else{for(const x of [-.27,.27])rod(g,[x,.02,-.16],[x,.79,-.16],.042,P.steelDark);round(g,.58,.64,.46,stage>=4?P.cream:P.steel,0,.78,-.13,.052);round(g,.61,.09,.48,P.orange,0,.51,-.13,.03);if(stage>=4)logoPanel(g,.37,.21,0,.86,.116);else lcd(g,.12,.81,.115,.22,.17);line(g,[[0,.92,-.13],[0,1.10,-.13],[.28,1.12,-.1],[.28,1.06,.20],[.28,.75,.30],[.28,.65,.30]],.042,P.steel);g.userData.outlet=new T.Vector3(.28,.65,.30);}
 if(stage>=3&&!water){const brush=group(g,-.45,1.13,-.12);rod(g,[.05,.22,-.05],[.05,.14,.15],.039,P.steel);cyl(brush,.18,.16,.40,P.orange,0,-.04,0,18);for(let i=0;i<18;i++){const a=i*Math.PI*2/18;rod(brush,[Math.cos(a)*.161,-.24,Math.sin(a)*.161],[Math.cos(a)*.21,.15,Math.sin(a)*.21],.018,P.hay2,5);}cyl(brush,.18,.18,.055,P.steelLight,0,.17,0);g.userData.brush=brush;}
 return g;}
function gateDisplay(p,x,z){const g=group(p,x,0,z);for(const q of [-.46,.46])round(g,.12,.83,.12,P.steelDark,q,.42,0,.02);for(const y of [.18,.43,.70])rod(g,[-.41,y,0],[.41,y,0],.039,P.steel);for(const q of [-.37,.37])rod(g,[q,.15,0],[q,.73,0],.042,P.steel);return g}
function barrier(p,x,z){const g=group(p,x,0,z);round(g,.64,.35,.33,P.stone,0,.18,0,.06);for(const x of [-.18,.05,.24]){const a=round(g,.11,.12,.015,P.orange,x,.23,.172,.008);a.rotation.z=-.42;}return g}
function natureTree(p,x,z,style='green',winter=false){const g=group(p,x,0,z);rod(g,[0,0,0],[0,.95,0],.08,P.wood3);for(let i=0;i<4;i++){const a=i*1.57;rod(g,[0,.56,0],[Math.cos(a)*.35,1.04,Math.sin(a)*.30],.046,P.wood3);}
 for(let i=0;i<10;i++){const a=i*2.399,r=.31+(i%3)*.05;orb(g,.30,style==='pink'&&!winter?P.pink:[P.leaf,P.leaf2,P.leaf3][i%3],Math.cos(a)*r,1.04+(i%3)*.19,Math.sin(a)*r,1,.95,1,9);}if(winter)orb(g,.54,P.snow,0,1.45,0,1,.27,1,12);return g}
function smallPine(p,x,z,winter=false){const g=group(p,x,0,z);cyl(g,.065,.085,.93,P.wood3,0,.47,0,10);for(let i=0;i<3;i++){const r=.39-i*.09,y=.53+i*.29;cyl(g,0,r,.60,P.leaf3,0,y,0,12);if(winter)cyl(g,0,r*.82,.23,P.snow,0,y+.12,0,12);}return g}
// The yard is built in bands outside the barn/pen and movement corridors.
export function decorateTerritory(parent,{stage,bounds,levels,winter=false,development}){
 const g=group(parent);g.userData.asset='territory';g.userData.stage=stage;const interactive=[];
 if(!levels.cow)return{root:g,targets:interactive};
 // Paper noticeboard, original wooden crate, hay and a simple utility station.
 interactive.push(sign(g,bounds.left+.82,bounds.front+.62,'orders'));
 if(levels.barn){const bx=-7.65,bz=-.35;crate(g,bx,bz,.58);crate(g,bx-.15,bz-.52,.46,.42);pallet(g,bx+.22,bz+.62,.70);bale(g,-7.68,-2.36,'square',.83);bale(g,-8.13,-2.32,'square',.70);sack(g,-8.12,-1.08,.68);tools(g,-7.85,-.76);}
 g.userData.garden=makeFarmLandscaping(g,{level:levels.territory||0,bounds,levels,winter,development});
 return{root:g,targets:interactive};
}
export const assetNames={
 staff:staffCityNames,
 pen:['Базовый загон','Увеличенный загон','Просторный загон','Улучшенный загон','Современный комплекс'],
 care:['Уход сотрудником','Упрощённая система','Комплексный уход','Расширенная автоматизация','Полная автоматизация'],
 feeder:feederCityNames,
 drinker:drinkerCityNames,
 milker:milkerCityNames,
 cooler:storageCityNames,
 lab:labCityNames,
 territory:territoryCityNames
};
export const decorNames=['Ящики и тара','Бидоны и бочки','Тюки и запасы','Скамейки и клумбы','Озеленение','Фонари и указатели','Ограждения и инвентарь'];
export function makeDecorCollection(p,index){const g=group(p);
 const x=[-1.65,-.55,.55,1.65];
 if(index===0){crate(g,x[0],0,.95);crate(g,x[0],0,.60,.78);crate(g,x[1],0,.82,0,true);const rack=group(g,x[2],0,0);round(rack,.78,.08,.58,P.steelDark,0,.05,0,.025);for(const q of [-1,1])for(const z of [-.24,.24])rod(rack,[q*.35,.08,z],[q*.35,.45,z],.035,P.steelDark);for(const z of [-.24,.24])rod(rack,[-.35,.45,z],[.35,.45,z],.036,P.steel);for(let i=0;i<6;i++)lathe(rack,[[0,.07],[.095,.07],[.095,.40],[.058,.48],[.055,.56],[.071,.56],[.071,.59],[0,.59]],P.white,(i%3-1)*.23,0,(Math.floor(i/3)-.5)*.24,10);pallet(g,x[3],0,1.0);}
 if(index===1){can(g,x[0],0,1.3);can(g,x[0]+.37,.37,.9);barrel(g,x[1],0,1.1);barrel(g,x[2],0,1.02,true);sack(g,x[3],0,1.12);}
 if(index===2){bale(g,x[0],0,'square',1.25);bale(g,x[0],0,'square',.92,.52);bale(g,x[1],0,'round',1.25);bale(g,x[2],0,'wrapped',1.12);wheelbarrow(g,x[3],0,1.0);}
 if(index===3){bench(g,x[0],0,0,true);bench(g,x[1],0,0,false);planter(g,x[2],0,.92,'white',false);planter(g,x[3],0,.92,'purple',false,'round');planter(g,.0,.95,.90,'orange',false);}
 if(index===4){shrub(g,x[0],0,.43,'white');shrub(g,x[1],0,.43,'purple');shrub(g,x[2],0,.43,'green');smallPine(g,x[3],0,false);natureTree(g,-.7,1.05,'green',false);natureTree(g,.7,1.05,'pink',false);rock(g,1.65,1.05,.34);}
 if(index===5){lightPost(g,x[0],0,'bollard');lightPost(g,x[1],0,'lantern');lightPost(g,x[2],0,'curve');sign(g,x[3],0,'arrows');sign(g,-1.12,.85,'orders');sign(g,.1,.85,'brand');flag(g,1.16,.85);monument(g,2.1,1.05);}
 if(index===6){makeFence(g,-2.1,-.60,-.9,-.60,0);makeFence(g,-.60,-.6,.6,-.6,3);gateDisplay(g,1.3,-.6);barrier(g,2.1,-.6);tools(g,-1.40,.75);hose(g,-.52,.75);wash(g,.65,.75);wheelbarrow(g,1.55,.75);}
 return g;
}
