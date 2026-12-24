import * as T from './vendor/three/three.module.min.mjs';
import {detailPalette} from './material-detail.mjs?v=2418';
import {prepareEquipmentPaint,equipmentPaint as B,equipmentGroup as group,equipmentMesh as mesh,equipmentBox as box,equipmentBall as ball,equipmentCylinder as cyl,equipmentLine as line,equipmentRod as rod,equipmentRound as round,equipmentLogo as logo,equipmentDisplay as display,equipmentArch as arch} from './milker-city.mjs?v=2418';
// Exterior appearance of each approved, illustrative milk-storage object.
// The curves and fixtures are visual only; no operating instruction or
// technical claim is implied by the game's fictional cooling bonuses.
const m=(color,roughness=.68,metalness=0,emit=0)=>new T.MeshStandardMaterial({color,roughness,metalness,...(emit?{emissive:color,emissiveIntensity:emit}:{})});
const P={...B,steel:m(0xbcb7a9,.33,.68),steelLight:m(0xdcd6c8,.35,.60),edge:m(0x9d9586,.38,.64),dark:m(0x777368,.47,.47),green:m(0x6a8845,.61),orange:m(0xd98631,.59),wood:m(0xc49256,.88),woodDark:m(0xaa7840,.86),deck:m(0x9ca67b,.8)};
export const storageCityNames=['Молочный бидон','Два молочных бидона','Бидоны и блок хранения','Горизонтальный накопитель','Фирменный охладитель','Двухлюковый танк','Танк с техническим шкафом','Вертикальный охладитель','Охладитель с площадкой','Два танка ТИАН','Вертикальный танк с контроллером','Двойной накопитель','Танк с навесом и площадкой','Двойной оранжевый накопитель','Крытая система хранения','Два накопителя с контроллером','Изолированный белый танк','Горизонтальный комплекс ТИАН','Танк с высокой площадкой','Головной комплекс хранения'];
export const storageCityConfigs=[
 {kind:'cans',count:1,pallet:'wood'},
 {kind:'cans',count:2,pallet:'wood'},
 {kind:'cans',count:3,pallet:'metal',control:'small'},
 {kind:'horizontal',band:'green',control:'box'},
 {kind:'horizontal',band:'green',control:'screen',logo:true,topPipe:true},
 {kind:'horizontal',band:'green',control:'screen',doubleLid:true,topPipe:true},
 {kind:'horizontal',band:'green',control:'box',doubleLid:true,longPipe:true},
 {kind:'vertical',band:'green',control:'screen',pipe:true},
 {kind:'vertical',band:'orange',control:'screen',pipe:true,platform:true},
 {kind:'twinUnequal',band:'green',control:'screen',pipe:true,logo:true},
 {kind:'vertical',band:'green',control:'tall',pipe:true},
 {kind:'twinEqual',band:'green',control:'double',pipe:true},
 {kind:'vertical',band:'green',control:'screen',pipe:true,platform:true,canopy:true},
 {kind:'twinUnequal',band:'orange',control:'box',pipe:true},
 {kind:'covered',band:'green',control:'tall',pipe:true,logo:true},
 {kind:'twinUnequal',band:'orange',control:'front',pipe:true},
 {kind:'insulated',band:'green',control:'integrated',pipe:true},
 {kind:'horizontal',band:'green',control:'wide',logo:true,doubleLid:true,longPipe:true},
 {kind:'vertical',band:'green',control:'tall',pipe:true,platform:true,indicator:true},
 {kind:'twinUnequal',band:'green',control:'lowWide',pipe:true,logo:true,final:true}
];
const latheCache=new Map();
function turned(p,pts,mat,x,y,z,scale=1){const key=JSON.stringify(pts);if(!latheCache.has(key))latheCache.set(key,new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),40));return mesh(p,latheCache.get(key),mat,x,y,z,scale,scale,scale);}
function ringY(p,x,y,z,r,thick,mat=P.edge){const q=mesh(p,new T.TorusGeometry(r,thick,9,38),mat,x,y,z);q.rotation.x=Math.PI/2;return q;}
function hatch(p,x,y,z,r){cyl(p,r,r,.055,P.edge,x,y,z);cyl(p,r*.91,r*.91,.070,P.steelLight,x,y+.057,z);ringY(p,x,y+.10,z,r*.89,.014,P.edge);round(p,r*.7,.041,r*.20,P.steel,x,y+.12,z,.013);for(const q of [-1,1]){round(p,.04,.10,.043,P.edge,x+q*r*.73,y+.033,z+r*.56,.009);round(p,.04,.04,.075,P.steelLight,x+q*r*.73,y+.103,z+r*.55,.008);}}
function milkCan(p,x,z,s=1){const g=group(p,x,0,z);g.scale.setScalar(s);const prof=[[0,.10],[.26,.10],[.30,.14],[.315,.17],[.315,.89],[.30,.95],[.22,1.075],[.21,1.13],[.21,1.21],[.0,1.21]];turned(g,prof,P.steel,0,0,0);hatch(g,0,1.19,0,.235);ringY(g,0,.155,0,.31,.015);for(const q of [-1,1]){line(g,[[q*.26,1.03,0],[q*.35,1.03,0],[q*.37,.91,0],[q*.31,.81,0]],.034,P.edge,14);round(g,.055,.20,.045,P.steelLight,q*.215,1.13,.14,.012);}return g;}
function pallet(p,w,d,kind){const metal=kind==='metal',mat=metal?P.steel:P.wood;for(let i=0;i<6;i++)round(p,w/6-.017,.09,d,mat,-w/2+(i+.5)*w/6,.155,0,.012);for(const q of [-1,1])for(const x of [-w*.40,0,w*.40])round(p,.17,.13,.20,metal?P.green:P.woodDark,x,.065,q*d*.35,.012);if(metal){for(let i=0;i<12;i++)box(p,w-.10,.021,.022,P.dark,0,.21,-d/2+.05+i*(d-.10)/11);}}
function platform(p,w,d,y=.1,raised=false){round(p,w,.13,d,P.floor,0,y,0,.035);if(raised){for(const q of [-1,1])for(const s of [-1,1])round(p,.12,.33,.12,P.steel2,q*(w/2-.17),.20,s*(d/2-.17),.015);round(p,w,.09,d,P.steel,0,.39,0,.018);round(p,w-.14,.027,d-.10,P.deck,0,.451,0,.008);}}
function cabinet(p,x,z,type,indicator=false,accent='green'){const g=group(p,x,0,z);const stats={small:[.45,.82,.39],box:[.58,1.0,.48],screen:[.50,1.01,.50],tall:[.63,1.62,.63],double:[.94,.97,.55],front:[.48,.65,.47],wide:[1.70,.82,.48],lowWide:[1.96,.58,.59]},[w,h,d]=stats[type]||stats.screen;const accentMat=accent==='orange'?P.orange:P.green;round(g,w+.035,.10,d+.035,accentMat,0,.19,0,.026);round(g,w,h,d,P.cream,0,.24+h/2,0,.075);
 if(['screen','front','tall','wide','lowWide'].includes(type)){const sx=type==='wide'||type==='lowWide'?-w*.31:0;display(g,sx,.24+h-.25,d/2+.049,0,type==='front'?-.20:0);}
 if(type==='double'||type==='wide'||type==='lowWide'){box(g,.020,h*.77,.022,P.edge,0,.28+h*.43,d/2+.017);for(const q of [-1,1])round(g,.032,.16,.03,P.edge,q*.08,.32+h*.40,d/2+.042,.011);}
 for(let i=0;i<5;i++){if(type==='wide'||type==='lowWide'){for(const q of [-1,1])box(g,w*.27,.018,.02,P.edge,q*w*.23,.31+i*.041,d/2+.021);}else box(g,w*.57,.021,.023,P.edge,0,.31+i*.05,d/2+.022);}
 if(indicator)round(g,.023,h*.55,.023,P.lime,w/2+.019,.24+h*.55,d/2+.023,.006);
 if(type==='lowWide'){for(const q of [-1,1])round(g,.28,h+.02,d+.02,P.orange,q*(w/2-.12),.24+h/2,0,.056);logo(g,.13,.24+h*.70,d/2+.045,.41,.19);}return g;}
