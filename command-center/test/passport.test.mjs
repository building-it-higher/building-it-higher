import test from 'node:test';
import assert from 'node:assert/strict';
import { examples, fixtureState, passportStates } from '../public/passport.mjs';
test('eight distinct screens follow the provisional consumer order', () => {
  assert.deepEqual(examples.map(fixtureState),passportStates.map(([id])=>id));
});
test('overlapping failures select the first applicable screen', () => {
  for(let i=0;i<examples.length-1;i++){
    for(let j=i+1;j<examples.length;j++){
      const example={...examples[j]};
      for(const [field,value] of Object.entries(examples[i])) if(value!==examples.at(-1)[field]) example[field]=value;
      assert.equal(fixtureState(example),passportStates[i][0]);
    }
  }
  assert.equal(fixtureState({}), 'invalid');
  assert.equal(fixtureState({...examples.at(-1),result:'unknown'}), 'unavailable');
});
