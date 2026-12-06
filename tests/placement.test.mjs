import assert from 'node:assert/strict';
import { PLACEMENT_ITEMS, PLACEMENT_LEVELS, PLACEMENT_SKILLS, scorePlacement } from '../placement.js';

assert.equal(PLACEMENT_ITEMS.length, 32);
for(const level of PLACEMENT_LEVELS) assert.equal(PLACEMENT_ITEMS.filter(q=>q.level===level).length, 8);
for(const skill of PLACEMENT_SKILLS) assert.equal(PLACEMENT_ITEMS.filter(q=>q.type===skill).length, 8);
for(const q of PLACEMENT_ITEMS){
  assert.equal(q.options.length, 4);
  assert.ok(q.answer >= 0 && q.answer < 4);
  if(q.type==='listening') assert.ok(q.audio && !q.text);
}

const correct = PLACEMENT_ITEMS.map(q=>q.answer);
const wrong = PLACEMENT_ITEMS.map(q=>(q.answer+1)%4);
assert.equal(scorePlacement(wrong).level, 'Pre-A1');
assert.equal(scorePlacement(correct).level, 'B2');
for(const [i,level] of ['A1','A2','B1'].entries()){
  const answers=wrong.slice();
  for(let stage=0;stage<=i;stage++) for(const [j,q] of PLACEMENT_ITEMS.entries()) if(q.level===PLACEMENT_LEVELS[stage] && PLACEMENT_ITEMS.filter(x=>x.level===q.level).indexOf(q)<6) answers[j]=correct[j];
  assert.equal(scorePlacement(answers).level, level);
}
// A single good advanced section cannot mask an unmet lower-level threshold.
const inconsistent=wrong.slice();
for(const [j,q] of PLACEMENT_ITEMS.entries()) if(q.level==='B2') inconsistent[j]=correct[j];
assert.equal(scorePlacement(inconsistent).level, 'Pre-A1');
const result=scorePlacement(correct);
assert.deepEqual(result.weak, []);
assert.equal(result.skills.listening.correct, 8);
assert.deepEqual(scorePlacement(wrong).weak, PLACEMENT_SKILLS);
console.log('Lexora placement scoring passed');
