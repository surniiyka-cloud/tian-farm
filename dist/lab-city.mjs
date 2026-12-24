import * as T from './vendor/three/three.module.min.mjs';
import {detailPalette} from './material-detail.mjs?v=2418';
import {prepareEquipmentPaint,equipmentPaint as B,equipmentGroup as group,equipmentMesh as mesh,equipmentBox as box,equipmentBall as ball,equipmentCylinder as cyl,equipmentLine as line,equipmentRod as rod,equipmentRound as round,equipmentLogo as logo,equipmentDisplay as display} from './milker-city.mjs?v=2418';
// Twenty local 3D laboratory buildings, modeled from the approved cards.
// Transparent windows show miniature artistic benches and lab props, not
// actual testing instructions or results.
const m=(color,roughness=.76,metalness=0,emit=0)=>new T.MeshStandardMaterial({color,roughness,metalness,...(emit?{emissive:color,emissiveIntensity:emit}:{})});
const P={...B,cream:m(0xf0dfc5),cream2:m(0xd8c6ab),creamDark:m(0xc8b79c),stone:m(0xb9a894),orange:m(0xe98939),deepOrange:m(0xd57228),green:m(0x77934e),gray:m(0x7d7b70),frame:m(0x57594f),steel:m(0x9ca29a,.49,.35),pane:new T.MeshStandardMaterial({color:0xbacdc1,transparent:true,opacity:.18,roughness:.27,metalness:.06,depthWrite:false,side:T.DoubleSide}),roof:m(0xad9d89),darkRoof:m(0x78776c),solar:m(0x3e516b,.39,.2),leaf:m(0x82994b),leaf2:m(0xa6ac5a),leaf3:m(0x637b3e),glassTest:m(0xc4d2c2,.37),sample:m(0xcba365),bench:m(0xf1e6d1),wood:m(0xbf9965),light:m(0xffdf9f,.55,0,.8),white:m(0xf5ebd7),screen:m(0x578188,.45)};
export const labCityNames=['Малая лаборатория','Лаборатория с остеклением','Панельная лаборатория','Фирменная лаборатория','Лабораторный блок с пристройкой','Лаборатория с навесом','Лаборатория с двойной вентиляцией','Лаборатория приёма проб','Лаборатория с зелёной секцией','Лаборатория с фирменным порталом','Двухсекционная лаборатория','Лабораторный комплекс','Стеклянный лабораторный центр','Лаборатория с солнечной крышей','Модульный лабораторный центр','Фирменная лаборатория с порталом','Лаборатория с графитовым фасадом','Двухуровневая лаборатория','Премиальный центр анализа','Головная лаборатория ТИАН'];
export const labCityConfigs=[
 {roof:'gable',door:'singleOrange',window:'single',planter:'wood',lamp:true},
 {roof:'gable',door:'left',window:'wide',awning:'orange',gableVent:true,analyzer:true},
 {roof:'flatGray',door:'left',window:'wide',column:'leftOrange',hvac:1,external:'left',analyzer:true,lamp:true},
 {roof:'flat',door:'center',window:'both',stripe:'green',portal:'orange',logo:true,hvac:1,analyzer:true},
 {roof:'flat',door:'side',window:'front',column:'bothOrange',annex:'right',external:'right',logo:true,hvac:1,analyzer:true},
 {roof:'flat',door:'left',window:'wide',stripe:'orange',awning:'orange',column:'leftOrange',hvac:1,analyzer:true},
 {roof:'flat',door:'left',window:'wide',column:'bothOrange',stripe:'orange',headerOrange:true,hvac:2,analyzer:true,lamp:true},
 {roof:'flat',door:'center',window:'sample',awning:'cream',column:'rightOrange',hvac:1,analyzer:true,smallAwning:true},
 {roof:'flat',door:'left',window:'wide',column:'leftGreen',stripe:'green',awning:'orange',hvac:1,analyzer:true,external:'right'},
 {roof:'flat',door:'left',window:'wide',portal:'wide',logo:true,sign:true,hvac:1,analyzer:true,sideGlass:true},
 {roof:'split',door:'center',window:'both',portal:'orange',stripe:'green',hvac:2,analyzer:true,sideGlass:true},
 {roof:'flat',door:'center',window:'both',stripe:'orange',external:'box',hvac:1,analyzer:true,lamp:true},
 {roof:'flat',door:'center',window:'tallGlass',column:'bothOrange',logo:true,annex:'right',hvac:1,analyzer:true,sideGlass:true,tall:true},
 {roof:'solar',door:'center',window:'both',portal:'orange',column:'rightGreen',annex:'right',hvac:1,analyzer:true,sideGlass:true},
 {roof:'split',door:'center',window:'leftTall',portal:'wrap',logo:true,sideGlass:true,hvac:1,analyzer:true,tall:true},
 {roof:'flat',door:'left',window:'wide',portal:'orange',logo:true,column:'rightGreen',woodSlats:true,hvac:1,analyzer:true,external:'right'},
 {roof:'flat',door:'left',window:'wide',awning:'orange',logo:true,stripe:'gray',hvac:1,analyzer:true,external:'right'},
 {roof:'split',door:'left',window:'twoLevel',awning:'orange',column:'rightGreen',hvac:1,analyzer:true,external:'right',tall:true},
 {roof:'rounded',door:'left',window:'wide',portal:'orange',logo:true,stripe:'green',hvac:2,analyzer:true,sideGlass:true,greenLight:true},
 {roof:'flat',door:'center',window:'twoLevel',column:'rightOrange',logo:true,awning:'orange',hvac:2,analyzer:true,sideGlass:true,tall:true,wings:true}
];
function pane(p,x,y,z,w,h,split=2,side=false){
 const g=group(p,x,y,z);if(side)g.rotation.y=Math.PI/2;
 box(g,w,h,.025,P.pane,0,0,0);
 for(const q of [-1,1]){round(g,w+.075,.065,.09,P.frame,0,q*h/2,.017,.007);round(g,.065,h+.05,.09,P.frame,q*w/2,0,.017,.007);}
 for(let i=1;i<split;i++)round(g,.042,h,.075,P.frame,-w/2+i*w/split,0,.017,.005);
 if(h>1.0)round(g,w,.041,.087,P.frame,0,h*.22,.019,.005);
 return g;
}
function glassDoor(p,x,z,w,h,single=false,orange=false){
 const g=group(p,x,0,z);const frame=orange?P.deepOrange:P.frame;
 if(orange){round(g,w,h,.080,P.orange,0,h/2+.24,.02,.026);pane(g,0,h*.65+.24,.075,w*.61,h*.45,1);}
 else{pane(g,0,h/2+.24,.02,w,h,single?1:2);if(!single)round(g,.055,h,.095,P.frame,0,h/2+.24,.055,.007);}
 for(const q of single?[1]:[-1,1])round(g,.035,.23,.055,P.steel,q*(single?w*.30:.08),h*.52+.24,.095,.01);
 for(const q of [-1,1])round(g,.092,h+.10,.12,frame,q*w/2,h/2+.24,.051,.016);round(g,w+.13,.09,.13,frame,0,h+.25,.055,.012);
}
function planter(p,x,z,w,wood=false){round(p,w,.24,.35,wood?P.wood:P.stone,x,.145,z,.026);if(wood)for(let y of [.10,.20])round(p,w-.04,.035,.025,P.tan,x,y,z+.18,.006);const n=Math.max(2,Math.round(w/.24));for(let i=0;i<n;i++)for(let j=0;j<4;j++){const xx=x-w/2+.12+(i+.5)*(w-.21)/n;ball(p,.117,[P.leaf,P.leaf2,P.leaf3][(i+j)%3],xx+Math.sin(j*2.39)*.06,.30+(j%2)*.07,z+Math.cos(j*2.39)*.08,1.05,.86,1);}}
function wallPanels(p,w,h,d,x=0){for(let i=0;i<5;i++){const y=.28+(i+.5)*h/5;for(const q of [-1,1])box(p,.015,.013,d-.055,P.creamDark,x+q*w/2,y,0);box(p,w-.025,.013,.018,P.creamDark,x,y,-d/2);}}
function hvac(p,x,y,z,wide=false){const w=wide?.64:.44;round(p,w,.31,.40,P.steel,x,y+.17,z,.035);round(p,w-.06,.24,.035,P.frame,x,y+.17,z+.213,.012);for(let i=0;i<5;i++)round(p,w-.09,.020,.023,P.steel,x,y+.075+i*.046,z+.238,.005);
 line(p,[[x+w*.48,y+.19,z],[x+w*.66,y+.19,z],[x+w*.74,y+.16,z],[x+w*.74,y+.023,z]],.051,P.steel,14);
}
function extBox(p,x,z,tall=false){const h=tall?.95:.63;round(p,.42,h,.35,P.cream,x,h/2+.15,z,.042);for(let i=0;i<7;i++)round(p,.30,.020,.027,P.gray,x,.27+i*(h-.17)/7,z+.19,.006);}
function microscope(p,x,y,z){const g=group(p,x,y,z);round(g,.23,.055,.19,P.gray,0,.035,0,.012);line(g,[[-.075,.07,0],[-.10,.23,0],[-.08,.31,0],[.01,.36,.025]],.046,P.white,12);rod(g,[.01,.36,.025],[.09,.42,.025],P.frame,.029);round(g,.17,.035,.15,P.frame,.012,.16,0,.007);rod(g,[.05,.28,.02],[.05,.195,.02],P.steel,.020);ball(g,.034,P.frame,-.07,.23,.10);}
function samples(p,x,y,z){round(p,.31,.055,.19,P.steel,x,y+.04,z,.011);for(let i=0;i<5;i++){const xx=x+(i-2)*.052;cyl(p,.017,.017,.23,P.glassTest,xx,y+.167,z);cyl(p,.014,.014,.11,P.sample,xx,y+.11,z);cyl(p,.020,.020,.024,P.steel,xx,y+.285,z);}}
function analyzer(p,x,y,z){const g=group(p,x,y,z);round(g,.40,.25,.31,P.cream,0,.14,0,.045);const screen=round(g,.29,.145,.045,P.screen,0,.205,.139,.016);screen.rotation.x=-.26;round(g,.32,.045,.045,P.gray,0,.064,.17,.008);for(const q of [-1,1])ball(g,.016,P.light,q*.10,.102,.181,1,1,.50);}
function bench(p,x,z,span,y,c,kind='normal'){const t=group(p,x,0,z);round(t,span,.09,.48,P.bench,0,y,0,.018);for(const q of [-1,1])round(t,.11,y-.20,.11,P.steel,q*(span/2-.09),y*.50+.10,.12,.009);round(t,span-.08,.22,.38,P.cream2,0,y-.18,0,.015);if(kind==='samples'){samples(t,0,y+.045,.035);return;}microscope(t,-span*.30,y+.045,.04);samples(t,0,y+.045,.04);if(c.analyzer&&span>.88)analyzer(t,span*.31,y+.045,.04);}
function flatRoof(p,w,d,h,c){const gray=c.roof==='flatGray',edge=gray?P.gray:P.cream;round(p,w+.14,.12,d+.12,P.roof,0,h+.11,0,.018);for(const q of [-1,1]){round(p,w+.19,.17,.10,edge,0,h+.18,q*(d/2+.04),.024);round(p,.10,.17,d,edge,q*(w/2+.04),h+.18,0,.024);}
 if(c.headerOrange)round(p,w+.055,.20,.10,P.orange,0,h-.015,d/2+.07,.018);
 if(c.roof==='split'){round(p,w*.43,.24,d*.90,P.cream,-w*.27,h+.20,-.03,.04);round(p,w*.44,.07,d*.87,P.roof,-w*.27,h+.35,-.03,.018);}
 if(c.roof==='rounded'){round(p,w+.16,.32,d+.16,P.cream,0,h+.13,0,.10);}
 if(c.roof==='solar'){const roof=round(p,w*.67,.15,d*.95,P.cream,w*.12,h+.27,0,.036);roof.rotation.z=-.20;for(let i=0;i<3;i++)for(let j=0;j<3;j++){const xx=w*.12+(i-1)*.34,zz=(j-1)*.41;const q=box(p,.315,.035,.38,P.solar,xx,h+.38-(xx-w*.12)*.203,zz);q.rotation.z=-.20;}}
}
function gableRoof(p,w,d,h,c){const rise=.47,ang=Math.atan2(rise,w/2);for(const q of [-1,1]){const r=round(p,Math.hypot(w/2,rise)+.18,.13,d+.25,P.orange,q*w/4,h+rise/2,0,.021);r.rotation.z=-q*ang;for(let i=0;i<9;i++){const rib=round(p,Math.hypot(w/2,rise)+.14,.026,.035,P.deepOrange,q*w/4,h+rise/2+.081,-d/2+i*d/8,.007);rib.rotation.z=-q*ang;}}
 round(p,.12,.105,d+.29,P.deepOrange,0,h+rise+.055,0,.021);for(const q of [-1,1]){const shape=new T.Shape();shape.moveTo(-w/2,h);shape.lineTo(w/2,h);shape.lineTo(0,h+rise);shape.closePath();const mat=P.cream.clone();mat.side=T.DoubleSide;mesh(p,new T.ShapeGeometry(shape),mat,0,0,q*(d/2-.015));}if(c.gableVent)hvac(p,0,h-.055,d/2+.01,false);}
