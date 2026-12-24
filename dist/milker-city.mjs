import * as T from './vendor/three/three.module.min.mjs';
import {detailPalette} from './material-detail.mjs?v=2418';
// Artwork-only interpretation of the twenty approved model sheets.
// All bays have one real open frontal route (+Z); equipment is visible on the
// side or rear so animals and characters can use the aisle.
const m=(color,roughness=.76,metalness=0,emit=0)=>new T.MeshStandardMaterial({color,roughness,metalness,...(emit?{emissive:color,emissiveIntensity:emit}:{})});
const M={wood:m(0xb27b43),wood2:m(0xc3955e),wood3:m(0xd9aa70),woodDark:m(0x875a31),steel:m(0xb5b6ae,.43,.48),steel2:m(0x92978e,.48,.46),dark:m(0x565b54,.53,.42),cream:m(0xece1c9,.70),creamShade:m(0xd2c3a9,.72),green:m(0x6f8653,.72),greenDark:m(0x476547,.68),orange:m(0xe3843c,.63),brand:m(0xe85222,.61),floor:m(0xc1b29d,.86),grate:m(0x8c897e,.78,.28),rubber:m(0x494941,.91),black:m(0x343b35,.77),white:m(0xf0eee4,.72),glass:m(0x9baea5,.31,.06),screen:m(0x376f72,.4,.06),blue:m(0x70afb0,.54,0,.24),amber:m(0xffcb87,.47,0,.75),lime:m(0xbee89b,.46,0,.75),button:m(0xe5753a,.42),tan:m(0x9b754a,.83)};
const boxGeo=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8),cylGeo=new Map(),roundGeo=new Map();
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
const mesh=(p,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const a=new T.Mesh(geo,mat);p.add(a);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=a.receiveShadow=true;return a;};
const box=(p,w,h,d,mat,x,y,z)=>mesh(p,boxGeo,mat,x,y,z,w,h,d);
const ball=(p,r,mat,x,y,z,sx=1,sy=1,sz=1)=>mesh(p,sphere,mat,x,y,z,r*sx,r*sy,r*sz);
function cyl(p,r1,r2,h,mat,x,y,z){const k=[r1,r2,h].join(':');if(!cylGeo.has(k))cylGeo.set(k,new T.CylinderGeometry(r1,r2,h,18));return mesh(p,cylGeo.get(k),mat,x,y,z);}
function line(p,pts,r,mat,steps=18){const path=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));return mesh(p,new T.TubeGeometry(path,steps,r,8,false),mat,0,0,0);}
function rod(p,a,b,mat,r=.041){const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u),o=cyl(p,r,r,dir.length(),mat,0,0,0);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o;}
function round(p,w,h,d,mat,x,y,z,r=.035){const k=[w,h,d,r].join(':');if(!roundGeo.has(k)){r=Math.min(r,w*.24,h*.24,d*.46);const a=w/2-r,b=h/2-r,s=new T.Shape();s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSegments:3,bevelSize:r,bevelThickness:r,steps:1,curveSegments:2});geo.translate(0,0,-(d-2*r)/2);roundGeo.set(k,geo);}return mesh(p,roundGeo.get(k),mat,x,y,z);}
let logoMat=null;function logo(p,x,y,z,w,h,yaw=0){if(typeof document==='undefined')return;if(!logoMat){const t=new T.TextureLoader().load('./brand/pegasus.svg');t.colorSpace=T.SRGBColorSpace;logoMat=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});}const o=mesh(p,new T.PlaneGeometry(w,h),logoMat,x,y,z);o.rotation.y=yaw;o.castShadow=false;return o;}
export const milkerCityNames=['Деревянная стойка','Стойка с подвесным аппаратом','Переносной аппарат','Усиленная доильная стойка','Стальная стойка с бидоном','Стальная стойка с тележкой','Оснащённая доильная станция','Станция под зелёной крышей','Модуль с зелёной панелью','Фирменная оранжевая станция','Станция с открывающимися воротами','Компактный портал с трапом','Удлинённая станция','Портал с боковым шкафом','Фирменный автоматический портал','Кремовый автомат','Современный открытый портал','Модуль с верхними трубами','Двойной доильный модуль','Роботизированный портал ТИАН'];
export const milkerCityConfigs=[
 {frame:'wood',panel:'wood',back:'solid',stool:true,bucket:true,brace:true},
 {frame:'wood',panel:'wood',back:'half',brace:true,metalTop:true,cluster:true,bucket:true,can:true},
 {frame:'wood',panel:'wood',back:'half',brace:true,cluster:true,trolley:'small',can:true},
 {frame:'wood',panel:'wood',back:'half',brace:true,metalTop:true,orangeCorners:true,cluster:true,trolley:'large'},
 {frame:'steel',panel:'wood',back:'half',cluster:true,can:true,jerry:true},
 {frame:'steel',panel:'wood',back:'half',cluster:true,trolley:'small',can:true},
 {frame:'steel',panel:'wood',back:'half',cluster:true,lamp:true,shelf:true,drain:true},
 {frame:'wood',panel:'wood',back:'half',cluster:true,roof:true,screen:'wall',can:true,drain:true},
 {frame:'steel',panel:'green',back:'half',cluster:true,greenCorners:true,lamp:true,cabinet:'low'},
 {frame:'steel',panel:'orange',back:'half',cluster:true,hood:'orange',cabinet:'screen',logo:true,lamp:true,drain:true},
 {frame:'steel',panel:'green',back:'half',cluster:true,greenCorners:true,lamp:true,screen:'wall',gate:true,sideHose:true},
 {frame:'steel',panel:'metal',back:'half',cluster:true,hood:'green',cabinet:'screen',ramp:true,lamp:true,drain:true},
 {frame:'steel',panel:'green',back:'half',cluster:true,greenCorners:true,lamp:true,extended:true,trolley:'large',can:true,drain:true},
 {frame:'steel',panel:'glass',back:'half',cluster:true,orangeCorners:true,hood:'orange-open',cabinet:'tall',pipes:true,logo:true,lamp:true,drain:true},
 {frame:'steel',panel:'metal',back:'half',cluster:true,hood:'green',cabinet:'tilt',pipes:true,logo:true,lamp:true,drain:true},
 {frame:'steel',panel:'metal',back:'solid',cluster:true,hood:'green',cabinet:'tall',closedSide:true,greenLight:true,lamp:true,drain:true},
 {frame:'steel',panel:'metal',back:'solid',cluster:true,hood:'cantilever',cabinet:'tilt',closedSide:true,greenLight:true,logo:true,lamp:true,drain:true},
 {frame:'steel',panel:'metal',back:'half',cluster:true,hood:'dark',cabinet:'tall',pipes:true,orangeCorners:true,amberFloor:true,lamp:true,drain:true},
 {frame:'steel',panel:'metal',back:'half',cluster:true,hood:'green-open',cabinet:'tall',pipes:true,double:true,greenLight:true,lamp:true,drain:true},
 {frame:'steel',panel:'glass',back:'solid',cluster:true,hood:'orange',cabinet:'tall',closedSide:true,robot:true,logo:true,amberFloor:true,lamp:true,drain:true}
];
const w0=1.48,d0=2.28,h0=2.13;
function arch(p,x,z,w,h,depth,thick,mat){const r=Math.min(.29,w/4),l=-w/2,rr=w/2,b=.12,t=thick,s=new T.Shape();s.moveTo(l,b);s.lineTo(l,h-r);s.quadraticCurveTo(l,h,l+r,h);s.lineTo(rr-r,h);s.quadraticCurveTo(rr,h,rr,h-r);s.lineTo(rr,b);s.lineTo(rr-t,b);s.lineTo(rr-t,h-r);s.quadraticCurveTo(rr-t,h-t,rr-r,h-t);s.lineTo(l+r,h-t);s.quadraticCurveTo(l+t,h-t,l+t,h-r);s.lineTo(l+t,b);s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:depth-.022,bevelEnabled:true,bevelSize:.011,bevelThickness:.011,bevelSegments:2,steps:1,curveSegments:12});geo.translate(0,0,-depth/2+.011);return mesh(p,geo,mat,x,0,z);}
function fastener(p,x,y,z,mat=M.iron){ball(p,.023,mat||M.dark,x,y,z,1,1,.62);}
function woodPlankSides(p,w,d,mat,config,offset=0){for(const q of [-1,1]){const xx=offset+q*w/2,nn=7;for(let i=0;i<nn;i++){const z=-d/2+(i+.5)*(d-.20)/nn;box(p,.055,.59,(d-.20)/nn-.014,mat,xx,.53,z);}box(p,.09,.08,d-.10,M.wood3,xx,.84,-.03);box(p,.09,.08,d-.10,M.woodDark,xx,.23,-.03);}if(config.back==='solid'||config.back==='half'){let hh=config.back==='solid'?1.66:.73;for(let i=0;i<7;i++)box(p,w/7-.011,hh,.066,mat,offset-w/2+(i+.5)*w/7,.16+hh/2,-d/2+.052);}}
function rails(p,cx,w,d,panel){for(const q of [-1,1]){const x=cx+q*(w/2-.055);for(const y of [.76,1.10])rod(p,[x,y,-d/2+.11],[x,y,d/2-.24],M.steel,.036);line(p,[[x,.28,d/2+.025],[x,.65,d/2+.025],[x,.85,d/2-.025],[x,.94,d/2-.23]],.044,M.steel);box(p,.10,.11,.13,M.dark,x,.16,d/2+.02);if(panel!=='wood'&&panel!=='metal'){const material=panel==='glass'?M.glass:panel==='orange'?M.orange:M.green;round(p,.08,.54,d-.38,material,x,.51,-.08,.015);}}
 rod(p,[cx-w/2,.72,-d/2],[cx+w/2,.72,-d/2],M.steel,.035);}
