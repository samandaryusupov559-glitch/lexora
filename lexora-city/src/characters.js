// One model per character for street scenes, the wardrobe and small portraits.
// Merge colours per joint so an expressive face doesn't need a draw call per detail.
const cloth=M(0xffffff,{vertexColors:true,roughness:.78});
const ovalBase=new THREE.SphereGeometry(1,14,10), beadBase=new THREE.SphereGeometry(1,9,6);
const blend=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex();
const castStyle={
  farid:{hat:'flatcap',shirt:0xffaf35,apron:0xf3e1be,moustache:true},
  maya:{hairStyle:'ponytail',hair:0x402332,earrings:true,apron:0x177773},
  elena:{hairStyle:'bob',hair:0xa53a22,shirt:0x233b6a,earrings:true},
  keeper:{hat:'doppi',hair:0x5d4743,moustache:true,shirt:0x683b73},
  leo:{hairStyle:'curls',hat:'phones',shirt:0xf9a021,hood:true,backpack:true},
  noor:{hairStyle:'bun',hair:0xc4b6af,glasses:true,shirt:0x347585,earrings:true}
};
function buildChar(options){
  const role=options.role;
  const o={...options,...castStyle[role]};
  const {skin,hair,shirt,pants}=o, cream=0xfff4d6, gold=0xffbc44, ink=0x202139;
  const deep=blend(shirt,0x0c163a,.44), light=blend(shirt,cream,.22), strand=blend(hair,0xeebb90,.15);
  const root=new THREE.Group(), g=new THREE.Group(), P={}, joints=new Map();
  root.add(g);
  function joint(parent,key,x,y,z){
    const bone=new THREE.Group();bone.position.set(x,y,z);parent.add(bone);P[key]=bone;
    joints.set(bone,{v:[],n:[],c:[],i:[]});return bone;
  }
  const v=new THREE.Vector3(), matrix=new THREE.Matrix4(), normal=new THREE.Matrix3();
  const rot=new THREE.Euler(), q=new THREE.Quaternion(), size=new THREE.Vector3();
  function add(parent,geo,c,x=0,y=0,z=0,w=1,h=1,d=1,rz=0,rx=0,ry=0){
    const b=joints.get(parent),start=b.v.length/3,col=new THREE.Color(c);
    matrix.compose(v.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),size.set(w,h,d));
    normal.getNormalMatrix(matrix);
    const a=geo.attributes;
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
      b.v.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      b.n.push(v.x,v.y,v.z);
      const tone=.94+.06*v.y;
      b.c.push(col.r*tone,col.g*tone,col.b*tone);
    }
    for(const idx of geo.index.array)b.i.push(idx+start);
  }
  function oval(p,c,x,y,z,w,h,d,...angles){
    add(p,Math.max(w,h,d)>.23?ovalBase:beadBase,c,x,y,z,w,h,d,...angles);
  }
  // Smooth closed profiles with elliptical cross sections, from bottom to top.
  function shape(p,c,rows,steps=16){
    const xyz=[],idx=[];
    rows.forEach(([y,w,d,z=0,x=0],i)=>{
      for(let j=0;j<steps;j++){
        const a=j*2*Math.PI/steps,k=i*steps+j,next=i*steps+(j+1)%steps;
        xyz.push(x+Math.sin(a)*w,y,z+Math.cos(a)*d);
        if(i)idx.push(k-steps,next-steps,k,k,next-steps,next);
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setIndex(idx);geo.computeVertexNormals();add(p,geo,c);
  }
  function line(p,c,r,path,segments=7){
    const curve=new THREE.CatmullRomCurve3(path.map(a=>new THREE.Vector3(...a)));
    add(p,new THREE.TubeGeometry(curve,segments,r,6,false),c);
  }
  function band(p,c,y,w,d,h,z=0){
    shape(p,c,[[y-h/2,w*.96,d*.96,z],[y-h*.42,w,d,z],[y+h*.42,w,d,z],[y+h/2,w*.96,d*.96,z]]);
  }
  function circle(p,c,x,y,z,r,width){
    add(p,new THREE.TorusGeometry(r,width,6,22),c,x,y,z);
  }
  const body=joint(g,'body',0,0,0);
  const jacket=role==='elena'||role==='keeper'||role==='noor',varsity=!role&&!o.hood;
  const accent=o.apron||deep;
  const sides=[-1,1];
  // Tapered denim, ankle cuffs, layered sneakers and matching jacket piping.
  for(const s of sides){
    const leg=joint(g,s<0?'legL':'legR',s*.18,.705,0);
    shape(leg,pants,[[-.55,.108,.122],[-.46,.128,.139],[-.28,.145,.157],[-.1,.169,.192],[.07,.165,.17],[.1,0,0]]);
    band(leg,blend(pants,cream,.21),-.441,.143,.149,.07);
    const leather=jacket?0x442e38:deep;
    shape(leg,jacket?0x252534:cream,[[-.7,0,0,.07],[-.695,.148,.239,.07],[-.668,.164,.258,.07],[-.597,.165,.253,.07],[-.593,0,0,.07]]);
    shape(leg,leather,[[-.61,.163,.25,.068],[-.55,.16,.245,.066],[-.51,.143,.21,.04],[-.456,.125,.159],[-.45,0,0]]);
    if(!jacket){
      oval(leg,light,0,-.56,.259,.118,.05,.064);
      for(const j of [0,1])oval(leg,cream,0,-.487+j*.024,.222-j*.038,.087,.013,.022);
      oval(leg,shirt,s*.148,-.555,.03,.019,.031,.128,.14,-.32);
    }
    const arm=joint(g,s<0?'armL':'armR',s*.393,1.316,0);
    arm.rotation.z=s*.14;
    const sleeve=varsity?cream:shirt;
    shape(arm,sleeve,[[-.52,.104,.105],[-.41,.127,.128],[-.25,.125,.133],[-.07,.142,.157],[.038,.136,.135],[.089,.112,.111],[.123,.063,.07],[.13,0,0]]);
    band(arm,deep,-.48,.12,.126,.085);
    band(arm,jacket?gold:light,-.469,.123,.129,.021);
    oval(arm,skin,0,-.596,.023,.115,.138,.118);
    oval(arm,skin,-s*.073,-.567,.105,.053,.075,.06,s*.21);
    if(!role && s===1){
      oval(arm,ink,.118,-.475,0,.025,.066,.066);
      oval(arm,gold,.138,-.475,0,.014,.042,.042);
    }
  }
  oval(body,pants,0,.687,0,.346,.135,.233);
  shape(body,shirt,[[.664,0,0],[.687,.301,.21],[.74,.364,.267],[.95,.377,.269],[1.21,.381,.25],[1.339,.409,.218],[1.426,.336,.178],[1.487,.186,.145],[1.49,0,0]],22);
  band(body,deep,.731,.374,.28,.103);
  band(body,light,.715,.379,.285,.023);
  oval(body,skin,0,1.493,0,.151,.193,.145);
  oval(body,deep,0,1.464,0,.218,.085,.201);
  if(o.hood){
    oval(body,deep,0,1.35,-.135,.421,.202,.26);
    oval(body,light,0,1.405,-.126,.419,.12,.274);
    oval(body,deep,0,.91,.237,.254,.133,.053);
    for(const s of sides){
      line(body,cream,.013,[[s*.142,1.415,.158],[s*.071,1.28,.245],[s*.083,1.122,.262]]);
      oval(body,gold,s*.083,1.113,.267,.022,.04,.02);
    }
  }else if(o.apron){
    shape(body,o.apron,[[.637,0,0,.163],[.654,.342,.141,.163],[.695,.376,.15,.157],[.954,.368,.144,.159],[1.021,.339,.125,.178],[1.247,.235,.079,.208],[1.26,0,0,.208]]);
    oval(body,accent,0,1.12,.241,.244,.137,.069);
    oval(body,blend(o.apron,ink,.24),0,.909,.29,.186,.089,.042);
    for(const s of sides){
      line(body,o.apron,.042,[[s*.243,1.397,.117],[s*.22,1.29,.219],[s*.19,1.104,.26]]);
      oval(body,gold,s*.203,1.225,.292,.032,.032,.018);
    }
    if(role==='maya'){
      oval(body,cream,0,1.159,.302,.091,.075,.019);
      oval(body,0x693e2c,0,1.159,.318,.04,.057,.014,-.52);
      line(body,cream,.006,[[-.018,1.114,.329],[.012,1.165,.333],[.016,1.201,.33]]);
    }else for(let j=-1;j<=1;j++)oval(body,0xba5627,j*.056,1.137,.307,.019,.061,.016,-.52);
  }else{
    line(body,deep,.021,[[0,.75,.266],[0,1,.27],[0,1.31,.233],[0,1.413,.175]]);
    for(let i=0;i<4;i++)oval(body,jacket?gold:cream,0,.833+i*.127,.289-.0035*i*i,.024,.024,.016);
    if(jacket){
      for(const s of sides)line(body,role==='keeper'?gold:light,.043,[[s*.247,1.395,.139],[s*.149,1.267,.242],[s*.025,1.08,.266]]);
      oval(body,cream,0,1.296,.251,.119,.152,.046);
      if(role==='elena'||role==='noor'){
        const scarf=role==='noor'?0xd06751:0xffae25;
        oval(body,scarf,0,1.398,.205,.228,.073,.093,.1);
        oval(body,scarf,.101,1.32,.291,.052,.139,.041,.46);
        oval(body,cream,.037,1.374,.307,.046,.048,.024);
      }
    }
    oval(body,deep,.186,1.18,.223,.082,.084,.026);
    circle(body,gold,.186,1.18,.244,.062,.012);
    oval(body,gold,.186,1.18,.25,.019,.048,.008,-.54);
    oval(body,cream,.186,1.18,.254,.043,.013,.008,-.54);
  }
  if(o.backpack){
    const bag=o.bag===1?0x198a91:0xc7672e, trim=blend(bag,ink,.48);
    for(const s of sides){
      line(body,trim,.052,[[s*.26,.825,-.235],[s*.302,1.347,-.174],[s*.263,1.428,.028],[s*.295,1.228,.165],[s*.32,.85,.141]],14);
      oval(body,gold,s*.298,1.156,.23,.057,.04,.03);
    }
    shape(body,bag,[[.68,.01,.01,-.35],[.707,.262,.164,-.35],[.777,.367,.235,-.35],[1.231,.369,.216,-.35],[1.359,.32,.19,-.35],[1.427,.181,.088,-.35],[1.432,0,0,-.35]],22);
    oval(body,trim,0,.916,-.551,.291,.192,.093);
    oval(body,blend(bag,gold,.44),0,.916,-.565,.268,.172,.097);
    oval(body,trim,0,1.25,-.53,.345,.14,.079);
    oval(body,cream,0,1.254,-.609,.094,.085,.019);
    circle(body,gold,0,1.254,-.628,.076,.011);
    oval(body,deep,0,1.251,-.636,.028,.061,.011,-.49);
    for(const s of sides){
      oval(body,trim,s*.194,1.118,-.602,.04,.108,.033);
      oval(body,gold,s*.194,1.099,-.63,.042,.044,.016);
    }
  }
  const head=joint(g,'head',0,1.998,0);
  const eyes=joint(head,'eyes',0,-.032,0);
  const mouth=joint(head,'mouth',0,-.218,0);
  const blush=blend(skin,0xff625a,.48),lip=blend(skin,0x4b0920,.8);
  // Broad cheekbones, a softly tapered chin and a flatter eye plane.
  shape(head,skin,[[-.46,0,0,.055],[-.436,.208,.242,.069],[-.358,.389,.381,.064],
    [-.257,.495,.455,.049],[-.148,.55,.491,.033],[-.023,.563,.501,.02],
    [.134,.559,.503,.005],[.264,.529,.482],[.425,.425,.398],[.533,.27,.241],[.572,0,0]],32);
  const thin=o.earrings||o.hairStyle==='long'||o.hairStyle==='bun';
  const iris=role==='elena'?0x278787:role==='leo'?0xb87535:0x814120;
  for(const s of sides){
    const covered=o.hairStyle==='long'||o.hairStyle==='bob';
    if(!covered){
      oval(head,skin,s*.555,-.076,-.004,.105,.132,.108,-s*.155);
      oval(head,blend(skin,0x9c3834,.42),s*.579,-.076,.081,.051,.069,.023);
    }
    if(o.earrings){
      const front=covered ? .236 : .068;
      circle(head,gold,s*.574,-.208,front,.049,.014);
      oval(head,cream,s*.574,-.159,front+.016,.028,.028,.026);
    }
    oval(head,blush,s*.338,-.164,.42,.092,.041,.022,s*.105,0,s*.52);
    const ex=s*.217;
    oval(eyes,0x321a26,ex,.011,.466,.125,.137,.078,-s*.118,0,s*.32);
    oval(eyes,0xfffcf3,ex,0,.472,.119,.125,.081,-s*.118,0,s*.32);
    oval(eyes,0x241426,s*.207,.002,.51,.085,.106,.043,0,0,s*.32);
    oval(eyes,iris,s*.207,-.005,.52,.079,.096,.04,0,0,s*.32);
    oval(eyes,0x1a1320,s*.207,.009,.534,.06,.078,.034,0,0,s*.32);
    oval(eyes,0xffffff,s*.207-.031,.059,.558+s*.007,.029,.03,.014);
    oval(eyes,cream,s*.207+.038,-.047,.547-s*.008,.012,.012,.009);
    if(thin)oval(eyes,0x321a26,s*.313,.083,.457,.065,.016,.028,s*.65);
    const brow=blend(hair,0x25132a,.32);
    line(head,brow,thin ? .019 : .029,[[s*.109,.149,.501],[s*.194,.184,.485],[s*.271,.184,.447],[s*.333,.15,.405]]);
    oval(head,brow,s*.117,.152,.5,.025,thin ? .019 : .03,.019);
  }
  oval(head,blend(skin,0xff8d60,.27),0,-.124,.521,.068,.053,.061);
  oval(mouth,lip,0,0,.519,.133,.048,.023);
  oval(mouth,0xfb8b82,0,-.02,.534,.076,.021,.012);
  line(mouth,lip,.015,[[-.145,.053,.49],[-.092,.003,.517],[0,-.013,.53],[.092,.003,.517],[.145,.053,.49]],10);
  if(role==='keeper')oval(head,hair,0,-.35,.461,.093,.041,.025);
  if(o.moustache)for(const s of sides){
    oval(head,hair,s*.092,-.183,.535,.12,.043,.042,-s*.24);
    oval(head,hair,s*.17,-.187,.508,.062,.027,.032,s*.4);
  }
  if(o.glasses){
    for(const s of sides){
      circle(head,ink,s*.222,-.039,.604,.167,.018);
      line(head,ink,.017,[[s*.39,-.04,.604],[s*.525,.01,.29],[s*.566,.008,0]]);
      oval(head,gold,s*.39,-.04,.604,.028,.023,.02);
    }
    line(head,ink,.016,[[-.057,-.015,.604],[0,.008,.605],[.057,-.015,.604]]);
  }
  // Layered locks follow the hairline and cover the nape. Hat silhouettes replace the crown.
  const style=o.hairStyle||'short', capped=o.hat && o.hat!=='phones';
  if(style!=='bald'){
    oval(head,hair,0,.132,-.142,.594,capped ? .46 : .547,.459);
    oval(head,hair,0,capped ? .351 : .36,-.018,.596,capped ? .15 : .349,.557);
    for(const s of sides){
      oval(head,hair,s*.506,.147,.138,.099,.242,.144,s*.094);
      if(style==='long'||style==='bob'){
        const l=style==='long' ? .724 : .454;
        oval(head,hair,s*.498,.326-l,-.084,.163,l+.159,.356,s*.035);
        oval(head,strand,s*.525,.016,.233,.082,.366,.098,-s*.067);
      }
    }
    if(style==='long'||style==='bob'){
      const long=style==='long';
      const pull=long&&o.backpack ? .14 : 0;
      oval(head,hair,0,long?-.382:-.061,-.375-pull,.615,long ? .798 : .547,.33,0,long ? .267 : 0);
      for(let i=-2;i<=2;i++){
        oval(head,i%2?strand:hair,i*.191,long?-.533:-.144,-.625-pull+Math.abs(i)*.054,.156,long ? .69 : .473,.132,i*.034,long ? .26 : 0);
      }
    }
    if(capped&&style==='ponytail'){
      oval(head,deep,0,-.141,-.499,.197,.136,.178);
      oval(head,hair,.067,-.43,-.666,.211,.33,.176,.27);
      oval(head,hair,.164,-.727,-.724,.19,.256,.179,.32);
    }
    if(capped&&style==='bun')oval(head,hair,0,-.21,-.545,.266,.232,.261);
    if((style==='ponytail'||style==='bun') && !capped){
      oval(head,deep,0,.458,-.463,.255,.221,.225);
      if(style==='bun'){
        oval(head,hair,0,.592,-.461,.316,.288,.348);
        oval(head,strand,-.058,.704,-.353,.225,.189,.229,-.41);
      }else{
        oval(head,hair,.102,.144,-.669,.289,.52,.258,.227);
        oval(head,hair,.224,-.342,-.694,.249,.436,.242,.3);
        oval(head,strand,.313,-.221,-.823,.117,.453,.108,.248);
      }
    }
    if(style==='curls' && !capped){
      for(let j=0;j<12;j++){
        const a=Math.PI*j/6;
        oval(head,j%3?hair:strand,.478*Math.cos(a),.398+.035*Math.cos(3*a),.439*Math.sin(a),.179,.203,.171);
        oval(head,hair,.29*Math.cos(a),.561,.29*Math.sin(a),.211,.184,.198);
      }
      oval(head,hair,0,.561,0,.29,.208,.31);
    }else if(!capped){
      for(let j=0;j<4;j++){
        oval(head,j===1?strand:hair,-.205+j*.073,.411+j*.062,.398-j*.061,.387-j*.024,.119,.155,.411-j*.048);
      }
      oval(head,hair,.34,.399,.337,.27,.13,.144,-.7);
      oval(head,strand,.395,.383,.318,.183,.06,.161,-.763);
      for(const s of sides)oval(head,hair,s*.472,.212,.255,.073,.203,.094,s*.45);
    }
  }
  switch(o.hat){
    case 'flatcap': {
      const c=role==='farid'?0x8d522c:deep;
      oval(head,c,0,.466,-.051,.676,.279,.626,0,-.13);
      band(head,blend(c,ink,.31),.326,.622,.575,.086);
      oval(head,c,0,.337,.362,.535,.069,.338,0,.07);
      oval(head,gold,0,.358,.666,.044,.024,.031);
      break;
    }
    case 'beanie':
      oval(head,shirt,0,.418,-.035,.642,.397,.633);
      band(head,deep,.348,.663,.678,.162);
      band(head,light,.38,.67,.685,.025);
      oval(head,cream,.233,.352,.653,.066,.066,.026);
      oval(head,cream,0,.832,-.07,.117,.116,.127);
      break;
    case 'doppi': {
      const c=0x133e65;
      shape(head,c,[[.327,.618,.599],[.511,.62,.595],[.604,.579,.56],[.718,.286,.281],[.734,0,0]],28);
      for(const y of [.347,.54])band(head,gold,y,.637,.615,.026);
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9,x=Math.sin(a),z=Math.cos(a);
        oval(head,j%2?cream:0x22d5c0,.619*x,.445,.595*z,.049,.072,.019,.61,0,a);
      }
      break;
    }
    case 'phones':
      line(head,ink,.05,[[-.611,0,0],[-.596,.421,0],[-.39,.688,0],[0,.787,0],[.39,.688,0],[.596,.421,0],[.611,0,0]],24);
      for(const s of sides){
        oval(head,ink,s*.604,-.047,0,.115,.217,.201);
        oval(head,shirt,s*.684,-.047,0,.084,.171,.16);
        oval(head,cream,s*.759,-.047,0,.018,.076,.074);
      }
      break;
  }
  for(const [bone,b] of joints){
    const geo=new THREE.BufferGeometry();
    for(const [name,values] of [['position',b.v],['normal',b.n],['color',b.c]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(values,3));
    geo.setIndex(b.i);
    const mesh=new THREE.Mesh(geo,cloth);
    mesh.castShadow=true;bone.add(mesh);
  }
  return {root,g,P};
}
function disposeChar(c){
  c.g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});
}
function animateFace(P,t,talking){
  const blink=t%4.07;
  P.eyes.scale.y=blink<.146?Math.max(.06,Math.abs(blink-.073)/.073):1;
  P.mouth.scale.y=talking ? .68+Math.abs(Math.sin(t*13))*.84:.58;
}
