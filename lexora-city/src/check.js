const fs=require('fs');
const src=fs.readFileSync('data.js','utf8')+';module.exports={LEX,CHAPTERS,NPCS,collectKeys,TOPICS};';
const m={exports:{}}; new Function('module',src)(m);
const {LEX,CHAPTERS,NPCS,collectKeys,TOPICS}=m.exports;
let bad=0;
for(const [k,e] of Object.entries(LEX)){ if(!e.ex.toLowerCase().includes(k.toLowerCase())){console.log('EX MISSING KEY',k,'|',e.ex);bad++;} }
const used=new Set();
for(const n of NPCS){
  const nodes=Object.entries(n.tree);
  for(const [id,nd] of nodes){
    (nd.say.match(/\{([^}]+)\}/g)||[]).forEach(x=>{const k=x.slice(1,-1);used.add(k); if(!LEX[k]){console.log('NO LEX',n.id,id,k);bad++;}});
    if(!nd.choices.some(c=>c.ok)){console.log('no ok choice',n.id,id);bad++;}
    nd.choices.forEach(c=>{ if(c.ok && c.next!=='END' && !n.tree[c.next]){console.log('bad next',n.id,id,c.next);bad++;} if(!c.ok&&!c.why){console.log('no why',n.id,id);bad++;} if(c.t.includes('{')){console.log('brace in choice');bad++;} });
  }
  if(n.idle){ (n.idle.say.match(/\{([^}]+)\}/g)||[]).forEach(x=>{const k=x.slice(1,-1);used.add(k); if(!LEX[k]){console.log('NO LEX idle',k);bad++;}}); }
}
for(const [nid,list] of Object.entries(TOPICS)){
  if(!NPCS.find(n=>n.id===nid)){console.log('topic npc missing',nid);bad++;}
  for(const tp of list){ for(const [id,nd] of Object.entries(tp.tree)){
    (nd.say.match(/\{([^}]+)\}/g)||[]).forEach(x=>{const k=x.slice(1,-1);used.add(k); if(!LEX[k]){console.log('NO LEX topic',tp.id,k);bad++;}});
    if(!nd.choices.some(c=>c.ok)){console.log('no ok choice',tp.id,id);bad++;}
    nd.choices.forEach(c=>{ if(c.ok && c.next!=='END' && !tp.tree[c.next]){console.log('bad next',tp.id,c.next);bad++;} if(!c.ok&&!c.why){console.log('no why',tp.id);bad++;} if(c.t.includes('{')){console.log('brace',tp.id);bad++;} });
  } if(!tp.tree.n1){console.log('topic without n1',tp.id);bad++;} }
}
for(const k of Object.keys(LEX)) if(!used.has(k)) console.log('unused lex',k);
for(const c of CHAPTERS){ if(!NPCS.find(n=>n.id===c.npc)){console.log('chapter npc missing',c.n);bad++;} }
console.log('bad:',bad, 'keys ch1:',collectKeys(NPCS[0]).length,'words total',Object.keys(LEX).length);

// The same scenarios drive the menu, the learning stops and the exercise modes.
const {CITY_LANGS, CITY_LINES, CITY_PLACES}=new Function(
  fs.readFileSync('../phrases.js','utf8')+';return {CITY_LANGS,CITY_LINES,CITY_PLACES};'
)();
const assert=require('node:assert/strict');
assert.equal(bad,0);
assert.equal(CITY_PLACES.length, CITY_LINES.length);
assert.equal(CITY_LANGS.length,8);
for (const [p,lines] of CITY_LINES.entries()) {
  const location=CITY_PLACES[p][0];
  assert.equal(lines.length,8,location);
  for (const row of lines) {
    assert.equal(row.length,CITY_LANGS.length+2,location);
    assert(row.every(value=>value && value===value.trim()),location);
    for (const value of row.slice(2)) {
      assert(!value.includes('//') && !value.startsWith('/') && !value.endsWith('/'),value);
      assert(value.replace(/[\p{P}\s]/gu,'').length>1,value);
    }
  }
  for (let i=0;i<CITY_LANGS.length+2;i++) {
    assert.equal(new Set(lines.map(row=>row[i].replaceAll('/',''))).size,8,location);
  }
}
console.log(CITY_PLACES.length,'practice stops,',CITY_LINES.flat().length,'scenarios per language');
