import {managementOptions,setShift,configureEquipment,setLoadout} from './farm-management.mjs?v=2500';
import {productById} from './catalog.mjs?v=2421';
import {expertProductImage} from './expert.mjs?v=2500';
import {staffCard,coolerCard,labCard} from './passports.mjs?v=241';
import {activeCity} from './network.mjs?v=2500';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function initManagementUI({getState,action,notify}){
 const d=document.getElementById('management-dialog'),b=document.getElementById('management-body');let roles=[],load=[],tab='staff';
 const draw=()=>{const s=getState(),m=managementOptions(s),city=activeCity(s);
 d.querySelectorAll('[data-management-tab]').forEach(x=>x.classList.toggle('selected',x.dataset.managementTab===tab));
 if(!m.unlocked){b.innerHTML='<div class="life-empty">Заверши обучение, чтобы управлять хозяйством.</div>';return;}
 if(tab==='staff')b.innerHTML='<div class="life-card life-feature"><img src="'+staffCard(4)+'"><div><h3>Рабочая смена</h3><p>Назначь сотрудников на нужные задачи. Места: '+m.shiftCapacity+'</p></div></div>'+m.roles.map(r=>'<button class="dispatch-stop '+(roles.includes(r.id)?'selected':'')+'" data-role="'+r.id+'" '+(!r.eligible?'disabled':'')+'><i>'+(roles.includes(r.id)?'✓':'＋')+'</i><span><b>'+esc(r.name)+'</b><small>'+esc(r.description)+(r.eligible?'':' · требуется сотрудник и оборудование')+'</small></span></button>').join('')+'<button class="primary-button" data-apply-roles '+(m.shiftWait?'disabled':'')+'>'+(m.shiftWait?'Следующая смена через '+m.shiftWait+' с':'Назначить смену')+'</button>';
 if(tab==='equip')b.innerHTML='<div class="life-welcome"><h3>Настрой технологию</h3><p>Скорость или больший объём? Режимы доступны со второго уровня оборудования.</p></div>'+Object.entries(m.equipment).map(([id,q])=>'<div class="life-task"><div class="life-card life-feature"><img src="'+(id==='lab'?labCard(city.index):coolerCard(city.index))+'"><div><h3>'+(id==='lab'?'Лаборатория':'Охладитель')+'</h3><p>Уровень '+q.level+'</p></div></div>'+q.options.map(o=>'<button class="dispatch-stop '+(q.mode===o.id?'selected':'')+'" data-equip="'+id+'" data-mode="'+o.id+'" '+(!o.ok?'disabled':'')+'><i>'+(q.mode===o.id?'✓':'＋')+'</i><span><b>'+esc(o.name)+'</b><small>'+esc(o.description)+(q.mode!==o.id&&!o.ok?' · '+esc(o.reason):'')+'</small></span></button>').join('')+'</div>').join('');
 if(tab==='stock')b.innerHTML='<div class="life-welcome"><h3>Комплект хозяйства</h3><p>Выбери до двух уже купленных товаров. Они усиливают подходящие события и рейсы. Один комплект принадлежит одному городу.</p><span>'+load.length+' из 2</span></div>'+(m.products.length?m.products.map(p=>'<button class="life-card '+(load.includes(p.id)?'selected':'')+'" data-load="'+esc(p.id)+'" '+(p.assignedCity?'disabled':'')+'><img src="'+esc(expertProductImage(productById(p.id)))+'" alt=""><div><b>'+esc(p.name)+'</b><small>'+esc(p.benefit)+(p.assignedCity?' · в другом городе':'')+'</small></div><i>'+(load.includes(p.id)?'✓':'＋')+'</i></button>').join(''):'<p class="life-empty">Купи товар в складе ТИАН, чтобы собрать комплект.</p>')+'<button class="primary-button" data-apply-load>Сохранить комплект</button>';
 };
 function open(v='staff'){const m=managementOptions(getState());roles=m.roles.filter(x=>x.selected).map(x=>x.id);load=[...m.loadout];tab=v;d.showModal();draw();}
 d.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;if(x.id==='management-close'){d.close();return;}if(x.dataset.managementTab){tab=x.dataset.managementTab;draw();return;}
 if(x.dataset.role){if(roles.includes(x.dataset.role))roles=roles.filter(v=>v!==x.dataset.role);else if(roles.length<managementOptions(getState()).shiftCapacity)roles.push(x.dataset.role);else notify('Все места в смене заняты.');draw();}
 if(x.dataset.load){if(load.includes(x.dataset.load))load=load.filter(v=>v!==x.dataset.load);else if(load.length<2)load.push(x.dataset.load);else notify('Можно выбрать только два товара.');draw();}
 if(x.hasAttribute('data-apply-roles'))action(()=>{if(setShift(getState(),roles))notify('Смена назначена.');});
 if(x.dataset.equip)action(()=>{if(configureEquipment(getState(),x.dataset.equip,x.dataset.mode))notify('Режим оборудования обновлён.');});
 if(x.hasAttribute('data-apply-load'))action(()=>{if(setLoadout(getState(),load))notify('Комплект сохранён.');});
 draw();});setInterval(()=>{if(d.open&&tab==='staff'&&d.querySelector('[data-apply-roles]')?.disabled)draw();else if(d.open&&tab==='equip')draw();},1500);return {open,draw:()=>{if(d.open)draw();}};
}
