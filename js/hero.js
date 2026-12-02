/* Hero workstream: fills <section id="hero"> with the animated opening screen.
   Plain script (loaded with defer), no modules. Styles live in css/hero.css. */
(function () {
  'use strict';

  var mount = document.getElementById('hero');
  if (!mount) return;

  var ROW = 1.1;          // height of one digit row in em (matches css/hero.css)
  var SETTLE = 10;        // each round counts 1..10, glows here, then starts again at 1
  var HOLD = 2400;        // ms to rest on 10 before starting again

  // Each round: wait before each step (fast at first, then slower) and roll speed.
  var INTRO_GAPS = [550, 150, 150, 170, 200, 240, 290, 360, 460];   // before 2 ... 10
  var INTRO_SPEED = [180, 180, 180, 200, 240, 280, 340, 420, 520];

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
    digits = [];
    show(1, 0);
  }

  /* ---------- Reduced motion: show 10 at once and stop ---------- */

  if (reduce) {
    show(SETTLE, 0);
    return;
  }

  /* ---------- Rounds: 1, 2 ... 10, glow, rest, back to 1 ---------- */

  var roundDone = false;
  var visible = true;
  var holdTimer = null;
  var introTimers = [];

  function runRound() {
    roundDone = false;
    introTimers = [];
    resetToOne();

    var wait = 0;
    INTRO_GAPS.forEach(function (gap, i) {
      wait += gap;
      introTimers.push(window.setTimeout(function () {
        show(i + 2, INTRO_SPEED[i]);
      }, wait));
    });
    introTimers.push(window.setTimeout(function () {
      pulse();
      roundDone = true;
      scheduleRestart();
    }, wait + INTRO_SPEED[INTRO_SPEED.length - 1]));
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
    show(SETTLE, 0);
    digits.forEach(function (d) { if (d.pos === 10) setPos(d, 0, 0); });
  }
  if (reduceMQ) {
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduceChange);
    else if (reduceMQ.addListener) reduceMQ.addListener(onReduceChange);
  }
})();
