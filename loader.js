// Combat loading screen. Included first in every page's <head>.
// Shows the C logo with blue and red comets until the page (and, on the home
// page, the app) is ready. At least 1.2s, at most 9s.
(function(){
  if(window.__ld)return;window.__ld=1;
  var P='M24 14 L168 14 L186 32 L186 186 L42 186 L14 158 L14 14 Z';
  var css='#ld{position:fixed;inset:0;z-index:2147483000;background:#0A1124;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:18px;transition:opacity .35s}#ld.x{opacity:0;pointer-events:none}#ld svg{width:min(60vw,260px);height:auto;overflow:visible}#ld .t{font:700 13px Orbitron,system-ui,sans-serif;letter-spacing:.4em;color:#F6E08A;opacity:.85;animation:ldp 1.6s ease-in-out infinite}@keyframes ldp{50%{opacity:.35}}#ld .tr{fill:none;stroke-width:3.2;stroke-linecap:round;stroke-dasharray:14 86;animation:ldrun 2.2s linear infinite}#ld .b{stroke:#3AA0FF;filter:drop-shadow(0 0 4px #3AA0FF)}#ld .r{stroke:#FF3B4E;filter:drop-shadow(0 0 4px #FF3B4E);animation-delay:-1.1s}@keyframes ldrun{to{stroke-dashoffset:-100}}@media(prefers-reduced-motion:reduce){#ld .tr{animation-duration:6s}}';
  var html='<svg viewBox="0 0 200 200"><defs><linearGradient id="ldg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBEBA0"/><stop offset=".5" stop-color="#D9B33C"/><stop offset="1" stop-color="#8E6D17"/></linearGradient></defs><path d="'+P+'" fill="#0F1A33" stroke="#1B2A52" stroke-width="2"/><path class="tr b" pathLength="100" d="'+P+'"/><path class="tr r" pathLength="100" d="'+P+'"/><g transform="translate(22 14) scale(.82)"><path d="M30 20 L150 20 L170 40 L170 60 L70 60 L70 140 L118 140 L106 180 L50 180 L30 160 Z" fill="url(#ldg)"/><path d="M126 140 L170 140 L170 180 L114 180 Z" fill="#FF3B4E"/></g></svg><div class="t">LOADING</div>';
  var st=document.createElement('style');st.textContent=css;
  var el=document.createElement('div');el.id='ld';el.innerHTML=html;
  var root=document.documentElement;root.appendChild(st);root.appendChild(el);
  var t0=Date.now(),loaded=document.readyState!=='loading',gone=false;
  document.addEventListener('DOMContentLoaded',function(){loaded=true});
  function ready(){
    if(!loaded)return false;
    var a=document.getElementById('app');
    return !a||a.children.length>0;
  }
  function done(){
    if(gone)return;gone=true;clearInterval(iv);
    el.className='x';setTimeout(function(){el.remove();st.remove()},400);
  }
  var iv=setInterval(function(){
    var e=Date.now()-t0;
    if((e>1200&&ready())||e>9000)done();
  },120);
  // coming back via the browser's back button: don't show it over a finished page
  addEventListener('pageshow',function(ev){if(ev.persisted)done()});
})();
