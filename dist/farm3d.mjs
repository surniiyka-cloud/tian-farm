import {createBoardPickupView} from './board-pickup-scene.mjs?v=2501';
import {makeMilkTruck,rollMilkTruck} from './milk-truck.mjs?v=2419';
import {dispatchVisualPose,clientArrivalRoute,clientDepartureRoute,routeLength,routePose,roadSurfaceY,trafficClearance} from './traffic-layout.mjs?v=2501';
import {activeDispatch} from './dispatch-game.mjs?v=2500';
import {herdProfile} from './herd-profiles.mjs?v=2418';
import {villageClearance,developmentPlan,developmentClearance,wildlifePaths} from './world-development.mjs?v=2501';
import {makeVillage,makeDevelopment,makeWildlife,disposeDecor} from './world-decor.mjs?v=2501';
import {makeFarmGrounds,keepGroundsDecoration} from './farm-grounds.mjs?v=2501';
import {makeComplex} from './production-complex.mjs?v=2500';
import {processingStage} from './processing-market.mjs?v=2500';
import {investmentPlan} from './upgrade-investments.mjs?v=2421';
import {createCanvasResizer,createRenderBudget} from './display-quality.mjs?v=241';
import {landscapingView,landscapingPlan} from './landscape-upgrades.mjs?v=2421';
import {makeClientCar,rollClientCar} from './client-car.mjs?v=241';
import {contractOrder} from './special-orders.mjs?v=2500';
import {tutorialAllowsTab} from './tutorial-core.mjs?v=2500';
import {expertVisit} from './expert.mjs?v=2500';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {makeFestivalSleigh,animateFestivalSleigh} from './festival-model.mjs?v=241';
import {festivalOrder} from './special-orders.mjs?v=2500';
import {riverProfile,riverVertices,themeForCity,dryTreePosition,outerForest,perimeterForest} from './landscape-layout.mjs?v=2501';
import {penBounds,cowSpawnPoints,cityIndex,visualStage,cowAppearance,barnAppearance,workerRoute,equipmentStage,objectStage,farmPlan,penAppearance,staffAppearance,careAppearance,milkerFacing,milkerPoint,milkerWorkPoints} from './farm-rules.mjs?v=2421';
import {calfFootprint,calfOverlap,insidePen,chooseStep,chooseLedStep,findPenRoute,spawnPoints,canOccupy} from './farm-collision.mjs?v=241';
import {makeTrough,makeStorage,makeMilker,makeLaboratory,makeFence,makePenGate,setPenGate,decorateTerritory,decal,setTroughFill,makePenShelter,makeCareModule} from './farm-assets.mjs?v=2501';
import {makeCityInterior} from './inside-city.mjs?v=241';
import {makeCityBarn} from './barn-city.mjs?v=2418';
import {gatePositions,milkChoreography} from './milk-choreography.mjs?v=241';
import {staffMembers} from './staff-city.mjs?v=241';
import {makeCalf,animateCalf,makeWorker,animateWorker,walkWorker} from './farm-models.mjs?v=2500';
import {ensurePlay,crops} from './farm-play.mjs?v=2421';
import * as T from './vendor/three/three.module.min.mjs';
import {SoftwareRenderer} from './software3d.mjs?v=2500';
import {passportStage} from './passports.mjs?v=241';
import {activeCity} from './network.mjs?v=2500';
import {seasonalTheme,cameraLayout,fitFarmCamera,defaultFarmZoom,clampFarmView} from './seasons.mjs?v=2500';
import {saleQuote} from './economy.mjs?v=2500';
import {needsManualCheck} from './production.mjs?v=2500';
import {ensureProduction,storedMilk,canMilk} from './production.mjs?v=2500';
const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp;
const lerp=T.MathUtils.lerp;
const seeded=(seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;})(631);
const matt=(color,roughness=.83,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const paint={green:matt(0x779c50),wood:matt(0xaa7441),darkWood:matt(0x754a2d),trim:matt(0xe4cfa8),roof:matt(0xb95126),orange:matt(0xe85222),white:matt(0xf1eddd),steel:matt(0xa6c0bd,.33,.62),black:matt(0x313431),glass:matt(0x8dbdbb,.31,.15),gold:matt(0xdbaf59),water:matt(0x6bbbc7,.22,.04),darkGreen:matt(0x506f39),solar:matt(0x344c6d,.32,.38)};
function mesh(geo,mat,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d,Math.min(7,Math.max(1,Math.ceil(w/.6))),Math.min(7,Math.max(1,Math.ceil(h/.6))),Math.min(7,Math.max(1,Math.ceil(d/.6)))),m,p,x,y,z);
const cyl=(p,r1,r2,h,m,x=0,y=0,z=0,n=16)=>mesh(new T.CylinderGeometry(r1,r2,h,n),m,p,x,y,z);
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const a=mesh(new T.SphereGeometry(r,12,8),m,p,x,y,z);a.scale.set(sx,sy,sz);return a;};
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function textPlane(parent,text,width,height,x,y,z,color='#fff',bg='#e85222'){
 const c=document.createElement('canvas');c.width=512;c.height=192;const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,192);a.fillStyle=color;a.textAlign='center';a.textBaseline='middle';a.font='bold 76px Arial';a.fillText(text,256,98);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m=mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}),parent,x,y,z);m.castShadow=false;return m;
}
function grassTexture(winter=false){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=winter?'#f0f5f4':'#91a963';ctx.fillRect(0,0,256,256);
 for(let i=0;i<13000;i++){const x=seeded()*256,y=seeded()*256,v=seeded();ctx.fillStyle=winter?(v>.5?'rgba(144,177,188,.1)':'rgba(255,255,255,.25)'):(v>.5?'rgba(75,109,48,.09)':'rgba(224,234,157,.11)');ctx.fillRect(x,y,1+seeded()*4,1+seeded()*2);}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(32,32);t.colorSpace=T.SRGBColorSpace;return t;
}
function roof(parent,w,d,base,rise,material,stage){
 const angle=Math.atan2(rise,w/2),length=Math.hypot(w/2,rise)+.24;
 for(const side of [-1,1]){
  const panel=box(parent,length,.13,d+.35,material,side*w/4,base+rise/2,0);panel.rotation.z=-side*angle;panel.userData.roofPanel=side;
  const count=stage===0?12:9;
  for(let i=0;i<count;i++){const z=-d/2+i*d/(count-1);const seam=box(parent,length,.035,.045,stage===0?paint.trim:paint.darkWood,side*w/4,base+rise/2+.1,z);seam.rotation.z=-side*angle;seam.userData.roofSeam=side;}
 }
 box(parent,.14,.12,d+.42,paint.trim,0,base+rise+.09,0);
}
function wallTriangle(p,w,base,rise,z,material){const s=new T.Shape();s.moveTo(-w/2,base);s.lineTo(w/2,base);s.lineTo(0,base+rise);s.closePath();const m=mesh(new T.ShapeGeometry(s),material,p,0,0,z);m.material.side=T.DoubleSide;return m;}
function beam(p,a,b,material,width=.12){const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);const m=box(p,width,dir.length(),width,material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m;}
export function barn(parent,stage){const root=group(parent,farmPlan.barn.x,0,farmPlan.barn.z);const model=makeCityBarn(root,stage);root.userData={...model.userData};return root;}
function facility(parent,x,z,make,level,city){const g=group(parent,x,0,z),obj=make(g,make===makeStorage?objectStage('cooler',level,city):make===makeMilker?objectStage('milker',level,city):make===makeLaboratory?objectStage('lab',level,city):equipmentStage(level,city));g.userData.action=obj.userData.action;g.userData.asset=obj.userData.asset;if(make===makeMilker){g.rotation.y=milkerFacing(level,city);g.userData.gate=obj.userData.gate;}return g}
function fence(p,x1,z1,x2,z2){
 const n=Math.max(2,Math.round(Math.hypot(x2-x1,z2-z1)/1.08));
 for(let i=0;i<=n;i++){const t=i/n;box(p,.14,.83,.14,paint.darkWood,lerp(x1,x2,t),.415,lerp(z1,z2,t));}
 for(const h of [.30,.61])beam(p,[x1,h,z1],[x2,h,z2],paint.wood,.095);
}
function tree(p,x,z,scale=1){
 const g=group(p,x,0,z);g.userData.roadDecorRadius=.85*scale;g.scale.setScalar(scale);cyl(g,.10,.18,1.47,paint.darkWood,0,.74,0,8);
 for(const [a,b,c,r] of [[0,1.8,0,.73],[-.4,1.54,.02,.52],[.38,1.58,-.06,.59],[0,2.21,-.12,.51]])ball(g,r,matt(a<0?0x9eb96d:0x72974e),a,b,c,1,1.1,1);
 return g;
}
export async function makeFarm3D({getState,getSky,onAction,onSound,onReady,onError}){
 const host=$('farm3d-host');if(!host)throw Error('Farm scene unavailable');let firstFrame=false,renderFailed=false,pendingPhoto=null;function renderFrame(scene,camera){try{renderer.render(scene,camera);if(pendingPhoto){const cb=pendingPhoto;pendingPhoto=null;try{const c=document.createElement('canvas'),source=renderer.domElement;c.width=Math.min(480,source.width);c.height=Math.round(source.height*c.width/source.width);c.getContext('2d').drawImage(source,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.68));}catch{cb(null);}}if(!firstFrame){firstFrame=true;onReady?.();}return true;}catch(err){renderFailed=true;onError?.(err);return false;}}
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch{renderer=new SoftwareRenderer();}
 host.dataset.renderer=renderer.software?'software-3d':'webgl';const resizeCanvas=createCanvasResizer(renderer,host),budget=createRenderBudget();renderer.shadowMap.enabled=!renderer.software;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.outputColorSpace=T.SRGBColorSpace;host.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','Интерактивная 3D-ферма');
 const scene=new T.Scene();scene.background=new T.Color(0xc5d5a5);
 const interiorScene=new T.Scene();interiorScene.background=new T.Color(0xf6e6ce);interiorScene.userData.groundPalette=['#f8ead7','#e8d1ad'];
 const interiorLight=new T.HemisphereLight(0xfff2d5,0xa19a85,2.25);interiorScene.add(interiorLight);const interiorSun=new T.DirectionalLight(0xffe6bd,2.3);interiorSun.position.set(6,9,7);interiorScene.add(interiorSun);
 const interiorCamera=new T.OrthographicCamera(-3,3,3,-3,.1,80);let insideModel=null,insideIndex=-1,insideSize='',insideDraw=0;
 function drawInterior(s,w,h,now){const index=barnAppearance(s.levels.barn,cityIndex(s));if(index!==insideIndex||!insideModel){insideIndex=index;if(insideModel)interiorScene.remove(insideModel);insideModel=makeCityInterior(interiorScene,index);insideSize='';}
  const key=w+':'+h+':'+index;if(key!==insideSize){insideSize=key;const b=new T.Box3().setFromObject(insideModel),center=b.getCenter(new T.Vector3());interiorCamera.position.copy(center.clone().add(new T.Vector3(7.5,6.6,10.5)));interiorCamera.lookAt(center);interiorCamera.updateMatrixWorld(true);const corners=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])corners.push(new T.Vector3(x,y,z).applyMatrix4(interiorCamera.matrixWorldInverse));const maxX=Math.max(...corners.map(p=>Math.abs(p.x))),maxY=Math.max(...corners.map(p=>Math.abs(p.y))),aspect=w/h,halfY=Math.max(maxY/.62,maxX/(aspect*.85));interiorCamera.left=-halfY*aspect;interiorCamera.right=halfY*aspect;interiorCamera.top=halfY;interiorCamera.bottom=-halfY;interiorCamera.updateProjectionMatrix();insideDraw=0;}
  if(!renderer.software||now-insideDraw>=180){renderFrame(interiorScene,interiorCamera);insideDraw=performance.now();}
 }

 if(!renderer.software){try{const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#e4f0f3');grad.addColorStop(.4,'#fff5df');grad.addColorStop(.52,'#d7c6a9');grad.addColorStop(1,'#74736a');ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);const sun=ctx.createRadialGradient(108,72,4,108,72,75);sun.addColorStop(0,'#fffdf7');sun.addColorStop(1,'#fffdf700');ctx.fillStyle=sun;ctx.fillRect(0,0,512,256);const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(tex).texture;scene.environmentIntensity=.62;pmrem.dispose();tex.dispose();}catch{}}

 const camera=new T.PerspectiveCamera(35,1,.1,350);
 const hemisphere=new T.HemisphereLight(0xfff4df,0x8e8d80,1.65);scene.add(hemisphere);
 const sun=new T.DirectionalLight(0xffebce,2.35);sun.position.set(-7,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:40});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun);
 
 // Moonlight, warm emissive windows and local lantern pools. Lights are visual only.
 let baseSkyPalette=['#e8f0f3','#b7cbd3'],skyLast=0,nightMaterials=new Set(),nightLamps=[],glowTexture=null,bulbGlowTexture=null;const bulbHalos=new Map();
 paint.glass.userData.nightWindow=true;
 function glowMap(){
  if(glowTexture)return glowTexture;const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);
  g.addColorStop(0,'rgba(255,218,134,.94)');g.addColorStop(.28,'rgba(255,193,99,.63)');g.addColorStop(1,'rgba(255,164,72,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);glowTexture=new T.CanvasTexture(c);return glowTexture;
 }
 function bulbGlowMap(){if(bulbGlowTexture)return bulbGlowTexture;const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.24,'rgba(255,255,255,.82)');g.addColorStop(.48,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);bulbGlowTexture=new T.CanvasTexture(c);return bulbGlowTexture;}
 function bulb(parent,r,mat,x,y,z,sx=1,sy=1,sz=1){const obj=ball(parent,r,mat,x,y,z,sx,sy,sz);return markBulb(obj,r,mat);}
 function markBulb(obj,r,mat){mat.userData.nightDecoration=true;obj.userData.nightBulb=r;obj.castShadow=false;return obj;}
 function prepareNightScene(){
  nightMaterials=new Set();nightLamps=[];const lamps=[],bulbs=[];
  scene.traverse(o=>{if(o.userData.landscapeLamp)lamps.push(o);if(o.userData.nightBulb)bulbs.push(o);for(const mat of Array.isArray(o.material)?o.material:[o.material])if(mat?.userData&&(mat.userData.nightWindow||mat.userData.nightLamp||mat.userData.nightDecoration))nightMaterials.add(mat);});
  // Share each halo material across lights of that colour; no extra point lights per bulb.
  if(!renderer.software)for(const obj of bulbs){if(obj.userData.bulbHalo)continue;const key=obj.material.color.getHex();let material=bulbHalos.get(key);if(!material){material=new T.SpriteMaterial({map:bulbGlowMap(),color:key,transparent:true,opacity:0,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});bulbHalos.set(key,material);}const halo=new T.Sprite(material);halo.scale.setScalar(obj.userData.nightBulb*7.5);halo.renderOrder=10;obj.add(halo);obj.userData.bulbHalo=halo;}
  for(const [i,lamp] of lamps.entries()){
   if(!lamp.userData.glowNode){
    const glow=new T.Mesh(new T.PlaneGeometry(3.2,3.2),new T.MeshBasicMaterial({map:glowMap(),transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));glow.rotation.x=-Math.PI/2;glow.position.y=.12;glow.renderOrder=3;glow.visible=false;glow.userData.nightGlow=true;lamp.add(glow);lamp.userData.glowNode=glow;
   }
   if(!renderer.software&&i<4&&!lamp.userData.nightPoint){const light=new T.PointLight(0xffc777,0,4.6,2);light.position.y=1.35;lamp.add(light);lamp.userData.nightPoint=light;}
   nightLamps.push(lamp);
  }skyLast=0;
 }
 const skyHex=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
 function applySky(now){
  if(now-skyLast<300&&skyLast!==0)return;skyLast=now;
  const sky=getSky?.()||{daylight:1,night:0,phase:'day'},n=sky.night,d=sky.daylight;
  scene.userData.daylight=d;scene.userData.groundPalette=[skyHex(baseSkyPalette[0],0x293d66,n),skyHex(baseSkyPalette[1],0x172b45,n)];
  scene.background.set(scene.userData.groundPalette[0]);hemisphere.color.set(0xfff4df).lerp(new T.Color(0x9ab8ff),n);hemisphere.groundColor.set(0x8e8d80).lerp(new T.Color(0x49506e),n);
  hemisphere.intensity=.62+1.03*d;sun.intensity=.15+2.20*d;sun.color.set(0xffebce).lerp(new T.Color(0x9ab9ff),n);scene.environmentIntensity=.14+.48*d;
  for(const m of nightMaterials){if(!m.emissive)continue;m.emissive.set(m.userData.nightWindow?0xffbd66:m.userData.nightLamp?0xffcf78:m.color);m.emissiveIntensity=m.userData.nightWindow?1.2*n:m.userData.nightLamp ? .18+1.7*n : 2.8*n;}
  for(const mat of bulbHalos.values()){mat.opacity=.86*n;mat.visible=n>.05;}
  for(const lamp of nightLamps){const glow=lamp.userData.glowNode;glow.visible=n>.12;glow.material.opacity=.55*n;if(lamp.userData.nightPoint)lamp.userData.nightPoint.intensity=8*n;}
  host.dataset.dayPhase=sky.phase;
 }

 const ground=mesh(new T.PlaneGeometry(250,250),new T.MeshStandardMaterial({map:grassTexture(),roughness:1}),scene,0,-.025,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;ground.userData.skipSoftware=true;
 const yard=matt(0xcbb88d);const roads=group(scene);const lane=box(roads,13.1,.022,1.12,yard,.5,.009,.35),barnPath=box(roads,1.12,.023,2.0,yard,farmPlan.barn.x,.011,-.5),milkPath=box(roads,1.12,.023,5.2,yard,farmPlan.milker.x,.012,-2.47),coolPath=box(roads,1.12,.023,3.6,yard,farmPlan.cooler.x,.013,-1.55),labPath=box(roads,1.2,.02,3.45,yard,farmPlan.lab.x,.014,-1.25);
 // A real fenced paddock shared by livestock and interactive feeding points.
 const pen=group(scene),penSurface=box(scene,6.65,.035,5.25,matt(0xa0b96f),1.25,.006,3.4);penSurface.visible=false;let bounds=penBounds(0,0),penSig='',penGate=null,gateOpen=0,feedModel=null,waterModel=null,feedMachine=null,waterMachine=null,machineCycle=null,machineAgain=false,fillVisual={feed:85,water:85},fillPending={feed:false,water:false},lastFill={feed:85,water:85};
 const feed=group(scene),water=group(scene);feed.userData.action='feed';water.userData.action='water';
 function clearObject(obj){while(obj.children.length){const o=obj.children[0];obj.remove(o);o.traverse(v=>{if(v.geometry)v.geometry.dispose();});}}
 function rebuildPen(s){const city=cityIndex(s),next=penBounds(s.levels.pen,city),fs=objectStage('feeder',s.levels.feeder,city),ws=objectStage('drinker',s.levels.drinker,city),ps=penAppearance(s.levels.pen,city),cs=careAppearance(s.levels.care,city),key=JSON.stringify([next,fs,ws,ps,cs,seasonalTheme().season]);if(key===penSig)return;penSig=key;bounds=next;clearObject(pen);clearObject(feed);clearObject(water);
  const F=(x,z,X,Z)=>makeFence(pen,x,z,X,Z,ps);F(bounds.left,bounds.back,0,bounds.back);F(2.30,bounds.back,bounds.right,bounds.back);penGate=makePenGate(pen,bounds.back,ps);setPenGate(penGate,gateOpen);F(bounds.right,bounds.back,bounds.right,bounds.front);F(bounds.right,bounds.front,bounds.left,bounds.front);F(bounds.left,bounds.front,bounds.left,bounds.back);makePenShelter(pen,ps,bounds,seasonalTheme().season==='winter');
  feedModel=makeTrough(feed,fs,false,cs>=1);waterModel=makeTrough(water,ws,true);feedMachine=makeCareModule(feed,cs,false,feedModel);waterMachine=makeCareModule(water,cs,true,waterModel);setTroughFill(feedModel,fillVisual.feed);setTroughFill(waterModel,fillVisual.water);feed.position.set(bounds.left+.89,0,bounds.back+.35);water.position.set(bounds.right-.89,0,bounds.back+.35);penSurface.position.set((bounds.left+bounds.right)/2,.006,(bounds.back+bounds.front)/2);penSurface.scale.set(bounds.width/6.65,1,bounds.depth/5.25);}
 const landscape=group(scene),festive=group(scene),festivalVisitor=group(scene),giftCollection=group(scene);
 const pickupView=createBoardPickupView(scene,{softShadow,host});
 let truck=null,truckRoute=null,truckLastPose=null,truckCity='';
 function updateTruck(s){const c=s.network?.active||'kirov',p=activeDispatch(s);if(c!==truckCity){truckLastPose=null;truckCity=c;truckRoute=null;}truckRoute=p;if(!p){if(truck)truck.root.visible=false;truckLastPose=null;return;}if(!truck){truck=makeMilkTruck(scene);truck.root.scale.setScalar(.68);softShadow(truck.root,0,0,.8,1.9);}frameTruck();}
 function frameTruck(){if(!truck||!truckRoute)return;const q=dispatchVisualPose(truckRoute,Date.now());truck.root.visible=!!q;if(!q){truckLastPose=null;return;}
  truck.root.position.set(q.x,roadSurfaceY(activeCity(getState()),q.x),q.z);truck.root.rotation.y=q.yaw;
  if(truckLastPose){const d=Math.hypot(q.x-truckLastPose.x,q.z-truckLastPose.z);if(d<2.1)rollMilkTruck(truck,d/.68);}truckLastPose=q;
 }
 let clientCar=null,clientKey='',clientMode='hidden',clientCity='',clientDistance=0,clientPendingDepart=false;
 let specialist=null,specialistKey='',specialistWalk=0,giftCollectionKey='',visitor=null,visitorKey='',visitorMode='hidden',visitorTime=0;
 const clientLengths={arrive:routeLength(clientArrivalRoute),depart:routeLength(clientDepartureRoute)};
 function setClientPose(mode,d){const path=mode==='depart'?clientDepartureRoute:clientArrivalRoute,total=clientLengths[mode];const q=routePose(path,d/total);clientCar.root.position.set(q.x,roadSurfaceY(activeCity(getState()),q.x),q.z);clientCar.root.rotation.y=q.yaw;return q;}
 function updateClient(s){
  const city=s.network?.active||'kirov';if(city!==clientCity){clientCity=city;clientKey='';clientMode='hidden';clientDistance=0;clientPendingDepart=false;if(clientCar)clientCar.root.visible=false;}
  const o=tutorialAllowsTab(s,!!s.network?.previewReady,'orders')?contractOrder(s,Date.now(),{activate:false}):null,key=o?.id||'';
  if(o?.status==='active'){
   if(key!==clientKey){clientKey=key;clientMode='arrive';clientDistance=0;clientPendingDepart=false;if(!clientCar){clientCar=makeClientCar(scene);softShadow(clientCar.root,0,0,.72,1.30);}
    setClientPose('arrive',0);}
   clientCar.root.visible=true;
  }else if(clientCar?.root.visible&&clientMode==='arrive')clientPendingDepart=true;
  else if(clientCar?.root.visible&&clientMode==='parked'){clientMode='depart';clientDistance=0;}
 }
 function frameClient(dt){
  if(!clientCar?.root.visible)return;
  if(clientMode==='arrive'||clientMode==='depart'){const max=clientLengths[clientMode],old=clientDistance;
   clientDistance=Math.min(max,clientDistance+dt*(clientMode==='arrive'?2.9:2.55));setClientPose(clientMode,clientDistance);rollClientCar(clientCar,clientDistance-old);
   if(clientDistance>=max-.001){if(clientMode==='arrive'){clientMode=clientPendingDepart?'depart':'parked';clientDistance=0;clientPendingDepart=false;}
   else{clientMode='hidden';clientCar.root.visible=false;clientKey='';}}}
  host.dataset.contractVisitor=clientMode;
 }
 function updateSpecialist(s,city){
  const v=tutorialStep(s,!!s.network?.previewReady)?null:expertVisit(s),key=v?city.id+':'+v.day:'';
  if(!v||v.done===v.jobs.length){if(specialist)specialist.root.visible=false;specialistKey='';return;}
  if(!specialist){specialist=makeWorker(scene,7,'specialist');specialist.root.userData.action='expert';specialist.root.scale.setScalar(1.05);softShadow(specialist.root,0,0,.24,.25);}
  specialist.root.visible=true;
  const x=bounds.right+.95,z=Math.max(6.2,bounds.back+bounds.depth*.43);
  if(key!==specialistKey){specialistKey=key;specialistWalk=0;specialist.root.position.set(x,0,z+.55);specialist.root.rotation.y=Math.PI;}
  specialist.home=new T.Vector3(x,0,z);
 }
 function frameSpecialist(dt){
  if(!specialist?.root.visible||!specialist.home)return;
  if(specialist.root.position.distanceTo(specialist.home)>.055){movePerson(specialist,specialist.home,dt,1.05);specialistWalk+=dt;}
  else{walkWorker(specialist,dt,0);specialist.root.rotation.y+=(.30-specialist.root.rotation.y)*Math.min(1,dt*3);specialist.head.rotation.y=Math.sin(performance.now()*.0015)*.11;}
 }
 function updateVisitor(s,city){
  const o=tutorialStep(s,!!s.network?.previewReady)?null:festivalOrder(s),key=o?.key+':'+city.id+':'+(o?.next||0);
  const giftKey=o?.kind==='new-year'?city.id+':'+Math.min(7,o.count):'';if(giftKey!==giftCollectionKey){giftCollectionKey=giftKey;clearObject(giftCollection);if(o?.kind==='new-year'&&o.count){const count=Math.min(7,o.count);for(let i=0;i<count;i++){const size=.27+.055*(i%3),x=-6.1+(i%3)*.37,z=5.96+Math.floor(i/3)*.39,g=group(giftCollection,x,0,z);box(g,size,size,size,matt([0xbb3e36,0x538977,0xd7b15d][i%3]),0,size/2,0);box(g,size*.16,size+.014,size+.015,paint.trim,0,size/2,0);box(g,size+.017,size+.016,size*.16,paint.trim,0,size/2,0);}}} if(!o||o.kind!=='new-year'){festivalVisitor.visible=false;visitorKey='';visitorMode='hidden';return;}
  if(key!==visitorKey){visitorKey=key;visitorMode=o.done?'hidden':'arrive';visitorTime=0;if(!visitor)visitor=makeFestivalSleigh(festivalVisitor);}
  else if(o.done&&['arrive','waiting'].includes(visitorMode)){visitorMode='depart';visitorTime=0;}
  festivalVisitor.visible=visitorMode!=='hidden';
  festivalVisitor.position.x=bounds.left-1.95;
  if(visitorMode==='arrive'&&visitorTime===0)festivalVisitor.position.z=.95;
 }
 function frameVisitor(dt){
  if(!visitor||visitorMode==='hidden')return;
  const stop=Math.min(5.2,bounds.back+bounds.depth*.43);
  const old=festivalVisitor.position.z,goal=visitorMode==='arrive'?stop:visitorMode==='depart'?bounds.front+4.0:stop;
  const move=Math.min(Math.abs(goal-old),dt*1.35);festivalVisitor.position.z=old+Math.sign(goal-old)*move;visitorTime+=dt;
  animateFestivalSleigh(visitor,dt,move>.002);
  if(Math.abs(goal-festivalVisitor.position.z)<.02){if(visitorMode==='arrive')visitorMode='waiting';else if(visitorMode==='depart'){visitorMode='hidden';festivalVisitor.visible=false;}}
  host.dataset.festivalVisitor=visitorMode;
 }
 let themeDate=seasonalTheme();const summerTexture=ground.material.map,snowTexture=grassTexture(true);
 // Ground cover, flowers, loose hay, rocks. Instancing keeps the mobile frame light.
 const grass=new T.InstancedMesh(new T.ConeGeometry(.035,.22,3),matt(0x709a4e),700);
 const dummy=new T.Object3D();for(let i=0;i<700;i++){const x=(seeded()-.5)*18,z=(seeded()-.5)*18;dummy.position.set(x,.10,z);dummy.rotation.set(.1,seeded()*6.28,0);dummy.scale.setScalar(.6+seeded()*.65);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}grass.receiveShadow=true;scene.add(grass);
 const wildflowers=group(scene);for(let i=0;i<12;i++){const x=(seeded()-.5)*14,z=6.9+seeded();ball(wildflowers,.13,matt(i%2?0xd9cf78:0xfff8d3),x,.16,z,.5,.5,.5);}
 const cows=[],buildings=group(scene),regionalDecor=group(scene),playObjects=group(scene),targets=[feed,water],playTargets=[];let village=null,villageGrade=-1,wildlife=null,wildlifeKey='',growth=null,growthKey='',productionComplex=null,grounds=null,swayTrees=[];let regionKey='',playSig='',cowCity='',cowStage=-1,cowHonor=false,desiredCowCount=0,nextSpawn=0;
 function softShadow(parent,x,z,rx,rz){if(!renderer.software)return;const m=mesh(new T.CircleGeometry(1,20),new T.MeshStandardMaterial({color:0x425c34,transparent:true,opacity:.23,side:T.DoubleSide}),parent,x,.026,z);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.castShadow=false;}
 const labels=$('world-labels');const labelInfo=[['feed','🌾 Корм',-.8,.57,1.15],['water','💧 Вода',3.6,.57,1.15],['barn','Дойка',-3.9,2.95,-.65],['cooling','Охлаждение',2.1,1.9,-3.2],['lab','Лаборатория',4.7,2.4,-.8]];
 labels.innerHTML=labelInfo.map(([id,text])=>`<button class="world-label" data-world-action="${id}">${text}</button>`).join('');labels.addEventListener('click',e=>{const b=e.target.closest('[data-world-action]');if(b)interact(b.dataset.worldAction);});let sig='',sceneMode='map',fixedFrame=null,frameKey='',frameTarget=null,frameRadius=null,cinematic=null,manualView=null,drag=null,last=performance.now(),lastDraw=0,softwareRest=95,selectedCare=null,careUntil=0,previousRaw=0,previousCooled=0,previousCooling=0,ship=null,shipQueued=null,worker=null,careWorker=null,careJob=null,careAgain=false,assistants=[],workerQueue=[],previousTaps=null,previousCare=null;
 function play(c,name){c.animation=name;}
 function addCow(i,stage,pts){
   const c=makeCalf(scene,stage,i,herdProfile(cityIndex(getState()),i,cowHonor).rare),others=cows.map(o=>calfFootprint(o.root.position.x,o.root.position.z,o.root.rotation.y,o.root.scale.x));let pos=pts[i],angle=.85,found=false;
   const candidates=[pos,...pts,...Array.from({length:144},(_,n)=>[bounds.left+.95+(n%12)*(bounds.width-1.9)/11,bounds.back+1.25+Math.floor(n/12)*(bounds.depth-2.5)/11])];
   outer:for(const pt of candidates)for(const a of [.85,0,Math.PI/2,Math.PI]){if(canOccupy(calfFootprint(pt[0],pt[1],a,c.root.scale.x),others,bounds)){pos=pt;angle=a;found=true;break outer;}}
   if(!found){scene.remove(c.root);return false;}c.root.position.set(pos[0],0,pos[1]);c.root.rotation.y=angle;softShadow(c.root,0,0,.40,.77);c.goal=null;c.wait=1.2+seeded()*4.1;play(c,'Idle');cows.push(c);return true;
 }
 function wanderGoal(c,avoidGate=false){const others=cows.filter(o=>o!==c).map(o=>calfFootprint(o.root.position.x,o.root.position.z,o.root.rotation.y,o.root.scale.x)),cp=c.root.position;let best=null,bestScore=-Infinity;
  for(let j=0;j<42;j++){const x=bounds.left+1.10+seeded()*(bounds.width-2.20),z=bounds.back+1.28+seeded()*(bounds.depth-2.56),distance=Math.hypot(x-cp.x,z-cp.z);if(distance<.65||distance>3.1)continue;
   if((avoidGate||ship?.kind==='milk')&&Math.abs(x-1.15)<1.17&&z<bounds.back+2.8)continue;
   if(ship?.original&&ship.cow!==c&&Math.hypot(x-ship.original.x,z-ship.original.z)<1.35)continue;
   const a=Math.atan2(x-cp.x,z-cp.z),current=calfFootprint(cp.x,cp.z,c.root.rotation.y,c.root.scale.x);if(!chooseStep(current,others,{x,z},.12,bounds))continue;
   let free=true;for(let t=.26;t<=1.05;t+=.25){const q=Math.min(1,t);if(!canOccupy(calfFootprint(cp.x+(x-cp.x)*q,cp.z+(z-cp.z)*q,a,c.root.scale.x),others,bounds)){free=false;break;}}if(!free)continue;
   const sep=Math.min(5,...others.map(o=>Math.hypot(x-o.x,z-o.z))),goalClear=Math.min(4,...cows.filter(o=>o!==c&&o.goal).map(o=>Math.hypot(x-o.goal.x,z-o.goal.z)));const score=sep+.6*goalClear-.15*distance+seeded()*.18;if(score>bestScore){bestScore=score;best=new T.Vector3(x,0,z);}}
  return best;
 }
 function updateHerd(n,stage,cityId,honor=false){desiredCowCount=n;const pts=cowSpawnPoints(n,bounds);if(cowCity!==cityId){while(cows.length)scene.remove(cows.pop().root);cowCity=cityId;cowStage=stage;cowHonor=honor;}
  if(cowStage!==stage||cowHonor!==honor){for(let i=0;i<cows.length;i++){const c=cows[i],next=makeCalf(scene,stage,i,herdProfile(cityIndex(getState()),i,honor).rare);next.root.position.copy(c.root.position);next.root.rotation.copy(c.root.rotation);next.root.scale.copy(c.root.scale);softShadow(next.root,0,0,.40,.77);next.goal=c.goal;next.wait=c.wait;next.phase=c.phase;next.animation=c.animation;if(ship?.cow===c)ship.cow=next;scene.remove(c.root);cows[i]=next;}cowStage=stage;cowHonor=honor;}
  while(cows.length>n){const c=cows.pop();if(ship?.cow===c)finishJob();scene.remove(c.root);}while(cows.length<n){if(!addCow(cows.length,stage,pts))break;}
 }
 // Layered soft, irregular boughs and snow sitting on the upper branches.
 // Geometry is shared between trees and scales with each tier.
 const boughGeo=new T.LatheGeometry([[0,-.17],[.53,-.21],[.96,-.13],[1,-.04],[.89,.025],[.79,.09],[.45,.23],[0,.43]].map(([x,y])=>new T.Vector2(x,y)),12);
 const pineColors=[0x3b6754,0x4b775f,0x58846a,0x6a9378].map(c=>matt(c)),snowMat=matt(0xf6fbfd);
 const snowBoughs=pineColors.map((base,i)=>{const geo=boughGeo.clone(),pos=geo.attributes.position,arr=new Float32Array(pos.count*3),snow=new T.Color(0xf5fbfe);for(let n=0;n<pos.count;n++){const x=pos.getX(n),z=pos.getZ(n),y=pos.getY(n),wave=Math.sin(Math.atan2(z,x)*3+i)*.036;const c=base.color.clone().lerp(snow,T.MathUtils.smoothstep(y+wave,.005,.075));arr[n*3]=c.r;arr[n*3+1]=c.g;arr[n*3+2]=c.b;}geo.setAttribute('color',new T.BufferAttribute(arr,3));return geo;});
 const snowFoliage=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.83});
 let placedTrees=[];
 // The distant forest renders in five batches rather than thousands of draw calls.
 const distantBough=new T.LatheGeometry([[0,-.17],[.62,-.20],[1,-.08],[.87,.06],[.42,.25],[0,.43]].map(([x,y])=>new T.Vector2(x,y)),8);
 const distantSnow=pineColors.map((base,i)=>{const geo=distantBough.clone(),pos=geo.attributes.position,arr=new Float32Array(pos.count*3),snow=new T.Color(0xf5fbfe);for(let n=0;n<pos.count;n++){const y=pos.getY(n),wave=Math.sin(Math.atan2(pos.getZ(n),pos.getX(n))*3+i)*.036;const c=base.color.clone().lerp(snow,T.MathUtils.smoothstep(y+wave,.005,.075));arr[n*3]=c.r;arr[n*3+1]=c.g;arr[n*3+2]=c.b;}geo.setAttribute('color',new T.BufferAttribute(arr,3));return geo;});
 const distantTrunk=new T.CylinderGeometry(.09,.13,1,6);
 function buildDistantForest(city){
   const points=perimeterForest(city,placedTrees).filter(([x,z,h])=>villageClearance(city,x,z,h*.32)),snow=themeDate.season==='winter';
   if(renderer.software){ // fallback avoids instanced grass-style drawing
     const nearest=points.filter(([x,z])=>Math.abs(x)<32&&Math.abs(z)<31);
     for(const [x,z,h] of nearest.filter((_,i)=>i%3===0))pine(regionalDecor,x,z,h,snow);
     return;
   }
   const tmp=new T.Object3D();
   const batch=(geo,mat,transform)=>{const obj=new T.InstancedMesh(geo,mat,points.length);obj.castShadow=false;obj.receiveShadow=true;obj.userData.distantForest=true;for(let i=0;i<points.length;i++){transform(tmp,...points[i]);tmp.updateMatrix();obj.setMatrixAt(i,tmp.matrix);}obj.instanceMatrix.needsUpdate=true;obj.computeBoundingSphere();regionalDecor.add(obj);};
   batch(distantTrunk,paint.darkWood,(o,x,z,h)=>{o.position.set(x,h*.35,z);o.rotation.set(0,0,0);o.scale.set(1,h*.7,1);});
   for(let layer=0;layer<4;layer++)batch(snow?distantSnow[layer]:distantBough,snow?snowFoliage:pineColors[layer],(o,x,z,h)=>{const v=Math.sin(x*5.31+z*13.7),r=h*(.30-layer*.057);o.position.set(x+v*.035*(layer%2?1:-1),h*(.32+layer*.17),z);o.rotation.set(0,v*2.7+layer*.6,0);o.scale.set(r,h*.73,r*(.94+.06*Math.abs(v)));});
 }

 function pine(p,x,z,height=2.5,snow=themeDate.season==='winter',decorated=false){
   const city=activeCity(getState());if(!dryTreePosition(city,x,z,height)||!villageClearance(city,x,z,height*.32))return group(p,x,0,z);
   if(!decorated&&placedTrees.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.05))return group(p,x,0,z);placedTrees.push([x,z,height]);
   const g=group(p,x,0,z);g.userData.roadDecorRadius=height*.30;cyl(g,.09,.13,height*.7,paint.darkWood,0,height*.35,0,8);
   const seed=Math.sin(x*5.31+z*13.7);g.rotation.y=seed*2.7;if(!decorated&&swayTrees.length<8&&Math.abs(x)<15&&Math.abs(z)<17)swayTrees.push(g);
   for(let i=0;i<4;i++){const radius=height*(.30-i*.057),y=height*(.32+i*.17),branch=mesh(snow?snowBoughs[i]:boughGeo,snow?snowFoliage:pineColors[i],g,seed*.06*(i%2?1:-1),y,0);branch.scale.set(radius,height*.73,radius*(.94+.06*Math.abs(seed)));branch.rotation.y=i*.6;
     if(decorated){for(let j=0;j<9;j++){const a=j*Math.PI*2/9+i*.6;const ornament=matt([0xc14b42,0xe3b64c,0x94c4d2][(i+j)%3]);bulb(g,.085,ornament,Math.cos(a)*radius*.84,y-height*.04,Math.sin(a)*radius*.84);}}
   }return g;
 }
 function patch(parent,x,z,rx,rz,color,y=.012){const m=mesh(new T.CircleGeometry(1,22),matt(color),parent,x,y,z);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.castShadow=false;return m;}
 function buildLandscape(city){
   landscape.clear();festive.clear();const winter=themeDate.season==='winter',autumn=themeDate.season==='autumn',south=city.theme==='south';
   grass.visible=!winter;wildflowers.visible=!winter;ground.material.map=winter?snowTexture:summerTexture;ground.material.needsUpdate=true;
   yard.color.set(winter?0xb39b75:0xc9b58e);scene.userData.groundPalette=winter?(themeForCity(city)?.winter||['#eef7fa','#b8cbd7']):scene.userData.groundPalette;
   if(winter){ground.material.color.set(new T.Color(themeForCity(city)?.winter[0]||'#e9f3f5'));scene.background.set(0xdce9ee);hemisphere.color.set(0xf1f8ff);hemisphere.groundColor.set(0x9baeb9);sun.color.set(0xffe6c6);}else{hemisphere.color.set(0xfff7db);hemisphere.groundColor.set(0x728950);}
   // The foreground approach is generated from the current paddock size
   // in makeFarmGrounds. The former fixed winding path crossed large pens.
   const palette=winter?[0xf5fbfe,0xdbe8ed,0xe4eff4]:autumn?[0xbc9867,0xc0ad74,0xa79462]:[0xa6bc83,0x95ac72,0xb6c991];
   // Broad organic ground contours instead of a rectangular plot or a blank plain.
   for(let i=0;i<34;i++){const a=i*2.399,r=4.8+(i%7)*1.27,x=1.15+Math.cos(a)*r,z=2.0+Math.sin(a)*r;if(x>-8&&x<8.5&&z>-6.7&&z<12.5)continue;patch(landscape,x,z,.85+(i%3)*.65,.45+(i%4)*.37,palette[i%3],.007+i*.00018);}
   for(const [x,z,h] of [[-9.3,1.5,2.8],[-9.1,5.7,2.4],[-10.1,3.5,3.3],[-9.4,8.1,2.9],[9.6,5.6,2.5],[10.4,3.1,3.75],[9.5,9.5,3.4],[-8.3,9.8,3.8],[10.2,8.3,3.2],[-8.7,-2,3.6],[-6.3,-8.8,3.8],[.8,-9.6,3.15],[7.5,-8.3,3.8],[12.8,-1.0,3.1],[-5.6,11.8,2.5],[5.8,13.3,3.1],[-7.5,14.4,3.3],[8.2,13.8,3.1]]){
     if(!dryTreePosition(city,x,z,h)||!villageClearance(city,x,z,h*.32))continue;
     if(winter||city.theme==='forest'||city.theme==='siberia'||city.theme==='north')pine(landscape,x,z,h,winter);
     else {placedTrees.push([x,z,h]);const t=tree(landscape,x,z,h/2.5);if(autumn)t.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry')o.material=matt(0xbc8e48);});}
     if(winter)patch(landscape,x,z,.66,.47,0xd8e6ed,.049);
   }
   for(let i=0;i<19;i++){const a=i*2.399,r=5.1+(i%4)*1.3,x=1+Math.cos(a)*r,z=3+Math.sin(a)*r;if(x>-8&&x<8.5&&z>-6.7&&z<12.5)continue;const rock=ball(landscape,.22+(i%3)*.10,matt(winter?0xeaf4f8:0x9b9f8c),x,.16,z,1.3,.55,.9);rock.rotation.y=a;}
   // The surroundings extend beyond the farm: textured banks, clusters of woodland and a winding trail.
   const forestTheme=['forest','north','siberia','ural'].includes(city.theme);
   if(forestTheme){
     for(const [x,z,rx,rz,h] of [[-10,-19,4.7,3.8,.72],[-2,-20,5.2,3.8,.6],[5,-21,4.6,4,.85],[12,-19,4.6,5,.65]]){const mound=ball(landscape,1,matt(winter?0xe7f0f3:0x9bad80),x,-.26,z,rx,h,rz);mound.castShadow=false;}
     for(let i=0;i<32;i++){const row=Math.floor(i/8),x=-11+(i%8)*3.1+Math.sin(i*1.9)*.95,z=-9.5-row*2.6+Math.sin(i*1.7)*.8;if((city.theme==='volga'||city.theme==='north')&&x<-5.6)continue;const h=2.2+(i%5)*.56;pine(landscape,x,z,h,winter);}
     for(let i=0;i<9;i++){const x=-9.2+Math.sin(i*1.73)*.7,z=-3.3-i*.63;if(x>-6&&x<-5.9&&city.theme==='north')continue;const g=group(landscape,x,0,z);ball(g,.43,matt(winter?0xd4e7e9:0x628b5e),0,.23,0,1,.65,1.25);if(winter)ball(g,.40,matt(0xf8fcff),0,.36,0,1,.45,1.15);}
   }
   for(let i=0;i<12;i++){const x=-8.9+Math.sin(i*1.82)*.8,z=6.4+i*.7;const g=group(landscape,x,0,z);g.userData.roadDecorRadius=.65;const r=.32+(i%3)*.1;ball(g,r,matt(winter?0x9baeb1:0x81947a),0,r*.42,0,1.3,.65,1.05);if(winter)ball(g,r*.98,matt(0xf2f9fb),0,r*.69,0,1.35,.49,1.04);}
   for(const [x,z,r] of [[-4.1,7.8,.51],[-5.8,9,.64],[-3.8,10.7,.45],[6.8,10.5,.55],[6.3,7.3,.64]]){const g=group(landscape,x,0,z);g.userData.roadDecorRadius=r*.90;for(let i=0;i<3;i++){ball(g,r*.64,pineColors[i],(i-1)*r*.45,r*.45,Math.sin(i)*.12,1,.85,1);if(winter)ball(g,r*.65,snowMat,(i-1)*r*.45,r*.71,Math.sin(i)*.12,1,.45,1);}}
   // Curved footprints and a swept public lane at the far side of the farm.
   // The new regional lane replaces the former disconnected rear trail.
   if(themeDate.event==='new-year'){
     const fir=pine(festive,-6.8,5.3,2.5,true,true);const star=mesh(new T.OctahedronGeometry(.22),matt(0xffcc66,.4,.15),fir,0,2.75,0);star.scale.set(1,1.3,.6);
     // Gifts, snowman and festive lamps around the lane teeming with seasonal life.
     for(const [x,z,size,color] of [[-6.8,5.85,.48,0xc44a3d],[-7.21,5.6,.34,0x467c79],[-6.47,5.75,.28,0xe3b455]]){const g=group(festive,x,0,z);box(g,size,size,size,matt(color),0,size/2,0);box(g,size*.16,size+.014,size+.015,paint.trim,0,size/2,0);box(g,size+.017,size+.016,size*.16,paint.trim,0,size/2,0);}
     const sm=group(festive,-8.0,0,5.7);const white=matt(0xf8fdff);ball(sm,.37,white,0,.37,0);ball(sm,.28,white,0,.86,0);ball(sm,.2,white,0,1.23,0);cyl(sm,.23,.23,.065,paint.darkWood,0,1.4,0);cyl(sm,.16,.17,.22,paint.darkWood,0,1.51,0);cyl(sm,.12,.13,.09,paint.roof,0,1.02,0);for(let i=0;i<2;i++)ball(sm,.035,paint.black,(i-.5)*.12,1.27,.17);const nose=cyl(sm,0,.055,.23,paint.orange,0,1.22,.25);nose.rotation.x=Math.PI/2;
     for(const [x,z] of [[-6.85,7.7],[-6.65,9.7],[8.6,3.7]]){const post=group(festive,x,0,z),m=matt(0xffd88f,.5);post.userData.landscapeLamp=true;post.userData.roadDecorRadius=.25;m.userData.nightLamp=true;cyl(post,.055,.075,1.45,paint.darkWood,0,.725,0);box(post,.27,.25,.27,m,0,1.45,0);cyl(post,0,.22,.19,paint.darkWood,0,1.66,0,4);}
   }else if(themeDate.event){
     for(let i=0;i<18;i++){const x=-3.3+(i%3)*.24,z=1+Math.floor(i/3)*.36;const colors=autumn?[0xe98e35,0xc66238,0xc7a13a]:[0xf4a8b7,0xffd16e,0xe9e9f1];if(autumn)ball(festive,.18,matt(colors[i%3]),x,.18,z,1.2,.85,1.1);else{cyl(festive,.025,.025,.35,paint.darkGreen,x,.17,z,5);ball(festive,.11,matt(colors[i%3]),x,.38,z,1,.7,1);}}
   }
   const badge=$('season-badge');if(badge){badge.textContent=(themeDate.event==='new-year'?'❄  ':themeDate.event?'✿  ':'')+themeDate.title;badge.dataset.theme=themeDate.season;}
   host.dataset.season=themeDate.season;host.dataset.event=themeDate.event||'';
 }
 function landscapeDevelopment(s=getState()){const q=investmentPlan(s,'territory');return{paid:q.paid,city:q.city};}
 function corridorFree(x,z,r,l){
   const f=bounds.front;
   if(!developmentClearance(developmentPlan(l,bounds,processingStage(getState())),x,z,r))return false;
   if(l.cooler&&x>3.18-r&&x<6.28+r&&z>-6.34-r&&z<-5.25+r)return false;
   if(!keepGroundsDecoration(grounds?.plan,x,z,r))return false;
   if(!trafficClearance(activeCity(getState()),x,z,r))return false;
   for(const [a,b,c,d,w] of landscapingPlan(l.territory||0,bounds,l,landscapeDevelopment()).paths){
    const dx=c-a,dz=d-b,den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/den)):0;
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<w*.5+r+.04)return false;
   }
   return true;
 }
 function clearRoadCorridors(l){for(const parent of [landscape,regionalDecor,festive])for(const o of parent.children)if(o.userData.roadDecorRadius!==undefined)o.visible=corridorFree(o.position.x,o.position.z,o.userData.roadDecorRadius,l);}
 function decorateFarm(l){
   const development=landscapeDevelopment();disposeDecor(grounds?.root);grounds=makeFarmGrounds(scene,activeCity(getState()),l,bounds,themeDate.season==='winter',development,placedTrees,processingStage(getState()));clearRoadCorridors(l);const t=decorateTerritory(buildings,{stage:objectStage('territory',l.territory,cityIndex(getState())),bounds,levels:l,winter:themeDate.season==='winter',development});targets.push(...t.targets);
   if(themeDate.event!=='new-year')return;const bright=[matt(0xffc857),matt(0xff7066),matt(0x68d9f6)];const tinsel=matt(0xe9b75e,.58,.2);const profile=landscapingView(l.territory||0,development);
   if(profile.units>0){
    const choices=placedTrees.filter(([x,z,h])=>Math.hypot(x+6.8,z-5.3)>1.3&&corridorFree(x,z,h*.30,l)).sort((a,b)=>Math.hypot(a[0]-1.15,a[1]-3)-Math.hypot(b[0]-1.15,b[1]-3)).slice(0,profile.decoratedTrees);
    for(const [x,z,h] of choices){const treeDecor=group(buildings,x,0,z);for(let layer=0;layer<4;layer++){const radius=h*(.30-layer*.057),y=h*(.32+layer*.17);for(let j=0;j<7;j++){const a=j*Math.PI*2/7+layer*.6;bulb(treeDecor,.083,bright[(layer+j)%3],Math.cos(a)*radius*.91,y-h*.035,Math.sin(a)*radius*.91);}
      if(profile.tinsel){const points=[];for(let j=0;j<=18;j++){const a=j*Math.PI*2/18+layer*.25;points.push(new T.Vector3(Math.cos(a)*radius*.94,y-h*.045+Math.sin(a*2)*.027,Math.sin(a)*radius*.94));}const curve=new T.CatmullRomCurve3(points);mesh(new T.TubeGeometry(curve,20,.022,6,false),tinsel,treeDecor);}}
     if(profile.tier>=3){const star=mesh(new T.OctahedronGeometry(.15),bright[0],treeDecor,0,h*.99,0);star.scale.set(1,1.4,.65);markBulb(star,.13,bright[0]);}}
    if(profile.garlands){for(const building of buildings.children.filter(o=>['barn','milker','lab'].includes(o.userData.asset)||o.userData.action==='barn')){const b=new T.Box3().setFromObject(building);if(b.isEmpty())continue;const width=b.max.x-b.min.x,height=b.max.y-b.min.y,z=b.max.z+.055,y=b.max.y-height*.23;
      const count=Math.max(5,Math.min(26,Math.round(width*(3+Math.min(4,profile.units/9))))),points=[];for(let i=0;i<=count;i++){const t=i/count,x=b.min.x+.14+(width-.28)*t,yy=y-Math.sin(t*Math.PI)*.17;points.push([x,yy,z]);bulb(buildings,.066,bright[i%3],x,yy-.045,z);}
      for(let i=0;i<points.length-1;i++)beam(buildings,points[i],points[i+1],paint.darkGreen,.022);}}
   }
   if(l.cow>0){if(profile.units>0){const count=Math.min(13,3+profile.units);for(let i=0;i<count;i++){const x=bounds.left+bounds.width*i/12;bulb(buildings,.085,bright[i%3],x,.67,bounds.front,.9,1,1);}for(let i=0;i<Math.min(10,Math.max(0,profile.units-6));i++)bulb(buildings,.085,bright[i%3],bounds.right,.67,bounds.back+i*bounds.depth/9,.9,1,1);}}
   if(l.barn>0&&profile.units>=5){const barns=buildings.children.find(o=>o.userData.action==='barn');if(barns){const {width:w,depth:d,height:h,rise}=barns.userData;for(let i=0;i<12;i++){const x=-w/2+i*w/11;bulb(barns,.068,bright[i%3],x,h+.11+rise*(1-Math.abs(x)/(w/2)),d/2+.12);}}}
 }
 function regionScene(city){
   placedTrees=[];swayTrees=[];disposeDecor(village?.root);villageGrade=developmentPlan(getState().levels,bounds).grade;village=makeVillage(scene,city,themeDate.season==='winter',villageGrade);growthKey='';wildlifeKey='';
   for(const o of [...regionalDecor.children]){if(o.userData.distantForest)o.dispose();regionalDecor.remove(o);}
   const theme=city.theme;
   const palette={forest:0xe2edb1,volga:0xc2e6c6,ural:0xc5c8ad,siberia:0xf5f8ff,field:0xffe0a0,south:0xffd18c,north:0xb8dde3,capital:0xc9d2d7};
   ground.material.color.set(palette[theme]||0xffffff);penSurface.material.color.set(({forest:0xa0b96f,volga:0xa0c18b,ural:0xa3b099,siberia:0xc2c9b8,field:0xc7b875,south:0xc9ae71,north:0xb0c6b3,capital:0xa9b8a5})[theme]||0xa0b96f);
   const worldColors={forest:['#a0ba77','#658d51'],volga:['#c7dda5','#86b38c'],ural:['#a6b0a0','#687f70'],siberia:['#e4edf0','#b6c8c9'],field:['#e9d39b','#c1af6d'],south:['#efcd86','#c9a35a'],north:['#bccdd1','#7fadaf'],capital:['#d0d5d4','#a0acac']};scene.userData.groundPalette=worldColors[theme]||worldColors.forest;
 scene.background=new T.Color(scene.userData.groundPalette[0]);
   sun.color.set(theme==='south'||theme==='field'?0xffdfad:0xffedcc);
   if(theme==='forest'||theme==='siberia'||theme==='north'){
     for(const [x,z,h] of [[-10.1,-6.8,3.6],[-10.5,-1,3.1],[-10.2,2.5,2.9],[9.9,-7.7,3.3],[10.9,-1.6,3],[10.5,5.8,3],[-10.0,6,2.8]])pine(regionalDecor,x,z,h);
     if(theme!=='forest')for(const [x,z,w,d] of [[-5.8,3,2.5,3],[6.3,1,2.4,5],[-5.6,-4,3.2,3]])box(regionalDecor,w,.019,d,matt(0xe4eddd),x,.017,z);
   }
   if(theme==='volga'||theme==='north'){
     const makeRibbon=(extra,color,y)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(riverVertices(city.index,extra),3));geo.computeVertexNormals();const mat=matt(color,.38,.04);mat.side=T.DoubleSide;const r=mesh(geo,mat,regionalDecor,0,y,0);r.castShadow=false;return r;};
     makeRibbon(.62,themeDate.season==='winter'?0xafc2c8:0xb2b998,.014);makeRibbon(.20,themeDate.season==='winter'?0xdce9ed:0xc2b083,.024);makeRibbon(0,themeDate.season==='winter'?0x71a4b9:0x4e9fb7,.033);
     // Both river crossings are built by the shared traffic network; no detached bridge props.
     for(let i=0;i<40;i++){const z=-26+i*1.35,r=riverProfile(z,city.index);box(regionalDecor,.38+(i%3)*.17,.008,.036,matt(themeDate.season==='winter'?0xbad6df:0x8bcbd2),r.center+Math.sin(i*1.7)*1.1,.043,z);}
     for(let i=0;i<10;i++)pine(regionalDecor,-14.5-Math.sin(i*1.3)*1.2,-17+i*3.5,2.4+i%4*.39);
   }
   if(theme==='ural'||theme==='siberia'){
     for(const [x,z,r,h] of [[-12,-11.2,3.7,5.9],[-6,-13,4,7],[-.8,-14.2,4.8,8.0],[6,-13,4,6.4],[12,-9,3.1,4.5],[17,-6,3.0,4.3]]){
       cyl(regionalDecor,0,r,h,matt(theme==='siberia'?0x829eaa:0x78857c),x,h*.5,z-10,6);
       if(theme==='siberia')cyl(regionalDecor,0,r*.36,h*.36,matt(0xf2f6ec),x,h*.82,z-10,6);
       ball(regionalDecor,.65,matt(0x87938c),x+r*.7,.42,z-9,.9,.7,1.1);
     }
   }
   if(theme==='south'||theme==='field'){
     // Winter windbreak and orchard fill the flat regional horizon without adding player fields.
     for(let i=0;i<15;i++){const x=-16+i*2.35,z=-17.6-Math.sin(i*.72)*1.8;if(Math.abs(x)<4&&i%2===0)continue;if(!villageClearance(city,x,z,.7))continue;const h=2.2+i%4*.24,g=group(regionalDecor,x,0,z);cyl(g,.055,.12,h*.78,paint.darkWood,0,h*.39,0,9);for(let j=0;j<5;j++){const a=j*Math.PI*2/5+i*.6;beam(g,[0,h*.46+j*.09,0],[Math.cos(a)*.58,h*.87+j*.07,Math.sin(a)*.58],paint.darkWood,.055);if(themeDate.season==='winter')ball(g,.22,matt(0xe9f2ee),Math.cos(a)*.54,h*.84+j*.07,Math.sin(a)*.54,1,.43,1);else ball(g,.43,matt(theme==='south'?0x92b46b:0x7f9b61),Math.cos(a)*.54,h*.84+j*.07,Math.sin(a)*.54,1,.9,1.1);}}
     for(let i=0;i<7;i++){const x=(i-3)*2.8,z=-20.4;box(regionalDecor,1.0,.62,.75,matt(themeDate.season==='winter'?0xd4c59f:0xc2a85f),x,.32,z);}

     for(const side of [-1,1])for(let i=0;i<17;i++){const col=themeDate.season==='winter'?(i%2?0xcbd1c4:0xd9ded0):(i%2?0xa78a46:0xdcba63);box(regionalDecor,4.7,.032,.60,matt(col),side*12.3,.024,-3.3+i*.68);}
     if(theme==='south'&&themeDate.season!=='winter')for(let i=0;i<30;i++){const x=-13.6+i%5*.42,z=1.6+Math.floor(i/5)*.62;cyl(regionalDecor,.026,.037,.66,paint.darkGreen,x,.33,z,6);ball(regionalDecor,.19,paint.gold,x,.71,z,1,1,.62);ball(regionalDecor,.075,paint.darkWood,x,.71,z+.10,1,1,.5);}
   }
   if(theme==='capital'){
     // The capital uses the same continuous public road and farm driveway.
     for(const [x,z,w,h] of [[-13.5,-11.8,2.8,3.4],[-8,-12,3,4.2],[-3.4,-12,2.9,4.2],[2.5,-12,3.4,5.2],[7.5,-12,2.6,3.8],[13,-11.9,3.1,5.1]]){
       const o=group(regionalDecor,x,0,z);box(o,w,h,2.5,paint.white,0,h/2,0);box(o,w+.2,.14,2.7,paint.orange,0,h+.08,0);for(let r=0;r<4;r++)for(let col=0;col<4;col++)box(o,w*.15,.48,.055,paint.glass,-w*.36+col*w*.24,.65+r*.72,1.28);if(x===2.5)textPlane(o,'TIAN HQ',2.4,.45,0,h-.3,1.3);
     }
   }
   // Additional outer framing is varied by city, not covering the working farm.
   buildLandscape(city);for(let i=0;i<19;i++){const angle=i*2.399+city.index*.27,r=14+(i%4)*2.1,x=Math.cos(angle)*r,z=Math.sin(angle)*r+2;if((theme==='volga'||theme==='north')&&x<-7.5&&x>-14||!villageClearance(city,x,z,1.1))continue;if(['forest','siberia','north','ural','volga'].includes(theme)){pine(regionalDecor,x,z,2.1+(i%4)*.43);}else{const m=ball(regionalDecor,1,matt(themeForCity(city)?.rock||0xb6b9a3),x,-.21,z,1.7+(i%2)*.6,.59,1.35);m.castShadow=false;}}
   // More woodland at the perimeter, kept outside every usable farm plot,
   // river and bridge. Use the same meshes and materials as the main pines.
   for(const [x,z,h] of outerForest(city,placedTrees,['forest','north','siberia','ural'].includes(theme)?23:42))pine(regionalDecor,x,z,h,themeDate.season==='winter');
   for(let i=0;i<20;i++){const row=Math.floor(i/10),x=-16+(i%10)*3.65+Math.sin(i*2.7+city.index)*.75,z=-25-row*5.7+Math.sin(i*1.5)*1.1;pine(regionalDecor,x,z,2.7+(i%4)*.36,themeDate.season==='winter');}
   buildDistantForest(city);baseSkyPalette=[...scene.userData.groundPalette];


 }

 function gardenPlot(parent,index,plot,now){
   const x=1.05+(index%3)*1.72,z=9.0+Math.floor(index/3)*1.75,g=group(parent,x,0,z);box(g,1.58,.13,1.58,paint.wood,0,.065,0);box(g,1.45,.045,1.45,matt(0x805a43),0,.143,0);
   for(let j=0;j<4;j++)box(g,1.35,.025,.09,matt(0xa6724b),0,.171,-.52+j*.35);
   if(plot.crop){const c=crops[plot.crop],growth=clamp(1-(plot.until-now)/(c.seconds*1000),.12,1),height=.12+growth*.49;
     for(let row=0;row<3;row++)for(let col=0;col<4;col++){const xx=-.5+col*.34,zz=-.48+row*.48;const green=matt(plot.crop==='grain'&&growth>.75?0xc99c42:0x5e984c);cyl(g,.025,.028,height,green,xx,.18+height/2,zz,5);
       if(plot.crop==='grain')ball(g,.10*growth,matt(growth>.75?0xf0c95d:0x8abc60),xx,.2+height,zz,.52,1.7,.62);
       else for(let j=0;j<3;j++){const a=j*Math.PI*2/3;ball(g,.09*growth,matt(growth>.8?0x72a765:0x91bd65),xx+Math.cos(a)*.075,.18+height,zz+Math.sin(a)*.075,1,.65,1);}}
   }
   g.userData.action='plot:'+index;return g;
 }
 function feedMill(parent,level){const g=group(parent,-.45,0,8.5);box(g,1.45,.13,1.3,paint.trim,0,.07,0);box(g,1.05,1.32,.96,paint.wood,0,.72,0);roof(g,1.25,1.16,1.44,.36,paint.roof,1);cyl(g,.35,.3,.85,paint.steel,.76,.62,0,12);cyl(g,0,.39,.33,paint.steel,.76,1.22,0,12);box(g,.48,.42,.49,paint.gold,-.24,.39,.62);for(let i=0;i<level;i++)ball(g,.13,paint.gold,-.5+i*.25,.19,.81,1,.9,.72);g.userData.action='mixer';return g;}
 function roadside(parent){const g=group(parent,bounds.right-.67,0,bounds.front+.80);box(g,1.32,.19,.74,paint.wood,0,.67,0);for(const x of [-.61,.61])for(const z of [-.31,.31])box(g,.10,1.40,.10,paint.darkWood,x,.70,z);box(g,1.48,.13,.98,paint.orange,0,1.45,0);for(let i=0;i<5;i++)box(g,.14,.12,.95,i%2?paint.orange:paint.trim,-.58+i*.29,1.52,0);for(let i=0;i<3;i++){cyl(g,.12,.12,.27,paint.white,-.40+i*.36,.90,.05,12);cyl(g,.075,.075,.05,paint.steel,-.40+i*.36,1.06,.05,12);}g.userData.action='market';return g;}
 function updatePlay(s){const sig=s.levels.cow+':'+s.levels.pen+':'+cityIndex(s);if(sig===playSig)return;playSig=sig;
   while(playObjects.children.length){const o=playObjects.children[0];playObjects.remove(o);o.traverse(v=>{if(v.geometry)v.geometry.dispose();});}playTargets.length=0;// The retail stall was retired; milk sells from the main HUD.
 }
 function update(s){
   const city=activeCity(s);const today=seasonalTheme();rebuildPen(s);updatePlay(s);themeDate=today;const seasonKey=city.id+':'+today.key;if(regionKey!==seasonKey){regionKey=seasonKey;regionScene(city);sig='';frameKey='';fixedFrame=null;frameTarget=null;frameRadius=null;manualView=null;cinematic=null;gateOpen=0;setPenGate(penGate,0);machineCycle=null;machineAgain=false;for(const w of assistants)scene.remove(w.root);assistants=[];fillPending={feed:false,water:false};fillVisual={feed:ensureProduction(s).feed,water:ensureProduction(s).water};if(worker){scene.remove(worker.root);worker=null;}if(careWorker){scene.remove(careWorker.root);careWorker=null;}careJob=null;careAgain=false;ship=null;workerQueue=[];previousTaps=null;previousCare=null;shipQueued=null;}else if($('season-badge'))$('season-badge').textContent=(today.event==='new-year'?'❄  ':today.event?'✿  ':'')+today.title;
   updateVisitor(s,city);updateClient(s);updateTruck(s);pickupView.update(s,city);updateSpecialist(s,city);const processorStage=processingStage(s),l=s.levels,plan=developmentPlan(l,bounds,processorStage);
   const key=JSON.stringify([city.id,s.economy!==2,l.cow,cowAppearance(l.cow,city.index),bounds.width,bounds.depth,Boolean(l.barn),barnAppearance(l.barn,city.index),...['milker','cooler','lab'].flatMap(id=>[Boolean(l[id]),objectStage(id,l[id],city.index)]),l.territory,plan.grade,plan.complex.key,!!s.life?.cities?.[city.id]?.mastered])+':territory-paid:'+landscapeDevelopment(s).paid;if(sig!==key){
    sig=key;renderer.shadowMap.needsUpdate=true;while(buildings.children.length){const o=buildings.children[0];buildings.remove(o);o.traverse(v=>{if(v.geometry)v.geometry.dispose();});}
    targets.splice(2);
    const l=s.levels,old=s.economy!==2;pen.visible=old||l.cow>0;feed.visible=water.visible=pen.visible;roads.visible=old||l.barn>0;milkPath.visible=old||l.milker>0;coolPath.visible=old||l.cooler>0;labPath.visible=old||l.lab>0;const end=l.lab?farmPlan.lab.x+.56:l.cooler?farmPlan.cooler.x+.56:l.milker?1.15:1.15;lane.position.x=(end+farmPlan.barn.x-.56)/2;lane.scale.x=(end-farmPlan.barn.x+.56)/13.1;
    if(old||l.barn>0){targets.push(barn(buildings,barnAppearance(l.barn??l.cow,city.index)));softShadow(buildings,farmPlan.barn.x,farmPlan.barn.z,2.4,1.95);}
    if(old||l.cooler>0){targets.push(facility(buildings,farmPlan.cooler.x,farmPlan.cooler.z,makeStorage,l.cooler,city.index));softShadow(buildings,farmPlan.cooler.x,farmPlan.cooler.z,1.4,.85);}
    if(old||l.lab>0){targets.push(facility(buildings,farmPlan.lab.x,farmPlan.lab.z,makeLaboratory,l.lab,city.index));softShadow(buildings,farmPlan.lab.x,farmPlan.lab.z,1.4,1.2);}
    if(old||l.milker>0)targets.push(facility(buildings,farmPlan.milker.x,farmPlan.milker.z,makeMilker,l.milker,city.index));
    const devKey=[city.id,today.key,plan.grade,plan.complex.key,bounds.width,bounds.depth,Boolean(l.cow)].join(':');if(plan.grade!==villageGrade){disposeDecor(village?.root);villageGrade=plan.grade;village=makeVillage(scene,city,today.season==='winter',villageGrade);}
    const wildlifeSig=[city.id,today.key,bounds.width,bounds.depth].join(':');if(wildlifeKey!==wildlifeSig){wildlifeKey=wildlifeSig;disposeDecor(wildlife?.root);const paths=wildlifePaths(city,bounds,placedTrees,dryTreePosition);wildlife=makeWildlife(scene,paths,today.season==='winter');}if(devKey!==growthKey){growthKey=devKey;disposeDecor(growth?.root);growth=makeDevelopment(scene,l,bounds,today.season==='winter');disposeDecor(productionComplex?.root);productionComplex=makeComplex(scene,l,bounds,city,today.season==='winter',processorStage);}
    if(productionComplex)targets.push(...productionComplex.targets);decorateFarm(l);prepareNightScene();
    const stage=cowAppearance(l.cow,city.index),n=Math.min(9,s.levels.cow+(s.economy===2?0:1));updateHerd(n,stage,city.id,!!s.life?.cities?.[city.id]?.mastered);
   }
   const p=ensureProduction(s);
   const staffStage=staffAppearance(s.levels.staff,city.index),team=staffMembers(staffStage),careMember=team.length>1?1:0;
   function replaceWorker(old,role,member,home){const w=makeWorker(scene,staffStage,role,member);if(old){w.root.position.copy(old.root.position);w.root.rotation.copy(old.root.rotation);w.can.visible=old.can.visible;w.hay.visible=old.hay.visible;w.bucket.visible=old.bucket.visible;scene.remove(old.root);}else w.root.position.set(...home);softShadow(w.root,0,0,.22,.28);return w;}
   if(s.levels.staff>0&&(!worker||worker.stage!==staffStage)){worker=replaceWorker(worker,'worker',0,[farmPlan.barn.x,0,farmPlan.barn.front]);}
   if(s.levels.staff<1&&worker){scene.remove(worker.root);worker=null;ship=null;workerQueue=[];}
   if(s.levels.care>0&&worker&&(!careWorker||careWorker.stage!==staffStage||careWorker.member!==careMember)){careWorker=replaceWorker(careWorker,'care',careMember,[farmPlan.barn.x-1.10,0,.35]);}
   if((s.levels.care<1||!worker)&&careWorker){scene.remove(careWorker.root);careWorker=null;careJob=null;careAgain=false;fillPending={feed:false,water:false};}
   const members=s.levels.staff>0?team.map((c,i)=>({c,i})).slice(1).filter(({i})=>!(careWorker&&i===careMember)):[];
   if(assistants.map(w=>w.stage+':'+w.member).join(',')!==members.map(({i})=>staffStage+':'+i).join(',')){for(const w of assistants)scene.remove(w.root);assistants=[];for(const {c,i} of members){const w=makeWorker(scene,staffStage,'assistant',i),where=c.lab&&s.levels.lab>0?[farmPlan.lab.x+1.25,0,farmPlan.lab.front+.35]:[-3.85+(i-1)*.75,0,-.52];w.root.position.set(...where);w.root.rotation.y=.6;softShadow(w.root,0,0,.24,.31);assistants.push(w);}}
   if(worker&&previousTaps!==null&&s.taps>previousTaps&&s.levels.milker>0)animateShipment('milk');
   if(careWorker&&previousCare!==null&&(p.careEvents||0)>previousCare){for(const k of ['feed','water'])if(p[k]>lastFill[k])fillPending[k]=true;startCareJob();startMachineCycle();}lastFill={feed:p.feed,water:p.water};
   previousTaps=s.taps;previousCare=p.careEvents||0;
   if(s.levels.staff>0&&s.levels.cooler>0&&p.cooling>0&&previousCooling<=0)animateShipment('cooling');
   if(s.levels.staff>0&&s.levels.lab>0&&p.cooled<previousCooled&&p.lab)animateShipment('lab');
   previousRaw=p.raw;previousCooled=p.cooled;previousCooling=p.cooling;
   const goal=needsManualCheck(s)?'lab':p.feed<30?'feed':p.water<30?'water':'';
   labels.querySelectorAll('button').forEach(b=>{b.classList.toggle('goal',b.dataset.worldAction===goal);const id=b.dataset.worldAction;b.dataset.unbuilt=String(s.economy===2&&(id==='barn'?s.levels.barn===0:id==='cooling'?s.levels.cooler===0:id==='lab'?s.levels.lab===0:s.levels.cow===0));});
   $('scene-task').textContent=s.levels.cow===0?'Купи первую корову':needsManualCheck(s)?'Лаборатория ждёт игрока':saleQuote(s).total>0?'Молоко готово к продаже':p.lab?'Проверка 4Sensor · '+(p.lab.left>0?'анализ':'партия'):p.cooling>0?'Автоматическое охлаждение':p.feed<30?'Наполни кормушку':p.water<30?'Наполни поилку':s.milk>0?'Готовую партию можно продать':canMilk(s)?'Коровник готов к дойке':'Стадо отдыхает';
 }
 function animateShipment(to){
   if(!worker||getState().levels.staff<1)return;
   if(ship){if(!workerQueue.includes(to)&&ship.kind!==to)workerQueue.push(to);return;}
   const point=(x,z)=>new T.Vector3(x,0,z),home=point(farmPlan.barn.x,farmPlan.barn.front),gate=point(1.15,bounds.back-.40),aisle=point(1.15,.35);
   const from=worker.root.position.clone(),out=(points)=>points.map(([x,z])=>point(x,z));
   let way=[],cow=null,original=null;
   const push=(p,mode='walk',carry=false,lead=false,wait=0)=>way.push({p,mode,carry,lead,wait});
   if(to==='milk'&&cows.length){
     const g=gatePositions(bounds),inside=point(...g.inside);
     const ordered=[...cows].sort((a,b)=>a.root.position.distanceTo(inside)-b.root.position.distanceTo(inside));cow=ordered[0];
     for(const candidate of ordered){const cp=candidate.root.position,others=cows.filter(o=>o!==candidate).map(o=>calfFootprint(o.root.position.x,o.root.position.z,o.root.rotation.y,o.root.scale.x));if(findPenRoute(calfFootprint(cp.x,cp.z,candidate.root.rotation.y,candidate.root.scale.x),others,{x:inside.x,z:inside.z},bounds)){cow=candidate;break;}}
     original=cow.root.position.clone();cow.goal=null;cow.wait=1000;
     for(const other of cows.filter(c=>c!==cow)){if(other.root.position.distanceTo(inside)<2.0||other.goal&&other.goal.distanceTo(inside)<2.0){other.goal=wanderGoal(other,true);other.wait=other.goal?0:2.2;}}
     const stops=milkerWorkPoints(getState().levels.milker,cityIndex(getState()));
     way=milkChoreography(bounds,[original.x,original.z],stops,[home.x,home.z]).map(st=>({...st,p:point(...st.p),cowTarget:st.cowTarget?point(...st.cowTarget):null}));
   }else{
     const route=to==='cooling'&&getState().levels.milker>0?out([[-.55,farmPlan.milker.front],[-.55,.35],[3.85,.35],[3.85,farmPlan.cooler.front]]):out(workerRoute(to));if(to==='lab'){push(point(farmPlan.barn.x,.35));push(point(-.65,.35));push(point(3.85,.35));}else if(getState().levels.milker>0){push(point(farmPlan.barn.x,.35));push(point(-.65,.35));push(point(-.55,.35));push(point(-.55,farmPlan.milker.front));}
     for(const [i,pt] of route.entries())push(pt,'walk',to==='cooling'||i>0);push(route.at(-1),'drop',true,false,.6);
     for(const pt of route.slice(0,-1).reverse())push(pt,'walk',false);
     if(to==='lab'){push(point(3.85,.35));push(point(-.65,.35));}else if(getState().levels.milker>0){push(point(-.55,.35));push(point(-.65,.35));}push(point(farmPlan.barn.x,.35));push(home);
   }
   ship={kind:to,worker,way,index:0,t:0,cow,original,hold:0,gateDesired:false,route:null,routeFor:-1,replan:0,blocked:0,stepTime:0};
 }
 function finishJob(){if(ship?.kind==='care'){fillPending.feed=false;fillPending.water=false;}if(ship?.cow){ship.cow.goal=null;ship.cow.wait=1.5;play(ship.cow,'Idle');}ship=null;gateOpen=0;setPenGate(penGate,0);if(worker){worker.can.visible=false;worker.hay.visible=false;worker.bucket.visible=false;animateWorker(worker,0);worker.arms[0].rotation.x=0;worker.arms[1].rotation.x=0;worker.body.position.y=0;}if(workerQueue.length)animateShipment(workerQueue.shift());}
 // The automatic care upgrade hires a dedicated farmhand. Milk dispatch and
 // milking can no longer delay the visible feed/water routine.
 function startMachineCycle(){const stage=careAppearance(getState().levels.care,cityIndex(getState()));if(stage<1)return;if(machineCycle){machineAgain=true;return;}machineCycle={kinds:stage>=2?['feed','water']:['feed'],i:0,t:0,announced:false};}
 function frameMachine(dt){if(!machineCycle)return;const m=machineCycle,k=m.kinds[m.i];if(!k){machineCycle=null;if(machineAgain){machineAgain=false;startMachineCycle();}return;}const obj=k==='feed'?feedMachine:waterMachine;if(!obj){fillPending[k]=false;m.i++;m.t=0;m.announced=false;return;}if(!m.announced){m.announced=true;fillPending[k]=false;onSound?.(k);}m.t+=dt;if(obj.userData.brush)obj.userData.brush.rotation.y+=dt*6;if(m.t>=1.15){m.i++;m.t=0;m.announced=false;}}
 function startCareJob(){if(!careWorker)return;if(careJob){careAgain=true;return;}const point=(x,z)=>new T.Vector3(x,0,z),home=point(farmPlan.barn.x-1.10,.35),outside=point(1.15,.35),hay=point(bounds.left+.89,bounds.back-.28),drink=point(bounds.right-.89,bounds.back-.28),stage=careAppearance(getState().levels.care,cityIndex(getState()));let way;
 if(stage===0)way=[{p:point(hay.x,.35),carry:'feed'},{p:hay,carry:'feed'},{p:hay,carry:'feed',fill:'feed'},{p:outside,carry:'water'},{p:point(drink.x,.35),carry:'water'},{p:drink,carry:'water'},{p:drink,carry:'water',fill:'water'},{p:point(drink.x,.35)},{p:home}];
 else if(stage===1)way=[{p:outside,carry:'water'},{p:point(drink.x,.35),carry:'water'},{p:drink,carry:'water'},{p:drink,carry:'water',fill:'water'},{p:point(drink.x,.35)},{p:home}];
 else way=[{p:point(hay.x,.35)},{p:hay},{p:hay,inspect:true},{p:outside},{p:drink},{p:drink,inspect:true},{p:point(drink.x,.35)},{p:home}];
 careJob={i:0,t:0,hold:0,way};}
 function frameCare(dt){if(!careJob||!careWorker)return;const job=careJob,w=careWorker,step=job.way[job.i];if(!step){careJob=null;w.hay.visible=w.bucket.visible=false;animateWorker(w,0);w.arms[1].rotation.x=0;if(!machineCycle)fillPending.feed=fillPending.water=false;if(careAgain){careAgain=false;startCareJob();}return;}job.t+=dt;w.hay.visible=step.carry==='feed';w.bucket.visible=step.carry==='water';const v=step.p.clone().sub(w.root.position),d=v.length();if(d>.025){movePerson(w,step.p,dt,1.52,0.025);return;}if(step.fill||step.inspect){if(!job.hold){job.hold=1.15;if(step.fill){fillPending[step.fill]=false;onSound?.(step.fill);}}job.hold=Math.max(0,job.hold-dt);w.root.rotation.y=0;animateWorker(w,0);w.arms[1].rotation.x=-1.05+Math.sin(job.t*9)*.13;w.arms[0].rotation.x=-.5;w.body.position.y=-.04;if(job.hold>0)return;}job.i++;job.hold=0;}
 const refillFX=group(scene),fillDrops=[];for(let i=0;i<14;i++){const m=ball(refillFX,.045,paint.water,0,0,0,.62,1.3,.62);m.visible=false;fillDrops.push(m);}
 function renderRefill(){const machineKind=machineCycle?.announced?machineCycle.kinds[machineCycle.i]:null,step=careJob?.way[careJob.i],kind=machineKind||step?.fill,active=kind&&(machineKind||careJob.hold>0&&careWorker);if(!active){for(const m of fillDrops)m.visible=false;return;}
  const vessel=kind==='water'?water:feed,obj=kind==='water'?waterMachine:feedMachine;let from;if(machineKind&&obj){from=obj.localToWorld(obj.userData.outlet.clone());}else{from=(careWorker.hands?.[1]||careWorker.arms[1]).getWorldPosition(new T.Vector3());from.y-=.20;}const model=kind==='feed'?feedModel:waterModel;const dest=model?.userData.fillTarget?model.localToWorld(model.userData.fillTarget.clone()):vessel.position.clone();if(!model?.userData.fillTarget)dest.y=.24+(fillVisual[kind]/100)*.18;for(let i=0;i<fillDrops.length;i++){const m=fillDrops[i],t=((machineKind?machineCycle.t:careJob.t)*2.7+i/fillDrops.length)%1;m.visible=true;m.material=kind==='water'?paint.water:paint.gold;m.position.copy(from).lerp(dest,t);m.position.y+=Math.sin(t*Math.PI)*.11;m.position.x+=Math.sin(i*3.1+t*10)*.075*t;m.position.z+=Math.cos(i*2.7)*.09*t;m.scale.set(kind==='water'?.50:1,kind==='water'?1.5:.4,kind==='water'?.50:1);}}
 function movePerson(w,target,dt,speed=1.52,stop=.035){const root=w.root,delta=target.clone().sub(root.position),d=delta.length();if(d<=stop){walkWorker(w,dt,0);return true;}const angle=Math.atan2(delta.x,delta.z),diff=Math.atan2(Math.sin(angle-root.rotation.y),Math.cos(angle-root.rotation.y));root.rotation.y+=T.MathUtils.clamp(diff,-dt*5.2,dt*5.2);const align=Math.max(.15,Math.cos(diff)),take=Math.min(d,dt*speed*align);root.position.addScaledVector(delta.normalize(),take);walkWorker(w,dt,take);return d-take<=stop;}
 function frameJob(dt){
   const desired=ship?.gateDesired?1:0;gateOpen+=T.MathUtils.clamp(desired-gateOpen,-dt*1.6,dt*1.6);setPenGate(penGate,gateOpen);host.dataset.penGate=gateOpen>.98?'open':gateOpen<.02?'closed':'moving';host.dataset.milkPhase=ship?.kind==='milk'?String(ship.index)+':'+(ship.way[ship.index]?.mode||'end'):'idle';
   if(!ship||!worker)return;const job=ship,step=job.way[job.index];if(!step){finishJob();return;}job.t+=dt;job.stepTime+=dt;
   worker.can.visible=!!(step.carry&&step.mode!=='drop');worker.hay.visible=false;worker.bucket.visible=false;
   const paired=!!(step.cowTarget&&job.cow),cow=job.cow;
   let cowReady=!paired,personReady=false;
   if(paired){
     const cp=cow.root.position,final=step.cowTarget,dist=cp.distanceTo(final);
     if(dist<=.13){cowReady=true;play(cow,'Idle');job.route=null;job.blocked=0;}
     else{
      const current=calfFootprint(cp.x,cp.z,cow.root.rotation.y,cow.root.scale.x),others=cows.filter(o=>o!==cow).map(o=>calfFootprint(o.root.position.x,o.root.position.z,o.root.rotation.y,o.root.scale.x));
      if(job.routeFor!==job.index){job.routeFor=job.index;job.route=null;job.replan=0;job.blocked=0;}
      if(step.inside&&(!job.route||job.blocked>.65)&&job.t>=job.replan){job.route=findPenRoute(current,others,{x:final.x,z:final.z},bounds);job.replan=job.t+1.20;}
      while(job.route?.length>1&&Math.hypot(cp.x-job.route[0].x,cp.z-job.route[0].z)<.18)job.route.shift();
      const target=job.route?.[0]||final,n=chooseLedStep(current,others,target,dt,step.inside?bounds:null);
      if(n){const moved=Math.hypot(n.x-current.x,n.z-current.z);cp.set(n.x,0,n.z);cow.root.rotation.y=n.angle;play(cow,moved>.0008?'Walk':'Idle');if(moved>.0008)job.blocked=0;else job.blocked+=dt;}
      else {play(cow,'Idle');job.blocked+=dt;}
      if(job.blocked>.7&&job.t>=(job.yieldAt||0)){job.yieldAt=job.t+1.7;for(const o of cows.filter(o=>o!==cow&&o.root.position.distanceTo(cp)<2.6)){if(!o.goal||o.stall>0){o.goal=wanderGoal(o,true);o.wait=o.goal?0:2.0;}}}
      // If the original return spot was occupied while the cow was out,
      // release it at a different genuinely clear location within the paddock.
      if(step.mode==='return'&&job.blocked>4&&job.t>=(job.returnAt||0)){job.returnAt=job.t+2;const alternative=wanderGoal(cow,true);if(alternative){step.cowTarget.copy(alternative);step.p.copy(alternative).add(new T.Vector3(.55,0,.25));job.route=null;job.blocked=0;}}
     }
   }
   const d=worker.root.position.distanceTo(step.p);
   // Lead the animal at walking speed, never leave it behind during a pair step.
   if(paired&&!cowReady&&worker.root.position.distanceTo(cow.root.position)>2.0&&d>.08)walkWorker(worker,dt,0);
   else personReady=movePerson(worker,step.p,dt,paired?1.12:1.55);
   if(!personReady||!cowReady)return;
   if(step.gate!==undefined){const turn=Math.atan2(Math.sin(-worker.root.rotation.y),Math.cos(-worker.root.rotation.y));worker.root.rotation.y+=T.MathUtils.clamp(turn,-dt*4,dt*4);worker.arms[1].rotation.x=-.93;worker.elbows[1].rotation.x=-.29;if(Math.abs(turn)>.25)return;job.gateDesired=!!step.gate;if(Math.abs(gateOpen-(job.gateDesired?1:0))>.04)return;}
   if(step.wait){if(!job.holdStarted){job.holdStarted=true;job.hold=step.wait;}job.hold=Math.max(0,job.hold-dt);walkWorker(worker,dt,0);if(step.mode==='milk-hold'){worker.arms[0].rotation.x=-.60+Math.sin(job.t*8)*.21;worker.elbows[0].rotation.x=-.45;worker.body.position.y=-.065;}if(job.hold>0)return;}
   if(step.mode==='return'&&job.cow){job.cow.wait=3.0;job.cow.goal=null;play(job.cow,'Idle');job.cow=null;}
   job.index++;job.hold=0;job.holdStarted=false;job.stepTime=0;job.blocked=0;job.route=null;if(job.index>=job.way.length)finishJob();
 }
 function interact(kind){
   const result=onAction(kind);
   if(result&&(kind==='feed'||kind==='water')){selectedCare=kind;careUntil=performance.now()+4500;const x=kind==='feed'?bounds.left+.89:bounds.right-.89,target=new T.Vector3(x,0,bounds.back+1.80);const candidates=cows.filter(c=>c!==ship?.cow).sort((a,b)=>a.root.position.distanceTo(target)-b.root.position.distanceTo(target));for(const c of candidates.slice(0,1)){c.goal=target;c.wait=0;} }

 }
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 const pointers=new Map();let pinch=null;
 function viewState(){if(!fixedFrame)return null;return manualView||{x:fixedFrame.target[0],z:fixedFrame.target[2],zoom:defaultFarmZoom(camera.aspect)};}
 function setView(v){if(!fixedFrame||sceneMode==='inside'||cinematic||!v)return;manualView=clampFarmView(fixedFrame,bounds,camera.aspect,v);}
 function panView(dx,dy){const v=viewState();if(!v)return;const r=fixedFrame.radius*v.zoom,pixel=2*r*Math.tan(35*Math.PI/360)/Math.max(1,host.clientHeight),theta=fixedFrame.theta;setView({...v,x:v.x-dx*pixel*Math.cos(theta)-dy*pixel*Math.sin(theta)/.67,z:v.z+dx*pixel*Math.sin(theta)-dy*pixel*Math.cos(theta)/.67});}
 function zoomView(factor){const v=viewState();if(v)setView({...v,zoom:v.zoom*factor});}
 // No floating camera controls. Existing drag, wheel and pinch gestures remain.
 renderer.domElement.addEventListener('dblclick',e=>{if(sceneMode!=='inside'&&!cinematic){e.preventDefault();manualView=null;}});
 document.addEventListener('keydown',e=>{if(e.key==='Home'&&sceneMode!=='inside'&&!document.querySelector('dialog[open]')&&!$('panel-farm').hidden){e.preventDefault();manualView=null;}});
 renderer.domElement.addEventListener('wheel',e=>{if(sceneMode==='inside')return;e.preventDefault();zoomView(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0025));},{passive:false});
 renderer.domElement.addEventListener('pointerdown',e=>{if(sceneMode==='inside'||cinematic)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});renderer.domElement.setPointerCapture(e.pointerId);if(pointers.size===1){drag={x:e.clientX,y:e.clientY,moved:false};pinch=null;}else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={distance:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(drag)drag.moved=true;}});
 renderer.domElement.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>=2&&pinch){const [a,b]=[...pointers.values()],d=Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)),x=(a.x+b.x)/2,y=(a.y+b.y)/2;panView(x-pinch.x,y-pinch.y);zoomView(pinch.distance/d);pinch={distance:d,x,y};return;}if(drag){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;if(drag.moved)panView(e.clientX-old.x,e.clientY-old.y);}});
 function endPointer(e,cancel=false){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(pointers.size){pinch=null;if(drag)drag.moved=true;return;}const was=drag;drag=null;pinch=null;if(cancel||!was||was.moved||sceneMode==='inside'||cinematic)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const objects=[...targets.filter(o=>o.visible),...(festivalVisitor.visible?[festivalVisitor]:[]),...(specialist?.root.visible?[specialist.root]:[]),...(clientCar?.root.visible?[clientCar.root]:[]),...(truck?.root.visible?[truck.root]:[]),...(pickupView.vehicleRoot?[pickupView.vehicleRoot]:[]),...(wildlife?.root.visible?[wildlife.root]:[]),...playTargets,...cows.map(c=>c.root)];for(const hit of ray.intersectObjects(objects,true)){let obj=hit.object;while(obj&&!obj.userData.action)obj=obj.parent;if(obj?.userData.action){let kind=obj.userData.action;if($('farm-scene').classList.contains('photo-mode')){if(kind==='cow')kind=obj.userData.rareCow?'photo:rare-cow':'photo:cow';else if(kind==='festival')kind='photo:santa';if(!kind.startsWith('photo:'))continue;}interact(kind);break;}}}
 renderer.domElement.addEventListener('pointerup',e=>endPointer(e));renderer.domElement.addEventListener('pointercancel',e=>endPointer(e,true));renderer.domElement.addEventListener('lostpointercapture',e=>endPointer(e,true));
 function reveal(id,duration=2950){let selected=[];if(id==='development')selected=[pen,buildings,...(growth?[growth.root]:[]),...(productionComplex?[productionComplex.root]:[])];else if(id==='processing'&&productionComplex?.targets.length)selected=productionComplex.targets.filter(o=>o.userData.action==='processing');else if(id==='board-pickup'&&pickupView.vehicleRoot)selected=[pickupView.vehicleRoot,...(pickupView.workerRoot?[pickupView.workerRoot]:[])];else if(id==='contract'&&clientCar?.root.visible)selected=[clientCar.root];else if(id==='festival'&&festivalVisitor.visible)selected=[festivalVisitor];else if(id==='cow'&&cows.length)selected=[(cows.find(c=>c!==ship?.cow)||cows[0]).root];else if(id==='pen')selected=[pen];else if(id==='feeder')selected=[feed];else if(id==='drinker')selected=[water];else if(id==='staff'&&worker)selected=[worker.root,...assistants.map(w=>w.root).filter(o=>o.position.distanceTo(worker.root.position)<3.0),...(careWorker&&careWorker.root.position.distanceTo(worker.root.position)<3?[careWorker.root]:[])];else if(id==='care'){
 const stage=careAppearance(getState().levels.care,cityIndex(getState()));
 if(stage===0&&careWorker){
   // Show the actual new caretaker next to the trough, doing the first feeding, not beside the barn.
   const point=(x,z)=>new T.Vector3(x,0,z),hay=point(bounds.left+.89,bounds.back-.28),drink=point(bounds.right-.89,bounds.back-.28),home=point(farmPlan.barn.x-1.10,.35);
   careWorker.root.position.copy(hay);careWorker.root.rotation.y=0;careWorker.hay.visible=true;careWorker.bucket.visible=false;
   careJob={i:0,t:0,hold:0,way:[{p:hay,carry:'feed',fill:'feed'},{p:point(hay.x,.35)},{p:point(drink.x,.35),carry:'water'},{p:drink,carry:'water'},{p:drink,carry:'water',fill:'water'},{p:point(drink.x,.35)},{p:home}]};
   selected=[feed,careWorker.root];
 }else{selected=stage>=2&&waterMachine?[feed,water]:[feed];if(!machineCycle)startMachineCycle();}
}else {const key=id==='cooler'?'storage':id;selected=buildings.children.filter(o=>o.userData.asset===key);if(id==='territory'){selected=selected.map(o=>o.userData.garden||o);if(!selected.length)selected=[pen,buildings];}}if(!selected.length)return false;const b=new T.Box3();for(const obj of selected)b.expandByObject(obj);if(b.isEmpty())return false;const center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());const ratio=Math.max(.31,host.clientWidth/Math.max(1,host.clientHeight));const horizontal=Math.abs(Math.cos(.36))*size.x+Math.abs(Math.sin(.36))*size.z;const radius=Math.max(id==='cow'?3.45:5.1,horizontal/(2*Math.tan(35*Math.PI/360)*ratio*.78),size.y/(2*Math.tan(35*Math.PI/360)*.55),size.z*1.35);cinematic={target:center,radius,wide:id==='development',until:performance.now()+duration,track:['cow','staff','festival','contract','board-pickup'].includes(id)?selected:null};return true;}
 function cancelReveal(){cinematic=null;}
 let lastShadow=0;
 function frame(now){
   if(renderFailed)return;requestAnimationFrame(frame);const dt=Math.min(.18,Math.max(0,(now-last)/1000));last=now;
   if(document.hidden||$('panel-farm').hidden||host.hidden||$('rank-dialog')?.open||(firstFrame&&document.querySelector('dialog[open]')))return;
   if(sceneMode==='inside'){const size=resizeCanvas(budget.cap);if(!size)return;drawInterior(getState(),size.width,size.height,now);return;}
   if(cows.length<desiredCowCount&&now>nextSpawn){nextSpawn=now+650;addCow(cows.length,cowStage,cowSpawnPoints(desiredCowCount,bounds));}
   for(const c of cows){
     if(ship?.cow===c)continue;
     if(c.goal){const current=calfFootprint(c.root.position.x,c.root.position.z,c.root.rotation.y,c.root.scale.x),others=cows.filter(o=>o!==c).map(o=>calfFootprint(o.root.position.x,o.root.position.z,o.root.rotation.y,o.root.scale.x));const next=chooseStep(current,others,c.goal,dt,bounds);
       if(next){const moved=Math.hypot(next.x-current.x,next.z-current.z);c.root.position.set(next.x,0,next.z);c.root.rotation.y=next.angle;c.stall=moved<.0005?(c.stall||0)+dt:0;play(c,moved>.0005?'Walk':'Idle');if(c.stall>2.0){c.goal=null;c.wait=3.2+seeded()*3.0;c.stall=0;}}
       else{c.goal=null;c.wait=2.8+seeded()*3.5;play(c,selectedCare&&now<careUntil?'Eating':'Idle');}}
     else{c.wait-=dt;if(c.wait<=0){if(cows.filter(o=>o!==c&&o!==ship?.cow&&o.goal).length<2&&seeded()<.72){c.goal=wanderGoal(c);if(c.goal)play(c,'Idle');else{c.wait=2.8+seeded()*2.5;play(c,'Idle');}}else{c.wait=2.0+seeded()*3.2;play(c,'Eating');}}}animateCalf(c,dt);
   }
   village?.tick(now*.001,1-(scene.userData.daylight??1),[truck?.root,clientCar?.root,pickupView.vehicleRoot]);wildlife?.tick(now*.001);const visualState=getState(),visualRow=visualState.processing?.cities?.[visualState.network?.active||'kirov'];productionComplex?.tick(Date.now(),visualRow?.job,visualRow?.stock);for(let i=0;i<swayTrees.length;i++)swayTrees[i].rotation.z=Math.sin(now*.0014+i*1.7)*.010;
   frameVisitor(dt);frameClient(dt);frameTruck();pickupView.frame(dt);frameSpecialist(dt);frameJob(dt);if(ship?.cow)animateCalf(ship.cow,dt);const gateModel=buildings.children.find(o=>o.userData.asset==='milker')?.userData.gate;if(gateModel){const goal=ship?.kind==='milk'?Math.PI/2:0;gateModel.rotation.y+=(goal-gateModel.rotation.y)*Math.min(1,dt*4);}frameCare(dt);if(worker&&!ship)walkWorker(worker,dt,0);if(careWorker&&!careJob)walkWorker(careWorker,dt,0);frameMachine(dt);renderRefill();for(const w of assistants){w.body.position.y=Math.sin(now*.0015+w.root.position.x)*.007;w.head.rotation.y=Math.sin(now*.0008+w.root.position.x)*.09;}const prod=ensureProduction(getState());for(const [k,obj] of [['feed',feedModel],['water',waterModel]]){const target=fillPending[k]?Math.min(fillVisual[k],prod[k]):prod[k];fillVisual[k]+=(target-fillVisual[k])*Math.min(1,dt*4);setTroughFill(obj,fillVisual[k]);if(obj?.userData.stream)obj.userData.stream.visible=(careJob?.way[careJob.i]?.fill==='water'&&careJob.hold>0)||(machineCycle?.kinds[machineCycle.i]==='water'&&machineCycle.announced);}
   if(!renderer.software)budget.sample(dt*1000);const size=resizeCanvas(budget.cap);if(!size)return;const {width:w,height:h}=size;if(size.changed||camera.aspect!==w/h){camera.aspect=w/h;camera.updateProjectionMatrix();}
   // Refit on expansion; preserve the user-controlled bounded view.
   applySky(now);const levels=getState().levels,k=[w,h,bounds.width,bounds.depth,...['cow','barn','milker','cooler','lab','territory'].map(id=>Number(levels[id]>0)),productionComplex?.plan.key||'none'].join(':');if(k!==frameKey||!fixedFrame){frameKey=k;fixedFrame=fitFarmCamera(levels,bounds,w/h,productionComplex?.plan);if(!frameTarget){frameTarget=new T.Vector3(...fixedFrame.target);frameRadius=fixedFrame.radius*defaultFarmZoom(w/h);}}
   if(cinematic&&now>=cinematic.until)cinematic=null;if(cinematic?.track){const b=new T.Box3();for(const obj of cinematic.track)b.expandByObject(obj);if(!b.isEmpty())b.getCenter(cinematic.target);}const view=clampFarmView(fixedFrame,bounds,w/h,viewState()),blend=1-Math.exp(-dt*(cinematic?6.5:9)),goal=cinematic?.target||new T.Vector3(view.x,fixedFrame.target[1],view.z),goalRadius=cinematic?Math.min(fixedFrame.radius*(cinematic.wide?1.18:1),cinematic.radius):view.radius;frameTarget.lerp(goal,blend);frameRadius+=(goalRadius-frameRadius)*blend;const theta=fixedFrame.theta,radius=frameRadius,target=frameTarget;
   camera.position.set(target.x+Math.sin(theta)*radius*.76,target.y+radius*.67,target.z+Math.cos(theta)*radius*.76);camera.lookAt(target);
   if(!renderer.software||now-lastDraw>=softwareRest){const started=performance.now();if(now-lastShadow>=75){renderer.shadowMap.needsUpdate=true;lastShadow=now;}renderFrame(scene,camera);lastDraw=performance.now();if(renderer.software)softwareRest=Math.max(95,Math.min(420,(lastDraw-started)*.85));}

 }
 function setMode(mode){sceneMode=mode;pointers.clear();drag=null;pinch=null;host.hidden=false;host.dataset.insideRender=String(mode==='inside');if(mode==='inside'){insideDraw=0;insideSize='';}else lastDraw=0;}
 update(getState());requestAnimationFrame(frame);return{update,setMode,interact,reveal,cancelReveal,capturePhoto(cb){pendingPhoto=cb;}};
}
