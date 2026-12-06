// Run with Firestore emulator on port 8089 and @firebase/rules-unit-testing installed.
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';
import {addDoc, collection, getDocs} from 'firebase/firestore';
import fs from 'node:fs';

const env=await initializeTestEnvironment({projectId:'daybook-placement', firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8089}});
const guest=env.unauthenticatedContext().firestore();
const placement={level:'A2', scores:[5,4,2,1], writing:'I want to speak English at work.', version:1};
const placement2={level:'B1', scores:[8,7,6,2], skills:[6,5,7,5], weak:['vocabulary'], writing:'I want to speak English at work.', version:2};
const placement3={level:'B1', scores:[25,14,30,18], oxfordLevels:['B1','A2','B2','B1'], weak:['reading'], writing:'', version:3, source:'oxford-online-english'};
const lead=x=>({name:'Guest',contact:'sample-contact',lang:'English',level:'A2',tid:'',msg:'',at:Date.now(),...x});
try{
  await assertSucceeds(addDoc(collection(guest,'leads'),lead({placement})));
  await assertSucceeds(addDoc(collection(guest,'leads'),lead({placement:placement2})));
  await assertSucceeds(addDoc(collection(guest,'leads'),lead({level:'B1',placement:placement3})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement3,scores:[41,14,30,18]}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement3,source:'made-up'}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,writing:'x'.repeat(401)}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,admin:true}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({lang:'Russian',placement})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,scores:[5,4,2,99]}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,skills:[1,2,3,4]}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement2,skills:[9,5,7,5]}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement2,weak:['admin']}})));
  await assertFails(getDocs(collection(guest,'leads')));
  console.log('Lexora placement access rules passed');
} finally { await env.cleanup(); }
