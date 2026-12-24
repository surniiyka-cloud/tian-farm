import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {passportStage,passportNext,passportImage} from '../dist/passports.mjs';
test('the five passport stages change at levels 10,25,50 and 75',()=>{
  for (const [level,stage] of [[0,0],[1,0],[9,0],[10,1],[24,1],[25,2],[49,2],[50,3],[74,3],[75,4],[100,4]]) {
    assert.equal(passportStage(level),stage);
    for(const kind of ['cow','barn','inside']) {
      const file=passportImage(kind,level);
      assert.equal(file,`./assets/passports/${kind}-${stage+1}.webp`);
      assert.ok(existsSync(new URL('../dist/'+file,import.meta.url)));
    }
  }
  assert.equal(passportNext(50),75);assert.equal(passportNext(75),null);
});
