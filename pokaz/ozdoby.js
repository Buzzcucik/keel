// Świecące paski, szablony, wybór koloru i daty. Wszystko w wyglądzie panelu, bez okienek przeglądarki.
import { h, ico } from './elementy.js';
import { dymek, okno } from './ruch.js';

export const PASKI = [['neon', 'Neon'], ['fala', 'Fala'], ['puls', 'Puls'], ['kropki', 'Kropki'], ['iskry', 'Iskry'], ['serca', 'Serca'], ['strzalki', 'Strzałki']];
export const BARWY = [['tecza', 'Tęcza', 'conic-gradient(#ff5d6c,#ffd45c,#6fe39b,#5aa9ff,#b79bff,#ff5d6c)'], ['bialy', 'Biały', '#e8edf7'], ['niebieski', 'Niebieski', '#4696ff'], ['fiolet', 'Fiolet', '#915fff'], ['zielony', 'Zielony', '#2ddc7d'], ['zloty', 'Złoty', '#ffb92d'], ['czerwony', 'Czerwony', '#ff4b50'], ['roz', 'Różowy', '#ff55a5']];
export const pasek = (p) => h('img', { klasa: 'pasek', src: `paski/${p}.gif`, alt: 'Świecący pasek' });
const LINIA = /^\s*-{3,}\s*([a-z]+)[ -]([a-z]+)\s*-{3,}\s*$/;
export function paskaZLinii(l) { const m = LINIA.exec(l); return m && PASKI.some(([s]) => s === m[1]) && BARWY.some(([k]) => k === m[2]) ? `${m[1]}-${m[2]}` : null; }

let ostatnia = 'fiolet';
export function wybierzPasek(wartosc, zmiana, brak = true) {
  if (wartosc) ostatnia = wartosc.split('-')[1];
  const lista = h('div', { klasa: 'paski' }), barwy = h('div', { klasa: 'kolory srodkowe' });
  const rysuj = () => {
    barwy.replaceChildren(...BARWY.map(([k, n, t]) => h('button', { type: 'button', 'aria-label': n, 'aria-pressed': String(k === ostatnia), onclick: () => { ostatnia = k; rysuj(); } }, h('span', { styl: { background: t } }))));
    lista.replaceChildren(...PASKI.map(([s, n]) => h('button', { type: 'button', 'aria-pressed': String(`${s}-${ostatnia}` === wartosc), onclick: () => { zamknij(); zmiana(`${s}-${ostatnia}`); } }, h('span', {}, n), pasek(`${s}-${ostatnia}`))));
  };
  rysuj();
  const zamknij = okno('Wybierz pasek', [barwy, lista], brak && h('button', { type: 'button', klasa: 'tekstowy', onclick: () => { zamknij(); zmiana(''); } }, 'Bez paska'));
}
export function polePaska(x, k, zmiana) {
  const rysuj = () => b.replaceChildren(x[k] ? pasek(x[k]) : 'Wybierz');
  const b = h('button', { type: 'button', klasa: 'tekstowy pole-paska', 'aria-label': 'Świecący pasek', onclick: () => wybierzPasek(x[k], (v) => { x[k] = v; rysuj(); zmiana(); }) });
  rysuj();
  return b;
}

