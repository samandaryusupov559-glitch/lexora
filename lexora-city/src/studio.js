// Orthographic portrait renderer. The wardrobe also works when WebGL is
// unavailable. Render only on input and share the same meshes with the city.
function portrait(canvas,model,angle,close=false){
  const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(w,h),rgb=pixels.data;
  const depth=new Float32Array(w*h).fill(-10);
  const scale=close?Math.min(h/1.86,w/1.72):h/3.13;
  const view=new THREE.Matrix4().makeRotationX(.076)
    .multiply(new THREE.Matrix4().makeRotationY(angle));
  const mat=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
  model.g.updateWorldMatrix(false,true);
  view.multiply(model.root.matrixWorld.clone().invert());
  model.g.traverse(part=>{
    if(!part.isMesh)return;
    // Cancel the parent world transform to isolate the outfit.
    mat.copy(view).multiply(part.matrixWorld);
    nm.getNormalMatrix(mat);
    const {position,normal,color}=part.geometry.attributes;
    const idx=part.geometry.index.array,pts=new Float32Array(position.count*6);
    for(let i=0,k=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(mat);
      pts[k++]=w*.5+scale*v.x;
      pts[k++]=h*.5+scale*((close?2:1.41)-v.y);
      pts[k++]=v.z;
      v.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
      const key=Math.max(0,-v.x*.49+v.y*.68+v.z*.55);
      const edge=Math.max(0,v.x*.77+v.y*.45-v.z*.55)**3;
      const fill=.77+key*.44, spec=Math.max(0,-v.x*.31+v.y*.42+v.z*.854)**17;
      pts[k++]=255*color.getX(i)*fill+edge*165+spec*16;
      pts[k++]=255*color.getY(i)*fill+edge*141+spec*15+3;
      pts[k++]=255*color.getZ(i)*(.85+key*.35)+edge*117+spec*15+8;
    }
    for(let f=0;f<idx.length;f+=3){
      const a=idx[f]*6,b=idx[f+1]*6,c=idx[f+2]*6;
      const x=pts[a],y=pts[a+1],u=pts[b]-x,l=pts[b+1]-y,r=pts[c]-x,t=pts[c+1]-y;
      const det=u*t-r*l;
      if(det>=-.00001)continue;
      const left=Math.max(0,Math.ceil(x+Math.min(0,u,r))),right=Math.min(w-1,x+Math.max(0,u,r));
      const top=Math.max(0,Math.ceil(y+Math.min(0,l,t))),bottom=Math.min(h-1,y+Math.max(0,l,t));
      for(let py=top;py<=bottom;py++){
        for(let px=left;px<=right;px++){
          const s=((px-x)*t-(py-y)*r)/det;
          const e=(u*(py-y)-l*(px-x))/det, m=1-s-e;
          if(s<-.00001||e<-.00001||m<-.00001)continue;
          const i=py*w+px,z=pts[a+2]*m+pts[b+2]*s+pts[c+2]*e;
          if(z<=depth[i])continue;
          depth[i]=z;
          for(let j=3;j<6;j++)rgb[i*4+j-3]=pts[a+j]*m+pts[b+j]*s+pts[c+j]*e;
          rgb[i*4+3]=255;
        }
      }
    }
  });
  // Contact shade around overlapping layers of hair and fabric.
  const offsets=[1,-1,w,-w,1+w,-1-w,w-1,1-w],step=Math.max(1,Math.round(scale*.028));
  for(let i=0;i<depth.length;i++){
    if(depth[i]===-10)continue;
    let shadow=0;
    for(const d of offsets){
      const dz=depth[i+d*step]-depth[i];
      if(dz>.034 && dz<.38)shadow+=.038*(1-dz/.38);
    }
    for(let j=0;j<3;j++)rgb[i*4+j]*=1-shadow;
  }
  ctx.putImageData(pixels,0,0);
}

