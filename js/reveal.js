(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const observer = 'IntersectionObserver' in window && !reduced.matches
    ? new IntersectionObserver((entries, obs) => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      }), { threshold: .1 }) : null;
  const observe = el => { if (!el) return; if (observer) observer.observe(el); else el.classList.add('is-visible'); };
  window.ChordReveal = { observe };
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.reveal').forEach(observe));
})();
