// Asystent AI: klucz z instrukcją, informacje o serwerze i próbna rozmowa.
import { api, czesci, grupa, h, haslo, ico, pole, powiedz, stan, wiele, wiersz, wpis, wybierak, zajety, zListy } from './elementy.js';
import { podmien, potwierdz } from './ruch.js';

const strona = (adres, t) => h('a', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, t);
// Podpowiedzi, o czym warto napisać. Pierwsze pole to tytuł, drugie to przykład w pustym polu.
const TEMATY = [
  ['O serwerze', 'Na przykład: Serwer survival dla graczy od 12 lat. Gramy na wersji 1.21, start w każdy piątek o 18.'],
  ['Jak dołączyć do gry', 'Na przykład: Adres to play.twojserwer.pl. Wejdziesz z Javy i z telefonu.'],
  ['Regulamin i kary', 'Na przykład: Za spam wyciszenie na godzinę. Za cheaty ban na stałe. Odwołanie piszesz w tickecie.'],
  ['Sklep i płatności', 'Na przykład: VIP kosztuje 20 zł na miesiąc. Płacisz BLIKIEM na stronie sklepu. Ranga wchodzi do 10 minut.'],
  ['Rekrutacja', 'Na przykład: Szukamy moderatorów od 16 lat. Podanie składasz na kanale rekrutacja.'],
  ['Częste problemy', 'Na przykład: Gdy nie widzisz kanałów, przejdź weryfikację na kanale witaj.'],
];