// Studio controls. Edits live in a draft until the player saves.
const avNames={
  skin:['Chinni','Och','Bug‘doyrang','Asal','Kashtan','To‘q'],
  hair:['Qora','To‘q jigarrang','Jigarrang','Mis','Sariq','Kumush','Qizil'],
  style:['Qisqa','Uzun','Dumcha','Sochsiz','Kare','Jingalak','Tugun'],
  shirt:['Marjon','Ko‘k','Yashil','Sariq','Binafsha','Feruza','Pushti','Oq'],
  pants:['Qora','Ko‘k','Jigarrang','Yashil','Bordo'],
  hat:['Yo‘q','Qalpoq','Kepka','Do‘ppi','Quloqchin'],
  cut:['Kurtka','Hudi'],bag:['Charm','Feruza','Yo‘q'],glasses:['Yo‘q','Dumaloq']
};
const profiles={
  farid:'Farid bilan bozorda non xarid qiling va narxini so‘rang.',
  maya:'Maya bilan kafeda ish va ish vaqti haqida gaplashing.',
  elena:'Elena bilan mehmonxonada xona band qiling.',
  keeper:'Favvora yonida Keeper bilan tanishing va bekatga yo‘l so‘rang.',
  leo:'Maydonda Leo bilan sevimli mashg‘ulotingiz haqida gaplashing.',
  noor:'Kutubxonada Noor bilan saqlagan so‘zlaringizni takrorlang.'
};
const outfitTabs=[['style','hair','skin','glasses'],['cut','shirt','pants','hat','bag']];
let studio=null,heroIcon=null;
function drawPlayer(target){
  if(!target)return;
  if(!heroIcon){
    heroIcon=document.createElement('canvas');heroIcon.width=heroIcon.height=144;
    portrait(heroIcon,hero,-.16,true);
  }
  target.getContext('2d').drawImage(heroIcon,0,0,target.width,target.height);
}
function drawStudio(){
  if(!studio)return;
  const {tab,index,actor,yaw,zoom}=studio;
  const npc=tab===2?NPC[index]:null;
  const label=npc?npc.def.name:'Qahramonim';
  $('#avName').textContent=label;
  $('#avFigure').setAttribute('aria-label',label);
  $('#avZoom').setAttribute('aria-pressed',String(zoom));
  $('#avZoom').setAttribute('aria-label',zoom?'To‘liq ko‘rish':'Yaqinlashtirish');
  portrait($('#avFigure'),npc?npc.model:actor,yaw,zoom);
}
function editLook(look){
  if(studio.actor)disposeChar(studio.actor);
  studio.draft=avClean(look);
  studio.actor=buildChar(avOpts(studio.draft));
  studio.actor.P.head.rotation.z=.037;
  studio.actor.P.legL.rotation.z=-.06;
  studio.actor.P.legR.rotation.z=.092;
  studio.actor.P.armR.rotation.z=.235;
  studio.actor.P.mouth.scale.y=.67;
}
function renderAvatarPanel(reset=false){
  const {tab,draft,index}=studio;
  const body=$('#avBody');
  const scroll=reset?0:body.scrollTop;
  $('#avRand').hidden=tab===2;
  $('#avOk').textContent=tab===2?'Qahramonimga qaytish':'Saqlash';
  $('#avTabs').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
  if(tab===2){
    const active=NPC[index].def;
    body.innerHTML='<div class="av-cast">'+NPC.map(({def},i)=>
      '<button data-person="'+i+'" aria-pressed="'+(index===i)+'"><canvas aria-hidden="true" width="118" height="118"></canvas>'+esc(def.name)+'</button>'
    ).join('')+'</div><div class="av-bio"><b>'+esc(active.role)+'</b><p>'+esc(profiles[active.id])+'</p></div>';
    body.querySelectorAll('canvas').forEach((cv,i)=>{
      if(!studio.cards[i]){
        portrait(cv,NPC[i].model,-.12,true);
        studio.cards[i]=cv;
      }else cv.getContext('2d').drawImage(studio.cards[i],0,0);
    });
  }else{
    body.innerHTML=outfitTabs[tab].map(k=>{
      const names=avNames[k],palette=['skin','hair','shirt','pants'].includes(k);
      return '<div class="av-row"><h3>'+AVL[k]+(palette?'<small>'+names[draft[k]]+'</small>':'')+'</h3><div class="av-opts">'+names.map((label,i)=>{
        const color=palette?' style="--tone:#'+AVP[k][i].toString(16).padStart(6,'0')+'"':'';
        return '<button class="'+(palette?'av-color':'av-text')+'" data-k="'+k+'" data-i="'+i+'"'+color+' aria-pressed="'+(i===draft[k])+'" title="'+label+'" aria-label="'+AVL[k]+' · '+label+'">'+(palette?'':label)+'</button>';
      }).join('')+'</div></div>';
    }).join('');
  }
  body.scrollTop=scroll;
  drawStudio();
}
function openAvatar(back){
  if(studio)return;
  studio={back,cards:[],tab:0,index:0,yaw:-.22,zoom:false};
  editLook(S.av||defaultLook);
  S.mode='avatar';hideOv();
  for(const id of ['#hud','#chat','#hint','#prompt'])$(id).classList.add('hidden');
  $('#av').classList.remove('hidden');
  renderAvatarPanel(true);$('#avCancel').focus();
}
function closeAvatar(save){
  if(!studio)return;
  const back=studio.back;
  if(save){
    S.av=studio.draft;
    store.set('hj_avatar',S.av);
    rebuildHero();
  }
  disposeChar(studio.actor);studio=null;
  $('#av').classList.add('hidden');
  if(save&&back)back();else showTitle();
  if(S.mode==='title')$('[data-act="avatar"]')?.focus({preventScroll:true});
}
function switchStudioTab(tab){
  studio.tab=tab;studio.yaw=-.22;studio.zoom=false;
  renderAvatarPanel(true);
}
$('#avTabs').addEventListener('click',e=>{
  const b=e.target.closest('[data-tab]');if(b)switchStudioTab(+b.dataset.tab);
});
$('#avBody').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {person,k,i}=b.dataset;
  if(person!=null){studio.index=+person;studio.yaw=-.22;}
  else if(k){
    editLook({...studio.draft,[k]:+i});
    if(k==='bag'||k==='pants'||k==='cut')studio.zoom=false;
    if(k==='bag')studio.yaw=2.78;
    else if(Math.cos(studio.yaw)<0)studio.yaw=-.22;
  }
  renderAvatarPanel();
  $('#avBody').querySelector(person!=null?'[data-person="'+person+'"]':'[data-k="'+k+'"][data-i="'+i+'"]')?.focus({preventScroll:true});
});
$('#avRand').addEventListener('click',()=>{
  const look={};
  for(const k of AVK)look[k]=Math.floor(Math.random()*AVP[k].length);
  editLook(look);studio.yaw=-.22;renderAvatarPanel();
});
$('#avOk').addEventListener('click',()=>studio.tab===2?switchStudioTab(0):closeAvatar(true));
$('#avCancel').addEventListener('click',()=>closeAvatar(false));
function rotateModel(a){studio.yaw+=a;drawStudio();}
$('#avLeft').addEventListener('click',()=>rotateModel(-Math.PI/4));
$('#avRight').addEventListener('click',()=>rotateModel(Math.PI/4));
$('#avZoom').addEventListener('click',()=>{studio.zoom=!studio.zoom;drawStudio();});
const figure=$('#avFigure');
figure.addEventListener('pointerdown',e=>{
  if(!studio)return;
  figure.setPointerCapture(e.pointerId);studio.drag={id:e.pointerId,x:e.clientX,angle:studio.yaw};
});
figure.addEventListener('pointermove',e=>{
  const drag=studio?.drag;
  if(!drag||drag.id!==e.pointerId)return;
  studio.yaw=drag.angle+(e.clientX-drag.x)*.017;
  if(!studio.wait){
    studio.wait=true;
    requestAnimationFrame(()=>{if(studio){studio.wait=false;drawStudio();}});
  }
});
figure.addEventListener('lostpointercapture',()=>{if(studio)studio.drag=null;});
$('#av').addEventListener('keydown',e=>{
  if(!studio)return;
  if(e.key==='Escape')closeAvatar(false);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();rotateModel(e.key==='ArrowLeft'?-Math.PI/4:Math.PI/4);
  }
});
