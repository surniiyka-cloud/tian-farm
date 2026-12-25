import {recordCommand} from './command-capture.mjs?v=241';
import {shopProducts} from './catalog.mjs?v=2421';
import {cityIndex} from './farm-rules.mjs?v=2421';
export function rankChallengeStart(s,id,now=Date.now()){
 recordCommand('challengeStart',[id]);
 if(!s.ranked||!s.rankChallenge||!['memory','sort','fly'].includes(id))return false;
 s.rankChallenge.starts??={};s.rankChallenge.starts[id]=now;return true;
}
const rng=(seed,n)=>{let x=(seed+Math.imul(n+1,0x9e3779b9))|0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return (x>>>0)/4294967296;};
export const memoryLength=s=>5+Math.min(3,Math.floor(cityIndex(s)/4));
export const rankMemorySequence=s=>Array.from({length:memoryLength(s)},(_,i)=>Math.floor(rng(s.rankChallenge.seed+24,i)*4));
export function rankSortItem(s,i){const list=shopProducts.filter(p=>p.photo||p.image);return list[Math.floor(rng(s.rankChallenge.seed+71,i)*list.length)];}
export const rankSortTarget=s=>8+Math.min(4,Math.floor(cityIndex(s)/5));
export function rankChallengeValid(s,id,proof,now=Date.now()){
 const started=s.rankChallenge?.starts?.[id],elapsed=now-started;
 if(!Number.isFinite(started)||elapsed<0)return false;
 if(id==='memory'){const seq=rankMemorySequence(s);return elapsed>=3000+seq.length*300+seq.length*120&&elapsed<=120000&&Array.isArray(proof)&&proof.length===seq.length&&seq.every((v,i)=>proof[i]===v);}
 if(id==='sort'){if(!Array.isArray(proof)||proof.length>40||elapsed<proof.length*100)return false;let correct=0,errors=0;for(let i=0;i<proof.length;i++){if(proof[i]===rankSortItem(s,i).group)correct++;else errors++;}return correct>=rankSortTarget(s)&&elapsed+errors*3000<=36000;}
 if(id==='fly'){return Number.isInteger(proof)&&proof>=8&&proof<=13&&elapsed>=proof*130&&elapsed<=17000;}
 return false;
}
