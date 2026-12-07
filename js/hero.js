/* Hero workstream: fills <section id="hero"> with the animated opening screen.
   Plain script (loaded with defer), no modules. Styles live in css/hero.css. */
(function () {
  'use strict';

  var mount = document.getElementById('hero');
  if (!mount) return;

  var ROW = 1.1;          // height of one digit row in em (matches css/hero.css)
  var SETTLE = 10;        // each round counts 1..10, glows here, then starts again at 1
  var HOLD = 2400;        // ms to rest on 10 before starting again

  // Each round, in tenths: 1.1 ... 1.9 slowly, then 2, 3 ... 10 in whole numbers,
  // speeding up so 4-5 onwards is a blur, then a soft landing on 10.
  var STEPS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  var GAPS  = [1100, 850, 720, 620, 540, 480, 420, 380, 350, 340, 300, 240, 190, 150, 130, 120, 120, 130]; // ms before each step
  var LAND = 500;         // roll time for the final step onto 10
  var FAST = 160;         // steps quicker than this roll linearly with a slight blur

  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(reduceMQ && reduceMQ.matches);

  mount.classList.add('hero-section');
  mount.setAttribute('aria-label', 'Introduction');
  mount.innerHTML =
    '<div class="hero-bg" aria-hidden="true">' +
      '<div class="hero-blob hero-blob-1"></div>' +
      '<div class="hero-blob hero-blob-2"></div>' +
      '<div class="hero-blob hero-blob-3"></div>' +
      '<div class="hero-grid"></div>' +
      '<div class="hero-fadeout"></div>' +
    '</div>' +
    '<div class="container hero-inner">' +
      '<h1 class="h1 hero-title">Learning how to use AI can ' +
        '<span class="hero-counter-wrap">' +
          '<span class="hero-sr">' + SETTLE + '</span>' +
          '<span class="hero-counter" aria-hidden="true"></span>x' +
        '</span> your productivity.' +
      '</h1>' +
      '<p class="lead hero-sub hero-fade">Meet Chord: the AI manager that helps you use AI productively.</p>' +
      '<p class="hero-note hero-fade">Claude, ChatGPT and Gemini together, with your own subscriptions.</p>' +
      '<div class="hero-actions hero-fade">' +
        '<a class="btn btn-primary" href="#download">Download free</a>' +
        '<a class="btn btn-secondary" href="#features" hidden>See how it works</a>' +
      '</div>' +
    '</div>' +
    '<a class="hero-scroll hero-fade" href="#download" aria-label="Scroll to download">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        '<path d="M6 9l6 6 6-6"/>' +
      '</svg>' +
    '</a>';

  var counterEl = mount.querySelector('.hero-counter');
  var srEl = mount.querySelector('.hero-sr');

  /* ---------- Odometer ---------- */

  var digits = [];   // least significant first: { el, strip, pos }
  var value = 0;

  function makeDigit() {
    var el = document.createElement('span');
    el.className = 'hero-digit';
    var strip = document.createElement('span');
    strip.className = 'hero-digit-strip';
    // 0..9 plus a second 0, so 9 -> 0 can keep rolling upward.
    for (var i = 0; i <= 10; i++) {
      var row = document.createElement('span');
      row.textContent = String(i % 10);
      strip.appendChild(row);
    }
    el.appendChild(strip);
    return { el: el, strip: strip, pos: 0 };
  }

  function setPos(d, pos, ms) {
    d.strip.style.transitionDuration = ms + 'ms';
    d.strip.style.transitionTimingFunction = (ms > 0 && ms < 150) ? 'linear' : '';
    d.strip.style.transform = 'translate3d(0,' + (-pos * ROW) + 'em,0)';
    d.pos = pos;
  }

  function show(n, ms) {
    var str = String(n);
    var added = false;

    // Add a new leading digit (starting on 0) when the number gets longer.
    while (digits.length < str.length) {
      var nd = makeDigit();
      counterEl.insertBefore(nd.el, counterEl.firstChild);
      setPos(nd, 0, 0);
      digits.push(nd);
      added = true;
    }
    if (added && ms > 0) {
      void counterEl.offsetWidth; // let the new digit render on 0 before it rolls
    }

    for (var i = 0; i < str.length; i++) {
      var d = digits[i];
      var target = Number(str.charAt(str.length - 1 - i));
      var current = d.pos % 10;
      if (current === target) continue;

      if (target === 0 && ms > 0) {
        // Roll past 9 to the extra 0 row, then jump back to the first 0 unseen.
        setPos(d, 10, ms);
        snapBack(d, ms);
      } else {
        setPos(d, target, ms);
      }
    }

    value = n;
    srEl.textContent = String(n);
  }

  function snapBack(d, ms) {
    window.setTimeout(function () {
      if (d.pos === 10) setPos(d, 0, 0);
    }, ms + 40);
  }

  /* Decimal part (".1" ... ".9"), shown only between 1 and 2. */
  var frac = null;   // { wrap, d }

  function showFrac(f, ms) {
    if (f > 0) {
      if (!frac) {
        var wrap = document.createElement('span');
        wrap.className = 'hero-frac';
        var dot = document.createElement('span');
        dot.className = 'hero-dot';
        dot.textContent = '.';
        var d = makeDigit();
        wrap.appendChild(dot);
        wrap.appendChild(d.el);
        counterEl.appendChild(wrap);
        setPos(d, 0, 0);
        void counterEl.offsetWidth; // render on 0 before rolling to 1
        frac = { wrap: wrap, d: d };
      }
      setPos(frac.d, f, ms);
      return;
    }
    if (!frac) return;
    // Back to a whole number: roll .9 over to .0, then drop the decimal part.
    var old = frac;
    frac = null;
    if (ms > 0) {
      setPos(old.d, 10, ms);
      window.setTimeout(function () {
        if (old.wrap.parentNode) old.wrap.parentNode.removeChild(old.wrap);
      }, ms + 40);
    } else if (old.wrap.parentNode) {
      old.wrap.parentNode.removeChild(old.wrap);
    }
  }

  // t is in tenths: 11 shows "1.1", 20 shows "2".
  function showTenths(t, ms) {
    var whole = Math.floor(t / 10);
    var f = t % 10;
    show(whole, ms);
    showFrac(f, ms);
    srEl.textContent = f ? whole + '.' + f : String(whole);
  }

  function pulse() {
    counterEl.classList.remove('is-pulse');
    void counterEl.offsetWidth;
    counterEl.classList.add('is-pulse');
  }

  counterEl.addEventListener('animationend', function (e) {
    if (e.target === counterEl && e.animationName === 'hero-bump') {
      // Leave the glow (::after) a moment to finish, then reset.
      window.setTimeout(function () { counterEl.classList.remove('is-pulse'); }, 800);
    }
  });

  // Start again from a single digit showing 1.
  function resetToOne() {
    counterEl.innerHTML = '';
    counterEl.classList.remove('is-fast');
    digits = [];
    frac = null;
    show(1, 0);
  }

  /* ---------- Reduced motion: show 10 at once and stop ---------- */

  if (reduce) {
    show(SETTLE, 0);
    return;
  }

  /* ---------- Rounds: 1, 1.1 ... 1.9, 2, 3 ... 10, glow, rest, back to 1 ---------- */

  var roundDone = false;
  var visible = true;
  var holdTimer = null;
  var introTimers = [];

  function runRound() {
    roundDone = false;
    introTimers = [];
    resetToOne();

    var wait = 0;
    var last = STEPS.length - 1;
    STEPS.forEach(function (t, i) {
      var gap = GAPS[i];
      var speed = i === last ? LAND : (gap < FAST ? gap : Math.round(gap * 0.85));
      wait += gap;
      introTimers.push(window.setTimeout(function () {
        counterEl.classList.toggle('is-fast', i !== last && gap < FAST);
        showTenths(t, speed);
      }, wait));
    });
    introTimers.push(window.setTimeout(function () {
      pulse();
      roundDone = true;
      scheduleRestart();
    }, wait + LAND));
  }

  // A new round only starts while the hero is on screen.
  function canRestart() {
    return roundDone && !reduce && visible && !document.hidden;
  }

  function scheduleRestart() {
    if (holdTimer !== null || !canRestart()) return;
    holdTimer = window.setTimeout(function () {
      holdTimer = null;
      if (!canRestart()) return;
      runRound();
    }, HOLD);
  }

  function stopRestart() {
    if (holdTimer !== null) {
      window.clearTimeout(holdTimer);
      holdTimer = null;
    }
  }

  function updateRunning() {
    mount.classList.toggle('hero-paused', !visible || document.hidden);
    if (canRestart()) scheduleRestart();
    else stopRestart();
  }

  runRound();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      updateRunning();
    }, { threshold: 0.15 });
    io.observe(mount);
  }

  document.addEventListener('visibilitychange', updateRunning);

  // If the user turns on reduced motion while the page is open, settle and stop.
  function onReduceChange(e) {
    if (!e.matches) return;
    reduce = true;
    introTimers.forEach(window.clearTimeout);
    stopRestart();
    showFrac(0, 0);
    counterEl.classList.remove('is-fast');
    show(SETTLE, 0);
    digits.forEach(function (d) { if (d.pos === 10) setPos(d, 0, 0); });
  }
  if (reduceMQ) {
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduceChange);
    else if (reduceMQ.addListener) reduceMQ.addListener(onReduceChange);
  }
})();
