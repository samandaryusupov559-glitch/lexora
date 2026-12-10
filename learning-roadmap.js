// Progress signals for the student's learning path. Activity is evidence, not a CEFR certification.
export const ROADMAP_LEVELS=['0','A1','A2','B1','B2','C1','C2'];

export function buildLearningRoadmap({profile={},plan={},homework={},entries={},feedback={},reviews={},runs={},examList={},sets=[],scores={},zero={}}={}){
  const level=ROADMAP_LEVELS.includes(profile?.level)?profile.level:'0';
  const tasks=(Array.isArray(plan?.items)?plan.items:[]).filter(x=>x&&x.id).map(x=>({id:String(x.id),title:String(x.text||x.title||''),done:!!plan?.done?.[x.id]}));
  const home=Object.entries(homework?.items||{}).map(([id,x])=>({id,title:String(x?.title||''),done:!!homework?.done?.[id],due:String(x?.due||'')}));
  const reviewIds=Object.keys(entries||{}).filter(id=>['reviewed','revise'].includes(feedback?.reviews?.[id]?.status));
  const mistakes={};
  for(const id of reviewIds)for(const a of reviews?.[id]?.annotations||[])if(a?.type&&a.type!=='good')mistakes[a.type]=(mistakes[a.type]||0)+1;
  const tests=Object.values(runs||{}).filter(r=>{
    const exam=examList?.items?.[r?.examId];
    return r?.submittedAt && exam && (exam.subject==='English'||exam.cert==='ielts') && Number.isFinite(+r.score) && +r.n>0;
  });
  const active=(Array.isArray(sets)?sets:[]).filter(s=>s&&s.id&&s.on!==false);
  const practice=active.map(s=>{
    const attempts=Object.entries(scores||{}).filter(([key,r])=>(key===s.id||key.startsWith(s.id+':'))&&+r?.n>0&&Number.isFinite(+r?.last))
      .map(([,r])=>Math.max(0,Math.min(100,100*(+r.last)/(+r.n))));
    return {id:s.id,title:String(s.title||s.id),pct:attempts.length?Math.round(attempts.reduce((a,b)=>a+b,0)/attempts.length):null};
  });
  const openTasks=tasks.filter(x=>!x.done),openHome=home.filter(x=>!x.done).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  const sortedMistakes=Object.entries(mistakes).sort((a,b)=>b[1]-a[1]);
  const next=openTasks.length?{kind:'plan',title:openTasks[0].title}:openHome.length?{kind:'homework',title:openHome[0].title}
    :sortedMistakes.length?{kind:'mistakes',title:sortedMistakes[0][0]}
    :level==='0'&&(+zero.completed||0)<(+zero.total||0)?{kind:'learnzero',title:''}
    :practice.some(x=>x.pct!==null&&x.pct<80)?{kind:'practice',title:practice.find(x=>x.pct!==null&&x.pct<80).title}
    :practice.some(x=>x.pct===null)?{kind:'practice',title:practice.find(x=>x.pct===null).title}
    :{kind:'write',title:''};
  return {
    level,levels:ROADMAP_LEVELS,
    plan:{total:tasks.length,done:tasks.length-openTasks.length,open:openTasks},
    homework:{total:home.length,done:home.length-openHome.length,open:openHome},
    journal:{total:Object.keys(entries||{}).length,reviewed:reviewIds.length,mistakes:sortedMistakes},
    tests:{total:tests.length,average:tests.length?Math.round(tests.reduce((sum,r)=>sum+100*(+r.score)/(+r.n),0)/tests.length):null},
    practice:{total:practice.length,attempted:practice.filter(x=>x.pct!==null).length,items:practice},
    zero:{completed:Math.min(+zero.completed||0,+zero.total||0),total:+zero.total||0},next
  };
}
