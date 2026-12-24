// Orthographic farm map. All coordinates on the ground use a single projection;
// different camera scenes use different layouts rather than resizing the hero.
export const mapViewBox='0 0 420 340';
export const project=(u,v)=>[210+24*(u-v),68+14*(u+v)];
const pair=([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`;
const polygon=(u1,v1,u2,v2)=>[project(u1,v1),project(u2,v1),project(u2,v2),project(u1,v2)].map(pair).join(' ');
export const cowSlots=[
 {id:0,u:6.1,v:6.1},
 {id:1,u:4.4,v:5.0},
 {id:2,u:6.7,v:4.0},
 {id:3,u:4.25,v:7.0},
 {id:4,u:7.2,v:7.1},
 {id:5,u:7.45,v:5.7}
].map(s=>({...s,xy:project(s.u,s.v)})).sort((a,b)=>a.xy[1]-b.xy[1]);
function fenceSegment(a,b){
 const [x,y]=a,[x2,y2]=b;
 let s='';
 for(const h of [6,12]){
   s+=`<path d="M${x} ${y-h} L${x2} ${y2-h}" fill="none" stroke="#816343" stroke-width="3.3" stroke-linecap="round"/><path d="M${x} ${y-h-1} L${x2} ${y2-h-1}" fill="none" stroke="#ddbf88" stroke-width="2.1" stroke-linecap="round"/>`;
 }
 s+=`<path d="M${x} ${y+1}V${y-15}" stroke="#8f6e45" stroke-width="4" stroke-linecap="round"/><path d="M${x-1} ${y}V${y-15}" stroke="#dfc18d" stroke-width="2" stroke-linecap="round"/>`;
 return s;
}
function fence(a,b,n=5,skip=-1){
 let s='';
 for(let i=0;i<n;i++){
  const t=i/n,t2=(i+1)/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],q=[a[0]+(b[0]-a[0])*t2,a[1]+(b[1]-a[1])*t2];
  if(i!==skip)s+=fenceSegment(p,q);
 }
 return s;
}
const p0=project(3.2,3.0),p1=project(8,3.0),p2=project(8,8),p3=project(3.2,8);
export const mapGround=`
<defs>
 <linearGradient id="isograss" x2=".8" y2="1"><stop stop-color="#b4c68d"/><stop offset="1" stop-color="#82a564"/></linearGradient>
 <linearGradient id="isopaddock" x2=".7" y2="1"><stop stop-color="#acc483"/><stop offset="1" stop-color="#94b374"/></linearGradient>
 <linearGradient id="isoyard" x2=".2" y2="1"><stop stop-color="#d8c6a1"/><stop offset="1" stop-color="#c5ad84"/></linearGradient>
 <filter id="isograin"><feTurbulence type="fractalNoise" baseFrequency=".26" numOctaves="3" seed="23" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
 <filter id="isosoft"><feGaussianBlur stdDeviation="1.8"/></filter>
 <radialGradient id="isotree" cx=".28" cy=".2" r=".8"><stop stop-color="#c1cc81"/><stop offset=".45" stop-color="#96ad68"/><stop offset="1" stop-color="#4f7946"/></radialGradient>
 <radialGradient id="isobush" cx=".3" cy=".22" r=".9"><stop stop-color="#baca7c"/><stop offset="1" stop-color="#648a4e"/></radialGradient>
 <linearGradient id="isohay" x2="1" y2="1"><stop stop-color="#edcf8f"/><stop offset="1" stop-color="#a98342"/></linearGradient>
 <g id="iso-tree"><ellipse cx="9" cy="3" rx="19" ry="6" fill="#42623a44" filter="url(#isosoft)"/><path d="M-1 0v-30" stroke="#8d7048" stroke-width="5"/><path d="M-1 -8l7 -13" stroke="#a28455" stroke-width="2.5"/><ellipse cx="-3" cy="-33" rx="19" ry="24" fill="url(#isotree)"/><ellipse cx="-15" cy="-31" rx="12" ry="14" fill="url(#isotree)"/><ellipse cx="10" cy="-29" rx="13" ry="16" fill="url(#isotree)"/><ellipse cx="-5" cy="-48" rx="11" ry="9" fill="#c6d48b" opacity=".32"/></g>
 <g id="iso-bush"><ellipse cx="5" cy="2" rx="11" ry="4" fill="#42623a38" filter="url(#isosoft)"/><circle cx="-4" cy="-4" r="7" fill="url(#isobush)"/><circle cx="4" cy="-5" r="8" fill="url(#isobush)"/><circle cx="10" cy="-1" r="5" fill="url(#isobush)"/></g>
 <g id="iso-hay"><path d="M-9 -9L3 -15 13 -9 1 -3Z" fill="#e1c27a"/><path d="M-9 -9L1 -3 1 5 -9 -1Z" fill="#c39b52"/><path d="M1 -3L13 -9V-1L1 5Z" fill="url(#isohay)"/><path d="M-5 -11L6 -5V2M0 -13L10 -7V0" fill="none" stroke="#a78345" stroke-width=".8"/></g>
</defs>
<rect x="-12" y="-25" width="444" height="385" rx="18" fill="url(#isograss)"/>
<!-- The service roads use the same projected world axes as the paddock. -->
<polygon points="${polygon(-2,.1,10,1.3)}" fill="url(#isoyard)"/>
<polygon points="${polygon(1.0,1.25,2.0,9.3)}" fill="url(#isoyard)"/>
<polygon points="${polygon(.55,3.2,3.1,6.8)}" fill="#cec29c"/>
<polygon points="${polygon(3.2,3,8,8)}" fill="url(#isopaddock)" stroke="#6f9158" stroke-width="1.6"/>
<rect x="-12" y="-25" width="444" height="385" rx="18" opacity=".12" filter="url(#isograin)"/>
<g opacity=".55" fill="#e1d3ad">
 ${Array.from({length:25},(_,i)=>{const u=(i*1.73)%9-1,v=(i*.39)%2;const [x,y]=project(u,v);return `<ellipse cx="${x}" cy="${y}" rx="1.6" ry=".7"/>`}).join('')}
</g>
<g opacity=".48" stroke="#759654" stroke-width="1.2" fill="none">
 ${Array.from({length:46},(_,i)=>{const u=(i*1.371)%4.5+3.3,v=(i*2.193)%4.7+3.1;const [x,y]=project(u,v);return `<path d="M${x} ${y}l-1.6 -3m1.6 3l2 -3.2"/>`}).join('')}
</g>
<!-- Organic vegetation and decorative details keep the early farm from feeling empty. -->
<g aria-hidden="true">
 <use href="#iso-tree" transform="translate(24 118) scale(.8)"/>
 <use href="#iso-tree" transform="translate(49 99) scale(.65)"/>
 <use href="#iso-bush" transform="translate(86 105) scale(.9)"/>
 <use href="#iso-tree" transform="translate(378 105) scale(.8)"/>
 <use href="#iso-bush" transform="translate(350 107)"/>
 <use href="#iso-tree" transform="translate(388 277) scale(.9)"/>
 <use href="#iso-bush" transform="translate(356 295) scale(1.1)"/>
 <use href="#iso-tree" transform="translate(34 265) scale(.95)"/>
 <use href="#iso-bush" transform="translate(62 282) scale(1.05)"/>
 <use href="#iso-bush" transform="translate(77 260) scale(.8)"/>
 <use href="#iso-bush" transform="translate(307 303) scale(.85)"/>
 <use href="#iso-hay" transform="translate(86 179) scale(.85)"/>
 <use href="#iso-hay" transform="translate(99 186) scale(.85)"/>
 <ellipse cx="303" cy="218" rx="12" ry="6" fill="#829f66" opacity=".5"/>
 <path d="M294 215l14 -7 9 5 -14 7z" fill="#8c9f96" stroke="#71887c" stroke-width="1"/>
 <path d="M294 215l9 5v6l-9 -5z" fill="#ae9f83"/>
 <path d="M303 220l14 -7v6l-14 7z" fill="#9b886c"/>
 <path d="M296 215l11 -5 6 3 -11 5z" fill="#82b3ac"/>
</g>
<g id="back-paddock-fence">${fence(p0,p1)}${fence(p0,p3,5,2)}</g>`;
export const mapAnimals=`<g id="map-animals">${cowSlots.map(s=>{
 const [x,y]=s.xy,mirror=s.id%2===0?-1:1;
 return `<g class="map-animal" data-cow="${s.id}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="Открыть уход за коровами"><ellipse cx="2" cy="0" rx="14" ry="3.6" fill="#3c603d" opacity=".35" filter="url(#isosoft)"/><g transform="scale(${mirror} 1)"><image class="map-cow-art" href="./assets/passports/cow-1.webp" x="-22" y="-43" width="44" height="43" preserveAspectRatio="xMidYMax meet"/></g><rect x="-24" y="-46" width="48" height="49" fill="transparent"/></g>`;
}).join('')}</g>`;
export const frontFence=`<g id="front-paddock-fence" pointer-events="none">${fence(p3,p2)}${fence(p1,p2)}</g>`;
