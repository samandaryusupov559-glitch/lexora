// Original Lexora course material for learners who have never studied English.
export const ZERO_LESSONS = [
  {id:'abc', title:'Birinchi tovushlar: A, B, C', goal:'Ingliz alifbosining dastlabki uch harfini taning.', words:[['A','ey (harf nomi)'],['B','bi (harf nomi)'],['C','si (harf nomi)']],
   questions:[
    {ask:'Ingliz alifbosining birinchi harfi qaysi?', choices:['B','A','C'], answer:1, explain:'Birinchi harf A. Uning nomi “ey” deb aytiladi.', say:'A'},
    {ask:'“Bi” deb aytiladigan harf qaysi?', choices:['B','C','A'], answer:0, explain:'B harfining nomi “bi”.', say:'B'},
    {ask:'A dan keyin qaysi harf keladi?', choices:['C','A','B'], answer:2, explain:'Ingliz alifbosi A, B, C deb boshlanadi.', say:'A B C'},
    {ask:'“Si” deb aytiladigan harf qaysi?', choices:['A','B','C'], answer:2, explain:'C harfining nomi “si”.', say:'C'}]},
  {id:'hello', title:'Salomlashish', goal:'Hello va goodbye so‘zlarini eshiting va taning.', words:[['Hello','Salom'],['Goodbye','Xayr']],
   questions:[
    {ask:'“Salom” inglizchada qanday?', choices:['Hello','Goodbye','Thanks'], answer:0, explain:'Hello — salom. Uni uchrashganda aytamiz.', say:'Hello'},
    {ask:'“Goodbye” nimani anglatadi?', choices:['Rahmat','Xayr','Salom'], answer:1, explain:'Goodbye — xayr. Uni ketayotganda aytamiz.', say:'Goodbye'},
    {ask:'Ovozni tinglang. Qaysi so‘zni eshitdingiz?', choices:['Goodbye','Hello','I'], answer:1, explain:'Hello so‘zini eshitdingiz. Ma’nosi: salom.', say:'Hello', listen:true},
    {ask:'Ketayotgan do‘stingizga nima deysiz?', choices:['Hello','I','Goodbye'], answer:2, explain:'Ketayotganda Goodbye — xayr deymiz.', say:'Goodbye'}]},
  {id:'i-you', title:'Men va sen', goal:'I va you so‘zlarini farqlang.', words:[['I','men'],['You','sen / siz']],
   questions:[
    {ask:'“Men” inglizchada qanday?', choices:['You','I','Hello'], answer:1, explain:'I — men. Inglizchada I har doim bosh harf bilan yoziladi.', say:'I'},
    {ask:'“You” ning ma’nosi nima?', choices:['Sen / siz','Men','Xayr'], answer:0, explain:'You — sen yoki siz.', say:'You'},
    {ask:'Ovozni tinglang. Qaysi so‘zni eshitdingiz?', choices:['I','You','Goodbye'], answer:1, explain:'You so‘zini eshitdingiz. Ma’nosi: sen / siz.', say:'You', listen:true},
    {ask:'O‘zingiz haqingizda gapni qaysi so‘zdan boshlaysiz?', choices:['You','Hello','I'], answer:2, explain:'O‘zingiz haqida gapirganda I — men deysiz.', say:'I'}]},
  {id:'name', title:'Ismim...', goal:'O‘zingizni birinchi marta inglizcha tanishtiring.', words:[['My','mening'],['Name','ism'],['My name is…','Mening ismim…']],
   questions:[
    {ask:'“My name” nimani anglatadi?', choices:['Sening isming','Mening ismim','Salom'], answer:1, explain:'My — mening, name — ism. My name — mening ismim.', say:'My name'},
    {ask:'“Mening ismim Ali” qanday aytiladi?', choices:['My name is Ali','You name Ali','Hello is Ali'], answer:0, explain:'My name is Ali — mening ismim Ali.', say:'My name is Ali'},
    {ask:'Ovozni tinglang. Qaysi gapni eshitdingiz?', choices:['Goodbye, Ali','My name is Ali','You are Ali'], answer:1, explain:'My name is Ali — mening ismim Ali.', say:'My name is Ali', listen:true},
    {ask:'“My name ___ Ali” gapida nima yetishmayapti?', choices:['hello','you','is'], answer:2, explain:'To‘liq gap: My name is Ali.', say:'My name is Ali'}]},
  {id:'first-chat', title:'Birinchi suhbat', goal:'Salomlashing, ismingizni ayting va xayrlashing.', words:[['Hello!','Salom!'],['My name is…','Mening ismim…'],['Goodbye!','Xayr!']],
   questions:[
    {ask:'Suhbatni qanday boshlaysiz?', choices:['Goodbye!','Hello!','My'], answer:1, explain:'Uchrashganda Hello! deysiz.', say:'Hello'},
    {ask:'Keyin o‘zingizni qanday tanishtirasiz?', choices:['My name is Ali.','Goodbye, Ali.','You name Ali.'], answer:0, explain:'My name is Ali — mening ismim Ali.', say:'My name is Ali'},
    {ask:'Ovozni tinglang. Qaysi iborani eshitdingiz?', choices:['Hello','Goodbye','My name is'], answer:2, explain:'My name is — mening ismim.', say:'My name is', listen:true},
    {ask:'Suhbat oxirida nima deysiz?', choices:['I','My','Goodbye!'], answer:2, explain:'Ketayotganda Goodbye! deysiz.', say:'Goodbye'}]}
];

export function zeroProgress(value){
  const scores = value && typeof value==='object' && value.scores && typeof value.scores==='object' ? value.scores : {};
  const valid = Object.fromEntries(ZERO_LESSONS.map(l=>[l.id,Number.isInteger(scores[l.id]) && scores[l.id]>=0 && scores[l.id]<=l.questions.length ? scores[l.id] : 0]));
  const completed = ZERO_LESSONS.filter(l=>valid[l.id]>=3).length;
  return {scores:valid,completed,next:ZERO_LESSONS.find(l=>valid[l.id]<3)?.id||null};
}

export function zeroCanOpen(value,id){
  const i=ZERO_LESSONS.findIndex(l=>l.id===id);
  return i>=0 && (i===0 || ZERO_LESSONS.slice(0,i).every(l=>zeroProgress(value).scores[l.id]>=3));
}
