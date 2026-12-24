import {makeBackup,readBackup} from './save-backup.mjs?v=2419';
export function initBackupUI({getState,save,currentMode,applyBackup,cityName,fmt}){
 const $=id=>document.getElementById(id);
 const status=$('backup-status'),entry=$('backup-import-code'),file=$('backup-file'),confirm=$('backup-confirm'),inspect=$('backup-inspect');
 let pending=null;
 function message(text,error=false){status.textContent=text;status.dataset.error=String(error);}
 function resetPending(){pending=null;confirm.hidden=true;}
 function snapshot(){save();return makeBackup(getState(),currentMode);}
 $('backup-copy').addEventListener('click',async()=>{
  const text=snapshot(),box=$('backup-export-code');box.hidden=false;box.value=text;
  try{await navigator.clipboard.writeText(text);message('Код скопирован. Вставь его в Заметки или другой безопасный документ.');}
  catch{box.focus();box.select();message('Выдели и скопируй код, затем сохрани его в Заметках.');}
 });
 $('backup-save').addEventListener('click',async()=>{
  const text=snapshot(),name='tian-farm-'+new Date().toISOString().slice(0,10)+'.json';
  const f=new File([text],name,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Сохранение ТИАН-Фермы'});message('Проверь, что файл сохранён в «Файлах» на iPhone.');return;}catch(e){if(e?.name==='AbortError'){message('Сохранение отменено.');return;}}}
  const link=document.createElement('a'),url=URL.createObjectURL(f);link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);message('Файл подготовлен. Проверь папку загрузок.');
 });
 function inspectText(text){
  resetPending();try{pending=readBackup(text,currentMode);const city=cityName(pending.city);message('Найдено: '+city+', '+pending.cows+' коров, '+fmt(pending.money)+' монет. Восстановление заменит только текущую игру.');confirm.hidden=false;}
  catch(e){message(e.message||'Не удалось открыть сохранение.',true);}
 }
 entry.addEventListener('input',resetPending);
 inspect.addEventListener('click',()=>inspectText(entry.value));
 file.addEventListener('change',async()=>{resetPending();const chosen=file.files?.[0];if(!chosen)return;try{if(chosen.size>2*1024*1024)throw Error('Файл слишком большой.');const text=await chosen.text();entry.value=text;inspectText(text);}catch(e){message(e.message||'Не удалось прочитать файл.',true);}finally{file.value='';}});
 confirm.addEventListener('click',()=>{if(!pending)return;try{applyBackup(pending.state);message('Сохранение восстановлено. Игра обновляется.');resetPending();}catch(e){message(e.message||'Не удалось записать сохранение.',true);}});
 return{reset(){resetPending();entry.value='';$('backup-export-code').hidden=true;$('backup-export-code').value='';message('Копия хранится только у тебя.');}};
}
