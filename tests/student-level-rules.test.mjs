// Run with the Firestore emulator on port 8089 and @firebase/rules-unit-testing installed.
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';
import {doc, setDoc, updateDoc} from 'firebase/firestore';
import fs from 'node:fs';

const env=await initializeTestEnvironment({projectId:'daybook-student-levels',firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8089}});
const owner=env.authenticatedContext('owner',{email:'samandaryusupov559@gmail.com',email_verified:true}).firestore();
const staff=env.authenticatedContext('staff',{email:'staff@example.com',email_verified:true}).firestore();
const alice=env.authenticatedContext('alice',{email:'alice@example.com'}).firestore();
const bob=env.authenticatedContext('bob',{email:'bob@example.com'}).firestore();
const charlie=env.authenticatedContext('charlie',{email:'charlie@example.com'}).firestore();
try {
  await env.withSecurityRulesDisabled(async c=>{
    const db=c.firestore();
    await setDoc(doc(db,'staff/staff@example.com'),{tid:'t1'});
    await setDoc(doc(db,'journals/alice'),{name:'Alice',teacher:'t1',level:'A1',trial:false,index:{}});
    await setDoc(doc(db,'journals/bob'),{name:'Bob',teacher:'t2',level:'B1',trial:false,index:{}});
  });
  await assertFails(setDoc(doc(charlie,'journals/charlie'),{name:'Fake',teacher:'t1',trial:true,level:'C2',levelSource:'teacher',levelAssignedAt:Date.now()}));
  await assertSucceeds(updateDoc(doc(staff,'journals/alice'),{level:'A2',levelSource:'teacher',levelAssignedAt:Date.now()}));
  await assertFails(updateDoc(doc(staff,'journals/alice'),{level:'C3',levelSource:'teacher',levelAssignedAt:Date.now()}));
  await assertFails(updateDoc(doc(staff,'journals/bob'),{level:'C1',levelSource:'teacher',levelAssignedAt:Date.now()}));
  await assertFails(updateDoc(doc(alice,'journals/alice'),{level:'C2'}));
  await assertFails(updateDoc(doc(alice,'journals/alice'),{levelSource:'student'}));
  await assertSucceeds(updateDoc(doc(alice,'journals/alice'),{goal:'Speak confidently'}));
  await assertSucceeds(updateDoc(doc(owner,'journals/bob'),{level:'0',levelSource:'teacher',levelAssignedAt:Date.now()}));
  console.log('Student level assignment rules passed');
} finally { await env.cleanup(); }
