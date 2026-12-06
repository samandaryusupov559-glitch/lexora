export const OXFORD_TESTS = [
  {skill:'grammar', count:40, url:'https://www.oxfordonlineenglish.com/english-level-test/grammar'},
  {skill:'reading', count:20, url:'https://www.oxfordonlineenglish.com/english-level-test/reading'},
  {skill:'vocabulary', count:40, url:'https://www.oxfordonlineenglish.com/english-level-test/vocabulary'},
  {skill:'listening', count:24, url:'https://www.oxfordonlineenglish.com/english-level-test/listening'}
];
export const OXFORD_LEVELS = ['A1','A2','B1','B2','C1'];
export function scoreOxford(reports){
  if(!Array.isArray(reports) || reports.length!==OXFORD_TESTS.length || reports.some((r,i)=>
    !OXFORD_LEVELS.includes(r?.level) || !Number.isInteger(r?.score) || r.score<0 || r.score>OXFORD_TESTS[i].count)) throw new Error('Complete all four Oxford results.');
  const ranks=reports.map(r=>OXFORD_LEVELS.indexOf(r.level));
  const sorted=[...ranks].sort((a,b)=>a-b);
  // With four independent tests, use the lower middle result as a cautious course recommendation.
  const level=OXFORD_LEVELS[sorted[1]];
  const weak=OXFORD_TESTS.filter((t,i)=>ranks[i]<sorted[1] || (ranks[i]===sorted[1] && reports[i].score/t.count<.5)).map(t=>t.skill);
  return {level, weak, reports:reports.map((r,i)=>({skill:OXFORD_TESTS[i].skill, score:r.score, total:OXFORD_TESTS[i].count, level:r.level}))};
}
