// Oriented rectangles approximate the calf body (including head and tail).
// Each proposed movement/turn is tested against every other animal and the pen.
const axes=a=>[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
export const calfFootprint=(x,z,angle,scale=1)=>({x,z,angle,scale});
function shape(c){const [side,forward]=axes(c.angle),scale=c.scale||1;return{center:[c.x+forward[0]*.105*scale,c.z+forward[1]*.105*scale],side,forward,w:.455*scale,l:1.07*scale};}
const support=(s,a)=>Math.abs(dot(s.side,a))*s.w+Math.abs(dot(s.forward,a))*s.l;
export function calfOverlap(a,b,gap=.025){const A=shape(a),B=shape(b),delta=[B.center[0]-A.center[0],B.center[1]-A.center[1]];for(const axis of [A.side,A.forward,B.side,B.forward])if(Math.abs(dot(delta,axis))>=support(A,axis)+support(B,axis)+gap)return false;return true;}
const legacyBounds={left:-2,right:4.5,back:.83,front:6};
export function insidePen(c,bounds=legacyBounds){const a=shape(c),ex=support(a,[1,0]),ez=support(a,[0,1]);return a.center[0]-ex>=bounds.left+.09&&a.center[0]+ex<=bounds.right-.09&&a.center[1]-ez>=bounds.back+.13&&a.center[1]+ez<=bounds.front-.09;}
const turn=(a,b,max)=>a+Math.max(-max,Math.min(max,Math.atan2(Math.sin(b-a),Math.cos(b-a))));
function obstacles(c,bounds=legacyBounds){const a=shape(c),r=bounds===legacyBounds?[[-.8,1.15],[3.6,1.15]]:[[bounds.left+.89,bounds.back+.35],[bounds.right-.89,bounds.back+.35]];return r.some(([x,z])=>calfOverlap(c,{x,z,angle:Math.PI/2,scale:.62},.03));}
export function canOccupy(c,others,bounds=legacyBounds){return insidePen(c,bounds)&&!obstacles(c,bounds)&&!others.some(o=>calfOverlap(c,o));}
// Signed overlap depth. An already crowded animal may move away smoothly,
// but it must never move deeper into another cow's body.
export function calfPenetration(a,b,gap=0){const A=shape(a),B=shape(b),delta=[B.center[0]-A.center[0],B.center[1]-A.center[1]];let min=Infinity;for(const axis of [A.side,A.forward,B.side,B.forward])min=Math.min(min,support(A,axis)+support(B,axis)+gap-Math.abs(dot(delta,axis)));return Math.max(0,min);}
const safeAgainst=(current,next,others,gap=.085)=>others.every(o=>{const before=calfPenetration(current,o,gap),after=calfPenetration(next,o,gap);return after<=.00001||(before>.00001&&after<before-.00001);});
// Use a single steering target and turn only when space is clear. No switching
// between opposite detours from frame to frame; a blocked cow simply stops.
function steer(current,others,goal,dt,bounds,speed,gap,stop=.10){
 const dx=goal.x-current.x,dz=goal.z-current.z,dist=Math.hypot(dx,dz);if(dist<stop)return null;
 dt=Math.min(.18,Math.max(0,dt));const angle=Math.atan2(dx,dz),next=turn(current.angle,angle,dt*1.65),diff=Math.abs(Math.atan2(Math.sin(angle-current.angle),Math.cos(angle-current.angle)));
 const valid=c=>(!bounds||insidePen(c,bounds)&&!obstacles(c,bounds))&&safeAgainst(current,c,others,gap);
 if(diff>.24){const rotating={...current,angle:next};return valid(rotating)?rotating:null;}
 const step=Math.min(dist,dt*speed*Math.max(.28,Math.cos(diff))),candidate={...current,x:current.x+Math.sin(next)*step,z:current.z+Math.cos(next)*step,angle:next};
 return valid(candidate)?candidate:null;
}
export function chooseSeparationStep(current,others,dt,bounds=legacyBounds){
 const overlap=others.reduce((sum,o)=>sum+calfPenetration(current,o,.035),0);if(overlap<.002)return null;
 const n=Math.min(.18,dt)*.29,dir=[Math.sin(current.angle),Math.cos(current.angle)],choices=[1,-1].map(s=>({...current,x:current.x+dir[0]*n*s,z:current.z+dir[1]*n*s})).filter(c=>insidePen(c,bounds)&&!obstacles(c,bounds)&&safeAgainst(current,c,others,.035)).map(c=>({c,score:others.reduce((sum,o)=>sum+calfPenetration(c,o,.035),0)})).filter(a=>a.score<overlap-.0001).sort((a,b)=>a.score-b.score);return choices[0]?.c||null;
}
export function chooseStep(current,others,goal,dt,bounds=legacyBounds){return chooseSeparationStep(current,others,dt,bounds)||steer(current,others,goal,dt,bounds,.64,.085,.12);}
export function chooseLedStep(current,others,goal,dt,bounds=null){return steer(current,others,goal,dt,bounds,1.08,.065,.09);}
// Small grid route for a led cow; all waypoints lie inside the real fence and
// respect the oriented footprint of the cow, equipment, and other animals.
export function findPenRoute(current,others,goal,bounds){
 const step=.48,limit=260,gridStart={x:current.x,z:current.z},to=(ix,iz)=>({x:gridStart.x+ix*step,z:gridStart.z+iz*step}),key=(x,z)=>x+':'+z;
 const direct=(from,target)=>{const a=Math.atan2(target.x-from.x,target.z-from.z),d=Math.hypot(target.x-from.x,target.z-from.z),n=Math.max(1,Math.ceil(d/.22));for(let j=1;j<=n;j++){const f=j/n,c={x:from.x+(target.x-from.x)*f,z:from.z+(target.z-from.z)*f,angle:a,scale:current.scale};if(!canOccupy(c,others,bounds))return false;}return true;};
 if(direct(current,goal))return [goal];
 const queue=[{ix:0,iz:0,g:0,score:0,prev:null}],seen=new Map([[key(0,0),0]]);let visited=0;
 while(queue.length&&visited++<limit){queue.sort((a,b)=>a.score-b.score);const cur=queue.shift(),pos=to(cur.ix,cur.iz);
  if(Math.hypot(goal.x-pos.x,goal.z-pos.z)<1.9&&direct(pos,goal)){const route=[goal];for(let q=cur;q?.prev;q=q.prev)route.unshift(to(q.ix,q.iz));return route;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ix=cur.ix+dx,iz=cur.iz+dz,p=to(ix,iz),g=cur.g+Math.hypot(dx,dz);if(seen.has(key(ix,iz))&&seen.get(key(ix,iz))<=g||!direct(pos,p))continue;seen.set(key(ix,iz),g);queue.push({ix,iz,g,score:g+Math.hypot(goal.x-p.x,goal.z-p.z)/step,prev:cur});}
 }return null;
}
export const spawnPoints=[[1.15,3.55],[-1.02,2.1],[1.15,2.1],[3.33,2.1],[-1.02,3.55],[3.33,3.55],[-1.02,4.96],[1.15,4.96],[3.33,4.96]];
