const crypto=require('crypto');
function roadmapSummary(sets,scores,annotations){
 const groups=[[],[],[]], mistakes={};
 for(const v of (sets||[]).filter(v=>v.on!==false)){
  const attempts=Object.entries(scores||{}).filter(([k,r])=>(k===v.id||k.startsWith(v.id+':'))&&+r.n>0&&Number.isFinite(+r.last)).map(([,r])=>Math.max(0,Math.min(100,100*r.last/r.n)));
  const pct=attempts.length?Math.round(attempts.reduce((a,b)=>a+b,0)/attempts.length):null;
  groups[pct===null?2:pct>=80?1:0].push({title:String(v.title||v.id),level:String(v.level||''),pct});
 }
 for(const v of annotations||[])if(v.type&&v.type!=='good')mistakes[v.type]=(mistakes[v.type]||0)+1;
 return {groups,mistakes:Object.entries(mistakes).sort((a,b)=>b[1]-a[1])};
}
const ROADMAP_TEXT={
uz:{title:'O‘quv yo‘l xaritasi',groups:['Mustahkamlash kerak','Yaxshi natija (80%+)','Hali baholanmagan'],errors:'Ko‘p uchragan xatolar',next:'Keyingi qadam: zaif mavzularni takrorlang, so‘ng baholanmagan materiallarga o‘ting.',note:'Bu Practice Pack natijalari, rasmiy CEFR bahosi emas. Keyingi daraja uchun ustoz bilan yangi mavzularni belgilang.',types:{gr:'Grammatika',t:'Zamonlar',art:'Artikllar',prep:'Predloglar',ww:'So‘z tanlash',sp:'Imlo',p:'Tinish belgilari',wo:'So‘z tartibi',agr:'Moslashuv',st:'Uslub'}},
ru:{title:'План обучения',groups:['Нужно закрепить','Хороший результат (80%+)','Пока нет оценки'],errors:'Частые ошибки',next:'Повторите слабые темы, затем выполните новые задания.',note:'Это результаты Practice Pack, а не официальная оценка CEFR. Следующий уровень обсудите с преподавателем.',types:{gr:'Грамматика',t:'Времена',art:'Артикли',prep:'Предлоги',ww:'Выбор слов',sp:'Орфография',p:'Пунктуация',wo:'Порядок слов',agr:'Согласование',st:'Стиль'}},
en:{title:'Learning Roadmap',groups:['Needs practice','Good results (80%+)','Not assessed yet'],errors:'Frequent mistakes',next:'Review weaker topics, then attempt unassessed materials.',note:'Practice Pack results, not an official CEFR assessment. Plan next-level topics with your teacher.',types:{gr:'Grammar',t:'Tenses',art:'Articles',prep:'Prepositions',ww:'Word choice',sp:'Spelling',p:'Punctuation',wo:'Word order',agr:'Agreement',st:'Style'}}
};

