// Ekrany: własne kanały głosowe, liczniki i logi serwera.
import { brakPraw, czesci, wiecej, api, grupa, h, haslo, ico, kolory, litera, podglad, pole, powiedz, przelacznik, pusto, stan, wiele, wiersz, wpis, wybierak, zListy, zajety } from './elementy.js';
import { podmien, potwierdz } from './ruch.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const kolumny = (main) => { const a = h('div', { klasa: 'lewa' }), b = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' }); main.append(h('div', { klasa: 'kolumny' }, a, b)); return [a, b]; };
const serwer = (c, ...d) => h('div', { klasa: 'dserwer' }, h('header', {}, h('span', {}, c.s.nazwa), h('span', {}, 'Podgląd')), ...d);
const kanal = (n, klasa = '', ikona = 'glos') => h('div', { klasa: `dkan ${klasa}` }, ico(ikona, 18), h('span', {}, n));

export async function glosoweWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/glosowe`), u = d.ustawienia;
  const przyjmij = (x) => { if (x.listy) Object.assign(c.listy, x.listy); d = x; u = d.ustawienia; rysuj(); return x; };
  const zmianaN = naglowek(main, 'Własne kanały głosowe', async () => przyjmij(await api(`${c.baza}/glosowe`, { ustawienia: u })));
  const [lewa, prawa] = kolumny(main);
  const zmiana = () => { zmianaN(); pokaz(); };
  const pokaz = () => {
    const we = c.listy.glosowe.find((k) => k.id === u.wejscie)?.nazwa ?? '➕・Stwórz kanał', n = (o) => (u.nazwa || '{osoba}').replaceAll('{osoba}', o);
    prawa.replaceChildren(serwer(c, h('div', { klasa: 'dkat' }, '🔊 Kanały głosowe'), kanal(we), kanal(n('Ala'), 'zmieniony'), h('div', { klasa: 'dosoba' }, h('i', {}, 'A'), 'Ala'), h('div', { klasa: 'dosoba' }, h('i', {}, 'K'), 'Kuba'), kanal(n('Jan'), 'zmieniony'), h('div', { klasa: 'dosoba' }, h('i', {}, 'J'), 'Jan')));
  };
  function rysuj() {
    const zrob = h('button', { klasa: 'gl', onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz('Bot doda kategorię „Kanały głosowe” i kanał „Stwórz kanał”. Dodać?', 'Dodaj')) zajety(zrob, async () => { przyjmij(await api(`${c.baza}/glosowe/utworz`, {})); powiedz('Gotowe. Wejdź na kanał i sprawdź'); }); } }, 'Dodaj kanał wejściowy');
    podmien(lewa, brakPraw(c, d.brak) || '',
      !u.wejscie ? h('div', { klasa: 'karta pola' }, h('p', {}, 'Ktoś wchodzi na jeden kanał i od razu dostaje własny. Sam ustawia nazwę, limit i kto może wejść.'), h('div', {}, zrob)) : '',
      ...grupa(null, wiersz('Kanał wejściowy', wybierak('Kanał wejściowy', u.wejscie, zListy(c.listy.glosowe, '', 'Brak'), (v) => { u.wejscie = v; zmiana(); }), 'Wejście tutaj tworzy nowy kanał'),
        wiersz('Limit osób', wybierak('Limit osób', u.limit, [0, 2, 3, 4, 5, 6, 8, 10, 15, 20, 50, 99].map((n) => [n, n ? String(n) : 'Bez limitu']), (v) => { u.limit = v; zmiana(); }), 'Właściciel może go potem zmienić'),
        wiersz('Zajęte teraz', h('span', { klasa: 'w' }, String(d.teraz)))),
      h('div', { klasa: 'karta pola' }, pole('Nazwa nowego kanału', wpis({ value: u.nazwa, maxlength: 80, oninput: (e) => { u.nazwa = e.target.value; zmiana(); } }), 'W miejscu {osoba} pojawi się nazwa właściciela')));
    pokaz();
  }
  rysuj();
}

export async function licznikiWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/liczniki`), l = d.liczniki;
  const zmianaN = naglowek(main, 'Liczniki', async () => {
    const usuwane = d.liczniki0.filter((x) => !l.some((y) => y.id === x.id)).length;
    if (usuwane && !(await potwierdz(`Znikną kanały z licznikami: ${usuwane}. Zapisać?`, 'Zapisz', true))) throw new Error('Nie zapisano');
    przyjmij(await api(`${c.baza}/liczniki`, { liczniki: l })); return d;
  });
  const przyjmij = (x) => { d = x; d.liczniki0 = structuredClone(x.liczniki); l = x.liczniki; rysuj(); };
  const [lewa, prawa] = kolumny(main);
  const LICZBY = { osoby: '128', online: '34', glosowe: '6', boosty: '7', role: '12', kanaly: '25', tickety: '2' };
  const pokaz = () => prawa.replaceChildren(serwer(c, ...(l.length ? l.map((x) => kanal(x.nazwa.replaceAll('{liczba}', LICZBY[x.typ]), 'zmieniony', 'klodka')) : [h('div', { klasa: 'pusto' }, 'Dodaj licznik')]), h('div', { klasa: 'dkat' }, 'Społeczność'), kanal('ogólny', '', 'kratka')));
  const zmiana = () => { zmianaN(); pokaz(); };
  function rysuj() {
    const wolne = d.typy.filter(([t]) => !l.some((x) => x.typ === t));
    podmien(lewa, podpis('Dodaj'), h('div', { klasa: 'zetony zestawy' }, wolne.map(([typ, n, nazwa]) => h('button', { type: 'button', klasa: 'zeton', disabled: l.length >= 6, onclick: () => { l.push({ typ, nazwa }); rysuj(); zmiana(); } }, n))),
      podpis('Twoje liczniki'), h('div', { klasa: 'karta' }, l.length ? l.map((x, i) => h('div', { klasa: 'kanal-rzad' }, wpis({ value: x.nazwa, maxlength: 80, 'aria-label': `Napis: ${d.typy.find(([t]) => t === x.typ)[1]}`, oninput: (e) => { x.nazwa = e.target.value; zmiana(); } }), h('button', { type: 'button', klasa: 'tekstowy zly', 'aria-label': `Usuń ${x.nazwa}`, onclick: () => { l.splice(i, 1); rysuj(); zmiana(); } }, 'Usuń'))) : pusto('Nie masz jeszcze liczników')),
      h('p', { klasa: 'maly odstep' }, 'Po zapisaniu bot zrobi kanały na górze listy. Liczby odświeżają się co 10 minut, bo częściej nie pozwala Discord. Zostaw {liczba} w napisie.'));
    pokaz();
  }
  przyjmij(d);
}

