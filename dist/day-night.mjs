// A purely visual, accelerated day. It never advances farm economy or cooldowns.
export const DAY_PERIOD=12*60*1000;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function skyFrame(now=Date.now(),epoch=now,mode='auto'){
 const total=mode==='day'?12*60:mode==='night'?23*60:((12*60+(now-epoch)*1440/DAY_PERIOD)%1440+1440)%1440;
 const hour=total/60,daylight=smooth(5,8,hour)*(1-smooth(17,20,hour)),night=1-daylight;
 const phase=hour<5||hour>=20?'night':hour<8?'dawn':hour<17?'day':'dusk';
 const time=String(Math.floor(total/60)).padStart(2,'0')+':'+String(Math.floor(total%60)).padStart(2,'0');
 return {hour,daylight,night,phase,time,icon:phase==='night'?'☾':phase==='day'?'☀':'◐'};
}

// The fixed marker at the top points to the current position of the 24-hour dial.
export const clockAngle=hour=>(12-hour)*15;
