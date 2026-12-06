// Run with Firestore emulator on port 8089 and @firebase/rules-unit-testing installed.
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';
import {addDoc, collection, getDocs} from 'firebase/firestore';
import fs from 'node:fs';

const env=await initializeTestEnvironment({projectId:'daybook-placement', firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8089}});
const guest=env.unauthenticatedContext().firestore();
const placement={level:'A2', scores:[5,4,2,1], writing:'I want to speak English at work.', version:1};
const lead=x=>({name:'Guest',contact:'sample-contact',lang:'English',level:'A2',tid:'',msg:'',at:Date.now(),...x});
try{
  await assertSucceeds(addDoc(collection(guest,'leads'),lead({placement})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,writing:'x'.repeat(401)}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,admin:true}})));
  await assertFails(addDoc(collection(guest,'leads'),lead({lang:'Russian',placement})));
  await assertFails(addDoc(collection(guest,'leads'),lead({placement:{...placement,scores:[5,4,2,99]}})));
  await assertFails(getDocs(collection(guest,'leads')));
  console.log('Lexora placement access rules passed');
} finally { await env.cleanup(); }
