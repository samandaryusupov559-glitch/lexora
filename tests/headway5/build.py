import json, random, glob, re, sys, collections
TITLES={1:"Nice to meet you!",2:"Work and family life",3:"Time off",4:"House and home",5:"Super U!",6:"Lessons in life",7:"Remember when ...",8:"Love it or hate it!",9:"Life in the city",10:"What are you up to?",11:"Going for it!",12:"Have you ever ... ?"}
exams=[]; allq={}; probs=[]; pos=collections.Counter(); lv=collections.Counter()
for u in range(1,13):
    rows=[]
    for ln in open(f'u{u:02d}.txt',encoding='utf-8'):
        ln=ln.strip()
        if not ln or ln.startswith('#'): continue
        p=[x.strip() for x in ln.split('|')]
        if len(p)!=6: probs.append((u,'fields',ln[:60])); continue
        L,q,c,*w=p
        opts=[c]+w
        if len(set(opts))!=4 or '' in opts: probs.append((u,'dup/empty option',q[:60]))
        if L not in 'emh': probs.append((u,'level',q[:40]))
        rows.append((L,q,c,w))
    rnd=random.Random(1000+u); rnd.shuffle(rows)       # mix easy / middle / hard
    qs=[]
    for L,q,c,w in rows:
        o=[c]+w; rnd.shuffle(o); a=o.index(c); pos[a]+=1; lv[L]+=1
        qs.append({'q':q,'o':o,'a':a,'_l':L})
    allq[u]=qs
    seen=set()
    for x in qs:
        k=x['q']+'|'+'/'.join(sorted(x['o']))
        if k in seen: probs.append((u,'duplicate question',x['q'][:50]))
        seen.add(k)
    exams.append({'id':f'hw5-u{u}','title':f'Headway 5 Elementary · Unit {u}: {TITLES[u]}','cert':'school','subject':'English','mins':max(15,int(len(qs)*0.9)//5*5+5),'price':0,'on':True,'qs':[{k:v for k,v in x.items() if k!='_l'} for x in qs]})
# one single test, 40 questions: every unit gets an easy, a middle and a hard question; units 2, 6, 9 and 12 get one more middle one
pr=random.Random(40); chosen=[]
for u in range(1,13):
    by={l:[x for x in allq[u] if x['_l']==l] for l in 'emh'}
    need={'e':1,'m':2 if u in (2,6,9,12) else 1,'h':1}
    for l in 'emh': chosen+=pr.sample(by[l],need[l])
# keep the book order, mix the levels inside each unit
order={id(x):n for n,x in enumerate(chosen)}
allqs=[{k:v for k,v in x.items() if k!='_l'} for x in chosen]
# spread the right answer evenly over A-D (10 each)
tp=[0,1,2,3]*10; random.Random(5).shuffle(tp)
for q,t in zip(allqs,tp):
    q['o'][q['a']],q['o'][t]=q['o'][t],q['o'][q['a']]; q['a']=t
exams=[{'id':'hw5-course','title':'Headway 5 Elementary · Course test (Units 1-12)','cert':'other','subject':'English','mins':40,'price':0,'on':True,'qs':allqs}]
print('problems:',probs)
print('exams:',[(e['id'],len(e['qs']),e['mins']) for e in exams])
print('correct position',dict(sorted(pos.items())),'levels',dict(lv))
json.dump({'version':1,'exams':exams},open('../../headway5-tests.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
