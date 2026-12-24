import test from 'node:test';
import assert from 'node:assert/strict';
import {createRankedClient} from '../dist/ranked-client.mjs';
test('public registration sends no rejected API key, then every private request authenticates with the session token',async()=>{
 const token='a'.repeat(64),requests=[];
 const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{requests.push({url,headers:options.headers,body:JSON.parse(options.body)});return {ok:true,json:async()=>({token,profile:{name:'Фермер'},state:{money:30},revision:1})}};
 try{
  const c=createRankedClient({onState:()=>{}});
  await c.register('Фермер');await c.resume();
  assert.equal(requests[0].headers.apikey,undefined);
  assert.equal(requests[0].body.name,'Фермер');
  assert.equal(requests[1].headers['x-farm-token'],token);
  assert.equal(requests[1].headers.apikey,undefined);
 }finally{globalThis.fetch=original;}
});