function cluster(p,cx,z){const g=group(p,cx,0,z);const coil=mesh(g,new T.TorusGeometry(.24,.027,9,38),M.greenDark,.05,1.22,0);coil.scale.y=1.65;const coil2=mesh(g,new T.TorusGeometry(.17,.020,8,32),M.greenDark,-.06,1.29,.025);coil2.scale.y=1.82;line(g,[[0,1.93,-.02],[0,1.78,0],[.03,1.68,.02],[.02,1.55,.02]],.023,M.dark);ball(g,.099,M.steel,0,1.56,0,.86,.54,1);
 for(let i=0;i<4;i++){const x=(i-1.5)*.084,zz=i%2?.023:-.034,yy=1.28+((i%2)*.07);cyl(g,.033,.036,.30,M.steel,x,yy,zz);cyl(g,.034,.034,.074,M.black,x,yy+.185,zz);line(g,[[0,1.57,0],[x,1.52,zz],[x,1.44,zz]],.014,M.black,8);line(g,[[x,yy-.17,zz],[x*.8,1.00,zz+.05],[.02,1.02,.08]],.013,M.greenDark,12);}
 return g;
}
function can(p,x,z,scale=1){const g=group(p,x,0,z);g.scale.setScalar(scale);cyl(g,.19,.20,.43,M.steel,0,.29,0);cyl(g,.12,.19,.15,M.steel,0,.58,0);cyl(g,.142,.142,.05,M.steel,0,.67,0);cyl(g,.105,.105,.035,M.dark,0,.71,0);for(const q of [-1,1])line(g,[[q*.19,.40,0],[q*.25,.50,0],[q*.16,.58,0]],.025,M.steel,10);return g;}
function bucket(p,x,z){cyl(p,.143,.111,.28,M.steel,x,.23,z);cyl(p,.153,.153,.025,M.steel2,x,.38,z);cyl(p,.132,.132,.012,M.dark,x,.393,z);mesh(p,new T.TorusGeometry(.13,.009,7,22,Math.PI),M.steel,x,.40,z);}
function stool(p,x,z){round(p,.35,.075,.34,M.wood3,x,.48,z);for(const a of [-1,1])for(const b of [-1,1])rod(p,[x+a*.13,.09,z+b*.13],[x+a*.105,.45,z+b*.105],M.woodDark,.035);}
function jerry(p,x,z){round(p,.31,.48,.29,M.cream,x,.37,z,.065);round(p,.18,.07,.10,M.green,x,.64,z,.025);}
function display(p,x,y,z,yaw=0,tilt=0){const g=group(p,x,y,z);g.rotation.y=yaw;g.rotation.x=tilt;round(g,.37,.45,.10,M.cream,g.position.x*0,0,0,.035);round(g,.285,.255,.035,M.dark,0,.06,.062,.015);round(g,.249,.221,.018,M.screen,0,.06,.086,.013);for(let i=0;i<3;i++){box(g,.053,.025,.008,M.blue,(i-1)*.067,.105,.10);box(g,.056,.014,.008,M.blue,(i-1)*.065,.043,.10);}ball(g,.028,M.button,.08,-.132,.083,1,1,.45);ball(g,.019,M.green,-.075,-.132,.083,1,1,.45);return g;}
function mobile(p,x,z,large=false){const g=group(p,x,0,z),w=large?.56:.41,d=large?.62:.49,h=large?.60:.43;round(g,w+.12,.10,d+.12,M.green,0,.15,0);for(const q of [-1,1])for(const side of [-1,1]){const wheel=cyl(g,.105,.105,.055,M.rubber,q*(w/2+.05),.10,side*d*.32);wheel.rotation.z=Math.PI/2;const hub=cyl(g,.045,.045,.065,M.steel,q*(w/2+.05),.10,side*d*.32);hub.rotation.z=Math.PI/2;}
 round(g,w,h,d,M.cream,0,.23+h/2,0,.045);round(g,w*.75,h*.44,.027,M.green,0,.23+h*.57,d/2+.018,.025);for(let i=0;i<4;i++)box(g,w*.55,.020,.023,M.dark,0,.23+h*.41+i*.045,d/2+.035);line(g,[[-w*.38,.24+h,-d*.20],[-w*.42,.36+h,-d*.30],[w*.42,.36+h,-d*.30],[w*.38,.24+h,-d*.20]],.026,M.green,16);return g;}
