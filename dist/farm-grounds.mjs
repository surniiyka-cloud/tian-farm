// Original, decorative farm composition. Layout follows the working farm rather
// than framing the same empty square in every city. No collision or economic
// state is changed: all paths and objects preserve the existing movement lanes.
import * as T from './vendor/three/three.module.min.mjs';
import {developmentPlan,developmentClearance,villageClearance,wildlifePaths} from './world-development.mjs?v=2414';
import {dryTreePosition} from './landscape-layout.mjs?v=245';
import {landscapingPlan} from './landscape-upgrades.mjs?v=2412';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function distTo(x,z,a,b,c,d){const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a-dx*t,z-b-dz*t);}
const inRect=(x,z,r,[a,b,w,h])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<h+r;
const random=(x,z,seed=0)=>{const n=Math.sin(x*12.9898+z*78.233+seed*3.71)*43758.5453;return n-Math.floor(n);};

export function groundsPlan(city,levels,b,development={},trees=[]){
 const grade=developmentPlan(levels,b).grade,wet=['volga','north'].includes(city.theme),visitorX=b.left-1.95;
 const left=levels.barn?-8.72:Math.max(-8.72,b.left-3.10);
 const right=levels.lab||grade>=2?10.63:Math.max(b.right+2.12,levels.cooler?6.2:5.8);
 const rear=levels.milker?-7.10:levels.barn||levels.lab||levels.cooler?-6.38:-.97;
 const front=b.front+.74;
 const center=(b.left+b.right)/2;
 const pads=[[center,(b.back+b.front)/2,b.width-.17,b.depth-.17,'pasture']];
 if(levels.barn)pads.push([-5.15,-3.35,5.88,4.52,'building']);
 if(levels.milker)pads.push([-.55,-5.35,3.8,2.88,'building']);
 if(levels.cooler)pads.push([3.85,-4.25,3.46,2.48,'service']);
 if(levels.lab)pads.push([8.45,-4.35,4.0,2.95,'service']);

 // A quiet pedestrian and service route from the foreground to the pen.
 // It follows the expanding paddock, so it never runs through the animals.
 const approach=[[visitorX,.9],[visitorX,b.front+.68],[visitorX,b.front+4.6],[visitorX-.38,b.front+6.35],[visitorX-.82,b.front+8.0]];
 const lanes=[{points:approach,width:1.04,type:'approach'}];
 // Connect the working aisle to the pen gate and actual doorways.
 const aisleStart=levels.barn?-5.15:visitorX,aisleEnd=levels.lab?8.45:levels.cooler?3.85:1.15;
 lanes.push({points:[[aisleStart,.35],[aisleEnd,.35]],width:1.28,type:'yard'});
 lanes.push({points:[[1.15,.35],[1.15,b.back+.05]],width:1.14,type:'yard'});
 lanes.push({points:[[visitorX,.9],[visitorX,.35],[aisleStart,.35]],width:1.08,type:'yard'});
 if(levels.barn)lanes.push({points:[[-5.15,-.95],[-5.15,.35]],width:1.04,type:'yard'});
 if(levels.milker)lanes.push({points:[[-.55,-3.75],[-.55,.35]],width:1.04,type:'yard'});
 if(levels.cooler)lanes.push({points:[[3.85,-2.75],[3.85,.35]],width:1.04,type:'yard'});
 if(levels.lab)lanes.push({points:[[8.45,-2.75],[8.45,.35]],width:1.06,type:'yard'});
 const dev=developmentPlan(levels,b),landscape=landscapingPlan(levels.territory||0,b,levels,development);
 const animalRoutes=wildlifePaths(city,b,trees,dryTreePosition);
 const animalClear=(x,z,r)=>animalRoutes.every(path=>path.slice(1).every(([a,b],i)=>distTo(x,z,...path[i],a,b)>r+.48));
 const reserves=[...pads.map(([x,z,w,d])=>[x,z,w*.5,d*.5]),
  [b.left-.63,b.back+1.78,.78,1.56], // paddock shelter
  [visitorX,b.front*.5+.45, .63,b.front*.5+.75], // reindeer and sled
  [b.right+.95,Math.max(6.2,b.back+b.depth*.43),.52,.85], // arriving specialist
  [b.left+.82,b.front+.62,.48,.42], // interactive order board
  [-6.8,5.55,1.0,1.10],[8.25,7.6,.72,.72] // holiday plaza
 ];
 if(levels.barn)reserves.push([-7.75,-1.05,1.0,1.85]); // existing crates, hay and tools
 const pathClear=(x,z,r)=>lanes.every(({points,width})=>points.slice(1).every(([c,d],i)=>distTo(x,z,...points[i],c,d)>width*.5+r+.04))&&
 landscape.paths.every(([a,b,c,d,w])=>distTo(x,z,a,b,c,d)>w*.5+r+.03)&&
 landscape.lights.every(([a,b])=>Math.hypot(x-a,z-b)>r+.35);
 const clear=(x,z,r=.15)=>dryTreePosition(city,x,z,r*2.7)&&villageClearance(city,x,z,r)&&
 developmentClearance(dev,x,z,r)&&animalClear(x,z,r)&&!reserves.some(q=>inRect(x,z,r,q))&&pathClear(x,z,r);
 // Low open-sided fence wings, with genuine access spaces in the perimeter.
 // Split a fence on a bridge/production lane or existing object reservation;
 // the individual panels never cross an entrance.
 const fences=[];
 const addFence=(a,b,c,d)=>{
  const length=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(length/1.26));
  for(let i=0;i<n;i++){
   const x=a+(c-a)*i/n,z=b+(d-b)*i/n,X=a+(c-a)*(i+1)/n,Z=b+(d-b)*(i+1)/n;
   if([0,.25,.5,.75,1].every(t=>clear(x+(X-x)*t,z+(Z-z)*t,.15)))fences.push([x,z,X,Z]);
  }
 };
 addFence(left,rear,right,rear);
 addFence(left,rear,left,front);
 addFence(right,rear,right,front);
 // Short frontage returns frame the entrance without closing the paved
 // walkway, approach lane, visitor road, or truck road.
 addFence(left,front,Math.min(left+1.02,visitorX-.95),front);
 addFence(right-.92,front,right,front);
 const shrubs=[],features=[];
 const used=[];
 function freeDecor(x,z,r){
  return clear(x,z,r)&&trees.every(([a,b,h])=>Math.hypot(x-a,z-b)>r+h*.31+.12)&&
   used.every(([a,b,q])=>Math.hypot(x-a,z-b)>r+q+.18)&&
   fences.every(([a,b,c,d])=>distTo(x,z,a,b,c,d)>r+.18);
 }
 function place(list,x,z,r,type,rot=0){if(!freeDecor(x,z,r))return;list.push({x,z,r,type,rot});used.push([x,z,r]);}
 // Background framing is a repeated hedge rhythm with natural breaks,
 // never a row of unrelated tall trees obstructing the foreground.
 for(let x=left+.68;x<=right-.5;x+=1.36)place(shrubs,x,rear+.54,.31+random(x,rear,city.index)*.09,'hedge');
 for(const [x,side] of [[left+.62,0],[right-.66,1]]){
  for(let z=rear+1.16;z<front-.42;z+=1.45){if((Math.floor(z*2)+side)%4===0)continue;place(shrubs,x,z,.30+random(x,z,city.index)*.12,'shrub',side*Math.PI);}
 }
 // Carefully composed garden corners: a bench with planters and a warm
 // lit post near an entrance, small service supplies by the active cooler.
 // Candidate lists let small early-game and large late-game maps share art.
 const candidates=[
  ...(levels.barn?[[-2.15,-.85,.43,'logStack'],[-6.50,.95,.43,'logStack'],[-8.10,3.55,.48,'logStack']]:[]),
  [b.right+1.44,b.front-1.22,.42,'planter'],[b.right+1.42,b.back+1.34,.42,'planter'],
  [right-1.0,rear+1.38,.47,'planter'],[left+.9,rear+1.36,.47,'planter'],
  [left+.60,front-.65,.48,'bench',Math.PI/2], [right-.72,front-1.0,.48,'bench',-Math.PI/2],
  [visitorX-1.38,b.front+.15,.29,'post'],[b.right+1.48,b.front+.12,.29,'post'],
  [b.right+1.38,b.back-.66,.40,'planter'],[left+.8,b.back+2.82,.38,'planter']
 ];
 for(const [x,z,r,type,rot=0] of candidates){if(features.length>=4+Math.min(3,grade))break;place(features,x,z,r,type,rot);}
 if(levels.cooler){for(const [x,z] of [[5.65,-4.10],[2.12,-4.3],[5.42,-3.0]])place(features,x,z,.38,'canRack');}
 if(grade>=2&&levels.lab){for(const [x,z] of [[10.0,-2.65],[6.58,-4.2]])place(features,x,z,.43,'planter');}
 // Accent beds just outside the long fence edges: clustered fir shrubs, a
 // few low stone groups, and snowbanks give the footprint a softer outline.
 for(let i=1;i<fences.length;i+=3){const [a,b,c,d]=fences[i],x=(a+c)*.5,z=(b+d)*.5;const side=Math.abs(c-a)>.3?[0,-1]:[x<0?-1:1,0];place(shrubs,x+side[0]*.63,z+side[1]*.63,.40,'shrub');}
 // Natural edging stones and snowdrifts help the compound read as a
 // place, rather than a texture pasted onto one flat quadrangle.
 for(let j=0;j<12;j++){const x=j%2?left+.36:right-.36,z=rear+.45+(front-rear-.9)*Math.floor(j/2)/6;place(shrubs,x,z,.22,'stone');}
 const gateZ=b.front+.18,entryPosts=[{x:visitorX-1.42,z:gateZ},{x:visitorX+1.77,z:gateZ}];
 const entry=entryPosts.every(({x,z})=>dryTreePosition(city,x,z,.63)&&villageClearance(city,x,z,.18)&&animalClear(x,z,.18)&&!reserves.some(q=>inRect(x,z,.11,q))&&landscape.paths.every(([a,b,c,d,w])=>distTo(x,z,a,b,c,d)>w*.5+.11))?entryPosts:[];
 return {grade,left,right,rear,front,pads,lanes,fences,shrubs,features,entry};
}
export function keepGroundsDecoration(plan,x,z,r){
 // Existing ordinary trees may remain near the yard, but not through
 // new rails or the permanent access path. Special event models stay put.
 if(!plan)return true;
 if(plan.entry.some(p=>Math.hypot(x-p.x,z-p.z)<r+.28))return false;
 return plan.fences.every(([a,b,c,d])=>distTo(x,z,a,b,c,d)>r+.18)&&plan.lanes.every(({points,width})=>points.slice(1).every(([a,b],i)=>distTo(x,z,...points[i],a,b)>width*.5+r+.05));
}

