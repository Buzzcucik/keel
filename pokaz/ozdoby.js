// Świecące paski, szablony, wybór koloru i daty. Wszystko w wyglądzie panelu, bez okienek przeglądarki.
import { h, ico } from './elementy.js';
import { tytulW } from './nazwy.js';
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

// ---------- gotowe style: zmieniają sam wygląd, tekst zostaje ----------
const p = (x = {}) => ({ pasek: '', gdzie: 'tytul', ikona: false, data: false, bezKoloru: false, stopka: '', litery: '', duzy: false, ...x });
const styl = (nazwa, kolor, x) => { const { ikona, data, stopka, ...ozdoby } = p(x); return { nazwa, kolor, ozdoby }; };
export const STYLE = [
  styl('Elegancki', '#3a3c43', { litery: 'pismo', duzy: true }),
  styl('Nowoczesny', '#e8edf7', { litery: 'gruby', duzy: true }),
  styl('Delikatny', '#9cc2ea', { litery: 'male', duzy: true }),
  styl('Świecący', '#915fff', { litery: 'gruby', duzy: true, pasek: 'neon-fiolet' }),
  styl('Złoty', '#ffb92d', { litery: 'pismo', duzy: true, pasek: 'puls-zloty' }),
  styl('Prosty', '#5865f2', {}),
];
const miniatura = (tytul, kolor, o) => h('span', { klasa: 'miniatura-w', styl: { borderLeftColor: kolor } }, h('span', {}, tytulW(tytul, o.litery)), o.pasek && pasek(o.pasek), h('i'), h('i'));
const bezEmotek = (t) => String(t ?? '').replace(/:\w{2,32}:\s*/g, '').trim();
export function wybierzStyl(x, wybrany) {
  const t = bezEmotek(x.tytul).slice(0, 24) || 'Tytuł';
  const zamknij = okno('Styl wiadomości', h('div', { klasa: 'banery' }, STYLE.map((s) => h('button', { type: 'button', onclick: () => { zamknij(); wybrany(structuredClone(s)); } }, miniatura(t, s.kolor, s.ozdoby), s.nazwa))));
}

// ---------- szablony ogłoszeń ----------
export const SZABLONY = [
  { nazwa: 'Regulamin elegancki', kolor: '#3a3c43', tytul: ':k_b_lista: REGULAMIN SERWERA', tresc: '- **Szanuj innych i nie obrażaj.**\n- **Nie używaj wulgarnych słów.**\n- **Nie spamuj i nie zaśmiecaj czatu.**\n- **Nie wysyłaj treści 18+.**\n- **Nie reklamuj innych serwerów.**\n- **Nie podawaj danych innych osób.**\n- **Nie oznaczaj administracji bez powodu.**\n- **Nie wykorzystuj błędów serwera.**\n\nBędąc na serwerze, akceptujesz te zasady. Za ich łamanie grozi kara.', ozdoby: p({ litery: 'pismo', duzy: true, stopka: '*Zarząd serwera*' }) },
  { nazwa: 'Regulamin z działami', kolor: '#e8edf7', tytul: ':k_b_tarcza: Regulamin serwera', tresc: 'Przeczytaj, zanim zaczniesz pisać.\n---\n### :k_b_czat: Czat\n- Szanuj innych i nie obrażaj\n- Nie spamuj i nie reklamuj\n- Pisz na właściwych kanałach\n---\n### :k_b_glos: Kanały głosowe\n- Nie krzycz i nie puszczaj głośnych dźwięków\n- Nie nagrywaj innych bez zgody\n---\n### :k_b_ticket: Tickety\n- Pisz konkretnie, w czym pomóc\n- Nie otwieraj kilku ticketów naraz\n---\n### :k_mlotek: Kary\nOstrzeżenie, potem wyciszenie, na końcu ban.', ozdoby: p({ litery: 'gruby', duzy: true }) },
  { nazwa: 'Regulamin krótki', kolor: '#9cc2ea', tytul: 'Zasady serwera', tresc: '**1.** Szanuj innych\n**2.** Nie spamuj i nie reklamuj\n**3.** Pisz na właściwych kanałach\n**4.** Nie podawaj nikomu haseł\n\n> Coś się dzieje? Otwórz ticket.', ozdoby: p({ litery: 'male', duzy: true }) },
  { nazwa: 'Ogłoszenie', kolor: '#e8edf7', tytul: ':k_b_megafon: Ważne ogłoszenie', tresc: 'Napisz w jednym zdaniu, co się zmienia.\n\n### Co to znaczy dla Ciebie\n- Pierwsza rzecz\n- Druga rzecz\n\n> Masz pytania? Otwórz ticket.', ozdoby: p({ litery: 'gruby', duzy: true, data: true }) },
  { nazwa: 'Aktualizacja', kolor: '#915fff', baner: 'zorza.gif', tytul: ':k_rakieta: Nowa aktualizacja', tresc: 'Hej! Mamy dla was kilka nowości.\n\n### :k_b_plus: Dodane\n- Pierwsza nowość\n- Druga nowość\n---\n### :k_b_ustawienia: Poprawione\n- Pierwsza poprawka\n- Druga poprawka', ozdoby: p({ litery: 'gruby', duzy: true, data: true }) },
  { nazwa: 'Wydarzenie', kolor: '#ffb92d', baner: 'neon.gif', tytul: ':k_impreza: Wydarzenie na serwerze', tresc: 'Zapraszamy wszystkich na wspólną zabawę!\n\n:k_b_kalendarz: **Kiedy:** sobota, 18:00\n:k_b_dom: **Gdzie:** kanał głosowy\n:k_b_prezent: **Nagrody:** ranga na miesiąc\n\nDo zobaczenia!', ozdoby: p({ litery: 'pismo', duzy: true, pasek: 'puls-zloty' }) },
  { nazwa: 'Promocja', kolor: '#ff55a5', baner: 'malina.webp', tytul: ':k_hot: Promocja w sklepie', tresc: 'Tylko przez weekend wszystko taniej!\n\n:k_vip: Ranga VIP **-30%**\n:k_diament: Ranga Premium **-40%**\n---\n:k_b_zegar: Koniec promocji: niedziela, 22:00', ozdoby: p({ litery: 'gruby', duzy: true, pasek: 'neon-roz' }) },
  { nazwa: 'Rekrutacja', kolor: '#2ddc7d', baner: 'zielen.webp', tytul: ':k_b_osoby: Szukamy ekipy', tresc: 'Chcesz pomagać na serwerze? Dołącz do nas!\n\n### Czego oczekujemy\n- Aktywności i kultury\n- Działającego mikrofonu\n\n> Zgłoś się przez ticket.', ozdoby: p({ litery: 'gruby', duzy: true }) },
  { nazwa: 'Przerwa techniczna', kolor: '#ff4b50', tytul: ':k_zgloszenie: Przerwa techniczna', tresc: 'Serwer będzie chwilowo niedostępny.\n\n:k_b_zegar: **Od:** 20:00\n:k_b_zegar: **Do:** około 21:00\n\nPrzepraszamy za utrudnienia.', ozdoby: p({ litery: 'gruby', duzy: true, data: true }) },
];
export function wybierzSzablon(wybrany) {
  const zamknij = okno('Szablony', h('div', { klasa: 'banery szablony' }, SZABLONY.map((s) => h('button', { type: 'button', onclick: () => { zamknij(); wybrany(structuredClone(s)); } }, s.baner ? h('img', { src: `gotowe/${s.baner}`, alt: '' }) : miniatura(bezEmotek(s.tytul), s.kolor, s.ozdoby), s.nazwa))));
}
