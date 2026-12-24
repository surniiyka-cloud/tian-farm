// Tiny, reusable PBR surface tiles for the farm's approved 3-D model families.
// All detail is mapped onto existing geometry: no extra draw calls and no changes
// to the buildings' footprints, navigation, hit regions, or nighttime emissives.
import * as T from './vendor/three/three.module.min.mjs';
const size=128,TAU=Math.PI*2,cache=new Map();
const profiles={
 timber:{bump:.012,rough:.69,map:1,roughness:.72},
 plaster:{bump:.008,rough:.79,map:1,roughness:.79},
 concrete:{bump:.016,rough:.82,map:1,roughness:.84},
 roof:{bump:.004,rough:.50,map:1,roughness:.68},
 painted:{bump:.0025,rough:.55,map:1,roughness:.57},
 steel:{bump:.0025,rough:.39,map:1,roughness:.41,metalness:.72,reflect:1.10},
 iron:{bump:.004,rough:.57,map:1,roughness:.55,metalness:.45,reflect:.90},
 glass:{bump:0,rough:.24,map:1,roughness:.26,reflect:1.22},
 solar:{bump:0,rough:.34,map:1,roughness:.32,reflect:1.15},
 rubber:{bump:.006,rough:.83,map:1,roughness:.86}
};
const clamp=x=>Math.round(Math.max(0,Math.min(255,x)));
function noise(x,y){let v=Math.imul(x+41,374761393)+Math.imul(y+71,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295-.5;}
const wave=(x,y,n,m,phase=0)=>Math.sin(TAU*(n*x+m*y)+phase);
export function surfaceSample(kind,x,y){
 const u=x/size,v=y/size,n=noise(x,y);let relief=0,shade=0,tone=0;
 if(kind==='timber'){const grain=wave(u,v,13,0,1.3*wave(u,v,1,2))+.4*wave(u,v,35,0,2*wave(u,v,2,1));const fiber=wave(u,v,57,0,2.4*wave(u,v,0,1));relief=grain*16+fiber*5+n*10;shade=grain*9+fiber*2+n*5;tone=wave(u,v,3,1)*5;}
 else if(kind==='steel'||kind==='iron'){const line=noise(0,y)*.75+.25*wave(u,v,0,41);relief=line*10+n*4;shade=line*7+n*2;tone=wave(u,v,1,0)*5;}
 else if(kind==='glass'){const diagonal=.5+.5*wave(u,v,1,-1,.3);const bright=Math.pow(diagonal,10)*20+Math.pow(.5+.5*wave(u,v,2,-2),16)*6;shade=bright-9+5*wave(u,v,0,1);tone=bright;}
 else if(kind==='roof'){const seam=Math.pow(.5+.5*wave(u,v,6,0),12);relief=16*seam+n*6;shade=seam*4+n*5; }
 else if(kind==='solar'){const grid=(Math.min(x%32,31-x%32)<1||Math.min(y%32,31-y%32)<1)?8:0;shade=grid+5*wave(u,v,1,-1)+n*2;}
 else if(kind==='plaster'||kind==='concrete'){const pits=Math.min(0,n+.31);const grains=5*wave(u,v,6,5)+3*wave(u,v,23,11);relief=n*26+pits*75+grains;shade=n*7+pits*38+grains*.5;tone=n*3;}
 else if(kind==='rubber'){relief=n*16+4*wave(u,v,31,23);shade=n*5;}
 else {relief=n*6;shade=n*3+2*wave(u,v,2,1);}
 const base=kind==='glass'?235:kind==='concrete'?232:kind==='timber'?235:243;
 return [clamp(base+shade+tone),clamp(128+relief),clamp(226+relief*.18)];
}
function tile(kind,channel){const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');if(!ctx)return null;const p=ctx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const col=surfaceSample(kind,x,y)[channel],i=(y*size+x)*4;p.data[i]=p.data[i+1]=p.data[i+2]=col;p.data[i+3]=255;}
 ctx.putImageData(p,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=channel===0?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=2;return tex;}
function maps(kind){if(!cache.has(kind)){const p=profiles[kind];cache.set(kind,{map:tile(kind,0),bump:p.bump?tile(kind,1):null,rough:tile(kind,2)});}return cache.get(kind);}
// The original colour and light flags stay intact. Shared textures are lazy
// and generated once per kind, bounded to 128x128 for mobile rendering.
export function detailSurface(material,kind){const p=profiles[kind];if(!material||!p||material.userData.surfaceDetail||typeof document==='undefined')return material;const tex=maps(kind);if(!tex.map)return material;
 if(!material.map)material.map=tex.map;if(!material.bumpMap&&tex.bump){material.bumpMap=tex.bump;material.bumpScale=p.bump;}
 if(!material.roughnessMap)material.roughnessMap=tex.rough;material.roughness=p.roughness;if(p.metalness!==undefined)material.metalness=p.metalness;if(p.reflect!==undefined)material.envMapIntensity=p.reflect;
 material.userData.surfaceDetail=kind;material.needsUpdate=true;return material;}
export function detailPalette(palette,groups){for(const [kind,ids] of Object.entries(groups))for(const id of ids)detailSurface(palette[id],kind);}
