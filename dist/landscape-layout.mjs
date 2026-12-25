// Continuous natural regional geometry; the river extends beyond every permitted camera view.
import {riverProfile as sharedRiverProfile,trafficClearance} from './traffic-layout.mjs?v=2501';
export const riverProfile=sharedRiverProfile;
export function riverVertices(index=1,extra=0){const out=[];for(let z=-125;z<125;z+=1){const a=riverProfile(z,index),b=riverProfile(z+1,index);const al=a.center-a.halfWidth-extra,ar=a.center+a.halfWidth+extra,bl=b.center-b.halfWidth-extra,br=b.center+b.halfWidth+extra;out.push(al,0,z,bl,0,z+1,ar,0,z,ar,0,z,bl,0,z+1,br,0,z+1);}return out;}
export const themeForCity=c=>({forest:{winter:['#e8f0f3','#b7cbd3'],rock:0xb1c3c4},volga:{winter:['#e5f1f3','#a9c5d2'],rock:0xa8bec5},ural:{winter:['#dee8eb','#b3babf'],rock:0x9ca8af},siberia:{winter:['#f0f7fc','#b1c8da'],rock:0xb1c7d7},field:{winter:['#f0efea','#c4c6b8'],rock:0xbcb8a9},south:{winter:['#e9ede5','#c1ccbc'],rock:0xb0b9a2},north:{winter:['#dcebf1','#a5bcca'],rock:0xa5bac5},capital:{winter:['#e5e9ec','#c0c9d0'],rock:0xaeb8c1}}[c.theme]);


// Forest placement is shared by all city-specific and perimeter trees.
export function dryTreePosition(city,x,z,height=2.5){
 if(city.theme==='capital')return Math.abs(z+8.9)>1.35+height*.3+.12;
 if(!['volga','north'].includes(city.theme))return true;
 const r=riverProfile(z,city.index),canopy=height*.30+.38;
 if(Math.abs(x-r.center)<r.halfWidth+canopy)return false;
 for(const bridge of [-8.9,15.4]){
  const bank=riverProfile(bridge,city.index);
  if(Math.abs(z-bridge)<.72+canopy&&Math.abs(x-bank.center)<bank.halfWidth+.80+canopy)return false;
 }
 return true;
}
export function outerForest(city,existing=[],limit=36){
 const points=[],occupied=[...existing],seed=(x,z)=>Math.sin(x*12.9898+z*78.233+city.index*19.31)*43758.5453;
 const jitter=(x,z)=>{const a=seed(x,z);return a-Math.floor(a);};
 const grids=[];
 for(let z=-10;z>=-23;z-=2.7)for(let x=-19;x<=21;x+=2.6)grids.push([x,z]);
 for(let z=-6;z<=17;z+=2.55)for(const x of [-18,-14.5,-11.2,12.5,15.2,18.3,21])grids.push([x,z]);
 for(let z=14;z<=23;z+=2.7)for(let x=-16;x<=20;x+=2.8)grids.push([x,z]);
 // Fill the closest boundary first, including the bare riverbank opposite the farm.
 grids.sort((a,b)=>Math.hypot((a[0]-1)*.86,a[1]-2)-Math.hypot((b[0]-1)*.86,b[1]-2));
 for(const [gx,gz] of grids){if(points.length>=limit)break;const x=gx+(jitter(gx,gz)-.5)*.8,z=gz+(jitter(gz,gx)-.5)*.8,h=2.25+jitter(gx+2,gz)*1.6;
  if(x>-8.9&&x<11.1&&z>-8.2&&z<13.2)continue;

  if(!dryTreePosition(city,x,z,h)||!trafficClearance(city,x,z,h*.31))continue;
  if(occupied.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.16+.19*(t[2]+h)))continue;
  const point=[x,z,h];points.push(point);occupied.push(point);
 }
 return points;
}

// A wide forest belt beyond the detailed clearing. It fills landscape edges even
// on wide monitors and at maximum zoom, without occupying the playable yard.
export function perimeterForest(city,existing=[]){
 const points=[],occupied=[...existing],hash=(a,b)=>{const n=Math.sin(a*73.31+b*151.7+city.index*23.19)*43758.5453;return n-Math.floor(n);};
 function candidate(gx,gz,spacing){
  const x=gx+(hash(gx,gz)-.5)*spacing*.52,z=gz+(hash(gz,gx)-.5)*spacing*.52,h=2.5+hash(gx+4,gz-9)*2.1;
  if(x>-11.5&&x<13&&z>-9.7&&z<15.2)return;
  // The late-game production strip can extend into this land. The near
  // woodland is rebuilt by the farm; only distant instanced trees stay fixed.
  if(x>-1.25&&x<11.45&&z>=15.2&&z<18.6)return;
  // Public access road and its continuation (no trees in the approach).

  if((city.theme==='field'||city.theme==='south')&&Math.abs(x)<16&&z>-5&&z<11)return;
  if(city.theme==='capital'&&Math.abs(x)<16&&z>-15.4&&z<-10)return;
  if((city.theme==='ural'||city.theme==='siberia')&&z<-8&&z>-18&&x>-16&&x<20)return;
  if(!dryTreePosition(city,x,z,h)||!trafficClearance(city,x,z,h*.31))return;
  if(occupied.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.02+.18*(t[2]+h)))return;
  const point=[x,z,h];points.push(point);occupied.push(point);
 }
 for(let z=-36;z<=36;z+=3.05)for(let x=-38;x<=38;x+=3.05)candidate(x,z,3.05);
 // Sparser oversized horizon band keeps the outermost view natural.
 for(let z=-57;z<=57;z+=5.2)for(let x=-57;x<=57;x+=5.2)if(Math.abs(x)>39||Math.abs(z)>37)candidate(x,z,5.2);
 return points;
}
