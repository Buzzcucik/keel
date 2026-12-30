// Listy wyboru, okienka i płynne przejścia.
import { h, ico, stan, znakMiejsca } from './elementy.js';

const mniejRuchu = matchMedia('(prefers-reduced-motion: reduce)');
const GLADKO = 'cubic-bezier(.22,1,.36,1)';
function znikaj(e, ms = 150) {
  e.classList.add('znika');
  setTimeout(() => e.remove(), mniejRuchu.matches ? 0 : ms);
}

// ---------- lista wyboru ----------
// Zwykły <select> zostaje na stronie, a jego systemową listę zastępuje nasza. Na dotyku otwiera się lista telefonu.
let otwarta = null;
let wskaznik = 'mouse';
function zamknijListe(wroc) {
  if (!otwarta) return;
  const { s, okno } = otwarta;
  otwarta = null;
  s.removeAttribute('data-otwarta');
  znikaj(okno);
  if (!wroc) return;
  // Po wyborze ekran mógł się przerysować, więc szukamy tego samego pola od nowa.
  const cel = s.isConnected ? s : [...document.querySelectorAll('select')].find((x) => x.ariaLabel === s.ariaLabel);
  cel?.focus({ preventScroll: true });
}
function otworzListe(s) {
  zamknijListe();
  if (s.disabled || !s.options.length) return;
  const nazwa = s.getAttribute('aria-label') ?? '';
  const rodzaj = s.dataset.rodzaj;
  const poz = [...s.options].map((o, i) => h('div', { klasa: `opcja${o.value ? '' : ' pusta'}`, role: 'option', id: `opcja-${i}`, 'aria-selected': String(o.selected), 'data-v': o.value }, rodzaj && o.value && znakMiejsca(rodzaj), h('span', {}, o.textContent), o.selected && ico('ptaszek', 18)));
  const lista = h('div', { klasa: 'opcje', role: 'listbox', 'aria-label': nazwa, tabindex: '-1', id: 'opcje' });
  let g = '';
  poz.forEach((p, i) => { const n = s.options[i].dataset.g ?? ''; if (n !== g) { g = n; if (n) lista.append(h('div', { klasa: 'grupa-o', role: 'presentation' }, n)); } lista.append(p); });
  const brak = h('p', { klasa: 'pusto', hidden: true }, 'Nic nie pasuje');
  const szukaj = poz.length > 8 && h('input', { klasa: 'wpis', type: 'text', placeholder: 'Szukaj', role: 'combobox', 'aria-label': `Szukaj: ${nazwa}`, 'aria-expanded': 'true', 'aria-controls': 'opcje', autocomplete: 'off', spellcheck: 'false' });
  const okno = h('div', { klasa: `lista-wyboru${rodzaj ? ' miejsca-l' : ''}` }, szukaj, lista, brak);
  const cel = szukaj || lista;
  let akt = Math.max(0, s.selectedIndex);
  const widoczne = () => poz.filter((p) => !p.hidden);
  function zaznacz(i, przewin = true) {
    poz[akt]?.classList.remove('akt');
    akt = i;
    poz[akt]?.classList.add('akt');
    if (poz[akt]) cel.setAttribute('aria-activedescendant', poz[akt].id); else cel.removeAttribute('aria-activedescendant');
    if (przewin) poz[akt]?.scrollIntoView({ block: 'nearest' });
  }
  function wybierz(p) {
    if (!p || p.hidden) return;
    const zmiana = s.value !== p.dataset.v;
    s.value = p.dataset.v;
    if (zmiana) s.dispatchEvent(new Event('change', { bubbles: true }));
    zamknijListe(true);
  }
  lista.addEventListener('pointermove', (e) => { const p = e.target.closest('.opcja'); if (p && poz[akt] !== p) zaznacz(poz.indexOf(p), false); });
  lista.addEventListener('click', (e) => wybierz(e.target.closest('.opcja')));
  okno.addEventListener('mousedown', (e) => { if (e.target !== szukaj) e.preventDefault(); });
  if (szukaj) szukaj.addEventListener('input', () => {
    const q = szukaj.value.trim().toLowerCase();
    for (const p of poz) p.hidden = !p.textContent.toLowerCase().includes(q);
    for (const n of lista.querySelectorAll('.grupa-o')) { let p = n.nextElementSibling, jest = false; while (p?.matches('.opcja')) { jest ||= !p.hidden; p = p.nextElementSibling; } n.hidden = !jest; }
    brak.hidden = widoczne().length > 0;
    zaznacz(poz.indexOf(widoczne()[0]));
  });
  okno.addEventListener('keydown', (e) => {
    const w = widoczne();
    const i = w.indexOf(poz[akt]);
    const ruch = { ArrowDown: w[Math.min(w.length - 1, i + 1)], ArrowUp: w[Math.max(0, i - 1)], ...(!szukaj && { Home: w[0], End: w.at(-1) }) }[e.key];
    if (ruch) { e.preventDefault(); zaznacz(poz.indexOf(ruch)); }
    else if (e.key === 'Enter' || (e.key === ' ' && !szukaj)) { e.preventDefault(); wybierz(poz[akt]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zamknijListe(true); }
    else if (e.key === 'Tab') zamknijListe(true);
  });
  document.body.append(okno);
  const r = (s.closest('.pole-m') ?? s).getBoundingClientRect();
  const M = 10;
  const pod = innerHeight - r.bottom - M * 2;
  const nad = r.top - M * 2;
  const wGore = pod < Math.min(okno.offsetHeight, 240) && nad > pod;
  okno.style.maxHeight = `${Math.min(360, Math.max(140, wGore ? nad : pod))}px`;
  okno.style.minWidth = `${Math.min(innerWidth - M * 2, Math.max(r.width, 200))}px`;
  if (rodzaj) okno.style.maxWidth = `${Math.min(innerWidth - M * 2, Math.max(r.width, 340))}px`;
  const doPrawej = getComputedStyle(s).textAlign === 'right';
  const x = doPrawej ? r.right - okno.offsetWidth : r.left;
  okno.style.left = `${Math.max(M, Math.min(x, innerWidth - okno.offsetWidth - M))}px`;
  okno.style.top = `${wGore ? r.top - okno.offsetHeight - 6 : r.bottom + 6}px`;
  okno.style.transformOrigin = `${doPrawej ? 'right' : 'left'} ${wGore ? 'bottom' : 'top'}`;
  otwarta = { s, okno };
  s.setAttribute('data-otwarta', '');
  zaznacz(akt);
  cel.focus({ preventScroll: true });
}
document.addEventListener('pointerdown', (e) => { wskaznik = e.pointerType; }, true);
document.addEventListener('mousedown', (e) => {
  const s = e.target.closest?.('select');
  if (s && e.button === 0 && (wskaznik !== 'touch' || window.chrome?.webview)) {
    e.preventDefault();
    if (otwarta?.s === s) zamknijListe(true); else otworzListe(s);
  } else if (otwarta && !otwarta.okno.contains(e.target)) zamknijListe();
}, true);
document.addEventListener('keydown', (e) => {
  if (e.target.matches?.('select') && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); otworzListe(e.target); }
});
document.addEventListener('scroll', (e) => { if (otwarta && !otwarta.okno.contains(e.target)) zamknijListe(); }, true);
addEventListener('resize', () => zamknijListe());

