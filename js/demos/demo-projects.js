/* Chord website: 'projects' live demo (a big job split into workstreams).
   Classic script, works on file://. Registers with window.ChordDemos. */
(function () {
  'use strict';

  var REQUEST = 'Build our launch website: a home page, live demos and a how-to guide.';

  // Each workstream: title, AI, why, speed (percent per tick).
  var STREAMS = [
    { title: 'Home page', ai: 'Claude', why: 'Layout and writing', speed: 3.2 },
    { title: 'Live demos', ai: 'ChatGPT', why: 'Scripts and animation', speed: 2.1 },
    { title: 'How-to guide', ai: 'Gemini', why: 'Long, clear docs', speed: 4.4 }
  ];

  var TICK = 90;          // ms between progress steps
  var LOOP_PAUSE = 3200;  // ms on the finished state before looping

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function factory(host) {
    var f = window.ChordDemos.frame(host, {
      extraClass: 'dp-demo',
      title: 'Chord Website',
      mode: 'Auto',
      placeholder: 'Ask anything',
      label: 'Animated demo of Chord projects: a request to build a website is split into three workstreams, ' +
        'Home page for Claude, Live demos for ChatGPT and How-to guide for Gemini. Each fills its progress bar, ' +
        'then the parts are combined into one reviewed result, finished faster with less usage.'
    });
    f.mode.classList.add('is-auto');
    var stream = el('div', 'dp-stream');
    f.body.appendChild(stream);
    var input = f.input;
    var send = f.send;

    var timers = [];
    var step = 0;
    var playing = false;
    var parts = {};

    function later(fn, ms) {
      var id = setTimeout(function () {
        timers.splice(timers.indexOf(id), 1);
        fn();
      }, ms);
      timers.push(id);
    }
    function clearTimers() {
      while (timers.length) clearTimeout(timers.pop());
    }

    function show(node) {
      stream.appendChild(node);
      // next frame so the CSS fade-in runs
      if (!reducedMotion()) {
        node.classList.add('dp-enter');
        later(function () { node.classList.remove('dp-enter'); }, 30);
      }
      return node;
    }

    function setPlaceholder() {
      f.typed.textContent = '';
      input.classList.remove('is-typing');
      send.classList.remove('is-ready', 'is-pressed');
    }

    // ---- building blocks -------------------------------------------------
    function userMsg() {
      return el('div', 'demo-msg demo-msg--user', REQUEST);
    }

    function splitCard(chosen) {
      var c = el('div', 'dp-split');
      c.appendChild(el('div', 'dp-split-title', 'Split it?'));
      c.appendChild(el('div', 'dp-split-text',
        'This looks like 3 separate parts. Chord can run them as workstreams, each with the best AI.'));
      var row = el('div', 'dp-split-actions');
      var yes = el('span', 'dp-btn dp-btn--primary', 'Split it');
      var no = el('span', 'dp-btn', 'Answer as one');
      row.appendChild(yes);
      row.appendChild(no);
      c.appendChild(row);
      if (chosen) yes.classList.add('dp-btn--pressed');
      parts.yes = yes;
      return c;
    }

    function board() {
      var wrap = el('div', 'dp-board');
      wrap.appendChild(el('div', 'dp-board-head', 'Workstreams'));
      var grid = el('div', 'dp-cards');
      parts.cards = STREAMS.map(function (s) {
        var card = el('div', 'dp-card');
        var top = el('div', 'dp-card-top');
        top.appendChild(el('span', 'dp-card-title', s.title));
        top.appendChild(el('span', 'demo-badge dp-ai', s.ai));
        card.appendChild(top);
        card.appendChild(el('div', 'dp-card-why', s.why));
        var track = el('div', 'dp-track');
        var fill = el('div', 'dp-fill');
        track.appendChild(fill);
        card.appendChild(track);
        var status = el('div', 'dp-status', 'Waiting');
        card.appendChild(status);
        grid.appendChild(card);
        return { card: card, fill: fill, status: status, pct: 0, speed: s.speed };
      });
      wrap.appendChild(grid);
      return wrap;
    }

    function setCard(c, pct) {
      c.pct = Math.min(100, pct);
      c.fill.style.width = c.pct + '%';
      if (c.pct >= 100) {
        c.status.textContent = 'Done';
        c.card.classList.add('dp-card--done');
        c.card.classList.remove('dp-card--working');
      } else if (c.pct > 0) {
        c.status.textContent = 'Working… ' + Math.round(c.pct) + '%';
        c.card.classList.add('dp-card--working');
      }
    }

    function combining() {
      var t = el('div', 'demo-typing dp-combining');
      t.appendChild(el('span'));
      t.appendChild(el('span'));
      t.appendChild(el('span'));
      t.appendChild(el('div', 'dp-combining-label', 'Combining the parts and reviewing'));
      return t;
    }

    function result() {
      var m = el('div', 'demo-msg demo-msg--ai dp-result');
      m.appendChild(el('div', 'dp-result-title', 'Done: one website, built from 3 workstreams'));
      var list = el('ul', 'dp-result-list');
      ['Home page', 'Live demos', 'How-to guide'].forEach(function (t) {
        list.appendChild(el('li', null, t));
      });
      m.appendChild(list);
      m.appendChild(el('div', 'dp-result-note',
        'Parts ran side by side, so it finished faster, and lighter models took the simpler parts, so it used less of your allowance.'));
      m.appendChild(el('div', 'dp-result-files', 'Changed 12 files'));
      return m;
    }

    // ---- timeline --------------------------------------------------------
    // Each step runs, then calls next(delay). Pausing clears timers;
    // play() re-runs the current step from its start.
    var steps = [
      function typeRequest(next) {
        input.classList.add('is-typing');
        send.classList.add('is-ready');
        var i = parts.typed || 0;
        (function type() {
          i += 2;
          parts.typed = i;
          f.typed.textContent = REQUEST.slice(0, i);
          if (i < REQUEST.length) later(type, 35);
          else next(500);
        })();
      },
      function sendRequest(next) {
        parts.typed = 0;
        send.classList.add('is-pressed');
        later(function () {
          setPlaceholder();
          show(userMsg());
          next(700);
        }, 200);
      },
      function askSplit(next) {
        show(splitCard(false));
        next(1300);
      },
      function chooseSplit(next) {
        if (parts.yes) parts.yes.classList.add('dp-btn--pressed');
        next(600);
      },
      function showBoard(next) {
        show(board());
        parts.cards.forEach(function (c, i) {
          later(function () { c.card.classList.add('dp-card--in'); }, reducedMotion() ? 0 : 150 * i);
        });
        next(700);
      },
      function runProgress(next) {
        parts.cards.forEach(function (c) { c.card.classList.add('dp-card--in'); });
        (function tick() {
          var allDone = true;
          parts.cards.forEach(function (c) {
            if (c.pct < 100) {
              // small wobble so bars don't move in lockstep
              setCard(c, c.pct + c.speed * (0.6 + Math.random() * 0.8));
              if (c.pct < 100) allDone = false;
            }
          });
          if (allDone) next(500);
          else later(tick, TICK);
        })();
      },
      function combine(next) {
        parts.comb = show(combining());
        next(1400);
      },
      function showResult(next) {
        if (parts.comb && parts.comb.parentNode) parts.comb.parentNode.removeChild(parts.comb);
        show(result());
        next(LOOP_PAUSE);
      },
      function loop(next) {
        clear();
        next(400);
      }
    ];

    function runStep() {
      if (!playing) return;
      var current = step;
      steps[current](function (delay) {
        // Move on right away, so a pause during the wait never repeats this step.
        step = (current + 1) % steps.length;
        later(runStep, delay || 0);
      });
    }

    function clear() {
      stream.innerHTML = '';
      parts = {};
      setPlaceholder();
    }

    function finishedState() {
      clear();
      stream.appendChild(userMsg());
      stream.appendChild(splitCard(true));
      stream.appendChild(board());
      parts.cards.forEach(function (c) {
        c.card.classList.add('dp-card--in');
        setCard(c, 100);
      });
      stream.appendChild(result());
    }

    var api = {
      play: function () {
        if (reducedMotion()) { clearTimers(); playing = false; finishedState(); return; }
        if (playing) return;
        playing = true;
        // A paused progress step resumes where it was; earlier steps restart cleanly.
        if (step === 0) clear();
        runStep();
      },
      pause: function () {
        playing = false;
        clearTimers();
        send.classList.remove('is-pressed');
      },
      reset: function () {
        playing = false;
        clearTimers();
        step = 0;
        if (reducedMotion()) finishedState();
        else clear();
      }
    };

    api.reset();
    return api;
  }

  if (window.ChordDemos && typeof window.ChordDemos.register === 'function') {
    window.ChordDemos.register('projects', factory);
  } else if (window.console) {
    console.warn('demo-projects.js: window.ChordDemos is missing; load js/demos/demos-core.js first.');
  }
})();