function roundedRect(w,d,r){
 const s=new T.Shape(),a=w*.5,b=d*.5;r=Math.min(r,a,b);
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);s.closePath();
 return new T.ShapeGeometry(s,4).rotateX(-Math.PI/2);
}
function ribbon(points,width){
 const v=[],idx=[];
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1;
  v.push(x-dz/n*width/2,0,z+dx/n*width/2,x+dz/n*width/2,0,z-dx/n*width/2);
  if(i<points.length-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// One material and indexed mesh per static layer instead of hundreds
// of extra objects/draw calls. The software renderer reads the same
// ordinary vertex-colour geometry. Every layer owns its geometry.
function batch(parent,shadow){
 const positions=[],normals=[],colors=[],indices=[],matrix=new T.Matrix4(),normal=new T.Matrix3(),a=new T.Vector3(),q=new T.Quaternion(),position=new T.Vector3(),scale=new T.Vector3(),euler=new T.Euler();
 function put(geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  const c=new T.Color(color);matrix.compose(position.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz)),scale.set(sx,sy,sz));normal.getNormalMatrix(matrix);
  const p=geo.attributes.position,n=geo.attributes.normal,offset=positions.length/3;
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray(positions,positions.length);if(n)a.fromBufferAttribute(n,i).applyNormalMatrix(normal);else a.set(0,1,0);a.toArray(normals,normals.length);colors.push(c.r,c.g,c.b);}
  if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(offset+geo.index.getX(i));else for(let i=0;i<p.count;i++)indices.push(offset+i);
 }
 function finish(){
  if(!indices.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.89}));mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);
 }
 return {put,finish};
}
export function makeFarmGrounds(parent,city,levels,bounds,winter,development={},trees=[]){
 const root=new T.Group();root.userData.asset='farm-grounds';parent.add(root);
 if(!levels.cow)return {root,plan:null};
 const plan=groundsPlan(city,levels,bounds,development,trees),p=plan.grade,modern=p>=4;
 const ground=batch(root,false),structure=batch(root,true),detail=batch(root,true);
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,10,7),cylinderGeo=new T.CylinderGeometry(1,1,1,10),stoneGeo=new T.DodecahedronGeometry(1,0);
 const box=(b,col,x,y,z,w,h,d,ry=0)=>b.put(boxGeo,col,x,y,z,w,h,d,0,ry,0);
 const ball=(b,col,x,y,z,w,h,d,ry=0)=>b.put(sphereGeo,col,x,y,z,w,h,d,0,ry,0);
 const flat=(col,x,z,w,d,r,y)=>{const g=roundedRect(w,d,r);ground.put(g,col,x,y,z);g.dispose();};
 const palette=winter?{pasture:[0x937e59,0xc0ac82,0xb6a37a],building:[0x907760,0xbba68f,0xa69174],service:[0x88938b,0xb1b5a0,0x9ca48b],path:[0xa4855d,0xc4a679],stone:[0x7d8f8e,0xe8f1f3]}:{pasture:[0x849e65,0xa7ba76,0x97ad63],building:[0xc7ba8a,0xe0caa4,0xcdbb97],service:[0xb1bca6,0xcbd1b8,0xb7c4a8],path:[0xbea680,0xd5bc91],stone:[0xb9a68c,0xd3c5a5]};
 // Continuous service courtyard joins the installed barn, equipment and lab.
 // It leaves the animal yard and the surrounding seasonal park distinct.
 const buildings=plan.pads.filter(q=>q[4]!=='pasture');
 if(buildings.length){const a=Math.min(...buildings.map(q=>q[0]-q[2]*.5))-.25,c=Math.max(...buildings.map(q=>q[0]+q[2]*.5))+.25,d=Math.min(...buildings.map(q=>q[1]-q[3]*.5))-.22,z1=.93;
  flat(winter?0x9f9077:0xb8a781,(a+c)/2,(d+z1)/2,c-a,z1-d,.78,-.006);flat(winter?0xb7a58b:0xc9b58e,(a+c)/2,(d+z1)/2,c-a-.23,z1-d-.22,.68,-.003);}
 // Warm, rounded site pads and a readable pasture. Existing upgrade
 // paving is higher than these natural worn-in base surfaces.
 for(const [x,z,w,d,type] of plan.pads){const c=palette[type];flat(c[0],x,z,w+.14,d+.14,.45,.001);flat(c[1],x,z,w-.10,d-.10,.43,.003);flat(c[2],x,z,w-.35,d-.35,.40,.005);
  if(type==='pasture')for(let i=0;i<15;i++){const rx=.12+random(i,z,4)*.26,rz=.11+random(i,z,7)*.23,xx=x+(random(i,z,2)-.5)*(w-.8),zz=z+(random(i,x,8)-.5)*(d-.8);ball(ground,winter?0xe5e4d7:0x9db276,xx,.007,zz,rx,.007,rz);}
 }
 for(const [i,lane] of plan.lanes.entries()){
  // Long continuous shapes, not a row of floating stepping disks.
  // Distinct tiny heights keep joined paved sections free of z-fighting.
  for(const [k,col] of palette.path.entries()){const g=ribbon(lane.points,lane.width+(k?0:.20));ground.put(g,col,0,.009+k*.005+i*.00017,0);g.dispose();}
 }
 const cedar=modern?0x485e4d:p>=2?0x5d422c:0x593e28,rail=modern?0xbab9a0:p>=2?0x8e5e37:0x946139,cap=modern?0x7f806b:0x4c3322;
 const posts=new Map();
 for(const [x,z,X,Z] of plan.fences){
  const d=Math.hypot(X-x,Z-z),angle=Math.atan2(X-x,Z-z),mx=(x+X)/2,mz=(z+Z)/2;
  for(const [a,b] of [[x,z],[X,Z]])posts.set(a.toFixed(3)+','+b.toFixed(3),[a,b]);
  for(const y of [.26,.63]){box(structure,rail,mx,y,mz,.14,.19,d,angle);if(winter)box(structure,0xe6edf0,mx,y+.105,mz,.155,.035,d-.025,angle);}
  if(modern){box(structure,0x929585,mx,.074,mz,.23,.14,d,angle);}
 }
 for(const [x,z] of posts.values()){
  box(structure,p>=2?0x8a8882:0x90765b,x,.080,z,.31,.16,.31);
  box(structure,cedar,x,.46,z,.23,.81,.23);
  box(structure,cap,x,.90,z,.30,.10,.30);
  if(winter)box(structure,0xf2f6f7,x,.972,z,.31,.052,.31);
 }
 // A broad farm entry has substantial freestanding posts; the crossing
 // remains open for visitors and the milk trucks. An orange wayfinding sign
 // is mounted on the left pillar and does not cross the path.
 for(const [i,{x,z}] of plan.entry.entries()){
  box(structure,0x807467,x,.10,z,.42,.20,.42);
  box(structure,cedar,x,.69,z,.29,1.22,.29);
  box(structure,rail,x,1.33,z,.39,.11,.39);
  if(winter)box(structure,0xf2f6f7,x,1.415,z,.40,.06,.40);
  box(structure,i===0?0xd4642e:0x6a8a62,x,1.03,z+.17,.40,.27,.055);
 }
 for(const {x,z,r,type,rot} of plan.shrubs){
  if(type==='stone'){
   detail.put(stoneGeo,palette.stone[0],x,r*.46,z,r,r*.49,r*.82,0,random(x,z)*3,0);
   if(winter)ball(detail,palette.stone[1],x,r*.67,z,r*.80,r*.24,r*.68);
   continue;
  }
  flat(winter?0xd4e1df:0x879a68,x,z,r*2.8,r*2.1,r*.7,.018);
  const shades=[0x2d553f,0x456b4b,0x5f805a];
  for(let i=0;i<3;i++){const dx=(i-1)*r*.60,dz=Math.sin(i*2.3+z)*r*.21,h=r*(.72+random(x,z,i)*.26);
   const cx=x+Math.cos(rot)*dx-Math.sin(rot)*dz,cz=z+Math.sin(rot)*dx+Math.cos(rot)*dz;
   ball(detail,shades[i],cx,h*.67,cz,r*.77,h,r*.73,.3*i);
   if(winter)ball(detail,0xeef4f4,cx,h*1.29,cz,r*.66,h*.32,r*.62,.3*i);
  }
  if(!winter&&type==='shrub')for(let i=0;i<3;i++)ball(detail,p>=3?0xe9974a:0xe9ca83,x+(i-1)*r*.48,r*.85,z+r*.57,.045,.045,.045);
 }
 const accent=0xc96d40,wood=0xb2875a,leg=0x5c5145;
 for(const {x,z,r,type,rot} of plan.features){
  const at=(lx,lz)=>[x+lx*Math.cos(rot)+lz*Math.sin(rot),z-lx*Math.sin(rot)+lz*Math.cos(rot)];
  const part=(col,lx,y,lz,w,h,d)=>{const [a,b]=at(lx,lz);box(detail,col,a,y,b,w,h,d,rot);};
  if(type==='bench'){
   flat(winter?0xd8d9cf:0xbba98e,x,z,.94,.76,.14,.026);
   for(const a of [-.29,.29]){part(leg,a,.18,0,.08,.36,.25);part(leg,a,.46,-.11,.07,.45,.06);}
   for(const z1 of [-.08,.04,.16])part(wood,0,.38,z1,.78,.07,.095);
   for(const y of [.51,.63])part(wood,0,y,-.15,.78,.09,.07);
   if(winter)part(0xf0f6f6,0,.431,.04,.71,.030,.24);
  }else if(type==='planter'){
   const col=modern?0xd0c8b7:wood;
   flat(winter?0xd8e3e1:0x9cad80,x,z,.95,.81,.19,.021);
   part(col,0,.18,0,.65,.34,.48);part(leg,0,.355,0,.52,.025,.365);
   for(const a of [-.29,.29])part(cap,a,.18,0,.08,.35,.51);
   for(const a of [-.18,.08,.24]){const [xx,zz]=at(a,0);ball(detail,0x5e825f,xx,.45,zz,.18,.26,.17);
    if(winter)ball(detail,0xf1f6f5,xx,.65,zz,.15,.095,.15);else ball(detail,accent,xx,.64,zz,.07,.08,.07);}
  }else if(type==='logStack'){
   part(0x765034,0,.055,0,.84,.11,.64);
   for(let layer=0;layer<3;layer++)for(let j=0;j<3-layer;j++){
    const [xx,zz]=at((j-(2-layer)*.5)*.24,0),y=.18+layer*.20;
    detail.put(cylinderGeo,0x765038,xx,y,zz,.125,.64,.125,Math.PI/2,0,-rot);
    const [ax,az]=at((j-(2-layer)*.5)*.24,.325);
    detail.put(cylinderGeo,0xc6a06b,ax,y,az,.103,.015,.103,Math.PI/2,0,-rot);
   }if(winter)part(0xe9eff0,0,.65,0,.44,.066,.60);
  }else if(type==='canRack'){
   part(wood,0,.075,0,.64,.15,.62);
   for(const t of [-1,1]){const [xx,zz]=at(t*.18,0);detail.put(cylinderGeo,0xb0c3bc,xx,.35,zz,.13,.49,.13);detail.put(cylinderGeo,0xd4dfdc,xx,.606,zz,.091,.065,.091);box(detail,0x687d76,xx,.655,zz,.145,.04,.045);}
  }else if(type==='post'){
   // Bollard with an integrated warm glass crown. Unlike a full lamp
   // post this remains low and never blocks the camera or pedestrian route.
   part(0x887f73,0,.07,0,.29,.14,.29);part(leg,0,.31,0,.13,.49,.13);
   part(0xffcc80,0,.61,0,.19,.15,.19);part(cap,0,.712,0,.23,.055,.23);
  }
 }
 for(const b of [ground,structure,detail])b.finish();
 for(const g of [boxGeo,sphereGeo,cylinderGeo,stoneGeo])g.dispose();
 return {root,plan};
}
