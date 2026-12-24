import * as T from './vendor/three/three.module.min.mjs';
import {equipmentPaint as P,equipmentGroup as group,equipmentRound as round,equipmentBox as box,equipmentBall as ball,equipmentCylinder as cyl,equipmentRod as rod,equipmentLine as line,equipmentMesh as mesh,equipmentLogo as logo,equipmentDisplay as display} from './milker-city.mjs?v=2418';
// The same low, open feeding front is maintained as the rear modules develop.
const mat=(color,roughness=.8,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const wood=mat(0xc89356),woodDark=mat(0xa67241),grain=mat(0x92643c),cream=mat(0xf3e6ca),green=mat(0x668746),orange=mat(0xe88739),steel=mat(0xb7b2a1,.42,.55),dark=mat(0x85857b,.65,.26),gold=mat(0xe2af43),straws=[mat(0xf1c764),mat(0xd79d3f),mat(0xf7d784)],lamp=mat(0xffd790,.4,0,{emissive:0xffae48,emissiveIntensity:.65});
let textured=false;
function textures(){if(textured||typeof document==='undefined')return;textured=true;const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#eee3d2';ctx.fillRect(0,0,256,128);for(let i=0;i<120;i++){let y=i*1.14;ctx.strokeStyle=i%4?'#d2c1a9':'#bca88c';ctx.globalAlpha=.22;ctx.lineWidth=.5+(i%3)*.35;ctx.beginPath();ctx.moveTo(-2,y);ctx.bezierCurveTo(85,y+Math.sin(i)*4,150,y-Math.sin(i*.7)*3,258,y+1);ctx.stroke();}ctx.globalAlpha=1;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;for(const m of [wood,woodDark]){m.map=t;m.needsUpdate=true;}
 const hay=document.createElement('canvas');hay.width=512;hay.height=256;const h=hay.getContext('2d');h.fillStyle='#bc8b38';h.fillRect(0,0,512,256);let seed=839;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let n=0;n<1950;n++){const x=rnd()*512,y=rnd()*256,a=rnd()*6.28,l=8+rnd()*24,dx=Math.cos(a)*l,dy=Math.sin(a)*l;h.strokeStyle=['#e3bd5a','#f7d983','#ab792f','#efd178','#d5a649'][n%5];h.lineWidth=1+rnd()*2.2;h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+dx*.6+dy*.17,y+dy*.55-dx*.17,x+dx,y+dy);h.stroke();}const ht=new T.CanvasTexture(hay);ht.colorSpace=T.SRGBColorSpace;ht.wrapS=ht.wrapT=T.RepeatWrapping;gold.map=ht;gold.color.set(0xffffff);gold.needsUpdate=true;
}
export const feederCityNames=['Деревянная кормушка','Кормушка с усиленными опорами','Кормушка со стальными уголками','Кормушка с разделителями','Фирменная кормушка ТИАН','Усиленная кормушка','Стальной лоток','Кормушка с навесом','Стальная кормушка ТИАН','Кормушка с бункером','Бункер с пультом','Кормушка с двумя ёмкостями','Кормушка с сервисным шкафом','Кормушка с подсветкой','Закрытый кормовой модуль','Модуль с центральным пультом','Зелёный кормовой модуль','Кремовый кормовой модуль','Два кормовых бункера','Флагманская кормовая станция'];
export const feederCityConfigs=[
 {body:'wood',ends:'wood',feet:'wood',splay:true},
 {body:'wood',ends:'wood',feet:'wood',curve:true,brace:true},
 {body:'wood',ends:'wood',feet:'steel',trim:'steel'},
 {body:'wood',ends:'orange',feet:'steel',rail:4,curve:true,brace:true},
 {body:'cream',ends:'green',feet:'steel',rail:5,trim:'steel',logo:'front'},
 {body:'wood',ends:'orange',feet:'steel',rail:6,trim:'orange'},
 {body:'steel',ends:'orange',feet:'steel',rail:6,trim:'steel',logo:'front',kernels:true},
 {body:'wood',ends:'wood',feet:'steel',rail:5,roof:'creamGreen',trim:'steel'},
 {body:'steel',ends:'cream',feet:'steel',rail:5,trim:'steel',logo:'side'},
 {body:'steel',ends:'cream',feet:'steel',rail:5,trim:'orange',hopper:'single'},
 {body:'steel',ends:'cream',feet:'steel',rail:5,trim:'orange',hopper:'single',cab:'sideSmall',pipe:true},
 {body:'wood',ends:'green',feet:'steel',rail:6,trim:'green',hopper:'twinCyl',logo:'side'},
 {body:'wood',ends:'wood',feet:'steel',rail:5,roof:'creamOrange',cab:'sideTall',trim:'green'},
 {body:'steel',ends:'steel',feet:'steel',rail:5,roof:'green',cab:'sideSmall',light:true,trim:'steel'},
 {body:'steel',ends:'cream',feet:'steel',rail:5,hood:'cream',trim:'orange',vents:true,twoLids:true},
 {body:'wood',ends:'orange',feet:'steel',rail:5,cab:'center',trim:'steel',vents:true},
 {body:'cream',ends:'cream',feet:'steel',rail:6,hood:'green',cab:'rightIntegrated',light:true,trim:'green'},
 {body:'steel',ends:'cream',feet:'steel',rail:6,hood:'cream',trim:'orange',vents:true},
 {body:'steel',ends:'cream',feet:'steel',rail:6,hopper:'twinBox',trim:'orange',logo:'fascia'},
 {body:'steel',ends:'cream',feet:'steel',rail:6,hood:'flagship',cab:'center',trim:'orange',light:true,vents:true,twoLids:true}
];
const colors={wood,cream,green,orange,steel};
function panel(p,x,depth,bottom,height,material,curve=true){const shape=new T.Shape(),d=depth/2;shape.moveTo(-d,0);shape.lineTo(d,0);shape.lineTo(d,height*(curve?.66:1));if(curve){shape.quadraticCurveTo(d,height*.89,d-.10,height);shape.lineTo(-d+.10,height);shape.quadraticCurveTo(-d,height*.90,-d,height*.66);}else shape.lineTo(-d,height);shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:.052,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,steps:1,curveSegments:6});geo.translate(0,0,-.026);const o=mesh(p,geo,material,x,bottom,0);o.rotation.y=Math.PI/2;return o;}
function bolt(g,x,y,z){ball(g,.018,steel,x,y,z,1,1,.65);}
function plank(g,w,y,z,h=.11){round(g,w,h,.065,wood,0,y,z,.015);box(g,w*.88,.007,.006,grain,0,y-.02,z+.035);for(const q of [-1,1])bolt(g,q*(w/2-.075),y,z+.037);}
function hopper(g,w,z,y= .90,twin=false){const bw=twin?w*.43:w*.79;const make=(x)=>{round(g,bw,.28,.40,cream,x,y+.23,z,.047);const geo=new T.BoxGeometry(bw,.23,.40),pos=geo.attributes.position;for(let j=0;j<pos.count;j++)if(pos.getY(j)<0){pos.setX(j,pos.getX(j)*.55);pos.setZ(j,pos.getZ(j)*.65);}geo.computeVertexNormals();mesh(g,geo,cream,x,y-.015,z);round(g,bw+.025,.07,.43,orange,x,y+.405,z,.021);round(g,.19,.018,.052,steel,x,y+.448,z,.005);};if(twin){make(-w*.24);make(w*.24);}else{make(0);logo(g,0,y+.23,z+.205,.32,.16);}}
function roof(g,w,d,kind){const edge=kind==='green'||kind==='creamGreen'?green:orange,top=kind==='green'?green:cream,base=1.02,rise=.16;for(const x of [-w*.45,w*.45])for(const z of [-d*.37,d*.37])round(g,.065,.75,.065,dark,x,.645,z,.015);for(const sign of [-1,1]){const r=round(g,w+.12,.075,d*.63,top,0,base+rise/2,sign*d*.25,.022);r.rotation.x=sign*.29;for(let i=0;i<8;i++){const a=round(g,.017,.024,d*.60,edge,-w*.46+i*w*.13,base+rise/2+.045,sign*d*.25,.005);a.rotation.x=sign*.29;}round(g,w+.14,.053,.045,edge,0,base-.025,sign*(d*.53),.011);}round(g,w+.14,.06,.05,edge,0,base+rise,0,.012);if(kind==='green')logo(g,0,base+.09,d*.25,.36,.15);}
function cabinet(g,x,z,kind){const h=kind==='sideTall'?.92:.69,w=kind==='center'?.29:.31;round(g,w,h,.40,cream,x,h/2+.09,z,.045);round(g,w+.024,.06,.43,kind==='center'?green:dark,x,.09,z,.015);for(let i=0;i<4;i++)round(g,w*.60,.012,.014,dark,x,.25+i*.045,z+.209,.004);if(kind==='sideTall'){for(const dx of [-.055,.055])round(g,.018,.16,.017,dark,x+dx,.51,z+.209,.004);logo(g,x,.78,z+.21,.16,.075);}else{const face=display(g,x,h*.77+.09,z+.198);face.scale.setScalar(.55);}}
export function makeCityFeeder(parent,index){
 textures();const i=Math.max(0,Math.min(19,Math.floor(index)||0)),c=feederCityConfigs[i],g=group(parent);g.userData={asset:'feeder',action:'feed',stage:i,cityStage:i,frontAxis:'z'};
 const w=1.48+Math.min(i,8)*.015,d=i>=9?.76:.64,y=.19,top=.51,body=colors[c.body],side=colors[c.ends],foot=c.feet==='wood'?woodDark:dark;
 round(g,w-.10,.105,d-.095,c.body==='wood'?woodDark:dark,0,y,0,.024);
 for(const x of [-w*.42,w*.42])for(const z of [-d*.36,d*.36]){const leg=round(g,.10,.26,.12,foot,x,.14,z,.02);if(c.splay){leg.rotation.z=-Math.sign(x)*.20;leg.rotation.x=Math.sign(z)*.13;}else round(g,.17,.036,.16,foot,x,.028,z,.009);}
 if(c.brace){for(const x of [-1,1])rod(g,[x*w*.40,.12,.17],[x*w*.12,.34,.17],c.feet==='wood'?wood:dark,.035);round(g,w*.81,.05,.06,foot,0,.14,-d*.20,.011);}
 if(c.body==='wood'){for(const z of [-d*.45,d*.45]){plank(g,w-.07,.295,z,.12);plank(g,w-.07,.425,z,.12);}}
 else{for(const z of [-d*.45,d*.45])round(g,w-.05,.275,.092,body,0,.357,z,.042);round(g,w-.06,.032,.096,c.trim==='orange'?orange:steel,0,.49,d*.45+.01,.009);round(g,w-.12,.022,.033,steel,0,.27,d*.46+.02,.006);}
 for(const q of [-1,1]){const x=q*(w/2-.027);panel(g,x,d,.208,c.curve?.41:c.rail?.39:.30,side,!!(c.curve||c.rail));if(c.trim){const m=colors[c.trim];for(const z of [-d*.41,d*.41]){round(g,.08,.28,.065,m,x,.40,z,.012);bolt(g,x,.32,z+.042);}rod(g,[x,.48,-d*.39],[x,.56,0],m,.028);rod(g,[x,.56,0],[x,.48,d*.39],m,.028);}}
 // Feed is a distinct 3D layer: all straw and grain disappears or rises with the real reservoir.
 const content=group(g,0,.237,0);g.userData.content=content;g.userData.fillTarget=new T.Vector3(0,.45,.12);
 round(content,w-.17,.105,d-.19,gold,0,.055,0,.024);for(let q=0;q<7;q++)ball(content,.13,gold,(q-3)*w*.12,.10,Math.sin(q*2.7)*.055,1.4,.28,1.45);
 for(let n=0;n<156;n++){const a=n*2.399,x=((n*17%107)/106-.5)*(w-.25),z=((n*31%109)/108-.5)*(d-.22),yy=.14+Math.sin(n*1.7)*.035;
  if(c.kernels)ball(content,.023,straws[n%3],x,yy,z,1.3,.62,.85);
  else rod(content,[x,yy,z],[x+Math.cos(a)*.115,yy+.018,z+Math.sin(a)*.115],straws[n%3],.0078);
 }
 if(c.rail){rod(g,[-w*.45,.68,-d*.36],[w*.45,.68,-d*.36],steel,.026);for(let j=0;j<c.rail;j++){const x=-w*.37+j*w*.74/(c.rail-1);if(c.cab==='center'&&Math.abs(x)<.14)continue;rod(g,[x,.68,-d*.34],[x-.025,.46,d*.14],steel,.020);}}
 if(c.logo==='front')logo(g,0,.36,d*.45+.055,.32,.16);
 if(c.logo==='side')logo(g,w/2+.017,.40,0,.28,.13,Math.PI/2);
 if(c.hopper){for(const x of [-w*.34,w*.34])round(g,.065,.75,.065,dark,x,.67,-d*.35,.016);if(c.hopper==='twinCyl'){for(const x of [-w*.24,w*.24]){cyl(g,.225,.225,.44,cream,x,.95,-.22);cyl(g,.231,.231,.10,green,x,.86,-.22);cyl(g,.236,.236,.065,orange,x,1.20,-.22);line(g,[[x,1.23,-.22],[x,1.32,-.22],[x+.13,1.32,-.22],[x+.13,1.26,-.22]],.025,steel,10);}}else hopper(g,w,-.24,.81,c.hopper==='twinBox');if(c.hopper==='twinBox'){round(g,w-.09,.21,.08,cream,0,.92,-.025,.023);logo(g,0,.92,.022,.32,.15);}if(c.pipe)line(g,[[w*.33,1.19,-.22],[w*.43,1.14,-.24],[w*.43,.77,-.24],[w*.36,.68,-.18]],.025,steel,12);}
 if(c.roof)roof(g,w,d,c.roof);
 if(c.hood){const hoodColor=c.hood==='green'?green:cream;for(const x of [-w*.45,w*.45])panel(g,x,d,.18,.94,cream,true);round(g,w+.045,.29,.45,hoodColor,0,1.03,-.16,.065);round(g,w+.045,.08,.45,c.hood==='flagship'?green:hoodColor,0,.88,-.16,.024);if(c.hood!=='green')logo(g,0,1.035,.069,.38,.18);if(c.twoLids)for(const x of [-w*.24,w*.24])round(g,w*.32,.056,.29,steel,x,1.20,-.16,.011);if(c.vents)for(let k=0;k<6;k++)round(g,.017,.024,.25,dark,w*.49,.53+k*.045,-.13,.004);}
 if(c.cab){const x=c.cab==='center'?0:w*.38,z=c.cab==='center'?d*.44:c.roof||c.hood?-.02:-.20;cabinet(g,x,z,c.cab);}
 if(c.light){for(const x of (c.cab==='center'?[-w*.22,w*.22]:[0]))round(g,c.cab==='center'?w*.39:w*.69,.037,.04,lamp,x,.865,.10,.006);}
 if(c.hopper||c.roof||c.hood){g.userData.integrated=true;g.userData.outlet=new T.Vector3(0,.76,.03);}
 // The outer footprint remains compatible with existing pen and worker paths.
 g.userData.fill=1;return g;
}
