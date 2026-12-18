/* PampaNode — comportamento comum a todas as páginas:
   tema claro/escuro, menu, abas, brilho dos cards, reveal ao rolar e linhas do bloco de contato.
   Roda no navegador; o site não tem backend. */

/* ===== TEMA: alternar claro/escuro ===== */
(function(){
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  var meta = document.getElementById('metaTheme');

  function apply(t, save){
    root.setAttribute('data-theme', t);
    if (save){ try { localStorage.setItem('pn-theme', t); } catch (e) {} }
    btn.setAttribute('aria-label', t === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#121917' : '#f7faf8');
    window.dispatchEvent(new CustomEvent('pn-themechange'));
  }
  apply(root.getAttribute('data-theme') || 'light', false);

  btn.addEventListener('click', function(){
    apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
})();

/* ===== NAV: fundo ao rolar + menu mobile ===== */
(function(){
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');

  function onScroll(){ nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  function close(){
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  }
  toggle.addEventListener('click', function(){
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  links.addEventListener('click', function(e){ if (e.target.tagName === 'A') close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
})();

/* ===== ABAS: trajetória (página Sobre) ===== */
(function(){
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function select(tab){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ select(t); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft')  n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n){ e.preventDefault(); select(n); n.focus(); }
    });
  });
})();

/* ===== Brilho que segue o mouse nos cards ===== */
(function(){
  document.addEventListener('pointermove', function(e){
    var card = e.target.closest ? e.target.closest('.card') : null;
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive:true });
})();

/* ===== Reveal ao rolar ===== */
(function(){
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)){
    els.forEach(function(el){ el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold:.12, rootMargin:'0px 0px -40px 0px' });
  els.forEach(function(el, i){
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
    io.observe(el);
  });
})();

/* ===== Linhas onduladas do bloco de contato ===== */
(function(){
  var svg = document.getElementById('ctaLines');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1200, N = 16;
  for (var i = 0; i < N; i++){
    var base = 230 + i * 17;
    var amp = 26 + i * 2.2;
    var ph = i * 0.38;
    var d = '';
    for (var x = 0; x <= W; x += 20){
      var y = base + Math.sin(x / 190 + ph) * amp + Math.sin(x / 85 + ph * 1.7) * (amp * 0.22);
      d += (x === 0 ? 'M' : 'L') + x + ' ' + y.toFixed(1) + ' ';
    }
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', '#7fd9b6');
    p.setAttribute('stroke-width', '1');
    p.setAttribute('stroke-opacity', (0.05 + (i / N) * 0.2).toFixed(3));
    p.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(p);
  }
})();
