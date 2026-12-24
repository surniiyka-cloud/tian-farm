import test from 'node:test';
import assert from 'node:assert/strict';
import {initRankedUI} from '../dist/ranked-ui.mjs';
function setup(required,active=false){
 const el=new Map();
 function get(id){if(!el.has(id))el.set(id,{dataset:{},hidden:false,open:false,events:{},addEventListener(key,fn){this.events[key]=fn},showModal(){this.open=true},close(){this.open=false;this.events.close?.()},textContent:'',value:''});return el.get(id)}
 globalThis.document={getElementById:get};
 const client={active,ready:false,busy:false,profile:null,leaders:async()=>({leaders:[]})};
 const ui=initRankedUI(client,{required,notify:()=>{}});
 return {client,ui,get};
}
test('new public visitors are immediately gated; cannot close or escape; first authenticated state releases the gate',()=>{
 const {client,ui,get}=setup(true);ui.draw();assert.equal(get('rank-dialog').open,true);assert.equal(get('rank-dialog').dataset.entry,'true');assert.equal(get('rank-close').hidden,true);assert.equal(get('rank-form').hidden,false);
 let prevented=false;get('rank-dialog').events.cancel({preventDefault(){prevented=true}});assert.ok(prevented);
 get('rank-close').events.click();assert.equal(get('rank-dialog').open,true);
 client.active=true;client.ready=true;client.profile={name:'Фермер'};ui.draw();assert.equal(get('rank-dialog').open,false);assert.equal(get('rank-close').hidden,false);
});
test('existing nickname with stored token waits for server without prompting for a new name',()=>{
 const {client,ui,get}=setup(true,true);ui.draw();assert.ok(get('rank-dialog').open);assert.ok(get('rank-form').hidden);assert.equal(get('rank-signed').hidden,false);client.ready=true;client.profile={name:'Фермер'};ui.draw();assert.equal(get('rank-dialog').open,false);
});
test('private test farm retains optional profile',()=>{const {ui,get}=setup(false);ui.draw();assert.equal(get('rank-dialog').open,false);});
