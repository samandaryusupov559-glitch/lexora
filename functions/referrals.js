// Referral credits are derived from current, teacher-confirmed payments, never client claims.
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,48}$/.test(s);
const BONUS=20000;
function paid(balance,passes,joined){
 const tuition=Number(balance.totalPaid)||0;
 const premium=['study','news','speak'].flatMap(k=>passes[k]?.hist||[]).filter(h=>Number(h.at)>=joined&&Number(h.amount)>0).reduce((n,h)=>n+Number(h.amount),0);
 return tuition>0||premium>0;
}
module.exports=({db,auth,sendUid})=>{
 const get=async p=>(await db.doc(p).get()).data()||{};
 async function register(uid,j){
  if(!valid(uid)||!valid(j?.referrer)||j.referrer===uid)return false;
  let user,other;try{[user,other]=await Promise.all([auth().getUser(uid),auth().getUser(j.referrer)]);}catch(e){return false;}
  const created=Date.parse(user.metadata?.creationTime||'');if(!Number.isFinite(created)||Date.now()-created>86400000||created>Date.now()+60000||user.email&&other.email&&user.email.toLowerCase()===other.email.toLowerCase())return false;
  const ref=db.doc('referralClaims/'+uid);
  const ok=await db.runTransaction(async tx=>{
   const old=await tx.get(ref), inviter=await tx.get(db.doc('journals/'+j.referrer)), b=await tx.get(db.doc('balances/'+uid)), p=await tx.get(db.doc('passes/'+uid));
   if(old.exists||!inviter.exists||paid(b.data()||{},p.data()||{},0))return false;
   tx.set(ref,{inviter:j.referrer,joinedAt:Date.now(),qualified:false});return true;
  });
  if(ok)await reconcile(uid);return ok;
 }
 async function reconcile(uid){
  if(!valid(uid))return;
  const ref=db.doc('referralClaims/'+uid);
  const result=await db.runTransaction(async tx=>{
   const claim=(await tx.get(ref)).data();if(!claim||!valid(claim.inviter))return null;
   const b=(await tx.get(db.doc('balances/'+uid))).data()||{},p=(await tx.get(db.doc('passes/'+uid))).data()||{};
   const sumRef=db.doc('referralAccounts/'+claim.inviter),sum=(await tx.get(sumRef)).data()||{};
   const qualified=paid(b,p,claim.joinedAt),items=sum.items||{},previous=items[uid];
   if(previous&&previous.qualified===qualified)return null;
   items[uid]={qualified,joinedAt:claim.joinedAt};
   const count=Object.values(items).filter(v=>v.qualified).length;
   tx.set(sumRef,{items,count,invited:Object.keys(items).length,credit:count*BONUS,updatedAt:Date.now()});
   tx.set(ref,{...claim,qualified});
   return qualified&&!claim.qualified?claim.inviter:null;
  });
  if(result)await sendUid(result,l=>({text:({uz:'🦊 Kito: Tabriklayman! Lexora Friends orqali 20 000 so‘m bonus hisoblandi.',ru:'🦊 Кито: Поздравляю! Начислено 20 000 сум за приглашение.',en:'🦊 Kito: Congratulations! You earned 20,000 UZS referral credit.'}[l])||'🦊 +20 000 UZS'}));
 }
 return {register,reconcile};
};
