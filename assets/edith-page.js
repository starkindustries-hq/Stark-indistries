/* E.D.I.T.H. page chrome: neon colours, nav, progress, hero parallax */
(() => {
'use strict';
document.querySelectorAll('[data-c]').forEach(e => e.style.setProperty('--c', e.dataset.c));
const nav = document.getElementById('nav'), bar = document.getElementById('prog'), art = document.querySelector('.e-art img');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => {
  tick = false; const y = scrollY, h = innerHeight;
  nav.classList.toggle('solid', y > h * .5);
  bar.style.transform = `scaleX(${Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - h))})`;
  if (!RM && y < h * 1.2) art.style.transform = `translate3d(0,${y * .25}px,0) scale(${1.06 + y / h * .08})`;
}); }, { passive: true });
})();
