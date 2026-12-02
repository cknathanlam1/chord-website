/* Chord live demo: 'context' (one memory shared by all your AIs).
   Story: in a chat with Claude, the user mentions two facts. Chord asks to save them,
   they appear in the Shared memory panel, then in a new chat ChatGPT uses both
   without being told again. Loops with a short pause.

   TO CONFIRM against the real app (C:\...\Chi (AI Manager), not readable from this
   project): the exact panel name and button wording. All wording lives in STRINGS,
   CHAT1, FACTS and CHAT2 so it can be corrected in one place.
   Classic script, works on file://. Extra classes use the .dc- prefix. */
(function () {
  'use strict';
  if (!window.ChordDemos || typeof window.ChordDemos.register !== 'function') {
    if (window.console) console.warn('demo-context.js: window.ChordDemos is missing; load js/demos/demos-core.js first.');
    return;
  }
  var D = window.ChordDemos;

  var STRINGS = {
    label: 'Animated example of Chord sharing context between AIs. In a chat with Claude, the user says the launch is on March 3 and the customers are small bakeries. ' +
      'Chord asks to save these, and they appear in the Shared memory panel used by Claude, ChatGPT and Gemini. ' +
      'In a new chat, ChatGPT writes a launch announcement that uses both facts without being told again.',
    placeholder: 'Ask anything',
    memoryTitle: 'Shared memory',
    memorySub: 'Every AI in Chord can use these.',
    memoryEmpty: 'Facts you save appear here.',
    suggestTitle: 'Save to shared memory?',
    save: 'Save',
    notNow: 'Not now',
    saved: 'Saved',
    from: 'from ',
    newChat: 'New chat with ',
    using: 'Using 2 saved facts'
  };
  var AIS = ['Claude', 'ChatGPT', 'Gemini'];

  var CHAT1 = {
    title: 'Launch plans',
    ai: 'Claude',
    question: 'Note for later: we launch on March 3, and our customers are small bakeries.',
    answer: 'Noted. I can save both, so your other AIs know them too.'
  };
  var FACTS = ['Launch date: March 3', 'Customers: small bakeries'];
  var CHAT2 = {
    title: 'Launch announcement',
    ai: 'ChatGPT',
    question: 'Write a one-line launch announcement.',
    // hl: true marks the words that came from shared memory
    answer: [
      { t: 'Calling all ' },
      { t: 'small bakeries', hl: true },
      { t: ': our new app arrives on ' },
      { t: 'March 3', hl: true },
      { t: '. Fresh tools, served warm!' }
    ]
  };

  var TYPE_MS = 26;       // per character in the chat bar
  var WORD_MS = 60;       // per word in an answer
  var LOOP_PAUSE = 3400;  // finished state, before looping

  var ICON_MEMORY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>';

  // Splits text into words that keep their trailing spaces, so punctuation stays put.
  function words(text) { return text.match(/\S+\s*/g) || []; }

  function factory(host) {
    var f = D.frame(host, {
      label: STRINGS.label, title: CHAT1.title, mode: CHAT1.ai,
      placeholder: STRINGS.placeholder, extraClass: 'dc'
    });
    var t = D.timers();

    // Two panes inside the shared body: the chat, and the memory panel.
    var chat = D.el('div', 'dc-chat');
    var memory = D.el('div', 'dc-memory');
    var head = D.el('div', 'dc-memory-head');
    var icon = D.el('span', 'dc-memory-icon');
    icon.innerHTML = ICON_MEMORY;
    head.appendChild(icon);
    head.appendChild(D.el('span', null, STRINGS.memoryTitle));
    memory.appendChild(head);
    memory.appendChild(D.el('p', 'dc-memory-sub', STRINGS.memorySub));
    var ais = D.el('div', 'dc-ais');
    AIS.forEach(function (name) { ais.appendChild(D.el('span', 'demo-badge', name)); });
    memory.appendChild(ais);
    var list = D.el('div', 'dc-facts');
    memory.appendChild(list);
    f.body.appendChild(chat);
    f.body.appendChild(memory);

    var step = 0;
    var playing = false;
    var parts = {};      // nodes placed by steps, by key, so a re-run step never duplicates
    var factNodes = [];

    // ---- helpers -----------------------------------------------------------
    function place(key, node, parent) {
      remove(key);
      parts[key] = node;
      (parent || chat).appendChild(node);
      return node;
    }
    function remove(key) {
      var n = parts[key];
      if (n && n.parentNode) n.parentNode.removeChild(n);
      delete parts[key];
    }

    function setChat(c) {
      f.title.textContent = c.title;
      f.mode.textContent = c.ai;
    }

    function resetInput() {
      f.typed.textContent = '';
      f.input.classList.remove('is-typing');
      f.send.classList.remove('is-ready', 'is-pressed');
    }

    function emptyMemory() {
      list.innerHTML = '';
      factNodes = [];
      list.appendChild(D.el('p', 'dc-empty', STRINGS.memoryEmpty));
    }

    function clearAll() {
      t.clear();
      chat.innerHTML = '';
      parts = {};
      resetInput();
      chat.classList.remove('dc-chat--out');
      memory.classList.remove('dc-memory--pulse');
      setChat(CHAT1);
      emptyMemory();
    }

    function bubbleUser(text) {
      var m = D.el('div', 'demo-msg demo-msg--user');
      m.appendChild(D.el('p', null, text));
      return m;
    }

    function bubbleAi(ai) {
      var m = D.el('div', 'demo-msg demo-msg--ai');
      m.appendChild(D.el('div', 'demo-msg-from', ai));
      return m;
    }

    function dots() {
      var d = D.el('div', 'demo-typing');
      d.appendChild(D.el('span'));
      d.appendChild(D.el('span'));
      d.appendChild(D.el('span'));
      return d;
    }

    function suggestCard(state) {
      var c = D.el('div', 'dc-suggest');
      c.appendChild(D.el('div', 'dc-suggest-title', STRINGS.suggestTitle));
      var ul = D.el('ul', 'dc-suggest-list');
      FACTS.forEach(function (fact) { ul.appendChild(D.el('li', null, fact)); });
      c.appendChild(ul);
      var row = D.el('div', 'dc-suggest-actions');
      if (state === 'saved') {
        row.appendChild(D.el('span', 'demo-badge demo-badge--success', STRINGS.saved));
      } else {
        var yes = D.el('span', 'dc-btn dc-btn--primary', STRINGS.save);
        if (state === 'pressed') yes.classList.add('dc-btn--pressed');
        row.appendChild(yes);
        row.appendChild(D.el('span', 'dc-btn', STRINGS.notNow));
      }
      c.appendChild(row);
      return c;
    }

    function addFacts(animate) {
      list.innerHTML = '';
      factNodes = FACTS.map(function (text) {
        var n = D.el('div', 'dc-fact');
        n.appendChild(D.el('span', 'dc-fact-text', text));
        n.appendChild(D.el('span', 'dc-fact-from', STRINGS.from + CHAT1.ai));
        return n;
      });
      factNodes.forEach(function (n, i) {
        if (!animate) { list.appendChild(n); return; }
        t.set(function () {
          n.classList.add('dc-fact--new');
          list.appendChild(n);
        }, 250 * i);
      });
    }

    function markFacts(cls, on) {
      factNodes.forEach(function (n) { n.classList.toggle(cls, on); });
    }

    function divider() {
      return D.el('div', 'dc-divider', STRINGS.newChat + CHAT2.ai);
    }

    function usedLine() {
      var u = D.el('div', 'dc-used');
      var b = D.el('span', 'demo-badge demo-badge--accent');
      var i = D.el('span', 'dc-used-icon');
      i.innerHTML = ICON_MEMORY;
      b.appendChild(i);
      b.appendChild(document.createTextNode(STRINGS.using));
      u.appendChild(b);
      return u;
    }

    // Renders the first n words of CHAT2's answer, highlighting remembered facts.
    var answerWords = CHAT2.answer.map(function (seg) { return words(seg.t); });
    var answerTotal = answerWords.reduce(function (s, w) { return s + w.length; }, 0);
    function renderAnswer(p, n) {
      p.innerHTML = '';
      CHAT2.answer.forEach(function (seg, i) {
        if (n <= 0) return;
        var take = answerWords[i].slice(0, n);
        n -= take.length;
        var text = take.join('');
        if (seg.hl) p.appendChild(D.el('mark', 'dc-hl', text));
        else p.appendChild(document.createTextNode(text));
      });
    }

    function typeInto(text, done) {
      resetInput();
      f.input.classList.add('is-typing');
      var chars = 0;
      (function typeChar() {
        f.typed.textContent = text.slice(0, ++chars);
        if (chars === 1) f.send.classList.add('is-ready');
        if (chars < text.length) t.set(typeChar, TYPE_MS);
        else done();
      })();
    }

    function pressSend(done) {
      f.send.classList.add('is-pressed');
      t.set(function () {
        resetInput();
        done();
      }, 160);
    }

    function typeWords(p, all, render, done) {
      var i = 0;
      (function word() {
        render(p, ++i);
        if (i < all) t.set(word, WORD_MS);
        else done();
      })();
    }

    // ---- timeline ------------------------------------------------------------
    // Each step can safely run again after a pause: it replaces its own nodes.
    var steps = [
      function typeQuestion1(next) {
        setChat(CHAT1);
        typeInto(CHAT1.question, function () { next(350); });
      },
      function send1(next) {
        pressSend(function () {
          place('q1', bubbleUser(CHAT1.question));
          next(450);
        });
      },
      function think1(next) {
        place('dots', dots());
        next(900);
      },
      function answer1(next) {
        remove('dots');
        var m = place('a1', bubbleAi(CHAT1.ai));
        var p = D.el('p');
        m.appendChild(p);
        var w = words(CHAT1.answer);
        typeWords(p, w.length, function (el, n) { el.textContent = w.slice(0, n).join(''); },
          function () { next(500); });
      },
      function suggest(next) {
        place('suggest', suggestCard());
        next(1500);
      },
      function pressSave(next) {
        place('suggest', suggestCard('pressed'));
        next(450);
      },
      function save(next) {
        place('suggest', suggestCard('saved'));
        memory.classList.add('dc-memory--pulse');
        addFacts(true);
        t.set(function () { memory.classList.remove('dc-memory--pulse'); }, 1100);
        next(2000);
      },
      function switchOut(next) {
        chat.classList.add('dc-chat--out');
        next(350);
      },
      function switchIn(next) {
        chat.innerHTML = '';
        parts = {};
        chat.classList.remove('dc-chat--out');
        markFacts('dc-fact--new', false);
        setChat(CHAT2);
        place('divider', divider());
        next(600);
      },
      function typeQuestion2(next) {
        typeInto(CHAT2.question, function () { next(350); });
      },
      function send2(next) {
        pressSend(function () {
          place('q2', bubbleUser(CHAT2.question));
          next(500);
        });
      },
      function recall(next) {
        markFacts('dc-fact--used', true);
        place('used', usedLine());
        next(900);
      },
      function think2(next) {
        place('dots', dots());
        next(900);
      },
      function answer2(next) {
        remove('dots');
        var m = place('a2', bubbleAi(CHAT2.ai));
        var p = D.el('p');
        m.appendChild(p);
        typeWords(p, answerTotal, renderAnswer, function () { next(LOOP_PAUSE); });
      },
      function loop(next) {
        clearAll();
        next(500);
      }
    ];

    function runStep() {
      if (!playing) return;
      var current = step;
      steps[current](function (delay) {
        // Move on right away, so a pause during the wait never repeats this step.
        step = (current + 1) % steps.length;
        t.set(runStep, delay || 0);
      });
    }

    // Finished state, no animation: the second chat, with the remembered facts in use.
    function showFinished() {
      clearAll();
      setChat(CHAT2);
      addFacts(false);
      markFacts('dc-fact--used', true);
      chat.appendChild(divider());
      chat.appendChild(bubbleUser(CHAT2.question));
      chat.appendChild(usedLine());
      var m = bubbleAi(CHAT2.ai);
      var p = D.el('p');
      renderAnswer(p, answerTotal);
      m.appendChild(p);
      chat.appendChild(m);
    }

    var api = {
      play: function () {
        if (D.reducedMotion()) { playing = false; t.clear(); showFinished(); return; }
        if (playing) return;
        playing = true;
        if (step === 0) clearAll();
        runStep();
      },
      pause: function () {
        playing = false;
        t.clear();
        f.send.classList.remove('is-pressed');
      },
      reset: function () {
        playing = false;
        t.clear();
        step = 0;
        showFinished();
      }
    };

    showFinished();
    return api;
  }

  D.register('context', factory);
})();
