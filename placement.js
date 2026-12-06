// Original Lexora English placement items. These are an informal course-placement aid,
// not a CEFR certification or a Cambridge English test.
export const PLACEMENT_LEVELS = ['A1', 'A2', 'B1', 'B2'];
export const PLACEMENT_ITEMS = [
  {level:'A1', type:'grammar', q:'My sister ___ a teacher.', options:['am','is','are','be'], answer:1},
  {level:'A1', type:'grammar', q:'We ___ breakfast at eight every day.', options:['have','has','having','had'], answer:0},
  {level:'A1', type:'vocabulary', q:'Which word means the opposite of “early”?', options:['small','late','near','easy'], answer:1},
  {level:'A1', type:'reading', text:'Mina works in a café. She starts at nine and goes home at five.', q:'Where does Mina work?', options:['At a school','At a café','At a hospital','At home'], answer:1},
  {level:'A1', type:'reading', text:'The library is closed on Sunday. It opens at ten on Monday.', q:'When can you visit the library?', options:['Sunday morning','Sunday evening','Monday at eleven','Monday at nine'], answer:2},
  {level:'A2', type:'grammar', q:'I ___ my keys yesterday, but I found them this morning.', options:['lose','lost','have lose','losing'], answer:1},
  {level:'A2', type:'grammar', q:'This bag is ___ than the blue one.', options:['cheap','cheapest','cheaper','more cheap'], answer:2},
  {level:'A2', type:'vocabulary', q:'If you “borrow” a book, you ___ it.', options:['give it away','buy it','take it for a while and return it','write it'], answer:2},
  {level:'A2', type:'reading', text:'Sara missed the bus, so she walked to work. She arrived ten minutes late.', q:'Why was Sara late?', options:['She woke up late','She missed the bus','She worked late','She took the wrong bus'], answer:1},
  {level:'A2', type:'reading', text:'Please call before Friday if you cannot come to the meeting on Saturday.', q:'What should you do if you cannot attend?', options:['Call on Saturday','Send a letter after Friday','Call before Friday','Come on Friday'], answer:2},
  {level:'B1', type:'grammar', q:'If it ___ tomorrow, we’ll stay at home.', options:['rains','will rain','rained','rain'], answer:0},
  {level:'B1', type:'grammar', q:'I’ve lived in Tashkent ___ 2022.', options:['for','since','during','from'], answer:1},
  {level:'B1', type:'vocabulary', q:'The train was delayed. This means it ___ .', options:['left early','arrived earlier than planned','was later than planned','was cancelled'], answer:2},
  {level:'B1', type:'reading', text:'Although Jamshid had studied hard, he was nervous before the interview. After the first question, he felt more relaxed.', q:'How did Jamshid feel after the interview began?', options:['Less worried','More nervous','Angry','Unprepared'], answer:0},
  {level:'B1', type:'reading', text:'The museum usually closes at six, but on Thursdays it stays open until nine.', q:'What is different about Thursdays?', options:['The museum opens at six','Entry is free','The museum stays open later','The museum is closed'], answer:2},
  {level:'B2', type:'grammar', q:'Had I known about the change, I ___ you sooner.', options:['tell','would tell','would have told','had told'], answer:2},
  {level:'B2', type:'grammar', q:'The proposal, ___ was submitted last week, has now been approved.', options:['who','where','which','what'], answer:2},
  {level:'B2', type:'vocabulary', q:'A “feasible” plan is one that is ___ .', options:['expensive','possible to carry out','already completed','unnecessary'], answer:1},
  {level:'B2', type:'reading', text:'The new policy may reduce traffic in the city centre. However, small shops worry that fewer drivers will mean fewer customers. The council says it will review the policy after six months.', q:'What is the council’s position?', options:['It has cancelled the policy','It will assess the policy later','It agrees that all shops will close','It will allow more cars immediately'], answer:1},
  {level:'B2', type:'reading', text:'The report found no clear link between longer meetings and better decisions. It recommended shorter meetings with a written agenda, while acknowledging that complex issues sometimes require more time.', q:'Which view best matches the report?', options:['Every meeting should last the same time','Long meetings always produce poor decisions','Shorter meetings are generally preferable, with exceptions','Written agendas are unnecessary'], answer:2},
];

export function scorePlacement(answers){
  const scores = Object.fromEntries(PLACEMENT_LEVELS.map(level => {
    const items = PLACEMENT_ITEMS.map((q,i)=>({q,i})).filter(x=>x.q.level===level);
    return [level, {correct:items.filter(({q,i})=>answers[i]===q.answer).length, total:items.length}];
  }));
  let level = 'Pre-A1';
  for(const next of PLACEMENT_LEVELS){
    if(scores[next].correct < 4) break;
    level = next;
  }
  return {level, scores, correct:Object.values(scores).reduce((n,s)=>n+s.correct,0), total:PLACEMENT_ITEMS.length};
}