// ---------- okienka ----------
// Okienko wyrasta z miejsca, w które ktoś przed chwilą kliknął.
let klik = { x: 0, y: 0, t: -1e9 };
document.addEventListener('click', (e) => { if (e.clientX || e.clientY) klik = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
function otworzOkno(d) {
  d.showModal();
  if (performance.now() - klik.t < 1500) d.style.transformOrigin = `${klik.x - (innerWidth - d.offsetWidth) / 2}px ${klik.y - (innerHeight - d.offsetHeight) / 2}px`;
}
function okienko(tresc, { tak, zle, pole }) {
  return new Promise((ok) => {
    let koniec = false;
    const zamknij = (w) => { if (koniec) return; koniec = true; d.classList.add('znika'); setTimeout(() => { d.close(); d.remove(); }, mniejRuchu.matches ? 0 : 150); ok(w); };
    const anuluj = h('button', { type: 'button', klasa: 'cichy', onclick: () => zamknij(null) }, 'Anuluj');
    const zgoda = h('button', { klasa: zle ? 'gl grozny' : 'gl' }, tak);
    const d = h('dialog', { klasa: 'okienko', 'aria-labelledby': 'okienko-tekst' }, h('form', { onsubmit: (e) => { e.preventDefault(); zamknij(pole ? pole.value : true); } }, h('p', { id: 'okienko-tekst' }, tresc), pole, h('div', { klasa: 'przyciski' }, anuluj, zgoda)));
    d.addEventListener('cancel', (e) => { e.preventDefault(); zamknij(null); });
    d.addEventListener('mousedown', (e) => { if (e.target === d) zamknij(null); }); // kliknięcie w tło
    document.body.append(d);
    otworzOkno(d);
    if (pole) { pole.focus(); pole.select(); } else (zle ? anuluj : zgoda).focus();
  });
}
// Pytanie przy wychodzeniu z ekranu: 'zapisz', 'porzuc' albo null, gdy ktoś chce zostać.
export const zapytajZapis = () => new Promise((ok) => {
  const guzik = (n, klasa, w) => h('button', { type: 'button', klasa, onclick: () => { ok(w); zamknij(); } }, n);
  const g = guzik('Zapisz', 'gl', 'zapisz');
  const zamknij = okno('Zapisać zmiany?', h('span', { klasa: 'maly' }, 'Bez zapisania przepadną.'), [g, guzik('Nie zapisuj', 'cichy zly', 'porzuc')], () => ok(null));
  g.focus();
});
export const potwierdz = async (tresc, tak = 'Tak', zle = false) => Boolean(await okienko(tresc, { tak, zle }));
export const zapytaj = (tresc, wartosc, tryb = 'numeric') => okienko(tresc, { tak: 'Zapisz', pole: h('input', { klasa: 'wpis', value: String(wartosc), inputmode: tryb, autocomplete: 'off', 'aria-labelledby': 'okienko-tekst' }) });

// Okienko z dowolną treścią. Zwraca funkcję zamykającą.
export function okno(tytul, tresc, stopka, zamknieto) {
  const zamknij = () => { if (d.classList.contains('znika')) return; d.classList.add('znika'); setTimeout(() => { d.close(); d.remove(); }, mniejRuchu.matches ? 0 : 150); zamknieto?.(); };
  const d = h('dialog', { klasa: 'okienko szerokie', 'aria-label': tytul }, h('form', { onsubmit: (e) => e.preventDefault() }, h('p', {}, tytul), tresc, h('div', { klasa: 'przyciski' }, stopka, h('button', { type: 'button', klasa: 'cichy', onclick: zamknij }, 'Anuluj'))));
  d.addEventListener('cancel', (e) => { e.preventDefault(); zamknij(); });
  d.addEventListener('mousedown', (e) => { if (e.target === d) zamknij(); });
  document.body.append(d);
  otworzOkno(d);
  return zamknij;
}
// Mały panel przy przycisku: kalendarz albo paleta.
let dym = null;
export function dymek(przy, tresc, nazwa) {
  const byl = dym?.przy === przy;
  dym?.zamknij();
  if (byl) return () => {};
  const e = h('div', { klasa: 'lista-wyboru dymek-okno', role: 'dialog', 'aria-label': nazwa, onkeydown: (z) => { if (z.key === 'Escape') { z.stopPropagation(); zamknij(); przy.focus(); } } }, tresc);
  const zamknij = () => { if (dym?.e !== e) return; dym = null; znikaj(e); };
  document.body.append(e);
  const r = przy.getBoundingClientRect(), M = 10;
  e.style.left = `${Math.max(M, Math.min(r.right - e.offsetWidth, innerWidth - e.offsetWidth - M))}px`;
  e.style.top = `${r.bottom + 6 + e.offsetHeight < innerHeight - M ? r.bottom + 6 : Math.max(M, r.top - e.offsetHeight - 6)}px`;
  dym = { e, przy, zamknij };
  return zamknij;
}
document.addEventListener('mousedown', (z) => { if (dym && !dym.e.contains(z.target) && !dym.przy.contains(z.target)) dym.zamknij(); }, true);
document.addEventListener('scroll', (z) => { if (dym && !dym.e.contains(z.target)) dym.zamknij(); }, true);

// Podpowiedzi po najechaniu.
let podp = null;
document.addEventListener('pointerover', (e) => {
  const c = e.pointerType === 'mouse' && e.target.closest?.('[data-tip]');
  if (podp?.c === c) return;
  podp?.e?.remove(); clearTimeout(podp?.t); podp = null;
  if (!c) return;
  podp = { c, t: setTimeout(() => { if (!c.isConnected) return; const p = h('div', { klasa: 'podpowiedz', role: 'tooltip' }, c.dataset.tip); podp.e = p; document.body.append(p); const r = c.getBoundingClientRect(); p.style.left = `${Math.max(6, Math.min(r.left + r.width / 2 - p.offsetWidth / 2, innerWidth - p.offsetWidth - 6))}px`; p.style.top = `${r.top > 44 ? r.top - p.offsetHeight - 6 : r.bottom + 6}px`; }, 450) };
});
document.addEventListener('pointerdown', () => { podp?.e?.remove(); clearTimeout(podp?.t); podp = null; }, true);

// ---------- program ----------
// W programie Keel zamykaniem okna rządzi ten sam wygląd co resztą panelu.
const program = window.chrome?.webview;
if (program) {
  document.documentElement.dataset.program = '';
  let pyta = false;
  program.addEventListener('message', (e) => {
    if (e.data === 'pobrano') return document.dispatchEvent(new CustomEvent('komunikat', { detail: 'Zapisano w folderze Pobrane' }));
    if (e.data !== 'zamykanie') return;
    program.postMessage('jestem');
    if (pyta) return;
    pyta = true;
    const wyslij = (co) => () => { zamknij(); program.postMessage(co); };
    const zamknij = okno('Zamknąć Keel?', [stan.niezapisane && h('div', { klasa: 'uwaga' }, 'Masz niezapisane zmiany.'), h('div', { klasa: 'wybory' },
      h('button', { type: 'button', onclick: wyslij('ukryj') }, h('b', {}, 'Zostaw w tle'), h('small', {}, 'Okno znika, a bot dalej działa. Wrócisz przez ikonę przy zegarze')),
      h('button', { type: 'button', klasa: 'zly', onclick: wyslij('zakoncz') }, h('b', {}, 'Zakończ'), h('small', {}, 'Bot przestanie odpowiadać na Discordzie')))].filter(Boolean), null, () => { pyta = false; });
  });
}

// ---------- przejścia ----------
// Podświetlenie wybranej pozycji przesuwa się ze starego miejsca na nowe.
const miejsca = new Map();
export function zapomnijMiejsca() { for (const k of miejsca.keys()) if (k !== 'menu') miejsca.delete(k); }
export function pigulka(klucz, wewnatrz) {
  const p = h('span', { klasa: 'pigulka', 'aria-hidden': 'true' });
  queueMicrotask(() => {
    const kont = p.closest(wewnatrz);
    if (!p.isConnected || !kont) return;
    const a = p.getBoundingClientRect();
    if (!a.width) return;
    const b = kont.getBoundingClientRect();
    const teraz = { x: a.left - b.left + kont.scrollLeft, y: a.top - b.top + kont.scrollTop, w: a.width, h: a.height };
    const stare = miejsca.get(klucz);
    miejsca.set(klucz, teraz);
    if (!stare || mniejRuchu.matches || (stare.x === teraz.x && stare.y === teraz.y)) return;
    p.animate([{ transform: `translate(${stare.x - teraz.x}px,${stare.y - teraz.y}px)`, width: `${stare.w}px`, height: `${stare.h}px` }, { transform: 'none', width: `${teraz.w}px`, height: `${teraz.h}px` }], { duration: 380, easing: GLADKO });
  });
  return p;
}

// Podmienia zawartość: nowe wiersze wjeżdżają, a pole, w którym ktoś jest, nie traci zaznaczenia.
const KAWALKI = '.wiersz,.temat,.podpis,.poz';
function klucze(kont) {
  let nr = 0;
  return [...kont.querySelectorAll(KAWALKI)].map((e) => [e, e.matches('.temat') ? `temat ${nr++}` : `${e.classList[0]} ${(e.querySelector('.n,span:not(.litera)') ?? e).firstChild?.textContent}`]);
}
export function podmien(kont, ...dzieci) {
  const puste = !kont.childElementCount;
  const bylo = new Set(klucze(kont).map(([, k]) => k));
  const f = kont.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
  kont.replaceChildren(...dzieci);
  if (!puste) {
    let i = 0;
    for (const [e, k] of klucze(kont)) if (!bylo.has(k)) { e.classList.add('nowy'); e.style.animationDelay = `${Math.min(i++, 9) * 20}ms`; }
  }
  if (f) [...kont.querySelectorAll('[aria-label]')].find((e) => e.getAttribute('aria-label') === f)?.focus({ preventScroll: true });
}

// Światło na szkle idzie za myszką. Bez ruchu myszki nic się nie rysuje.
const SZKLO = '.menu,.lewa,.spis,.waski,.pasek-start,main>.karta,.prawa .discord,.prawa .karta,.rozmowa,.logowanie form';
// Leży na osobnej warstwie, którą karta tylko przesuwa, więc panele nie malują się od nowa.
const blask = h('div', { klasa: 'blask', 'aria-hidden': 'true' });
document.body.append(blask);
let mysz = null, klatka = 0;
function przesunSwiatlo() {
  klatka = 0;
  if (!mysz) return;
  const { x, y } = mysz;
  let n = 0;
  for (const s of document.querySelectorAll(SZKLO)) {
    const r = s.getBoundingClientRect();
    if (!r.width || x < r.left - 420 || x > r.right + 420 || y < r.top - 420 || y > r.bottom + 420) continue;
    const o = blask.children[n] ?? blask.appendChild(h('div', {}, h('i')));
    n++;
    const m = [r.left, r.top, r.width, r.height].map(Math.round), k = m.join();
    if (o.dataset.m !== k) { o.dataset.m = k; o.style.left = `${m[0]}px`; o.style.top = `${m[1]}px`; o.style.width = `${m[2]}px`; o.style.height = `${m[3]}px`; }
    o.hidden = false;
    o.firstChild.style.transform = `translate3d(${Math.round(x - m[0])}px,${Math.round(y - m[1])}px,0)`;
  }
  for (; n < blask.children.length; n++) blask.children[n].hidden = true;
  blask.classList.add('widac');
}
const swiatlo = () => { klatka ||= requestAnimationFrame(przesunSwiatlo); };
const zgas = () => { mysz = null; blask.classList.remove('widac'); };
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || document.documentElement.dataset.swiatlo === 'false' || mniejRuchu.matches) { if (mysz) zgas(); return; }
  mysz = { x: e.clientX, y: e.clientY };
  swiatlo();
}, { passive: true });
addEventListener('scroll', () => mysz && swiatlo(), { passive: true, capture: true });
document.documentElement.addEventListener('pointerleave', zgas);
new MutationObserver(zgas).observe(document.getElementById('app'), { childList: true }); // nowy ekran: światło wraca przy ruchu myszki
