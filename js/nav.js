(() => {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const toggle = nav.querySelector('.nav-toggle');
  const updateScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
  const close = () => { nav.classList.remove('is-open'); toggle?.setAttribute('aria-expanded', 'false'); };
  toggle?.setAttribute('aria-expanded', 'false');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', close));
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
})();
