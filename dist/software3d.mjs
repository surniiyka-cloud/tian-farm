/* CPU fallback for devices without WebGL. A per-pixel depth buffer keeps
 * the same real 3D geometry, including curved surfaces and texture decals;
 * unlike triangle sorting, front faces cannot cut holes in a tank or roof.
 */
import * as T from './vendor/three/three.module.min.mjs';
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3(),view=new T.Vector3(),edge=new T.Vector3(),light=new T.Vector3(-.5,1,.65).normalize();
const tmp=new T.Vector3(),vp=new T.Matrix4(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),half=new T.Vector3();
const srgb=v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)));
const texCache=new WeakMap(),frustum=new T.Frustum(),sphere=new T.Sphere();
function texPixels(tex){if(!tex?.image||!tex.image.width||!tex.image.height)return null;if(texCache.has(tex))return texCache.get(tex);try{const canvas=document.createElement('canvas'),img=tex.image;canvas.width=Math.min(512,img.width);canvas.height=Math.min(512,img.height);const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);const data=ctx.getImageData(0,0,canvas.width,canvas.height);texCache.set(tex,data);return data;}catch{return null;}}
function raster(f,depth,pixels,w,h,writeDepth){const {ax,ay,bx,by,cx,cy,az,bz,cz,ar,ag,ab,br,bg,bb,cr,cg,cb,alpha,tex}=f;
 const denom=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(denom)<.035)return;
 const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));if(x0>x1||y0>y1)return;
 const da=(by-cy)/denom,db=(cy-ay)/denom,daY=(cx-bx)/denom,dbY=(ax-cx)/denom;
 for(let y=y0;y<=y1;y++){let u=((by-cy)*(x0+.5-cx)+(cx-bx)*(y+.5-cy))/denom,v=((cy-ay)*(x0+.5-cx)+(ax-cx)*(y+.5-cy))/denom;
  for(let x=x0;x<=x1;x++,u+=da,v+=db){const t=1-u-v;if(u<-.00001||v<-.00001||t<-.00001)continue;const z=u*az+v*bz+t*cz,idx=y*w+x;if(z>depth[idx]+.00000012)continue;
   let r=u*ar+v*br+t*cr,g=u*ag+v*bg+t*cg,bl=u*ab+v*bb+t*cb,opacity=alpha;
   if(tex){let U=u*f.au+v*f.bu+t*f.cu,V=u*f.av+v*f.bv+t*f.cv;U=((U%1)+1)%1;V=((V%1)+1)%1;const ti=(Math.min(tex.height-1,Math.floor((1-V)*tex.height))*tex.width+Math.min(tex.width-1,Math.floor(U*tex.width)))*4;opacity*=tex.data[ti+3]/255;if(opacity<.02)continue;r*=tex.data[ti]/255;g*=tex.data[ti+1]/255;bl*=tex.data[ti+2]/255;}
   const q=idx*4;if(opacity>=.995){pixels[q]=r;pixels[q+1]=g;pixels[q+2]=bl;if(writeDepth)depth[idx]=z;}else{const inv=1-opacity;pixels[q]=r*opacity+pixels[q]*inv;pixels[q+1]=g*opacity+pixels[q+1]*inv;pixels[q+2]=bl*opacity+pixels[q+2]*inv;if(writeDepth&&opacity>.8)depth[idx]=z;}
  }
 }
}
export class SoftwareRenderer{
 constructor(){this.software=true;this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false,willReadFrequently:true});this.pixelRatio=1;this.shadowMap={enabled:false};this.toneMappingExposure=1;this.depth=null;}
 setPixelRatio(v){this.pixelRatio=Math.min(1.4,v);}
 getPixelRatio(){return this.pixelRatio;}
 setSize(w,h){this.domElement.width=Math.max(1,Math.round(w*this.pixelRatio));this.domElement.height=Math.max(1,Math.round(h*this.pixelRatio));}
 render(scene,camera){
  const ctx=this.ctx,w=this.domElement.width,h=this.domElement.height;if(!w||!h)return;const d=scene.userData.daylight??1;
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,scene.userData.groundPalette?.[0]||'#b3c58a');bg.addColorStop(1,scene.userData.groundPalette?.[1]||'#789b5c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  scene.traverseVisible(o=>{if(!o.isInstancedMesh)return;ctx.strokeStyle='#5e864229';ctx.lineWidth=.85;ctx.beginPath();for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);tmp.setFromMatrixPosition(matrix).applyMatrix4(o.matrixWorld).applyMatrix4(vp);if(tmp.z>1||tmp.z<-1)continue;const x=(tmp.x+1)*w/2,y=(1-tmp.y)*h/2;if(x>=0&&x<w&&y>=0&&y<h){ctx.moveTo(x,y);ctx.lineTo(x+.9,y-2.5);}}ctx.stroke();});
  const image=ctx.getImageData(0,0,w,h),pixels=image.data;if(!this.depth||this.depth.length!==w*h)this.depth=new Float32Array(w*h);this.depth.fill(Infinity);const depth=this.depth,transparent=[],bulbs=[];
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.userData.skipSoftware)return;
   const geo=o.geometry,pos=geo.attributes.position;if(!pos)return;
   if(!o.isSkinnedMesh&&o.frustumCulled){if(!geo.boundingSphere)geo.computeBoundingSphere();if(geo.boundingSphere){sphere.copy(geo.boundingSphere).applyMatrix4(o.matrixWorld);if(!frustum.intersectsSphere(sphere))return;}}
   if(d<.95&&o.userData.nightBulb)bulbs.push(o);
   const count=pos.count,xyz=new Float32Array(count*3),projected=new Float32Array(count*3),clipW=new Float32Array(count),shades=new Float32Array(count),glints=new Float32Array(count),normals=geo.attributes.normal;normalMatrix.getNormalMatrix(o.matrixWorld);
   for(let i=0;i<count;i++){o.getVertexPosition(i,tmp);tmp.applyMatrix4(o.matrixWorld);const j=i*3;xyz[j]=tmp.x;xyz[j+1]=tmp.y;xyz[j+2]=tmp.z;const ve=camera.matrixWorldInverse.elements;clipW[i]=-(ve[2]*tmp.x+ve[6]*tmp.y+ve[10]*tmp.z+ve[14]);tmp.applyMatrix4(vp);projected[j]=(tmp.x+1)*w*.5;projected[j+1]=(1-tmp.y)*h*.5;projected[j+2]=tmp.z;
    if(normals){tmp.fromBufferAttribute(normals,i).applyNormalMatrix(normalMatrix);shades[i]=.43+Math.max(0,tmp.dot(light))*.63+tmp.y*.09;half.set(xyz[j],xyz[j+1],xyz[j+2]);half.subVectors(camera.position,half).normalize().add(light).normalize();glints[i]=Math.pow(Math.max(0,tmp.dot(half)),9)+.36*Math.pow(Math.max(0,tmp.x*(-.72)+tmp.z*.69),6);}}
   const index=geo.index,slots=index?index.count:count,groups=Array.isArray(o.material)&&geo.groups.length?geo.groups:[{start:0,count:slots,materialIndex:0}],uv=geo.attributes.uv;
   // Actual scene geometry, material colours and decoded local textures.
   for(const g of groups){const mat=Array.isArray(o.material)?o.material[g.materialIndex]:o.material;if(!mat?.visible||!mat.color)continue;
    const base=mat.color,vertex=mat.vertexColors&&geo.getAttribute('color'),basic=mat.isMeshBasicMaterial,texture=uv&&texPixels(mat.map),alpha=mat.transparent?mat.opacity:1,colors=new Float32Array(count*3);
    if(mat.map&&mat.transparent&&!texture)continue;
    for(let i=0;i<count;i++){const j=i*3,metal=mat.metalness||0,shade=basic?1:(normals?shades[i]:.80)+metal*(.05+.47*glints[i]),emissive=mat.emissiveIntensity||0;colors[j]=srgb(base.r*shade*(vertex?vertex.getX(i):1)*(o.userData.nightGlow?1:.30+.70*d)+(mat.emissive?.r||0)*emissive*.32);colors[j+1]=srgb(base.g*shade*(vertex?vertex.getY(i):1)*(o.userData.nightGlow?1:.43+.57*d)+(mat.emissive?.g||0)*emissive*.32);colors[j+2]=srgb(base.b*shade*(vertex?vertex.getZ(i):1)*(o.userData.nightGlow?1:.60+.40*d)+(mat.emissive?.b||0)*emissive*.32);}
    // Box geometry has per-side groups even if every face uses one material;
    // these groups keep material arrays correct.
    for(let i=g.start,end=Math.min(g.start+g.count,slots);i+2<end;i+=3){const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2,A=ia*3,B=ib*3,C=ic*3;
     if(clipW[ia]<camera.near||clipW[ib]<camera.near||clipW[ic]<camera.near)continue;let az=projected[A+2],bz=projected[B+2],cz=projected[C+2],z=(az+bz+cz)/3;if(!Number.isFinite(z)||z>1.001||z<-.99)continue;
     const ax=projected[A],ay=projected[A+1],bx=projected[B],by=projected[B+1],cx=projected[C],cy=projected[C+1];if(Math.max(ax,bx,cx)<-2||Math.min(ax,bx,cx)>w+2||Math.max(ay,by,cy)<-2||Math.min(ay,by,cy)>h+2)continue;
     a.fromArray(xyz,A);b.fromArray(xyz,B);c.fromArray(xyz,C);normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();view.subVectors(camera.position,a);if(normal.dot(view)<0&&mat.side!==T.DoubleSide)continue;
     const f={ax,ay,bx,by,cx,cy,az,bz,cz,z,ar:colors[A],ag:colors[A+1],ab:colors[A+2],br:colors[B],bg:colors[B+1],bb:colors[B+2],cr:colors[C],cg:colors[C+1],cb:colors[C+2],alpha,tex:texture};
     if(texture){f.au=uv.getX(ia);f.av=uv.getY(ia);f.bu=uv.getX(ib);f.bv=uv.getY(ib);f.cu=uv.getX(ic);f.cv=uv.getY(ic);}
     if(mat.transparent||o.userData.brandDecal)transparent.push(f);else raster(f,depth,pixels,w,h,true);
    }
   }
  });
  transparent.sort((a,b)=>b.z-a.z);for(const f of transparent)raster(f,depth,pixels,w,h,false);ctx.putImageData(image,0,0);
  // Soft additive halo from actual 3D bulb positions; use depth to avoid lighting through walls.
  if(bulbs.length){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(1,(1-d)*.91);for(const obj of bulbs){tmp.setFromMatrixPosition(obj.matrixWorld);const dist=tmp.distanceTo(camera.position),r=obj.userData.nightBulb;view.copy(camera.position).sub(tmp).normalize();tmp.addScaledVector(view,r*.95).applyMatrix4(vp);const x=(tmp.x+1)*w/2,y=(1-tmp.y)*h/2;if(x<0||x>=w||y<0||y>=h||tmp.z>1||tmp.z<-1)continue;const idx=Math.floor(y)*w+Math.floor(x);if(tmp.z>depth[idx]+.00012)continue;const radius=Math.max(2.5,Math.min(18,r*3.5*h/(2*Math.tan((camera.fov||35)*Math.PI/360)*Math.max(1,dist))));const hex=obj.material.color.getHexString(),g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,'#fff5dc');g.addColorStop(.26,'#'+hex+'d9');g.addColorStop(.58,'#'+hex+'59');g.addColorStop(1,'#'+hex+'00');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);}ctx.restore();}
 }
}
