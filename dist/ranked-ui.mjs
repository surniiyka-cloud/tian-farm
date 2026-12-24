const $=id=>document.getElementById(id);
export function initRankedUI(client,{onRegister,onLeave,notify,fmtCity,required=false}){
 const dialog=$('rank-dialog'),status=$('rank-status'),list=$('rank-list');
 function showStatus(text){status.textContent=text;}
 function entryMode(on){
  dialog.dataset.entry=String(on);
  $('rank-title').textContent=on?'Добро пожаловать!':'Рейтинг фермеров';
  $('rank-close').hidden=on;$('rank-entry-brand').hidden=!on;
  $('rank-form-caption').textContent=on?'Выбери игровое имя, чтобы открыть свою ферму и участвовать в общем рейтинге. Имя будет видно другим игрокам.':'Для участия в рейтинге будет создана новая ферма. Старое локальное сохранение останется отдельно. Ник будет публичным.';
 }
 function openEntry(){
  if(!required||client.ready)return;
  entryMode(true);
  if(!dialog.open)dialog.showModal();
  draw();
 }
 dialog.addEventListener('cancel',e=>{if(required&&!client.ready)e.preventDefault();});
 dialog.addEventListener('close',()=>{if(required&&!client.ready)openEntry();});
 function draw(){
  const profile=client.profile,active=client.active,ready=client.ready;
  if(required&&!ready&&!dialog.open){entryMode(true);dialog.showModal();}
  if(dialog.dataset.entry==='true'&&ready){entryMode(false);dialog.close();showStatus('');notify?.('Добро пожаловать, '+profile.name+'! Код для входа можно сохранить в настройках профиля.');}
  $('profile-label').textContent=profile?profile.name:active?'Подключение':'Рейтинг';
  $('rank-form').hidden=active;$('rank-signed').hidden=!active;$('rank-name-current').textContent=profile?.name||'Подключение…';
  $('rank-reconnect').hidden=!active||ready;$('rank-reconnect').disabled=client.busy;
  $('rank-reconnect').textContent=client.busy?'Проверяем подключение…':'Подключиться снова';
  $('rank-leave').disabled=client.busy;$('rank-register').disabled=client.busy;$('rank-login-button').disabled=client.busy;
  $('rank-copy-code').disabled=!active;
  $('rank-network-mode').textContent=ready?'Онлайн · проверяемая ферма':active?'Подключение к серверу':required?'Начни своё фермерское приключение':'Локальная ферма · вне рейтинга';
 }
 async function refresh(){try{const r=await client.leaders();list.replaceChildren();if(!r.leaders?.length){const empty=document.createElement('p');empty.className='rank-empty';empty.textContent='Пока нет игроков. Стань первым!';list.append(empty);return;}
  for(const p of r.leaders){const row=document.createElement('div');row.className='rank-row';const rank=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong'),meta=document.createElement('small');rank.textContent=String(p.rank);name.textContent=p.name;score.textContent=p.score.toLocaleString('ru-RU');meta.textContent=p.cities+' / 20 городов · '+p.orders+' поставок';row.append(rank,name,score,meta);list.append(row);}
 }catch(e){list.textContent=e.message;}}
 function open(){if(required&&!client.ready){openEntry();return;}entryMode(false);draw();if(!dialog.open)dialog.showModal();refresh();}
 $('player-profile').addEventListener('click',open);
 $('profile-settings').addEventListener('click',()=>{$('help-dialog').close();open();});
 $('rank-close').addEventListener('click',()=>{if(!required||client.ready)dialog.close();});
 $('rank-refresh').addEventListener('click',refresh);
 $('rank-form').addEventListener('submit',async e=>{e.preventDefault();const name=$('rank-name').value.trim();if(name.length<2)return;showStatus('Создаём игровую ферму…');try{onRegister?.();await client.register(name);showStatus('Готово! Сохрани код входа, чтобы восстановить аккаунт на другом устройстве.');draw();refresh();}catch(e){showStatus(e.message);draw();}});
 $('rank-login-button').addEventListener('click',async()=>{const token=$('rank-login-code').value.trim();if(!token)return;showStatus('Подключаемся…');try{onRegister?.();await client.login(token);$('rank-login-code').value='';showStatus('Вход выполнен.');draw();refresh();}catch(e){showStatus(e.message);draw();}});
 $('rank-reconnect').addEventListener('click',async()=>{connecting();try{await client.resume();showStatus('Подключено.');}catch(e){connectionError(e);}draw();});
 $('rank-copy-code').addEventListener('click',async()=>{const v=client.token;$('rank-code').value=v;$('rank-code').hidden=false;try{await navigator.clipboard.writeText(v);showStatus('Код скопирован. Храни его в секрете.');}catch{showStatus('Скопируй код вручную. Храни его в секрете.');$('rank-code').select();}});
 $('rank-leave').addEventListener('click',()=>{if(!confirm('Выйти из аккаунта? Сначала сохрани код входа, чтобы вернуться.'))return;client.leave();onLeave?.();$('rank-code').value='';$('rank-code').hidden=true;showStatus(required?'Войди или создай новую ферму.':'Ты в локальном режиме.');if(required)openEntry();else{draw();refresh();}});
 function connecting(){showStatus('Проверяем сервер. Сохранение не потеряется.');}
 function connectionError(error){openEntry();draw();showStatus((error?.message||'Не удалось подключиться.')+' Аккаунт сохранён. Нажми «Подключиться снова».');}
 return {draw,open,openEntry,refresh,connectionError,connecting};
}
