import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {labGuideSteps} from '../dist/lab-guide.mjs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
test('the five lab lessons point to distinct real controls and explain the full optional analysis loop',()=>{
 assert.equal(labGuideSteps.length,5);const html=read('index.html');for(const step of labGuideSteps)assert.ok(html.includes('class="'+step.target.slice(1)),step.target);
 assert.match(labGuideSteps[0].text,/4Sensor BSCT/);assert.match(labGuideSteps[0].text,/10 игровых проверок/);
 assert.match(labGuideSteps[4].text,/обычного молока тоже доступна/);assert.ok(html.includes('id="lab-guide-replay"'));
 assert.ok(read('object-intro.mjs').includes("onLabGuide(()=>acknowledge(id))"));assert.ok(read('production-ui.mjs').includes("done?.();\n  if(shop)$('lab-shop').click();"));
});
