import assert from 'node:assert/strict';
import { PLACEMENT_ITEMS, PLACEMENT_LEVELS, scorePlacement } from '../placement.js';

assert.equal(PLACEMENT_ITEMS.length, 20);
for(const level of PLACEMENT_LEVELS) assert.equal(PLACEMENT_ITEMS.filter(q=>q.level===level).length, 5);
for(const q of PLACEMENT_ITEMS){
  assert.equal(q.options.length, 4);
  assert.ok(q.answer >= 0 && q.answer < 4);
}

const correct = PLACEMENT_ITEMS.map(q=>q.answer);
const wrong = PLACEMENT_ITEMS.map(q=>(q.answer+1)%4);
assert.equal(scorePlacement(wrong).level, 'Pre-A1');
assert.equal(scorePlacement(correct).level, 'B2');
for(const [i,level] of ['A1','A2','B1'].entries()){
  const answers=wrong.slice();
  for(let stage=0;stage<=i;stage++) for(let j=0;j<4;j++) answers[stage*5+j]=correct[stage*5+j];
  assert.equal(scorePlacement(answers).level, level);
}
// A single good advanced section cannot mask an unmet lower-level threshold.
const inconsistent=wrong.slice();
for(let j=15;j<20;j++) inconsistent[j]=correct[j];
assert.equal(scorePlacement(inconsistent).level, 'Pre-A1');
console.log('Lexora placement scoring passed');
