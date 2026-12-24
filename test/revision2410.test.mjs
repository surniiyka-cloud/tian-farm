import test from 'node:test';
import assert from 'node:assert/strict';
import {createRankedClient} from '../dist/ranked-client.mjs';
test('connection uses a browser-safe POST without a custom token header or secret in URL',async()=>{
 const token='a'.repeat(64),calls=[];
 const old=globalThis.fetch,storage=globalThis.localStorage;
 globalThis.localStorage={getItem:()=>token,setItem(){},removeItem(){throw Error('must preserve token')}};
 globalThis.fetch=async(url,o)=>{calls.push({url,...o,body:JSON.parse(o.body)});return {ok:true,json:async()=>({profile:{name:'Алина'},state:{money:30},revision:13,leaders:[]})};};
 try{const c=createRankedClient({onState(){}});await c.resume();await c.submit([]);await c.leaders();assert.equal(c.token,token);assert.equal(c.ready,true);for(const call of calls){assert.equal(call.method,'POST');assert.deepEqual(call.headers,{'Content-Type':'text/plain;charset=UTF-8'});assert.equal(call.credentials,'omit');assert.ok(!call.url.includes(token));assert.equal(call.body.sessionToken,call.body.op==='leaderboard'?undefined:token);}}finally{globalThis.fetch=old;if(storage===undefined)delete globalThis.localStorage;else globalThis.localStorage=storage;}
});
