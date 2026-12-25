import {createCanvasResizer} from './display-quality.mjs?v=241';
import * as T from './vendor/three/three.module.min.mjs';
import {SoftwareRenderer} from './software3d.mjs?v=2500';
import {makeWorker} from './farm-models.mjs?v=2500';
const mat=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const colors={cream:mat(0xece6d6),table:mat(0xfffcf4),steel:mat(0x9caea8,.35,.45),dark:mat(0x37534d),glass:mat(0xa6c9c4,.32,.05),milk:mat(0xffeecb),brown:mat(0x847970),orange:mat(0xe85222),green:mat(0x66af74,.4,0,{emissive:0x427b44,emissiveIntensity:.3}),white:mat(0xfffaf0)};
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
function mesh(p,geo,m,x=0,y=0,z=0){const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;}
const box=(p,w,h,d,m,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,r1,r2,h,m,x,y,z)=>mesh(p,new T.CylinderGeometry(r1,r2,h,16),m,x,y,z);
function bottle(p,x,y,z){const g=group(p,x,y,z);cyl(g,.060,.060,.18,colors.glass,0,.09,0);cyl(g,.046,.048,.12,colors.milk,0,.065,0);cyl(g,.056,.056,.037,colors.dark,0,.198,0);return g;}
function strip(p,x,y,z){const g=group(p,x,y,z);box(g,.042,.17,.008,colors.white,0,0,0);for(let i=0;i<5;i++)box(g,.033,.004,.009,mat(i===0?0xab5168:0xc78791),0,.055-i*.017,.005);return g;}
export function createLabDiorama(parent){
 const floor=box(parent,4.7,.07,3.8,colors.cream,0,-.035,0);floor.receiveShadow=true;
 box(parent,4.7,1.98,.08,mat(0xdce9df),0,.99,-1.89);
 // Soft tiled backdrop and a window to keep the visual in the farm's palette.
 for(let i=0;i<6;i++)box(parent,4.65,.009,.012,mat(0xc8d9ca),0,.24+i*.27,-1.84);
 box(parent,1.12,.84,.075,colors.steel,-1.20,1.35,-1.81);box(parent,1.02,.73,.079,mat(0xacd4de),-1.20,1.35,-1.76);box(parent,.035,.76,.045,colors.white,-1.2,1.35,-1.70);box(parent,1.06,.035,.045,colors.white,-1.20,1.35,-1.70);
 const table=group(parent,0,0,.26);box(table,2.60,.12,.87,colors.table,0,.82,0);for(const x of [-1.12,1.12])for(const z of [-.32,.32])box(table,.07,.78,.07,colors.steel,x,.39,z);
 const cabinet=group(parent,1.68,0,-.96);box(cabinet,.76,.97,.66,colors.table,0,.48,0);box(cabinet,.79,.07,.70,colors.steel,0,1.0,0);for(const y of [.23,.64]){box(cabinet,.68,.33,.06,colors.cream,0,y,.35);box(cabinet,.22,.025,.02,colors.dark,0,y+.045,.39);}
 const tray=box(table,.59,.041,.38,colors.steel,.12,.905,.025);tray.castShadow=false;
 const kit=group(table,-.90,.90,-.06);box(kit,.55,.31,.32,colors.brown,0,.155,0);box(kit,.55,.055,.32,colors.white,0,.028,0);box(kit,.45,.06,.02,colors.orange,0,.22,.17);
 if(typeof document!=='undefined'){const tex=new T.TextureLoader().load('./products/4sensor.webp');tex.colorSpace=T.SRGBColorSpace;const photo=mesh(kit,new T.PlaneGeometry(.51,.28),new T.MeshBasicMaterial({map:tex}),0,.157,.171);photo.castShadow=false;}
 for(let i=0;i<3;i++)bottle(table,.82+i*.16,.90,-.07);
 const meter=group(table,.67,.91,.2);box(meter,.41,.13,.27,colors.cream,0,.065,0);const led=box(meter,.21,.062,.015,colors.dark.clone(),0,.076,.143);
 const probe=bottle(table,-.11,.91,.08),testStrip=strip(table,.26,1.01,0);testStrip.rotation.x=-Math.PI/2;
 const worker=makeWorker(parent,13,'lab-tech',0);worker.root.position.set(.03,0,-.59);worker.root.rotation.y=.12;worker.board.visible=false;
 const handSample=bottle(worker.hands[0],0,-.08,.015),handStrip=strip(worker.hands[1],0,-.045,.045);handSample.visible=handStrip.visible=false;
 return {worker,probe,testStrip,handSample,handStrip,led};
}
export function animateLabDiorama(model,phase,progress,time=0){
 const w=model.worker,working=phase==='working',passed=phase==='passed',isolated=phase==='isolated',p=working?Math.max(0,Math.min(1,progress)):0;
 const move=working?Math.sin(p*Math.PI):0;
 w.head.rotation.x=working?.18+Math.sin(p*8)*.075:.025;w.head.rotation.y=working?Math.sin(p*7)*.10:Math.sin(time*.7)*.05;
 w.arms[0].rotation.x=working?-.55-move*.52:-.12;w.elbows[0].rotation.x=working?-.48-Math.sin(p*9)*.13:-.13;
 w.arms[1].rotation.x=working?-.48-Math.sin(p*Math.PI*2)*.34: -.12;w.elbows[1].rotation.x=working?-.56-Math.sin(p*8+.4)*.16:-.12;
 w.arms[0].rotation.z=.15;w.arms[1].rotation.z=-.15;
 model.handSample.visible=working&&p<.52;model.handStrip.visible=working&&p>=.31&&p<.89;model.probe.visible=!model.handSample.visible;model.testStrip.visible=!model.handStrip.visible;
 model.led.material.color.setHex(working?0xeeb15a:isolated?0xdc5950:passed?0x65b56a:0x46635a);
}
// Small efficient, orthographic close-up. The world camera and saves are untouched.
export function makeLabSpectator(host,getState){
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}catch{renderer=new SoftwareRenderer();}
 const resizeCanvas=createCanvasResizer(renderer,host);renderer.outputColorSpace=T.SRGBColorSpace;renderer.domElement.setAttribute('aria-label','Анимация лаборанта 4Sensor');host.replaceChildren(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0xe7eee4);scene.userData.groundPalette=['#e7eee4','#d2e0d1'];scene.add(new T.HemisphereLight(0xfff8ea,0x899f90,2.3));const sun=new T.DirectionalLight(0xffeec8,2.1);sun.position.set(3,5,4);scene.add(sun);
 const model=createLabDiorama(scene),camera=new T.OrthographicCamera(-3,3,2,-2,.1,50);camera.position.set(4.5,3.5,6.6);camera.lookAt(0,.82,-.10);
 let animation=0,draw=0,active=false;
 function frame(now){if(!active)return;animation=requestAnimationFrame(frame);const w=host.clientWidth,h=host.clientHeight;if(!w||!h||document.hidden)return;if(renderer.software&&now-draw<100)return;draw=now;
  const ratio=w/h,half=Math.max(1.40,2.32/ratio);camera.left=-half*ratio;camera.right=half*ratio;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();resizeCanvas();
  const p=getState().production,lab=p?.lab,phase=lab?.left>0?'working':p?.lastSensorResult?.status||'idle',progress=lab?.left>0?1-lab.left/Math.max(.7,lab.duration||lab.left):0;
  animateLabDiorama(model,phase,progress,now/1000);renderer.render(scene,camera);
 }
 return{start(){if(!active){active=true;animation=requestAnimationFrame(frame);}},stop(){active=false;if(animation)cancelAnimationFrame(animation);animation=0;},dispose(){this.stop();renderer.dispose?.();}};
}
