(function () {
  'use strict';

  var doc = document;
  var intro = doc.getElementById('intro');
  var ticks = doc.getElementById('ticks');
  var dot = doc.getElementById('dot');
  var mark = doc.getElementById('intro-mark');
  var skip = doc.getElementById('skip');
  var dial = doc.getElementById('dial');
  var bar = doc.getElementById('bar');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = false;
  try { seen = sessionStorage.getItem('anbaris-intro') === '1'; } catch (e) {}

  var testers = [].slice.call(doc.querySelectorAll('.tester'));
  var NS = 'http://www.w3.org/2000/svg';
  var R = 132, CX = 180, CY = 180;

  function mins(t) {
    var p = t.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  function nowMins() {
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(m) { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + pad(m % 60); }

  /* ---------- dial ---------- */
  var nodes = [];
  testers.forEach(function (el) {
    var t = el.getAttribute('data-time');
    if (!t) return;
    var deg = mins(t) / 1440 * 360;
    var rad = (deg - 90) * Math.PI / 180;
    var line = doc.createElementNS(NS, 'line');
    line.setAttribute('x1', (CX + R * Math.cos(rad)).toFixed(1));
    line.setAttribute('y1', (CY + R * Math.sin(rad)).toFixed(1));
    line.setAttribute('x2', (CX + (R - 13) * Math.cos(rad)).toFixed(1));
    line.setAttribute('y2', (CY + (R - 13) * Math.sin(rad)).toFixed(1));
    line.setAttribute('class', 'dial-tick');
    ticks.appendChild(line);

    var label = doc.createElementNS(NS, 'text');
    label.setAttribute('x', (CX + (R + 30) * Math.cos(rad)).toFixed(1));
    label.setAttribute('y', (CY + (R + 30) * Math.sin(rad)).toFixed(1));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'middle');
    label.setAttribute('class', 'dial-label');
    label.textContent = t;
    ticks.appendChild(label);

    nodes.push({ deg: deg, line: line, label: label });
  });

  /* ---------- reveal ---------- */
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  }

  function watchReveals() {
    [].slice.call(doc.querySelectorAll('.reveal')).forEach(function (el) {
      if (el.closest('.hero-copy')) return;
      if (io) io.observe(el); else el.classList.add('is-in');
    });
  }

  function revealHero() {
    var items = [].slice.call(doc.querySelectorAll('.hero-copy .reveal'));
    items.forEach(function (el, i) {
      setTimeout(function () { el.classList.add('is-in'); }, 110 * i);
    });
  }

  /* ---------- intro ---------- */
  var finished = false;
  function finish(instant) {
    if (finished) return;
    finished = true;
    intro.classList.add('is-out');
    doc.documentElement.classList.remove('no-scroll');
    try { sessionStorage.setItem('anbaris-intro', '1'); } catch (e) {}
    setTimeout(function () { intro.setAttribute('hidden', ''); }, 1000);
    revealHero();
    watchReveals();
  }

  function run() {
    doc.documentElement.classList.add('no-scroll');
    var startDeg = nowMins() / 1440 * 360;
    var duration = 1650;
    var t0 = null;

    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / duration);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      var deg = startDeg + e * 360;
      var rad = (deg - 90) * Math.PI / 180;
      dot.setAttribute('cx', (CX + R * Math.cos(rad)).toFixed(1));
      dot.setAttribute('cy', (CY + R * Math.sin(rad)).toFixed(1));
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var d = ((n.deg - startDeg) % 360 + 360) % 360;
        if (e * 360 >= d) { n.line.classList.add('is-lit'); n.label.classList.add('is-lit'); }
      }
      if (p < 1) { requestAnimationFrame(frame); }
    }
    requestAnimationFrame(frame);

    setTimeout(function () {
      if (dial) { dial.style.transition = 'opacity .8s ease'; dial.style.opacity = '.18'; }
      mark.classList.add('is-in');
    }, 1600);

    setTimeout(function () { finish(false); }, 2850);

    skip.addEventListener('click', function () { finish(true); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(true); });
  }

  if (!intro) {
    revealHero();
    watchReveals();
    finished = true;
  } else if (reduced || seen) {
    intro.classList.add('is-out');
    intro.setAttribute('hidden', '');
    revealHero();
    watchReveals();
    finished = true;
  } else {
    run();
  }

  /* ---------- "now" marker ---------- */
  var now = nowMins();
  var best = null, bestGap = 1e9;
  testers.forEach(function (el) {
    var t = el.getAttribute('data-time');
    if (!t) return;
    var gap = Math.abs(mins(t) - now);
    gap = Math.min(gap, 1440 - gap);
    if (gap < bestGap) { bestGap = gap; best = el; }
  });
  if (best) best.classList.add('is-now');

  /* ---------- total ---------- */
  var total = testers.reduce(function (sum, el) {
    return sum + (parseInt(el.getAttribute('data-price'), 10) || 0);
  }, 0);
  var totalEl = doc.querySelector('.total');
  if (totalEl && total) totalEl.textContent = total;

  /* ---------- top bar ---------- */
  var onScroll = function () {
    var show = window.scrollY > window.innerHeight * 0.55;
    bar.classList.toggle('is-visible', show);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
