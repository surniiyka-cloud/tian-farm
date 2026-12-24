import {restore} from './game.mjs?v=2419';
const FORMAT='tian-farm-backup',MAX_SIZE=2*1024*1024;
const modes=['normal','preview','training'];
export function makeBackup(state,mode='normal',now=Date.now()){
 if(!modes.includes(mode))throw Error('Неизвестный режим.');
 return JSON.stringify({format:FORMAT,version:1,mode,createdAt:now,state});
}
export function readBackup(source,mode='normal',now=Date.now()){
 const text=String(source||'').trim();
 if(!text||text.length>MAX_SIZE)throw Error('Файл пустой или слишком большой.');
 let data;try{data=JSON.parse(text);}catch{throw Error('Не удалось прочитать файл. Выбери сохранение ТИАН-Фермы.');}
 if(data?.format!==FORMAT||data.version!==1||!modes.includes(data.mode))throw Error('Это не резервная копия ТИАН-Фермы.');
 if(data.mode!==mode)throw Error('Сохранение создано в другом режиме игры.');
 const raw=data.state;
 if(raw?.version!==1||raw.rulesRevision!==3||!raw.levels||!raw.network||!Number.isFinite(raw.last))throw Error('Сохранение повреждено.');
 for(const k of ['money','milk','earned','collected','taps','orders'])if(!Number.isFinite(raw[k])||raw[k]<0)throw Error('Сохранение повреждено.');
 if(mode==='normal'&&raw.network.previewReady)throw Error('Нельзя перенести тестовый прогресс в основную игру.');
 for(const n of Object.values(raw.levels))if(!Number.isInteger(n)||n<0||n>100)throw Error('Сохранение повреждено.');
 // Ensure the normal restore routine really recognises the snapshot: invalid
 // input can fall back to a fresh farm, which must never silently replace a save.
 const checked=restore(JSON.stringify(raw),raw.last).state;
 if(checked.rulesRevision!==3||checked.network?.active!==raw.network.active||checked.money!==raw.money||checked.earned!==raw.earned||checked.orders!==raw.orders||checked.levels.cow!==raw.levels.cow)throw Error('Сохранение повреждено или несовместимо.');
 const state=restore(JSON.stringify(raw),now).state;
 return{state,createdAt:data.createdAt,city:state.network.active,cows:state.levels.cow,money:state.money};
}