// ---------- kolor ----------
const hsl = (o, s, l) => { const f = (n) => { const k = (n + o / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
export function wybierzKolor(przy, wartosc, zmiana) {
  const daj = (k) => { zmiana(k); zamknij(); };
  const kod = h('input', { klasa: 'wpis', value: wartosc, maxlength: 7, 'aria-label': 'Kod koloru', spellcheck: 'false', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); wpisany(); } } });
  const wpisany = () => { const v = kod.value.trim().replace(/^#?/, '#').toLowerCase(); if (/^#[0-9a-f]{6}$/.test(v)) daj(v); else kod.classList.add('zly'); };
  const siatka = h('div', { klasa: 'paleta' }, [.8, .68, .56, .44, .3].flatMap((l) => [0, 24, 42, 90, 145, 180, 205, 230, 262, 300, 335].map((o) => hsl(o, .82, l)).concat(hsl(220, .06, l + .12))).map((k) => h('button', { type: 'button', 'aria-label': k, 'aria-pressed': String(k === wartosc), styl: { background: k }, onclick: () => daj(k) })));
  const zamknij = dymek(przy, h('div', { klasa: 'wybor-koloru' }, siatka, h('div', { klasa: 'dwa' }, kod, h('button', { type: 'button', klasa: 'cichy', onclick: wpisany }, 'Użyj'))), 'Kolor');
}

// ---------- data ----------
const DNI = ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'];
const napisDaty = (t) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export function poleDaty(nazwa, x, k, zmiana) {
  const b = h('button', { type: 'button', klasa: 'tekstowy data', 'aria-label': nazwa, onclick: otworz }, napisDaty(x[k] ??= Date.now()));
  function otworz() {
    const d = new Date(x[k]);
    let rok = d.getFullYear(), mies = d.getMonth();
    const box = h('div', { klasa: 'kalendarz' });
    const ustaw = () => { x[k] = d.getTime(); b.textContent = napisDaty(x[k]); zmiana(); };
    const krok = (n) => { const m = new Date(rok, mies + n, 1); rok = m.getFullYear(); mies = m.getMonth(); rysuj(); };
    const kolumna = (n, ile, co, teraz, daj) => h('div', { klasa: 'godziny', role: 'listbox', 'aria-label': n }, Array.from({ length: ile }, (_, i) => i * co).map((v) => h('button', { type: 'button', role: 'option', 'aria-selected': String(v === teraz), onclick: (e) => { daj(v); ustaw(); e.currentTarget.parentElement.querySelector('[aria-selected=true]')?.setAttribute('aria-selected', 'false'); e.currentTarget.setAttribute('aria-selected', 'true'); } }, String(v).padStart(2, '0'))));
    function rysuj() {
      const od = new Date(rok, mies, 1 - (new Date(rok, mies, 1).getDay() + 6) % 7), dzis = new Date().toDateString();
      const kom = Array.from({ length: 42 }, (_, i) => new Date(od.getFullYear(), od.getMonth(), od.getDate() + i));
      box.replaceChildren(h('div', { klasa: 'miesiac' }, h('div', { klasa: 'naglowek' }, h('button', { type: 'button', klasa: 'nar', 'aria-label': 'Poprzedni miesiąc', onclick: () => krok(-1) }, '‹'), h('b', {}, new Date(rok, mies, 1).toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })), h('button', { type: 'button', klasa: 'nar', 'aria-label': 'Następny miesiąc', onclick: () => krok(1) }, '›')),
        h('div', { klasa: 'dni' }, DNI.map((n) => h('i', {}, n)), kom.map((c) => h('button', { type: 'button', klasa: `${c.getMonth() === mies ? '' : 'obcy'}${c.toDateString() === dzis ? ' dzis' : ''}`, 'aria-pressed': String(c.toDateString() === d.toDateString()), 'aria-label': c.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }), onclick: () => { d.setFullYear(c.getFullYear(), c.getMonth(), c.getDate()); rok = c.getFullYear(); mies = c.getMonth(); ustaw(); rysuj(); } }, c.getDate())))),
      kolumna('Godzina', 24, 1, d.getHours(), (v) => d.setHours(v, d.getMinutes(), 0, 0)), kolumna('Minuta', 12, 5, d.getMinutes(), (v) => d.setMinutes(v, 0, 0)));
      queueMicrotask(() => box.querySelectorAll('.godziny').forEach((g) => { const w = g.querySelector('[aria-selected=true]'); if (w) g.scrollTop = w.offsetTop - 90; }));
    }
    rysuj();
    dymek(b, box, nazwa);
  }
  return b;
}

