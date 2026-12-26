// Presentation-only; core routing & state are left untouched.
(() => {
  const main = document.getElementById('main');
  let last = null;
  const apply = () => {
    const route = location.hash || '#home';
    if (route === last) return;
    last = route;
    main.classList.remove('premium-enter');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void main.offsetWidth;
      main.classList.add('premium-enter');
    }
  };
  new MutationObserver(apply).observe(main, { childList: true });
  main.addEventListener('animationend', event => {
    if (event.target === main && event.animationName === 'premium-enter') {
      main.classList.remove('premium-enter');
    }
  });
  apply();
})();
