import assert from 'node:assert/strict';
import { OXFORD_TESTS, scoreOxford } from '../oxford-placement.js';

assert.deepEqual(OXFORD_TESTS.map(t=>t.count), [40,20,40,24]);
assert.deepEqual(OXFORD_TESTS.map(t=>t.skill), ['grammar','reading','vocabulary','listening']);
assert.ok(OXFORD_TESTS.every(t=>t.url.startsWith('https://www.oxfordonlineenglish.com/english-level-test/')));

const reports=[{score:25,level:'B1'},{score:14,level:'A2'},{score:30,level:'B2'},{score:18,level:'B1'}];
const result=scoreOxford(reports);
assert.equal(result.level,'B1');
assert.deepEqual(result.weak,['reading']);
assert.equal(result.reports[1].total,20);
assert.throws(()=>scoreOxford(reports.map((r,i)=>i===1?{...r,score:21}:r)));
assert.throws(()=>scoreOxford(reports.map((r,i)=>i===1?{...r,level:'C2'}:r)));
console.log('Oxford placement reporting passed');
