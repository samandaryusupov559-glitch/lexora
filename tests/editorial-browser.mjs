/**
 * Browser QA for the Editorial homepage.
 * IMPORTANT: the local test server substitutes a blank config.js so no production
 * Firebase project, Telegram bot or payment provider is contacted.
 * Run: npm install --no-save playwright && npx playwright install chromium
 *      node tests/editorial-browser.mjs
 */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=join(root,'artifacts','editorial-browser');
await mkdir(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(path==='/config.js'){
      res.writeHead(200,{'content-type':'text/javascript','cache-control':'no-store'});
      res.end('export const firebaseConfig=null; export const TEACHER_EMAIL="";');
      return;
    }
    const full=resolve(root,'.'+path.replace(/\/$/,'/index.html'));
    if(full!==root&&!full.startsWith(root+'/'))throw Error('Invalid path');
    const bytes=await readFile(full);
    res.writeHead(200,{'content-type':mime[extname(full)]||'application/octet-stream'});
    res.end(bytes);
  }catch(e){res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const results=[];
let failed=false;
async function check(label,fn){
  try {await fn();results.push({label,status:'PASS'});console.log('PASS',label);}
  catch(e){failed=true;results.push({label,status:'FAIL',error:String(e.message||e)});console.error('FAIL',label,String(e.message||e));}
}
async function guest(page){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  await page.locator('[data-act="demo-role"][data-role="guest"]').waitFor({timeout:15000});
  await page.locator('[data-act="demo-role"][data-role="guest"]').click();
  await page.locator('.ed-stage').waitFor({timeout:15000});
  await page.locator('.lx-teach .tcard').first().waitFor({timeout:15000});
}
async function open({width,height=900,mobile=false,fixedDate}){
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage();
 page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
 if(fixedDate)await page.clock.setFixedTime(new Date(fixedDate));
 await guest(page);
 return {page,context};
}
try{
  for(const width of [360,390,768,1440]){
    const {page,context}=await open({width,height:width>800?950:850});
    await check('No horizontal overflow at '+width+'px',async()=>{
      const d=await page.evaluate(()=>({
        scroll:document.documentElement.scrollWidth,view:innerWidth,
        client:document.documentElement.clientWidth,
        offenders:[...document.querySelectorAll('body *')].map(el=>({el,r:el.getBoundingClientRect()}))
          .filter(({r})=>r.width>0&&r.right>document.documentElement.clientWidth+2&&r.left>=0)
          .slice(0,10).map(({el,r})=>({tag:el.tagName,cls:String(el.className||'').slice(0,70),id:el.id,right:Math.round(r.right),left:Math.round(r.left)}))
      }));
      if(d.scroll>width+2 || d.client>width+2)throw Error(JSON.stringify(d));
    });
    await check('Editorial visual styles loaded at '+width+'px',async()=>{
      const styles=await page.evaluate(()=>({
        background:getComputedStyle(document.body).backgroundColor,
        stage:getComputedStyle(document.querySelector('.ed-stage')).backgroundImage,
        display:getComputedStyle(document.querySelector('.ed-stage')).display
      }));
      if(styles.background!=='rgb(247, 245, 239)')throw Error('Wrong body color: '+JSON.stringify(styles));
      if(styles.display==='none'||styles.stage==='none')throw Error('Hero artwork hidden: '+JSON.stringify(styles));
    });
    await check('Hero headline fits at '+width+'px',async()=>{
      const d=await page.locator('.lx-hero h1').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth,right:el.getBoundingClientRect().right,stageLeft:document.querySelector('.ed-stage').getBoundingClientRect().left}));
      if(d.scroll>d.client+2 || (width>1120 && d.right>d.stageLeft+2))throw Error(JSON.stringify(d));
    });
    await check('Feature gallery fits at '+width+'px',async()=>{
      const d=await page.locator('#lx-feat').evaluate(el=>({
        columns:getComputedStyle(el.querySelector('.lx-previews')).gridTemplateColumns.split(' ').length,
        overflow:[...el.querySelectorAll('.lx-f,.lx-preview,.lx-library img')].some(x=>x.scrollWidth>x.clientWidth+2),
        view:innerWidth
      }));
      if(d.overflow||d.columns!==(width<=620?1:2))throw Error(JSON.stringify(d));
    });
    await page.screenshot({path:join(out,'editorial-'+width+'px.png'),fullPage:true,animations:'disabled'});
    if(width===390){
      await page.locator('.lx-teach .tcard').first().click();
      await page.locator('#dlg .tprof-intro').waitFor();
      await check('Mobile teacher profile fits',async()=>{
        const d=await page.locator('#lg-dlg').evaluate(el=>({dialog:el.getBoundingClientRect().width,view:innerWidth,body:el.querySelector('.dlg-body').scrollWidth,client:el.querySelector('.dlg-body').clientWidth}));
        if(d.dialog>d.view+2||d.body>d.client+2)throw Error(JSON.stringify(d));
      });
      await page.screenshot({path:join(out,'teacher-profile-390px.png'),animations:'disabled'});
      await page.locator('#dlg [data-act="dlg-close"]').first().click();
    }
    await context.close();
  }
  const {page,context}=await open({width:1280,height:900});
  await check('EN/UZ/RU locale switches',async()=>{
    for(const l of ['uz','ru','en']){
      await page.locator('[data-act="lang"][data-l="'+l+'"]').click();
      await page.waitForFunction(x=>document.documentElement.lang===x,l);
      if(await page.locator('h1').count()===0)throw Error('Header disappeared after '+l);
      const size=await page.locator('.lx-hero h1').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
      if(size.scroll>size.client+2)throw Error(l+' headline overflows: '+JSON.stringify(size));
    }
  });
  await check('Language count matches working teacher filters',async()=>{
    const filters=page.locator('.lx-teach [data-act="c-lang"][data-l]:not([data-l=""])');
    const count=await filters.count();
    const shown=Number(await page.locator('.lx-stats .num').nth(1).textContent());
    if(count!==shown)throw Error('Statistics show '+shown+' languages, but filters show '+count);
    for(let i=0;i<count;i++){
      const lang=await filters.nth(i).getAttribute('data-l');
      await filters.nth(i).click();
      if(await page.locator('.lx-teach .tcard').count()===0)throw Error('Empty teacher filter: '+lang);
    }
    await page.locator('.lx-teach [data-act="c-lang"][data-l=""]').click();
  });
  await check('Guest feature screenshots load and the refund button opens chat',async()=>{
    const previews=page.locator('.lx-preview img, .lx-library img');
    if(await previews.count()!==7)throw Error('Expected seven feature screenshots');
    for(const preview of await previews.all()){
      await preview.scrollIntoViewIfNeeded();
      await page.waitForFunction(img=>img.complete && img.naturalWidth===880,await preview.elementHandle());
      if(!(await preview.getAttribute('alt'))?.trim())throw Error('Screenshot alt text missing');
    }
    for(const [locale,heading] of Object.entries({uz:'To‘lovni qaytarish kafolati',ru:'Гарантия возврата оплаты',en:'Money-back guarantee'})){
      await page.locator('[data-act="lang"][data-l="'+locale+'"]').click();
      if(await page.locator('#lx-refund-title').textContent()!==heading)throw Error('Refund copy missing for '+locale);
    }
    const cityLink=page.getByRole('link',{name:'Play Lexora City'});
    if(await cityLink.getAttribute('href')!=='./lexora-city/')throw Error('Lexora City link missing');
    await page.locator('#lx-refund button').click();
    await page.locator('#gs-form').waitFor();
    await page.locator('#gs-form [data-act="dlg-close"]').first().click();
  });
  await check('Individual/group format updates quote',async()=>{
    await page.locator('[data-act="lx-fmt"][data-f="group"]').click();
    if(await page.locator('[data-act="lx-fmt"][data-f="group"]').getAttribute('aria-pressed')!=='true')throw Error('Group not selected');
    await page.locator('[data-act="lx-fmt"][data-f="ind"]').click();
    if(await page.locator('[data-act="lx-fmt"][data-f="ind"]').getAttribute('aria-pressed')!=='true')throw Error('Individual not selected');
    if(!await page.locator('#lx-out').isVisible())throw Error('Price quote hidden');
  });
  await check('Student/teacher audience tabs',async()=>{
    await page.locator('#lx-tab-t').click();
    if(await page.locator('#lx-tab-t').getAttribute('aria-selected')!=='true')throw Error('Teacher tab not selected');
    await page.locator('#lx-tab-s').click();
    if(await page.locator('#lx-tab-s').getAttribute('aria-selected')!=='true')throw Error('Student tab not selected');
  });
  await check('Teacher profile opens and closes',async()=>{
    await page.locator('.lx-teach .tcard').first().click();
    await page.locator('#dlg .tprof').waitFor();
    if(await page.locator('#dlg .tprof-intro').count()!==1)throw Error('Teacher profile summary missing');
    const emptyStats=await page.locator('.lx-teach .tcard .tkv b, #dlg .tprof-summary .tkv b').allTextContents();
    if(emptyStats.some(x=>x.trim()==='–'))throw Error('Unavailable performance stat shown as a dash');
    await page.screenshot({path:join(out,'teacher-profile-1280px.png'),animations:'disabled'});
    await page.locator('#dlg [data-act="dlg-close"]').first().click();
    await page.locator('#dlg .tprof').waitFor({state:'hidden'});
  });
  await check('Free trial form opens without submitting user data',async()=>{
    await page.locator('.lx-hero [data-act="c-trial"]').first().click();
    await page.locator('#tr-form').waitFor();
    if(!await page.locator('#tr-contact').isVisible())throw Error('Contact field missing');
    await page.locator('#tr-form [data-act="dlg-close"]').first().click();
    await page.locator('#tr-form').waitFor({state:'hidden'});
  });
  await check('FAQ expands',async()=>{
    await page.locator('.lx-acc details').first().locator('summary').click();
    const opened=await page.locator('.lx-acc details').first().getAttribute('open');
    if(opened===null)throw Error('FAQ not expanded');
  });
  await check('Sign-in opens existing login page',async()=>{
    await page.locator('.lx-foot [data-act="c-signin"]').click();
    const v=await page.locator('#main').innerText();
    if(!v.toLowerCase().includes('sign in')&&!v.toLowerCase().includes('login'))throw Error('No login form: '+v.slice(0,160));
  });
  await context.close();
  for(const width of [390,768,1440]){
    const {page:teacher,context:teacherContext}=await open({width,height:width>800?950:850});
    await teacher.locator('[data-act="demo-role"][data-role="teacher"]').click();
    await teacher.locator('#main.teacher-home .th-hero').waitFor();
    await check('Teacher workspace fits at '+width+'px',async()=>{
      const layout=await teacher.evaluate(()=>({scroll:document.documentElement.scrollWidth,view:innerWidth,stats:document.querySelectorAll('.dash-stats .dash-stat').length,hero:!!document.querySelector('.th-hero-actions [data-act="hw-edit"]'),board:document.querySelectorAll('.th-board .th-tile').length}));
      if(layout.scroll>layout.view+2||layout.stats!==4||!layout.hero||layout.board!==4)throw Error(JSON.stringify(layout));
    });
    await teacher.screenshot({path:join(out,'teacher-'+width+'px.png'),fullPage:true,animations:'disabled'});
    if(width===1440){
      await check('Owner can preview a teacher from the directory',async()=>{
        await teacher.locator('#nav [data-nav-group="centre"]').click();
        await teacher.locator('#nav [data-act="go"][data-v="team"]').click();
        await teacher.locator('#main .trow').first().waitFor();
        await teacher.locator('#main .trow [data-act="c-tprof"]').first().click();
        await teacher.locator('#dlg .tprof-intro').waitFor();
        await teacher.locator('#dlg [data-act="dlg-close"]').first().click();
      });
    }
    await teacherContext.close();
  }
  const {page:staff,context:staffContext}=await open({width:1280,height:900});
  await staff.locator('[data-act="demo-role"][data-role="staff"]').click();
  await check('Independent teacher manages profile, prices and availability',async()=>{
    await staff.locator('#agr-c').check();
    await staff.locator('[data-act="c-agr-ok"]').click();
    await staff.locator('#nav [data-act="go"][data-v="me"]').click();
    await staff.locator('[data-act="c-profile-copy"]').waitFor();
    await staff.locator('[data-act="c-invite-copy"]').waitFor();
    await staff.locator('#ts-date').fill('2030-02-01');
    await staff.locator('#ts-time').fill('10:00');
    await staff.locator('[data-act="c-slot-add"]').click();
    await staff.waitForTimeout(200);
    if(!await staff.locator('[data-act="c-slot-remove"]').count()){
      const diagnostic=await staff.evaluate(()=>({date:document.querySelector('#ts-date')?.value,time:document.querySelector('#ts-time')?.value,toast:document.querySelector('#toast')?.textContent,main:document.querySelector('#main')?.innerText.slice(0,500)}));
      throw Error('Time did not appear: '+JSON.stringify(diagnostic));
    }
    await staff.locator('.tp-in').first().fill('1200000');
    await staff.locator('#tp-form button[type="submit"], #tp-form button:not([type])').first().click();
    if(await staff.locator('#tp-err').innerText())throw Error('Teacher price was rejected');
    await staff.locator('[data-act="c-slot-remove"]').first().click();
    await staff.locator('[data-act="c-slot-remove"]').waitFor({state:'hidden'});
  });
  await staffContext.close();
  const {page:buddy,context:buddyContext}=await open({width:1280,height:900});
  const buddyErrors=[];
  buddy.on('pageerror',e=>buddyErrors.push(e.message));
  await check('Speaking Buddy loads for the owner without a page error',async()=>{
    await buddy.locator('[data-act="demo-role"][data-role="teacher"]').click();
    await buddy.locator('[data-nav-group="lessons"]').click();
    await buddy.locator('[data-act="go"][data-v="speak"]').click();
    await buddy.locator('#sb-box').waitFor();
    await buddy.waitForTimeout(100);
    if(buddyErrors.length)throw Error(buddyErrors.join('; '));
  });
  await buddyContext.close();
  for(const width of [360,1280]){
    const {page:student,context:studentContext}=await open({width,height:850,fixedDate:'2026-12-11T12:00:00Z'});
    await check('New Year welcome appears on student home at '+width+'px',async()=>{
      await student.locator('[data-act="demo-role"][data-role="student"]').click();
      await student.locator('.new-year-card').waitFor({timeout:15000});
      const card=student.locator('.new-year-card');
      if(!await card.getByRole('heading',{name:/Yangi yil|New year|Новый год/i}).isVisible())throw Error('Greeting missing');
      if(!await card.locator('[data-act="new-entry"]').isVisible())throw Error('Journal action missing');
      const size=await student.evaluate(()=>({page:document.documentElement.scrollWidth,view:innerWidth}));
      if(size.page>size.view+2)throw Error('Horizontal overflow: '+JSON.stringify(size));
      await student.screenshot({path:join(out,'student-new-year-'+width+'px.png'),fullPage:false,animations:'disabled'});
    });
    await studentContext.close();
  }
}finally{
 await browser.close();
 await new Promise(r=>server.close(r));
}
await (await import('node:fs/promises')).writeFile(join(out,'results.json'),JSON.stringify(results,null,2));
console.log('RESULTS',results.filter(r=>r.status==='PASS').length,'passed,',results.filter(r=>r.status==='FAIL').length,'failed');
if(failed)process.exitCode=1;
