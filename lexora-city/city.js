// Learning hub for both the public city and the embedded Lexora classroom.
function createCity({ov, $, esc, store, shuffle, drawPlayer, showOv, hideOv, toast, S, SKEY, pack, voice, embed, ready, online, catalog, toggleSave, record}) {
  const modes = [
    ['Tarjima', 'Iboraning ma’nosini toping', 'book'],
    ['Muloqot', 'Bu vaziyatda nima deysiz?', 'chat'],
    ['Tinglash', 'Tinglang va ma’nosini toping', 'sound'],
    ['Gap tuzish', 'Bo‘laklarni tartib bilan tanlang', 'tiles'],
    ['Yozish', 'O‘rgangan iborangizni yozing', 'pen']
  ];
  const paths = {
    world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
    arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6 6-6-6 6-6',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
    chat:'M21 11a9 9 0 0 1-13 8l-6 2 2-6a9 9 0 1 1 17-4M8 11h.1m4 0h.1m4 0h.1',
    sound:'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14',
    tiles:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
    pen:'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5',
    retry:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
    check:'m4 12 5 5L20 6', close:'M6 6l12 12M6 18 18 6',
    map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
    star:'m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
    goal:'M20 12a8 8 0 1 1-8-8m3 8a3 3 0 1 1-3-3m0 3 9-9m-4 1v3h3',
    play:'M6 4v16l13-8z', save:'M6 3h12v18l-6-4-6 4z'
  };
  const icon = name => `<svg class="lc-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
  const art = p => `<span class="lc-art" style="background-position:${p%4*100/3}% ${Math.floor(p/4)*50}%" aria-hidden="true"></span>`;
  const bar = (n,max) => `<span class="lc-bar"><i style="width:${100*n/max}%"></i></span>`;
  const id = (p,m,i) => [p,m,i].join('.');
  const ids = (p,m) => CITY_LINES[p].map((_,i)=>id(p,m,i));
  const placeIDs = p => modes.flatMap((_,m)=>ids(p,m));
  const all = CITY_PLACES.flatMap((_,p)=>placeIDs(p));
  const day = () => new Date().toDateString();
  let key, data, bank, level = '*', fromGame = false, screen, run, q, scroll = 0, audio, warn = false;
  const completed = list => list.filter(k=>data.done[k]).length;
  const misses = () => Object.keys(data.missed).filter(k=>all.includes(k));
  const daily = () => data.day === day() ? Object.keys(data.today).length : 0;
  function save() {
    store.set(key,data);
    if(!warn && !store.get(key,null)) { warn = true; toast('Brauzer natijalarni saqlay olmadi.'); }
  }
  function sync() {
    const next = SKEY() + '_city_v1';
    if (key === next) return;
    key = next;
    data = Object.assign({done:{}, missed:{}, today:{}, day:day()},store.get(key,{}));
    level = '*'; scroll = 0;
    const col = CITY_LANGS.indexOf(pack())+2;
    bank = CITY_LINES.map(lines=>lines.map(row=>{
      const raw = row[col], text = raw.replaceAll('/','');
      const compact = raw.includes('/') || !raw.includes(' ');
      const tokens = raw.includes('/') ? raw.split('/') : compact ? Array.from(raw.replace(/[.!?]+$/,'')) : raw.split(' ');
      return {cue:row[0],uz:row[1],text,tokens,join:compact?'':' '};
    }));
    bank.flat().forEach(x=>{ catalog[x.text] ??= {uz:x.uz,g:x.cue,ex:x.text}; });
    return true;
  }
  function stopSound() {
    if(audio){ audio.onerror = null; audio = null; window.speechSynthesis?.cancel(); }
  }
  function paint(html,kind) {
    stopSound(); screen = kind;
    showOv('<main class="lc '+kind+'" tabindex="-1">'+html+'</main>');
    $('.lc').focus({preventScroll:true});
  }
  const xp = () => `<span class="lc-xp">${icon('star')}${completed(all)*10} XP</span>`;
  const back = (label,action='home') => `<button data-city="${action}" class="lc-link">${icon('back')}${label}</button>`;
  const mast = (label,action) => `<div class="lc-top">${back(label,action)}${xp()}</div>`;
  function tiles() {
    return CITY_PLACES.map(([name,topic,lv],p)=>{
      if(level!=='*' && lv!==level) return '';
      const list=placeIDs(p), n=completed(list);
      return `<button class="lc-place" data-city="place" data-n="${p}">
        <span class="lc-thumb">${art(p)}</span><span class="lc-meta"><small>${lv} · ${n}/${list.length}</small>
        <strong>${name}</strong><span>${topic}</span>${bar(n,list.length)}</span>
        ${icon(n===list.length?'check':'arrow')}</button>`;
    }).join('');
  }
  function home(restore=false) {
    sync(); run = q = null;
    const n = daily(), errors=misses().length, words = Object.keys(S.saved).filter(k=>catalog[k]).length;
    const options=CITY_LANGS.map(l=>`<option ${l===pack()?'selected':''}>${l}</option>`).join('');
    const hero = ready() ? `<div class="lc-actions"><button class="lc-gold" data-act="start">${icon('play')} Yakka o‘ynash</button>
        <button class="lc-ghost" data-city="join">${icon('world')} Jonli shahar</button></div>`
      : `<div class="lc-actions"><button class="lc-gold" data-act="start">${icon('play')} Hikoya rejimi</button>
           <button class="lc-ghost" data-city="mix">${icon('tiles')} Aralash mashq</button></div>`;
    paint(`<div class="lc-wrap">
      <nav class="lc-top">
        ${fromGame?back('Shaharga qaytish','leave'):`<div class="lc-logo"><i>${icon('map')}</i>Lexora</div>`}
        <div class="lc-links">
        ${fromGame?'':`<button data-act="catalog" aria-label="Lug‘at (${words})">${icon('book')}<span>Lug‘at</span><b>${words}</b></button>
          <button data-act="avatar" aria-label="Qahramon"><canvas width="104" height="104" id="avIcon"></canvas><span>Qahramon</span></button>`}
        <label>${icon('world')}${embed || fromGame ? esc(pack()):`<select id="jLang" aria-label="Mashq tili">${options}</select>`}</label>
        ${xp()}</div>
      </nav>
      ${fromGame?'':`<header class="lc-hero"><div class="lc-copy"><small><i></i> ${ready()?'3D TIL SHAHRI':'TIL SHAHRI'}</small>
        <h1>Lexora <em>City</em></h1>
        <p>Shaharni kezing, suhbat quring va yangi iboralarni hayotiy vaziyatlarda sinab ko‘ring.</p>${hero}</div></header>`}
      <section class="lc-strip">
        <div class="lc-daily">${icon('goal')}<div><strong>Kunlik maqsad</strong><span>${Math.min(8,n)} / 8</span>${bar(Math.min(8,n),8)}</div></div>
        <button class="lc-link" data-city="review" ${errors?'':'disabled'}>${icon('retry')} Takrorlash <b>${errors}</b></button>
        <button class="lc-main" data-city="quick">${completed(all)?'Davom etish':'Mashqni boshlash'} ${icon('arrow')}</button>
      </section>
      <div class="lc-section"><div><h2>Mashq maydonlari</h2><p>${CITY_PLACES.length} manzil · ${completed(all)} / ${all.length} ta mashq</p></div>
        <div class="lc-tabs" role="group" aria-label="Daraja">${['*','A1','A2','B1'].map(l=>`<button data-city="level" data-l="${l}" aria-pressed="${level===l}">${l==='*'?'Barchasi':l}</button>`).join('')}</div></div>
      <div class="lc-grid">${tiles()}</div>
      <footer>${ready()?'':'3D rejimi va jonli shahar uchun WebGL kerak. '}Natijalar shu qurilmada saqlanadi. ${embed?'':'O‘yin anonim foydalanish statistikasini yig‘adi.'}</footer></div>`,'landing');
    if(!fromGame)drawPlayer($('#avIcon'));
    if(restore) ov.scrollTop=scroll;
  }
  function place(p) {
    const [name,topic,lv]=CITY_PLACES[p];
    paint(`<div class="lc-narrow">${mast('Barcha manzillar')}
      <div class="lc-paper"><div class="lc-spot">${art(p)}<div><small>${lv} · ${pack()}</small><h2>${name}</h2><p>${topic}</p></div></div>
      <div class="lc-modes">${modes.map(([title,subtitle,symbol],m)=>{
        const n=completed(ids(p,m));
        return `<button data-city="lesson" data-n="${m}" data-p="${p}"><i>${icon(symbol)}</i><span><strong>${title}</strong><span>${subtitle}</span></span><b>${n}/8</b>${icon(n===8?'check':'arrow')}</button>`;
      }).join('')}</div></div></div>`,'detail');
  }
  function lesson(p,m) {
    const list=ids(p,m), todo=list.filter(k=>!data.done[k]||data.missed[k]);
    start(shuffle(todo.length ? todo : list),p,m);
  }
  function start(list,p,m) {
    run = {list,p,m,index:0,wrong:[],bonus:0};
    ask();
  }
  function quick() {
    const pool=all.filter(k=>level==='*'||CITY_PLACES[+k.split('.')[0]][2]===level);
    const resume=pool.find(k=>k.startsWith(data.last+'.') && !data.done[k]);
    const next=resume || pool.find(k=>!data.done[k]) || pool.find(k=>data.missed[k]);
    if(next) { const [p,m]=next.split('.').map(Number); lesson(p,m); }
    else start(shuffle(pool).slice(0,8));
  }
  function ask() {
    const k=run.list[run.index], [p,m,i]=k.split('.').map(Number), item=bank[p][i];
    const choices=shuffle([item,...shuffle(bank[p].filter(x=>x!==item)).slice(0,3)]);
    const pieces=shuffle(item.tokens);
    if(pieces.join('')===item.tokens.join('')) pieces.push(pieces.shift());
    q={k,p,m,item,choices,pieces,chosen:[],answered:false};
    const prompt=[item.text,item.cue,'',item.uz,item.uz][m];
    const audioBtn=`<button class="lc-audio" aria-label="Tinglash" data-city="sound">${icon('sound')}${m===2?'Tinglash':''}</button>`;
    let body;
    if(m<3) body = `<div class="lc-choices">${choices.map((x,j)=>`<button data-city="answer" data-n="${j}"><b>${j+1}</b>${esc(m===1?x.text:x.uz)}</button>`).join('')}</div>`;
    if(m===3) body='<div class="lc-line" id="lc-built" aria-live="polite"></div><div class="lc-line" id="lc-bank"></div>';
    if(m===4) body=`<form id="lc-form"><input maxlength="180" id="lc-text" aria-label="Javob" placeholder="${pack()}…" lang="${voice()}" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="lc-link" data-city="hint">Birinchi harflar</button><span id="lc-hint"></span></form>`;
    paint(`<div class="lc-narrow">${mast(run.p==null?'Mashqlar':CITY_PLACES[p][0],'out')}
      <div class="lc-paper"><div class="lc-meter">${icon(modes[m][2])}<strong>${modes[m][0]}</strong>${bar(run.index,run.list.length)}<b>${run.index+1} / ${run.list.length}</b></div>
      <div class="lc-question"><small>${CITY_PLACES[p][0]} · ${pack()}</small><h2>${modes[m][1]}</h2>
      <div class="lc-prompt">${esc(prompt)}${[0,2,4].includes(m)?audioBtn:''}</div>
      <div id="lc-transcript" role="status"></div>${m===2?'<button data-city="text" class="lc-link">Matnni ko‘rish</button>':''}
      <div id="lc-body">${body}</div>
      <div id="lc-result" aria-live="polite">${m>=3?'<button class="lc-main" data-city="check" disabled>Tekshirish</button>':''}</div></div></div></div>`,'task');
    if(m===3) arrange();
    if(m===4 && window.matchMedia?.('(pointer:fine)').matches) $('#lc-text').focus({preventScroll:true});
    if(m===2) play();
  }
  function arrange(){
    const {pieces,chosen}=q;
    $('#lc-built').innerHTML=chosen.map((j,i)=>`<button data-city="undo" data-n="${i}">${esc(pieces[j])}</button>`).join('') || '<span>…</span>';
    $('#lc-bank').innerHTML=pieces.map((s,j)=>`<button data-city="piece" data-n="${j}" ${chosen.includes(j)?'disabled':''}>${esc(s)}</button>`).join('');
    $('[data-city=check]').disabled=chosen.length!==pieces.length;
  }
  function play(){
    stopSound();
    const fallback=()=>{ if($('#lc-transcript')) $('#lc-transcript').textContent='Ovoz mavjud emas.'+(q.m===2?' '+q.item.text:''); };
    try{
      const synth=window.speechSynthesis, lang=voice(), voices=synth.getVoices();
      const local=voices.find(v=>v.lang===lang)||voices.find(v=>v.lang.split(/[-_]/)[0]===lang.split('-')[0]);
      if(voices.length && !local) return fallback();
      audio=new SpeechSynthesisUtterance(q.item.text);
      audio.lang=lang; if(local)audio.voice=local;
      audio.rate=.85; audio.onerror=fallback; synth.speak(audio);
    }catch(e){ fallback(); }
  }
  const normalize=s=>s.normalize('NFKC').toLocaleLowerCase(voice()).replace(/[\p{P}]/gu,'').trim().replace(/\s+/g,' ');
  function grade(j){
    if(q.answered) return;
    const {m,item,k}=q;
    const answer = m===3 ? q.chosen.map(n=>q.pieces[n]).join(item.join) : m===4 ? $('#lc-text').value : '';
    const ok=m<3?q.choices[j]===item:normalize(answer)===normalize(item.text);
    q.answered=true;
    if(ok){
      if(!data.done[k]) run.bonus+=10;
      data.done[k]=true; delete data.missed[k];
      if(data.day!==day()){data.day=day();data.today={};}
      data.today[k]=true;
    }else{ data.missed[k]=true; run.wrong.push(k); }
    if(run.p!=null) data.last=run.p+'.'+run.m;
    save(); record(item.text,ok);
    $('#lc-body').querySelectorAll('button,input').forEach(el=>{
      el.disabled=true;
      if(el.dataset.city==='answer'){
        if(q.choices[+el.dataset.n]===item) el.classList.add('correct');
        else if(+el.dataset.n===j) el.classList.add('incorrect');
      }
    });
    $('.lc-meter i').style.width=(run.index+1)*100/run.list.length+'%';
    $('#lc-result').innerHTML=`<div class="lc-feedback ${ok?'good':'retry'}"><div><strong>${ok?'To‘g‘ri!':m===4?'Namunadagi yozilishi':'Yana mashq qilamiz'}</strong>
      <p>${esc(item.text)}</p>${esc(item.uz)}</div><div class="lc-tools"><button aria-label="Qayta tinglash" data-city="sound">${icon('sound')}</button>
      <button aria-label="Lug‘atga saqlash" aria-pressed="${!!S.saved[item.text]}" data-city="save">${icon('save')}</button></div></div>
      <button class="lc-main" data-city="next">${run.index+1===run.list.length?'Natija':'Keyingisi'} ${icon('arrow')}</button>`;
    $('[data-city=next]').focus();
  }
  function finish() {
    const {list,p,m,bonus,wrong}=run;
    const next=p!=null && (m+1<modes.length || p+1<CITY_PLACES.length);
    paint(`<div class="lc-narrow">${mast('Barcha manzillar')}<div class="lc-paper lc-finish">
      ${art(p??+list[0].split('.')[0])}<small>+${bonus} XP</small><h2>${wrong.length?'Mashq tugadi':'Ajoyib natija!'}</h2>
      <p>${list.length} ta savoldan ${list.length-wrong.length} tasiga to‘g‘ri javob berdingiz.</p>
      ${wrong.length?'<button data-city="retry" class="lc-main">Xatolarni takrorlash ('+wrong.length+')</button>':''}
      ${next?'<button data-city="more" class="lc-main">Keyingi mashq '+icon('arrow')+'</button>':''}
      <button data-city="out" class="lc-link">${p==null?'Mashqlarga qaytish':CITY_PLACES[p][0]}</button></div></div>`,'detail');
  }
  function join(){
    paint(`<div class="lc-narrow">${mast('Ortga')}<div class="lc-paper lc-finish">${art(0)}<small>${pack()}</small><h2>Jonli shahar</h2>
      <p>Chat ochiq. Shaxsiy ma’lumot yozmang. Mikrofon faqat o‘zingiz yoqsangiz ishlaydi.</p>
      ${embed ? (online()?'<button class="lc-main" data-act="live">Kirish</button>':'<p>Ulanish kutilmoqda…</p>'):`
      <input id="jName" maxlength="20" placeholder="Taxallusingiz" aria-label="Taxallusingiz" value="${esc(store.get('hj_nick','')==='Mehmon'?'':store.get('hj_nick',''))}">
      <button class="lc-main" data-act="join">Kirish ${icon('arrow')}</button>`}</div></div>`,'join-room');
  }
  function leave(){
    stopSound(); run=q=null; fromGame=false;
    hideOv(); S.mode='play'; $('#hud').classList.remove('hidden');
  }
  ov.addEventListener('click',e=>{
    const b=e.target.closest('[data-city]'); if(!b||b.disabled)return;
    const a=b.dataset.city,n=+b.dataset.n;
    if(a==='leave') return leave();
    if(a==='home') return home(true);
    if(a==='join') return join();
    if(a==='level'){
      level=b.dataset.l;
      ov.querySelectorAll('[data-l]').forEach(t=>t.setAttribute('aria-pressed',t===b));
      $('.lc-grid').innerHTML=tiles(); return;
    }
    if(screen==='landing') scroll=ov.scrollTop;
    if(a==='place') return place(n);
    if(a==='lesson') return lesson(+b.dataset.p,n);
    if(a==='quick') return quick();
    if(a==='mix') return start(shuffle(all).slice(0,8));
    if(a==='review') return start(shuffle(misses()).slice(0,8));
    if(!run)return;
    if(a==='out')return run.p==null?home(true):place(run.p);
    if(a==='retry')return start(shuffle(run.wrong),run.p,run.m);
    if(a==='more')return run.m+1<modes.length?lesson(run.p,run.m+1):lesson(run.p+1,0);
    if(a==='sound')return play();
    if(a==='text')$('#lc-transcript').textContent=q.item.text;
    if(a==='hint')$('#lc-hint').textContent=q.item.tokens.map(t=>Array.from(t)[0]+'…').join(q.item.join);
    if(a==='piece'){ q.chosen.push(n); arrange(); }
    if(a==='undo'){ q.chosen.splice(n,1); arrange(); }
    if(a==='answer'||a==='check')grade(n);
    if(a==='save'){toggleSave(q.item.text,0);b.setAttribute('aria-pressed',!!S.saved[q.item.text]);}
    if(a==='next' && q.answered){ if(++run.index<run.list.length)ask();else finish(); }
  });
  ov.addEventListener('input',e=>{if(e.target.id==='lc-text')$('[data-city=check]').disabled=!e.target.value.trim();});
  ov.addEventListener('submit',e=>{if(e.target.id==='lc-form'){e.preventDefault();$('[data-city=check]')?.click();}});
  window.addEventListener('keydown',e=>{
    if(!$('.lc')||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){ e.preventDefault(); $('.lc [data-city=out],.lc [data-city=home],.lc [data-city=leave]')?.click(); }
    if(screen==='task' && q && !q.answered && q.m<3 && /^[1-4]$/.test(e.key))grade(+e.key-1);
    if(screen==='join-room'&&e.key==='Enter'&&e.target.id==='jName')$('[data-act=join]')?.click();
  });
  function openGame(p=-1){
    if(S.mode!=='play')return;
    if(document.pointerLockElement)document.exitPointerLock();
    fromGame=true; S.mode='practice'; $('#hud').classList.add('hidden'); $('#hint').classList.add('hidden'); $('#prompt').classList.add('hidden');
    scroll=0; sync();
    if(p>=0 && p<CITY_PLACES.length) place(p); else home();
  }
  return {home,openGame,sync,refresh(){if(sync()&&$('.lc'))home();else if($('.join-room')&&embed)join();}};
}