// ---------- szablony ogłoszeń ----------
const p = (pasek_, x = {}) => ({ pasek: pasek_, gdzie: 'tytul', ikona: false, data: false, bezKoloru: false, stopka: '', ...x });
export const SZABLONY = [
  { nazwa: 'Aktualizacja', kolor: '#915fff', baner: 'zorza.gif', tytul: ':k_rakieta: Nowa aktualizacja', tresc: 'Hej! Mamy dla was sporo nowości. :k_ogien:\n\n### :k_nowe: Dodane\n- :k_tak: Pierwsza nowość\n- :k_tak: Druga nowość\n--- kropki fiolet ---\n### :k_zebatka: Poprawione\n- Pierwsza poprawka\n- Druga poprawka', ozdoby: p('neon-fiolet', { data: true }) },
  { nazwa: 'Wydarzenie', kolor: '#ffb92d', baner: 'neon.gif', tytul: ':k_impreza: Wydarzenie na serwerze', tresc: 'Zapraszamy wszystkich na wspólną zabawę!\n\n:k_kalendarz: **Kiedy:** sobota, 18:00\n:k_dom: **Gdzie:** kanał głosowy\n:k_prezent: **Nagrody:** ranga na miesiąc\n--- iskry zloty ---\nDo zobaczenia! :k_konfetti:', ozdoby: p('puls-zloty') },
  { nazwa: 'Promocja', kolor: '#ff55a5', baner: 'malina.webp', tytul: ':k_hot: Promocja w sklepie', tresc: 'Tylko przez weekend wszystko taniej! :k_moneta:\n\n:k_vip: Ranga VIP **-30%**\n:k_diament: Ranga Premium **-40%**\n--- strzalki roz ---\n:k_zegar: Promocja kończy się w niedzielę o 22:00', ozdoby: p('neon-roz') },
  { nazwa: 'Regulamin', kolor: '#4696ff', baner: 'granat.webp', tytul: ':k_tarcza: Regulamin', tresc: 'Będąc na serwerze, zgadzasz się na te zasady.\n\n**1.** Szanuj innych\n**2.** Nie spamuj i nie reklamuj\n**3.** Pisz na właściwych kanałach\n**4.** Nie podawaj nikomu haseł\n--- fala niebieski ---\n:k_mlotek: Za łamanie zasad grozi wyciszenie albo ban', ozdoby: p('neon-niebieski') },
  { nazwa: 'Rekrutacja', kolor: '#2ddc7d', baner: 'zielen.webp', tytul: ':k_lupa: Szukamy ekipy', tresc: 'Chcesz pomagać na serwerze? Dołącz do nas! :k_wspolpraca:\n\n### Czego oczekujemy\n- Aktywności i kultury\n- Mikrofonu\n--- kropki zielony ---\n:k_ticket: Zgłoś się przez ticket', ozdoby: p('puls-zielony') },
  { nazwa: 'Konserwacja', kolor: '#ff4b50', baner: 'kosmos.gif', tytul: ':k_zgloszenie: Przerwa techniczna', tresc: 'Serwer będzie chwilowo niedostępny. :k_laduje:\n\n:k_zegar: **Od:** 20:00\n:k_zegar: **Do:** około 21:00\n--- neon czerwony ---\nPrzepraszamy za utrudnienia. :k_serce:', ozdoby: p('neon-czerwony') },
];
export function wybierzSzablon(wybrany) {
  const zamknij = okno('Szablony', h('div', { klasa: 'banery szablony' }, SZABLONY.map((s) => h('button', { type: 'button', onclick: () => { zamknij(); wybrany(structuredClone(s)); } }, h('img', { src: `gotowe/${s.baner}`, alt: '' }), h('img', { klasa: 'pasek', src: `paski/${s.ozdoby.pasek}.gif`, alt: '' }), s.nazwa))));
}
