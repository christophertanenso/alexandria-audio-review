/* On-demand 3D viewer with take-apart slider and numbered points.
   Used by the Atrium and Praetoria pages. Nothing loads or moves until the visitor taps "Open in 3D".
   Per-model settings (points, camera views) live in the model's -spots.json file. */
(function(){
  var fig=document.getElementById('x3d'); if(!fig) return;
  var open=fig.querySelector('.x3d-open'), ctrl=fig.querySelector('.x3d-ctrl');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var notes=[].slice.call(document.querySelectorAll('.x3d-notes li[data-spot]'));
  function loadLib(cb){
    if(window.customElements&&customElements.get('model-viewer')) return cb();
    var s=document.createElement('script'); s.type='module';
    s.src='https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
    s.onload=function(){customElements.whenDefined('model-viewer').then(cb)};
    s.onerror=function(){open.textContent='3D view could not load';open.disabled=true};
    document.head.appendChild(s);
  }
  open.addEventListener('click',function(){
    open.disabled=true; open.textContent='Loading…';
    fetch(open.dataset.spots).then(function(r){return r.json()}).then(function(sp){loadLib(function(){build(sp)})})
      .catch(function(){open.textContent='3D view could not load'});
  });
  function build(sp){
    var KEYS=sp.keys, NORM=sp.norm||{}, VIEW=sp.views, HOME=sp.home, INSIDE=sp.inside;
    var mv=document.createElement('model-viewer');
    mv.setAttribute('src',open.dataset.src);
    mv.setAttribute('alt',open.dataset.alt||'Interactive 3D model. Drag to turn it; use the slider to take it apart.');
    mv.setAttribute('camera-controls',''); mv.setAttribute('disable-pan','');
    mv.setAttribute('camera-orbit',HOME.orbit); mv.setAttribute('camera-target',HOME.target);
    mv.setAttribute('field-of-view','30deg'); mv.setAttribute('min-camera-orbit','auto 20deg 1.2m'); mv.setAttribute('max-camera-orbit','auto 105deg 6m');
    mv.setAttribute('shadow-intensity','0.7'); mv.setAttribute('exposure','1.05'); mv.setAttribute('environment-image','neutral');
    mv.setAttribute('interaction-prompt','none'); mv.setAttribute('touch-action','pan-y');
    if(still) mv.setAttribute('interpolation-decay','1');
    var stage=fig.querySelector('.x3d-stage'); stage.innerHTML=''; stage.appendChild(mv); fig.classList.add('is-3d'); ctrl.hidden=false;
    var range=ctrl.querySelector('input'), tog=ctrl.querySelector('.x3d-toggle'), nxt=ctrl.querySelector('.x3d-next');
    var dur=sp.frames[sp.frames.length-1], cur=0, anim=null, tour=-1;
    var r0=parseFloat(HOME.orbit.split(' ')[2]), ty=parseFloat(HOME.target.split(' ')[1]);
    function at(k,t){var fr=sp.frames,tr=sp.tracks[k];for(var i=1;i<fr.length;i++){if(t<=fr[i]){var a=fr[i-1],b=fr[i],u=b>a?(t-a)/(b-a):0;return tr[i-1].map(function(v,j){return v+(tr[i][j]-v)*u})}}return tr[tr.length-1]}
    function vis(){mv.querySelectorAll('.x3d-dot').forEach(function(d){var sl=d.getAttribute('slot');if(sl==='hotspot-'+INSIDE)return;var h=mv.queryHotspot(sl);d.classList.toggle('is-back',!!h&&h.facingCamera===false)})}
    function set(v){
      cur=Math.max(0,Math.min(1,v)); range.value=Math.round(cur*1000);
      mv.currentTime=Math.min((mv.duration>dur?mv.duration-dur:0)+cur*dur,(mv.duration||dur)-0.002);
      KEYS.forEach(function(k){mv.updateHotspot({name:'hotspot-'+k,position:at(k,cur*dur).map(function(n){return n+'m'}).join(' ')})});
      var inner=mv.querySelector('[slot="hotspot-'+INSIDE+'"]'); if(inner) inner.classList.toggle('is-off',cur<0.45);
      tog.textContent=cur>0.5?'Put it back':'Take it apart';
      if(tour<0){var o=mv.getCameraOrbit();mv.cameraOrbit=o.theta+'rad '+o.phi+'rad '+(r0*(1+(HOME.grow-1)*cur)).toFixed(3)+'m';mv.cameraTarget='0m '+(ty+HOME.lift*cur).toFixed(3)+'m 0.05m'}
      vis();
    }
    function go(to,done){
      if(anim) cancelAnimationFrame(anim);
      if(still){set(to);done&&done();return}
      var from=cur,t0=null,ms=1100;
      (function step(ts){t0=t0||ts;var u=Math.min(1,(ts-t0)/ms),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;set(from+(to-from)*e);if(u<1)anim=requestAnimationFrame(step);else{anim=null;done&&done()}})(performance.now());
    }
    function mark(k){notes.forEach(function(li){li.classList.toggle('is-on',li.dataset.spot===k)});mv.querySelectorAll('.x3d-dot').forEach(function(d){d.classList.toggle('is-on',d.getAttribute('slot')==='hotspot-'+k)})}
    function focus(k){
      tour=KEYS.indexOf(k); mark(k);
      var show=function(){var p=at(k,cur*dur);mv.cameraTarget=p.map(function(n){return n+'m'}).join(' ');mv.cameraOrbit=VIEW[k]};
      if(k===INSIDE&&cur<0.5) go(1,show); else show();
      nxt.textContent=tour<KEYS.length-1?'Next point':'Back to start';
    }
    mv.addEventListener('load',function(){
      KEYS.forEach(function(k,i){
        var b=document.createElement('button'); b.type='button'; b.className='x3d-dot'; b.setAttribute('slot','hotspot-'+k);
        b.dataset.position=sp.tracks[k][0].join(' ')+'m'; if(NORM[k]) b.dataset.normal=NORM[k];
        b.textContent=String(i+1); b.setAttribute('aria-label','Point '+(i+1)+': '+(notes[i]?notes[i].querySelector('strong').textContent:''));
        b.addEventListener('click',function(){focus(k)});
        mv.appendChild(b);
      });
      mv.animationName=mv.availableAnimations[0]; mv.play(); mv.pause();
      set(0); setTimeout(vis,400); setTimeout(vis,1200);
    });
    mv.addEventListener('camera-change',vis);
    range.addEventListener('input',function(){if(anim){cancelAnimationFrame(anim);anim=null}set(range.value/1000)});
    tog.addEventListener('click',function(){go(cur>0.5?0:1)});
    nxt.addEventListener('click',function(){
      if(tour>=KEYS.length-1){tour=-1;mark(null);mv.cameraTarget=HOME.target;mv.cameraOrbit=HOME.orbit;nxt.textContent='Show me round';go(0);return}
      focus(KEYS[tour+1]);
    });
    notes.forEach(function(li){li.addEventListener('click',function(){focus(li.dataset.spot)})});
  }
})();
