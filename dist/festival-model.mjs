import * as T from './vendor/three/three.module.min.mjs';
const m=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:.72,metalness});
const paint={red:m(0xb72d38),ruby:m(0x891d2d),white:m(0xf6f2e7),skin:m(0xe9b58e),gold:m(0xd8ad56,.45),dark:m(0x41332d),wood:m(0x6e3f2a),fur:m(0xa67249),light:m(0xd7b18b),green:m(0x33765c),blue:m(0x558da4),leather:m(0x8c4334)};
const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
function mesh(p,g,mat,x=0,y=0,z=0){const a=new T.Mesh(g,mat);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;}
const box=(p,w,h,d,mat,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),mat,x,y,z);
const ell=(p,r,mat,x,y,z,sx=1,sy=1,sz=1)=>{const a=mesh(p,new T.SphereGeometry(r,12,8),mat,x,y,z);a.scale.set(sx,sy,sz);return a;};
function rod(p,a,b,material,r=.025){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),meshObj=mesh(p,new T.CylinderGeometry(r*.78,r,v.length(),7),material);meshObj.position.copy(A.add(B).multiplyScalar(.5));meshObj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return meshObj;}
function gift(p,x,z,size,color,y=.55){const g=group(p,x,y,z);box(g,size,size,size,color,0,size/2,0);box(g,size*.16,size+.014,size+.014,paint.gold,0,size/2,0);box(g,size+.014,size+.016,size*.16,paint.gold,0,size/2,0);for(const d of [-1,1])ell(g,.09,paint.gold,d*.07,size+.04,0,1.0,.38,.55);return g;}
function deer(p,x,z){
 const root=group(p,x,0,z),body=group(root,0,.70,0);
 ell(body,.36,paint.fur,0,.015,-.03,.69,.66,1.30);ell(body,.25,paint.light,0,-.055,.245,.74,.98,.78);
 const neck=ell(body,.24,paint.fur,0,.26,.29,.70,1.50,.62);neck.rotation.x=.22;
 const head=group(body,0,.53,.42);ell(head,.20,paint.fur,0,0,.06,.86,.92,1.20);ell(head,.15,paint.light,0,-.10,.215,.91,.72,1.04);ell(head,.058,paint.dark,0,-.075,.353,1.3,.9,.7);
 for(const side of [-1,1]){ell(head,.039,paint.dark,side*.157,.042,.109,.7,1,1);ell(head,.014,paint.white,side*.174,.057,.118,.65,1,1);const ear=ell(head,.115,paint.fur,side*.185,.11,-.06,1.30,.42,.49);ear.rotation.z=side*.45;const tip=[side*.24,.44,-.095];rod(head,[side*.09,.14,-.045],[side*.14,.33,-.105],paint.wood,.033);rod(head,[side*.14,.33,-.105],tip,paint.wood,.023);rod(head,[side*.14,.27,-.11],[side*.31,.31,.035],paint.wood,.02);rod(head,[side*.21,.40,-.095],[side*.31,.50,-.13],paint.wood,.017);rod(head,[side*.14,.33,-.105],[side*.115,.49,.015],paint.wood,.019);}
 const collar=mesh(body,new T.TorusGeometry(.164,.038,7,18),paint.red,0,.30,.29);collar.rotation.x=Math.PI/2+.24;ell(body,.07,paint.gold,0,.18,.43,.85,1,.85);
 const harness=mesh(body,new T.TorusGeometry(.247,.027,6,16),paint.leather,0,0,-.05);harness.scale.set(.95,.83,1);
 const tail=ell(body,.11,paint.light,0,.08,-.47,.65,.6,1.18);tail.rotation.x=.48;
 const legs=[];for(const x of [-.16,.16])for(const z of [-.27,.26]){const thigh=group(body,x,-.15,z),knee=group(thigh,0,-.27,0);ell(thigh,.11,paint.fur,0,-.11,0,.65,1.55,.69);rod(knee,[0,0,0],[0,-.22,.025],paint.fur,.043);box(knee,.10,.09,.13,paint.dark,0,-.24,.04);legs.push({thigh,knee,x,z});}
 return{root,body,head,tail,legs};
}
export function makeFestivalSleigh(parent){
 const root=group(parent);root.userData.action='festival';const sleigh=group(root,0,0,-.55);
 // Curved lacquered runners and body with gold filigree.
 for(const side of [-1,1]){const x=side*.43,curve=new T.CatmullRomCurve3([[-.0,.12,-.83],[-.0,.09,-.55],[0,.09,.43],[0,.16,.76],[0,.34,.92],[0,.40,.8]].map(([a,b,c])=>new T.Vector3(x+a,b,c)));mesh(sleigh,new T.TubeGeometry(curve,24,.035,7,false),paint.gold);for(const z of [-.45,.42])rod(sleigh,[x,.14,z],[x*.75,.46,z],paint.wood,.055);
 const wall=new T.Shape();wall.moveTo(-.77,.39);wall.lineTo(.64,.39);wall.quadraticCurveTo(.83,.57,.72,.74);wall.quadraticCurveTo(.44,.80,.30,.64);wall.lineTo(-.37,.66);wall.quadraticCurveTo(-.53,1.03,-.77,1.03);wall.closePath();const mat=paint.red.clone();mat.side=T.DoubleSide;const sideMesh=mesh(sleigh,new T.ExtrudeGeometry(wall,{depth:.065,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,steps:1}),mat,x-side*.035,0,0);sideMesh.rotation.y=-Math.PI/2;rod(sleigh,[x,.47,-.72],[x,.47,.65],paint.gold,.027);ell(sleigh,.065,paint.gold,x+side*.037,.65,-.59,.18,1,1);ell(sleigh,.065,paint.gold,x+side*.037,.61,.52,.18,1,1);}
 box(sleigh,.84,.15,1.38,paint.ruby,0,.44,-.05);box(sleigh,.76,.13,.43,paint.wood,0,.66,.23);box(sleigh,.76,.48,.12,paint.ruby,0,.83,-.03);
 box(sleigh,.78,.28,.10,paint.red,0,.61,.65);box(sleigh,.79,.055,.12,paint.gold,0,.77,.65);
 const santa=group(sleigh,0,.78,.22);
 ell(santa,.27,paint.red,0,.245,0,.95,1.05,.82);ell(santa,.22,paint.white,0,.095,0,1.05,.22,.93);box(santa,.37,.075,.34,paint.dark,0,.155,.01);box(santa,.125,.095,.025,paint.gold,0,.155,.19);
 const head=group(santa,0,.54,.035);ell(head,.19,paint.skin,0,0,.016,.93,1.0,.90);ell(head,.17,paint.white,0,-.10,.112,1.02,1.05,.65);for(const side of [-1,1]){ell(head,.10,paint.white,side*.065,-.045,.166,.9,.45,.5);ell(head,.024,paint.dark,side*.064,.04,.16,.95,1,.5);ell(head,.04,paint.skin,side*.137,-.017,.104,.7,1,1);}
 ell(head,.055,paint.skin,0,-.011,.185,1,.8,1);ell(head,.18,paint.white,0,.125,.008,1.03,.23,1.01);ell(head,.175,paint.red,0,.23,-.025,.93,.91,.90);ell(head,.065,paint.white,.055,.37,-.07);
 const arms=[];for(const side of [-1,1]){const arm=group(santa,side*.21,.35,.01);const sleeve=ell(arm,.115,paint.red,side*.03,-.065,.07,.87,1.25,1.25);sleeve.rotation.x=-.5;ell(arm,.09,paint.white,side*.04,-.11,.16,.92,.75,.70);ell(arm,.073,paint.dark,side*.045,-.11,.23,.9,.9,1.1);arms.push(arm);}
 gift(sleigh,-.22,-.51,.27,paint.green,.53);gift(sleigh,.18,-.43,.34,paint.blue,.53);gift(sleigh,-.08,-.52,.23,paint.red,.85);ell(sleigh,.28,paint.leather,.24,.68,-.68,.78,1.17,.87);ell(sleigh,.078,paint.gold,.25,1.02,-.68,.8,.55,.88);
 const deerPair=[deer(root,-.38,1.09),deer(root,.38,1.09)];
 for(const side of [-1,1]){rod(root,[side*.36,.46,.03],[side*.38,.55,.83],paint.wood,.021);rod(root,[side*.26,1.02,-.14],[side*.38,.94,1.32],paint.leather,.012);}
 root.scale.setScalar(.91);return{root,sleigh,santa,arms,deerPair,phase:0,progress:0};
}
export function animateFestivalSleigh(model,dt,moving){
 model.phase+=dt*(moving?8.3:1.3);const f=model.phase;model.sleigh.position.y=moving?Math.sin(f*2)*.012:0;
 model.santa.rotation.z=moving?Math.sin(f)*.035:0;model.arms[0].rotation.x=moving?-.11:Math.sin(f*.9)*.13;
 for(const [i,d] of model.deerPair.entries()){const phase=f+i*.45;d.body.position.y=.70+(moving?Math.abs(Math.sin(phase))*.035:Math.sin(phase)*.006);d.head.rotation.x=moving?Math.sin(phase)*.07:Math.sin(phase*.6)*.035;d.tail.rotation.y=Math.sin(phase*.6)*.16;
 for(const leg of d.legs){const offset=(leg.x*leg.z<0?Math.PI:0);leg.thigh.rotation.x=moving?Math.sin(phase+offset)*.46:0;leg.knee.rotation.x=moving?Math.max(0,Math.sin(phase+offset+.52))*.65:0;}}
}
