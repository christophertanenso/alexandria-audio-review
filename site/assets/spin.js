/* 360-degree turntable: a ring of pre-rendered frames at one fixed camera height.
   Drag (mouse or finger) or use the arrows / arrow keys to turn. Vertical swipes still scroll the page.
   Frames load only when the viewer comes near the screen. Once they are decoded, turning draws them
   onto a canvas, so a frame can never show blank while the browser swaps pictures (the old flash on phones). */
(function(){
  function pad(i){return ('00'+i).slice(-3)}
  [].forEach.call(document.querySelectorAll('.spin'),function(el){
    var n=+el.getAttribute('data-frames'), base=el.getAttribute('data-base'), ext=el.getAttribute('data-ext')||'webp';
    var stage=el.querySelector('.spin-stage'), img=stage.querySelector('img');
    var frames=[], ok=[], cur=0, started=false, ready=0, cv=null, ctx=null;
    function src(i){return base+pad(i)+'.'+ext}
    function mkCanvas(){
      if(cv) return;
      var w=img.naturalWidth||+img.getAttribute('width'), h=img.naturalHeight||+img.getAttribute('height');
      cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.className='spin-cv';
      cv.setAttribute('aria-hidden','true'); ctx=cv.getContext('2d');
      img.insertAdjacentElement('afterend',cv); el.classList.add('has-cv'); draw();
    }
    function draw(){
      if(!ctx) return;
      var i=cur, k=0;
      while(!ok[i] && k<n){ i=(i+1)%n; k++; }          // never blank: fall back to the nearest decoded frame
      if(!ok[i]) return;
      ctx.clearRect(0,0,cv.width,cv.height); ctx.drawImage(frames[i],0,0,cv.width,cv.height);
    }
    function load(){
      if(started) return; started=true; el.classList.add('is-loading');
      for(var j=0;j<n;j++){ (function(j){
        var im=new Image(); im.decoding='async'; frames[j]=im;
        function done(good){ ok[j]=good; if(good&&j===0) mkCanvas(); if(j===cur) draw();
          if(++ready===n){ el.classList.remove('is-loading'); el.classList.add('is-ready'); mkCanvas(); } }
        im.onload=function(){ (im.decode?im.decode():Promise.resolve()).then(function(){done(true)},function(){done(true)}); };
        im.onerror=function(){ done(false); };
        im.src=src(j);
      })(j); }
    }
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ load(); io.disconnect(); } },{rootMargin:'600px 0px'});
      io.observe(el);
    } else load();
    function show(i){
      cur=((i%n)+n)%n;
      if(cv) draw(); else if(ok[cur]) img.src=frames[cur].src;
      stage.setAttribute('aria-valuenow',Math.round(cur*360/n));
      stage.setAttribute('aria-valuetext',Math.round(cur*360/n)+' degrees');
    }
    var down=false, x0=0, f0=0;
    stage.addEventListener('pointerdown',function(e){ load(); down=true; x0=e.clientX; f0=cur; el.classList.add('is-drag'); });
    window.addEventListener('pointermove',function(e){
      if(!down) return;
      var per=Math.max(4, stage.clientWidth*1.2/n), d=Math.round((e.clientX-x0)/per);
      show(f0-d);
    });
    function up(){ down=false; el.classList.remove('is-drag'); }
    window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up);
    stage.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){ load(); show(cur+1); e.preventDefault(); }
      else if(e.key==='ArrowRight'){ load(); show(cur-1); e.preventDefault(); }
    });
    [].forEach.call(el.querySelectorAll('[data-step]'),function(b){
      var step=+b.getAttribute('data-step');
      b.addEventListener('click',function(e){ e.preventDefault(); load(); show(cur+step); });
    });
  });
})();
