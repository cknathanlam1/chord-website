/* Chord live demos: shared registry and helpers.
   window.ChordDemos = { register(name, factory), mount(el, name) }
   factory(el) builds the demo inside el and returns { play(), pause(), reset() }.
   Extra helpers (used by the demo files, optional for others):
     ChordDemos.reducedMotion()        -> true if the user asked for less motion
     ChordDemos.timers()               -> { set(fn, ms), clear() } that tracks every timeout
     ChordDemos.el(tag, className, text) -> small element builder
     ChordDemos.frame(el, opts)        -> builds the shared fake Chord window, returns its parts
*/
(function () {
  'use strict';

  var factories = {};

  function register(name, factory) {
    if (typeof name !== 'string' || typeof factory !== 'function') return;
    factories[name] = factory;
  }

  function mount(el, name) {
    if (!el || !Object.prototype.hasOwnProperty.call(factories, name)) return null;
    var api = factories[name](el) || null;
    if (api) el.chordDemo = api;
    return api;
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function timers() {
    var ids = [];
    return {
      set: function (fn, ms) {
        var id = window.setTimeout(function () {
          var i = ids.indexOf(id);
          if (i > -1) ids.splice(i, 1);
          fn();
        }, ms);
        ids.push(id);
        return id;
      },
      clear: function () {
        while (ids.length) window.clearTimeout(ids.pop());
      }
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* Builds:
     <div class="demo" role="img" aria-label="...">
       <div class="demo-window" aria-hidden="true">
         <div class="demo-titlebar"> dots + title </div>
         <div class="demo-body"></div>
         <div class="demo-chatbar"> attach + input + mode + send </div>
       </div>
     </div>
     opts: { label, title, mode, placeholder, extraClass } */
  function frame(host, opts) {
    opts = opts || {};
    host.innerHTML = '';
    var root = el('div', 'demo' + (opts.extraClass ? ' ' + opts.extraClass : ''));
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', opts.label || 'Animated example of the Chord app');

    var win = el('div', 'demo-window');
    win.setAttribute('aria-hidden', 'true');

    var bar = el('div', 'demo-titlebar');
    /* Windows-style controls on the right: minimise, maximise, close */
    var dots = el('span', 'demo-titlebar-controls');
    dots.innerHTML =
      '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M1 5h8" stroke="currentColor"/></svg>' +
      '<svg viewBox="0 0 10 10" width="10" height="10"><rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="currentColor"/></svg>' +
      '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor"/></svg>';
    var logo = el('span', 'demo-titlebar-logo');
    var title = el('span', 'demo-titlebar-title', opts.title || 'Chord');
    bar.appendChild(logo);
    bar.appendChild(title);
    bar.appendChild(dots);

    var body = el('div', 'demo-body');

    var chat = el('div', 'demo-chatbar');
    var attach = el('span', 'demo-chatbar-attach');
    attach.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
    var input = el('span', 'demo-chatbar-input');
    var placeholder = el('span', 'demo-chatbar-placeholder', opts.placeholder || 'Ask anything');
    var typed = el('span', 'demo-chatbar-text');
    var caret = el('span', 'demo-caret');
    input.appendChild(placeholder);
    input.appendChild(typed);
    input.appendChild(caret);
    var mode = el('span', 'demo-chatbar-mode', opts.mode || 'Auto');
    var send = el('span', 'demo-chatbar-send');
    send.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    chat.appendChild(attach);
    chat.appendChild(input);
    chat.appendChild(mode);
    chat.appendChild(send);

    win.appendChild(bar);
    win.appendChild(body);
    win.appendChild(chat);
    root.appendChild(win);
    host.appendChild(root);

    return {
      root: root, window: win, titlebar: bar, title: title, body: body,
      chatbar: chat, input: input, placeholder: placeholder, typed: typed,
      attach: attach, mode: mode, send: send
    };
  }

  window.ChordDemos = {
    register: register,
    mount: mount,
    reducedMotion: reducedMotion,
    timers: timers,
    el: el,
    frame: frame
  };
})();
