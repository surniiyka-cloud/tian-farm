import {trainingPrice} from './tutorial-core.mjs?v=2500';
import {price} from './game.mjs?v=2500';
import {saleQuote} from './economy.mjs?v=2500';
import {boardOrders} from './order-board.mjs?v=2500';

export function guidePlan(s,step,fmt=String){
 const p=s.production||{}, t=s.tutorial||{}, qty=saleQuote(s).total;
 const plan=(title,text,tab,target,extra={})=>({title,text,tab,target,...extra});
 const care=(kind,reason='')=>plan(kind==='feed'?'Пополни кормушку':'Наполни поилку',reason+'Удерживай выделенную кнопку до 100%. Пополнение бесплатное.','farm','[data-refill="'+kind+'"]',{care:true});
 const milk=(title,text)=>{
  if(p.feed<10||p.water<10)return care(p.feed<10?'feed':'water','Корове не хватает запасов. ');
  const waiting=p.milkingLeft>0;
  return plan(title,text+' '+(waiting?'Дождись заполнения полосы надоя.':'Нажми «Доить», затем по очереди потяни вниз четыре соска.') ,'farm',waiting||s.levels.milker>0?'#live-yield':'#yield-action',{waiting:waiting||s.levels.milker>0});
 };
 if(step==='cow')return plan('Купи первую корову','Цель — построить сеть ТИАН в 20 городах и открыть Москву. Начни в Кирове: купи корову за 30 монет.','farm','#first-cow');
 if(step==='milk')return milk('Первый надой','Корова даёт молоко — это твой основной источник монет.');
 if(step==='sell'&&qty<1)return milk('Собери молоко для продажи','Заполни запас молока, чтобы получить первые монеты.');
 if(step==='sell')return plan('Продай молоко','Нажми «Продать». Монеты поступят на твой баланс вверху экрана.','farm','#yield-sell');
 if(step==='care')return care(!t.feed?'feed':'water');
 if(step==='order'){
  const list=boardOrders(s).filter(o=>!o.lock&&!o.done&&!o.limit&&!o.wait);
  const first=list.find(o=>o.training)||list.find(o=>o.ready)||list.find(o=>o.grade==='raw');
  if(first?.ready)return plan('Отправь первый заказ',first.training?'За учебную поставку 5 л получишь 100 монет на первые здания. Отправь готовую партию грузовиком.':'За заказ платят больше, чем за обычную продажу. Отправь готовую партию грузовиком.','orders','#board-send',{order:first.id});
  if(first)return milk('Собери молоко для заказа','Накопи '+fmt(first.milk)+' л (сейчас '+fmt(first.available)+' л). Не продавай его — за заказ получишь больше.');
  return milk('Подготовь молоко','Заказы скоро обновятся. Собери молоко для следующего клиента.');
 }
 if(['barn','milker','cooler'].includes(step)){
  const cost=price(s,step), [name,description]={barn:['Купи коровник','Коровник увеличивает надой.'],milker:['Купи автодоение','Молоко будет собираться автоматически.'],cooler:['Купи охладитель','Охлаждённое молоко стоит дороже.']}[step];
  if(s.money>=cost)return plan(name,description+' '+(trainingPrice(s,step)!==null?'Учебная цена: ':'Цена: ')+fmt(cost)+' монет. Нажми кнопку покупки.','upgrades','[data-buy="'+step+'"]',{upgrade:step});
  const short='Накопи ещё '+fmt(Math.ceil(cost-s.money))+' монет. ';
  if(qty>=1)return plan(name,short+'Продай накопленное молоко.','farm','#yield-sell');
  return milk(name,short+description);
 }
 if(step==='map')return plan('Посмотри карту городов','На карте видны требования для открытия следующего города.','farm','#region-map',{map:true});
 return plan('Отлично, ты освоил основы!','Твоя цель — Москва. Теперь откроются «Дела фермы»: там всегда есть подсказка, чем заняться дальше. Пока техника работает, выбирай короткие задания и готовь поставки.','farm',null,{finish:true});
}