export async function pelneLogiWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/pelne-logi`), u = d.ustawienia;
  const przyjmij = (x) => { if (x.listy) Object.assign(c.listy, x.listy); d = x; u = d.ustawienia; rysuj(); return x; };
  const zmianaN = naglowek(main, 'Logi serwera', async () => przyjmij(await api(`${c.baza}/pelne-logi`, { ustawienia: u })));
  const [lewa, prawa] = kolumny(main);
  const PRZYKLADY = { wiadomosci: ['🗑️ Usunięta wiadomość', '@Kuba na #ogólny', 'kup tanio na mojej stronie'], osoby: ['📥 Dołącza', '@Ala, konto założone 2 lata temu'], role: ['🏷️ Zmiana ról', '@Ala, dodano: @Gracz', null, 'Zrobił to @Jan'], kanaly: ['✏️ Zmieniony kanał', 'Nazwa: czat → ogólny', null, 'Zrobił to @Jan'], kary: ['🔨 Ban', '@Spamer, powód: reklama', null, 'Zrobił to @Jan'], glos: ['🔊 Kanał głosowy', '@Kuba wchodzi na Publiczny 1'] };
  const pokaz = () => { const w = d.rodzaje.filter(([id]) => u.co[id]); prawa.replaceChildren(h('div', { klasa: 'discord' }, h('header', {}, h('span', {}, `# ${c.listy.kanaly.find((k) => k.id === u.kanal)?.nazwa ?? 'logi-serwera'}`), h('span', {}, 'Podgląd')), h('div', { klasa: 'dlogi' }, w.length ? w.map(([id]) => { const [t, o, q, k] = PRZYKLADY[id]; return h('div', {}, h('b', {}, t), h('span', {}, o), q && h('q', {}, q), k && h('span', {}, k)); }) : pusto('Wybierz, co zapisywać')))); };
  const zmiana = () => { zmianaN(); pokaz(); };
  function rysuj() {
    const zrob = h('button', { klasa: 'gl', onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz('Bot doda kanał „logi-serwera”, który widzi tylko obsługa. Dodać?', 'Dodaj')) zajety(zrob, async () => { przyjmij(await api(`${c.baza}/pelne-logi/utworz`, {})); powiedz('Gotowe'); }); } }, 'Dodaj prywatny kanał');
    podmien(lewa, brakPraw(c, d.brak) || '', d.widoczne ? h('div', { klasa: 'uwaga' }, 'Ten kanał widzi każdy. Usunięte wiadomości też będą tam widoczne, lepiej wybierz prywatny.') : '',
      !u.kanal ? h('div', { klasa: 'karta pola' }, h('p', {}, 'Bot zapisze, co się dzieje na serwerze, żeby nic Ci nie umknęło.'), h('div', {}, zrob)) : '',
      czesci('Logi', [['Gdzie', [...grupa(null, wiersz('Kanał logów', wybierak('Kanał logów', u.kanal, zListy(c.listy.kanaly, '#', 'Brak'), (v) => { u.kanal = v; zmiana(); }), 'Najlepiej taki, który widzi tylko obsługa')),
        podpis('Pomijane kanały'), h('div', { klasa: 'karta pola' }, wiele('Pomijane kanały', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana), h('span', { klasa: 'maly' }, 'Rozmów z ticketów bot tu nie zapisuje. Treść zna tylko z 50 ostatnich wiadomości na kanale, najwyżej sprzed 6 godzin.'))]],
      ['Co zapisywać', [...grupa(null, ...d.rodzaje.map(([id, n, o]) => wiersz(n, przelacznik(n, u.co[id], (v) => { u.co[id] = v; zmiana(); }), o)))]]]));
    pokaz();
  }
  rysuj();
}

