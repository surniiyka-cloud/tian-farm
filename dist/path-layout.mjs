// Orthogonal road network: square joined corners, no overlapping pavement or interior curbs.
const EPS=1e-7;
const between=(n,a,b)=>n>=Math.min(a,b)-EPS&&n<=Math.max(a,b)+EPS;
const round=n=>Math.round(n*1e7)/1e7;
export function roadFootprints(paths){
 return paths.map(([x,z,X,Z,w],i)=>{
  const horizontal=z===Z;
  const extension=(px,pz)=>paths.reduce((ext,[a,b,c,d,otherWidth],j)=>{
   if(i===j)return ext;
   const intersects=horizontal?a===c&&Math.abs(a-px)<EPS&&between(pz,b,d):b===d&&Math.abs(b-pz)<EPS&&between(px,a,c);
   return intersects?Math.max(ext,otherWidth/2):ext;
  },0);
  const start=extension(x,z),end=extension(X,Z),sign=horizontal?Math.sign(X-x):Math.sign(Z-z);
  const a=horizontal?x-sign*start:z-sign*start,b=horizontal?X+sign*end:Z+sign*end;
  return (horizontal?[Math.min(a,b),z-w/2,Math.max(a,b),z+w/2]:[x-w/2,Math.min(a,b),x+w/2,Math.max(a,b)]).map(round);
 });
}
export const rectContains=(r,x,z)=>x>r[0]-EPS&&x<r[2]+EPS&&z>r[1]-EPS&&z<r[3]+EPS;
export function rectIntersection(a,b){
 const r=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
 return r[2]-r[0]>EPS&&r[3]-r[1]>EPS?r:null;
}
// Partition the union on every edge coordinate. Each cell belongs to pavement OR curb,
// never both. The curb is the outer band of the entire network, not of individual paths.
export function roadLayout(paths,curbWidth=.075){
 const footprints=roadFootprints(paths),outer=footprints.map(([x,z,X,Z])=>[x-curbWidth,z-curbWidth,X+curbWidth,Z+curbWidth].map(round));
 const boundaries=(axis)=>[...new Set([...footprints,...outer].flatMap(r=>[r[axis],r[axis+2]]))].sort((a,b)=>a-b);
 const xs=boundaries(0),zs=boundaries(1),pavement=[],curbs=[];
 for(let j=0;j<zs.length-1;j++){
  const z=zs[j],Z=zs[j+1],midZ=(z+Z)/2;
  let previous=null;
  for(let i=0;i<xs.length-1;i++){
   const x=xs[i],X=xs[i+1],midX=(x+X)/2;
   const kind=footprints.some(r=>rectContains(r,midX,midZ))?'pavement':outer.some(r=>rectContains(r,midX,midZ))?'curbs':null;
   if(!kind){previous=null;continue;}
   if(previous?.kind===kind)previous.rect[2]=X;
   else{const rect=[x,z,X,Z];(kind==='pavement'?pavement:curbs).push(rect);previous={kind,rect};}
  }
 }
 // Join identical horizontal spans vertically to eliminate needless mesh seams.
 const merge=rows=>{const out=[];for(const r of rows){const prior=out.find(q=>q[0]===r[0]&&q[2]===r[2]&&q[3]===r[1]);if(prior)prior[3]=r[3];else out.push(r.slice());}return out;};
 return{footprints,pavement:merge(pavement),curbs:merge(curbs)};
}
// A continuous staggered brick grid across junctions, clipped to pavement (never curb).
export function brickLayout(pavement){
 if(!pavement.length)return [];
 const width=.44,depth=.24,gap=.013,minX=Math.min(...pavement.map(r=>r[0])),maxX=Math.max(...pavement.map(r=>r[2])),minZ=Math.min(...pavement.map(r=>r[1])),maxZ=Math.max(...pavement.map(r=>r[3]));
 const bricks=[];
 for(let j=Math.floor(minZ/depth);j<=Math.floor(maxZ/depth);j++){
  const shift=(j%2===0?0:width/2);
  for(let i=Math.floor((minX-shift)/width);i<=Math.floor((maxX-shift)/width);i++){
   const r=[i*width+shift+gap/2,j*depth+gap/2,(i+1)*width+shift-gap/2,(j+1)*depth-gap/2];
   const shade=((i*3+j*2)%5+5)%5;
   for(const p of pavement){const rect=rectIntersection(r,p);if(rect)bricks.push({rect,shade});}
  }
 }
 return bricks;
}

// Trace the union's exposed perimeter and simplify it into real outline
// loops. A sidewalk's inside/outside corners can then be softly filleted
// without gaps, internal curb walls or multiple overlapping road tiles.
export function roadOutlines(rects){
 if(!rects.length)return [];
 const xs=[...new Set(rects.flatMap(r=>[r[0],r[2]]))].sort((a,b)=>a-b),zs=[...new Set(rects.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b);
 const used=new Set(),edges=new Map(),key=(x,z)=>x+':'+z;
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++)if(rects.some(r=>rectContains(r,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)))used.add(key(i,j));
 const edge=(a,b,c,d)=>{const k=key(a,b);if(!edges.has(k))edges.set(k,[]);edges.get(k).push([c,d]);};
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){if(!used.has(key(i,j)))continue;
  if(!used.has(key(i,j-1)))edge(i,j,i+1,j);
  if(!used.has(key(i+1,j)))edge(i+1,j,i+1,j+1);
  if(!used.has(key(i,j+1)))edge(i+1,j+1,i,j+1);
  if(!used.has(key(i-1,j)))edge(i,j+1,i,j);
 }
 const loops=[];while(edges.size){const start=[...edges.keys()][0].split(':').map(Number),loop=[start],next=()=>{const p=loop.at(-1),k=key(...p),q=edges.get(k);if(!q?.length)return null;const t=q.pop();if(!q.length)edges.delete(k);return t;};
  for(let j=0;j<10000;j++){const v=next();if(!v)break;if(v[0]===start[0]&&v[1]===start[1])break;loop.push(v);}
  const points=loop.map(([i,j])=>[xs[i],zs[j]]),corners=points.filter((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];return Math.abs((p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]))>EPS;});if(corners.length>=3)loops.push(corners);
 }
 return loops;
}
