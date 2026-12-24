import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {effectiveUpgrade} from '../supabase/functions/farm-game/upgrade-investments.mjs';
import {upgradeForecast,projectUpgrade} from '../dist/upgrade-preview.mjs';
import {goalPlan} from '../dist/goal-plan.mjs';
const now=Date.UTC(2026,11,24,12);
function sample(){const s=freshRanked(now);s.network.unlocked=['kirov','kazan'];s.network.active='kazan';s.tutorial={dismissed:true,finished:true};s.money=1000000;Object.assign(s.levels,{cow:2,barn:1,milker:1,cooler:1,lab:1,pen:1,staff:1,care:1,feeder:1,drinker:1,territory:1});s.production.auto=true;return s;}
test('all eleven projected investments match authoritative levels and do not mutate save',()=>{const s=sample();for(const id of Object.keys(s.levels)){const before=JSON.stringify(s),forecast=upgradeForecast(s,id),projected=projectUpgrade(s,id).state;assert.ok(forecast.rows.some(r=>r.changed),id);assert.equal(JSON.stringify(s),before);const result=applyRankedCommands(s,[{kind:'buyEconomic',args:[id]}],now);assert.equal(result.results[0],true);for(const k of Object.keys(s.levels))assert.equal(projected.levels[k],result.state.levels[k]);assert.equal(effectiveUpgrade(projected,id),effectiveUpgrade(result.state,id));}});
test('goal always points to the real next city and useful task',()=>{const s=sample();assert.match(goalPlan(s,now).title,/2 \/ 20/);assert.match(goalPlan(s,now).text,/Уфа/);s.network.active='kirov';assert.equal(goalPlan(s,now).action,'map');assert.equal(goalPlan(freshRanked(now),now).id,'cow');});
