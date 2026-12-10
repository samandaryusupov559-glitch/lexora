import test from 'node:test';
import assert from 'node:assert/strict';
import {buildLearningRoadmap} from '../learning-roadmap.js';

test('roadmap combines teacher tasks, homework, reviewed writing, English tests and several packs',()=>{
  const result=buildLearningRoadmap({
    profile:{level:'A2'},
    plan:{items:[{id:'a',text:'Past simple'},{id:'b',text:'Short story'}],done:{a:true}},
    homework:{items:{h1:{title:'Write a story'},h2:{title:'Read a text'}},done:{h1:{at:1}}},
    entries:{e1:{date:'2026-12-01'},e2:{date:'2026-12-02'}},
    feedback:{reviews:{e1:{status:'reviewed'},e2:{status:'submitted'}}},
    reviews:{e1:{annotations:[{type:'t'},{type:'t'},{type:'good'}]}},
    examList:{items:{eng:{subject:'English'},math:{subject:'Mathematics'}}},
    runs:{one:{examId:'eng',submittedAt:1,score:4,n:5},two:{examId:'math',submittedAt:1,score:5,n:5}},
    sets:[{id:'one',title:'Words'},{id:'two',title:'Grammar'}],
    scores:{one:{last:4,n:5},two:{last:2,n:5}},zero:{completed:2,total:5}
  });
  assert.equal(result.level,'A2');
  assert.deepEqual([result.plan.done,result.plan.total,result.homework.done,result.homework.total],[1,2,1,2]);
  assert.deepEqual(result.journal.mistakes,[['t',2]]);
  assert.deepEqual([result.tests.total,result.tests.average,result.practice.attempted,result.zero.completed],[1,80,2,2]);
  assert.deepEqual(result.next,{kind:'plan',title:'Short story'});
});

test('missing results stay unassessed and the next step follows open homework',()=>{
  const result=buildLearningRoadmap({
    profile:{level:'B1'},homework:{items:{h:{title:'Listening',due:'2026-12-12'}}},
    entries:{new:{date:'2026-12-10'}},sets:[{id:'p',title:'Pack'}]
  });
  assert.deepEqual(result.next,{kind:'homework',title:'Listening'});
  assert.equal(result.journal.reviewed,0);
  assert.equal(result.tests.average,null);
  assert.equal(result.practice.items[0].pct,null);
});

test('journal feedback takes priority over a weak pack without changing the profile level',()=>{
  const result=buildLearningRoadmap({
    profile:{level:'B2'},entries:{e:{}},feedback:{reviews:{e:{status:'reviewed'}}},
    reviews:{e:{annotations:[{type:'wo'}]}},sets:[{id:'p',title:'Word order'}],scores:{p:{last:1,n:5}}
  });
  assert.equal(result.level,'B2');
  assert.deepEqual(result.next,{kind:'mistakes',title:'wo'});
  assert.equal(result.practice.items[0].pct,20);
});
