/* Lexora New Year: countdown ticker + confetti burst. Season: 1 Dec – 15 Jan. */
(function(){
  var seasonOn=function(){ var d=new Date(); return d.getMonth()===11 || (d.getMonth()===0 && d.getDate()<=15); };
  var pad=function(n){ return n<10?'0'+n:''+n; };
  function tick(){
    var boxes=document.querySelectorAll('[data-ny]'); if(!boxes.length) return;
    var now=Date.now();
    boxes.forEach(function(b){
      var t=+b.getAttribute('data-ny'), left=Math.max(0,t-now);
      if(left<=0){ b.classList.add('is-done'); return; }
      var s=Math.floor(left/1000), v={d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
      for(var k in v){ var el=b.querySelector('[data-u="'+k+'"]'); if(el){ var txt=k==='d'?''+v[k]:pad(v[k]); if(el.textContent!==txt) el.textContent=txt; } }
    });
  }
  setInterval(tick,1000); document.addEventListener('DOMContentLoaded',tick); setTimeout(tick,300);

  var busy=false;
  function burst(){
    if(!seasonOn() || busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return; busy=true;
    var c=document.createElement('canvas'); c.setAttribute('aria-hidden','true');
    c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80';
    var dpr=Math.min(2,devicePixelRatio||1), W=innerWidth, H=innerHeight; c.width=W*dpr; c.height=H*dpr; document.body.appendChild(c);
    var x=c.getContext('2d'); x.scale(dpr,dpr);
    var cols=['#ff7a5c','#ffd166','#7fb0ff','#6fe0a6','#ffffff','#c9a7ff'], ps=[];
    for(var i=0;i<140;i++){ var a=-Math.PI/2+(Math.random()-.5)*1.5, sp=9+Math.random()*11, side=i%2;
      ps.push({x:W*(side?.28:.72),y:H*.78,vx:Math.cos(a)*sp*(side?1:-1)*.7+(side?1:-1)*2,vy:Math.sin(a)*sp,w:5+Math.random()*6,h:3+Math.random()*4,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length],t:0}); }
    var t0=performance.now();
    (function f(now){ var e=now-t0; x.clearRect(0,0,W,H);
      ps.forEach(function(p){ p.vy+=.32; p.vx*=.992; p.vy*=.992; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
        x.save(); x.globalAlpha=Math.max(0,1-e/2600); x.translate(p.x,p.y); x.rotate(p.r); x.scale(1,Math.abs(Math.cos(p.r*2))*.8+.2); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); });
      if(e<2600) requestAnimationFrame(f); else { c.remove(); busy=false; } })(t0);
  }
  window.LexoraConfetti={burst:burst};
})();
