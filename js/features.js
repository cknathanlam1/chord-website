/* Chord website: Features section.
   Fills the empty <section id="features"> with an intro and three feature blocks,
   each with a live demo (window.ChordDemos). A demo plays while at least 40% of it
   is on screen and pauses otherwise. If a demo is missing, a tidy placeholder shows.
   Classic script, works on file://. */
(function () {
  'use strict';

  var INTRO = {
    eyebrow: 'What Chord can do',
    title: 'Three AIs, working as one team',
    lead: 'Claude, ChatGPT and Gemini are each good at different things. Chord brings them together in one app, using the subscriptions you already have.'
  };

  var FEATURES = [
    {
      id: 'auto',
      kicker: 'Auto',
      title: 'The right AI for every task',
      text: 'Every AI has its own strengths and weaknesses. Chord picks the best tool for each task, and the best model inside it, so you get strong answers without using up your plan.',
      points: [
        'Picks the AI and the model for each question',
        'Uses lighter models for simple jobs, to save usage',
        'Shows what it picked, and why'
      ],
      link: 'guide.html#auto',
      linkText: 'How Auto works'
    },
    {
      id: 'projects',
      kicker: 'Projects',
      title: 'Big jobs, split and shared',
      text: 'Chord breaks a big project into workstreams, gives each one to the AI that suits it best, then combines the results into one finished piece.',
      points: [
        'Faster: workstreams run side by side',
        'Lower usage: lighter models take the simpler parts',
        'Better results: a final review brings it all together'
      ],
      link: 'guide.html#projects',
      linkText: 'How projects work'
    },
    {
      id: 'context',
      kicker: 'Sharing context',
      title: 'One memory for all your AIs',
      text: 'Tell one AI something once, and the others know it too. Chord keeps one shared memory for all your AIs, so you never have to explain your project twice.',
      points: [
        'Save facts, decisions and names as you chat',
        'Every AI can use them in later chats',
        'Chord asks before it saves anything'
      ],
      link: 'guide.html#context',
      linkText: 'How shared context works'
    }
  ];

  var ICON_PAUSE = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var items = [];   // { data, article, stage, toggle, api, visible, userPaused }

  // ---- building the section --------------------------------------------------
  function buildIntro() {
    var head = el('header', 'features-intro reveal');
    head.appendChild(el('p', 'features-eyebrow', INTRO.eyebrow));
    var h2 = el('h2', 'h2 features-title', INTRO.title);
    h2.id = 'features-title';
    head.appendChild(h2);
    head.appendChild(el('p', 'lead features-lead', INTRO.lead));
    return head;
  }

  function buildFeature(data, index) {
    var art = el('article', 'feature reveal' + (index === 1 ? ' feature--flip' : ''));
    art.id = data.id;
    art.setAttribute('aria-labelledby', 'feature-' + data.id + '-title');

    var text = el('div', 'feature-text');
    text.appendChild(el('p', 'feature-kicker', data.kicker));
    var h3 = el('h3', 'feature-title', data.title);
    h3.id = 'feature-' + data.id + '-title';
    text.appendChild(h3);
    text.appendChild(el('p', 'feature-body', data.text));
    var ul = el('ul', 'feature-points');
    data.points.forEach(function (p) { ul.appendChild(el('li', null, p)); });
    text.appendChild(ul);
    var a = el('a', 'feature-link');
    a.href = data.link;
    a.appendChild(document.createTextNode(data.linkText));
    var arrow = el('span', 'feature-link-arrow', '→');
    arrow.setAttribute('aria-hidden', 'true');
    a.appendChild(arrow);
    text.appendChild(a);

    var demo = el('div', 'feature-demo');
    var stage = el('div', 'feature-demo-stage');
    demo.appendChild(stage);
    var toggle = el('button', 'feature-demo-toggle');
    toggle.type = 'button';
    toggle.hidden = true;
    demo.appendChild(toggle);

    art.appendChild(text);
    art.appendChild(demo);

    var item = { data: data, article: art, stage: stage, toggle: toggle, api: null, visible: false, userPaused: false };
    toggle.addEventListener('click', function () {
      item.userPaused = !item.userPaused;
      setToggle(item);
      update(item);
    });
    items.push(item);
    return art;
  }

  function setToggle(item) {
    var paused = item.userPaused;
    item.toggle.innerHTML = (paused ? ICON_PLAY : ICON_PAUSE) +
      '<span>' + (paused ? 'Play demo' : 'Pause demo') + '</span>';
    item.toggle.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' the ' + item.data.kicker + ' demo');
  }

  function placeholder(item) {
    if (item.stage.querySelector('.feature-placeholder')) return;
    item.stage.innerHTML = '';
    var box = el('div', 'feature-placeholder');
    var img = el('img');
    img.src = 'assets/logo-mark.svg?v=0.1.4';
    img.alt = '';
    img.width = 40;
    img.height = 40;
    box.appendChild(img);
    box.appendChild(el('p', null, 'The live ' + item.data.kicker + ' demo is on its way.'));
    item.stage.appendChild(box);
    item.toggle.hidden = true;
  }

  // ---- demos --------------------------------------------------------------------
  function tryMount(item) {
    if (item.api) return true;
    var api = null;
    try {
      if (window.ChordDemos && typeof window.ChordDemos.mount === 'function') {
        api = window.ChordDemos.mount(item.stage, item.data.id);
      }
    } catch (e) {
      if (window.console) console.warn('features.js: the ' + item.data.id + ' demo failed to start.', e);
      api = null;
    }
    if (!api || typeof api.play !== 'function' || typeof api.pause !== 'function') {
      placeholder(item);
      return false;
    }
    item.api = api;
    if (!reducedMotion()) {
      setToggle(item);
      item.toggle.hidden = false;
    }
    update(item);
    return true;
  }

  function update(item) {
    if (!item.api) return;
    if (reducedMotion()) { item.api.play(); return; }   // demos show their finished state
    if (item.visible && !item.userPaused && !document.hidden) item.api.play();
    else item.api.pause();
  }

  function mountAll() {
    items.forEach(tryMount);
  }

  function watch() {
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.visible = true; update(item); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        items.forEach(function (item) {
          if (item.stage !== entry.target) return;
          item.visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
          update(item);
        });
      });
    }, { threshold: [0, 0.4] });
    items.forEach(function (item) { io.observe(item.stage); });

    document.addEventListener('visibilitychange', function () { items.forEach(update); });
  }

  function init() {
    var section = document.getElementById('features');
    if (!section || section.getAttribute('data-built')) return;
    section.setAttribute('data-built', 'true');
    section.classList.add('section', 'features');
    section.setAttribute('aria-labelledby', 'features-title');

    var wrap = el('div', 'container');
    wrap.appendChild(buildIntro());
    FEATURES.forEach(function (data, i) { wrap.appendChild(buildFeature(data, i)); });
    section.innerHTML = '';
    section.appendChild(wrap);

    // Fade-in on scroll is handled by js/reveal.js (observing twice is harmless).
    if (window.ChordReveal && typeof window.ChordReveal.observe === 'function') {
      Array.prototype.forEach.call(section.querySelectorAll('.reveal'), window.ChordReveal.observe);
    }

    watch();
    mountAll();
    // Demo scripts that load after this file get another chance.
    document.addEventListener('DOMContentLoaded', mountAll);
    window.addEventListener('load', mountAll);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