function screenCabinet(p,x,z,type){const g=group(p,x,0,z),low=type==='low',tall=type==='tall',tilt=type==='tilt',w=low?.63:.54,h=low?.85:tall?1.69:tilt?1.16:1.28,d=tall?.76:low?.67:.56;
 round(g,w+.06,.12,d+.06,M.dark,0,.18,0);round(g,w,h,d,M.cream,0,.18+h/2,0,.065);round(g,.06,h*.70,d*.72,low?M.green:M.orange,w/2+.02,.21+h*.47,0,.021);if(low){round(g,w*.75,h*.52,.035,M.green,0,.18+h*.50,d/2+.018,.03);for(let i=0;i<5;i++)box(g,w*.6,.021,.022,M.dark,0,.18+h*.35+i*.071,d/2+.04);}else{display(g,0,.18+h-.33,d/2+.08,0,tilt?-.24:0);for(let i=0;i<5;i++)box(g,w*.44,.021,.020,M.dark,0,.30+i*.045,d/2+.03);}
 return g;
}
function shelf(p,x,z){const g=group(p,x,0,z);for(const q of [-1,1])for(const s of [-1,1])rod(g,[q*.22,.10,s*.21],[q*.22,.85,s*.21],M.woodDark,.035);for(const y of [.25,.85])round(g,.52,.06,.49,M.wood2,0,y,0,.024);for(const x of [-.12,.09]){cyl(g,.065,.067,.16,M.cream,x,.96,.04);cyl(g,.025,.032,.06,M.green,x,1.07,.04);}for(let i=0;i<3;i++)round(g,.31,.057,.27,M.white,0,.31+i*.053,.02,.025);}
function roof(p,x,w,d,h){for(const q of [-1,1]){const o=box(p,w*.59,.10,d+.24,M.green,x+q*w*.25,h+.17,0);o.rotation.z=q*-.28;for(let j=0;j<7;j++){const z=-d/2+j*d/6;const r=box(p,w*.59,.022,.031,M.greenDark,x+q*w*.25,h+.23,z);r.rotation.z=q*-.28;}}box(p,.12,.09,d+.27,M.greenDark,x,h+.34,0);}
function portalHood(p,x,w,d,h,type,hasLogo){const orange=type.startsWith('orange'),green=type.startsWith('green'),dark=type==='dark'||type==='cantilever',trim=orange?M.orange:green?M.green:M.dark;
 const open=type.endsWith('open'),front=d/2+.03;
 arch(p,x,front,w+.10,h+.12,.23, .16,trim);
 if(!open){round(p,w+.08,.28,d+.10,M.cream,x,h+.045,0,.09);round(p,w*.52,.028,d*.63,M.dark,x,h+.198,-.13,.012);}
 if(hasLogo){round(p,w*.72,.26,.18,M.cream,x,h+.02,front+.16,.065);logo(p,x,h+.027,front+.26,w*.51,.20);}
 if(type==='cantilever'){round(p,w+.12,.25,d+.18,M.cream,x,h+.09,0,.10);arch(p,x,-d/2,w+.08,h+.07,.29,.15,M.dark);}
 rod(p,[x-w*.35,h-.16,front+.13],[x+w*.35,h-.16,front+.13],M.amber,.039);
 return trim;
}
export function prepareEquipmentPaint(){detailPalette(M,{"timber":["wood","wood2","wood3","woodDark","tan"],"steel":["steel","steel2"],"iron":["dark","grate"],"plaster":["cream","creamShade","white"],"concrete":["floor"],"painted":["green","greenDark","orange","brand"],"rubber":["rubber","black"],"glass":["glass","screen"]});}
export function makeCityMilker(parent,index){prepareEquipmentPaint();
 const stage=Math.max(0,Math.min(19,index|0)),c=milkerCityConfigs[stage],g=group(parent),w=c.double?1.27:w0,d=c.extended?2.45:d0,h=h0,cxs=c.double?[-.68,.68]:[0],total=c.double?2.85:w;
 g.userData={asset:'milker',action:'barn',cityStage:stage,stage,frontAxis:'z',lane:c.double?-.68:0};
 round(g,total+.36,.13,d+.26,M.floor,0,.072,0,.04);for(const cx of cxs){
  round(g,w-.14,.027,d-.08,M.creamShade,cx,.155,0,.012);for(let j=0;j<6;j++)box(g,w-.22,.012,.014,M.grate,cx,.174,-d*.36+j*d*.14);
  if(c.drain||stage>=4){round(g,w-.42,.035,.23,M.grate,cx,.174,d/2-.24,.012);for(let j=0;j<9;j++)box(g,w-.46,.009,.014,M.dark,cx,.195,d/2-.34+j*.025);}
  if(c.frame==='wood'){
   for(const q of [-1,1])for(const s of [-1,1]){const x=cx+q*w/2,z=s*d/2;round(g,.14,h-.06,.14,M.wood,x,h/2+.07,z,.014);round(g,.18,.15,.18,M.steel2,x,.19,z,.013);if(c.brace&&s<0)rod(g,[x,h-.46,z],[x-q*.28,h-.05,z],M.woodDark,.045);if(c.orangeCorners){round(g,.20,.24,.055,M.orange,x,h-.14,z+.10,.018);for(const dy of [-.06,.06])ball(g,.022,M.steel,x,h-.14+dy,z+.145,1,1,.45);}}
   for(const q of [-1,1])round(g,.16,.17,d+.19,M.wood2,cx+q*w/2,h,0,.014);for(const q of [-1,1])round(g,w+.18,.17,.16,M.wood3,cx,h,q*d/2,.014);
   if(c.metalTop)rod(g,[cx-w/2,h+.015,d/2+.095],[cx+w/2,h+.015,d/2+.095],M.steel,.055);
  }else{
   for(const q of [-1,1])arch(g,cx,q*d/2,w+.12,h+.06,.16,.13,M.steel2);
   for(const q of [-1,1])round(g,.115,.11,d+.13,M.steel,cx+q*(w/2-.015),h-.015,0,.026);
   for(const q of [-1,1])for(const s of [-1,1]){round(g,.17,.15,.18,M.dark,cx+q*w/2,.19,s*d/2,.018);if(c.greenCorners||c.orangeCorners){const col=c.orangeCorners?M.orange:M.green;round(g,.22,.21,.17,col,cx+q*(w/2-.025),h-.08,s*d/2+.018,.045);}for(const yy of [.27,h-.23])ball(g,.023,M.steel,cx+q*w/2,yy,s*d/2+.10,1,1,.40);}
   if(c.extended)arch(g,cx,0,w+.12,h+.06,.12,.10,M.steel2);
  }
  if(c.panel==='wood')woodPlankSides(g,w,d,M.wood2,c,cx);else if(c.back==='solid')round(g,w-.08,1.73,.11,M.creamShade,cx,1.03,-d/2+.07,.025);else round(g,w-.10,.70,.09,c.panel==='green'?M.green:M.creamShade,cx,.52,-d/2+.07,.024);
  rails(g,cx,w,d,c.panel);if(c.cluster)cluster(g,cx,-d/2+.16);
  if(c.lamp&&!c.hood)rod(g,[cx-w*.35,h-.15,d/2-.04],[cx+w*.35,h-.15,d/2-.04],M.amber,.037);
  if(c.roof)roof(g,cx,w,d,h);
  if(c.hood)portalHood(g,cx,w,d,h,c.hood,c.logo);
  if(c.ramp){const ramp=round(g,w-.12,.10,.38,M.orange,cx,.12,d/2+.20,.02);ramp.rotation.x=-.14;const plate=round(g,w-.19,.06,.31,M.floor,cx,.18,d/2+.20,.01);plate.rotation.x=-.14;}
  if(c.greenLight||c.amberFloor){const col=c.greenLight?M.lime:M.amber;for(const q of [-1,1])box(g,.035,.025,d-.30,col,cx+q*(w*.42),.202,0);if(c.greenLight)box(g,w*.57,.040,.035,col,cx,.19,d/2+.16);}
  if(c.gate){const a=group(g,cx-w/2+.02,0,d/2+.05);a.userData.milkerGate=true;round(a,w-.18,.49,.055,M.green,(w-.18)/2,.50,0,.025);for(const y of [.25,.78])rod(a,[0,y,0],[w-.18,y,0],M.steel,.043);rod(a,[w-.18,.25,0],[w-.18,.78,0],M.steel,.039);g.userData.gate=a;}
 }
 const side=c.double?1.68:1.01;
 if(c.bucket)bucket(g,side+.23,.68);if(c.stool)stool(g,side-.01,.96);
 if(c.can)can(g,side+.03,c.trolley?.54:.38,c.trolley?.90:1);
 if(c.jerry)jerry(g,side+.27,.83);
 if(c.trolley)mobile(g,side+.02,-.31,c.trolley==='large');
 if(c.shelf)shelf(g,side+.10,.08);
 if(c.screen==='wall')display(g,side-.05,1.47,-.02);
 if(c.cabinet)screenCabinet(g,side,-.23,c.cabinet);
 if(c.closedSide)round(g,.18,1.60,d-.12,M.cream,side-.27,1.00,.0,.08);
 if(c.pipes){for(const q of [-1,1])line(g,[[side-.15,1.44,-.68],[side-.15,2.24,-.68],[side-.40,2.43,-.68],[side-.82+q*.18,2.43,-.68],[side-1.05+q*.18,2.30,-.68]],.065,M.steel,20);}
 if(c.sideHose){const q=mesh(g,new T.TorusGeometry(.195,.023,8,32),M.greenDark,side,.70,-.31);q.rotation.y=Math.PI/2;q.scale.y=1.45;}
 if(c.robot){const arm=group(g,.63,1.90,-.65);const a=round(arm,.29,.16,.22,M.cream,-.09,-.02,.07,.035);a.rotation.z=.50;ball(arm,.09,M.orange,-.20,-.13,.08,1,1,.85);const b=round(arm,.13,.30,.15,M.cream,-.29,-.23,.09,.028);b.rotation.z=-.42;round(arm,.18,.10,.15,M.steel,-.36,-.37,.13,.022);if(c.closedSide){round(g,.08,.71,.90,M.dark,side-.13,1.17,-.1,.035);round(g,.10,.62,.80,M.glass,side-.085,1.17,-.1,.025);}}
 return g;
}
export {M as equipmentPaint,group as equipmentGroup,mesh as equipmentMesh,box as equipmentBox,ball as equipmentBall,cyl as equipmentCylinder,line as equipmentLine,rod as equipmentRod,round as equipmentRound,logo as equipmentLogo,display as equipmentDisplay,arch as equipmentArch};
