import test from 'node:test';
import assert from 'node:assert/strict';
import {createRankedClient} from '../dist/ranked-client.mjs';
import {initRankedUI} from '../dist/ranked-ui.mjs';
test('saved account reconnects after transient network failure without clearing token or replaying writes',async()=>{
 const token='a'.repeat(64),requests=[];
 const original=globalThis.fetch,storage=globalThis.localStorage;
 globalThis.localStorage={getItem:()=>token,setItem(){},removeItem(){throw Error('must preserve account')}};
 globalThis.fetch=async(url,o)=>{const body=JSON.parse(o.body);requests.push(body.op);if(requests.length===1||body.op==='action')throw Error('network');return {ok:true,json:async()=>({profile:{name:'Алина'},state:{money:30},revision:12})};};
 try{const c=createRankedClient({onState:()=>{}});await c.resume();assert.equal(c.profile.name,'Алина');assert.equal(c.token,token);assert.equal(c.ready,true);assert.deepEqual(requests,['resume','resume']);await assert.rejects(c.submit([{kind:'milkBatch',args:[]}]),/Не удалось/);assert.deepEqual(requests,['resume','resume','action']);}finally{globalThis.fetch=original;if(storage===undefined)delete globalThis.localStorage;else globalThis.localStorage=storage;}
});
test('failed connection shows persistent error and reconnect with the saved account',()=>{
 const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,{dataset:{},open:false,hidden:false,textContent:'',events:{},addEventListener(k,f){this.events[k]=f;},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(id);};
 const old=globalThis.document;globalThis.document={getElementById:get};
 try{const c={active:true,ready:false,busy:false,profile:null};const ui=initRankedUI(c,{required:true});ui.draw();ui.connecting();assert.match(get('rank-status').textContent,/Проверяем сервер/);ui.connectionError(new Error('Нет сети'));assert.match(get('rank-status').textContent,/Нет сети/);assert.equal(get('rank-reconnect').hidden,false);assert.equal(get('rank-reconnect').disabled,false);assert.equal(get('rank-form').hidden,true);assert.equal(get('rank-copy-code').disabled,false);}finally{globalThis.document=old;}
});
