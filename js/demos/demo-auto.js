/* Chord live demo: Auto.
   A user asks a question with Auto selected; Chord shows which AI and model it picked
   and why, then the answer types itself out. Loops through the scenarios below.

   TO CONFIRM against the real app (C:\...\Chi (AI Manager), not readable from this project):
   the exact AI / model labels and the wording of the routing line. All wording lives in
   SCENARIOS and STRINGS so it can be corrected in one place. */
(function () {
  'use strict';
  if (!window.ChordDemos) return;
  var D = window.ChordDemos;

  var STRINGS = {
    label: 'Animated example of Chord in Auto mode: for each question, Chord picks an AI and a model, shows a one-line reason, then the answer appears.',
    title: 'New chat',
    mode: 'Auto',
    placeholder: 'Ask anything',
    picked: 'Auto picked'
  };

  var SCENARIOS = [
    {
      title: 'Fix a bug',
      question: 'Why does my loop skip the last item? for (i = 0; i < list.length - 1; i++)',
      ai: 'Claude', model: 'Sonnet',
      reason: 'Code question: Claude is strong at reading and fixing code.',
      answer: [
        'The loop stops one item early because of "- 1".',
        { code: 'for (i = 0; i < list.length; i++)' },
        'Use < list.length and every item is visited.'
      ]
    },
    {
      title: 'Quick summary',
      question: 'Summarise this paragraph in one sentence.',
      ai: 'Gemini', model: 'Flash',
      reason: 'Short, simple task: a lighter model is fast and saves your usage.',
      answer: [
        'The team shipped the new sign-up page on time and saw more people finish signing up.'
      ]
    },
    {
      title: 'Read a picture',
      question: 'What does this chart show?',
      picture: true,
      ai: 'ChatGPT', model: 'GPT',
      reason: 'Question about a picture: picked a model that reads images well.',
      answer: [
        'Sales rise steadily from January to June, with the biggest jump in April.'
      ]
    }
  ];

  var TYPE_MS = 28;        // per character in the chat bar
  var WORD_MS = 55;        // per word in the answer
  var LOOP_PAUSE = 2600;   // after an answer, before the next scenario

  function factory(host) {
    var f = D.frame(host, {
      label: STRINGS.label, title: STRINGS.title, mode: STRINGS.mode,
      placeholder: STRINGS.placeholder, extraClass: 'da'
    });
    f.mode.classList.add('is-auto');
    var t = D.timers();
    var index = 0;
    var playing = false;

    function clearBody() {
      f.body.innerHTML = '';
      f.typed.textContent = '';
      f.input.classList.remove('is-typing');
      f.send.classList.remove('is-ready', 'is-pressed');
      f.title.textContent = STRINGS.title;
    }

    function userBubble(s) {
      var m = D.el('div', 'demo-msg demo-msg--user');
      if (s.picture) m.appendChild(D.el('span', 'demo-attachment'));
      m.appendChild(D.el('p', null, s.question));
      return m;
    }

    function routeCard(s) {
      var r = D.el('div', 'da-route');
      var pick = D.el('div', 'da-route-pick');
      pick.appendChild(D.el('span', 'da-route-label', STRINGS.picked));
      pick.appendChild(D.el('span', 'demo-badge demo-badge--accent', s.ai));
      pick.appendChild(D.el('span', 'demo-badge', s.model));
      r.appendChild(pick);
      r.appendChild(D.el('p', 'da-route-reason', s.reason));
      return r;
    }

    function aiBubble(s) {
      var m = D.el('div', 'demo-msg demo-msg--ai');
      var from = D.el('div', 'demo-msg-from');
      from.appendChild(D.el('span', null, s.ai + ' · ' + s.model));
      m.appendChild(from);
      return m;
    }

    function fillAnswer(m, s) {
      s.answer.forEach(function (part) {
        if (typeof part === 'string') m.appendChild(D.el('p', null, part));
        else m.appendChild(D.el('pre', null, part.code));
      });
    }

    /* Finished state, no animation (reduced motion, or before play) */
    function showFinished(s) {
      clearBody();
      f.title.textContent = s.title;
      f.body.appendChild(userBubble(s));
      f.body.appendChild(routeCard(s));
      var m = aiBubble(s);
      fillAnswer(m, s);
      f.body.appendChild(m);
    }

    /* Types the answer word by word, then calls done */
    function typeAnswer(m, s, done) {
      var parts = s.answer.slice();
      function nextPart() {
        if (!parts.length) return done();
        var part = parts.shift();
        if (typeof part !== 'string') {
          m.appendChild(D.el('pre', null, part.code));
          return t.set(nextPart, 300);
        }
        var p = D.el('p');
        m.appendChild(p);
        var words = part.split(' ');
        var i = 0;
        (function word() {
          p.textContent = words.slice(0, ++i).join(' ');
          if (i < words.length) t.set(word, WORD_MS);
          else t.set(nextPart, 200);
        })();
      }
      nextPart();
    }

    function runScenario() {
      var s = SCENARIOS[index];
      clearBody();
      f.input.classList.add('is-typing');
      var chars = 0;
      (function typeChar() {
        f.typed.textContent = s.question.slice(0, ++chars);
        if (chars === 1) f.send.classList.add('is-ready');
        if (chars < s.question.length) return t.set(typeChar, TYPE_MS);
        // Send
        t.set(function () {
          f.send.classList.add('is-pressed');
          t.set(function () {
            f.send.classList.remove('is-pressed', 'is-ready');
            f.typed.textContent = '';
            f.input.classList.remove('is-typing');
            f.title.textContent = s.title;
            f.body.appendChild(userBubble(s));
            t.set(function () {
              f.body.appendChild(routeCard(s));
              t.set(function () {
                var dots = D.el('div', 'demo-typing');
                dots.appendChild(D.el('span'));
                dots.appendChild(D.el('span'));
                dots.appendChild(D.el('span'));
                f.body.appendChild(dots);
                t.set(function () {
                  f.body.removeChild(dots);
                  var m = aiBubble(s);
                  f.body.appendChild(m);
                  typeAnswer(m, s, function () {
                    index = (index + 1) % SCENARIOS.length;
                    t.set(runScenario, LOOP_PAUSE);
                  });
                }, 900);
              }, 1100);
            }, 450);
          }, 150);
        }, 350);
      })();
    }

    var api = {
      play: function () {
        if (playing) return;
        t.clear();
        if (D.reducedMotion()) { showFinished(SCENARIOS[0]); return; }
        playing = true;
        runScenario();
      },
      pause: function () {
        playing = false;
        t.clear();
      },
      reset: function () {
        playing = false;
        t.clear();
        index = 0;
        showFinished(SCENARIOS[0]);
      }
    };

    showFinished(SCENARIOS[0]);
    return api;
  }

  D.register('auto', factory);
})();