export async function tablicaWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/tablica`), u = d.ustawienia;
  const zmianaN = naglowek(main, 'Tablica', async () => { d = await api(`${c.baza}/tablica`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const [lewa, prawa] = kolumny(main);
  const pokaz = () => prawa.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: `# ${c.listy.kanaly.find((k) => k.id === u.kanal)?.nazwa ?? 'tablica'}`, kolor: '#f5b642', tytul: `${u.emotka} ${u.ile}`, tresc: '**Ala** na #ogólny\nWłaśnie wbiłam ostatni poziom, nie wierzę!', miniatura: litera('Ala'), linki: [{ napis: 'Zobacz wiadomość' }] }));
  const zmiana = () => { zmianaN(); pokaz(); };
  function rysuj() {
    podmien(lewa, ...grupa(null, wiersz('Kanał tablicy', wybierak('Kanał tablicy', u.kanal, zListy(c.listy.kanaly, '#', 'Brak'), (v) => { u.kanal = v; zmiana(); }), 'Tu trafią najlepsze wiadomości'),
      wiersz('Emotka', wybierak('Emotka', u.emotka, d.emotki.map((e) => [e, e]), (v) => { u.emotka = v; zmiana(); }), 'Tą reakcją osoby głosują'),
      wiersz('Ile głosów', wybierak('Ile głosów', u.ile, [1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 50].map((n) => [n, String(n)]), (v) => { u.ile = v; zmiana(); }), 'Głos na siebie się nie liczy'),
      wiersz('Wiadomości na tablicy', h('span', { klasa: 'w' }, String(d.ile)))),
    podpis('Pomijane kanały'), h('div', { klasa: 'karta pola' }, wiele('Pomijane kanały', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana), h('span', { klasa: 'maly' }, 'Kanały, których nie widzą wszyscy, bot pomija sam. Prywatne rozmowy tu nie trafią.')));
    pokaz();
  }
  rysuj();
}

