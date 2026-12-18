/* Art direction for Lexora City. The static meshes are baked into spatial batches
   once. Only the fountain, sky decorations, actors and lighting move at runtime. */
function makeScenery() {
  const random = rng(1729), PI=Math.PI, tau=PI*2;
  const low = innerWidth<750 || (navigator.deviceMemory && navigator.deviceMemory<=4);
  const root = new THREE.Group(), paints=new Map(), surfaces=new Map();
  const unitBox=new THREE.BoxGeometry(), round=new THREE.IcosahedronGeometry(1,1), bud=new THREE.IcosahedronGeometry(1,0);
  const plane=new THREE.PlaneGeometry(1,1);
  const paint=c=>{
    if(typeof c!=='number')return c;
    if(!paints.has(c))paints.set(c,M(c));
    return paints.get(c);
  };
  function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
    const m=new THREE.Mesh(geo,paint(c)); m.position.set(x,y,z);m.scale.set(w,h,d);
    m.castShadow=m.receiveShadow=true; parent.add(m); return m;
  }
  const box=(g,c,x,y,z,w,h,d)=>mesh(g,unitBox,c,x,y,z,w,h,d);
  const leaf=(g,c,x,y,z,w,h,d,simple=false)=>mesh(g,simple?bud:round,c,x,y,z,w,h,d);
  function cylinder(g,c,x,y,z,r,h,r2=r,s=12){
    return mesh(g,new THREE.CylinderGeometry(r,r2,h,s),c,x,y,z);
  }
  function rod(g,c,a,b,r,s=6){
    const mid=a.clone().lerp(b,.5), v=b.clone().sub(a);
    const m=cylinder(g,c,mid.x,mid.y,mid.z,r,v.length(),r,s);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
    return m;
  }
  function panel(g,c,x,y,z,w,h,angle=0){
    const m=mesh(g,plane,c,x,y,z,w,h,1);m.rotation.y=angle;m.castShadow=false;return m;
  }
  function pattern(name,w,h,draw){
    if(!surfaces.has(name)){
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      draw(cv.getContext('2d'),w,h);
      const t=new THREE.CanvasTexture(cv);
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=low?2:4;
      surfaces.set(name,M(0xffffff,{map:t}));
    }
    return surfaces.get(name);
  }
  function star(ctx,x,y,r,col){
    ctx.fillStyle=col;ctx.beginPath();
    for(let i=0;i<16;i++){const a=i*PI/8, l=r*(i%2?.62:1);ctx.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));}
    ctx.closePath();ctx.fill();
  }
  const mosaic=pattern('mosaic',256,128,ctx=>{
    ctx.fillStyle='#12457d';ctx.fillRect(0,0,256,128);
    for(let j=0;j<=2;j++)for(let i=0;i<5;i++){
      const x=i*64,y=j*64;
      star(ctx,x,y,42,'#f9cd77');star(ctx,x,y,38,i%2===j%2?'#169ea7':'#1370b2');
      star(ctx,x,y,22,'#fef1ce');star(ctx,x,y,16,'#14538b');
    }
    for(const y of [0,120]){ctx.fillStyle='#ffcc64';ctx.fillRect(0,y,256,8);}
  });
  mosaic.map.repeat.x=4;
  const pavers=pattern('pavers',512,512,(ctx,w,h)=>{
    ctx.fillStyle='#a79583';ctx.fillRect(0,0,w,h);
    for(let row=0;row<12;row++)for(let col=-1;col<8;col++){
      const x=(col+(row%2)*.5)*64,y=row*h/12;
      ctx.fillStyle=['#e7cfa9','#d7bda0','#ebd8bd','#dfc6ac','#edd6b0'][Math.floor(random()*5)];
      ctx.fillRect(x+1,y+1,62,h/12-2);ctx.fillStyle='#fff2d980';ctx.fillRect(x+1,y+1,62,2);
    }
  });
  const asphalt=pattern('street',512,512,(ctx,w,h)=>{
    ctx.fillStyle='#64748c';ctx.fillRect(0,0,w,h);
    for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
      const x=(i+j%2*.5)*32,y=j*16;
      ctx.fillStyle=['#8492a4','#8594a6','#8898aa','#93a2ad','#7e8fa4'][Math.floor(random()*5)];
      ctx.fillRect(x+.4,y+.4,31.2,15.2);
    }
    for(let i=0;i<6500;i++){ctx.fillStyle=random()<.5?'#17245f14':'#ffffff18';ctx.fillRect(random()*512,random()*512,2,1);}
  });
  const lawn=pattern('lawn',256,256,(ctx,w,h)=>{
    ctx.fillStyle='#7db573';ctx.fillRect(0,0,w,h);
    for(let i=0;i<3800;i++){ctx.fillStyle=i%2?'#eaf5912c':'#3d813432';ctx.fillRect(random()*w,random()*h,1+random()*4,2);}
  });
  lawn.map.repeat.set(65,65);
  function surface(w,d,x,z,y,mat,size){
    const geo=new THREE.PlaneGeometry(w,d,Math.ceil(w/3),Math.ceil(d/3));
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/size,uv.getY(i)*d/size);
    const m=mesh(root,geo,mat,x,y,z);m.rotation.x=-PI/2;m.castShadow=false;
  }
  function street(){
    surface(8,280,0,0,.02,asphalt,6);surface(280,8,0,0,.023,asphalt,6);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        surface(3.9,40,5.95*a,28*b,.032,pavers,4.8);
        surface(40,3.9,28*b,5.95*a,.032,pavers,4.8);
        box(root,0xe3d6bd,4.09*a,.05,29*b,.19,.12,38);
        box(root,0xe3d6bd,29*b,.05,4.09*a,38,.12,.19);
      }
    }
  }
  const win=pattern('glass',128,192,(ctx,w,h)=>{
    ctx.fillStyle='#473e45';ctx.fillRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#253958');sky.addColorStop(.7,'#69a1b0');sky.addColorStop(1,'#efd496');
    ctx.fillStyle=sky;ctx.fillRect(7,7,w-14,h-14);
    ctx.fillStyle='#c1f7ff47';ctx.beginPath();ctx.moveTo(8,90);ctx.lineTo(119,27);ctx.lineTo(119,53);ctx.lineTo(8,116);ctx.fill();
    ctx.fillStyle='#ffeecc';
    for(const x of [5,61,117])ctx.fillRect(x,6,6,180);
    for(const y of [4,52,126,182])ctx.fillRect(4,y,119,6);
  });
  const roof=pattern('tiles',256,256,(ctx,w,h)=>{
    ctx.fillStyle='#953d31';ctx.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=16){
      const g=ctx.createLinearGradient(x,0,x+16,0);
      g.addColorStop(0,'#a6482c');g.addColorStop(.35,'#fd9963');g.addColorStop(1,'#bd593e');
      ctx.fillStyle=g;ctx.fillRect(x,y,16,30);
    }
  });
  const lamp=new THREE.MeshBasicMaterial({color:0xffdf87});
  const ivory=0xffe4b2, gold=0xefa43b, iron=0x263e57,teal=0x107581;
  function flowerBox(g,x,y,z){
    box(g,0x964830,x,y,z,1.76,.27,.46);
    box(g,0xd07045,x,y+.12,z,1.9,.12,.52);
    for(let i=-2;i<=2;i++){
      leaf(g,i%2?0x398354:0x56a754,x+i*.34,y+.26,z,.33,.24,.29,true);
      leaf(g,i%2?0xff5674:0xffb93b,x+i*.34,y+.4+random()*.1,z+.16,.15,.15,.15,true);
    }
  }
  function facade(g,o) {
    const w=o.w,d=o.d,h=o.h,front=d/2,close=Math.max(Math.abs(o.x),Math.abs(o.z))<50;
    const cornice=close?ivory:0xe2ccb5;
    box(g,cornice,0,h-.13,0,w+.42,.3,d+.42);
    box(g,0x86624b,0,.45,0,w+.12,.2,d+.12);
    const levels=Math.max(1,Math.floor((h-.25)/2.9));
    const sides=close?4:2;
    for(let face=0;face<sides;face++){
      const side=face%2!==0, span=side?d:w;
      const anchor=new THREE.Group();anchor.rotation.y=face*PI/2;g.add(anchor);
      const z=(side?w:d)*.5;
      for(let i=0;i<levels;i++){
        const y=2.15+i*(h-1.8)/levels+(i>0 ? .35 : 0);
        if(i>0 && y>h-1.23)continue;
        const columns=face===0 && o.sign && i===0?[-1,1]:[-1,0,1];
        for(const a of columns){
          const x=a*span*.306;
          panel(anchor,win,x,y,z+.055,1.46,1.79);
          if(close){
            box(anchor,cornice,x,y+1,z+.1,1.8,.17,.25);
            box(anchor,cornice,x,y-.96,z+.1,1.74,.14,.31);
            if(i===0 && (a!==0 || face!==0))flowerBox(anchor,x,y-.87,z+.32);
            if(i>0 && face===0){
              box(anchor,iron,x,y-.51,z+.44,1.81,.075,.08);
              for(let j=-2;j<=2;j++)box(anchor,iron,x+j*.38,y-.71,z+.44,.05,.45,.05);
            }
          }
        }
      }
      if(close)for(const k of [-1,1])box(anchor,cornice,k*(span*.5-.2),h/2,z+.02,.28,h,.16);
    }
    if(!close)return;
    if(!o.flat){
      const rh=o.rh||2.4;
      for(let f=0;f<4;f++){
        const pivot=new THREE.Group();g.add(pivot);pivot.rotation.y=PI/2*f;
        const r=(f%2?w:d)*.5+.72, span=(f%2?d:w)+1.44;
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute([-span/2,h,r,span/2,h,r,0,h+rh+.04,0],3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));geo.computeVertexNormals();
        mesh(pivot,geo,roof,0,0,0);
        rod(pivot,0xffb66c,new THREE.Vector3(span/2,h,r),new THREE.Vector3(0,h+rh+.05,0),.085);
      }
    }
    if(o.sign){
      const frame=0x553a33;
      for(const k of [-1,1]){
        box(g,ivory,k*.9,1.44,front+.14,.15,2.88,.28);
        panel(g,win,k*.38,1.93,front+.17,.64,1.24);
        leaf(g,gold,k*.17,1.13,front+.22,.065,.065,.065);
        for(let j=0;j<4;j++)box(g,0x66412d,k*.4,.48+j*.16,front+.17,.62,.1,.045);
      }
      box(g,frame,0,1.4,front+.18,.08,2.7,.06);
      box(g,0xd9b58a,0,.14,front+.38,2.5,.25,.82);
      box(g,0xf1cf9c,0,.32,front+.22,2.14,.18,.52);
      if(h>6){
        box(g,teal,0,4.03,front+.075,w*.72,1.37,.16);
      }
      if(o.sign==='MARKET'){
        for(let k of [-1,1]){
          box(g,0x874629,k*2.72,.41,front+.92,2.12,.8,.85);
          for(let j=0;j<3;j++)box(g,0xcc8547,k*2.72,j*.24+.2,front+1.37,2.15,.17,.08);
          for(let j=0;j<18;j++)leaf(g,[0xf34a27,0xffbd26,0x96c936][Math.floor(j%6/2)],k*2.72+j%6*.31-.79,.92+random()*.12,front+.61+Math.floor(j/6)*.29,.17,.17,.17,true);
        }
      }
    }
  }

  function dome(g,x,y,z,r,h){
    const profile=[[.0,.82],[.14,1],[.42,.95],[.69,.74],[.87,.41],[1,.03]];
    const lathe=new THREE.LatheGeometry(profile.map(([v,w])=>new THREE.Vector2(w*r,v*h)),48);
    const a=lathe.attributes.position;
    for(let i=0;i<a.count;i++){
      const k=Math.floor(i/profile.length)%2?1:.955;
      a.setXYZ(i,a.getX(i)*k,a.getY(i),a.getZ(i)*k);
    }
    lathe.computeVertexNormals();
    mesh(g,lathe,M(0x12b4c5,{roughness:.46,flatShading:true}),x,y,z);
    cylinder(g,gold,x,y+.08,z,r*.89,.18,r*.89,36);
    cylinder(g,gold,x,y+h+.5,z,.045,1.14,.13);
    leaf(g,gold,x,y+h+.42,z,.22,.25,.22);
    leaf(g,gold,x,y+h+1,z,.12,.18,.12);
  }
  function gate(){
    const g=new THREE.Group();g.position.set(0,0,-29);root.add(g);
    const stone=0xf2b978, blue=0x165997;
    for(const k of [-1,1]){
      const x=9.3*k;
      box(g,stone,k*8.3,5.9,0,2.8,11.8,4.4);
      box(g,blue,k*7.25,6,0,.42,12,4.9);
      cylinder(g,stone,x,7,0,1.1,14,1.55,20);
      for(let y of [1,4,8,12,13.5,14.8]){
        const r=1.62-y*.031;
        cylinder(g,mosaic,x,y,0,r,.66,r,24);
        cylinder(g,gold,x,y+.37,0,r+.07,.11,r+.07,24);
      }
      cylinder(g,ivory,x,14.2,0,1.58,.4,1.25,20);
      cylinder(g,blue,x,15.6,0,1.05,1.7,1.05,20);
      for(let i=0;i<10;i++){
        const a=i*PI/5;
        cylinder(g,ivory,x+Math.sin(a)*1.08,15.65,Math.cos(a)*1.08,.11,1.8);
      }
      cylinder(g,ivory,x,16.52,0,1.35,.31,1.35,24);
      dome(g,x,16.65,0,1.24,1.55);
      circles.push({x,z:-29,r:1.58});
      boxes.push({x0:k===1?6.9:-9.7,x1:k===1?9.7:-6.9,z0:-31.2,z1:-26.8});
    }
    // Barrel vault and patterned spandrels. Players pass freely beneath the arch.
    const arch=new THREE.Shape();
    arch.moveTo(-7,5.7);arch.bezierCurveTo(-6.3,9.9,-2.1,10.75,0,12);
    arch.bezierCurveTo(2.1,10.75,6.3,9.9,7,5.7);
    arch.lineTo(7,13.55);arch.lineTo(-7,13.55);arch.closePath();
    const geo=new THREE.ExtrudeGeometry(arch,{depth:4,bevelEnabled:false,curveSegments:14});
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/9,(pos.getY(i)+pos.getZ(i)*.5)/1.1);
    mesh(g,geo,mosaic,0,0,-2);
    box(g,ivory,0,13.6,0,14.9,.4,4.8);box(g,gold,0,13.94,0,15,.28,4.95);
    for(const k of [-1,1])for(const b of [-1,1]){
      const path=new THREE.CubicBezierCurve3(new THREE.Vector3(k*7,5.7,b*2.03),new THREE.Vector3(k*6.3,9.9,b*2.03),new THREE.Vector3(k*2.1,10.75,b*2.03),new THREE.Vector3(0,12,b*2.03));
      mesh(g,new THREE.TubeGeometry(path,18,.18,7,false),ivory,0,0,0);
    }
    cylinder(g,blue,0,14.25,0,5.2,.55,5.4,40);
    cylinder(g,mosaic,0,15,0,4.98,1.05,4.98,40);
    dome(g,0,15.5,0,5.4,6.1);
  }
  const skyProps = [];
  function balloons(){
    for(const [x,y,z,hue,r] of [[-26,16,-55,0xe44144,2.45],[33,22,-63,0x2664bc,3.2],[38,18,46,0xdf6d31,2.7]]){
      const g=new THREE.Group();scene.add(g);g.position.set(x,y,z);
      for(let i=0;i<12;i++){
        const geo=new THREE.LatheGeometry([[.24,-1.25],[.43,-.83],[.83,-.26],[1,.27],[.94,.69],[.68,1.1],[.03,1.31]].map(([a,b])=>new THREE.Vector2(a*r,b*r)),3,i*tau/12,tau/12);
        mesh(g,geo,i%2?hue:0xffdb96,0,0,0);
      }
      box(g,0x9c5734,0,-1.67*r,0,r*.45,r*.36,r*.45);
      for(const i of [-1,1])rod(g,iron,new THREE.Vector3(i*r*.19,-1.49*r,0),new THREE.Vector3(i*r*.23,-1.24*r,0),.03);
      batch(g,true);skyProps.push({g,y});
    }
    const peaks=rng(193);
    for(let j=0;j<44;j++){
      const a=tau*j/44,h=16+peaks()*29,r=120+peaks()*22;
      const m=cylinder(root,j%2?0x7193bb:0x7d93b5,Math.sin(a)*r,h*.5-4,Math.cos(a)*r,.4,h,18+peaks()*24,7);
      m.castShadow=m.receiveShadow=false;
    }
  }
  function tree(x,z,s,kind,detail){
    const g=new THREE.Group();root.add(g);g.position.set(x,0,z);g.scale.setScalar(s);
    const tall=kind===0;
    const palette=[[0x215e54,0x29805a,0x5ead58],[0x23715a,0x4e9e58,0x97c951],[0xbe582f,0xff9134,0xffbf41],[0x297570,0x32a37a,0x7bc96d]][kind];
    cylinder(g,0x764329,0,1.51,0,.17,3.02,.29,8);
    if(tall){
      for(let i=0;i<3;i++)leaf(g,palette[i],0,3.1+i*1.22,0,1-.16*i,2-.1*i,1-.16*i,!detail);
    }else{
      const n=detail?6:3;
      for(let i=0;i<n;i++){
        const a=i*tau/n+.6,px=Math.cos(a),pz=Math.sin(a);
        if(detail)rod(g,0x865434,new THREE.Vector3(0,1.5,0),new THREE.Vector3(px*1.22,3.5,pz*1.22),.115);
        leaf(g,palette[i%2],px*.95,3.52+random()*.56,pz*.96,1.34,1.3,1.34,!detail);
      }
      leaf(g,palette[2],0,4.95,0,1.66,1.49,1.65,!detail);
      if(detail)for(let i=0;i<20;i++){
        const a=i*2.4;leaf(g,i%3===0?0xffc734:0xff8c22,Math.sin(a)*2.02,3.04+random()*1.34,Math.cos(a)*2.02,.145,.15,.145,true);
      }
    }
  }
  function avenue(){
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        for(const [t,kind,s] of [[24,1,1.25],[29,0,1.28],[43,3,1.32]]){
          if(j===-1 && t===29)continue; // Leave room for the gate towers.
          tree(k*9,j*t,s,kind,true);circles.push({x:k*9,z:j*t,r:.45});
        }
        tree(15*k,j*7.9,1.2,0,true); circles.push({x:15*k,z:j*7.9,r:.42});
      }
      for(const z of [-24,24]){
        const x=k*8.5;
        box(root,0xd79f73,x,.31,z,1.65,.64,6.5);
        box(root,ivory,x,.62,z,1.77,.12,6.64);
        for(let i=0;i<12;i++){
          leaf(root,i%2?0x267851:0x3a9f5b,x,.87,z-2.8+i*.49,.87,.45,.6,true);
          for(let l=0;l<3;l++)leaf(root,l===1?0xffbf30:0xf9576b,x+.52*(l-1),1.13+random()*.25,z-2.8+i*.49,.21,.24,.21,true);
        }
        boxes.push({x0:x-.83,x1:x+.83,z0:z-3.25,z1:z+3.25});
      }
    }
    const flagGeo=new THREE.BufferGeometry();
    flagGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.42,0,0, .06,-.86,.10, .42,0,0],3));
    flagGeo.setIndex([0,1,2,2,1,0]);
    flagGeo.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));
    for(const z of [-19,21.5]){
      const height=z>0?10.9:7.35;
      let prev;
      for(let i=-12;i<=12;i++){
        const x=i*.66, y=height+1.65*(x/7.92)**2;
        const pt=new THREE.Vector3(x,y,z);
        if(prev) rod(root,iron,prev,pt,.022,5);
        if(i%2===0){
          const color=[0xe74d3f,0x0caba4,0xffb32c,0x3371cd,0xf9e2ab][(i+12)/2%5];
          const flag=mesh(root,flagGeo,color,x,y,z);
          flag.rotation.z=x*.05;
        }else leaf(root,lamp,x,y-.1,z,.105,.14,.105);
        prev=pt;
      }
      for(const k of [-1,1]){
        cylinder(root,iron,k*7.92,(height+1.65)/2,z,.055,height+1.65,.09,8);
        leaf(root,gold,k*7.92,height+1.7,z,.14,.22,.14);
      }
    }
  }
  // The pools of light share a texture. No per-lamp shadow maps or light passes.
  const lights=new THREE.Group();
  const halo=document.createElement('canvas');
  halo.width=halo.height=128;
  const brush=halo.getContext('2d');
  for(let r=64;r>0;r--){
    brush.fillStyle='rgba(255,193,86,.04)';
    brush.beginPath();brush.arc(64,64,r,0,tau);brush.fill();
  }
  const lightOptions={map:new THREE.CanvasTexture(halo),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
  const haze=new THREE.SpriteMaterial(lightOptions),pool=new THREE.MeshBasicMaterial(lightOptions);
  scene.add(lights);
  function setLight(mode){
    lights.visible=mode!==0;
    haze.opacity=mode===2 ? .62 : .34;
    pool.opacity=mode===2 ? .38 : .19;
    win.emissive.setHex([0x071527,0x744724,0xb76a22][mode]);
  }
  function lantern(x,z){
    const glow=new THREE.Sprite(haze);
    glow.position.set(x,4.65,z);glow.scale.set(3.7,3.7,1);lights.add(glow);
    const shine=new THREE.Mesh(plane,pool);
    shine.scale.set(8,8,1);shine.rotation.x=-PI/2;shine.position.set(x,.061,z);lights.add(shine);
    cylinder(root,iron,x,2.2,z,.078,4.4,.14,10);
    cylinder(root,iron,x,.43,z,.22,.86,.29);
    for(const y of [.88,3.8,4.18,5.07]) cylinder(root,gold,x,y,z,.2,.13,.2);
    cylinder(root,iron,x,4.28,z,.36,.17,.2,6);
    cylinder(root,lamp,x,4.66,z,.33,.68,.27,6);
    cylinder(root,iron,x,5.13,z,.06,.36,.49,6);
    for(let i=0;i<6;i++)cylinder(root,iron,x+Math.sin(i*PI/3)*.307,4.68,z+Math.cos(i*PI/3)*.307,.029,.7,.032,5);
    leaf(root,gold,x,5.36,z,.08,.14,.08);
    circles.push({x,z,r:.18});
  }
  function fountainDetail(){
    const g=root;
    cylinder(g,mosaic,0,.52,0,3.16,.47,3.18,48);
    const rim=mesh(g,new THREE.RingGeometry(2.57,3.23,56),ivory,0,.84,0);rim.rotation.x=-PI/2;
    mesh(g,new THREE.TorusGeometry(3.16,.1,6,48),ivory,0,.81,0).rotation.x=PI/2;
    for(const [y,r] of [[.96,.61],[1.2,.44],[2.14,.44],[2.28,.7],[2.71,1.19]]){
      cylinder(g,y>2?gold:teal,0,y,0,r,.14,r,24);
    }
    const water=M(0x60dbee,{emissive:0x2ab6cf,emissiveIntensity:.18,roughness:.21});
    const jets=[];
    for(let i=0;i<10;i++){
      const a=i*tau/10,x=Math.sin(a),z=Math.cos(a);
      const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(.8*x,2.67,.8*z),new THREE.Vector3(1.9*x,3.78,1.9*z),new THREE.Vector3(2.36*x,.84,2.36*z));
      mesh(g,new THREE.TubeGeometry(curve,16,.04,5,false),water,0,0,0);
      jets.push(curve);
    }
    const ripples=new THREE.Group();scene.add(ripples);
    const white=new THREE.MeshBasicMaterial({color:0xd9ffff});
    for(const path of jets){
      const pt=path.getPoint(1);
      for(let i=0;i<2;i++){
        const r=.12+i*.09;
        const ring=mesh(ripples,new THREE.RingGeometry(r,r+.024,16),white,pt.x,.857,pt.z);
        ring.rotation.x=-PI/2;
      }
    }
    batch(ripples,true);
    const drops=Array.from({length:low?30:70},()=>new THREE.Vector3());
    const geo=new THREE.BufferGeometry().setFromPoints(drops);
    geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),4);
    scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:.052})));
    return t=>{
      ripples.position.y=Math.sin(t*5)*.022;
      const pos=geo.attributes.position;
      drops.forEach((pt,i)=>{
        const f=(i*.381966+t*.8)%1; jets[i%10].getPoint(f,pt);
        pos.setXYZ(i,pt.x+Math.cos(i)*.085,pt.y+.09*Math.sin(i),pt.z+Math.sin(i)*.085);
      });pos.needsUpdate=true;
    };
  }
  // Merge compatible opaque geometry into 24 m blocks, keeping 16-bit
  // element indices. Animated pieces retain their own transform hierarchies.
  const opaque=M(0xffffff,{vertexColors:true}), flat=new THREE.MeshBasicMaterial({vertexColors:true});
  function batch(parent,local=false){
    parent.updateMatrixWorld(true);
    const inv=parent.matrixWorld.clone().invert(), buckets=new Map(), point=new THREE.Vector3();
    const skip=[];
    parent.traverse(m=>{
      if(!m.isMesh)return;
      const mat=m.material,geo=m.geometry,{position,normal,uv}=geo.attributes;
      if(!normal||!position||mat.transparent||mat.vertexColors||Array.isArray(mat)){skip.push(m);return;}
      const target=mat.map||mat.emissive?.getHex()||mat===lamp?mat:mat.isMeshBasicMaterial?flat:opaque;
      const matrix=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);
      const nm=new THREE.Matrix3().getNormalMatrix(matrix), e=matrix.elements;
      const zone=local?'':Math.round(e[12]/24)+'/'+Math.round(e[14]/24);
      const key=zone+'-'+target.id;
      const parts=buckets.get(key)||[];
      let b=parts[parts.length-1];
      if(!b || b.p.length/3+position.count>64000){
        b={p:[],n:[],c:[],uv:[],i:[],target,shadow:false,receive:false};
        parts.push(b);buckets.set(key,parts);
      }
      b.shadow=b.shadow||m.castShadow;b.receive=b.receive||m.receiveShadow;
      const base=b.p.length/3;
      for(let j=0;j<position.count;j++){
        point.fromBufferAttribute(position,j).applyMatrix4(matrix);b.p.push(point.x,point.y,point.z);
        point.fromBufferAttribute(normal,j).applyNormalMatrix(nm);b.n.push(point.x,point.y,point.z);
        if(target.vertexColors)b.c.push(mat.color.r,mat.color.g,mat.color.b);
        if(target.map)b.uv.push(uv.getX(j),uv.getY(j));
      }
      if(geo.index)for(const j of geo.index.array)b.i.push(base+j);
      else for(let j=0;j<position.count;j++)b.i.push(base+j);
    });
    skip.forEach(m=>parent.attach(m));
    parent.children.slice().forEach(o=>{if(!skip.includes(o))parent.remove(o);});
    for(const parts of buckets.values())for(const b of parts){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
      if(b.c.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      if(b.uv.length)geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      geo.setIndex(b.i);geo.computeBoundingSphere();
      const item=new THREE.Mesh(geo,b.target);item.castShadow=b.shadow;item.receiveShadow=b.receive;
      parent.add(item);
    }
  }
  function finish(){
    street();gate();avenue();balloons();
    const animateWater=fountainDetail();
    batch(root);scene.add(root);
    return t=>{
      animateWater(t);
      for(const {g,y} of skyProps){g.position.y=y+Math.sin(t*.32+y)*.65;g.rotation.y=t*.07;}
    };
  }
  return {root,facade,tree,lantern,finish,batch,lawn,setLight};
}
