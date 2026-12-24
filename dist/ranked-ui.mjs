const $=id=>document.getElementById(id);
export function initRankedUI(client,{onRegister,onLeave,notify,fmtCity}){
 const dialog=$('rank-dialog'),status=$('rank-status'),list=$('rank-list');
 function showStatus(text){status.textContent=text;}
 function draw(){
  const profile=client.profile,active=client.active,ready=client.ready;
  $('profile-label').textContent=profile?profile.name:active?'Подключение':'Рейтинг';
  $('rank-form').hidden=active;$('rank-signed').hidden=!active;$('rank-name-current').textContent=profile?.name||'Подключение…';
  $('rank-reconnect').hidden=!active||ready;
  $('rank-leave').disabled=client.busy;$('rank-register').disabled=client.busy;$('rank-login-button').disabled=client.busy;
  $('rank-copy-code').disabled=!active||client.busy;
  $('rank-network-mode').textContent=ready?'Онлайн · проверяемая ферма':active?'Подключение к серверу':'Локальная ферма · вне рейтинга';
 }
 async function refresh(){try{const r=await client.leaders();list.replaceChildren();if(!r.leaders?.length){const empty=document.createElement('p');empty.className='rank-empty';empty.textContent='Пока нет игроков. Стань первым!';list.append(empty);return;}
  for(const p of r.leaders){const row=document.createElement('div');row.className='rank-row';const rank=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong'),meta=document.createElement('small');rank.textContent=String(p.rank);name.textContent=p.name;score.textContent=p.score.toLocaleString('ru-RU');meta.textContent=p.cities+' / 20 городов · '+p.orders+' поставок';row.append(rank,name,score,meta);list.append(row);}
 }catch(e){list.textContent=e.message;}}
 function open(){draw();dialog.showModal();refresh();}
 $('player-profile').addEventListener('click',open);
 $('profile-settings').addEventListener('click',()=>{$('help-dialog').close();open();});
 $('rank-close').addEventListener('click',()=>dialog.close());
 $('rank-refresh').addEventListener('click',refresh);
 $('rank-form').addEventListener('submit',async e=>{e.preventDefault();const name=$('rank-name').value.trim();if(name.length<2)return;showStatus('Создаём игровую ферму…');try{onRegister?.();await client.register(name);showStatus('Готово! Сохрани код входа, чтобы восстановить аккаунт на другом устройстве.');draw();refresh();}catch(e){showStatus(e.message);draw();}});
 $('rank-login-button').addEventListener('click',async()=>{const token=$('rank-login-code').value.trim();if(!token)return;showStatus('Подключаемся…');try{onRegister?.();await client.login(token);$('rank-login-code').value='';showStatus('Вход выполнен.');draw();refresh();}catch(e){showStatus(e.message);draw();}});
 $('rank-reconnect').addEventListener('click',async()=>{try{await client.resume();showStatus('Подключено.');}catch(e){showStatus(e.message);}draw();});
 $('rank-copy-code').addEventListener('click',async()=>{const v=client.token;$('rank-code').value=v;$('rank-code').hidden=false;try{await navigator.clipboard.writeText(v);showStatus('Код скопирован. Храни его в секрете.');}catch{showStatus('Скопируй код вручную. Храни его в секрете.');$('rank-code').select();}});
 $('rank-leave').addEventListener('click',()=>{if(!confirm('Выйти из аккаунта? Сначала сохрани код входа, чтобы вернуться.'))return;client.leave();onLeave?.();$('rank-code').value='';$('rank-code').hidden=true;showStatus('Ты в локальном режиме.');draw();refresh();});
 return {draw,open,refresh};
}
