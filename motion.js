/* Lexora motion: touch ripple on buttons. Pure enhancement, no-op for reduced motion. */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointerdown', function(e){
    var b=e.target.closest&&e.target.closest('.btn,.mood,.sc-day');
    if(!b||b.disabled||e.button>0) return;
    var r=b.getBoundingClientRect(), s=Math.max(r.width,r.height)*2.2, d=document.createElement('span');
    d.className='mo-ripple'; d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
    if(getComputedStyle(b).position==='static') b.style.position='relative';
    b.style.overflow='hidden'; b.appendChild(d); setTimeout(function(){d.remove();},650);
  },{passive:true});
})();
/* keyboard: Enter or Space on a tappable lesson row opens it */
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ') && e.target.matches&&e.target.matches('.scx-lesson.is-tap')){ e.preventDefault(); e.target.click(); } });
