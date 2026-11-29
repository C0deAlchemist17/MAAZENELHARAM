/* Sound Waves background — animated sine waves + particles (gold #ffc451) */
(function () {
  var canvases = [];
  var running = false;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(cv) {
    var dpr = window.devicePixelRatio || 1;
    var r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height };
  }

  function draw(cv, t) {
    var ctx = cv.getContext('2d');
    var size = cv._size || (cv._size = resize(cv));
    var w = size.w, h = size.h;
    ctx.clearRect(0, 0, w, h);

    var boost = parseFloat(cv.dataset.alpha) || 1;

    var waves = cv._waves || (cv._waves = [0, 1, 2, 3].map(function (i) {
      return {
        y: 0.52 + i * 0.11,
        amp: 12 + i * 9,
        freq: 0.006 + i * 0.0016,
        speed: 0.35 + i * 0.14,
        alpha: 0.08 + i * 0.045
      };
    }));

    waves.forEach(function (wv, i) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 6) {
        var y = h * wv.y
          + Math.sin(x * wv.freq + t * wv.speed + i * 1.7) * wv.amp
          + Math.sin(x * wv.freq * 0.45 - t * wv.speed * 0.6 + i) * wv.amp * 0.4;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,196,81,' + Math.min(0.85, wv.alpha * boost) + ')';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    var pts = cv._pts || (cv._pts = [0, 1, 2, 3, 4].map(function () {
      return {
        x: Math.random(), y: Math.random(),
        r: Math.random() * 1.6 + 0.4,
        s: Math.random() * 0.012 + 0.004,
        o: Math.random() * 0.22 + 0.05
      };
    }));

    pts.forEach(function (p) {
      p.y -= p.s;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,205,107,' + Math.min(0.8, p.o * boost) + ')';
      ctx.fill();
    });
  }

  function loop(t) {
    canvases.forEach(function (cv) {
      if (cv.isConnected === false) return;
      draw(cv, t / 1000);
    });
    requestAnimationFrame(loop);
  }

  function init() {
    document.querySelectorAll('canvas.sound-waves').forEach(function (cv) {
      if (cv._init) return;
      cv._init = true;
      cv._size = resize(cv);
      if (canvases.indexOf(cv) === -1) canvases.push(cv);
      if (!running && !REDUCED) {
        running = true;
        requestAnimationFrame(loop);
      } else if (REDUCED) {
        draw(cv, 2.5); // single static frame
      }
    });
  }

  window.addEventListener('resize', function () {
    canvases.forEach(function (cv) { cv._size = resize(cv); });
  });

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
