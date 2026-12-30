// Wspólne elementy strony.
import { tytulW } from './nazwy.js';
import { miejsca, tekst, wybierzBaner, znak } from './emotki.js';
import { pasek, wybierzKolor } from './ozdoby.js';
import { pigulka, podmien, potwierdz, zapytajZapis } from './ruch.js';

const kom = document.getElementById('komunikat');
export const stan = { konto: null, niezapisane: false, wygaslo: () => {} };

export function h(tag, p = {}, ...dzieci) { // teksty zawsze trafiają na stronę jako tekst, nigdy jako HTML
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else if (k === 'title') e.dataset.tip = v;
    else if (k === 'styl') Object.assign(e.style, v);
    else e.setAttribute(k === 'klasa' ? 'class' : k, v === true ? '' : v);
  }
  if (tag === 'form') e.noValidate = true; // puste pola sprawdza serwer, bez dymków przeglądarki
  e.append(...dzieci.flat().filter((d) => d !== null && d !== undefined && d !== false));
  return e;
}
// Wszystkie ikony to same linie. Kreska "|" dzieli kształt na dwie części.
const IKONY = {
  robot: 'M8 7.500h8A3.500 3.500 0 0 1 19.500 11v5a3.500 3.500 0 0 1-3.500 3.500H8A3.500 3.500 0 0 1 4.500 16v-5A3.500 3.500 0 0 1 8 7.500z|M12 7.500V4.500M9.500 12.500v1.500M14.500 12.500v1.500M2.500 12.500v2.500M21.500 12.500v2.500',
  dom: 'M4 10.600l6.700-5.700a2 2 0 0 1 2.600 0L20 10.600V18a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18z|M9.500 20.500v-5A1.500 1.500 0 0 1 11 14h2a1.500 1.500 0 0 1 1.500 1.500v5',
  ticket: 'M5.500 5.500h13A2.500 2.500 0 0 1 21 8v1.800a2.250 2.250 0 0 0 0 4.400V16a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16v-1.800a2.250 2.250 0 0 0 0-4.400V8a2.500 2.500 0 0 1 2.500-2.500z|M14.500 9v.01M14.500 12v.01M14.500 15v.01',
  czat: 'M7 4.500h10A3.500 3.500 0 0 1 20.500 8v5.500A3.500 3.500 0 0 1 17 17h-4.500L8 20.500V17H7a3.500 3.500 0 0 1-3.500-3.500V8A3.500 3.500 0 0 1 7 4.500z|M8.500 10.800v.01M12 10.800v.01M15.500 10.800v.01',
  faq: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17z|M9.700 9.700a2.400 2.400 0 1 1 3.500 2.200c-.8.400-1.200.900-1.200 1.700M12 16.400v.01',
  tarcza: 'M11.200 3.400a2 2 0 0 1 1.600 0l5.500 2.300a2 2 0 0 1 1.200 1.800v4c0 4.300-2.900 7.500-6.800 8.900a2 2 0 0 1-1.400 0C7.400 19 4.500 15.800 4.500 11.500v-4a2 2 0 0 1 1.200-1.800z|M9 11.900l2.200 2.200 4-4.200',
  osoba: 'M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 18.800c.500-3 3.700-4.800 7.500-4.800s7 1.800 7.500 4.800a1.500 1.500 0 0 1-1.500 1.700H6a1.500 1.500 0 0 1-1.500-1.700z|',
  glosnik: 'M5.500 9h3l6.800-4a1 1 0 0 1 1.500.900v11.200a1 1 0 0 1-1.500.900l-6.800-4h-3a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2z|M7 14l.8 4.700A1.500 1.500 0 0 0 9.300 20h.7M20 9.700a3.500 3.500 0 0 1 0 3.600',
  suwak: 'M9 10a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM15 19a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z|M3.500 7.500h3M11.500 7.500h9M3.500 16.500h9M17.500 16.500h3',
  glos: 'M5.500 9.500h1.800l3.500-3.100a1 1 0 0 1 1.700.700v9.800a1 1 0 0 1-1.700.700l-3.500-3.100H5.500A1.500 1.500 0 0 1 4 13v-2a1.500 1.500 0 0 1 1.500-1.500z|M15.800 9.300a4 4 0 0 1 0 5.400M18.300 6.800a7.500 7.500 0 0 1 0 10.400',
  klodka: 'M7.500 10.500h9A2.500 2.500 0 0 1 19 13v5a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 18v-5a2.500 2.500 0 0 1 2.500-2.500z|M8 10.500v-3a4 4 0 0 1 8 0v3M12 14.500v2',
  lupa: 'M10.800 17.600a6.800 6.800 0 1 0 0-13.600 6.800 6.800 0 0 0 0 13.600z|M15.800 15.800l4.200 4.200',
  kosz: 'M6 7.500l.8 10.700a2.500 2.500 0 0 0 2.500 2.300h5.400a2.500 2.500 0 0 0 2.500-2.300L18 7.500z|M4 7.500h16M9 7.500v-2A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500v2M10.200 11.500v5M13.800 11.500v5',
  blask: 'M11 4.500c.700 5 2.500 6.800 7.500 7.500-5 .700-6.800 2.500-7.500 7.500-.700-5-2.500-6.800-7.500-7.500 5-.700 6.800-2.500 7.500-7.500z|M19 3.500v4M17 5.500h4',
  usmiech: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17z|M8.500 14c.800 1.300 2 2 3.500 2s2.700-.700 3.500-2M9.200 9.700v.01M14.800 9.700v.01',
  gwiazda: 'M11.100 4a1 1 0 0 1 1.800 0l2 4.200 4.600.600a1 1 0 0 1 .600 1.700l-3.400 3.200.900 4.500a1 1 0 0 1-1.500 1.100L12 17.100l-4.100 2.200a1 1 0 0 1-1.500-1.100l.900-4.500-3.400-3.200a1 1 0 0 1 .600-1.700l4.600-.600z|',
  prezent: 'M5 11.500h14V18a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 18zM4.500 7.500h15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z|M12 7.500v13M12 7.500C10.500 4 6.500 2.800 6.500 5.300c0 1.600 2.500 2.200 5.500 2.200zM12 7.500c1.500-3.500 5.500-4.700 5.500-2.200 0 1.600-2.500 2.200-5.500 2.200z',
  etykieta: 'M5.500 4h5.700a2.500 2.500 0 0 1 1.800.700l6.700 6.700a2.500 2.500 0 0 1 0 3.500l-4.800 4.800a2.500 2.500 0 0 1-3.500 0l-6.700-6.700A2.500 2.500 0 0 1 4 11.200V5.500A1.500 1.500 0 0 1 5.500 4z|M8.300 8.300v.01',
  slash: 'M7 3.500h10A3.500 3.500 0 0 1 20.500 7v10a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 17V7A3.500 3.500 0 0 1 7 3.500z|M14 8l-4 8',
  oko: 'M2.800 12.800a1.500 1.500 0 0 1 0-1.600C4.700 8 8 5.500 12 5.500s7.300 2.500 9.200 5.700a1.500 1.500 0 0 1 0 1.600C19.300 16 16 18.500 12 18.500S4.700 16 2.800 12.800z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  kratka: 'M9.500 4l-2 16M16.500 4l-2 16M4.500 9h16M3.500 15h16',
  dalej: 'M9.500 6l6 6-6 6',
  wstecz: 'M14.500 6l-6 6 6 6',
  ptaszek: 'M5.500 12.500l4.300 4.300L18.500 8',
  lista: 'M9 6.500h11M9 12h11M9 17.500h7M4.500 6.500v.01M4.500 12v.01M4.500 17.500v.01',
  plus: 'M12 5.500v13M5.500 12h13',
  menu: 'M4.500 7h15M4.500 12h15M4.500 17h9',
  tort: 'M4 20v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7zM4 15.5c2 0 2 1.5 4 1.5s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M12 11V7.5M12 4v.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.100 3.100a4 4 0 0 0 5.700 5.700L12 17.700',
  kostka: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM8.500 8.500v.01M15.500 8.500v.01M12 12v.01M8.500 15.500v.01M15.500 15.500v.01',
  film: 'M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM10 9.200v5.600l4.800-2.800z',
  mapa: 'M9 5 3.500 7.500v12L9 17l6 2.500 5.500-2.500V5L15 7.500zM9 5v12M15 7.500v12',
  wykres: 'M4 20h16M6.500 16v-4M12 16V5M17.500 16V9',
  trofeum: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 4.500 3.700 4.500M16 6h3.500c0 3-1.500 4.500-3.700 4.500M12 14v4M8.500 20h7',
  mlotek: 'M13.500 5.500 18.500 10.500M11.500 7.500l5 5 3-3-5-5zM13 10 4.500 18.500',
  zegar: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 8v4.300l2.800 1.700',
  paleta: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
  wchodzi: 'M10 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3.500 19.500c0-3 2.700-5 6.500-5s6.500 2 6.500 5M19 8v6M16 11h6',
  siatka: 'M5 4.500h4.500v5H4.500V5zM14.500 4.500h5v5h-5zM4.500 14.500h5v5h-5zM14.500 14.500h5v5h-5z',
  wyjdz: 'M10 4H7a2.500 2.500 0 0 0-2.500 2.500v11A2.500 2.500 0 0 0 7 20h3M15.500 8l4 4-4 4M19 12h-9',
};
export function svg(vb, ...el) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
  for (const [t, a] of el) { const x = document.createElementNS(s.namespaceURI, t); for (const k in a) x.setAttribute(k, a[k]); s.append(x); }
  return s;
}
export const ico = (n, r = 20) => { const d = IKONY[n], s = svg('0 0 24 24', ['path', { d: d.replace('|', ''), fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]); for (const w of ['width', 'height']) s.setAttribute(w, `${r / 16}rem`); return s; };
const ZNAK = 'M126 114H194V398H126zM234 236A145 145 0 0 1 386 114A145 145 0 0 1 234 236zM386 398A145 145 0 0 1 234 276A145 145 0 0 1 386 398z';
export const znakBota = (nr = 0, duzy) => h('span', { klasa: `bot k${nr % 5}${duzy ? ' duzy' : ''}`, 'aria-hidden': 'true' }, svg('96 96 320 320', ['path', { d: ZNAK }]));

// To samo pytanie w ciągu 20 sekund nie idzie drugi raz do bota. Każda zmiana kasuje zapas.
const zapas = new Map();
export const zapomnijZapas = () => zapas.clear();
export function zZapasu(sciezka) {
  const z = zapas.get(sciezka);
  if (z && Date.now() - z.t < 20000) return z.p;
  const p = api(sciezka);
  zapas.set(sciezka, { t: Date.now(), p });
  p.catch(() => zapas.delete(sciezka));
  return p;
}
export async function api(sciezka, dane, opcje = {}) {
  if (dane !== undefined) zapas.clear();
  let r;
  try {
    r = await fetch(`/api/${sciezka}`, dane === undefined ? {} : { method: 'POST', headers: { 'Content-Type': opcje.typ ?? 'application/json' }, body: opcje.typ ? dane : JSON.stringify(dane) });
  } catch { throw new Error('Panel nie odpowiada. Sprawdź, czy bot jest uruchomiony'); }
  const d = await r.json().catch(() => ({}));
  if (dane !== undefined || r.status === 401) zapas.clear();
  if (r.status === 401 && stan.konto) { stan.konto = null; stan.niezapisane = false; stan.wygaslo(); }
  if (!r.ok) throw new Error(d.blad ?? 'Coś poszło nie tak');
  return d;
}
let zegar;
export function powiedz(t, zle) { kom.className = 'widac' + (zle ? ' zle' : ''); kom.textContent = t; clearTimeout(zegar); zegar = setTimeout(() => kom.classList.remove('widac'), zle ? 8000 : 3500); }
export async function zajety(btn, f) {
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  try { return await f(); } catch (e) { powiedz(e.message, true); } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
}
export const pole = (etykieta, wejscie, opis) => h('label', { klasa: 'pole' }, h('span', {}, etykieta), wejscie, opis && h('small', {}, opis));
export const wpis = (p) => h('input', { klasa: 'wpis', ...p });
export function przelacznik(nazwa, wl, zmiana) {
  const b = h('button', { type: 'button', klasa: 'prz', role: 'switch', 'aria-checked': String(wl), 'aria-label': nazwa, onclick: () => { const n = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(n)); zmiana(n); } });
  return b;
}
export function haslo(p) {
  const i = wpis({ type: 'password', ...p });
  const b = h('button', { type: 'button', onclick: () => { const w = i.type === 'password'; i.type = w ? 'text' : 'password'; b.textContent = w ? 'Ukryj' : 'Pokaż'; } }, 'Pokaż');
  return h('span', { klasa: 'haslo' }, i, b);
}
export async function mozna() {
  if (!stan.niezapisane) return true;
  const w = await zapytajZapis();
  if (w === 'zapisz') { await document.querySelector('[data-zapisz]')?.zapisz(); return !stan.niezapisane; }
  return w === 'porzuc';
}
// Rzadziej potrzebne ustawienia. Zostają otwarte, gdy ekran się przerysuje.
const otwarte = new Set(), otwartaCzesc = new Map();
let ekranTeraz = '';
export const zwinDodatki = (ekran) => { if (ekran && ekran === ekranTeraz) return; ekranTeraz = ekran ?? ekranTeraz; otwarte.clear(); otwartaCzesc.clear(); };
// Długi formularz podzielony na zakładki. Kropka pokazuje, gdzie trzeba jeszcze coś wybrać. czesci: [[nazwa, [elementy]]]
const pusteWybory = (e) => [...e.querySelectorAll('[data-trzeba]')].some((s) => !s.value);
export function czesci(klucz, lista, male) {
  const l = lista.map(([n, t]) => [n, t?.flat(3).filter(Boolean)]).filter(([, t]) => t?.length);
  const pasek = h('div', { klasa: male ? 'czesci-p male' : 'czesci-p szklo zakladki', role: 'tablist', 'aria-label': klucz });
  const karty = l.map(([, t], i) => { const k = h('div', { klasa: 'czesc', role: 'tabpanel' }, t); k.pokaz = () => ustaw(i); return k; });
  const kropki = () => karty.forEach((k, i) => pasek.children[i]?.classList.toggle('brakuje', pusteWybory(k)));
  function ustaw(i) {
    otwartaCzesc.set(klucz, i);
    karty.forEach((k, n) => { k.hidden = n !== i; });
    pasek.replaceChildren(...l.map(([n], x) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(x === i), onclick: () => { if (x === otwartaCzesc.get(klucz)) return; ustaw(x); pasek.children[x].focus({ preventScroll: true }); if (box.getBoundingClientRect().top < 0) scrollTo(0, 0); } }, x === i && pigulka(klucz, '.czesci-p'), h('span', {}, n))));
    kropki();
  }
  const box = h('div', { klasa: 'czesci', onchange: () => queueMicrotask(kropki) }, pasek, karty);
  ustaw(Math.min(otwartaCzesc.get(klucz) ?? 0, l.length - 1));
  return box;
}
// Po nieudanym zapisie otwiera zakładkę, w której czegoś brakuje.
export function pokazBrak(main) {
  const t = kom.textContent, nazwa = t.includes(':') && t.split(':')[0].toLowerCase(), ukryte = [...main.querySelectorAll('.czesc[hidden]')];
  const pole = (k) => [...k.querySelectorAll('label.pole>span,.wiersz>.n')].some((x) => x.textContent.toLowerCase().startsWith(nazwa));
  if (nazwa && [...main.querySelectorAll('.czesc:not([hidden])')].some(pole)) return;
  (nazwa && ukryte.find(pole) || (/kanał|rol|kategor/i.test(t) && ukryte.find(pusteWybory)))?.pokaz?.();
}
export function wiecej(nazwa, opis, ...tresc) {
  const e = h('details', { klasa: 'karta dodatki', ontoggle: () => (e.open ? otwarte.add(nazwa) : otwarte.delete(nazwa)) }, h('summary', {}, h('span', { klasa: 'n' }, h('span', { klasa: 'podpis' }, nazwa), opis && h('small', {}, opis)), ico('dalej', 18)), h('div', { klasa: 'dodatki-t' }, ...tresc));
  e.open = otwarte.has(nazwa);
  return e;
}
// Zaproszenie bota otwarte jeszcze raz dodaje mu brakujące uprawnienia.
export const brakPraw = (c, l) => l.length > 0 && h('div', { klasa: 'uwaga brak-praw' }, h('div', {}, h('b', {}, 'Bot potrzebuje więcej uprawnień'), h('small', {}, l.join(', '))),
  c.bot.zaproszenie && h('a', { klasa: 'cichy', href: `${c.bot.zaproszenie}&guild_id=${c.s.id}&disable_guild_select=true`, target: '_blank', rel: 'noopener noreferrer' }, 'Dodaj uprawnienia'));
