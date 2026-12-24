export const landscapeThresholds=[1,3,6,9,13,17];
const names=['Пустая территория','Песчаные дорожки','Кирпичные дорожки','Асфальтированные дорожки','Освещённая ферма','Праздничные украшения','Полное благоустройство'];
const refs=[0,2,6,10,14,17,19];
export function landscapingTier(level=0){return landscapeThresholds.reduce((n,t)=>n+(level>=t),0);}
export function landscapingProfile(level=0){const tier=landscapingTier(level),visualLevel=tier?landscapeThresholds[tier-1]:0;return{tier,name:names[tier],reference:refs[tier],surface:tier===0?'none':tier===1?'sand':tier===2?'brick':'asphalt',lamps:visualLevel>0?Math.min(10,1+Math.floor((visualLevel-1)/2)):0,decoratedTrees:visualLevel>0?Math.min(9,1+Math.floor(visualLevel/2)):0,tinsel:tier>=2,garlands:tier>=1};}
export function nextLandscaping(level){return landscapeThresholds.find(n=>n>level)??null;}
export function landscapeProgress(level){const p=landscapingProfile(level),next=nextLandscaping(level);if(next===null)return{stage:p.reference,percent:100,label:'Максимальный облик'};const from=p.tier?landscapeThresholds[p.tier-1]:0;return{stage:p.reference,percent:Math.round((level-from)*100/(next-from)),label:p.name+' · новый облик на ур. '+next};}
// Lay paths in the working aisle and outside the fence; no detached islands.
export function landscapingPlan(level,b,l){
 const p=landscapingProfile(level);if(!p.tier)return{...p,paths:[],lights:[]};
 const left=b.left-.76,right=b.right+.76,front=b.front+.74,end=l.lab>0?8.45:l.cooler>0?3.85:l.milker>0?1.15:1.15;
 const aisleEnd=p.tier>=2?Math.max(end,right):end;
 const paths=[[-5.15,.35,aisleEnd,.35,1.08],[-5.15,-.95,-5.15,.35,.98],[1.15,.35,1.15,b.back,.94],[left,.35,left,front,.79]];
 if(l.milker>0)paths.push([-.55,-3.75,-.55,.35,.96]);if(l.cooler>0)paths.push([3.85,-2.75,3.85,.35,.96]);if(l.lab>0)paths.push([8.45,-2.75,8.45,.35,.98]);
 if(p.tier>=2)paths.push([left,front,right,front,.86],[right,.35,right,front,.80]);
 // Lamp posts belong beside paths, never in the working aisle, doorways, or pen.
 const positions=[[-3.45,1.25],[2.65,-.65],[b.left-1.63,b.front+1.65],[b.right+1.63,b.front+1.65],[-6.50,-.62],[4.98,-1.30],[b.right+1.65,(b.back+b.front)/2],[b.left-1.65,(b.back+b.front)/2],[9.63,-1.25],[-1.79,-1.48],[-4.0,1.65],[5.3,-.70],[b.left-1.8,b.back+1.6],[b.right+1.8,b.back+1.6],[-6.6,1.75],[b.left+.75,b.front+1.85],[b.right-.75,b.front+1.85]];
 const clear=(x,z)=>{
  if(x>b.left-.44&&x<b.right+.44&&z>b.back-.44&&z<b.front+.44)return false;
  const doors=[[-5.15,-.95],...(l.milker>0?[[-.55,-3.75]]:[]),...(l.cooler>0?[[3.85,-2.75]]:[]),...(l.lab>0?[[8.45,-2.75]]:[])];
  if(doors.some(([cx,front])=>Math.abs(x-cx)<1.04&&z>front-.24&&z<.35+.40))return false;
  for(const [a,b,c,d,w] of paths){const dx=c-a,dz=d-b,den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/den)):0;
   if(Math.hypot(x-a-dx*t,z-b-dz*t)<w*.5+.27)return false;}
  return true;
 };
 const lights=[];for(const [x,z] of positions){if(lights.length>=p.lamps)break;if(x>8.7&&!l.lab)continue;if(clear(x,z)&&lights.every(([a,b])=>Math.hypot(x-a,z-b)>1.05))lights.push([x,z]);}
 return {...p,paths,lights};
}
