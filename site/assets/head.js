/* Main menu: tucks away while you scroll down, comes back as soon as you scroll up. */
(function(){
  var h=document.querySelector('.site-head'); if(!h) return;
  var b=document.body, last=window.scrollY, ticking=false;
  function setH(){ b.style.setProperty('--hh', h.offsetHeight+'px'); }
  setH(); window.addEventListener('resize', setH);
  function upd(){
    var y=window.scrollY, d=y-last;
    if(y<=h.offsetHeight){ b.classList.remove('head-hide'); }
    else if(d>6){ b.classList.add('head-hide'); }
    else if(d<-6){ b.classList.remove('head-hide'); }
    if(Math.abs(d)>6) last=y; ticking=false;
  }
  window.addEventListener('scroll',function(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } },{passive:true});
})();
