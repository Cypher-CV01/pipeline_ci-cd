/* PampaNode — paisagem de partículas do topo (só a página inicial). */

/* ===== HERO: paisagem de partículas (canvas), nos dois temas ===== */
(function(){
  var canvas = document.getElementById('waves');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var hero = canvas.parentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var w = 0, h = 0, dpr = 1;
  var COLS, ROWS, XSPAN = 40, ZDEPTH = 46, CAM_H = 5.2, Z_OFF = 14;
  var mx = 0, my = 0, smx = 0, smy = 0;
  var running = false, visible = true, raf = 0;
  var waveRGB = '98,208,165', goldRGB = '224,183,101', lineK = 0.17, dotK = 1;

  function readColors(){
    var cs = getComputedStyle(document.documentElement);
    waveRGB = cs.getPropertyValue('--wave-rgb').trim() || waveRGB;
    goldRGB = cs.getPropertyValue('--wave-gold-rgb').trim() || goldRGB;
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    lineK = dark ? 0.15 : 0.24;     // no claro, as linhas precisam de um pouco mais de presença
    dotK  = dark ? 0.78 : 0.9;
  }

  function setup(){
    var r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var small = w < 700;
    COLS = small ? 64 : 124;
    ROWS = small ? 34 : 50;
  }

  function terrain(x, z, t){
    return (Math.sin(x * 0.26 + t * 0.55) * 0.62
          + Math.sin(z * 0.38 - t * 0.48 + x * 0.05) * 0.55
          + Math.sin((x + z) * 0.15 + t * 0.30) * 0.78
          + Math.sin(x * 0.8 - z * 0.35 + t * 0.9) * 0.10) * 2.1;
  }

  function draw(t){
    ctx.clearRect(0, 0, w, h);
    var f = h * 1.32;
    var horizon = h * (w < 700 ? 0.52 : 0.42);
    var cx = w * 0.5 + smx * w * 0.025;
    var camShift = smy * 0.6;

    for (var j = ROWS - 1; j >= 0; j--){
      var k = j / (ROWS - 1);
      var z = k * ZDEPTH;
      var sc = f / (z + Z_OFF);
      var depth = 1 - k;
      var a = Math.pow(depth, 0.9) * 0.95 + 0.14;
      if (a > 1) a = 1;
      var size = 1.2 + depth * 2.5;

      ctx.beginPath();
      var gold = [];
      for (var i = 0; i < COLS; i++){
        var x = (i / (COLS - 1) - 0.5) * XSPAN * 2;
        var y = terrain(x, z, t);
        var px = cx + x * sc;
        var py = horizon + (CAM_H + camShift - y) * sc;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        if (y > 2.9) gold.push(px, py);
      }
      ctx.strokeStyle = 'rgba(' + waveRGB + ',' + (a * lineK).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(' + waveRGB + ',' + (a * dotK).toFixed(3) + ')';
      for (var i2 = 0; i2 < COLS; i2++){
        var x2 = (i2 / (COLS - 1) - 0.5) * XSPAN * 2;
        var y2 = terrain(x2, z, t);
        if (y2 > 2.9) continue;
        var qx = cx + x2 * sc;
        if (qx < -4 || qx > w + 4) continue;
        var qy = horizon + (CAM_H + camShift - y2) * sc;
        if (qy > h + 4) continue;
        ctx.fillRect(qx, qy, size, size);
      }
      if (gold.length){
        ctx.fillStyle = 'rgba(' + goldRGB + ',' + Math.min(1, a * 1.1).toFixed(3) + ')';
        for (var g = 0; g < gold.length; g += 2){
          if (gold[g] < -4 || gold[g] > w + 4 || gold[g + 1] > h + 4) continue;
          ctx.fillRect(gold[g], gold[g + 1], size * 1.15, size * 1.15);
        }
      }
    }
  }

  function loop(ms){
    smx += (mx - smx) * 0.05;
    smy += (my - smy) * 0.05;
    draw(ms * 0.001);
    raf = requestAnimationFrame(loop);
  }
  function start(){ if (!running && visible && !reduce && !document.hidden){ running = true; raf = requestAnimationFrame(loop); } }
  function stop(){ running = false; cancelAnimationFrame(raf); }

  readColors();
  setup();
  draw(2.0);

  window.addEventListener('resize', function(){ setup(); draw(2.0); });
  window.addEventListener('pn-themechange', function(){ readColors(); if (!running) draw(2.0); });

  if (!reduce){
    hero.addEventListener('pointermove', function(e){
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    }, { passive:true });
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(en){ visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){ document.hidden ? stop() : start(); });
    start();
  }
})();