function steps(p,x,z,width){round(p,width+.18,.09,.36,P.stone,x,.055,z+.26,.022);round(p,width,.08,.23,P.cream2,x,.123,z+.13,.018);}
function canopy(p,x,z,w,y,color=P.orange){round(p,w+.17,.20,.38,color,x,y,z+.18,.045);round(p,w*.72,.041,.052,P.light,x,y-.102,z+.32,.012);}
function portal(p,x,z,w,h){for(const q of [-1,1])round(p,.15,h,.20,P.orange,x+q*(w/2+.06),h/2+.22,z+.075,.035);round(p,w+.29,.20,.32,P.orange,x,h+.19,z+.16,.05);round(p,w*.73,.044,.045,P.light,x,h+.077,z+.27,.01);}
function annex(p,w,d,c){const x=w/2+.14,g=group(p,x,0,-.17),aw=.57,ad=d*.80,ah=1.25;round(g,aw,ah,ad,P.cream,0,ah/2+.16,0,.042);round(g,aw+.15,.12,ad+.13,P.cream,0,ah+.23,0,.034);pane(g,.0,.91,ad/2+.014,.42,.56,1);if(c.door==='side')glassDoor(g,0,ad/2+.04,.43,.98,true,false);extBox(g,.04,ad/2+.30,false);}
export function makeCityLab(parent,index){prepareEquipmentPaint();detailPalette(P,{"plaster":["cream","cream2","creamDark","white","bench"],"concrete":["stone"],"painted":["orange","deepOrange","green","gray","frame"],"steel":["steel"],"roof":["roof","darkRoof"],"solar":["solar"],"timber":["wood"]});const stage=Math.max(0,Math.min(19,index|0)),c=labCityConfigs[stage],g=group(parent),w=c.annex?2.45:stage===19?3.12:2.48+Math.min(stage,14)*.033,d=1.72+Math.min(stage,15)*.024,h=c.tall?2.38:1.75+Math.min(stage,12)*.018,z=d/2;
 g.userData={asset:'lab',action:'lab',stage,cityStage:stage};
 round(g,w+.17,.15,d+.20,P.stone,0,.08,0,.035);round(g,w,.16,d,P.cream2,0,.23,0,.025);round(g,w,h,.12,P.cream,0,h/2+.24,-d/2+.045,.025);round(g,.12,h,d,P.cream,-w/2+.05,h/2+.24,0,.025);if(!c.sideGlass)round(g,.12,h,d,P.cream,w/2-.05,h/2+.24,0,.025);
 else{round(g,.12,.25,d,P.cream,w/2-.05,.36,0,.025);round(g,.12,.35,d,P.cream,w/2-.05,h+.08,0,.025);pane(g,w/2+.025,h/2+.16,0,d-.20,h-.42,3,true);}
 wallPanels(g,w,h,d);
 // Create a framed storefront opening, rather than a solid front with fake
 // glass painted over it. Through it the player sees the miniature props.
 const top=c.tall?.42:.37;
 round(g,w,top,.14,P.cream,0,h+.24-top/2,z-.025,.022);
 const windowH=c.window==='tallGlass'||c.window==='twoLevel'?1.66:1.04,doorH=c.tall?1.39:1.22;
 const doorW=c.door==='singleOrange'?.56:.70,doorX=c.door==='left'||c.door==='singleOrange'?-w*.27:c.door==='side'?w*.34:0;
 const columns=(side,color)=>round(g,.18,h+.08,.16,color,side*(w/2-.06),h/2+.25,z+.02,.025);
 if(c.column){const mat=c.column.endsWith('Green')?P.green:P.orange;if(c.column.startsWith('both')){columns(-1,mat);columns(1,mat);}else columns(c.column.startsWith('left')?-1:1,mat);}
 else{columns(-1,P.cream);columns(1,P.cream);}
 if(c.window==='wide'||c.window==='single'){const x=w*.18,ww=w*.48;round(g,ww,.30,.12,P.cream,x,.39,z,.015);pane(g,x,.63+windowH/2,z+.03,ww,windowH,c.window==='single'?1:2);bench(g,x,z-.35,ww*.86,.64,c);}
 else if(c.window==='front'){const ww=w-.27;round(g,ww,.30,.12,P.cream,0,.39,z,.015);pane(g,0,.63+windowH/2,z+.03,ww,windowH,3);bench(g,0,z-.30,ww*.83,.64,c);}
 else if(c.window==='twoLevel'||c.window==='tallGlass'){
    const ww=c.window==='twoLevel'?w*.47:w-.30,x=c.window==='twoLevel'?w*.22:0,low=c.window==='twoLevel'?1.10:1.15;
    pane(g,x,.55+low/2,z+.03,ww,low,3);bench(g,x,z-.35,ww*.85,.58,c);if(c.window==='twoLevel'){round(g,ww,.09,.14,P.cream,x,1.65,z,.012);pane(g,x,2.01,z+.03,ww,.61,3);bench(g,x,z-.35,ww*.85,1.86,c);}
 }
 else if(c.window==='leftTall'){const ww=w*.32;pane(g,-w*.34,1.31,z+.03,ww,1.69,2);bench(g,-w*.34,z-.36,ww*.88,.63,c);pane(g,w*.27,1.11,z+.03,w*.38,1.08,2);bench(g,w*.27,z-.35,w*.32,.64,c);}
 else{const ww=w*.31;for(const q of [-1,1]){const x=q*w*.33;round(g,ww,.29,.13,P.cream,x,.38,z,.014);pane(g,x,.63+windowH/2,z+.03,ww,windowH,2);bench(g,x,z-.33,ww*.86,.63,c,c.window==='sample'&&q<0?'samples':'normal');}}
 if(c.door!=='side'){glassDoor(g,doorX,z+.075,doorW,doorH,c.door==='singleOrange',c.door==='singleOrange');steps(g,doorX,z+.08,doorW);} 
 if(c.portal==='orange')portal(g,doorX,z+.03,doorW,doorH);
 else if(c.portal==='wide'||c.portal==='wrap'){const x=c.portal==='wrap'?.20:0,w2=c.portal==='wrap'?w*.78:w-.16;for(const q of [-1,1])round(g,.15,doorH+.11,.21,P.orange,x+q*w2/2,doorH/2+.23,z+.09,.046);canopy(g,x,z,w2,doorH+.36,P.orange);}
 if(c.awning)canopy(g,doorX,z,doorW,doorH+.34,P[c.awning]);if(c.smallAwning)canopy(g,-w*.34,z,w*.28,1.83,P.orange);
 if(c.lamp&&!c.awning)round(g,.39,.05,.10,P.light,doorX,doorH+.34,z+.23,.018);
 if(c.stripe){const color=c.stripe==='gray'?P.gray:c.stripe==='green'?P.green:P.orange;round(g,w,.13,.085,color,0,h+.24-top+.08,z+.065,.014);for(const q of [-1,1])round(g,.08,.13,d,color,q*(w/2+.025),h+.24-top+.08,0,.014);}
 if(c.woodSlats)for(let i=0;i<6;i++)round(g,.040,.34,.052,P.wood,-w/2+.19+i*.045,h+.06,z+.095,.005);
 if(c.sign){round(g,1.26,.42,.18,P.cream,0,h+.36,z-.03,.042);logo(g,0,h+.37,z+.075,.72,.30);}
 else if(c.logo)logo(g,0,h+.24-top*.50,z+.105,.70,.30);
 if(c.greenLight)round(g,.85,.042,.075,P.lime,-w*.20,h-.11,z+.17,.016);
 if(c.roof==='gable')gableRoof(g,w,d,h+.24,c);else flatRoof(g,w,d,h+.24,c);
 for(let i=0;i<(c.hvac||0);i++){const xx=c.hvac===1?w*.22:(i-.5)*w*.45;hvac(g,xx,h+.37,-.31,c.tall||stage>=12);}
 if(c.annex)annex(g,w,d,c);
 if(c.wings){for(const q of [-1,1]){const wing=group(g,q*w*.42,0,-.18);round(wing,.58,1.65,d*.85,P.cream,0,1.0,0,.04);pane(wing,0,1.03,d*.43+.03,.45,1.02,1);round(wing,.68,.13,d*.92,q>0?P.orange:P.cream,0,1.90,0,.03);}}
 if(c.external)extBox(g,c.external==='left'?-w*.49:w*.48,z+.18,c.external==='box');
 if(c.door==='center'){for(const q of [-1,1])planter(g,q*w*.33,z+.24,w*.27,false);}else planter(g,w*.18,z+.23,w*.51,c.planter==='wood');
 return g;
}
