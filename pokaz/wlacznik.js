// Duży przełącznik funkcji: działa od razu, a ustawienia pod nim zwijają się, gdy funkcja jest wyłączona.
import { api, h, ico, powiedz, stan } from './elementy.js';

const modul = (c, id) => c.listy.moduly.find((m) => m.id === id);
const kropki = (c, id) => { for (const e of document.querySelectorAll(`[data-modul="${id}"]`)) { const wl = modul(c, id).wl; e.classList.toggle('t', wl); e.setAttribute('aria-label', wl ? 'włączone' : 'wyłączone'); } };
export const znakPlus = () => h('span', { klasa: 'znak-plus' }, stan.pakiet === 'wlasny' ? 'Brak' : 'Plus');
export const kropka = (c, id) => modul(c, id).plus ? znakPlus() : h('small', { klasa: `stan-k${modul(c, id).wl ? ' t' : ''}`, 'data-modul': id, 'aria-label': modul(c, id).wl ? 'włączone' : 'wyłączone' }, 'wył.');

// Włącza albo wyłącza funkcję. pokaz(wl) rysuje stan od razu, a po błędzie wraca do poprzedniego.
const wToku = new Set();
export async function ustawModul(c, id, wl, pokaz) {
  if (wToku.has(id)) return;
  wToku.add(id); pokaz(wl);
  try {
    const l = await api(`${c.baza}/moduly`, { id, wl });
    Object.assign(c.listy, l); kropki(c, id);
    powiedz(l.uwaga ?? `${wl ? 'Włączono' : 'Wyłączono'}: ${modul(c, id).nazwa}`, Boolean(l.uwaga));
  } catch (x) { pokaz(!wl); powiedz(x.message, true); }
  wToku.delete(id);
}
// zwin(true) chowa ustawienia. Bez tego argumentu przełącznik jest zwykłym wierszem listy.
export function wlacznik(c, id, { nazwa, opis, zwin, obok } = {}) {
  const m = modul(c, id);
  if (m.plus) return h('div', { klasa: 'wlacznik-w' }, h('div', { klasa: 'wlacznik-r' }, h('div', { klasa: 'wlacznik' }, h('span', { klasa: 'n' }, nazwa ?? m.nazwa, h('small', {}, opis ?? m.opis)), znakPlus()), obok));
  const slowo = h('span', { klasa: 'slowo', 'aria-hidden': 'true' });
  const b = h('button', { type: 'button', klasa: 'wlacznik', role: 'switch', 'aria-label': nazwa ?? m.nazwa, onclick: () => ustawModul(c, id, b.getAttribute('aria-checked') !== 'true', pokaz) },
    h('span', { klasa: 'n' }, nazwa ?? m.nazwa, (opis ?? m.opis) && h('small', {}, opis ?? m.opis)), slowo, h('span', { klasa: 'prz', 'aria-hidden': 'true' }));
  const mimo = zwin && h('button', { type: 'button', klasa: 'mimo', onclick: () => { zwin(false); mimo.hidden = true; } }, 'Pokaż ustawienia bez włączania');
  const pokaz = (wl) => { b.setAttribute('aria-checked', String(wl)); slowo.textContent = wl ? 'Włączone' : 'Wyłączone'; if (zwin) { zwin(!wl); mimo.hidden = wl; } };
  pokaz(m.wl);
  return h('div', { klasa: 'wlacznik-w' }, h('div', { klasa: 'wlacznik-r' }, b, obok), mimo);
}

// Przełącznik obok tytułu ekranu. Wyłączona funkcja pokazuje zamiast ustawień jedną kartę.
export function wlacznikEkranu(c, id, main) {
  const m = modul(c, id), slowo = h('span', { klasa: 'slowo', 'aria-hidden': 'true' });
  const ustaw = (wl) => ustawModul(c, id, wl, pokaz);
  const b = h('button', { type: 'button', klasa: 'wl-gora', role: 'switch', 'aria-label': m.nazwa, onclick: () => ustaw(b.getAttribute('aria-checked') !== 'true') }, slowo, h('span', { klasa: 'prz', 'aria-hidden': 'true' }));
  const mimo = h('button', { type: 'button', klasa: 'cichy mimo-g', onclick: () => { main.classList.remove('zwinieta'); karta.hidden = true; } }, 'Zobacz ustawienia');
  const karta = h('div', { klasa: 'karta pustka wylaczona' }, h('b', {}, 'Ta funkcja jest wyłączona'), h('div', { klasa: 'przyciski' }, h('button', { type: 'button', klasa: 'gl', onclick: () => ustaw(true) }, 'Włącz'), mimo));
  const pokaz = (wl) => { b.setAttribute('aria-checked', String(wl)); slowo.textContent = wl ? 'Włączone' : 'Wyłączone'; main.classList.toggle('zwinieta', !wl); karta.hidden = wl; };
  pokaz(m.wl);
  return [b, karta];
}

// Ekran funkcji, której nie ma w pakiecie Start.
export const zamkniete = () => h('div', { klasa: 'karta pola waski zamkniete' }, ico('klodka', 28), h('b', {}, stan.pakiet === 'wlasny' ? 'Tej funkcji nie ma w pakiecie' : 'Ta funkcja jest w pakiecie Plus'),
  h('p', {}, stan.pakiet === 'wlasny' ? (stan.konto?.wlasciciel ? 'Włączysz ją w Twoje boty, w zakładce Login i pakiet.' : 'Napisz do osoby, od której masz bota, a ją włączy.') : stan.konto?.wlasciciel ? 'Ten bot ma pakiet Start. Zmienisz to w Twoje boty.' : 'Masz pakiet Start. Napisz do osoby, od której masz bota, a włączy Ci Plus.'));