document.addEventListener('komunikat', (e) => powiedz(e.detail));
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { const b = document.querySelector('[data-zapisz]:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } }
});

export const grupa = (n, ...d) => [n && h('h2', { klasa: 'podpis' }, n), h('div', { klasa: 'karta' }, ...d)].filter(Boolean);
// W wierszu z przełącznikiem można kliknąć gdziekolwiek.
// Wybór kanału, roli albo kategorii dostaje własne duże pole pod nazwą, żeby nie ginął wśród zwykłych opcji.
const ZNAKI = { kanal: '#', rola: '@', glos: 'glosnik', kategoria: 'lista' };
export const znakMiejsca = (r) => h('i', { klasa: 'znak-m', 'aria-hidden': 'true' }, ZNAKI[r].length > 1 ? ico(ZNAKI[r], 18) : ZNAKI[r]);
export const poleMiejsca = (s) => h('span', { klasa: 'pole-m' }, znakMiejsca(s.dataset.rodzaj), s);
export const wiersz = (n, kontrolka, opis) => (kontrolka?.dataset?.rodzaj ? h('div', { klasa: 'wiersz miejsce-w' }, h('span', { klasa: 'n' }, n, opis && h('small', {}, opis)), poleMiejsca(kontrolka)) : wierszZwykly(n, kontrolka, opis));
const wierszZwykly = (n, kontrolka, opis) => h('div', { klasa: 'wiersz', onclick: kontrolka?.classList?.contains('prz') ? (e) => { if (!e.target.closest('button,a,input,select')) kontrolka.click(); } : null }, h('span', { klasa: 'n' }, n, opis && h('small', {}, opis)), kontrolka);
export function wybierak(nazwa, wartosc, opcje, zmiana, rodzaj) { // opcje: [[wartość, napis, grupa]]
  rodzaj ??= opcje.some(([v, t]) => v && t[0] === '#') ? 'kanal' : opcje.some(([v, t]) => v && t[0] === '@') ? 'rola' : opcje.some((o) => o[2] !== undefined) ? 'glos' : null;
  const x = h('select', { 'aria-label': nazwa, 'data-rodzaj': rodzaj, 'data-trzeba': Boolean(rodzaj && opcje[0]?.[1].startsWith('Wybierz')), onchange: (e) => zmiana(opcje.find(([v]) => String(v) === e.target.value)[0]) }, opcje.map(([v, t, g]) => h('option', { value: String(v), 'data-g': g }, rodzaj && v ? t.replace(/^[#@]/, '') : t)));
  x.value = opcje.some(([v]) => String(v) === String(wartosc)) ? String(wartosc) : String(opcje[0]?.[0] ?? '');
  return x;
}
export const zListy = (l, znak = '', pusty = znak === '#' ? 'Wybierz kanał' : znak === '@' ? 'Wybierz rolę' : 'Wybierz') => [...(pusty === null ? [] : [['', pusty]]), ...l.map((o) => [o.id, znak + o.nazwa, o.grupa])];
// Kilka opcji widocznych od razu, każda z opisem. opcje: [[wartość, napis, opis]]
export function kafelki(nazwa, wartosc, opcje, zmiana) {
  const box = h('div', { klasa: 'kafelki', role: 'radiogroup', 'aria-label': nazwa });
  let teraz = wartosc;
  const rysuj = () => box.replaceChildren(...opcje.map(([v, t, opis]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === teraz), onclick: () => { if (v === teraz) return; teraz = v; rysuj(); zmiana(v); } }, v === teraz && pigulka(`kafelki ${nazwa}`, '.kafelki'), h('b', {}, t), opis && h('small', {}, opis))));
  rysuj();
  return box;
}

const KOLORY = [['Niebieski', '#7da2c8'], ['Biały', '#f2f3f5'], ['Fiolet', '#5865f2'], ['Zielony', '#4fae7b'], ['Piaskowy', '#dcb893'], ['Czerwony', '#d9635b']];
export function kolory(wartosc, zmiana) {
  const k = h('div', { klasa: 'kolory' });
  let teraz = wartosc;
  const rysuj = () => k.replaceChildren(...KOLORY.map(([n, c]) => h('button', { type: 'button', 'aria-label': n, 'aria-pressed': String(teraz.toLowerCase() === c), onclick: () => { teraz = c; zmiana(c); rysuj(); } }, h('span', { styl: { background: c } }))),
    h('button', { type: 'button', klasa: 'wlasny', 'aria-label': 'Własny kolor', title: 'Własny kolor', 'aria-pressed': String(!KOLORY.some(([, c]) => c === teraz.toLowerCase())), onclick: (e) => wybierzKolor(e.currentTarget, teraz, (v) => { teraz = v; zmiana(v); rysuj(); }) }, h('span', { styl: KOLORY.some(([, c]) => c === teraz.toLowerCase()) ? {} : { background: teraz } })));
  rysuj();
  return k;
}
// Wybór kilku pozycji: lista rozwijana i etykiety do usuwania.
export function wiele(nazwa, opcje, wybrane, zmiana) {
  const box = h('div', { klasa: 'wiele' });
  const rysuj = () => {
    const wolne = opcje.filter(([v]) => !wybrane.includes(v));
    const s = h('select', { 'aria-label': nazwa, klasa: 'wpis', onchange: (e) => { if (!e.target.value) return; wybrane.push(e.target.value); zmiana(wybrane); rysuj(); } }, h('option', { value: '' }, wolne.length ? ({ '#': 'Dodaj kanał', '@': 'Dodaj rolę' }[wolne[0][1][0]] ?? 'Dodaj') : 'Wszystko dodane'), wolne.map(([v, t, g]) => h('option', { value: v, 'data-g': g }, t)));
    podmien(box, h('div', { klasa: 'zetony' }, wybrane.map((v) => h('button', { type: 'button', klasa: 'zeton', 'aria-label': `Usuń ${opcje.find(([x]) => x === v)?.[1] ?? v}`, onclick: () => { wybrane.splice(wybrane.indexOf(v), 1); zmiana(wybrane); rysuj(); } }, opcje.find(([x]) => x === v)?.[1] ?? v, ' ×'))), s);
  };
  rysuj();
  return box;
}
export const zakladki = (nazwy, wybrana, zmiana, opis = 'Zakładki') => h('div', { klasa: 'zakladki szklo', role: 'tablist', 'aria-label': opis }, nazwy.map((n, i) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === wybrana), onclick: () => zmiana(i) }, i === wybrana && pigulka(opis, '.zakladki'), h('span', {}, n))));
export const data = (t) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const godzina = (t) => new Date(t).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
export function temu(t) {
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  return m < 1 ? 'teraz' : m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} godz.` : `${Math.round(m / 1440)} dni`;
}
const ODCIENIE = 5;
export const litera = (n) => h('span', { klasa: `litera o${[...String(n ?? '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % ODCIENIE}`, 'aria-hidden': 'true' }, [...String(n ?? '?')][0]?.toUpperCase() ?? '?');
export const pusto = (t) => h('div', { klasa: 'pusto' }, t);
// Pole daty w czasie lokalnym przeglądarki.

// Kanały serwera obok podglądu. Widać kilka najbliższych wybranego.
const goly = (n) => n.replace(/^#\s*/, '');
export function listaKanalow(kanal) {
  const l = miejsca.kanaly.map((x) => x.nazwa), i = l.indexOf(goly(kanal ?? ''));
  if (i < 0 && l.length < 2) return null;
  const od = Math.max(0, Math.min(i - 4, l.length - 12));
  return h('div', { klasa: 'dkanaly', 'aria-hidden': 'true' }, h('b', {}, 'Kanały'), l.slice(od, od + 12).map((n, k) => h('span', { klasa: od + k === i ? 'tu' : '' }, `# ${goly(n)}`)));
}
export function podglad({ bot, kanal, ping, tytul, tresc, kolor, obraz, obrazDol, miniatura, linki = [], stopka, dol, bezRamki, pelny, ozdoby: oz = {} }) {
  const zdj = obraz && h('img', { klasa: obrazDol ? 'dolny' : '', src: obraz, alt: 'Zdjęcie w wiadomości' });
  const swieci = (gdzie) => oz.pasek && (tytul ? [gdzie, 'oba'].includes(oz.gdzie ?? 'tytul') : gdzie === 'dol') && pasek(oz.pasek);
  if (oz.ikona && !miniatura) miniatura = litera(oz.serwer ?? 'S');
  const dopiski = [oz.stopka, stopka, oz.data && data(Date.now())].filter(Boolean);
  const srodek = pelny ?? (bezRamki ? h('div', { klasa: 'goly' }, tekst(tresc)) : h('div', { klasa: 'ramka', styl: { borderLeftColor: oz.bezKoloru ? 'transparent' : kolor } }, !obrazDol && zdj,
    h('div', { klasa: miniatura ? 'zminiatura' : '' }, h('div', {}, tytul && h('h3', { klasa: oz.duzy ? 'duzy' : '' }, tekst(tytulW(tytul, oz.litery))), swieci('tytul'), tresc && h('div', { klasa: 'tresc' }, tekst(tresc))), miniatura), swieci('dol'), obrazDol && zdj,
    linki.length > 0 && h('div', { klasa: 'przyciski' }, linki.map((l) => h('span', { klasa: 'dbtn s' }, l.emoji && znak(l.emoji), l.napis || 'Link', ' ↗'))), dol && [h('hr'), dol], dopiski.map((d) => h('div', { klasa: 'dmaly' }, tekst(d)))));
  return h('div', { klasa: 'discord' }, listaKanalow(kanal), h('header', {}, h('span', {}, kanal), h('span', {}, 'Podgląd')), h('div', { klasa: 'wiad' }, znakBota(0), h('div', {}, h('b', {}, bot), ' ', h('span', { klasa: 'znak' }, 'BOT'), ping && h('div', { styl: { marginTop: '4px' } }, h('span', { klasa: 'wzmianka' }, ping)), srodek)));
}
export function zdjecie(baza, slot, obecne, zmiana) { // wiersz z dodawaniem i usuwaniem zdjęcia
  const plik = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true, onchange: async (e) => {
    const p = e.target.files[0];
    if (!p) return;
    if (p.size > 8 * 1024 * 1024) return powiedz('Zdjęcie może mieć najwyżej 8 MB', true);
    try { powiedz('Wysyłanie zdjęcia'); zmiana((await api(`${baza}/zdjecie/${slot}`, p, { typ: 'application/octet-stream' })).zdjecie); powiedz('Zdjęcie dodane'); } catch (x) { powiedz(x.message, true); }
  } });
  const usun = h('button', { type: 'button', klasa: 'tekstowy zly', onclick: () => zajety(usun, async () => { await api(`${baza}/zdjecie/${slot}`, new Blob([]), { typ: 'application/octet-stream' }); zmiana(null); }) }, 'Usuń');
  return wiersz('Zdjęcie', h('div', { klasa: 'obok' }, obecne && usun, h('button', { type: 'button', klasa: 'tekstowy', onclick: () => wybierzBaner(baza, slot, zmiana) }, 'Gotowe'), h('button', { type: 'button', klasa: 'tekstowy', onclick: () => plik.click() }, obecne ? 'Zmień' : 'Dodaj'), plik), 'PNG, JPG, WEBP lub GIF, do 8 MB');
}
export const adresZdjecia = (baza, slot, plik) => (plik?.startsWith('gotowe-') ? `gotowe/${plik.slice(7)}` : plik ? `/api/${baza}/zdjecie/${slot}?v=${plik}` : null);

// Motyw panelu zapisuje się tylko w tej przeglądarce.
export const AKCENTY = [['Zielony', '#86dcb9', '#3fa883'], ['Biały', '#f2f4f5', '#8d9298'], ['Niebieski', '#9cc2ea', '#4a83bd'], ['Piaskowy', '#e6c9a4', '#a97f49'], ['Różowy', '#edb4c3', '#b9627b']];
export const motyw = { kolor: 0, swiatlo: true, gesto: false };
export function ustawMotyw(z = {}) {
  Object.assign(motyw, z);
  const [, a, t] = AKCENTY[motyw.kolor] ?? AKCENTY[0];
  const r = document.documentElement;
  r.style.setProperty('--zi', a); r.style.setProperty('--zc', t);
  r.dataset.swiatlo = String(motyw.swiatlo); r.dataset.gesto = String(motyw.gesto);
  try { localStorage.setItem('motyw', JSON.stringify(motyw)); } catch { /* prywatne okno */ }
}
try { ustawMotyw(JSON.parse(localStorage.getItem('motyw')) ?? {}); } catch { ustawMotyw(); }
