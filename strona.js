// Animacje przy przewijaniu. Gdy ktoś ma w systemie wyłączone animacje, zostają same zmiany ekranów.
const d = document.documentElement, $$ = (s) => [...document.querySelectorAll(s)];
const cicho = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ekrany = $$('.rama img'), kroki = $$('.krok'), rama = document.querySelector('.rama'), tasma = document.querySelector('.tasmy');
if (!cicho) {
  d.classList.add('ruch');
  for (const grupa of ['.start > *', '.swiatlo', '.dwie h2', '.dwie ol > li', '.dwie ul > li', 'details']) $$(grupa).forEach((e, n) => { e.dataset.wjazd = ''; e.style.setProperty('--n', n); });
}
const miedzy = (v) => Math.max(0, Math.min(1, v));
let ktory = 0, czeka = false, ukryte = $$('[data-wjazd]');
function przelicz() {
  czeka = false;
  const w = innerHeight, r = rama.parentElement.getBoundingClientRect(), t = tasma.getBoundingClientRect(), max = d.scrollHeight - w;
  d.style.setProperty('--postep', miedzy(scrollY / Math.max(1, max)));
  d.style.setProperty('--mrok', miedzy(scrollY / w) * 0.72);
  if (!cicho) {
    rama.style.setProperty('--pochyl', miedzy(r.top / (w * 0.75)));
    tasma.style.setProperty('--tasma', Math.max(0, w - t.top) * 0.55);
  }
  ukryte = ukryte.filter((e) => { if (e.getBoundingClientRect().top > w * 0.95 && scrollY < max - 4) return true; e.classList.add('jest'); return false; });
  const srodek = innerWidth > 900 ? w / 2 : w * 0.72;
  const n = Math.max(0, kroki.filter((k) => k.getBoundingClientRect().top < srodek).length - 1);
  if (n !== ktory) { for (const l of [ekrany, kroki]) { l[ktory].classList.remove('teraz'); l[n].classList.add('teraz'); } ktory = n; }
}
const popros = () => { if (!czeka) { czeka = true; requestAnimationFrame(przelicz); } };
addEventListener('scroll', popros, { passive: true });
addEventListener('resize', popros);
requestAnimationFrame(popros); // druga klatka, żeby wjazd na początku był widoczny
