// Wspólne elementy strony.
import { tekst, wybierzBaner, znak } from './emotki.js';
import { pasek, wybierzKolor } from './ozdoby.js';
import { pigulka, podmien, potwierdz } from './ruch.js';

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
const IKONY = {
  blask: 'M3 12h4M17 12h4M12 6.500c.6 3.700 1.800 4.900 5.500 5.500-3.700.6-4.900 1.800-5.500 5.500-.6-3.700-1.800-4.900-5.500-5.500 3.700-.6 4.900-1.800 5.500-5.500z',
  usmiech: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 14.200c.8 1.300 2 2 3.500 2s2.700-.7 3.500-2M9 9.600v.1M15 9.600v.1',
  ptaszek: 'M5 12.5l4.5 4.5L19 7.5',
  dom: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', ticket: 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM14 6v12',
  czat: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', faq: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8v.1',
  tarcza: 'M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z', osoba: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 3.8-6 8-6s7.4 2 8 6', lista: 'M8 6h13M8 12h13M8 18h13M3.5 6v.01M3.5 12v.01M3.5 18v.01',
  suwak: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  glosnik: 'M4 10v4h4l6 4V6l-6 4zM17.5 9a4 4 0 0 1 0 6', gwiazda: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z', prezent: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0', etykieta: 'M3 12V4h8l10 10-8 8zM7.5 8.500v.01', slash: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM14 8l-4 8', oko: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', plus: 'M12 5v14M5 12h14', wyjdz: 'M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9', wstecz: 'M15 5l-7 7 7 7', menu: 'M4 7h16M4 12h16M4 17h16', kosz: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
};
export function svg(vb, ...el) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
  for (const [t, a] of el) { const x = document.createElementNS(s.namespaceURI, t); for (const k in a) x.setAttribute(k, a[k]); s.append(x); }
  return s;
}
export const ico = (n, r = 20) => { const s = svg('0 0 24 24', ['path', { d: IKONY[n], fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]); s.setAttribute('width', r); s.setAttribute('height', r); return s; };
const oko = (x) => ['rect', { x, y: 1, width: 5, height: 10, rx: 2.5, fill: '#111113' }];
export const znakBota = (nr = 0, duzy) => h('span', { klasa: `bot k${nr % 5}${duzy ? ' duzy' : ''}`, 'aria-hidden': 'true' }, svg('0 0 22 12', oko(3), oko(14)));

export async function api(sciezka, dane, opcje = {}) {
  let r;
  try {
    r = await fetch(`/api/${sciezka}`, dane === undefined ? {} : { method: 'POST', headers: { 'Content-Type': opcje.typ ?? 'application/json' }, body: opcje.typ ? dane : JSON.stringify(dane) });
  } catch { throw new Error('Panel nie odpowiada. Sprawdź, czy bot jest uruchomiony'); }
  const d = await r.json().catch(() => ({}));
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
export const mozna = async () => !stan.niezapisane || potwierdz('Masz niezapisane zmiany. Wyjść bez zapisywania?', 'Wyjdź', true);
document.addEventListener('komunikat', (e) => powiedz(e.detail));
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { const b = document.querySelector('[data-zapisz]:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } }
});

export const grupa = (n, ...d) => [n && h('h2', { klasa: 'podpis' }, n), h('div', { klasa: 'karta' }, ...d)].filter(Boolean);
export const wiersz = (n, kontrolka, opis) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, n, opis && h('small', {}, opis)), kontrolka);
export function wybierak(nazwa, wartosc, opcje, zmiana) { // opcje: [[wartość, napis]]
  const x = h('select', { 'aria-label': nazwa, onchange: (e) => zmiana(opcje.find(([v]) => String(v) === e.target.value)[0]) }, opcje.map(([v, t]) => h('option', { value: String(v) }, t)));
  x.value = opcje.some(([v]) => String(v) === String(wartosc)) ? String(wartosc) : String(opcje[0]?.[0] ?? '');
  return x;
}
export const zListy = (l, znak = '', pusty = 'Wybierz') => [...(pusty === null ? [] : [['', pusty]]), ...l.map((o) => [o.id, znak + o.nazwa])];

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
    const s = h('select', { 'aria-label': nazwa, klasa: 'wpis', onchange: (e) => { if (!e.target.value) return; wybrane.push(e.target.value); zmiana(wybrane); rysuj(); } }, h('option', { value: '' }, wolne.length ? 'Dodaj' : 'Wszystko dodane'), wolne.map(([v, t]) => h('option', { value: v }, t)));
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
export const doPola = (t) => { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export const zPola = (v) => (v ? new Date(v).getTime() : null);

export function podglad({ bot, kanal, ping, tytul, tresc, kolor, obraz, obrazDol, miniatura, linki = [], stopka, dol, bezRamki, pelny, ozdoby: oz = {} }) {
  const zdj = obraz && h('img', { klasa: obrazDol ? 'dolny' : '', src: obraz, alt: 'Zdjęcie w wiadomości' });
  const swieci = (gdzie) => oz.pasek && (tytul ? [gdzie, 'oba'].includes(oz.gdzie ?? 'tytul') : gdzie === 'dol') && pasek(oz.pasek);
  if (oz.ikona && !miniatura) miniatura = litera(oz.serwer ?? 'S');
  const dopiski = [oz.stopka, stopka, oz.data && data(Date.now())].filter(Boolean);
  const srodek = pelny ?? (bezRamki ? h('div', { klasa: 'goly' }, tekst(tresc)) : h('div', { klasa: 'ramka', styl: { borderLeftColor: oz.bezKoloru ? 'transparent' : kolor } }, !obrazDol && zdj,
    h('div', { klasa: miniatura ? 'zminiatura' : '' }, h('div', {}, tytul && h('h3', {}, tekst(tytul)), swieci('tytul'), tresc && h('div', { klasa: 'tresc' }, tekst(tresc))), miniatura), swieci('dol'), obrazDol && zdj,
    linki.length > 0 && h('div', { klasa: 'przyciski' }, linki.map((l) => h('span', { klasa: 'dbtn s' }, l.emoji && znak(l.emoji), l.napis || 'Link', ' ↗'))), dol && [h('hr'), dol], dopiski.map((d) => h('div', { klasa: 'dmaly' }, tekst(d)))));
  return h('div', { klasa: 'discord' }, h('header', {}, h('span', {}, kanal), h('span', {}, 'Podgląd')), h('div', { klasa: 'wiad' }, znakBota(0), h('div', {}, h('b', {}, bot), ' ', h('span', { klasa: 'znak' }, 'BOT'), ping && h('div', { styl: { marginTop: '4px' } }, h('span', { klasa: 'wzmianka' }, ping)), srodek)));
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
export const AKCENTY = [['Biały', '#ffffff', '#111113'], ['Niebieski', '#9cc2ea', '#0b1a2a'], ['Zielony', '#9fd8b4', '#0a2114'], ['Piaskowy', '#e6c9a4', '#24170a'], ['Różowy', '#edb4c3', '#2b0d16']];
export const motyw = { akcent: 0, tlo: 'fale', gesto: false };
export function ustawMotyw(z = {}) {
  Object.assign(motyw, z);
  const [, a, t] = AKCENTY[motyw.akcent] ?? AKCENTY[0];
  const r = document.documentElement;
  r.style.setProperty('--akc', a); r.style.setProperty('--akct', t);
  r.dataset.tlo = motyw.tlo; r.dataset.gesto = String(motyw.gesto);
  try { localStorage.setItem('motyw', JSON.stringify(motyw)); } catch { /* prywatne okno */ }
}
try { ustawMotyw(JSON.parse(localStorage.getItem('motyw')) ?? {}); } catch { ustawMotyw(); }
