/* Gravitas: the module drawing opens and closes with a slider. Nothing moves unless the visitor asks. */
(function(){
  var f=document.getElementById('gv'); if(!f) return;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var asm=f.querySelector('.gv-asm'), ex=f.querySelector('.gv-exp'), ps=[].slice.call(f.querySelectorAll('.gv-p'));
  var r=f.querySelector('input'), b=f.querySelector('.gv-toggle'), cur=0, anim=null;
  function ss(a,c,x){x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)}
  function set(v){
    cur=Math.max(0,Math.min(1,v)); r.value=Math.round(cur*1000);
    asm.style.opacity=1-ss(0,.3,cur); ex.style.opacity=ss(.08,.4,cur);
    ps.forEach(function(p){var k=1-cur;p.setAttribute('transform','translate('+(p.dataset.dx*k).toFixed(1)+' '+(p.dataset.dy*k).toFixed(1)+')')});
    b.textContent=cur>.5?'Put it back':'Take it apart';
  }
  function go(to){
    if(anim) cancelAnimationFrame(anim);
    if(still) return set(to);
    var from=cur,t0=null;
    (function st(ts){t0=t0||ts;var u=Math.min(1,(ts-t0)/1200),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;set(from+(to-from)*e);if(u<1)anim=requestAnimationFrame(st);else anim=null})(performance.now());
  }
  r.addEventListener('input',function(){if(anim){cancelAnimationFrame(anim);anim=null}set(r.value/1000)});
  b.addEventListener('click',function(){go(cur>.5?0:1)});
  set(0);
})();