export async function urodzinyWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/urodziny`), u = d.ustawienia;
  const zmianaN = naglowek(main, 'Urodziny', async () => { d = await api(`${c.baza}/urodziny`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const [lewa, prawa] = kolumny(main);
  const box = h('div', {}), lista = h('div', {}); prawa.append(box, lista);
  const pokaz = () => box.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: `# ${c.listy.kanaly.find((k) => k.id === u.kanal)?.nazwa ?? 'kanał'}`, kolor: u.kolor, tytul: ':k_tort: Sto lat!', tresc: (u.tresc || '').replaceAll('{osoba}', '@Ala').replaceAll('{serwer}', c.s.nazwa), miniatura: litera('Ala') }));
  const zmiana = () => { zmianaN(); pokaz(); };
  function rysuj() {
    podmien(lewa, ...grupa(null, wiersz('Kanał życzeń', wybierak('Kanał życzeń', u.kanal, zListy(c.listy.kanaly, '#', 'Brak'), (v) => { u.kanal = v; zmiana(); })),
      wiersz('Godzina', wybierak('Godzina', u.godzina, Array.from({ length: 24 }, (_, n) => [n, `${n}:00`]), (v) => { u.godzina = v; zmiana(); }), 'Czas polski'),
      wiersz('Rola na ten dzień', wybierak('Rola na ten dzień', u.rola, zListy(c.listy.rozdawane, '@', 'Brak'), (v) => { u.rola = v; zmiana(); }), 'Następnego dnia bot ją zabierze'),
      wiersz('Oznacz osobę', przelacznik('Oznacz osobę', u.oznacz, (v) => { u.oznacz = v; zmiana(); })), wiersz('Kolor', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); }))),
    podpis('Życzenia'), h('div', { klasa: 'karta pola' }, pole('Treść', h('textarea', { klasa: 'wpis', rows: 3, maxlength: 1000, value: u.tresc, oninput: (e) => { u.tresc = e.target.value; zmiana(); } }), 'Możesz wpisać {osoba} i {serwer}')),
    h('p', { klasa: 'maly odstep' }, 'Każdy podaje datę sam: wpisuje na Discordzie /urodziny ustaw. Bot nie pyta o rok.'));
    lista.replaceChildren(h('div', { klasa: 'odstep' }), podpis('Najbliższe'), h('div', { klasa: 'karta' }, d.osoby.length ? d.osoby.map((o) => { const x = h('button', { klasa: 'tekstowy zly', 'aria-label': `Usuń ${o.nazwa}`, onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz(`Usunąć urodziny: ${o.nazwa}?`, 'Usuń', true)) zajety(x, async () => { d = await api(`${c.baza}/urodziny/usun`, { id: o.id }); rysuj(); }); } }, 'Usuń'); return wiersz(o.nazwa, x, `${o.data}${o.za === 0 ? ', dzisiaj' : ''}`); }) : pusto('Nikt jeszcze nie podał daty')));
    pokaz();
  }
  rysuj();
}

export async function twitchKarta() { // na ekranie bota, tylko dla właściciela
  const box = h('div', {});
  let gotowy = false;
  try { ({ gotowy } = await api('twitch')); } catch { return box; }
  function rysuj() {
    const btn = h('button', { klasa: 'cichy' }, 'Połącz');
    const odlacz = h('button', { klasa: 'tekstowy zly', onclick: async () => (await potwierdz('Powiadomienia z Twitcha przestaną działać. Odłączyć?', 'Odłącz', true)) && zajety(odlacz, async () => { ({ gotowy } = await api('twitch', {})); rysuj(); }) }, 'Odłącz');
    box.replaceChildren(podpis('Twitch'), gotowy ? h('div', { klasa: 'karta' }, wiersz('Połączony', odlacz, 'Powiadomienia o transmisjach działają')) : h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); zajety(btn, async () => { ({ gotowy } = await api('twitch', Object.fromEntries(new FormData(e.target)))); powiedz('Twitch połączony'); rysuj(); }); } },
      h('ol', { klasa: 'kroki' }, h('li', {}, 'Zaloguj się na ', h('a', { href: 'https://dev.twitch.tv/console/apps/create', target: '_blank', rel: 'noopener noreferrer' }, 'stronie Twitcha dla twórców'), '. Twitch wymaga włączonego logowania dwuetapowego.'), h('li', {}, 'Wpisz dowolną nazwę, adres http://localhost, kategorię Chat Bot i typ Confidential.'), h('li', {}, 'Skopiuj Client ID, kliknij New Secret i wklej oba niżej.')),
      pole('Client ID', wpis({ name: 'id', autocomplete: 'off', spellcheck: 'false' })), pole('Client Secret', haslo({ name: 'sekret', autocomplete: 'off' }), 'Po zapisaniu nie będzie widoczny'), h('div', {}, btn)));
  }
  rysuj();
  return box;
}