function verticalTank(p,x,z,{height=1.92,r=.48,band='green',pipe=false,logoMark=false,base=.19}={}){
 const g=group(p,x,base,z);const a=height;const prof=[[0,.22],[r*.65,.22],[r*.91,.27],[r,.37],[r,a-.27],[r*.96,a-.17],[r*.80,a-.08],[r*.48,a-.045],[r*.39,a],[0,a]];
 turned(g,prof,P.steel,0,0,0);for(let i=0;i<3;i++){const t=2*Math.PI*i/3+.30,xx=Math.sin(t)*r*.77,zz=Math.cos(t)*r*.77;const leg=round(g,.09,.26,.09,P.edge,xx,.145,zz,.016);leg.rotation.z=-xx*.18;round(g,.14,.04,.13,P.steelLight,xx,.035,zz,.013);}
 ringY(g,0,.34,0,r*.98,.015);ringY(g,0,a-.26,0,r*.98,.014);
 const beltY=.22+(a-.22)*.47,c=P[band]||P.green;turned(g,[[r+.007,beltY-.10],[r+.008,beltY+.10]],c,0,0,0);
 hatch(g,0,a,0,r*.53);line(g,[[r*.49,a-.20,.06],[r*.92,a-.35,.06],[r*.92,.30,.06]],.022,P.edge,20);round(g,.075,.09,.055,P.steelLight,r*.89,a-.35,.067,.013);
 if(pipe)line(g,[[0,a+.15,0],[.13,a+.28,0],[r+.16,a+.28,0],[r+.21,a+.18,0],[r+.21,.32,0]],.046,P.edge,28);
 cyl(g,.055,.055,.14,P.edge,0,.43,r+.025).rotation.x=Math.PI/2;
 if(logoMark)logo(g,0,Math.min(a-.30,beltY+.35),r+.018,r*1.22,r*.57);
 return g;
}
function horizontalTank(p,{x=-.23,z=-.14,r=.56,length=1.75,band='green',doubleLid=false,topPipe=false,longPipe=false,logoMark=false}={}){
 const g=group(p,x,0,z),center=r+.43,ext=length/2;
 const prof=[[0,-ext-.11],[r*.36,-ext-.095],[r*.75,-ext-.06],[r*.94,-ext+.01],[r,-ext+.10],[r,ext-.10],[r*.94,ext-.01],[r*.75,ext+.06],[r*.36,ext+.095],[0,ext+.11]];
 const tank=turned(g,prof,P.steel,0,center,0);tank.rotation.z=-Math.PI/2;
 for(const q of [-1,1]){const rr=mesh(g,new T.TorusGeometry(r*.982,.017,9,40),P.edge,q*(ext-.065),center,0);rr.rotation.y=Math.PI/2;for(const z0 of [-r*.69,r*.69]){const foot=round(g,.12,.36,.15,P.edge,q*(ext-.27),.31,z0,.016);foot.rotation.z=q*.10;round(g,.19,.04,.18,P.steelLight,q*(ext-.27),.16,z0,.011);}}
 // The real approved green accent is a broad horizontal stripe across the
 // visible side of the curved steel tank. A conforming cylinder patch retains
 // the genuine curved silhouette.
 for(const side of [-1,1]){const verts=[],idx=[],N=18;for(let i=0;i<=N;i++){const x=-ext+.10+(length-.20)*i/N;for(const theta of [-.40,-.18])verts.push(x,center+(r+.009)*Math.sin(theta),side*(r+.009)*Math.cos(theta));if(i<N){const n=i*2;idx.push(n,n+2,n+1,n+1,n+2,n+3);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();const mat=P[band].clone();mat.side=T.DoubleSide;mesh(g,geo,mat,0,0,0);}
 hatch(g,-ext*.48,center+r,0,r*.47);if(doubleLid)hatch(g,ext*.24,center+r,0,r*.34);
 if(topPipe||longPipe){const begin=longPipe?-ext*.34:ext*.06;line(g,[[begin,center+r+.13,0],[begin+.08,center+r+.23,0],[ext*.80,center+r+.23,0],[ext*.84,center+r+.10,0],[ext*.84,center+r,0]],.036,P.edge,24);}
 const drain=cyl(g,.058,.058,.14,P.edge,-ext-.13,center-r*.52,0);drain.rotation.z=Math.PI/2;
 if(logoMark)logo(g,0,center+r*.25,r+.021,length*.41,.24);
 return g;
}
function railsAndSteps(p,w,d){for(const q of [-1,1]){for(const z of [-d/2+.10,d/2-.12])rod(p,[q*(w/2-.12),.44,z],[q*(w/2-.12),.98,z],P.steel,.029);for(const hh of [.70,.98])rod(p,[q*(w/2-.12),hh,-d/2+.1],[q*(w/2-.12),hh,d/2-.12],P.steel,.027);}
 for(let i=0;i<3;i++)round(p,.65,.09,.20,P.deck,.0,.12+i*.135,d/2+.48-i*.18,.015);for(const q of [-1,1]){line(p,[[q*.36,.18,d/2+.55],[q*.36,.68,d/2+.55],[q*.36,1.00,d/2-.09]],.028,P.steel,16);}}
function enclosure(p,w,d,h){arch(p,0,d/2-.02,w+.12,h,.19,.13,P.orange);round(p,w,.24,d+.12,P.cream,0,h-.03,0,.075);for(const q of [-1,1])round(p,.12,h-.18,d,P.cream,q*w/2,h/2,0,.055);round(p,w*.70,.26,.145,P.cream,0,h-.055,d/2+.094,.04);logo(p,0,h-.055,d/2+.18,w*.53,.22);}
export function makeCityStorage(parent,index){prepareEquipmentPaint();detailPalette(P,{"steel":["steel","steelLight","edge"],"iron":["dark"],"timber":["wood","woodDark"],"painted":["green","orange"],"concrete":["deck"]});
 const stage=Math.max(0,Math.min(19,index|0)),c=storageCityConfigs[stage],g=group(parent),band=c.band||'green';g.userData={asset:'storage',action:'cooling',stage,cityStage:stage};
 if(c.kind==='cans'){const n=c.count,w=n===1?1.00:n===2?1.55:2.08,d=n===3?1.20:.95;pallet(g,w,d,c.pallet);const s=n===1?1.06:n===2?.90:.77;
  if(n<3)for(let i=0;i<n;i++){const o=milkCan(g,(i-(n-1)/2)*.69,0,s);o.position.y=.12;}
  else{for(const [x,z,v] of [[-.62,-.13,.87],[.0,-.22,.96],[-.18,.34,.63]]){const o=milkCan(g,x,z,v);o.position.y=.12;}cabinet(g,.69,.08,'small',false,'orange');}return g;}
 let pw=2.65,pd=1.72;if(c.platform){pw=2.38;pd=1.58;}if(c.kind==='covered'){pw=2.67;pd=1.59;}platform(g,pw,pd,.08,c.platform);
 if(c.kind==='horizontal'){horizontalTank(g,{x:-.23,z:c.control==='wide'?-.27:-.12,r:.56,length:1.75+Math.min(stage-3,3)*.06,band,doubleLid:c.doubleLid,topPipe:c.topPipe,longPipe:c.longPipe,logoMark:c.logo});if(c.control==='wide')cabinet(g,.35,.55,'wide',false,'green');else cabinet(g,.90,.48,c.control,false,stage===6?'orange':'green');}
 else if(c.kind==='vertical'){const x=-.37,r=c.platform?.51:.51,h=c.platform?1.91:stage>=10?1.98:1.83,base=c.platform?.45:.17;verticalTank(g,x,-.06,{height:h,r,band,pipe:c.pipe,base});let control=cabinet(g,.74,.36,c.control,c.indicator,c.indicator?'orange':'green');if(c.platform){control.position.y=.27;railsAndSteps(g,pw,pd);if(c.canopy){const a=round(g,.83,.14,.78,P.cream,.74,2.24,.34,.055);for(const q of [-1,1])rod(g,[.74+q*.34,.45,.04],[.74+q*.34,2.17,.04],P.green,.032);}}}
 else if(c.kind==='twinEqual'){for(const x of [-.61,.61])verticalTank(g,x,-.16,{height:1.72,r:.48,band,pipe:c.pipe,base:.16});cabinet(g,.0,.56,c.control,false,'green');}
 else if(c.kind==='twinUnequal'){const a=c.final?.59:.56,b=c.final?.49:.43;verticalTank(g,c.final?.58:-.56,-.11,{height:c.final?2.12:1.95,r:a,band,pipe:c.pipe,logoMark:c.logo,base:.16});verticalTank(g,c.final?-.64:.66,.02,{height:c.final?1.72:1.34,r:b,band,pipe:c.pipe,base:.16});cabinet(g,c.final?0:c.control==='box'?.96:.22,c.final?.62:.62,c.control, false,c.final?'orange':band);}
 else if(c.kind==='covered'){enclosure(g,2.43,1.43,2.15);for(const x of [-.67,.31])verticalTank(g,x,-.10,{height:1.55,r:.39,band,pipe:c.pipe,base:.16});cabinet(g,.98,.44,'tall',true,'green');}
 else if(c.kind==='insulated'){round(g,1.34,1.91,1.20,P.cream,-.47,1.15,-.15,.16);round(g,1.36,.18,1.22,P.green,-.47,1.83,-.15,.07);hatch(g,-.47,2.11,-.15,.30);display(g,-.47,1.31,.50);verticalTank(g,.70,.14,{height:1.28,r:.40,band,pipe:true,base:.16});line(g,[[-.47,2.24,-.15],[-.22,2.38,-.15],[.65,2.38,-.15],[.65,2.23,-.15],[.65,1.50,-.15]],.038,P.edge,20);}
 return g;
}