const norm=s=>String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const day=()=>new Date(Date.now()+18000000).toISOString().slice(0,10);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,24);
const T={
uz:['Xatolar banki','Kunlik vazifa','Hozircha takrorlash uchun material yo‘q.','Boshlash','To‘xtatish','To‘g‘ri javobni yozing:','✅ To‘g‘ri!','🦊 Kito: Davom eting! Javob: ','🦊 Kito: Mashq tugadi!','Avval Lexorada Telegramni ulang.','Bugungi vazifa bajarilgan.','Takrorlash','Savol eskirgan.'],
ru:['Банк ошибок','Задание дня','Пока нет материала.','Начать','Стоп','Напишите правильный ответ:','✅ Верно!','🦊 Кито: Продолжайте! Ответ: ','🦊 Кито: Задание завершено!','Подключите Telegram в Lexora.','Задание дня выполнено.','Повторить','Вопрос устарел.'],
en:['Mistake Bank','Daily Mission','No review material yet.','Start','Stop','Type the correct answer:','✅ Correct!','🦊 Kito: Keep going! Answer: ','🦊 Kito: Practice complete!','Connect Telegram in Lexora.','Daily mission completed.','Review again','Question expired.']};
const cb=(text,callback_data)=>({text,callback_data}), mk=rows=>({reply_markup:{inline_keyboard:rows}});
module.exports=({db,info,send})=>{
const get=async p=>(await db.doc(p).get()).data()||{}, session=c=>db.doc('tgAdaptive/'+c), lang=u=>T[u.lang]||T.uz;
async function clear(c){await session(c).delete();}
async function data(u){const [fb,bank,progress,idx,pass,scores]=await Promise.all(['feedback/','tgMistakes/','tgLearning/','studyIndex/','passes/','passScores/'].map(k=>get(k+u.uid)));const items=[];
const ids=Object.entries(fb.reviews||{}).filter(([,v])=>['reviewed','revise'].includes(v.status)).sort((a,b)=>(b[1].reviewedAt||0)-(a[1].reviewedAt||0)).slice(0,30);
const reviews=await Promise.all(ids.map(([id])=>get('feedback/'+u.uid+'/reviews/'+id)));
reviews.forEach((v,j)=>{if(!['reviewed','revise'].includes(v.status))return;(v.annotations||[]).filter(a=>a.type!=='good'&&a.quote&&a.correction&&norm(a.quote)!==norm(a.correction)).forEach(a=>items.push({id:hash(ids[j][0]+'|'+a.quote+'|'+a.correction),q:String(a.quote).slice(0,500),answer:String(a.correction).slice(0,500),note:String(a.note||'').slice(0,500)}));});
const active=new Set((idx.sets||[]).filter(v=>v.on!==false).map(v=>v.id));
if(+pass.study?.until>Date.now())for(const [id,v] of Object.entries(bank.items||{}))if(active.has(v.packId))items.push({...v,id});
const vocab=(fb.vocab||[]).filter(v=>v.w&&v.m).slice(-50).map(v=>({id:hash('vocab|'+v.w+'|'+v.m),q:String(v.m).slice(0,500),answer:String(v.w).slice(0,500),note:String(v.ex||'').slice(0,500)}));
return {items:items.slice(0,250),vocab,progress,idx,scores,annotations:reviews.filter(v=>['reviewed','revise'].includes(v.status)).flatMap(v=>v.annotations||[])};}
async function open(c,l,mode,page=0){let u=await info(c,l),z=lang(u);if(!u.linked||u.tg.role!=='student')return send(c,z[9]);await clear(c);await db.doc('tgPractice/'+c).delete();let d=await data(u);
if(mode==='roadmap'){const r=ROADMAP_TEXT[u.lang]||ROADMAP_TEXT.uz,m=roadmapSummary(d.idx.sets,d.scores.study,d.annotations);return send(c,'🗺 '+r.title+'\n\n'+m.groups.map((g,j)=>r.groups[j]+' ('+g.length+'):\n'+(g.slice(0,8).map(v=>v.title.slice(0,80)+(v.pct===null?'':' — '+v.pct+'%')).join('\n')||'—')).join('\n\n')+'\n\n'+r.errors+': '+(m.mistakes.slice(0,4).map(([k,n])=>(r.types[k]||k)+': '+n).join(', ')||'—')+'\n\n'+r.next+'\n'+r.note,mk([[cb(z[1],'ad:mission')],[cb(z[0],'ad:bank:0')]]));}
if(mode==='mistakes'){page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(d.items.length/5)-1)));let a=d.items.slice(page*5,page*5+5),rows=[[cb(z[3],'ad:start:bank')]];let nav=[];if(page)nav.push(cb('←','ad:bank:'+(page-1)));if((page+1)*5<d.items.length)nav.push(cb('→','ad:bank:'+(page+1)));if(nav.length)rows.push(nav);return send(c,'📝 '+z[0]+' · '+d.items.length+'\n\n'+(a.length?a.map(v=>v.q+' → '+v.answer).join('\n\n').slice(0,3500):z[2]),mk(rows));}
return send(c,'🎯 '+z[1]+'\n'+(d.progress.day===day()?z[10]:z[3]+' · '+Math.min(10,d.items.length+d.vocab.length)),mk([[cb(d.progress.day===day()?z[11]:z[3],'ad:start:mission')]]));}
async function render(c,u,s){let z=lang(u),v=s.items[s.pos];return send(c,(s.pos+1)+'/'+s.items.length+'\n'+z[5]+'\n\n'+v.q,mk([[cb(z[4],'ad:stop')]]));}
async function start(c,l,mode){let u=await info(c,l),z=lang(u);if(!u.linked||u.tg.role!=='student')return send(c,z[9]);let d=await data(u);let items=[...d.items,...(mode==='mission'?d.vocab:[])].filter((v,j,a)=>a.findIndex(x=>x.id===v.id)===j).sort((a,b)=>(d.progress.review?.[a.id]||0)-(d.progress.review?.[b.id]||0)).slice(0,10);if(!items.length)return send(c,z[2]);await db.doc('tgPractice/'+c).delete();let s={uid:u.uid,items,mode,pos:0,score:0,nonce:crypto.randomBytes(8).toString('hex'),at:Date.now()};await session(c).set(s);return render(c,u,s);}
async function callback(c,l,v){if(v==='ad:mission')return open(c,l,'mission');if(v==='ad:start:mission'||v==='ad:start:bank')return start(c,l,v.split(':')[2]);if(v==='ad:stop'){await clear(c);return send(c,(T[l]||T.uz)[4]);}if(/^ad:bank:\d+$/.test(v))return open(c,l,'mistakes',Number(v.split(':')[2]));}
async function typed(c,l,text,messageId){let s=(await session(c).get()).data();if(!s||Date.now()-s.at>3600000)return false;let u=await info(c,l),z=lang(u);if(!u.linked||u.uid!==s.uid||u.tg.role!=='student'){await clear(c);return false;}let current=await data(u),v=s.items[s.pos];if(!v||![...current.items,...current.vocab].some(a=>a.id===v.id)){await clear(c);await send(c,z[12]);return true;}let ok=norm(text)===norm(v.answer),r=session(c),pr=db.doc('tgLearning/'+u.uid);let out=await db.runTransaction(async tx=>{let q=(await tx.get(r)).data(),p=(await tx.get(pr)).data()||{};if(!q||q.nonce!==s.nonce||q.pos!==s.pos||messageId!=null&&p.lastMessage===messageId&&p.lastChat===String(c))return null;p.review||={};p.review[v.id]=Date.now();p.review=Object.fromEntries(Object.entries(p.review).sort((a,b)=>b[1]-a[1]).slice(0,500));if(messageId!=null){p.lastMessage=messageId;p.lastChat=String(c);}q.pos++;if(ok)q.score++;if(q.pos>=q.items.length){if(q.mode==='mission')p.day=day();p.last={score:q.score,n:q.items.length,at:Date.now()};tx.delete(r);}else tx.set(r,q);tx.set(pr,p);return q;});if(!out)return true;await send(c,(ok?z[6]:z[7]+v.answer)+(v.note?'\n'+v.note:''));if(out.pos>=out.items.length)await send(c,z[8]+'\n'+out.score+'/'+out.items.length);else await render(c,u,out);return true;}
return {open,callback,typed,clear};
};