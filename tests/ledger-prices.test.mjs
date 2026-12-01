import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('const lgActive = ');
const end=html.indexOf('const lgBucket = ',start);
assert.ok(start>=0 && end>start);
const context={addM:(ym,n)=>{
  const [year,month]=ym.split('-').map(Number);
  const date=new Date(Date.UTC(year,month-1+n,1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}`;
}};
vm.createContext(context);
vm.runInContext(html.slice(start,end)+'\nthis.calc=lgCalcWith; this.change=lgFeeHistory;',context);
const {calc,change}=context;

test('new price applies this month without repricing a fully paid previous month',()=>{
  const st={id:'s',start:'2026-11',fee:600000};
  st.feeHistory=change(st,600000,550000,'2026-12');
  const pays=[{studentId:'s',month:'2026-11',amount:550000}];
  assert.equal(calc(st,'2026-11',pays).left,0);
  const december=calc(st,'2026-12',pays);
  assert.equal(december.thisFee,600000);
  assert.equal(december.carried,0);
  assert.equal(december.left,600000);
});

test('actual old arrears still carry forward',()=>{
  const st={id:'s',start:'2026-11',fee:600000};
  st.feeHistory=change(st,600000,550000,'2026-12');
  const december=calc(st,'2026-12',[{studentId:'s',month:'2026-11',amount:500000}]);
  assert.equal(december.carried,50000);
  assert.equal(december.left,650000);
});

test('multiple price changes preserve past rates and same-month corrections replace rate',()=>{
  const st={id:'s',start:'2026-10',fee:500000};
  st.feeHistory=change(st,550000,500000,'2026-11');
  st.fee=550000;
  st.feeHistory=change(st,600000,550000,'2026-12');
  st.fee=600000;
  st.feeHistory=change(st,580000,600000,'2026-12');
  assert.equal(st.feeHistory.length,3);
  assert.equal(calc(st,'2026-12',[]).left,1630000);
  assert.equal(calc(st,'2026-11',[]).left,1050000);
});

test('legacy records and payments remain compatible',()=>{
  const st={id:'s',start:'2026-11',fee:600000};
  assert.equal(calc(st,'2026-12',[]).left,1200000);
  assert.equal(calc(st,'2026-12',[{studentId:'s',month:'2026-11',amount:550000}]).left,650000);
});