export async function asystentWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/asystent`), u = d.ustawienia, otwarta = -1;
  const rozmowa = [];
  const przyjmij = (x) => { d = x; u = d.ustawienia; otwarta = -1; rysuj(); return x; };
  const zmiana = naglowek(main, 'Asystent AI', async () => przyjmij(await api(`${c.baza}/asystent`, { ustawienia: { ...u, wiedza: u.wiedza.filter((n) => n.tresc.trim()) } })));
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Wypróbuj' });
  main.append(h('div', { klasa: 'kolumny' }, lewa, prawa));
  const zapisane = async () => !stan.niezapisane || Boolean(await main.zapisz());

  // ---------- klucz ----------
  function klucz() {
    if (d.klucz) {
      const b = h('button', { klasa: 'tekstowy zly', onclick: async () => { if (await zapisane() && await potwierdz('AI przestanie odpowiadać w ticketach. Odłączyć klucz?', 'Odłącz', true)) zajety(b, async () => { przyjmij(await api(`${c.baza}/asystent/klucz`, { klucz: '' })); powiedz('Klucz odłączony'); }); } }, 'Odłącz');
      return [d.blad && h('div', { klasa: 'uwaga' }, `${d.blad}.`), h('div', { klasa: 'karta' }, wiersz('Klucz podłączony', b, `Dzisiaj AI odpowiedziało ${d.dzis} z ${u.limit} razy`),
        !d.tickety && wiersz('Tickety nie są jeszcze gotowe', h('a', { klasa: 'cichy', href: `${location.hash.replace(/\/[^/]*$/, '')}/tickety` }, 'Ustaw tickety'), 'Bez nich AI nie ma gdzie odpowiadać'))];
    }
    const btn = h('button', { klasa: 'gl' }, 'Podłącz');
    return [h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); zajety(btn, async () => { if (!await zapisane()) return; przyjmij(await api(`${c.baza}/asystent/klucz`, Object.fromEntries(new FormData(e.target)))); powiedz('Klucz działa'); }); } },
      h('b', {}, 'Podłącz swój klucz, zajmie to około 3 minut'),
      h('ol', { klasa: 'kroki' }, h('li', {}, 'Wejdź na ', strona('https://console.groq.com/keys', 'stronę Groq'), ' i załóż konto. Trzeba mieć 18 lat. Karta nie jest potrzebna.'),
        h('li', {}, 'Kliknij ', h('b', {}, 'Create API Key'), ' i wpisz nazwę, na przykład Keel.'),
        h('li', {}, 'Skopiuj klucz od razu, bo Groq pokaże go tylko raz. Zaczyna się od gsk_.'),
        h('li', {}, 'Wklej go niżej i kliknij Podłącz. Nie wysyłaj go nikomu.')),
      pole('Klucz', haslo({ name: 'klucz', required: true, autocomplete: 'off', placeholder: 'gsk_...' }), 'Po zapisaniu nie będzie widoczny'), h('div', {}, btn)),
    h('p', { klasa: 'maly' }, 'Darmowe konto ma dzienny limit, zwykle 100 odpowiedzi na każdy z dwóch modeli. AI dostaje treść ticketu i informacje, które tu wpiszesz. Trafiają one do firmy Groq w USA, więc powiedz o tym osobom na serwerze.')];
  }

  // ---------- co AI wie ----------
  function notatka(n, i) {
    const tytul = wpis({ value: n.tytul, maxlength: 80, 'aria-label': 'Tytuł', oninput: (e) => { n.tytul = e.target.value; zmiana(); } });
    const tresc = h('textarea', { klasa: 'wpis', rows: 6, maxlength: 4000, value: n.tresc, placeholder: TEMATY.find(([t]) => t === n.tytul)?.[1] ?? 'Napisz tak, jak wytłumaczysz to nowej osobie', oninput: (e) => { n.tresc = e.target.value; zmiana(); } });
    return i === otwarta ? h('div', { klasa: 'pola notatka-ai' }, pole('Tytuł', tytul), pole('Co AI ma wiedzieć', tresc), h('div', { klasa: 'przyciski' }, h('button', { type: 'button', klasa: 'cichy', onclick: () => { otwarta = -1; rysuj(); } }, 'Zwiń'),
      h('button', { type: 'button', klasa: 'tekstowy zly', onclick: async () => { if (n.tresc.trim() && !await potwierdz(`Usunąć „${n.tytul}”?`, 'Usuń', true)) return; u.wiedza.splice(i, 1); otwarta = -1; zmiana(); rysuj(); } }, 'Usuń')))
      : wiersz(n.tytul || 'Bez tytułu', h('button', { type: 'button', klasa: 'cichy', 'aria-label': `Zmień ${n.tytul}`, onclick: () => { otwarta = i; rysuj(); lewa.querySelector('.notatka-ai textarea')?.focus(); } }, 'Zmień'), n.tresc.trim() ? n.tresc.trim().slice(0, 90) : 'Jeszcze puste');
  }
  function wiedza() {
    const wolne = TEMATY.filter(([t]) => !u.wiedza.some((n) => n.tytul === t));
    const dodaj = (t) => { if (u.wiedza.length >= 30) return powiedz('Najwyżej 30 informacji', true); u.wiedza.push({ tytul: t, tresc: '' }); otwarta = u.wiedza.length - 1; zmiana(); rysuj(); lewa.querySelector(t ? '.notatka-ai textarea' : '.notatka-ai input')?.focus(); };
    const polecane = d.kanaly.filter((k) => k.polecany && !u.kanaly.includes(k.id)).slice(0, 8 - u.kanaly.length);
    const czytaj = h('button', { type: 'button', klasa: 'cichy', onclick: () => zajety(czytaj, async () => { if (!await zapisane()) return; przyjmij(await api(`${c.baza}/asystent/czytaj`, {})); powiedz('AI zna najnowsze wiadomości'); }) }, 'Przeczytaj teraz');
    return [...grupa('Twoje informacje', u.wiedza.map(notatka), h('div', { klasa: 'tematy-ai' }, wolne.map(([t]) => h('button', { type: 'button', klasa: 'zeton', onclick: () => dodaj(t) }, ico('plus', 15), t)), h('button', { type: 'button', klasa: 'zeton', onclick: () => dodaj('') }, ico('plus', 15), 'Inne'))),
      ...grupa('Kanały do przeczytania', h('div', { klasa: 'kanaly-ai' }, h('p', { klasa: 'maly' }, 'AI przeczyta z nich ostatnie wiadomości, na przykład regulamin. Działa tylko z kanałami, które widzi każdy.'),
        polecane.length > 0 && h('div', {}, h('button', { type: 'button', klasa: 'cichy', onclick: () => { u.kanaly.push(...polecane.map((k) => k.id)); zmiana(); rysuj(); } }, `Dodaj polecane: ${polecane.map((k) => `#${k.nazwa}`).join(', ')}`)),
        wiele('Kanały', zListy(d.kanaly, '#', null), u.kanaly, () => zmiana())),
      d.wie.kanaly.map((k) => wiersz(`#${k.nazwa}`, h('span', { klasa: 'w' }, k.znaki ? `${k.znaki} znaków` : 'pusty'))), u.kanaly.length > 0 && wiersz('Odświeżanie', czytaj, 'Bot robi to sam co 6 godzin')),
      h('p', { klasa: 'maly' }, d.wie.pytania ? `AI zna też wszystkie Częste pytania, teraz ${d.wie.pytania}.` : 'AI korzysta też z zakładki Częste pytania, gdy coś tam dodasz.')];
  }
  const ustawienia = () => grupa(null, wiersz('Sposób pisania', wybierak('Sposób pisania', u.styl, [['zwykly', 'Zwyczajnie'], ['luzny', 'Na luzie'], ['oficjalny', 'Oficjalnie']], (v) => { u.styl = v; zmiana(); })),
    wiersz('Odpowiedzi w jednym tickecie', wybierak('Odpowiedzi w jednym tickecie', u.naTicket, [...new Set([1, 3, 5, 10, 20, u.naTicket])].sort((a, b) => a - b).map((n) => [n, String(n)]), (v) => { u.naTicket = v; zmiana(); }), 'Potem czeka na ekipę'),
    wiersz('Odpowiedzi na dobę', wybierak('Odpowiedzi na dobę', u.limit, [...new Set([20, 50, 80, 150, 300, 1000, u.limit])].sort((a, b) => a - b).map((n) => [n, String(n)]), (v) => { u.limit = v; zmiana(); }), 'Na cały serwer, razem z próbami w panelu'),
    wiersz('Kiedy AI milknie', null, 'Gdy ktoś z ekipy napisze albo przejmie ticket, gdy osoba kliknie „Wolę człowieka” i gdy AI nie zna odpowiedzi.'),
    wiersz('Czego nie umie', null, 'Nie zmienia nic na serwerze, nie daje ról i nikogo nie karze. Tylko pisze.'));

  // ---------- próba ----------
  function proba() {
    const lista = h('div', { klasa: 'czat-ai', 'aria-live': 'polite' }, rozmowa.length ? rozmowa.map((m) => h('div', { klasa: m.ja ? 'ja' : `ai${m.wie === false ? ' nie' : ''}` }, m.t)) : h('p', { klasa: 'pusto' }, d.klucz ? 'Zadaj pytanie tak, jak zrobi to osoba z serwera.' : 'Podłącz klucz, a potem wypróbujesz tu AI.'));
    const pytanie = wpis({ name: 'p', maxlength: 500, required: true, minlength: 2, disabled: !d.klucz, autocomplete: 'off', placeholder: 'Na przykład: jak dołączyć do serwera?', 'aria-label': 'Pytanie' });
    const btn = h('button', { klasa: 'gl', disabled: !d.klucz }, 'Zapytaj');
    podmien(prawa, h('div', { klasa: 'discord proba-ai' }, h('header', {}, h('span', {}, 'Wypróbuj'), h('span', {}, 'Nikt tego nie zobaczy')), lista,
      h('form', { onsubmit: (e) => { e.preventDefault(); const t = pytanie.value.trim(); if (t) zajety(btn, async () => {
        if (!await zapisane()) return;
        const x = await api(`${c.baza}/asystent/proba`, { pytanie: t });
        rozmowa.push({ ja: true, t }, { t: x.odpowiedz, wie: x.wie }); d.dzis = x.dzis;
        proba(); prawa.querySelector('input')?.focus();
      }); } }, pytanie, btn),
      rozmowa.at(-1)?.wie === false && h('p', { klasa: 'maly' }, 'AI tego nie wie. Dopisz odpowiedź w „Co AI wie” i zapytaj jeszcze raz.')));
    lista.scrollTop = lista.scrollHeight;
  }
  function rysuj() {
    podmien(lewa, czesci('Asystent AI', [['Klucz', klucz()], ['Co AI wie', wiedza()], ['Zachowanie', ustawienia()]]));
    proba();
  }
  rysuj();
}
