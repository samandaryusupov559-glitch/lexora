// Private-chat controls. Registry and revocations are server-only Firestore collections.
const { occurrences: planOcc } = require('./lesson-plan');
module.exports = function controls({ db, auth, ownerEmail, send, info, site, report, configureMenu }) {
  const TEXT = {
    uz: { users:'👥 Foydalanuvchilar', report:'📈 Kunlik hisobot', practice:'🧠 Practice Pack', homework:'📚 Uyga vazifa', schedule:'🗓 Dars jadvali', progress:'📈 Natijalarim', more:'⋯ Boshqa', progressH:'📈 Natijalarim', entries:'Yozuvlar', reviewed:'Tekshirilgan', written:'Yozilgan so‘zlar', pending:'Bajarilmagan vazifalar', progressEmpty:'Birinchi yozuvingizni Lexorada boshlang.', moreH:'Yana nimalarni ochmoqchisiz?', payments:'💳 To‘lovlar', club:'🗣 Speaking Club', help:'❓ Yordam', status:'📊 Holat', open:'🌐 Lexora', menu:'📋 Menyu', denied:'Bu amal faqat Lexora egasi uchun.', removed:'🚫 Botga kirish yopilgan. Qayta ulanish uchun ustozingizga murojaat qiling.', title:'👥 Bot foydalanuvchilari', note:'Ro‘yxat: ulangan akkauntlar, sinov so‘rovlari va botga yozganlar. Oxirgi bot faolligi darsga qatnashishni bildirmaydi.', empty:'Foydalanuvchi topilmadi.', linked:'Ulangan', guest:'Ulanmagan / sinov', blocked:'Kirish yopilgan', last:'Oxirgi bot faolligi', unknown:'Ma’lumot yo‘q', remove:'🚫 Kirishni yopish', restore:'♻️ Kirishni ochish', confirm:'Tasdiqlash', cancel:'Bekor qilish', question:'Bot xabarlari va javoblari to‘xtaydi. O‘quv ma’lumotlari saqlanadi. Kirishni yopasizmi?', done:'✅ Kirish yopildi.', restored:'✅ Kirish ochildi. Foydalanuvchi Lexoradan Telegramni qayta ulashi mumkin.', protected:'Egasi akkauntini o‘chirib bo‘lmaydi.', stale:'Bu amal eskirgan. Ro‘yxatni qayta oching.', all:'Barchasi', noLessons:'Kelgusi band qilingan darslar yo‘q.', scheduleNote:'Toshkent vaqti · band qilingan darslar', connect:'Avval Lexorada Telegramni ulang.', teacher:'Ustoz', student:'Talaba', owner:'Egasi', back:'← Ro‘yxat', changed:'Ulanish o‘zgargan. Ro‘yxatni yangilang.' },
    ru: { users:'👥 Пользователи', report:'📈 Отчёт за день', practice:'🧠 Практика', homework:'📚 Домашнее задание', schedule:'🗓 Расписание', progress:'📈 Мой прогресс', more:'⋯ Ещё', progressH:'📈 Мой прогресс', entries:'Записи', reviewed:'Проверено', written:'Написано слов', pending:'Незавершённые задания', progressEmpty:'Начните первую запись в Lexora.', moreH:'Что ещё открыть?', payments:'💳 Оплата', club:'🗣 Speaking Club', help:'❓ Помощь', status:'📊 Статус', open:'🌐 Lexora', menu:'📋 Меню', denied:'Только владелец Lexora может выполнить это действие.', removed:'🚫 Доступ к боту закрыт. Обратитесь к преподавателю.', title:'👥 Пользователи бота', note:'Подключённые аккаунты, пробные заявки и написавшие боту. Активность в боте не означает посещение уроков.', empty:'Пользователи не найдены.', linked:'Подключён', guest:'Не подключён / пробный', blocked:'Доступ закрыт', last:'Последняя активность в боте', unknown:'Нет данных', remove:'🚫 Закрыть доступ', restore:'♻️ Открыть доступ', confirm:'Подтвердить', cancel:'Отмена', question:'Уведомления и ответы через бот прекратятся. Учебные данные сохранятся. Закрыть доступ?', done:'✅ Доступ закрыт.', restored:'✅ Доступ открыт. Пользователь может снова подключить Telegram в Lexora.', protected:'Нельзя удалить владельца.', stale:'Действие устарело. Откройте список заново.', all:'Все', noLessons:'Нет предстоящих забронированных уроков.', scheduleNote:'Время Ташкента · забронированные уроки', connect:'Сначала подключите Telegram в Lexora.', teacher:'Преподаватель', student:'Ученик', owner:'Владелец', back:'← Список', changed:'Подключение изменилось. Обновите список.' },
    en: { users:'👥 Users', report:'📈 Daily Report', practice:'🧠 Practice Packs', homework:'📚 Homework', schedule:'🗓 Lesson Schedule', progress:'📈 My Progress', more:'⋯ More', progressH:'📈 My progress', entries:'Journal entries', reviewed:'Reviewed entries', written:'Words written', pending:'Homework to do', progressEmpty:'Start your first journal entry in Lexora.', moreH:'What else would you like to open?', payments:'💳 Payments', club:'🗣 Speaking Club', help:'❓ Help', status:'📊 Status', open:'🌐 Lexora', menu:'📋 Menu', denied:'Only the Lexora owner can do this.', removed:'🚫 Bot access is closed. Contact your teacher to reconnect.', title:'👥 Bot users', note:'Linked accounts, trial requests and people who contacted the bot. Last bot activity is not lesson attendance.', empty:'No users found.', linked:'Connected', guest:'Unlinked / trial', blocked:'Access removed', last:'Last bot activity', unknown:'Unknown', remove:'🚫 Remove access', restore:'♻️ Restore access', confirm:'Confirm', cancel:'Cancel', question:'Bot notifications and replies will stop. Study records will stay. Remove access?', done:'✅ Access removed.', restored:'✅ Access restored. The user can reconnect Telegram from Lexora.', protected:'The owner cannot be removed.', stale:'This action expired. Open the list again.', all:'All', noLessons:'No upcoming booked lessons.', scheduleNote:'Tashkent time · booked lessons', connect:'Connect Telegram from Lexora first.', teacher:'Teacher', student:'Student', owner:'Owner', back:'← Users', changed:'The connection changed. Refresh the list.' }
  };
  for(const [l,v] of Object.entries({uz:'🛍 Do‘kon',ru:'🛍 Магазин',en:'🛍 Shop'})) TEXT[l].shop=v;
  for(const [l,v] of Object.entries({uz:'🚦 Faollik nazorati',ru:'🚦 Активность учеников',en:'🚦 Student Risk Alert'})) TEXT[l].risk=v;
  for(const [l,v] of Object.entries({uz:['🎯 Kunlik vazifa','📝 Xatolar banki'],ru:['🎯 Задание дня','📝 Банк ошибок'],en:['🎯 Daily Mission','📝 Mistake Bank']})){[TEXT[l].mission,TEXT[l].mistakes]=v;}
  for(const [l,v] of Object.entries({uz:'🗺 O‘quv yo‘l xaritasi',ru:'🗺 План обучения',en:'🗺 Learning Roadmap'}))TEXT[l].roadmap=v;
  for(const [l,v] of Object.entries({uz:'🎁 Lexora Friends',ru:'🎁 Lexora Friends',en:'🎁 Lexora Friends'})) TEXT[l].friends=v;
  for(const [l,v] of Object.entries({uz:'🎁 Bepul sinov',ru:'🎁 Бесплатный доступ',en:'🎁 Free Trial'}))TEXT[l].trial=v;
  for(const [l,v] of Object.entries({uz:'🔄 Obunalar nazorati',ru:'🔄 Продление подписок',en:'🔄 Customer Retention'}))TEXT[l].retention=v;
  const tr = l => TEXT[l] || TEXT.uz;
  const VIS_TEXT = {
    uz: {title:'🎛 Bot menyusi',hide:'🙈 Barcha tugmalarni yashirish',show:'✅ Tugmalarni ko‘rsatish',hidden:'Bot menyusi hozir yashirilgan.',visible:'Bot menyusi hozir ko‘rinadi.',updated:'🔄 Bot menyusi yangilandi.',ownerHidden:'🔄 Bot menyusi yashirildi. Qayta ko‘rsatish uchun /buttons yuboring.'},
    ru: {title:'🎛 Меню бота',hide:'🙈 Скрыть все кнопки',show:'✅ Показать кнопки',hidden:'Меню бота сейчас скрыто.',visible:'Меню бота сейчас видно.',updated:'🔄 Меню бота обновлено.',ownerHidden:'🔄 Меню бота скрыто. Чтобы вернуть кнопки, отправьте /buttons.'},
    en: {title:'🎛 Bot menu',hide:'🙈 Hide all buttons',show:'✅ Show buttons',hidden:'The bot menu is hidden.',visible:'The bot menu is visible.',updated:'🔄 Bot menu updated.',ownerHidden:'🔄 Bot menu hidden. Send /buttons to show it again.'}
  };
  const PLACE = {
    uz: {choose:'Yangi o‘quvchiga test yuborish uchun foydalanuvchini tanlang.', send:'📝 Test havolasini yuborish', sent:'✅ Test havolasi yuborildi.', failed:'Havolani yuborib bo‘lmadi. Foydalanuvchi botni ochganini tekshiring.', empty:'Botda hali yangi o‘quvchi yo‘q.', msg:'📝 Lexora orqali Oxford Online English saytida to‘rtta testni ishlang, so‘ng ball va darajalarni Lexoraga kiriting.', open:'Testni boshlash'},
    ru: {choose:'Выберите нового ученика для отправки теста.', send:'📝 Отправить ссылку на тест', sent:'✅ Ссылка на тест отправлена.', failed:'Не удалось отправить ссылку. Проверьте, что пользователь запускал бота.', empty:'Новых учеников в боте пока нет.', msg:'📝 Через Lexora пройдите четыре теста Oxford Online English и внесите баллы и уровни в Lexora.', open:'Начать тест'},
    en: {choose:'Choose a newcomer to send the placement test.', send:'📝 Send placement link', sent:'✅ Placement link sent.', failed:'Could not send the link. Check that this person started the bot.', empty:'No newcomer bot users yet.', msg:'📝 Take four Oxford Online English tests through Lexora, then enter your scores and levels in Lexora.', open:'Start the test'}
  };
  const placementUrl='https://lexoralc.uz/?placement=1';
  const cut = (s,n=70) => String(s || '').slice(0,n);
  const markup = rows => ({ reply_markup: { inline_keyboard: rows } });
  const cb = (text,data) => ({text,callback_data:data});
  const mini = (text, route = '') => ({text,url:site()+(route?'#'+route:'')});
  async function blocked(chatId, uid) {
    const a = await db.doc('tgAccess/' + chatId).get();
    if (a.exists && a.data().blocked) return true;
    if (!uid) uid = (await db.doc('tgChats/' + chatId).get()).data()?.uid;
    return !!(uid && (await db.doc('tgRevoked/' + uid).get()).data()?.blocked);
  }
  async function observe(chatId, from) {
    const r = db.doc('tgPeople/' + chatId), old = await r.get();
    await r.set({ chatId, first:cut(from.first_name), username:cut(from.username,32), lastAt:Date.now(), ...(!old.exists ? {firstAt:Date.now()} : {}) },{merge:true});
  }
  async function isOwner(i) {
    if (!i.linked || !i.tg.owner) return false;
    try { const u = await auth().getUser(i.uid); return !u.disabled && u.emailVerified && !!ownerEmail() && String(u.email || '').toLowerCase() === ownerEmail(); } catch { return false; }
  }
  function keyboard(lang, owner=false, student=false, hidden=false) {
    if(hidden) return {reply_markup:{remove_keyboard:true}};
    const x=tr(lang), rows = student ? [['practice','homework'],['schedule','progress'],['mission','mistakes'],['roadmap','shop'],['friends','trial'],['help','more']]
      : [['practice','homework'],['schedule','payments'],['club','open'],['help','status']];
    if(owner) rows.unshift(['users','report'],['risk','retention']);
    return {reply_markup:{keyboard:rows.map(r=>r.map(k=>({text:x[k]}))),resize_keyboard:true,is_persistent:false}};
  }
  async function menu(chatId, lang, text) {
    const i=await info(chatId,lang), student=i.linked && i.tg.role==='student';
    const hidden=(await db.doc('tgSettings/menuVisibility').get()).data()?.hidden ?? true;
    const owner=await isOwner(i), v=VIS_TEXT[i.lang]||VIS_TEXT.uz;
    return send(chatId,text || (hidden?owner?v.ownerHidden:v.hidden:tr(i.lang).menu),keyboard(i.lang,owner,student,hidden));
  }
  async function buttonsPanel(chatId,lang) {
    const i=await info(chatId,lang), x=tr(i.lang), v=VIS_TEXT[i.lang]||VIS_TEXT.uz;
    if(!await isOwner(i)) return send(chatId,x.denied);
    const hidden=(await db.doc('tgSettings/menuVisibility').get()).data()?.hidden ?? true;
    return send(chatId,`${v.title}\n${hidden?v.hidden:v.visible}`,markup([[cb(hidden?v.show:v.hide,`buttons:${hidden?'show':'hide'}`)]]));
  }
  async function changeButton(chatId,lang,mode) {
    const i=await info(chatId,lang), x=tr(i.lang);
    if(!await isOwner(i)) return send(chatId,x.denied);
    const ref=db.doc('tgSettings/menuVisibility');
    const changed=await db.runTransaction(async tx=>{
      const hidden=(await tx.get(ref)).data()?.hidden ?? true;
      if(hidden === (mode==='hide')) return false;
      tx.set(ref,{hidden:mode==='hide',by:i.uid,at:Date.now()}); return true;
    });
    // Reapplying the same choice also repairs a partial Telegram API update.
    await configureMenu(mode==='hide');
    if(changed) await refreshMenu(mode==='hide');
    return buttonsPanel(chatId,lang);
  }
  async function refreshMenu(hidden) {
    const people=await db.collection('tgPeople').get();
    for(const p of people.docs){
      const id=p.data().chatId, current=await info(id,'uz'), lang=current.lang, owner=await isOwner(current);
      await send(id,owner&&hidden?(VIS_TEXT[lang]||VIS_TEXT.uz).ownerHidden:(VIS_TEXT[lang]||VIS_TEXT.uz).updated,keyboard(lang,owner,current.linked&&current.tg.role==='student',hidden));
    }
  }
  async function roster() {
    const [people, links, leads, access] = await Promise.all(['tgPeople','tg','leads','tgAccess'].map(c=>db.collection(c).get()));
    const map = new Map();
    for(const d of people.docs) map.set(String(d.data().chatId),{...d.data()});
    for(const d of leads.docs) { const v=d.data(); if(v.tgChat) map.set(String(v.tgChat),{...map.get(String(v.tgChat)),chatId:v.tgChat,name:v.name,username:v.tgUser}); }
    for(const d of links.docs) { const v=d.data(), key=String(v.chatId); map.set(key,{...map.get(key),...v,uid:d.id}); }
    for(const d of access.docs) { const v=d.data(); if(v.blocked) map.set(d.id,{...map.get(d.id),...v,chatId:Number(d.id)}); }
    return [...map.values()].filter(v=>Number.isSafeInteger(v.chatId)).sort((a,b)=>a.chatId-b.chatId);
  }
  async function list(chatId, lang, page=0, filter='all') {
    const i=await info(chatId,lang), x=tr(i.lang);
    if(!await isOwner(i)) return send(chatId,x.denied);
    const rows=(await roster()).filter(v=>filter==='removed'?v.blocked:filter==='linked'?v.uid&&!v.blocked:filter==='placement'?!v.uid&&!v.blocked:true);
    page=Math.min(Math.max(0,page),Math.max(0,Math.ceil(rows.length/8)-1));
    const buttons=rows.slice(page*8,page*8+8).map(v=>[cb(`${v.blocked?'🚫':v.uid?'✅':'👤'} ${cut(v.name||v.first||v.username||v.chatId,45)}`,`${filter==='placement'?'placementUser':'user'}:${v.chatId}`)]);
    if(filter==='placement') {
      const z=PLACE[lang]||PLACE.uz;
      const nav=[]; if(page>0) nav.push(cb('←',`users:placement:${page-1}`)); if((page+1)*8<rows.length) nav.push(cb('→',`users:placement:${page+1}`)); if(nav.length) buttons.push(nav);
      return send(chatId,`${z.choose}\n${rows.length?`${rows.length} · ${page+1}/${Math.max(1,Math.ceil(rows.length/8))}`:z.empty}`,markup(buttons));
    }
    buttons.push([cb(x.all,'users:all:0'),cb(x.linked,'users:linked:0'),cb(x.blocked,'users:removed:0')]);
    const nav=[]; if(page>0) nav.push(cb('←',`users:${filter}:${page-1}`)); if((page+1)*8<rows.length) nav.push(cb('→',`users:${filter}:${page+1}`)); if(nav.length) buttons.push(nav);
    return send(chatId,`${x.title} · ${rows.length} · ${page+1}/${Math.max(1,Math.ceil(rows.length/8))}\n\n${x.note}${rows.length?'':'\n'+x.empty}`,markup(buttons));
  }
  async function detail(chatId,lang,target) {
    const x=tr(lang), v=(await roster()).find(v=>String(v.chatId)===target);
    if(!v) return send(chatId,x.stale);
    const j=v.uid?(await db.doc('journals/'+v.uid).get()).data():null;
    const name=j?.name||v.name||v.first||v.username||target;
    const role=v.owner?x.owner:v.role==='staff'?x.teacher:v.uid?x.student:x.guest;
    const last=v.lastAt?new Date(v.lastAt).toLocaleString('en-GB',{timeZone:'Asia/Tashkent'}):x.unknown;
    const lines=[cut(name),v.username?'@'+v.username:'',`ID: ${target}`,role,v.blocked?x.blocked:v.uid?x.linked:x.guest,`${x.last}: ${last} (UTC+5)`];
    if(j?.teacher) { const teacher=(await db.doc('teachers/'+j.teacher).get()).data(); lines.push(`${x.teacher}: ${cut(teacher?.name||j.teacher)}`); }
    const buttons=[];
    if(!v.owner && !v.uid && !v.blocked) buttons.push([cb(PLACE[lang]?.send||PLACE.uz.send,`placementSend:${target}`)]);
    if(!v.owner) buttons.push([cb(v.blocked?x.restore:x.remove,`${v.blocked?'restore':'remove'}:${target}`)]);
    buttons.push([cb(x.back,'users:all:0')]);
    return send(chatId,lines.filter(Boolean).join('\n'),markup(buttons));
  }
  async function adminAction(chatId,lang,data) {
    const i=await info(chatId,lang), x=tr(i.lang); lang=i.lang;
    if(!await isOwner(i)) return send(chatId,x.denied);
    if(data==='buttons:list') return buttonsPanel(chatId,lang);
    let toggle=data.match(/^buttons:(hide|show)$/);
    if(toggle) return changeButton(chatId,lang,toggle[1]);
    let m=data.match(/^users:(all|linked|removed|placement):(\d{1,6})$/);
    if(m) return list(chatId,lang,+m[2],m[1]);
    m=data.match(/^placementUser:(\d{1,16})$/);
    if(m) return detail(chatId,lang,m[1]);
    m=data.match(/^placementSend:(\d{1,16})$/);
    if(m){
      const v=(await roster()).find(v=>String(v.chatId)===m[1]);
      if(!v || v.uid || v.blocked || v.owner) return send(chatId,x.stale);
      const z=PLACE[lang]||PLACE.uz;
      const delivered=await send(Number(m[1]),z.msg,markup([[{text:z.open,url:placementUrl}]]));
      return send(chatId,delivered?.ok?z.sent:z.failed);
    }
    m=data.match(/^(user|remove|restore):(\d{1,16})$/);
    if(m) {
      const [,action,target]=m;
      if(action==='user') return detail(chatId,lang,target);
      const v=(await roster()).find(v=>String(v.chatId)===target);
      if(!v) return send(chatId,x.stale);
      if(v.owner || target===String(chatId)) return send(chatId,x.protected);
      // Confirm against an expiring server-side snapshot, not a caller-supplied UID.
      const token=require('crypto').randomBytes(12).toString('hex');
      const access=(await db.doc('tgAccess/'+target).get()).data();
      await db.doc('tgActions/'+token).set({actor:i.uid,target,uid:v.uid||null,action,at:Date.now(),accessAt:access?.at||0,linkAt:v.blocked?0:v.at||0,first:v.first||'',username:v.username||''});
      return send(chatId,`${cut(v.name||v.first||v.username||target)}\n${action==='remove'?x.question:x.restore}`,markup([[cb(x.confirm,'confirm:'+token),cb(x.cancel,'cancel:'+token)]]));
    }
    const cancel=data.match(/^cancel:([a-f0-9]{24})$/);
    if(cancel) { const ref=db.doc('tgActions/'+cancel[1]), a=(await ref.get()).data(); if(a?.actor===i.uid) await ref.delete(); return list(chatId,lang); }
    m=data.match(/^confirm:([a-f0-9]{24})$/);
    if(!m) return;
    const result=await db.runTransaction(async tx=>{
      const ar=db.doc('tgActions/'+m[1]), a=(await tx.get(ar)).data();
      if(!a || a.actor!==i.uid || Date.now()-a.at>600000) return 'stale';
      const cr=db.doc('tgChats/'+a.target), c=(await tx.get(cr)).data();
      const accessRef=db.doc('tgAccess/'+a.target), access=(await tx.get(accessRef)).data();
      const uid=c?.uid||access?.uid||null;
      if(uid!==a.uid || (access?.at||0)!==a.accessAt) return 'changed';
      const gr=uid?db.doc('tg/'+uid):null, g=gr?(await tx.get(gr)).data():null;
      if(g?.owner || String(chatId)===a.target || uid===i.uid) return 'protected';
      if(g && (String(g.chatId)!==a.target || (g.at||0)!==a.linkAt)) return 'changed';
      const revoked=a.action==='remove';
      tx.set(accessRef,{blocked:revoked,uid,first:a.first||access?.first||g?.first||'',username:a.username||access?.username||g?.username||'',by:i.uid,at:Date.now()});
      if(uid) tx.set(db.doc('tgRevoked/'+uid),{blocked:revoked,by:i.uid,at:Date.now()});
      if(revoked) { if(gr) tx.delete(gr); tx.delete(cr); }
      tx.delete(ar);
      return revoked?'done':'restored';
    });
    return send(chatId,x[result],markup([[cb(x.back,'users:all:0')]]));
  }
  const RT={
 uz:['kun qoldi','Bugun tugaydi','kun oldin tugagan','Bepul sinov','Bu sahifada yaqin yoki yaqinda tugagan obunalar yo‘q.','🔔 Eslatma','Eslatma yuborilsinmi?','✅ Yuborish','Bekor qilish','Eslatma yuborildi.','Yuborilmadi yoki obuna holati o‘zgargan.','So‘rov eskirgan.','🦊 Kito: Salom! Lexoradagi obunangiz muddatini tekshirib ko‘ring. O‘qishni davom ettirmoqchi bo‘lsangiz, Do‘kon orqali xizmatni yangilashingiz mumkin. Savollaringiz bo‘lsa, ustozingizga murojaat qiling.'],
 ru:['дн. осталось','Истекает сегодня','дн. назад истекла','Пробный доступ','На этой странице нет подходящих подписок.','🔔 Напомнить','Отправить напоминание?','✅ Отправить','Отмена','Напоминание отправлено.','Не отправлено или статус изменился.','Запрос устарел.','🦊 Кито: Привет! Проверьте срок подписки Lexora. Если хотите продолжить обучение, продлите доступ в магазине. При необходимости обратитесь к преподавателю.'],
 en:['days left','Expires today','days since expiry','Free trial','No upcoming or recently expired subscriptions on this page.','🔔 Remind','Send this reminder?','✅ Send','Cancel','Reminder sent.','Not sent or subscription status changed.','Request expired.','🦊 Kito: Hello! Please check your Lexora subscription. If you would like to continue learning, you can renew it in the Shop. Contact your teacher if you need help.']
 };
 const rtDay=n=>Math.floor((n+18000000)/86400000);
 function rtItems(p,now=Date.now()){
  const items=[];
  for(const k of ['study','news']){
   const d=p[k]||{},until=Number(d.until);
   if(!Number.isFinite(until)||until<=0)continue;
   const days=rtDay(until)-rtDay(now);
   if(days>7||days< -14)continue;
   items.push({kind:k,until,days,trial:Number(d.trialUntil)===until});
  }
  return items;
 }
 function rtLine(v,l){
  const z=RT[l]||RT.uz,expired=v.until<=Date.now();
  const status=v.days===0?z[1]:expired?Math.abs(v.days)+' '+z[2]:v.days+' '+z[0];
  const name=v.kind==='study'?'Practice Pack':'Lexora Daily';
  return (expired?'⚪':v.days<=0?'🔴':v.days<=3?'🟠':'🟡')+' '+name+(v.trial?' · '+z[3]:'')+' — '+status+' ('+new Date(v.until+18000000).toISOString().slice(0,10)+')';
 }
 async function retention(chatId,lang,page=0){
  const i=await info(chatId,lang),x=tr(i.lang),z=RT[i.lang]||RT.uz;
  if(!await isOwner(i))return send(chatId,x.denied);
  const all=(await db.collection('passes').get()).docs.map(d=>({uid:d.id,items:rtItems(d.data()||{})})).filter(d=>d.items.length).sort((a,b)=>Math.min(...a.items.map(v=>v.until))-Math.min(...b.items.map(v=>v.until)));
  page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(all.length/8)-1)));
  const lines=[],buttons=[];
  for(const v of all.slice(page*8,page*8+8)){
   const j=(await db.doc('journals/'+v.uid).get()).data()||{};
   const g=(await db.doc('tg/'+v.uid).get()).data()||{};
   const name=cut(j.name||g.name||v.uid,70);
   lines.push(name+'\n'+v.items.map(a=>rtLine(a,i.lang)).join('\n'));
   if(g.role==='student'&&g.chatId&&/^[A-Za-z0-9_-]{1,48}$/.test(v.uid)&&!await blocked(g.chatId,v.uid))buttons.push([cb(z[5]+': '+cut(name,35),'rtnotify:'+v.uid)]);
  }
  const nav=[];if(page)nav.push(cb('←','rt:'+ (page-1)));if((page+1)*8<all.length)nav.push(cb('→','rt:'+(page+1)));if(nav.length)buttons.push(nav);
  return send(chatId,x.retention+' · '+all.length+'\n\n'+(lines.join('\n\n')||z[4]),buttons.length?markup(buttons):{});
 }
 async function retentionNotify(chatId,lang,value){
  const i=await info(chatId,lang),x=tr(i.lang),z=RT[i.lang]||RT.uz;
  if(!await isOwner(i))return send(chatId,x.denied);
  async function target(uid){
   if(!/^[A-Za-z0-9_-]{1,48}$/.test(uid))return null;
   const g=(await db.doc('tg/'+uid).get()).data()||{},p=(await db.doc('passes/'+uid).get()).data()||{};
   if(!g.chatId||g.role!=='student'||!rtItems(p).length||await blocked(g.chatId,uid))return null;
   const u=await info(g.chatId,'uz');return u.linked&&u.uid===uid&&u.tg.role==='student'?{chat:g.chatId,lang:u.lang,items:rtItems(p)}:null;
  }
  const ref=db.doc('tgRetentionConfirm/'+chatId);
  if(value.startsWith('rtnotify:')){
   const uid=value.slice(9),d=await target(uid);if(!d)return send(chatId,z[10]);
   const token=require('crypto').randomBytes(12).toString('hex'),j=(await db.doc('journals/'+uid).get()).data()||{};
   await ref.set({token,uid,at:Date.now()});
   return send(chatId,z[6]+'\n'+cut(j.name||uid,70)+'\n\n'+d.items.map(v=>rtLine(v,d.lang)).join('\n')+'\n\n'+(RT[d.lang]||RT.uz)[12],markup([[cb(z[7],'rtconfirm:'+token),cb(z[8],'rtcancel')]]));
  }
  if(value==='rtcancel'){await ref.delete();return retention(chatId,lang);}
  const token=value.slice(10);
  const uid=await db.runTransaction(async tx=>{const p=(await tx.get(ref)).data();if(!p||p.token!==token||Date.now()-p.at>300000)return null;tx.delete(ref);return p.uid;});
  if(!uid)return send(chatId,z[11]);const d=await target(uid);if(!d)return send(chatId,z[10]);
  const result=await send(d.chat,(RT[d.lang]||RT.uz)[12]+'\n\n'+d.items.map(v=>rtLine(v,d.lang)).join('\n'),markup([[mini(tr(d.lang).shop,'market')]]));
  return send(chatId,result?.ok?z[9]:z[10],markup([[cb(x.retention,'rt:0')]]));
 }
  async function risk(chatId,lang,page=0){
    const i=await info(chatId,lang),x=tr(i.lang);
    if(!await isOwner(i))return send(chatId,x.denied);
    const labels={uz:['7 kun ichida kundalik yozuvi topilmadi','Bajarilmagan vazifalar','Oxirgi test natijasi','Bu sahifada ogohlantirish yo‘q','Bu ko‘rsatkichlar yordamga ehtiyojni bildirishi mumkin, baho emas.'],ru:['Нет записи за 7 дней','Незавершённые задания','Последний результат теста','На этой странице нет предупреждений','Это сигналы для поддержки, а не оценка.'],en:['No diary entry found in 7 days','Pending homework','Latest test score','No alerts on this page','These are support signals, not a judgment.']}[i.lang]||[];
    const linked=(await db.collection('tg').get()).docs.filter(d=>d.data().role==='student');
    page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(linked.length/10)-1)));
    const rows=[],buttons=[];
    for(const d of linked.slice(page*10,page*10+10)){
      if(await blocked(d.data().chatId,d.id))continue;
      const [j,hw,sc,idx]=await Promise.all(['journals/','hwFor/','passScores/','studyIndex/'].map(async k=>(await db.doc(k+d.id).get()).data()||{}));
      const reasons=[], dates=Object.values(j.index||{}).map(e=>Number(e.at||e.createdAt)||Date.parse(e.date||'')).filter(Number.isFinite);
      if(!dates.length||Math.max(...dates)<Date.now()-7*86400000)reasons.push(labels[0]);
      const pending=Object.keys(hw.items||{}).filter(k=>!hw.done?.[k]).length;
      if(pending>=2)reasons.push(labels[1]+': '+pending);
      const tests=new Set((idx.sets||[]).filter(v=>v.kind==='test').map(v=>v.id));
      const last=Object.entries(sc.study||{}).filter(([k,v])=>(k.endsWith(':test')||tests.has(k))&&Number(v.n)>0&&Number.isFinite(Number(v.last))).map(([,v])=>v).sort((a,b)=>(b.at||0)-(a.at||0))[0];
      if(last&&last.last/last.n<.5)reasons.push(labels[2]+': '+Math.round(last.last/last.n*100)+'%');
      if(reasons.length){
        const name=cut(j.name||d.data().name||d.id,80);
        rows.push(name+'\n• '+reasons.join('\n• '));
        buttons.push([cb(({uz:'🔔 Eslatma: ',ru:'🔔 Напомнить: ',en:'🔔 Notify: '}[i.lang]||'🔔 ')+cut(name,40),'risknotify:'+d.id)]);
      }
    }
    const nav=[];if(page)nav.push(cb('←','risk:'+(page-1)));if((page+1)*10<linked.length)nav.push(cb('→','risk:'+(page+1)));
    return send(chatId,x.risk+' · '+(page+1)+'/'+Math.max(1,Math.ceil(linked.length/10))+'\n\n'+(rows.join('\n\n')||labels[3])+'\n\n'+labels[4],buttons.length||nav.length?markup([...buttons,...(nav.length?[nav]:[])]):{});
  }
  async function riskNotify(chatId,lang,value){
    const i=await info(chatId,lang),x=tr(i.lang);
    if(!await isOwner(i))return send(chatId,x.denied);
    const L={uz:['Eslatma yuborilsinmi?','✅ Yuborish','Bekor qilish','Eslatma yuborildi.','Yuborib bo‘lmadi yoki o‘quvchi endi ulanmagan.','Bu so‘rov eskirgan yoki ishlatilgan.'],ru:['Отправить напоминание?','✅ Отправить','Отмена','Напоминание отправлено.','Не удалось отправить или ученик отключён.','Запрос устарел или уже использован.'],en:['Send this reminder?','✅ Send','Cancel','Reminder sent.','Could not send; the student may no longer be linked.','This request has expired or already been used.']}[i.lang]||[];
    const messages={uz:'🦊 Kito: Salom! Bugun Lexorada ozgina mashq qilishga vaqt ajrating. Kundalik va uyga vazifalaringizni tekshiring. Yordam kerak bo‘lsa, ustozingizga murojaat qiling. Siz uddalaysiz!',ru:'🦊 Кито: Привет! Уделите немного времени занятиям в Lexora сегодня. Проверьте дневник и домашние задания. Если нужна помощь, обратитесь к преподавателю. У вас всё получится!',en:'🦊 Kito: Hello! Take a little time to practise in Lexora today. Check your diary and homework. If you need help, reach out to your teacher. You can do it!'};
    async function target(uid){
      if(!/^[A-Za-z0-9_-]{1,48}$/.test(uid))return null;
      const d=(await db.doc('tg/'+uid).get()).data();
      if(!d||d.role!=='student'||!d.chatId||await blocked(d.chatId,uid))return null;
      const u=await info(d.chatId,'uz');
      return u.linked&&u.uid===uid&&u.tg.role==='student'?{chat:d.chatId,lang:u.lang}:null;
    }
    if(value.startsWith('risknotify:')){
      const uid=value.slice(11),d=await target(uid);
      if(!d)return send(chatId,L[4]);
      const j=(await db.doc('journals/'+uid).get()).data()||{},g=(await db.doc('tg/'+uid).get()).data()||{};
      const token=require('crypto').randomBytes(12).toString('hex');
      await db.doc('tgRiskConfirm/'+chatId).set({token,uid,at:Date.now()});
      return send(chatId,L[0]+'\n'+cut(j.name||g.name||uid,80)+'\n\n'+(messages[d.lang]||messages.uz),markup([[cb(L[1],'riskconfirm:'+token),cb(L[2],'risk:0')]]));
    }
    const token=value.slice(12),ref=db.doc('tgRiskConfirm/'+chatId);
    const uid=await db.runTransaction(async tx=>{const p=(await tx.get(ref)).data();if(!p||p.token!==token||Date.now()-p.at>300000)return null;tx.delete(ref);return p.uid;});
    if(!uid)return send(chatId,L[5]);
    const d=await target(uid);if(!d)return send(chatId,L[4]);
    const result=await send(d.chat,messages[d.lang]||messages.uz,markup([[mini(tr(d.lang).open,'home')]]));
    return send(chatId,result?.ok?L[3]:L[4],markup([[cb(x.risk,'risk:0')]]));
  }
  async function action(chatId,lang,key) {
    const i=await info(chatId,lang), x=tr(i.lang); lang=i.lang;
    if(key==='friends'){
      if(!i.linked||i.tg.role!=='student')return send(chatId,x.connect);
      const a=(await db.doc('referralAccounts/'+i.uid).get()).data()||{};
      const words={uz:['Takliflar','To‘lov qilganlar','Hisoblangan bonus','Bonusni ishlatish uchun ustozga murojaat qiling.'],ru:['Приглашения','Оплатили','Начисленный бонус','Для использования бонуса обратитесь к преподавателю.'],en:['Invited','Paid','Earned credit','Contact your teacher to redeem credit.']}[i.lang];
      const link=site()+'?ref='+encodeURIComponent(i.uid);
      return send(chatId,'🎁 Lexora Friends\n\n'+link+'\n\n'+words[0]+': '+(a.invited||0)+'\n'+words[1]+': '+(a.count||0)+'\n'+words[2]+': '+(a.credit||0)+' UZS\n'+words[3],markup([[{text:'↗ Share',url:'https://t.me/share/url?url='+encodeURIComponent(link)}],[mini(x.open,'friends')]]));
    }
    if(key==='retention')return retention(chatId,lang);
    if(key==='risk') return risk(chatId,lang);
    if(key==='users') return list(chatId,lang);
    if(key==='placement') return list(chatId,lang,0,'placement');
    if(key==='report') return await isOwner(i)?report(chatId):send(chatId,x.denied);
    if(key==='buttons') return buttonsPanel(chatId,lang);
    if(key==='menu') return menu(chatId,lang);
    if(key==='more') return send(chatId,x.moreH,markup([[cb(x.payments,'menu:payments'),cb(x.club,'menu:club')],[mini(x.open),cb(x.status,'menu:status')]]));
    if(!i.linked && !['open','help','status'].includes(key)) return send(chatId,x.connect,markup([[mini(x.open)]]));
    if(key==='progress') {
      if(i.tg.role!=='student') return menu(chatId,lang);
      const [journal,feedback,homework]=await Promise.all(['journals/'+i.uid,'feedback/'+i.uid,'hwFor/'+i.uid].map(path=>db.doc(path).get()));
      const entries=Object.values(journal.data()?.index||{}), reviews=Object.values(feedback.data()?.reviews||{});
      const hw=homework.data()||{}, pending=Object.keys(hw.items||{}).filter(id=>!hw.done?.[id]).length;
      const lines=[x.progressH,'',`✍️ ${x.entries}: ${entries.length}`,`✅ ${x.reviewed}: ${reviews.filter(v=>v.status==='reviewed'||v.status==='revise').length}`,`📝 ${x.written}: ${entries.reduce((n,v)=>n+(Number(v.words)||0),0)}`,`📚 ${x.pending}: ${pending}`];
      if(!entries.length) lines.push('',x.progressEmpty);
      return send(chatId,lines.join('\n'),markup([[mini(x.open,'home'),mini(x.practice,'study')]]));
    }
    if(key==='schedule') {
      const lessons=(await db.doc('lessons/'+i.uid).get()).data()?.links||{};
      const next=Object.values(lessons).filter(v=>v && Date.parse(`${v.date}T${v.from||'09:00'}:00+05:00`)>Date.now()).sort((a,b)=>(a.date+a.from).localeCompare(b.date+b.from)).slice(0,10);
      const rows=next.map(v=>({at:Date.parse(`${v.date}T${v.from||'09:00'}:00+05:00`),line:`${v.date} · ${v.from||'09:00'}${v.to?'–'+v.to:''}`}));
      try {
        const student=i.tg?.role==='student', plans=student ? (await db.collection('lessonPlan').where('uids','array-contains',i.uid).get()).docs.map(d=>d.data()) : [(await db.doc('lessonPlan/'+(i.tg?.tid||'main')).get()).data()||{}];
        for(const p of plans) for(const o of planOcc((p.items||[]).filter(it=>!student||(it.uids||[]).includes(i.uid)),Date.now(),7)) if(o.end>Date.now()) rows.push({at:o.start,line:`${o.date} · ${o.from}–${o.to}${o.it.title?' · '+String(o.it.title).slice(0,40):''}`});
      } catch(e) { console.error('plan schedule',e); }
      rows.sort((a,b)=>a.at-b.at);
      return send(chatId,`${x.schedule}\n${x.scheduleNote}\n\n${rows.length?rows.slice(0,14).map(r=>r.line).join('\n'):x.noLessons}`,markup([[mini(x.open)]]));
    }
    const routes={shop:'market',practice:'study',homework:'homework',payments:await isOwner(i)?'ledger':i.tg?.role==='staff'?'home':'pay',club:'club',open:''};
    if(Object.hasOwn(routes,key)) return send(chatId,x[key],markup([[mini(x[key],routes[key])]]));
  }
  function keyFor(text) { for(const x of Object.values(TEXT)) for(const key of ['users','report','practice','homework','schedule','progress','more','payments','club','open','help','status','menu','shop','risk','mission','mistakes','roadmap','friends','trial','retention']) if(x[key]===text) return key; return null; }
  return {blocked,observe,isOwner,menu,list,adminAction,action,keyFor,keyboard,refreshMenu,risk,riskNotify,retention,retentionNotify,removed:lang=>tr(lang).removed};
};
