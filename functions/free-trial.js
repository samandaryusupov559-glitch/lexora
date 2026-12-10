const DAY=86400000;
module.exports=({db,auth})=>{
 async function start(uid){
  if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))return {ok:false,error:'auth'};
  let user;try{user=await auth().getUser(uid);}catch(e){return {ok:false,error:'auth'};}
  if(!user.emailVerified)return {ok:false,error:'verify'};
  const created=Date.parse(user.metadata?.creationTime||'');
  if(!Number.isFinite(created)||Date.now()-created>30*DAY||created>Date.now()+60000)return {ok:false,error:'new'};
  return db.runTransaction(async tx=>{
   const j=await tx.get(db.doc('journals/'+uid)), p=db.doc('passes/'+uid), ps=(await tx.get(p)).data()||{}, ref=db.doc('freeTrials/'+uid), old=await tx.get(ref), balance=(await tx.get(db.doc('balances/'+uid))).data()||{};
   if(old.exists)return {ok:false,error:'used',until:old.data().until};
   if(!j.exists)return {ok:false,error:'profile'};
   if(+balance.totalPaid>0||['news','study','speak'].some(k=>+ps[k]?.until>Date.now()||(ps[k]?.hist||[]).some(h=>+h.amount>0)))return {ok:false,error:'paid'};
   const now=Date.now(),until=now+7*DAY;
   for(const k of ['news','study'])ps[k]={...(ps[k]||{}),until,trialUntil:until};
   tx.set(p,ps);tx.set(ref,{at:now,until});return {ok:true,until};
  });
 }
 return {start};
};