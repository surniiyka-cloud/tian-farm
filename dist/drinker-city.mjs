import * as T from './vendor/three/three.module.min.mjs';
import {equipmentGroup as group,equipmentRound as round,equipmentBox as box,equipmentBall as ball,equipmentCylinder as cyl,equipmentRod as rod,equipmentLine as line,equipmentMesh as mesh,equipmentLogo as logo,equipmentDisplay as display,equipmentArch as arch} from './milker-city.mjs?v=2418';
const m=(color,roughness=.76,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const steel=m(0xb9b4a7,.31,.60),lip=m(0xdcd5c4,.34,.45),dark=m(0x88867b,.47,.3),cream=m(0xf0e3c9),orange=m(0xe98b37),green=m(0x68884a),wood=m(0xc89356),woodDark=m(0xa77945),water=m(0x64a8c0,.23,.12,{side:T.DoubleSide}),ripple=m(0xb1dde0,.27,.12,{transparent:true,opacity:.67,depthWrite:false}),light=m(0xffda8b,.43,0,{emissive:0xffb45c,emissiveIntensity:.65}),lit=m(0xa4e595,.42,0,{emissive:0x7ad657,emissiveIntensity:.65});
for(const p of [steel,lip,dark,cream,green,orange,wood,woodDark])p.side=T.DoubleSide;
export const drinkerCityNames=['Круглая стальная поилка','Овальная поилка ТИАН','Поилка с деревянным каркасом','Поилка с усиленными опорами','Поилка с зелёной полосой','Увеличенная овальная поилка','Поилка с защитными поручнями','Поилка с сервисным модулем','Поилка с зелёным бортом','Двойная поилка с модулем','Поилка с краном и пультом','Две круглые чаши','Поилка с накопителем','Поилка с навесом и подсветкой','Двойная поилка ТИАН','Поилка на фирменной платформе','Поилка с двойной подачей','Поилка с боковым модулем','Две чаши с контроллером','Флагманская двойная поилка'];
export const drinkerCityConfigs=[
 {shape:'round',body:'steel',stripe:'green',legs:3},
 {shape:'oval',body:'steel',logo:true,legs:4},
 {shape:'rect',body:'steel',wood:true,legs:4},
 {shape:'rect',body:'steel',wood:true,brace:true,sideLogo:true,legs:4},
 {shape:'rect',body:'steel',stripe:'green',logo:true,legs:4},
 {shape:'oval',body:'steel',stripe:'green',logo:true,legs:4},
 {shape:'rect',body:'steel',front:'orange',rails:true,logo:true,legs:4},
 {shape:'rect',body:'steel',cab:'cream',logo:false,legs:4},
 {shape:'rect',body:'cream',rim:'green',logo:true,legs:4},
 {shape:'doubleRect',body:'steel',cab:'orange',legs:4,sideLogo:true},
 {shape:'rect',body:'cream',cab:'orange',tap:true,logo:true,legs:4},
 {shape:'doubleRound',body:'cream',centre:'orange',stripe:'orange',logo:true,legs:4},
 {shape:'rect',body:'steel',tank:true,tap:true,legs:4},
 {shape:'rect',body:'cream',hood:'green',cab:'cream',light:true,logo:true,legs:4},
 {shape:'doubleRect',body:'cream',rear:'orange',light:true,logo:true,legs:4},
 {shape:'rect',body:'cream',cab:'orangeTop',platform:true,logo:true,legs:4},
 {shape:'oval',body:'cream',hood:'greenCream',tap:true,twoTaps:true,light:true,logo:true,legs:4},
 {shape:'rect',body:'steel',cab:'greenBase',legs:4},
 {shape:'doubleRound',body:'cream',centre:'display',stripe:'orange',logo:true,legs:4},
 {shape:'doubleRect',body:'cream',rear:'orangeGreen',light:true,logo:true,legs:4}
];
const colors={steel,cream,green,orange};
function profilePoints(w,d,r,steps=9){r=Math.min(r,w/2-.001,d/2-.001);const pts=[];for(let i=0;i<4;i++){const a=i*Math.PI/2,cx=(i===0||i===3?1:-1)*(w/2-r),cz=(i<2?1:-1)*(d/2-r);for(let j=0;j<=steps;j++){const t=a+j*Math.PI/2/steps;pts.push([cx+r*Math.cos(t),cz+r*Math.sin(t)]);}}return pts;}
function shell(p,x,z,w,d,r,base,yTop,outer,trim,stripe){const h=yTop-base,layers=[
 [w*.78,d*.75,r*.76,base,outer],[w*.93,d*.92,r*.92,base+.075,outer],
 [w,d,r,base+h*.39,outer],[w,d,r,base+h*.62,stripe||outer],
 [w,d,r,yTop-.048,outer],[w+.025,d+.025,r+.011,yTop-.014,trim],[w-.035,d-.035,Math.max(.035,r-.015),yTop+.006,trim],
 [w-.10,d-.10,Math.max(.025,r-.050),yTop-.025,steel],[w-.14,d-.14,Math.max(.02,r-.065),base+.075,steel],[w*.73,d*.70,Math.max(.02,r*.70),base+.045,steel]];
 for(let k=0;k<layers.length-1;k++){const a=layers[k],b=layers[k+1],A=profilePoints(...a.slice(0,3)),B=profilePoints(...b.slice(0,3)),positions=[],idx=[],N=A.length;for(let i=0;i<N;i++){positions.push(A[i][0],a[3],A[i][1],B[i][0],b[3],B[i][1]);const j=(i+1)%N;idx.push(2*i,2*j,2*i+1,2*j,2*j+1,2*i+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(p,geo,a[4],x,0,z);}
 const bottom=round(p,w*.73,.035,d*.70,steel,x,base+.04,z,.011);return {w:w-.13,d:d-.13,r:Math.max(.035,r-.06),x,z,bottom};
}
function liquid(content,b){const center=group(content,b.x,0,b.z);const pts=profilePoints(b.w,b.d,b.r),pos=[0,0,0],idx=[];for(const [x,z] of pts)pos.push(x,0,z);for(let i=0;i<pts.length;i++)idx.push(0,(i+1)%pts.length+1,i+1);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(center,geo,water,0,0,0);for(let i=0;i<4;i++){const r=.23+i*.067,pts=[];for(let j=0;j<=13;j++){const a=i*.89+j*Math.PI*1.35/13;pts.push([Math.cos(a)*b.w*r*.97,.006,Math.sin(a)*b.d*r*.92]);}line(center,pts,.0045,ripple,18);}}
function foot(p,x,z,base=0){round(p,.105,.23,.112,dark,x,base+.13,z,.018);round(p,.165,.04,.16,lip,x,base+.022,z,.009);ball(p,.019,lip,x,base+.17,z+.06,1,1,.6);}
function cabinet(p,x,z,c){const h=.74,wd=.29;round(p,wd,h,.51,cream,x,h/2+.065,z,.05);round(p,wd+.015,.055,.52,c==='greenBase'?green:dark,x,.075,z,.014);if(c==='orange'||c==='orangeTop'||c==='greenBase')round(p,wd+.025,.08,.53,orange,x,h+.065,z,.023);if(c==='orange')round(p,.055,h*.91,.49,orange,x+.15,h/2+.07,z,.016);if(c==='greenBase')round(p,wd+.02,.18,.52,green,x,.18,z,.02);for(let i=0;i<5;i++)round(p,.17,.012,.014,dark,x,.21+i*.047,z+.264,.004);if(c==='cream')logo(p,x,.59,z+.265,.18,.085);else{const face=display(p,x,.61,z+.248);face.scale.setScalar(.52);}}
function faucet(p,x,z,y,stream){line(p,[[x,y,z-.13],[x,y+.07,z-.13],[x,y+.11,z-.04],[x,y+.095,z+.09],[x,y+.025,z+.14]],.034,steel,15);cyl(p,.045,.045,.035,lip,x,y+.015,z+.14);const flow=group(stream,x,y+.005,z+.14);const len=Math.max(.08,y-.46);const o=cyl(flow,.018,.024,len,water,0,-len/2,0);o.material=water;}
export function makeCityDrinker(parent,index){const i=Math.max(0,Math.min(19,Math.floor(index)||0)),c=drinkerCityConfigs[i],g=group(parent),w=1.38+Math.min(i,8)*.023,d=.67,base=c.platform?.18:.12,top=base+.34,content=group(g,0,base+.075,0);g.userData={asset:'drinker',action:'water',stage:i,cityStage:i,content,waterSurface:true,fillMin:base+.078,fillMax:top-.055,fillTarget:new T.Vector3(0,top-.055,.06),frontAxis:'z'};
 const outer=colors[c.body],rim=c.rim?colors[c.rim]:lip,stripe=c.stripe?colors[c.stripe]:null,isDouble=c.shape.startsWith('double'),roundBowls=c.shape==='round'||c.shape==='doubleRound',cabShift=c.cab?.23:0;
 if(c.platform){round(g,w+.12,.11,d+.20,cream,0,.055,0,.035);round(g,w+.14,.034,d+.22,orange,0,.065,0,.012);}
 if(c.shape==='round'){const b=shell(g,0,0,.82,.82,.41,base,top,outer,rim,stripe);liquid(content,b);for(let n=0;n<3;n++){const a=n*2*Math.PI/3;foot(g,Math.sin(a)*.36,Math.cos(a)*.36);}}
 else if(isDouble&&roundBowls){round(g,w+.04,.25,d+.07,cream,0,base+.08,0,.07);if(c.stripe)round(g,w+.05,.06,d+.085,colors[c.stripe],0,base+.012,0,.02);for(const x of [-w*.245,w*.245]){const b=shell(g,x,.015,w*.45,d*.88,Math.min(w*.225,d*.44),base+.135,top+.11,steel,lip,null);liquid(content,b);}g.userData.fillMin=base+.215;g.userData.fillMax=top+.052;content.position.y=g.userData.fillMax;g.userData.fillTarget.y=g.userData.fillMax;
 }else if(isDouble){round(g,w-.04,.25,d-.045,outer,-cabShift*.38,base+.08,0,.038);const width=(w-cabShift-.08)*.49;for(const x of [-width*.53-cabShift*.40,width*.53-cabShift*.40])liquid(content,shell(g,x,0,width,d,.14,base,top,outer,rim,null));const fascia=w-cabShift*.9;round(g,fascia-.04,.196,.075,outer,-cabShift*.36,base+.14,d*.455,.027);round(g,fascia-.04,.054,.084,steel,-cabShift*.36,top-.041,d*.458,.018);round(g,.075,.045,d-.045,lip,-cabShift*.4,top-.017,0,.013);}
 else{const ww=w-cabShift*.90,cx=-cabShift*.46,r=c.shape==='oval'?d*.47:.14;const b=shell(g,cx,0,ww,d,r,base,top,outer,rim,stripe);liquid(content,b);}
 if(c.shape!=='round'){for(const x of [-w*.42,w*.42])for(const z of [-d*.37,d*.37])foot(g,x,z,c.platform?.08:0);}
 if(c.wood){for(const z of [-d*.48,d*.48])for(let q=0;q<3;q++){round(g,w-.08,.085,.040,wood,0,base+.055+q*.087,z,.012);for(const x of [-w*.43,w*.43])ball(g,.012,lip,x,base+.055+q*.087,z+.027,1,1,.6);}for(const x of [-w*.48,w*.48]){round(g,.08,.35,d+.04,woodDark,x,base+.17,0,.018);if(c.brace){round(g,.045,.27,d-.12,cream,x+Math.sign(x)*.04,base+.15,0,.015);rod(g,[x*.88,.12,.27],[x*.45,.37,.31],wood,.04);}for(const z of [-d*.40,d*.40])round(g,.09,.38,.07,steel,x,base+.15,z,.018);}}
 if(c.stripe&&c.shape!=='round'&&c.shape!=='doubleRound')round(g,w-.20,.084,.013,colors[c.stripe],-cabShift*.46,base+.19,d*.505,.007);
 if(c.front)round(g,w-.12,.21,.045,colors[c.front],0,base+.13,d*.48+.02,.015);
 if(c.logo)logo(g,0,base+(isDouble&&roundBowls?.06:.14),d*.51+.018,.31,.15);
 if(c.sideLogo)logo(g,w*.50+.014,base+.16,0,.23,.11,Math.PI/2);
 if(c.rails)for(const x of [-w*.45,w*.45])line(g,[[x,base+.08,d*.35],[x,top+.07,d*.35],[x,top+.14,d*.23],[x,top+.14,-d*.24],[x,top+.08,-d*.4],[x,base+.08,-d*.4]],.026,steel,20);
 if(c.cab)cabinet(g,w*.41,-.035,c.cab);
 if(c.centre){round(g,.29,.45,.29,cream,0,.65,-.08,.04);round(g,.30,.055,.30,c.centre==='orange'?orange:cream,0,.902,-.08,.019);if(c.centre==='display'){round(g,.20,.10,.018,dark,0,.76,.072,.013);for(let q=0;q<3;q++)ball(g,.017,lit,(q-1)*.059,.76,.087);}else round(g,.16,.03,.015,lit,0,.73,.072,.005);}
 if(c.tank){round(g,.58,.96,.20,green,w*.28,.58,-.38,.05);const x=w*.27;cyl(g,.22,.22,.53,cream,x,.79,-.26);cyl(g,.225,.225,.073,lip,x,1.094,-.26);logo(g,x,.89,-.035,.25,.12);round(g,.038,.23,.022,lit,x+.13,.73,-.032,.009);}
 if(c.hood){const hood=arch(g,0,-.17,w+.035,1.05,.32,.11,c.hood==='greenCream'?cream:green);if(c.hood==='greenCream')round(g,w-.06,.06,.34,green,0,1.02,-.17,.025);else round(g,w-.13,.12,.34,green,0,.97,-.17,.025);for(const x of [-w*.44,w*.44])rod(g,[x,top-.03,-.20],[x,.90,-.20],steel,.038);}
 if(c.rear){round(g,w-.05,.24,.17,orange,0,.66,-d*.40,.048);round(g,.50,.30,.20,cream,0,.78,-d*.42,.044);logo(g,0,.78,-d*.42+.106,.34,.16);for(const x of [-w*.48,w*.48]){round(g,.08,.42,d+.04,c.rear==='orangeGreen'?green:orange,x,base+.20,0,.035);if(c.rear==='orangeGreen')round(g,.10,.41,.095,orange,x,base+.20,d*.49,.027);}}
 if(c.light){const yy=c.hood?.91:.68;for(const x of [-w*.26,w*.26])round(g,w*.28,.042,.024,light,x,yy,c.hood?.025:-d*.30,.009);}
 const stream=group(g);stream.visible=false;g.userData.stream=stream;if(c.tap){const x=c.tank?w*.27:c.twoTaps?-.30:w*.30,y=c.tank?.80:.78;faucet(g,x,-.13,y,stream);if(c.twoTaps)faucet(g,.30,-.13,y,stream);g.userData.integrated=true;g.userData.outlet=new T.Vector3(x,y-.01,.01);}else if(c.cab||c.centre||c.hood||c.rear){g.userData.integrated=true;g.userData.outlet=new T.Vector3(c.cab?w*.25:0,.65,.02);}
 content.position.y=g.userData.fillMax;g.userData.fill=1;return g;
}
