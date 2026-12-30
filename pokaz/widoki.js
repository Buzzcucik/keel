// Ekrany panelu jednego serwera. Każdy dostaje pusty <main> i kontekst: { bot, s, baza, listy, odswiezListy, idz }.
import { AKCENTY, adresZdjecia, api, data, godzina, grupa, h, ico, kolory, litera, motyw, mozna, podglad, pole, powiedz, przelacznik, pusto, stan, temu, ustawMotyw, kafelki, wiecej, brakPraw, zwinDodatki, czesci, pokazBrak, wiele, wiersz, wpis, wybierak, zListy, zajety, zakladki, zdjecie, znakBota } from './elementy.js';
import { edytor, wybierzGotowy, poleIkony, tekst, wiersz as zEmotkami, zEmotka, znak } from './emotki.js';
import { pasek as pasekImg, poleDaty, polePaska, wybierzStyl, wybierzSzablon } from './ozdoby.js';
import { kanalyWidok, urzadzenia } from './kanaly.js';
import { glosoweWidok, licznikiWidok, pelneLogiWidok, tablicaWidok, urodzinyWidok } from './dodatki.js';
import { graKarta, mapaWidok } from './gry.js';
import { wlacznik } from './wlacznik.js';
import { zestawWidok } from './zestawy.js';
import { emotkiWidok } from './emotki-widok.js';
import { asystentWidok } from './asystent.js';
import { oszustwaWidok, podaniaWidok, zabawyWidok, zaproszeniaWidok } from './nowe.js';
import { sterowanie } from './sterowanie.js';
import { NOWOSCI, saNowosci, widziane } from './nowosci.js';
import { podmien, potwierdz, zapytaj } from './ruch.js';

const kanalNazwa = (listy, id) => `# ${listy.kanaly.find((k) => k.id === id)?.nazwa ?? 'kanał'}`;
const obszar = (x, k, max, rows, zmiana) => edytor(h('textarea', { klasa: 'wpis', rows, maxlength: max, value: x[k] ?? '', oninput: (e) => { x[k] = e.target.value; zmiana(); } }));
const linia = (x, k, max, zmiana, p = {}) => wpis({ value: x[k] ?? '', maxlength: max, oninput: (e) => { x[k] = e.target.value; zmiana(); }, ...p });
const liniaE = (...a) => zEmotka(linia(...a));
const tak = (n, x, k, zmiana, opis) => wiersz(n, przelacznik(n, x[k], (v) => { x[k] = v; zmiana(); }), opis);
const wyborW = (n, x, k, opcje, zmiana, opis) => wiersz(n, wybierak(n, x[k], opcje, (v) => { x[k] = v; zmiana(); }), opis);
const pola = (...d) => h('div', { klasa: 'karta pola' }, ...d);
const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
// Wspólne ozdoby każdej wiadomości.
function ozdoby(x, zmiana, { stopka = true, data: d = true, ikona = true } = {}) {
  const o = x.ozdoby = { pasek: '', gdzie: 'tytul', ikona: false, data: false, bezKoloru: false, stopka: '', litery: '', duzy: false, ...x.ozdoby };
  return [wiecej('Ozdoby', 'Litery, świecący pasek i dopisek', wyborW('Litery tytułu', o, 'litery', [['', 'Zwykłe'], ['pismo', 'Odręczne'], ['gruby', 'Grube'], ['male', 'Małe wielkie'], ['maszyna', 'Jak z maszyny']], zmiana), tak('Duży tytuł', o, 'duzy', zmiana), wiersz('Świecący pasek', polePaska(o, 'pasek', zmiana)), wyborW('Miejsce paska', o, 'gdzie', [['tytul', 'Pod tytułem'], ['dol', 'Na dole'], ['oba', 'Tu i tu']], zmiana),
    ikona && tak('Ikona serwera w rogu', o, 'ikona', zmiana), tak('Bez kolorowego paska z boku', o, 'bezKoloru', zmiana), d && tak('Data i godzina na dole', o, 'data', zmiana),
    stopka && h('div', { klasa: 'temat' }, pole('Dopisek na dole', liniaE(o, 'stopka', 150, zmiana, { placeholder: 'Na przykład nazwa serwera' }))))];
}
const doBoku = (b) => { if (b) b.dataset.akcja = ''; return b; };
const linkiForm = (x, zmiana, rysuj) => { x.linki ??= []; return [wiecej('Przyciski z linkiem', x.linki.length ? `Dodane: ${x.linki.length}` : 'Na przykład do strony albo sklepu', ...x.linki.map((l, n) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, poleIkony(l, 'emoji', zmiana, `Ikona przycisku ${n + 1}`), linia(l, 'napis', 60, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Napis' }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń przycisk ${n + 1}`, onclick: () => { x.linki.splice(n, 1); rysuj(); } }, ico('kosz'))), linia(l, 'url', 500, zmiana, { inputmode: 'url', 'aria-label': 'Adres', placeholder: 'https://' }))),
  x.linki.length < 5 && h('button', { klasa: 'dodaj', onclick: () => { x.linki.push({ napis: '', url: '', emoji: '' }); rysuj(); } }, ico('plus', 18), 'Dodaj przycisk'))]; };
const BARWY_P = [['szary', 'Szary'], ['fioletowy', 'Fioletowy'], ['zielony', 'Zielony'], ['czerwony', 'Czerwony']], KL = { szary: 's', fioletowy: '', zielony: 'z', czerwony: 'c' };
const POLA = 'Możesz wpisać {osoba}, {serwer} i {numer}';
const wstaw = (t, w) => (t ?? '').replace(/\{(\w+)\}/g, (c, k) => w[k] ?? c);

// Tytuł ekranu. "zapis" wysyła dane i zwraca odpowiedź serwera. Pasek z Cofnij i Zapisz pojawia się na dole dopiero po zmianie.
function naglowek(main, tytul, zapis, ...obok) {
  zwinDodatki(tytul);
  main.append(h('div', { klasa: 'gora' }, h('h1', {}, tytul), h('div', {}, ...obok)));
  if (!zapis) return () => {};
  const napis = h('span', { klasa: 'n', 'aria-live': 'polite' });
  const btn = h('button', { klasa: 'gl', 'data-zapisz': true, disabled: true, onclick: () => main.zapisz() }, 'Zapisz');
  const cofnij = h('button', { klasa: 'cichy', onclick: () => zajety(cofnij, async () => { if (stan.niezapisane && main.nowyWpis?.() && !(await potwierdz('To jeszcze nie jest zapisane. Skasować wpisany tekst?', 'Skasuj', true))) return; main.czysto(); await (main.cofnij ?? stan.cofnij)(); }) }, 'Cofnij');
  const pasek = h('div', { klasa: 'zapis', inert: true }, napis, cofnij, btn);
  const pokaz = (wl, t) => { pasek.classList.toggle('widac', wl); pasek.inert = !wl; btn.disabled = !wl; if (wl) napis.textContent = t; };
  main.czysto = () => { stan.niezapisane = false; pokaz(false); document.querySelector('#komunikat.zle')?.classList.remove('widac'); };
  main.nowe = () => { cofnij.hidden = !main.moznaAnulowac; cofnij.textContent = 'Anuluj'; pokaz(true, 'Jeszcze nie zapisane'); };
  main.zapisz = btn.zapisz = async () => {
    const ok = await zajety(btn, async () => { const d = await zapis(); main.czysto(); powiedz(d?.uwaga ?? d?.napis ?? 'Zapisano', Boolean(d?.uwaga)); return true; });
    if (ok) btn.disabled = true; else pokazBrak(main);
    return Boolean(ok);
  };
  main.append(pasek);
  return () => { stan.niezapisane = true; cofnij.hidden = false; cofnij.textContent = 'Cofnij'; pokaz(true, 'Niezapisane zmiany'); };
}
function dwieKolumny(main) {
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  main.append(h('div', { klasa: 'kolumny' }, lewa, prawa));
  return [lewa, prawa];
}

// Ekran z listą po lewej, edycją pośrodku i podglądem po prawej. Pusta lista pokazuje tylko jeden przycisk.
async function kolekcja(main, c, o) {
  let lista = o.zOdpowiedzi(await api(`${c.baza}/${o.trasa}`));
  let id = null, x = null;
  const box = h('div', { klasa: 'spis' }), srodek = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  const kolumny = h('div', { klasa: 'kolumny' }, box, srodek, prawa);
  const pustka = h('div', { klasa: 'karta pustka' }, h('b', {}, o.pusto), h('button', { klasa: 'gl', onclick: () => otworz(null) }, o.dodaj));
  const nowy = h('button', { klasa: 'cichy', onclick: () => otworz(null) }, ico('plus', 18), o.dodaj);
  const zmiana = naglowek(main, o.tytul, async () => {
    const d = await api(`${c.baza}/${o.trasa}`, o.cialo(x, id));
    lista = o.zOdpowiedzi(d);
    id = d.id ?? o.id(x);
    x = structuredClone(lista.find((y) => o.id(y) === id) ?? lista.at(-1));
    id = o.id(x);
    rysuj();
    return d;
  }, nowy);
  main.moznaAnulowac = true;
  main.nowyWpis = () => id === null;
  main.cofnij = () => (id === null ? start() : otworz(id));
  main.append(pustka, kolumny);
  const widok = h('div', {}), akcje = h('div', { klasa: 'akcje' });
  prawa.append(h('div', { klasa: 'przyklejone' }, widok, akcje));
  const pokaz = () => widok.replaceChildren(o.podglad(x));
  const poZmianie = () => { zmiana(); pokaz(); };
  async function otworz(nowe) {
    if (!(await mozna())) return;
    main.czysto();
    id = nowe;
    x = id === null ? o.nowy() : structuredClone(lista.find((y) => o.id(y) === id));
    rysuj();
    if (id === null) { zwinDodatki(); rysuj(); main.nowe(); srodek.querySelector('input,textarea')?.focus(); }
  }
  function rysuj() {
    pustka.hidden = Boolean(x); kolumny.hidden = !x;
    nowy.hidden = !lista.length || id === null;
    if (!x) return;
    box.hidden = !lista.length;
    podmien(box, h('div', { klasa: 'karta' }, lista.map((y) => h('button', { klasa: 'poz wys', 'aria-current': o.id(y) === id ? 'true' : null, onclick: () => otworz(o.id(y)) }, h('span', {}, h('span', {}, zEmotkami(o.napis(y))), h('small', {}, o.opis(y)))))));
    const usun = h('button', { klasa: 'tekstowy zly', onclick: async () => (await potwierdz(o.pytanie(x), 'Usuń', true)) && zajety(usun, async () => {
      const d = await api(`${c.baza}/${o.trasa}/usun`, o.usun(id));
      lista = o.zOdpowiedzi(d); main.czysto(); powiedz(d.uwaga ?? 'Usunięto', Boolean(d.uwaga)); start();
    }) }, 'Usuń');
    podmien(srodek, ...o.formularz(x, poZmianie, () => { rysuj(); poZmianie(); }, { id, teraz: () => id, wLiscie: (k, v) => { lista.find((y) => o.id(y) === id)[k] = v; }, nowaLista: (l) => { lista = l; x = structuredClone(l.find((y) => o.id(y) === id)); rysuj(); } }).filter(Boolean));
    akcje.replaceChildren(...srodek.querySelectorAll('[data-akcja]'), ...(id === null ? [] : [usun]));
    pokaz();
  }
  function start() {
    id = lista.length ? o.id(lista[0]) : null;
    x = id === null ? null : structuredClone(lista[0]);
    rysuj();
  }
  start();
}

// ---------- przegląd ----------
const czasTrwania = (s) => (s === null ? 'Brak danych' : s < 60 ? 'poniżej minuty' : s < 3600 ? `${Math.round(s / 60)} min` : s < 172800 ? `${(s / 3600).toFixed(1).replace('.', ',')} godz.` : `${Math.round(s / 86400)} dni`);
async function przegladWidok(main, c) {
  const d = await api(`${c.baza}/przeglad`);
  naglowek(main, 'Start');
  const maks = Math.max(1, ...d.dni.map((x) => x.ile)), ruch = d.dni.some((x) => x.ile);
  const liczby = [['Osób na serwerze', d.czlonkowie], ['Otwarte tickety', d.otwarte], d.zamknieteTydzien && ['Zamknięte w tym tygodniu', d.zamknieteTydzien], d.odpowiedz !== null && ['Czas pierwszej odpowiedzi', czasTrwania(d.odpowiedz)], d.ocena && [`Ocena, głosów: ${d.ocen}`, `${d.ocena.toFixed(1).replace('.', ',')} / 5`]].filter(Boolean);
  main.append(h('div', { klasa: 'pasek-start' }, sterowanie(c.bot.id, c.bot, () => c.idz('przeglad')), h('div', { klasa: 'karta liczby' }, liczby.map(([n, w]) => h('div', {}, h('b', {}, w), h('span', {}, n))))));
  if (saNowosci()) main.append(h('button', { klasa: 'karta nowina', onclick: () => c.idz('nowosci') }, ico('blask'), h('span', {}, `Nowa wersja ${NOWOSCI[0].wersja}`, h('small', {}, NOWOSCI[0].zmiany.slice(0, 2).map(([n]) => n).join(', '))), ico('dalej', 18)));
  const obok = [
    d.czekaja.length > 0 && [podpis('Czekają na odpowiedź'), h('div', { klasa: 'karta' }, d.czekaja.map((z) => h('button', { klasa: 'poz wys', onclick: () => c.idz('rozmowy', z.kanal) }, litera(z.autor), h('span', {}, z.temat, h('small', {}, `${z.autor ?? 'Nieznana osoba'}, #${String(z.numer).padStart(4, '0')}, ${temu(z.otwarty * 1000)}`)))))],
    ruch && [podpis('Nowe tickety w ostatnich 7 dniach'), h('div', { klasa: 'karta wykres', role: 'img', 'aria-label': d.dni.map((x) => `${x.dzien}: ${x.ile}`).join(', ') }, d.dni.map((x, n) => h('div', {}, h('b', {}, x.ile), h('i', { styl: { animationDelay: `${n * 40}ms`, height: `${Math.max(3, (x.ile / maks) * 110)}px` } }), h('span', {}, x.dzien))))],
    d.ostatnie.length > 0 && [podpis('Ostatnio'), h('div', { klasa: 'karta' }, d.ostatnie.map((w) => wiersz(w.tytul, h('span', { klasa: 'w' }, temu(w.t)), w.opis)))],
    d.ranking?.length > 0 && [podpis('Najbardziej aktywni'), h('div', { klasa: 'karta' }, d.ranking.map((r) => wiersz(r.nazwa, h('span', { klasa: 'w' }, `Poziom ${r.poziom}`))))]].filter(Boolean);
  main.append(h('div', { klasa: 'kolumny' },
    h('div', { klasa: 'lewa' }, podpis('Co chcesz zrobić?'), h('div', { klasa: 'karta' }, ZADANIA.map(([n, ikona, id]) => h('button', { klasa: 'poz zadanie', onclick: () => c.idz(id) }, ico(ikona), h('span', {}, n), ico('dalej', 18))))),
    obok.length > 0 && h('div', { klasa: 'lewa' }, obok.flat())));
}
const ZADANIA = [['Postawić cały serwer', 'dom', 'zestaw'], ['Wysłać ogłoszenie', 'glosnik', 'ogloszenia'], ['Sprawdzać nowe osoby', 'ptaszek', 'weryfikacja'], ['Dać role do wyboru', 'etykieta', 'role'], ['Włączyć albo wyłączyć funkcję', 'suwak', 'funkcje']];

// ---------- funkcje ----------
async function funkcjeWidok(main, c) {
  naglowek(main, 'Funkcje');
  const box = h('div', { klasa: 'waski' });
  main.append(box);
  const rzad = (m) => { const e = WIDOKI.find((x) => x.modul === m.id); return wlacznik(c, m.id, { obok: e && h('button', { type: 'button', klasa: 'do-ekranu', 'aria-label': `Ustawienia: ${m.nazwa}`, onclick: () => c.idz(e.id) }, ico('dalej', 18)) }); };
  function rysuj() {
    const gdzie = (m) => WIDOKI.find((x) => x.modul === m.id)?.dzial;
    box.replaceChildren(...[...DZIALY.map((d) => [d.nazwa, c.listy.moduly.filter((m) => gdzie(m) === d.id)]), ['Pozostałe', c.listy.moduly.filter((m) => !gdzie(m))]].filter(([, l]) => l.length).flatMap(([n, l]) => grupa(n, ...l.map(rzad))));
  }
  rysuj();
}

// ---------- co nowego ----------
async function nowosciWidok(main, c) {
  naglowek(main, 'Co nowego');
  widziane();
  document.querySelectorAll('.kropka').forEach((k) => k.remove());
  main.append(h('div', { klasa: 'waski' }, NOWOSCI.flatMap((w, i) => { const l = w.zmiany.map(([n, opis, id]) => (id ? h('button', { klasa: 'poz zadanie wys', onclick: () => c.idz(id) }, h('span', {}, n, h('small', {}, opis)), ico('dalej', 18)) : wiersz(n, '', opis))); return i < 1 ? grupa(`Wersja ${w.wersja}`, ...l) : wiecej(`Wersja ${w.wersja}`, w.zmiany.map(([n]) => n).join(', '), ...l); })));
}

// ---------- weryfikacja ----------
async function weryfikacja(main, c) {
  let d = await api(`${c.baza}/weryfikacja`), u = d.ustawienia, licznik = null;
  const przyjmij = (x) => { d = x; u = d.ustawienia; rysuj(); return x; };
  const zmianaN = naglowek(main, 'Weryfikacja', async () => przyjmij(await api(`${c.baza}/weryfikacja`, { ustawienia: u })));
  const gora = h('div', {});
  main.append(gora);
  const [lewa, prawa] = dwieKolumny(main);
  const pokaz = () => prawa.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: u.kanal ? kanalNazwa(c.listy, u.kanal) : '# weryfikacja', tytul: u.tytul, tresc: u.tresc, kolor: u.kolor, ozdoby: { ...u.ozdoby, serwer: c.s.nazwa }, dol: h('div', { klasa: 'przyciski' }, h('span', { klasa: 'dbtn z' }, u.napis || 'Zweryfikuj się')) }));
  const zmiana = () => { zmianaN(); pokaz(); }, zRys = () => { zmiana(); rysuj(); };
  async function przygotuj(btn) {
    const gdzie = u.kanal ? kanalNazwa(c.listy, u.kanal) : 'nowy kanał #weryfikacja';
    if (await potwierdz(`Nowe osoby zobaczą tylko ${gdzie}${u.kanal ? ', razem ze starymi wiadomościami' : ''}. Nie będzie można tam pisać ani reagować. Osoby, które już są, zachowają dostęp do reszty. Ustawić?`, 'Ustaw')) await zajety(btn, async () => { const z = await api(`${c.baza}/weryfikacja`, { ustawienia: u }); stan.niezapisane = false; przyjmij(z.praca ? z : await api(`${c.baza}/weryfikacja/przygotuj`, {})); });
  }
  function stanGora() {
    clearTimeout(licznik);
    if (d.praca) licznik = setTimeout(async () => { if (!gora.isConnected) return; try { const x = await api(`${c.baza}/weryfikacja`); if (x.praca) { d.praca = x.praca; stanGora(); } else c.idz('weryfikacja'); } catch { stanGora(); } }, 1500);
    const p = h('button', { klasa: 'gl', onclick: () => przygotuj(p) }, d.ukryte ? 'Ustaw ponownie' : 'Ustaw weryfikację'), od = h('button', { klasa: 'cichy', onclick: async () => { if (await potwierdz('Każdy znowu zobaczy kanały bez weryfikacji. Role zostaną.', 'Odsłoń')) await zajety(od, async () => { const x = await api(`${c.baza}/weryfikacja/odslon`, {}); Object.assign(c.listy, x.listy); przyjmij(x); powiedz('Kanały odsłonięte'); }); } }, 'Odsłoń kanały');
    podmien(gora, d.blad ? h('div', { klasa: 'uwaga' }, d.blad) : '', d.widoczne.length ? h('div', { klasa: 'uwaga' }, `Te kanały nadal widzi każdy: ${d.widoczne.map((x) => `#${x}`).join(', ')}. Zmień to w ich uprawnieniach na Discordzie.`) : '',
      h('div', { klasa: 'karta' }, d.praca ? wiersz(d.praca.co, h('span', {}, `${Math.min(99, Math.round(d.praca.zrobione / d.praca.z * 100))}%`), 'Możesz wyjść z tego ekranu')
        : wiersz(d.ukryte ? 'Weryfikacja działa' : 'Weryfikacja nie jest jeszcze ustawiona', h('span', { klasa: 'dwa-guziki' }, d.ukryte && od, p), d.czeka ? `Na zgodę obsługi czeka osób: ${d.czeka}` : d.ukryte ? 'Nowe osoby widzą tylko kanał weryfikacji' : 'Przycisk schowa resztę serwera przed nowymi osobami')),
      d.ukryte ? h('div', { klasa: 'karta pola' }, h('b', {}, 'Ty widzisz wszystko, bo masz władzę na serwerze'), h('span', { klasa: 'maly' }, 'Żeby zobaczyć serwer oczami nowej osoby: Ustawienia serwera, Role, trzy kropki przy @everyone, Zobacz serwer jako rola.')) : '');
  }
  function rysuj() {
    podmien(lewa, czesci('Weryfikacja', [['Sposób', [...grupa('Gdzie', wyborW('Kanał weryfikacji', u, 'kanal', zListy(c.listy.kanaly, '#', 'Nowy kanał weryfikacja'), zmiana, 'Tylko ten kanał zobaczą nowe osoby'), wyborW('Kto tam pisze', u, 'poWer', [['nikt', 'Nikt'], ['pisza', 'Zweryfikowani'], ['znika', 'Nikt, potem kanał znika']], zmiana, 'Nowe osoby nigdy tam nie piszą')),
    ...grupa('Jak sprawdzać', kafelki('Sposób', u.sposob, [['zagadka', 'Zagadka', 'Najlepszy wybór, trwa kilka sekund'], ...(!c.listy.roblox ? [] : [['roblox', 'Gra w Robloxie', 'Krótki tor, a na końcu kod']]), ['przycisk', 'Sam przycisk', 'Najszybciej, ale słabiej chroni'], ['obsluga', 'Zgoda obsługi', 'Najpewniej, ale ktoś musi klikać']], (v) => { u.sposob = v; zRys(); })),
    ...(u.sposob === 'roblox' ? graKarta(c, d, zmiana, przyjmij) : [])]],
    ['Obsługa', [...grupa(null, u.sposob !== 'obsluga' && tak('Podejrzane konta do obsługi', u, 'podejrzane', zmiana, 'Na przykład konto z wczoraj bez zdjęcia'), wyborW('Kanał obsługi', u, 'kanalObslugi', zListy(c.listy.kanaly, '#', 'Kanał logów'), zmiana, 'Tu zatwierdzacie osoby'),
      wyborW('Wyrzuć bez weryfikacji', u, 'wyrzucPo', [[0, 'Nigdy'], [1, 'Po godzinie'], [24, 'Po 1 dniu'], [72, 'Po 3 dniach']], zmiana, 'Dotyczy tylko nowych osób')),
    ...grupa('Rola', wyborW('Po weryfikacji', u, 'rola', zListy(c.listy.rozdawane, '@', 'Zrobi ją bot'), zmiana, 'Kto ją ma, widzi resztę serwera'))]],
    ['Wiadomość', [pola( pole('Tytuł', liniaE(u, 'tytul', 200, zmiana)), pole('Treść', obszar(u, 'tresc', 1500, 3, zmiana)), pole('Napis na przycisku', linia(u, 'napis', 60, zmiana))), ...grupa(null, wiersz('Kolor', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); })))]]]));
    stanGora(); pokaz();
  }
  rysuj();
}

// ---------- rozmowy ----------
async function rozmowy(main, c) {
  let d = await api(`${c.baza}/rozmowy`), wybrany = c.wybor && d.otwarte.some((z) => z.id === c.wybor) ? c.wybor : d.otwarte[0]?.id, historia = false, ostatnia = '', nrCzytania = 0;
  naglowek(main, 'Rozmowy');
  const box = h('div', { klasa: 'spis' }), okno = h('div', { klasa: 'prawa' });
  const kolumny = h('div', { klasa: 'kolumny' }, box, okno), pustka = h('div', { klasa: 'karta pustka' }, h('b', {}, 'Nie ma jeszcze ticketów'), h('span', { klasa: 'maly' }, 'Nowe pojawią się tu same.'));
  main.append(pustka, kolumny);
  const spis = () => {
    kolumny.hidden = !d.otwarte.length && !d.historia.length; pustka.hidden = !kolumny.hidden;
    const l = historia ? d.historia : d.otwarte;
    podmien(box, zakladki([`Otwarte (${d.otwarte.length})`, 'Zamknięte'], historia ? 1 : 0, (i) => { historia = i === 1; spis(); }, 'Rodzaj ticketów'), h('div', { klasa: 'karta' }, !l.length ? pusto(historia ? 'Nie ma jeszcze zamkniętych ticketów' : 'Nie ma otwartych ticketów')
      : historia ? l.map((z) => wiersz(z.temat, h('span', { klasa: 'w' }, z.ocena ? `${z.ocena} / 5` : ''), `${z.autor ?? 'Nieznana osoba'}, ${data(z.zamkniety * 1000)}. ${z.powod}`))
        : l.map((z) => h('button', { klasa: 'poz wys', 'aria-current': z.id === wybrany ? 'true' : null, onclick: () => { if (z.id === wybrany) return; wybrany = z.id; ostatnia = ''; spis(); czytaj(true); } }, litera(z.autor), h('span', {}, z.temat, h('small', {}, `${z.autor ?? 'Nieznana osoba'}, ${temu(z.otwarty * 1000)}`)), z.czeka && h('i', { klasa: 'czeka' }, 'Czeka')))));
  };
  const znane = new Set();
  const lista = h('div', { klasa: 'wiadomosci', tabindex: '0', 'aria-label': 'Wiadomości' });
  function ekran(r) {
    const tresc = h('textarea', { klasa: 'wpis', rows: 2, maxlength: 1800, 'aria-label': 'Odpowiedź', placeholder: 'Odpowiedz', onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!btn.disabled) btn.click(); } } });
    const btn = h('button', { klasa: 'gl', onclick: () => tresc.value.trim() && zajety(btn, async () => { await api(`${c.baza}/rozmowy/${r.id}/odpowiedz`, { tresc: tresc.value }); tresc.value = ''; await czytaj(); }) }, 'Wyślij');
    const przej = h('button', { klasa: 'cichy', onclick: () => zajety(przej, async () => { await api(`${c.baza}/rozmowy/${r.id}/przejmij`, {}); powiedz('Prowadzisz ten ticket'); await czytaj(true); }) }, 'Przejmij');
    const powod = wpis({ maxlength: 500, 'aria-label': 'Powód zamknięcia', placeholder: 'Powód zamknięcia, np. rozwiązane' });
    const zam = h('button', { klasa: 'cichy zly', onclick: () => zajety(zam, async () => { await api(`${c.baza}/rozmowy/${r.id}/zamknij`, { powod: powod.value }); powiedz('Ticket zamknięty'); wybrany = null; await odswiez(); }) }, 'Zamknij');
    const pasek = h('div', { klasa: 'karta pola', hidden: true }, powod, h('div', { klasa: 'dwa' }, h('button', { klasa: 'tekstowy', onclick: () => { pasek.hidden = true; } }, 'Anuluj'), zam));
    okno.replaceChildren(h('div', { klasa: 'karta rozmowa' },
      h('header', {}, h('div', {}, h('b', {}, r.temat), h('small', {}, [`#${String(r.numer).padStart(4, '0')}`, r.autor, r.prowadzi ? `prowadzi ${r.prowadzi}` : 'nikt nie prowadzi'].filter(Boolean).join(', '))), h('div', { klasa: 'obok' }, !r.prowadzi && przej, h('button', { klasa: 'cichy', onclick: () => { pasek.hidden = false; powod.focus(); } }, 'Zamknij ticket'))),
      lista, h('footer', {}, tresc, btn)), pasek,
      ...grupa('Formularz', ...r.odpowiedzi.map((o) => h('div', { klasa: 'temat' }, h('span', { klasa: 'maly' }, o.p), h('div', { klasa: 'zawin' }, o.o || 'Bez odpowiedzi')))));
  }
  async function czytaj(caly) {
    const id = wybrany, nr = ++nrCzytania;
    if (!id) return okno.replaceChildren(h('div', { klasa: 'karta' }, pusto('Wybierz ticket z listy')));
    let r;
    try { r = await api(`${c.baza}/rozmowy/${id}`); } catch (e) { if (id === wybrany && nr === nrCzytania) okno.replaceChildren(h('div', { klasa: 'karta' }, pusto(e.message))); return; }
    if (id !== wybrany || nr !== nrCzytania) { if (caly && id === wybrany) return czytaj(true); return; }
    if (caly || !lista.isConnected) ekran(r);
    const klucz = JSON.stringify(r.wiadomosci);
    if (klucz === ostatnia && !caly) return;
    const naDole = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 80;
    ostatnia = klucz;
    lista.replaceChildren(...(r.wiadomosci.length ? r.wiadomosci.map((m) => h('div', { klasa: `dymek${m.obsluga ? ' my' : ''}${caly || znane.has(m.id) ? '' : ' nowy'}` }, h('small', {}, `${m.autor}, ${godzina(m.t)}`), m.tresc && h('p', {}, m.tresc), m.pliki.map((p) => h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer' }, p.nazwa)))) : [pusto('Nie ma jeszcze wiadomości')]));
    for (const m of r.wiadomosci) znane.add(m.id);
    if (naDole || caly) lista.scrollTop = lista.scrollHeight;
  }
  async function odswiez() {
    const n = await api(`${c.baza}/rozmowy`);
    const zmiana = JSON.stringify(n) !== JSON.stringify(d);
    d = n;
    if (!wybrany || !d.otwarte.some((z) => z.id === wybrany)) { const nast = d.otwarte[0]?.id; if (nast !== wybrany) { wybrany = nast; ostatnia = ''; await czytaj(true); } }
    if (zmiana) spis();
  }
  spis();
  await czytaj(true);
  const zegar = setInterval(async () => {
    if (!main.isConnected) return clearInterval(zegar);
    if (document.hidden) return;
    try { await odswiez(); await czytaj(); } catch { /* następna próba za chwilę */ }
  }, 4000);
}

// ---------- FAQ ----------
const faq = (main, c) => kolekcja(main, c, {
  trasa: 'faq', tytul: 'FAQ', dodaj: 'Dodaj pytanie', pusto: 'Nie ma jeszcze pytań', zOdpowiedzi: (d) => d.wpisy, id: (x) => x.tytul.trim(), napis: (x) => x.tytul, opis: (x) => x.slowa.join(', '),
  nowy: () => ({ tytul: '', slowa: [], odpowiedz: '' }), cialo: (x, id) => ({ wpis: x, stary: id }), usun: (id) => ({ tytul: id }), pytanie: (x) => `Usunąć pytanie „${x.tytul}”?`,
  formularz: (x, zmiana) => [podpis('Pytanie'), pola(pole('Pytanie', linia(x, 'tytul', 100, zmiana)),
    pole('Słowa kluczowe', wpis({ value: x.slowa.join(', '), maxlength: 1000, oninput: (e) => { x.slowa = e.target.value.split(',').map((s) => s.trim()).filter(Boolean); zmiana(); } }), 'Oddziel przecinkami. Bot szuka ich w wiadomościach'),
    pole('Odpowiedź', obszar(x, 'odpowiedz', 2000, 7, zmiana)))],
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: '# ogólny', kolor: '#5865f2', tytul: x.tytul || 'Pytanie', tresc: x.odpowiedz || 'Odpowiedź' }),
});

// ---------- moderacja ----------
const CZASY = [[5, '5 minut'], [30, '30 minut'], [60, '1 godzina'], [360, '6 godzin'], [1440, '1 dzień'], [10080, '7 dni'], [40320, '28 dni']];
async function moderacja(main, c) {
  let { osoby } = await api(`${c.baza}/moderacja`), filtr = 0, wybrana = null, szukane = null;
  const FILTRY = [['Wszyscy', () => true], ['Ostrzeżeni', (o) => o.ostrzezen], ['Wyciszeni', (o) => o.wyciszony], ['Zbanowani', (o) => o.ban]];
  naglowek(main, 'Kary');
  const box = h('div', { klasa: 'lewa' }), prawa = h('div', { klasa: 'lewa' }), wyniki = h('div', { klasa: 'karta' }), zak = h('div');
  const q = wpis({ type: 'search', placeholder: 'Nazwa lub ID osoby', 'aria-label': 'Szukaj osoby', maxlength: 100 });
  const szukaj = h('button', { klasa: 'cichy' }, 'Szukaj');
  box.append(h('form', { klasa: 'szukaj', onsubmit: (e) => { e.preventDefault(); zajety(szukaj, async () => { szukane = q.value.trim() ? (await api(`${c.baza}/moderacja/szukaj`, { q: q.value })).osoby : null; spis(); }); } }, q, szukaj), zak, wyniki);
  main.append(h('div', { klasa: 'kolumny' }, box, prawa));
  const stanOsoby = (o) => [o.ban && 'zbanowana', o.wyciszony && `wyciszona do ${data(o.wyciszony)}`, o.ostrzezen && `ostrzeżeń: ${o.ostrzezen}`, !o.jest && !o.ban && 'nie ma jej na serwerze'].filter(Boolean).join(', ') || 'bez kar';
  function spis() {
    zak.replaceChildren(...(szukane ? [] : [zakladki(FILTRY.map(([n]) => n), filtr, (i) => { filtr = i; spis(); }, 'Pokaż')]));
    const l = szukane ?? osoby.filter(FILTRY[filtr][1]);
    podmien(wyniki, ...(l.length ? l.map((o) => h('button', { klasa: 'poz wys', 'aria-current': wybrana === o.id ? 'true' : null, onclick: () => pokaz(o.id) }, litera(o.nazwa), h('span', {}, o.nazwa, h('small', {}, stanOsoby(o))))) : [pusto(szukane ? 'Nie znaleziono takiej osoby' : 'Lista jest pusta')]));
  }
  async function pokaz(id) {
    wybrana = id; spis();
    let o;
    try { o = await api(`${c.baza}/moderacja/${id}`); } catch (e) { return powiedz(e.message, true); }
    if (wybrana !== id) return;
    const powod = wpis({ maxlength: 400, placeholder: 'Powód', 'aria-label': 'Powód' });
    let minuty = 60;
    const nazwa = o.nazwa === 'Nieznana osoba' ? id : o.nazwa;
    const kara = (n, akcja, klasa, pytaj) => { const b = h('button', { klasa: `cichy ${klasa ?? ''}`, onclick: async () => (!pytaj || (await potwierdz(`${n}: ${nazwa}?`, n, akcja !== 'odbanuj'))) && zajety(b, async () => {
      if (akcja === 'ostrzez' && !powod.value.trim()) throw new Error('Wpisz powód');
      powiedz((await api(`${c.baza}/moderacja/${id}/kara`, { akcja, powod: powod.value, minuty })).tresc);
      ({ osoby } = await api(`${c.baza}/moderacja`)); await pokaz(id);
    }) }, n); return b; };
    podmien(prawa, podpis(nazwa), h('div', { klasa: 'karta' }, wiersz('Stan', h('span', { klasa: 'w' }, stanOsoby(o))), o.dolaczyl && wiersz('Na serwerze od', h('span', { klasa: 'w' }, new Date(o.dolaczyl).toLocaleDateString('pl-PL', { dateStyle: 'long' }))), wiersz('ID', h('span', { klasa: 'w' }, id))),
      podpis('Kara'), pola(!o.ban && powod, h('div', { klasa: 'przyciski' }, o.jest && kara('Ostrzeż', 'ostrzez'), o.wyciszony && kara('Zdejmij wyciszenie', 'odcisz'), o.jest && kara('Wyrzuć', 'wyrzuc', 'zly', true), o.ban ? kara('Zdejmij bana', 'odbanuj', '', true) : kara('Zbanuj', 'zbanuj', 'zly', true)),
        o.jest && !o.wyciszony && h('div', { klasa: 'dwa' }, kara('Wycisz', 'wycisz'), wybierak('Czas wyciszenia', minuty, CZASY, (v) => { minuty = v; }))),
      podpis('Historia'), h('div', { klasa: 'karta' }, o.historia.length ? o.historia.map((w) => { const u = h('button', { klasa: 'tekstowy', 'aria-label': `Usuń wpis: ${w.powod}`, onclick: async () => (await potwierdz('Usunąć ten wpis z historii?', 'Usuń', true)) && zajety(u, async () => { await api(`${c.baza}/moderacja/${id}/usun-wpis`, { n: w.n, kiedy: w.kiedy }); ({ osoby } = await api(`${c.baza}/moderacja`)); await pokaz(id); }) }, ico('kosz')); return wiersz(w.powod, u, `${w.typ === 'ostrzezenie' ? 'Ostrzeżenie' : w.typ}, ${w.kto}, ${data(w.kiedy * 1000)}`); }) : pusto('Bez kar')));
  }
  spis();
  prawa.replaceChildren(podpis('Osoba'), h('div', { klasa: 'karta' }, pusto('Wybierz osobę z listy')));
}

// ---------- automoderacja ----------
async function automod(main, c) {
  let u = (await api(`${c.baza}/automod`)).ustawienia;
  const zmiana = naglowek(main, 'Filtr czatu', async () => { const d = await api(`${c.baza}/automod`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const a = h('div', { klasa: 'lewa' }), b = h('div', { klasa: 'lewa' });
  main.append(h('div', { klasa: 'kolumny' }, a, b));
  const poPrzecinku = (k, n) => h('textarea', { klasa: 'wpis', rows: 4, 'aria-label': n, value: u[k].join(', '), oninput: (e) => { u[k] = e.target.value.split(/[,\n]/).map((x) => x.trim()).filter(Boolean); zmiana(); } });
  const zRys = () => { zmiana(); rysuj(); };
  function rysuj() {
    podmien(a, ...grupa('Co usuwać', tak('Zaproszenia na inne serwery', u, 'zaproszenia', zmiana), tak('Spam', u, 'spam', zRys), u.spam && wyborW('Limit spamu', u, 'spamIle', [4, 5, 6, 8, 10, 15].map((n) => [n, `${n} wiadomości w 7 s`]), zmiana), tak('Dużo oznaczeń', u, 'wzmianki', zRys), u.wzmianki && wyborW('Limit oznaczeń', u, 'wzmiankiIle', [3, 5, 8, 10, 15].map((n) => [n, `${n} w wiadomości`]), zmiana), tak('Same wielkie litery', u, 'wielkie', zmiana), tak('Linki', u, 'linki', zRys, 'Poza dozwolonymi stronami')),
      ...(u.linki ? [podpis('Dozwolone strony'), pola(poPrzecinku('dozwolone', 'Dozwolone strony'))] : []), podpis('Zakazane słowa'), pola(poPrzecinku('slowa', 'Zakazane słowa'), h('span', { klasa: 'maly' }, 'Oddziel przecinkami')));
    podmien(b, ...grupa('Co potem', kafelki('Działanie', u.akcja, [['usun', 'Tylko usuń'], ['ostrzez', 'Usuń i ostrzeż'], ['wycisz', 'Usuń i wycisz']], (v) => { u.akcja = v; zRys(); }), u.akcja === 'wycisz' && wyborW('Czas wyciszenia', u, 'minuty', [[5, '5 minut'], [10, '10 minut'], [30, '30 minut'], [60, '1 godzina'], [1440, '1 dzień']], zmiana)),
      wiecej('Wyjątki', 'Kanały i role, których filtr nie sprawdza', h('div', { klasa: 'temat' }, h('b', {}, 'Kanały'), wiele('Pomijane kanały', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana)), h('div', { klasa: 'temat' }, h('b', {}, 'Role'), wiele('Pomijane role', zListy(c.listy.role, '@', null), u.bezRol, zmiana), h('span', { klasa: 'maly' }, 'Moderatorzy i kanały ticketów są zawsze pomijane'))));
  }
  rysuj();
}

// ---------- ochrona serwera ----------
async function ochrona(main, c) {
  let d = await api(`${c.baza}/ochrona`), u = d.ustawienia, licznik = null, tab = Number(c.wybor?.zakladka ?? 0);
  const zmiana = naglowek(main, 'Ochrona serwera', async () => { d = await api(`${c.baza}/ochrona`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const gora = h('div', {}), zak = h('div', {}), a = h('div', {}), b = h('div', {});
  main.append(h('div', { klasa: 'waski' }, gora, zak, a, b));
  const zRys = () => { zmiana(); rysuj(); };
  const stanB = (x) => { d = { ...x, ustawienia: u }; bok(); pilnuj(); };
  const zrob = (btn, trasa, cialo, napis) => zajety(btn, async () => { stanB(await api(`${c.baza}/ochrona/${trasa}`, cialo)); if (napis) powiedz(napis); });
  const guzik = (n, f, klasa = 'cichy') => { const g = h('button', { klasa, onclick: () => f(g) }, n); return g; };
  function pilnuj() { // odświeża postęp, dopóki trwa kopia albo przywracanie
    clearTimeout(licznik);
    if (d.praca) licznik = setTimeout(async () => { if (!main.isConnected || !gora.isConnected) return; try { stanB(await api(`${c.baza}/ochrona`)); } catch { pilnuj(); } }, 1500);
  }
  async function przywracanie(btn, k) {
    const p = await zajety(btn, () => api(`${c.baza}/ochrona/plan`, { id: k.id }));
    if (!p) return;
    if (!p.role.length && !p.kanaly.length && !p.inne.length) return powiedz('Serwer jest taki sam jak w tej kopii');
    const ile = [p.kanaly.length && `Brakujące kanały: ${p.kanaly.length}`, p.role.length && `Brakujące role: ${p.role.length}`, p.wiadomosci && `Wiadomości do przywrócenia: ${p.wiadomosci}`, p.inne.length && `Zmienione kanały i role, które wrócą do stanu z kopii: ${p.inne.length}`].filter(Boolean).join('. ');
    if (await potwierdz(`${ile}. Nic nie zostanie usunięte. Przywrócić?`, 'Przywróć')) await zrob(btn, 'przywroc', { id: k.id, zmiany: true, wiadomosci: true }, 'Przywracanie rozpoczęte');
  }
  const opisAtaku = (x) => (x.typ === 'najazd' ? `Weszło: ${x.weszlo}, zatrzymano: ${x.usunieci.length}` : `${x.sprawcy.map((s) => `${s.nazwa}: ${s.jak}`).join(', ')}. ${x.wynik ? `Przywrócono: ${x.wynik}` : `Usunięte kanały i role: ${x.usuniete}`}`);
  function bok() {
    podmien(gora, brakPraw(c, d.brak) || '', d.alarm ? h('div', { klasa: 'karta' }, wiersz('Trwa alarm', guzik('Zakończ alarm', (g) => zrob(g, 'koniec', {}, 'Alarm zakończony')), 'Bot sprawdza każdą nową osobę')) : '');
    if (tab < 2) return podmien(b);
    if (tab === 2) return podmien(b, podpis('Kopie serwera'), h('div', { klasa: 'karta' },
      d.praca ? wiersz(d.praca.co, h('span', {}, `${Math.min(99, Math.round(d.praca.zrobione / d.praca.z * 100))}%`), 'Możesz wyjść z tego ekranu') : wiersz('Nowa kopia', guzik('Zrób teraz', (g) => zrob(g, 'kopia', {}))),
      ...d.kopie.map((k) => wiersz(data(k.t), h('span', { klasa: 'dwa-guziki' }, guzik('Przywróć', (g) => przywracanie(g, k)), guzik('Usuń', async (g) => { if (await potwierdz('Usunąć tę kopię? Nie da się tego cofnąć.', 'Usuń', true)) await zrob(g, 'usun', { id: k.id }, 'Kopia usunięta'); }, 'tekstowy')), `Kanały: ${k.kanalow}, role: ${k.rol}, wiadomości: ${k.wiadomosci}`))),
    ...grupa('Zapisywanie', wyborW('Kopia sama', u, 'kopie', [[1, 'Co godzinę'], [3, 'Co 3 godziny'], [6, 'Co 6 godzin'], [12, 'Co 12 godzin'], [24, 'Co dzień'], [0, 'Wyłączona']], zmiana, 'Zostaje 12 ostatnich'), wyborW('Wiadomości z kanału', u, 'wiadomosci', [[0, 'Bez wiadomości'], [50, 'Ostatnie 50'], [100, 'Ostatnie 100'], [300, 'Ostatnie 300']], zmiana)),
    podpis('Kanały bez kopii wiadomości'), pola(wiele('Kanały bez kopii wiadomości', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana)));
    podmien(b, podpis('Ostatnie ataki'), d.ataki.length ? h('div', { klasa: 'karta' }, ...d.ataki.slice(0, 10).flatMap((x) => [wiersz(x.typ === 'najazd' ? 'Najazd' : 'Niszczenie serwera', h('span', { klasa: 'maly' }, data(x.t)), opisAtaku(x)), ...(x.sprawcy ?? []).filter((s) => s.role?.length).map((s) => wiersz(s.nazwa, guzik('Oddaj role', async (g) => { if (await potwierdz(`Oddać role osobie ${s.nazwa}? Zrób to tylko, gdy to była pomyłka.`, 'Oddaj')) await zrob(g, 'oddaj', { atak: x.id, osoba: s.id }, 'Role oddane'); })))])) : pusto('Nie było żadnego ataku'));
  }
  function rysuj() {
    zak.replaceChildren(zakladki(['Najazdy', 'Niszczenie', 'Kopie', 'Ataki'], tab, (i) => { tab = i; rysuj(); }, 'Część ochrony'));
    const czesci = [() => [...grupa('Najazd', tak('Zatrzymuj najazdy', u, 'najazd', zRys, 'Gdy naraz wchodzi dużo podejrzanych kont'), ...(u.najazd ? [
      wyborW('Ile osób naraz', u, 'ile', [5, 8, 10, 15, 25].map((n) => [n, `${n} osób`]), zmiana), wyborW('W jakim czasie', u, 'sekundy', [[30, '30 sekund'], [60, '1 minuta'], [180, '3 minuty'], [600, '10 minut']], zmiana),
      wyborW('Czułość', u, 'czulosc', [['niska', 'Tylko pewne przypadki'], ['srednia', 'Zwykła'], ['wysoka', 'Ostra']], zmiana, 'Liczy się wiek konta, zdjęcie i podobne nazwy'),
      wyborW('Co zrobić', u, 'akcja', [['kick', 'Wyrzuć'], ['tempban', 'Zbanuj na czas'], ['ban', 'Zbanuj na stałe'], ['wycisz', 'Wycisz na czas']], zRys),
      ['tempban', 'wycisz'].includes(u.akcja) && wyborW('Na jak długo', u, 'godziny', [[1, '1 godzina'], [24, '1 dzień'], [72, '3 dni'], [168, '7 dni'], [672, '28 dni']], zmiana),
      tak('Wstrzymaj zaproszenia', u, 'zaproszenia', zmiana, 'Na 10 minut, potem wracają same')] : [])),
    ...grupa('Zawsze', wyborW('Minimalny wiek konta', u, 'mlode', [[0, 'Każdy'], [1, '1 dzień'], [3, '3 dni'], [7, '7 dni'], [30, '30 dni']], zmiana, 'Młodsze konta są od razu wyrzucane'))],
    () => [...grupa('Niszczenie serwera', tak('Zatrzymuj niszczenie', u, 'niszczenie', zRys, 'Gdy ktoś masowo usuwa kanały, role albo osoby'), ...(u.niszczenie ? [wyborW('Po ilu usunięciach', u, 'limit', [3, 5, 8, 12].map((n) => [n, `${n} w minutę`]), zmiana), tak('Sam przywracaj serwer', u, 'przywracaj', zmiana, 'Od razu po zatrzymaniu sprawcy')] : [])),
    ...(u.niszczenie ? [podpis('Zaufane role'), pola(wiele('Zaufane role', zListy(c.listy.role, '@', null), u.zaufane, zmiana), h('span', { klasa: 'maly' }, 'Tych osób bot nie zatrzyma. Właściciel serwera jest zaufany zawsze'))] : [])],
    () => [],
    () => [...grupa('Powiadomienia', wyborW('Kanał', u, 'kanal', zListy(c.listy.kanaly, '#', 'Kanał logów'), zmiana), wyborW('Kogo oznaczyć', u, 'wolaj', zListy(c.listy.role, '@', 'Nikogo'), zmiana))]];
    podmien(a, ...czesci[tab]());
    bok(); pilnuj();
  }
  rysuj();
}

// ---------- powitania ----------
async function powitania(main, c) {
  let u = await api(`${c.baza}/powitania`), k = 'powitanie';
  const zmianaN = naglowek(main, 'Powitania', async () => { const d = await api(`${c.baza}/powitania`, u); u = d; rysuj(); return d; });
  const [lewa, prawa] = dwieKolumny(main);
  const pokaz = () => {
    const x = u[k], w = { osoba: 'Ala', serwer: c.s.nazwa, numer: '128' };
    prawa.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), ping: k === 'powitanie' && x.oznacz && '@Ala', kolor: x.kolor, tytul: wstaw(x.tytul, w), tresc: wstaw(x.tresc, w), obraz: x.pokazZdjecie && adresZdjecia(c.baza, k, u.zdjecia[k]), obrazDol: x.zdjecieDol, miniatura: x.awatar && litera('Ala'), linki: x.linki ?? [], ozdoby: { ...x.ozdoby, serwer: c.s.nazwa } }));
  };
  const zmiana = () => { zmianaN(); pokaz(); };
  function rysuj() {
    const x = u[k];
    podmien(lewa, zakladki(['Powitanie', 'Pożegnanie'], k === 'powitanie' ? 0 : 1, (i) => { k = i ? 'pozegnanie' : 'powitanie'; rysuj(); }, 'Rodzaj wiadomości'),
      czesci(`Część: ${k}`, [['Treść', [h('div', { klasa: 'karta' }, tak('Wysyłaj wiadomość', x, 'wl', zmiana), wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana)),
      pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Treść', obszar(x, 'tresc', 1500, 4, zmiana), POLA))]],
      ['Wygląd', [...grupa(null, k === 'powitanie' && tak('Oznacz osobę', x, 'oznacz', zmiana), zdjecie(c.baza, k, u.zdjecia[k], (z) => { u.zdjecia[k] = z; rysuj(); }), u.zdjecia[k] && tak('Pokaż zdjęcie', x, 'pokazZdjecie', zmiana), u.zdjecia[k] && tak('Zdjęcie pod tekstem', x, 'zdjecieDol', zmiana), tak('Zdjęcie profilowe osoby', x, 'awatar', zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
      ...ozdoby(x, zmiana), ...linkiForm(x, zmiana, () => { rysuj(); zmiana(); })]],
      ['Rola', k === 'powitanie' ? grupa(null, wyborW('Rola dla nowych osób', u, 'rola', zListy(c.listy.rozdawane, '@', 'Brak'), zmiana, 'Role z uprawnieniami moderatora są ukryte')) : null]], true));
    pokaz();
  }
  rysuj();
}

// ---------- role ----------
const role = (main, c) => kolekcja(main, c, {
  trasa: 'role', tytul: 'Role', dodaj: 'Nowe menu', pusto: 'Nie ma jeszcze menu ról', zOdpowiedzi: (d) => d.menu, id: (x) => x.id, napis: (x) => x.tytul, opis: (x) => (x.wyslane ? `Na ${kanalNazwa(c.listy, x.kanal)}` : 'Niewysłane'),
  nowy: () => ({ tytul: 'Wybierz role', opis: 'Kliknij przycisk, żeby dostać rolę. Kliknij jeszcze raz, żeby ją oddać.', kolor: '#5865f2', kanal: '', jedna: false, uklad: 'przyciski', przyciski: 'szary', zdjecie: null, ozdoby: { pasek: 'neon-fiolet', gdzie: 'tytul' }, role: [{ rola: '', nazwa: '', emoji: '' }] }),
  cialo: (x) => ({ menu: x }), usun: (id) => ({ id }), pytanie: (x) => `Usunąć menu „${x.tytul}” z panelu i z Discorda?`,
  formularz: (x, zmiana, rysuj, { id, wLiscie }) => [czesci('Menu ról', [['Treść', [...grupa('Gdzie wysłać', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana)), podpis('Wiadomość'), pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Opis', obszar(x, 'opis', 1500, 3, zmiana)))]],
    ['Role', [...grupa('Role do wyboru', ...x.role.map((r, n) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, wybierak(`Rola ${n + 1}`, r.rola, zListy(c.listy.rozdawane, '@', 'Wybierz rolę'), (v) => { r.rola = v; zmiana(); }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń rolę ${n + 1}`, disabled: x.role.length < 2, onclick: () => { x.role.splice(n, 1); rysuj(); } }, ico('kosz'))),
      h('div', { klasa: 'dwa' }, poleIkony(r, 'emoji', zmiana, `Ikona roli ${n + 1}`), linia(r, 'nazwa', 60, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Napis, domyślnie nazwa roli' })))),
    x.role.length < 25 && h('button', { klasa: 'dodaj', onclick: () => { x.role.push({ rola: '', nazwa: '', emoji: '' }); rysuj(); } }, ico('plus', 18), 'Dodaj rolę')), !c.listy.rozdawane.length && h('div', { klasa: 'uwaga' }, 'Bot nie może rozdawać żadnej roli. Na Discordzie przesuń rolę bota nad role, które ma nadawać.')]],
    ['Wygląd', [...grupa('Wygląd i zasady', tak('Tylko jedna rola naraz', x, 'jedna', zmiana), wyborW('Role jako', x, 'uklad', [['przyciski', 'Przyciski'], ['menu', 'Lista rozwijana']], rysuj), x.uklad !== 'menu' && wyborW('Kolor przycisków', x, 'przyciski', BARWY_P, zmiana), id && zdjecie(c.baza, `rola-${id}`, x.zdjecie, (v) => { x.zdjecie = v; wLiscie('zdjecie', v); rysuj(); }), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))), ...ozdoby(x, zmiana)]]])],
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), kolor: x.kolor, tytul: x.tytul, tresc: x.opis, obraz: adresZdjecia(c.baza, `rola-${x.id}`, x.zdjecie), ozdoby: { ...x.ozdoby, serwer: c.s.nazwa }, dol: x.uklad === 'menu' ? h('div', { klasa: 'dmenu' }, 'Wybierz rolę', h('span', {}, '⌄')) : h('div', { klasa: 'przyciski' }, x.role.map((r) => h('span', { klasa: `dbtn ${KL[x.przyciski ?? 'szary']}` }, r.emoji && znak(r.emoji), r.nazwa || c.listy.role.find((y) => y.id === r.rola)?.nazwa || 'Rola'))), stopka: x.jedna && 'Możesz mieć jedną z tych ról naraz' }),
});

// ---------- ogłoszenia ----------
const ogloszenia = (main, c) => kolekcja(main, c, {
  trasa: 'ogloszenia', tytul: 'Ogłoszenia', dodaj: 'Nowe ogłoszenie', pusto: 'Nie ma jeszcze ogłoszeń', zOdpowiedzi: (d) => d.ogloszenia, id: (x) => x.id, napis: (x) => x.tytul || x.tresc.slice(0, 60), opis: (x) => (x.wl && x.kiedy ? data(x.kiedy) : x.stan),
  nowy: () => ({ tytul: '', tresc: '', kolor: '#5865f2', kanal: '', oznacz: '', kiedy: null, powtarzaj: 'raz', wl: false, zdjecie: null, zdjecieDol: false, linki: [] }), cialo: (x) => ({ ogloszenie: x }), usun: (id) => ({ id }), pytanie: () => 'Usunąć to ogłoszenie z panelu? Wysłane wiadomości zostaną na Discordzie.',
  formularz: (x, zmiana, rysuj, { id, teraz, nowaLista, wLiscie }) => {
    const wyslij = h('button', { klasa: 'gl', onclick: async () => { if (!x.kanal) return powiedz('Wybierz kanał', true); if (!(await potwierdz(`Wysłać teraz na ${kanalNazwa(c.listy, x.kanal)}?`, 'Wyślij')) || ((stan.niezapisane || !id) && !(await main.zapisz()))) return; zajety(wyslij, async () => { const d = await api(`${c.baza}/ogloszenia/wyslij`, { id: teraz() }); powiedz('Wysłano'); nowaLista(d.ogloszenia); }); } }, 'Wyślij teraz');
    const szablon = h('button', { klasa: 'cichy', onclick: () => wybierzSzablon(({ nazwa, ...s }) => { delete x.baner; if (x.zdjecie) delete s.baner; Object.assign(x, s); rysuj(); }) }, 'Użyj szablonu');
    const styl = h('button', { klasa: 'cichy', onclick: () => wybierzStyl(x, (s) => { x.kolor = s.kolor ?? x.kolor; x.ozdoby = { ...x.ozdoby, ...s.ozdoby }; rysuj(); }) }, 'Zmień styl');
    return [czesci('Ogłoszenie', [
      ['Treść', [...grupa('Gdzie wysłać', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), wyborW('Kogo oznaczyć', x, 'oznacz', [['', 'Nikogo'], ['wszyscy', '@everyone'], ...c.listy.role.map((r) => [r.id, `@${r.nazwa}`])], zmiana)), h('div', { klasa: 'dwa' }, podpis('Wiadomość'), szablon), pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Treść', obszar(x, 'tresc', 3500, 4, zmiana)))]],
      ['Wygląd', [h('div', { klasa: 'nad-forma' }, styl), ...grupa(id ? 'Zdjęcie i kolor' : 'Kolor', id && zdjecie(c.baza, `ogl-${id}`, x.zdjecie, (z) => { const bylo = stan.niezapisane; x.zdjecie = z; wLiscie('zdjecie', z); rysuj(); if (!bylo) { stan.niezapisane = false; main.czysto(); } }), x.zdjecie && tak('Zdjęcie pod tekstem', x, 'zdjecieDol', zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))), !id && h('p', { klasa: 'maly odstep' }, 'Własne zdjęcie dodasz po pierwszym zapisaniu.'), ...ozdoby(x, zmiana), ...linkiForm(x, zmiana, rysuj)]],
      ['Kiedy', [...grupa('Kiedy', tak('Wyślij o wybranej porze', x, 'wl', () => { if (x.wl && !(x.kiedy > Date.now())) x.kiedy = Math.ceil((Date.now() + 3600000) / 3600000) * 3600000; rysuj(); }),
        x.wl && wiersz('Data', poleDaty('Data', x, 'kiedy', zmiana)), x.wl && wyborW('Powtarzaj', x, 'powtarzaj', [['raz', 'Nie'], ['dzien', 'Codziennie'], ['tydzien', 'Co tydzień'], ['miesiac', 'Co miesiąc']], zmiana), x.stan && wiersz('Stan', h('span', { klasa: 'w' }, x.stan))),
      x.wl && h('p', { klasa: 'maly odstep' }, 'Bot musi być wtedy włączony.')]]]), !x.wl && doBoku(wyslij)];
  },
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), ping: x.oznacz === 'wszyscy' ? '@everyone' : x.oznacz && `@${c.listy.role.find((r) => r.id === x.oznacz)?.nazwa ?? 'rola'}`, kolor: x.kolor, tytul: x.tytul, tresc: x.tresc || 'Treść ogłoszenia', obraz: x.zdjecie ? adresZdjecia(c.baza, `ogl-${x.id}`, x.zdjecie) : x.baner && `gotowe/${x.baner}`, obrazDol: x.zdjecieDol, linki: x.linki, ozdoby: { ...x.ozdoby, serwer: c.s.nazwa } }),
});

// ---------- własne komendy ----------
const komendy = (main, c) => kolekcja(main, c, {
  trasa: 'komendy', tytul: 'Własne komendy', dodaj: 'Nowa komenda', pusto: 'Nie ma jeszcze własnych komend', zOdpowiedzi: (d) => d.komendy, id: (x) => x.id, napis: (x) => `/${x.nazwa}`, opis: (x) => x.opis,
  nowy: () => ({ nazwa: '', opis: '', tresc: '', ramka: true, tytul: '', kolor: '#5865f2', ukryta: false }), cialo: (x) => ({ komenda: x }), usun: (id) => ({ id }), pytanie: (x) => `Usunąć komendę /${x.nazwa}?`,
  formularz: (x, zmiana, rysuj) => [czesci('Komenda', [['Komenda', [pola(pole('Nazwa', linia(x, 'nazwa', 32, zmiana, { autocapitalize: 'none', placeholder: 'regulamin' }), 'Małe litery, bez spacji'), pole('Opis', linia(x, 'opis', 100, zmiana), 'Widać go na liście komend'), pole('Odpowiedź', obszar(x, 'tresc', 1900, 6, zmiana), 'Możesz wpisać {osoba}, {serwer}, {numer} i {kanal}'))]],
    ['Wygląd', [...grupa(null, tak('Odpowiedź w ramce', x, 'ramka', rysuj), x.ramka && wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); })), tak('Widzi ją tylko ta osoba', x, 'ukryta', zmiana)), ...(x.ramka ? [pola(pole('Tytuł ramki', liniaE(x, 'tytul', 200, zmiana))), ...ozdoby(x, zmiana)] : [])]]])],
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: `/${x.nazwa || 'komenda'}`, bezRamki: !x.ramka, ozdoby: { ...x.ozdoby, serwer: c.s.nazwa }, kolor: x.kolor, tytul: x.tytul, tresc: wstaw(x.tresc || 'Odpowiedź', { osoba: 'Ala', serwer: c.s.nazwa, numer: '128', kanal: '#ogólny' }) }),
});

// ---------- poziomy ----------
async function poziomy(main, c) {
  let d = await api(`${c.baza}/poziomy`), u = d.ustawienia;
  const zmiana = naglowek(main, 'Poziomy', async () => { d = await api(`${c.baza}/poziomy`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const a = h('div', { klasa: 'lewa' }), b = h('div', { klasa: 'lewa' });
  main.append(h('div', { klasa: 'kolumny' }, a, b));
  const zRys = () => { zmiana(); rysuj(); };
  function rysuj() {
    podmien(a, czesci('Poziomy', [['Punkty', [...grupa(null, wyborW('Tempo', u, 'tempo', [[0.5, 'Wolne'], [1, 'Zwykłe'], [1.5, 'Szybsze'], [2, 'Podwójne'], [3, 'Potrójne']], zmiana, 'Punkty wpadają najwyżej raz na minutę'), tak('Punkty za kanały głosowe', u, 'glosowe', zmiana, 'Co minutę, gdy są tam co najmniej dwie osoby z włączonym mikrofonem')), wiecej('Kanały bez punktów', 'Na przykład kanał do komend bota', h('div', { klasa: 'temat' }, wiele('Kanały bez punktów', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana)))]],
      ['Awans', [...grupa(null, wyborW('Wiadomość', u, 'ogloszenie', [['kanal', 'Tam, gdzie ktoś pisze'], ['wybrany', 'Na wybranym kanale'], ['nie', 'Bez wiadomości']], zRys), u.ogloszenie === 'wybrany' && wyborW('Kanał', u, 'kanal', zListy(c.listy.kanaly, '#'), zmiana)),
      u.ogloszenie !== 'nie' ? pola(pole('Treść', liniaE(u, 'tresc', 500, zmiana), 'Możesz wpisać {osoba}, {poziom} i {serwer}')) : '',
      ...(u.ogloszenie !== 'nie' ? grupa('Wygląd', tak('Karta ze zdjęciem osoby', u, 'karta', zRys), u.karta && wiersz('Kolor paska', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); })), u.karta && wiersz('Świecący pasek', polePaska(u.ozdoby, 'pasek', zmiana))) : [])]],
      ['Nagrody', [...grupa(null, ...u.nagrody.map((n, i) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, wpis({ klasa: 'wpis ik szerszy', type: 'number', min: 1, max: 500, 'aria-label': 'Poziom', value: n.poziom, oninput: (e) => { n.poziom = Number(e.target.value); zmiana(); } }), wybierak('Rola za poziom', n.rola, zListy(c.listy.rozdawane, '@', 'Wybierz rolę'), (v) => { n.rola = v; zmiana(); }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń nagrodę za poziom ${n.poziom}`, onclick: () => { u.nagrody.splice(i, 1); zRys(); } }, ico('kosz'))))),
        h('button', { klasa: 'dodaj', disabled: u.nagrody.length >= 30, onclick: () => { u.nagrody.push({ poziom: (u.nagrody.at(-1)?.poziom ?? 0) + 5, rola: '' }); zRys(); } }, ico('plus', 18), 'Dodaj nagrodę'))]]]));
    podmien(b, podpis('Ranking'), h('div', { klasa: 'karta' }, d.ranking.length ? d.ranking.map((r, i) => {
      const x = h('button', { klasa: 'tekstowy', 'aria-label': `Zmień punkty: ${r.nazwa}`, onclick: async () => { const t = await zapytaj(`Punkty: ${r.nazwa}. Wpisz 0, żeby usunąć z rankingu.`, r.xp); if (t === null) return; if (!/^\d+$/.test(t.trim())) return powiedz('Wpisz liczbę', true); zajety(x, async () => { d = await api(`${c.baza}/poziomy/punkty`, { id: r.id, xp: Number(t) }); rysuj(); }); } }, 'Zmień');
      return h('div', { klasa: 'wiersz' }, h('span', { klasa: 'miejsce' }, i + 1), h('span', { klasa: 'n' }, r.nazwa, h('small', {}, `Poziom ${r.poziom}, ${r.xp} pkt`), h('span', { klasa: 'postep' }, h('i', { styl: { width: `${(r.reszta / r.cel) * 100}%` } }))), x);
    }) : pusto('Nikt nie ma jeszcze punktów')));
  }
  rysuj();
}

// ---------- konkursy ----------
async function konkursy(main, c) {
  let { konkursy: l } = await api(`${c.baza}/konkursy`);
  const nowy = () => ({ nagroda: '', opis: '', kanal: '', ile: 1, kolor: '#f1c40f', napis: '', baner: '', ozdoby: { pasek: 'iskry-zloty', gdzie: 'tytul' }, koniec: Math.ceil((Date.now() + 86400000) / 3600000) * 3600000 });
  let x = nowy();
  naglowek(main, 'Konkursy');
  const srodek = h('div', { klasa: 'lewa' }), prawa = h('div', { klasa: 'prawa' }), widok = h('div'), spis = h('div');
  prawa.append(widok, spis);
  main.append(h('div', { klasa: 'kolumny' }, srodek, prawa));
  const zmiana = () => widok.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), kolor: x.kolor, tytul: `:k_prezent: ${x.nagroda || 'Nagroda'}`, tresc: `${x.opis ? `${x.opis}\n---\n` : ''}:k_zegar: Koniec: ${x.koniec ? data(x.koniec) : 'wybierz datę'}\n:k_puchar: Zwycięzców: **${x.ile}**\n:k_osoba: Bierze udział: **0**`, dol: h('div', { klasa: 'przyciski' }, h('span', { klasa: 'dbtn z' }, znak(':k_prezent:'), x.napis || 'Biorę udział')), obraz: x.baner && `gotowe/${x.baner}`, ozdoby: { ...x.ozdoby, serwer: c.s.nazwa } }));
  function formularz() {
    const btn = h('button', { klasa: 'gl', onclick: () => zajety(btn, async () => { l = (await api(`${c.baza}/konkursy`, x)).konkursy; powiedz('Konkurs wystartował'); x = nowy(); formularz(); zmiana(); rysuj(); }) }, 'Zacznij konkurs');
    podmien(srodek, czesci('Konkurs', [['Treść', [...grupa('Gdzie wysłać', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana)), podpis('Nagroda'), pola(pole('Nagroda', liniaE(x, 'nagroda', 200, zmiana)), pole('Opis', obszar(x, 'opis', 1000, 3, zmiana)))]],
      ['Zasady', [...grupa(null, wiersz('Koniec', poleDaty('Koniec', x, 'koniec', zmiana)), wyborW('Zwycięzcy', x, 'ile', [1, 2, 3, 5, 10, 20].map((n) => [n, String(n)]), zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
      ]], ['Wygląd', [...grupa(null, wiersz('Zdjęcie', h('div', { klasa: 'obok' }, x.baner && h('button', { klasa: 'tekstowy zly', onclick: () => { x.baner = ''; formularz(); zmiana(); } }, 'Usuń'), h('button', { klasa: 'tekstowy', onclick: () => wybierzGotowy((id) => { x.baner = id; formularz(); zmiana(); }) }, 'Wybierz'))), h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, h('span', {}, 'Napis na przycisku'), linia(x, 'napis', 40, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Biorę udział' })))), ...ozdoby(x, zmiana)]]]), h('div', { klasa: 'na-dole' }, btn));
  }
  function rysuj() {
    const akcja = (k, n, co) => { const b = h('button', { klasa: 'tekstowy', onclick: async () => (await potwierdz(`${n}: ${k.nagroda}?`, n)) && zajety(b, async () => { l = (await api(`${c.baza}/konkursy/${co}`, { id: k.id })).konkursy; powiedz('Gotowe'); rysuj(); }) }, n); return b; };
    podmien(spis, podpis('Konkursy'), h('div', { klasa: 'karta' }, l.length ? l.map((k) => wiersz(h('span', {}, zEmotkami(k.nagroda)), k.zakonczony ? akcja(k, 'Losuj ponownie', 'losuj') : akcja(k, 'Zakończ teraz', 'zakoncz'), `${kanalNazwa(c.listy, k.kanal)}, osób: ${k.osob}, ${k.zakonczony ? 'zakończony' : `do ${data(k.koniec)}`}`)) : pusto('Nie było jeszcze konkursów')));
  }
  formularz(); zmiana(); rysuj();
}

// ---------- logi ----------
async function logi(main, c) {
  let { wpisy } = await api(`${c.baza}/logi`), typ = 0, q = '', ile = 100;
  const TYPY = [['Wszystko', null], ['Tickety', 'tickety'], ['Moderacja', 'moderacja'], ['Osoby', 'osoby'], ['Panel', 'ustawienia']];
  const odsw = h('button', { klasa: 'cichy', onclick: () => zajety(odsw, async () => { ({ wpisy } = await api(`${c.baza}/logi`)); rysuj(); }) }, 'Odśwież');
  naglowek(main, 'Historia zmian', null, odsw);
  const zak = h('div'), karta = h('div');
  main.append(h('div', { klasa: 'waski' }, h('div', { klasa: 'szukaj' }, wpis({ type: 'search', placeholder: 'Szukaj', 'aria-label': 'Szukaj w logach', oninput: (e) => { q = e.target.value.toLowerCase(); rysuj(); } })), zak, karta));
  function rysuj() {
    zak.replaceChildren(zakladki(TYPY.map(([n]) => n), typ, (i) => { typ = i; ile = 100; rysuj(); }, 'Rodzaj'));
    const l = wpisy.filter((w) => (!TYPY[typ][1] || w.typ === TYPY[typ][1]) && (!q || `${w.tytul} ${w.opis} ${w.kto}`.toLowerCase().includes(q)));
    const dni = new Map();
    for (const w of l.slice(0, ile)) { const d = new Date(w.t).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' }); if (!dni.has(d)) dni.set(d, []); dni.get(d).push(w); }
    podmien(karta, ...(l.length ? [...dni].flatMap(([d, ww]) => grupa(d, ...ww.map((w) => wiersz(w.tytul, h('span', { klasa: 'w' }, godzina(w.t)), [w.opis, w.kto].filter(Boolean).join(' · '))))) : [h('div', { klasa: 'karta' }, pusto('Nic tu nie ma'))]), l.length > ile ? h('button', { klasa: 'cichy', onclick: () => { ile += 200; rysuj(); } }, 'Pokaż więcej') : '');
  }
  rysuj();
}

// ---------- ustawienia ----------
async function ustawieniaWidok(main, c) {
  const zapamietane = await urzadzenia();
  const u = await api(`${c.baza}/ustawienia`), st = { ...c.bot.status };
  const zmiana = naglowek(main, 'Ustawienia', async () => { await api(`${c.baza}/ustawienia`, u); c.bot.status = (await api(`bot/${c.bot.id}/status`, st)).status; });
  const nazwa = wpis({ value: c.bot.nazwaDiscord, maxlength: 32, minlength: 2, 'aria-label': 'Nazwa bota' });
  const btnN = h('button', { klasa: 'cichy', onclick: () => zajety(btnN, async () => { await api(`bot/${c.bot.id}/nazwa`, { nazwa: nazwa.value }); powiedz('Nazwa zmieniona'); }) }, 'Zmień nazwę');
  const plik = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true, onchange: (e) => { const p = e.target.files[0]; if (!p) return; if (p.size > 8 * 1024 * 1024) return powiedz('Zdjęcie może mieć najwyżej 8 MB', true); zajety(btnZ, async () => { await api(`bot/${c.bot.id}/avatar`, p, { typ: 'application/octet-stream' }); powiedz('Zdjęcie bota zmienione'); }); } });
  const btnZ = h('button', { klasa: 'tekstowy', onclick: () => plik.click() }, 'Wybierz');
  const akcenty = h('div', { klasa: 'kolory' });
  const rysujAkcenty = () => akcenty.replaceChildren(...AKCENTY.map(([n, k], i) => h('button', { 'aria-label': n, 'aria-pressed': String(motyw.kolor === i), onclick: () => { ustawMotyw({ kolor: i }); rysujAkcenty(); } }, h('span', { styl: { background: k } }))));
  rysujAkcenty();
  main.append(h('div', { klasa: 'kolumny' }, h('div', { klasa: 'lewa' },
    ...grupa('Kanały', wyborW('Logi moderacji', u, 'logi', zListy(c.listy.kanaly, '#', 'Brak'), zmiana), wyborW('Sugestie', u, 'sugestie', zListy(c.listy.kanaly, '#', 'Brak'), zmiana, 'Tu trafia /sugestia')),
    ...grupa('Status bota', wyborW('Dostępność', st, 'dostepnosc', [['online', 'Dostępny'], ['idle', 'Zaraz wracam'], ['dnd', 'Nie przeszkadzać'], ['invisible', 'Niewidoczny']], zmiana), wyborW('Rodzaj', st, 'typ', [['gra', 'Gra w'], ['slucha', 'Słucha'], ['oglada', 'Ogląda'], ['wlasny', 'Własny tekst']], zmiana)),
    pola(pole('Tekst statusu', linia(st, 'tekst', 120, zmiana), 'Widać go pod nazwą bota na wszystkich serwerach')),
    podpis('Profil bota'), h('div', { klasa: 'karta' }, h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, nazwa, btnN)), wiersz('Zdjęcie bota', h('div', {}, btnZ, plik), 'Discord pozwala na kilka zmian na godzinę'))),
  h('div', { klasa: 'lewa' }, zapamietane, ...grupa('Wygląd panelu', wiersz('Kolor zaznaczenia', akcenty), wiersz('Światło za myszką', przelacznik('Światło za myszką', motyw.swiatlo, (swiatlo) => ustawMotyw({ swiatlo }))), wiersz('Mniejsze odstępy', przelacznik('Mniejsze odstępy', motyw.gesto, (gesto) => ustawMotyw({ gesto })))),
    ...grupa('Kopia', wiersz('Dane tego serwera', h('a', { klasa: 'tekstowy srodek', href: `/api/${c.baza}/kopia`, download: '' }, 'Pobierz'), 'Kopia robi się też sama raz dziennie. Zawiera prywatne dane, nie wysyłaj jej nikomu')))));
}

// ---------- tickety ----------
async function tickety(main, { bot, s, baza, listy, wybor }) {
  let dane = await api(`${baza}/tickety`);
  let u = dane.ustawienia, mj = dane.miejsca, tab = Number(wybor?.zakladka ?? 0);
  const wyslij = async (opublikuj) => {
    const d = await api(`${baza}/tickety`, { ustawienia: u, miejsca: mj, opublikuj });
    dane = d; u = d.ustawienia; mj = d.miejsca;
    rysuj();
    return { uwaga: d.uwaga, napis: d.opublikowany ? 'Zapisano i zmieniono na Discordzie' : 'Zapisano' };
  };
  const publikuj = h('button', { klasa: 'gl', onclick: () => zajety(publikuj, async () => { const d = await wyslij(true); main.czysto(); powiedz(d.uwaga ?? d.napis, Boolean(d.uwaga)); }) }, 'Wyślij na Discorda');
  const zmianaN = naglowek(main, 'Tickety', () => wyslij(false), publikuj);
  main.cofnij = async () => { dane = await api(`${baza}/tickety`); u = dane.ustawienia; mj = dane.miejsca; rysuj(); };
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' }), uwagi = h('div');
  main.append(uwagi, h('div', { klasa: 'kolumny' }, lewa, prawa));
  const zmiana = () => { zmianaN(); pokazPodglad(); };
  function pokazUwagi() {
    uwagi.replaceChildren(...[
      dane.braki.length && h('div', { klasa: 'uwaga brak-praw' }, h('div', {}, h('b', {}, 'Zostało do ustawienia'), h('small', {}, `${dane.braki.join('. ')}.`)), tab < 4 && h('button', { klasa: 'cichy', onclick: () => { tab = 4; rysuj(); } }, 'Ustaw')),
      dane.logiPubliczne && h('div', { klasa: 'uwaga' }, 'Kanał z zapisami rozmów widzą wszyscy na serwerze. Ukryj go na Discordzie, bo trafiają tam prywatne rozmowy.'),
    ].filter(Boolean));
  }
  const wlacznik = (n, k, opis) => wiersz(n, przelacznik(n, u[k], (v) => { u[k] = v; zmiana(); }), opis);
  const lista = (n, k, opcje, znak = '') => wiersz(n, wybierak(n, mj[k] ?? '', znak ? zListy(opcje, znak) : zListy(opcje, '', 'Wybierz kategorię'), (v) => { mj[k] = v; zmiana(); }, znak ? undefined : 'kategoria'));
  const liczby = (n, k, opcje, opis) => { const x = h('select', { 'aria-label': n, onchange: (e) => { u[k] = Number(e.target.value); zmiana(); } }, opcje.map(([v, t]) => h('option', { value: v }, t))); x.value = u[k]; return wiersz(n, x, opis); };
  const usunBtn = (n, f, wyl) => h('button', { klasa: 'tekstowy', 'aria-label': n, disabled: wyl, onclick: f }, ico('kosz'));

  const TABY = [['Wiadomość', () => {
    return [h('h2', { klasa: 'podpis' }, 'Wiadomość'), h('div', { klasa: 'karta pola' }, pole('Tytuł', liniaE(u, 'tytul', 100, zmiana)), pole('Opis', obszar(u, 'opis', 500, 3, zmiana)), pole('Dopisek na dole', liniaE(u, 'stopka', 150, zmiana, { placeholder: 'Na przykład godziny pracy' })))];
  }], ['Wygląd', () => {
    return [...grupa('Zdjęcie i kolor', zdjecie(baza, 'tickety', u.zdjecie, (z) => { u.zdjecie = z; if (z) u.pokazZdjecie = true; rysuj(); zmiana(); }), u.zdjecie && wlacznik('Pokaż zdjęcie', 'pokazZdjecie'), wiersz('Kolor paska', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); }))),
      ...ozdoby(u, zmiana, { stopka: false, data: false })];
  }], ['Tematy', () => {
    return [...grupa('Jak pokazać tematy', kafelki('Tematy jako', u.uklad, [['lista', 'Wiersze', 'Opis i przycisk obok'], ['przyciski', 'Przyciski', 'Jeden obok drugiego'], ['menu', 'Lista', 'Rozwija się po kliknięciu']], (v) => { u.uklad = v; rysuj(); zmiana(); }), u.uklad !== 'menu' && wyborW('Kolor przycisków', u, 'przyciski', BARWY_P, zmiana), u.uklad === 'lista' && h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, h('span', {}, 'Napis na przycisku'), linia(u, 'napis', 30, zmiana, { 'aria-label': 'Napis na przycisku' })))),
      ...grupa('Tematy', ...u.typy.map((t, n) => h('div', { klasa: 'temat' },
        h('div', { klasa: 'dwa' }, poleIkony(t, 'emoji', zmiana, `Ikona tematu ${n + 1}`), wpis({ 'aria-label': 'Nazwa tematu', placeholder: 'Nazwa', value: t.nazwa, maxlength: 40, oninput: (e) => { t.nazwa = e.target.value; zmiana(); } }), przelacznik(`Pokaż temat ${t.nazwa}`, t.wl, (v) => { t.wl = v; zmiana(); })),
        h('div', { klasa: 'dwa' }, wpis({ 'aria-label': 'Opis tematu', placeholder: 'Opis', value: t.opis, maxlength: 100, oninput: (e) => { t.opis = e.target.value; zmiana(); } }), u.uklad !== 'menu' && wybierak(`Kolor przycisku ${n + 1}`, t.przycisk ?? '', [['', 'Kolor wspólny'], ...BARWY_P], (v) => { t.przycisk = v; zmiana(); }), usunBtn(`Usuń temat ${t.nazwa}`, () => { u.typy.splice(n, 1); rysuj(); zmiana(); }, u.typy.length === 1)))),
      u.typy.length < 8 && h('button', { klasa: 'dodaj', onclick: () => { u.typy.push({ nazwa: '', opis: '', emoji: '', wl: true }); rysuj(); zmiana(); lewa.querySelectorAll('.temat:last-of-type [aria-label="Nazwa tematu"]')[0]?.focus(); } }, ico('plus', 18), 'Dodaj temat'))];
  }], ['Formularz', () => [...grupa('Pytania', ...u.pytania.map((p, n) => h('div', { klasa: 'temat' },
    h('div', { klasa: 'dwa' }, wpis({ 'aria-label': `Pytanie ${n + 1}`, placeholder: 'Pytanie', value: p.tekst, maxlength: 45, oninput: (e) => { p.tekst = e.target.value; zmiana(); } }), usunBtn(`Usuń pytanie ${n + 1}`, () => { u.pytania.splice(n, 1); u.pytania[0].wymagane = true; rysuj(); zmiana(); }, u.pytania.length === 1)),
    h('div', { klasa: 'dwa' }, h('span', { klasa: 'maly' }, 'Długa odpowiedź'), przelacznik('Długa odpowiedź', p.dlugie, (v) => { p.dlugie = v; zmiana(); })),
    n > 0 && h('div', { klasa: 'dwa' }, h('span', { klasa: 'maly' }, 'Wymagane'), przelacznik('Wymagane', p.wymagane, (v) => { p.wymagane = v; zmiana(); })))),
  u.pytania.length < 5 && h('button', { klasa: 'dodaj', onclick: () => { u.pytania.push({ tekst: '', dlugie: false, wymagane: false }); rysuj(); zmiana(); } }, ico('plus', 18), 'Dodaj pytanie')),
  ...grupa('Zasady', liczby('Otwarte naraz', 'limit', [1, 2, 3, 4, 5].map((v) => [v, `${v} na osobę`])), wlacznik('Podpowiedzi z FAQ', 'podpowiedzi', 'Pokaż w tickecie pasującą odpowiedź'))]],
  ['Gdzie', () => [...grupa('Gdzie i kto', lista('Kanał z panelem', 'panel', listy.kanaly, '#'), lista('Obsługa', 'rola', listy.role, '@'), lista('Kategoria ticketów', 'kategoria', listy.kategorie)),
    h('h2', { klasa: 'podpis' }, 'Powitanie w tickecie'), h('div', { klasa: 'karta pola' }, pole('Treść', obszar(u, 'powitanie', 300, 3, zmiana)))]],
  ['Zamykanie', () => [...grupa('Po zamknięciu', lista('Zapisy rozmów', 'logi', listy.kanaly, '#'), wlacznik('Kopia dla autora', 'kopia', 'Zapis rozmowy w wiadomości prywatnej'), liczby('Usunięcie kanału', 'zwloka', [...new Set([0, 5, 15, 30, 60, u.zwloka])].sort((a, b) => a - b).map((v) => [v, v ? `Po ${v} s` : 'Od razu']))), ...grupa('Ocena', wlacznik('Prośba o ocenę', 'ocena', 'Od 1 do 5 gwiazdek'))]]];

  function pokazPodglad() {
    const kanal = listy.kanaly.find((k) => k.id === mj.panel)?.nazwa ?? 'kanał';
    const t = u.typy.find((x) => x.wl) ?? u.typy[0];
    const nazwa = (x) => [x.emoji && znak(x.emoji), x.emoji && ' ', x.nazwa || 'Bez nazwy'].filter(Boolean);
    const KOL = (x) => KL[x.przycisk || u.przyciski];
    const linijka = () => u.ozdoby?.pasek && pasekImg(u.ozdoby.pasek);
    const aktywne = u.typy.filter((x) => x.wl);
    const opisy = () => aktywne.map((x) => h('div', { klasa: 'opis' }, h('b', {}, nazwa(x)), x.opis && h('small', {}, tekst(x.opis))));
    const ramka = (...d) => h('div', { klasa: 'ramka', styl: { borderLeftColor: u.ozdoby?.bezKoloru ? 'transparent' : u.kolor } }, ...d.flat(2).filter(Boolean));
    const btn = (x, k = '') => h('span', { klasa: `dbtn ${k}` }, x);
    const WID = [
      [`# ${kanal}`, () => ramka(u.zdjecie && u.pokazZdjecie && h('img', { src: adresZdjecia(baza, 'tickety', u.zdjecie), alt: 'Zdjęcie w panelu' }), h('div', { klasa: 'zminiatura' }, h('div', {}, h('h3', {}, tekst(u.tytul)), u.ozdoby?.gdzie !== 'dol' && linijka(), h('div', { klasa: 'tresc' }, tekst(u.opis))), u.ozdoby?.ikona && litera(s.nazwa)), u.ozdoby?.gdzie && u.ozdoby.gdzie !== 'tytul' && linijka(), h('hr'),
        u.uklad === 'lista' ? aktywne.map((x) => h('div', { klasa: 'rzad' }, h('div', {}, h('b', {}, nazwa(x)), h('small', {}, tekst(x.opis))), btn(u.napis || 'Otwórz', KOL(x))))
          : [...opisy(), h('hr'), u.uklad === 'menu' ? h('div', { klasa: 'dmenu' }, 'Wybierz temat', h('span', {}, '⌄')) : h('div', { klasa: 'przyciski' }, aktywne.map((x) => btn(nazwa(x), KOL(x))))],
        u.stopka && h('div', { klasa: 'dmaly' }, tekst(u.stopka)))],
      ['Okno formularza', () => ramka(h('h3', {}, `Nowy ticket: ${t.nazwa}`), u.pytania.map((p) => h('div', { klasa: 'dpole' }, h('b', {}, p.tekst || 'Pytanie'), p.wymagane ? ' *' : '', h('i', { klasa: p.dlugie ? 'dl' : '' }))), h('div', { klasa: 'przyciski' }, btn('Anuluj', 's'), btn('Wyślij')))],
      [`# ${t.id ?? 'ticket'}-0001`, () => [h('p', { styl: { marginTop: '4px' } }, h('span', { klasa: 'wzmianka' }, '@Ala'), ' ', h('span', { klasa: 'wzmianka' }, `@${listy.role.find((r) => r.id === mj.rola)?.nazwa ?? 'obsługa'}`)), ramka(h('h3', {}, nazwa(t), ' #0001'), linijka(), h('div', { klasa: 'tresc' }, tekst(`${u.powitanie}\n\n:k_czeka: Czeka na obsługę, otwarty przed chwilą`)), h('hr'), u.pytania.map((p) => [h('b', {}, p.tekst || 'Pytanie'), h('div', { klasa: 'dcytat' }, 'Przykładowa odpowiedź')]).flat(), h('hr'), h('div', { klasa: 'przyciski' }, btn([znak(':k_tak:'), 'Przejmij'], 'z'), btn([znak(':k_klodka:'), 'Zamknij'], 's')))]],
      ['Wiadomość prywatna', () => (u.kopia || u.ocena ? ramka(h('h3', {}, znak(':k_klodka:'), ` ${t.nazwa} #0001 zamknięty`), h('p', {}, h('b', {}, 'Temat: '), 'Pytanie'), h('p', {}, h('b', {}, 'Serwer: '), s.nazwa), u.ocena && [h('hr'), h('p', {}, 'Jak oceniasz pomoc?')], u.kopia && h('div', { klasa: 'dmenu' }, 'ticket-0001.html'), u.ocena && h('div', { klasa: 'przyciski' }, [1, 2, 3, 4, 5].map((n) => btn([znak(':k_gwiazda:'), String(n)], 's')))) : h('p', { klasa: 'maly' }, 'Autor nie dostanie wiadomości.'))],
    ];
    const [gdzie, f] = WID[Math.max(0, tab - 2)];
    prawa.replaceChildren(h('div', { klasa: 'discord' }, h('header', {}, h('span', {}, gdzie), h('span', {}, 'Podgląd')), h('div', { klasa: 'wiad' }, znakBota(0), h('div', {}, h('b', {}, bot.nazwa), ' ', h('span', { klasa: 'znak' }, 'BOT'), f()))));
  }
  function rysuj() {
    const zak = zakladki(TABY.map(([n]) => n), tab, (i) => { tab = i; rysuj(); lewa.querySelectorAll('[role=tab]')[i].focus(); }, 'Część ticketu');
    podmien(lewa, zak, ...TABY[tab][1]().filter(Boolean));
    pokazUwagi(); publikuj.hidden = dane.opublikowany || dane.braki.length > 0; pokazPodglad();
  }
  rysuj();
}


// ---------- powiadomienia ----------
let twitchJest = true;
const powiadomienia = (main, c) => kolekcja(main, c, {
  trasa: 'powiadomienia', tytul: 'Powiadomienia', dodaj: 'Nowe powiadomienie', pusto: 'Nie ma jeszcze powiadomień', zOdpowiedzi: (d) => { twitchJest = d.twitch; return d.powiadomienia; }, id: (x) => x.id, napis: (x) => x.nazwa ?? 'Nowe', opis: (x) => x.stan || `${x.typ === 'twitch' ? 'Twitch' : 'YouTube'}${x.wl ? '' : ', wyłączone'}`,
  nowy: () => ({ typ: 'youtube', szukane: '', kanal: '', oznacz: '', tresc: '**{kanal}** ma nowy film!', wl: true, shorts: true }), cialo: (x) => ({ powiadomienie: x }), usun: (id) => ({ id }), pytanie: (x) => `Usunąć powiadomienia: ${x.nazwa}?`,
  formularz: (x, zmiana, rysuj, { id }) => {
    const tw = x.typ === 'twitch', proba = h('button', { klasa: 'cichy', onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz(`Wysłać próbną wiadomość na ${kanalNazwa(c.listy, x.kanal)}? Nikogo nie oznaczy.`, 'Wyślij')) zajety(proba, async () => { await api(`${c.baza}/powiadomienia/proba`, { id }); powiedz('Wysłano'); }); } }, 'Wyślij próbę');
    return [x.stan && h('div', { klasa: 'uwaga' }, x.stan), !id && zakladki(['YouTube', 'Twitch'], tw ? 1 : 0, (i) => { x.typ = i ? 'twitch' : 'youtube'; x.tresc = i ? '**{kanal}** właśnie nadaje!' : '**{kanal}** ma nowy film!'; rysuj(); }, 'Skąd'),
      tw && !twitchJest && h('div', { klasa: 'uwaga' }, 'Twitch nie jest jeszcze połączony. Właściciel robi to raz: Twoje boty, potem Twitch.'),
      czesci('Powiadomienie', [['Kanał', [pola(pole(tw ? 'Kanał na Twitchu' : 'Kanał na YouTube', linia(x, 'szukane', 200, zmiana, { placeholder: tw ? 'twitch.tv/nazwa' : 'youtube.com/@nazwa', spellcheck: 'false', autocapitalize: 'none' }), id ? `Teraz: ${x.nazwa}` : 'Wklej link do kanału')),
      ...grupa('Gdzie wysłać', wyborW('Kanał na Discordzie', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), wyborW('Kogo oznaczyć', x, 'oznacz', [['', 'Nikogo'], ['wszyscy', '@everyone'], ...c.listy.role.map((r) => [r.id, `@${r.nazwa}`])], zmiana))]],
      ['Wiadomość', [podpis('Wiadomość'), pola(pole('Treść', obszar(x, 'tresc', 500, 3, zmiana), 'W miejscu {kanal} pojawi się nazwa kanału. Tytuł, zdjęcie i link bot doda sam.'))]],
      ['Opcje', [...grupa(null, !tw && tak('Także krótkie filmy Shorts', x, 'shorts', zmiana), tak('Włączone', x, 'wl', zmiana)),
      h('p', { klasa: 'maly odstep' }, tw ? 'Bot sprawdza Twitcha co 2 minuty.' : 'Bot sprawdza YouTube co 5 minut. Stare filmy pomija.')]]]), id && doBoku(proba)].filter(Boolean);
  },
  podglad: (x) => { const tw = x.typ === 'twitch'; return podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), ping: x.oznacz === 'wszyscy' ? '@everyone' : x.oznacz && `@${c.listy.role.find((r) => r.id === x.oznacz)?.nazwa ?? 'rola'}`, kolor: tw ? '#9146ff' : '#ff3b3b', tytul: tw ? 'Gramy do rana' : 'Mój nowy film', tresc: wstaw(x.tresc, { kanal: x.nazwa ?? 'Nazwa kanału' }) + (tw ? '\nGra: Minecraft' : ''), obraz: 'gotowe/grafit.webp', obrazDol: true, linki: [{ napis: tw ? 'Oglądaj na żywo' : 'Obejrzyj' }] }); },
});

// ---------- auto-odpowiedzi ----------
const autoOdpowiedzi = (main, c) => kolekcja(main, c, {
  trasa: 'odpowiedzi', tytul: 'Auto-odpowiedzi', dodaj: 'Nowa odpowiedź', pusto: 'Nie ma jeszcze odpowiedzi', zOdpowiedzi: (d) => d.odpowiedzi, id: (x) => x.id, napis: (x) => x.slowa.join(', '), opis: (x) => (x.wl ? x.tresc.slice(0, 50) || 'Sama reakcja' : 'Wyłączona'),
  nowy: () => ({ slowa: [], tekstSlow: '', tryb: 'slowo', tresc: '', emotka: '', odpisz: true, przerwa: 30, kanaly: [], wl: true }), cialo: (x) => ({ odpowiedz: x }), usun: (id) => ({ id }), pytanie: () => 'Usunąć tę odpowiedź?',
  formularz: (x, zmiana) => [
    czesci('Odpowiedź', [['Treść', [podpis('Gdy ktoś napisze'), pola(pole('Słowa', wpis({ value: x.slowa.join(', '), maxlength: 1000, placeholder: 'cześć, hej, siema', oninput: (e) => { x.slowa = e.target.value.split(',').map((s) => s.trim()).filter(Boolean); zmiana(); } }), 'Oddziel przecinkami. Wystarczy jedno z nich.')), podpis('Bot zrobi to'), pola(pole('Odpowiedź', obszar(x, 'tresc', 1800, 3, zmiana), 'Możesz wpisać {osoba} i {serwer}'))]],
    ['Opcje', [...grupa(null, wyborW('Kiedy', x, 'tryb', [['slowo', 'Słowo jest w wiadomości'], ['poczatek', 'Wiadomość się tak zaczyna'], ['cala', 'To cała wiadomość']], zmiana), wyborW('Przerwa', x, 'przerwa', [[0, 'Bez przerwy'], [10, '10 sekund'], [30, '30 sekund'], [60, 'Minuta'], [300, '5 minut'], [3600, 'Godzina']], zmiana, 'Żeby bot nie zasypał czatu')), ...grupa(null, wiersz('Reakcja', poleIkony(x, 'emotka', zmiana, 'Reakcja'), 'Emotka pod wiadomością osoby'), tak('Odpisz na wiadomość', x, 'odpisz', zmiana, 'Wyłącz, żeby bot napisał zwykłą wiadomość'), tak('Włączona', x, 'wl', zmiana)),
    podpis('Tylko na kanałach'), pola(wiele('Tylko na kanałach', zListy(c.listy.kanaly, '#', null), x.kanaly, zmiana), h('span', { klasa: 'maly' }, 'Puste oznacza wszystkie kanały'))]]]),
  ],
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: x.kanaly[0] ? kanalNazwa(c.listy, x.kanaly[0]) : '# ogólny', bezRamki: true, tresc: wstaw(x.tresc || 'Treść odpowiedzi', { osoba: 'Ala', serwer: c.s.nazwa }) }),
});

// ---------- emotki ----------

// Sześć działów w menu, a w każdym zakładki u góry ekranu.
export const DZIALY = [
  { id: 'start', nazwa: 'Start', ikona: 'dom' }, { id: 'pomoc', skrot: 'Rozmowy, wygląd, pytania', nazwa: 'Tickety', ikona: 'ticket' }, { id: 'ochrona', skrot: 'Ataki, weryfikacja, kary', nazwa: 'Ochrona', ikona: 'tarcza' },
  { id: 'osoby', skrot: 'Powitania, role, głosowe', nazwa: 'Osoby', ikona: 'osoba' }, { id: 'tresci', skrot: 'Ogłoszenia, kanały', nazwa: 'Wiadomości', ikona: 'glosnik' }, { id: 'ustawienia', skrot: 'Bot, funkcje, historia', nazwa: 'Ustawienia', ikona: 'suwak' },
];
// Ikona przy każdej podkategorii w menu.
const IKONY_MENU = { przeglad: 'dom', zestaw: 'blask', rozmowy: 'czat', tickety: 'paleta', faq: 'faq', podania: 'lista', asystent: 'robot', ochrona: 'tarcza', weryfikacja: 'ptaszek', oszustwa: 'klodka', automod: 'lupa', 'pelne-logi': 'oko', moderacja: 'mlotek', powitania: 'wchodzi', role: 'etykieta', poziomy: 'trofeum', glosowe: 'glos', urodziny: 'tort', zaproszenia: 'link', zabawy: 'kostka', konkursy: 'prezent', ogloszenia: 'glosnik', powiadomienia: 'film', odpowiedzi: 'czat', tablica: 'gwiazda', kanaly: 'kratka', mapa: 'mapa', liczniki: 'wykres', komendy: 'slash', emotki: 'usmiech', ustawienia: 'suwak', funkcje: 'siatka', logi: 'zegar', nowosci: 'blask' };
export const WIDOKI = [
  ['przeglad', 'Start', 'start', przegladWidok, null, 'Wybierz, co chcesz zrobić, albo zobacz, co słychać na serwerze.'],
  ['zestaw', 'Postaw serwer', 'start', (m, c) => zestawWidok(m, c, naglowek), null, 'Wybierz zestaw, a bot zrobi kanały, role, uprawnienia i ustawienia.'],
  ['rozmowy', 'Rozmowy', 'pomoc', rozmowy, 'tickety', 'Czytaj zgłoszenia i odpisuj prosto stąd.'],
  ['tickety', 'Wygląd ticketów', 'pomoc', tickety, 'tickety', 'Co widzi osoba, która prosi o pomoc.'],
  ['faq', 'Częste pytania', 'pomoc', faq, 'faq', 'Bot sam odpowiada, gdy rozpozna pytanie.'],
  ['asystent', 'Asystent AI', 'pomoc', (m, c) => asystentWidok(m, c, naglowek), 'asystent', 'Sam odpowiada w ticketach. Czego nie wie, zostawia ekipie.'],
  ['podania', 'Podania', 'pomoc', (m, c) => podaniaWidok(m, c, naglowek), 'podania', 'Formularze dla osób, które chcą dołączyć do ekipy.'],
  ['ochrona', 'Ochrona serwera', 'ochrona', ochrona, 'ochrona', 'Zatrzymuje ataki i przywraca to, co zniknęło.'],
  ['weryfikacja', 'Weryfikacja', 'ochrona', weryfikacja, 'weryfikacja', 'Nowa osoba potwierdza, że nie jest botem, zanim zobaczy serwer.'],
  ['oszustwa', 'Oszustwa', 'ochrona', (m, c) => oszustwaWidok(m, c, naglowek), 'oszustwa', 'Usuwa fałszywe linki i wiadomości z przejętych kont.'],
  ['automod', 'Filtr czatu', 'ochrona', automod, 'automod', 'Sam usuwa spam, linki i zakazane słowa.'],
  ['pelne-logi', 'Logi serwera', 'ochrona', (m, c) => pelneLogiWidok(m, c, naglowek), 'logi', 'Usunięte wiadomości, wejścia, role i kary na jednym kanale.'],
  ['moderacja', 'Kary', 'ochrona', moderacja, 'moderacja', 'Znajdź osobę, żeby ją ostrzec, wyciszyć albo zbanować.'],
  ['powitania', 'Powitania', 'osoby', powitania, 'powitania', 'Wiadomość, gdy ktoś dołącza albo odchodzi.'],
  ['role', 'Role', 'osoby', role, 'role', 'Osoby same wybierają role przyciskami.'],
  ['poziomy', 'Poziomy', 'osoby', poziomy, 'poziomy', 'Punkty i nagrody za pisanie i rozmowy.'],
  ['glosowe', 'Kanały głosowe', 'osoby', (m, c) => glosoweWidok(m, c, naglowek), 'glosowe', 'Każdy może zrobić własny kanał, który znika, gdy jest pusty.'],
  ['urodziny', 'Urodziny', 'osoby', (m, c) => urodzinyWidok(m, c, naglowek), 'urodziny', 'Bot składa życzenia i daje rolę na ten dzień.'],
  ['zaproszenia', 'Zaproszenia', 'osoby', (m, c) => zaproszeniaWidok(m, c, naglowek), 'zaproszenia', 'Kto kogo zaprosił i role za zaproszenia.'],
  ['zabawy', 'Zabawy', 'osoby', (m, c) => zabawyWidok(m, c, naglowek), 'pytanie', 'Pytanie dnia i liczenie, żeby ludzie mieli po co wracać.'],
  ['konkursy', 'Konkursy', 'osoby', konkursy, 'konkursy', 'Bot losuje zwycięzców.'],
  ['ogloszenia', 'Ogłoszenia', 'tresci', ogloszenia, 'ogloszenia', 'Wyślij od razu albo o wybranej porze.'],
  ['powiadomienia', 'YouTube i Twitch', 'tresci', powiadomienia, 'powiadomienia', 'Bot napisze, gdy wyjdzie nowy film albo ruszy transmisja.'],
  ['odpowiedzi', 'Auto-odpowiedzi', 'tresci', autoOdpowiedzi, 'odpowiedzi', 'Bot sam odpisuje, gdy zobaczy wybrane słowo.'],
  ['tablica', 'Tablica', 'tresci', (m, c) => tablicaWidok(m, c, naglowek), 'tablica', 'Wiadomość z wieloma gwiazdkami trafia na osobny kanał.'],
  ['kanaly', 'Kanały', 'tresci', (m, c) => kanalyWidok(m, c, naglowek), null, 'Zrób kanały z ikoną i ozdobną nazwą albo odnów stare.'],
  ['mapa', 'Mapa na żywo', 'tresci', (m, c) => mapaWidok(m, c, naglowek), 'mapa', 'Gracze z Minecrafta albo Robloxa na mapie, prosto na kanale.'],
  ['liczniki', 'Liczniki', 'tresci', (m, c) => licznikiWidok(m, c, naglowek), 'liczniki', 'Kanały, które pokazują liczbę osób i inne dane.'],
  ['komendy', 'Własne komendy', 'tresci', komendy, 'komendy', 'Komendy z odpowiedzią, którą wymyślisz.'],
  ['emotki', 'Emotki', 'tresci', (m, c) => emotkiWidok(m, c, naglowek), null, 'Bot używa ich w wiadomościach. Możesz też dodać je na serwer, wtedy działają na czacie.'],
  ['ustawienia', 'Bot i panel', 'ustawienia', ustawieniaWidok, null, 'Nazwa, zdjęcie i status bota oraz wygląd panelu.'],
  ['funkcje', 'Funkcje', 'ustawienia', funkcjeWidok, null, 'Włącz to, czego używasz. Resztę możesz wyłączyć.'],
  ['logi', 'Historia zmian', 'ustawienia', logi, null, 'Kto i co zrobił w panelu i na serwerze.'],
  ['nowosci', 'Co nowego', 'ustawienia', nowosciWidok, null, 'Co dodano w ostatnich wersjach.'],
].map(([id, nazwa, dzial, f, modul, opis]) => ({ id, nazwa, dzial, f, modul, opis, ikona: IKONY_MENU[id] }));
// Czego można szukać: [napis, ekran, inne słowa]
export const SZUKANE = [
  ['Postaw cały serwer', 'zestaw', 'szablon template setup kanały role gotowy'], ['Fałszywe linki', 'oszustwa', 'scam phishing nitro steam'], ['Przejęte konta', 'oszustwa', 'hack scam'], ['Ranking zaproszeń', 'zaproszenia', 'invite tracker'], ['Podania do ekipy', 'podania', 'rekrutacja formularz moderator'], ['Pytanie dnia', 'zabawy', 'question of the day'], ['Liczenie', 'zabawy', 'counting'],
  ['Sztuczna inteligencja', 'asystent', 'ai groq klucz api bot odpowiada tickety chatgpt'], ['Otwarte zgłoszenia', 'rozmowy', 'tickety odpowiedz czat'], ['Zamknięte tickety', 'rozmowy', 'historia'], ['Wygląd panelu ticketów', 'tickety', 'przycisk zdjęcie kolor', 1], ['Pytania w formularzu', 'tickety', 'temat', 3], ['Obsługa', 'tickety', 'rola obsługi kto odpowiada', 4],
  ['Zatrzymuj najazdy', 'ochrona', 'raid boty atak kick'], ['Zatrzymuj niszczenie', 'ochrona', 'nuke usuwanie kanałów'], ['Kopie serwera', 'ochrona', 'backup przywróć kopia zapasowa', 2], ['Minimalny wiek konta', 'ochrona', 'młode konta'], ['Zaufane role', 'ochrona', 'admin', 1], ['Ostatnie ataki', 'ochrona', 'oddaj role powiadomienia', 3],
  ['Sprawdzanie nowych osób', 'weryfikacja', 'captcha verify zagadka bot'], ['Weryfikacja przez Robloxa', 'weryfikacja', 'gra kod roblox konto'], ['Mapa serwera Minecraft', 'mapa', 'dynmap squaremap bluemap gracze live roblox'], ['Po weryfikacji', 'weryfikacja', 'rola zweryfikowany'], ['Włącz albo wyłącz funkcję', 'funkcje', 'moduły'], ['Co dodano', 'nowosci', 'zmiany aktualizacja wersja'],
  ['Spam', 'automod', 'flood'], ['Zaproszenia na inne serwery', 'automod', 'reklama discord.gg'], ['Zakazane słowa', 'automod', 'wulgaryzmy przekleństwa'], ['Linki', 'automod', 'dozwolone strony'], ['Same wielkie litery', 'automod', 'caps'],
  ['Zbanuj, wycisz albo ostrzeż', 'moderacja', 'ban mute warn kick kara'], ['Powitanie nowych osób', 'powitania', 'rola na start'], ['Pożegnanie', 'powitania', 'odejście'], ['Menu ról', 'role', 'przyciski'], ['Ranking i punkty', 'poziomy', 'xp level aktywność'], ['Nowy konkurs', 'konkursy', 'giveaway losowanie nagroda'],
  ['Nowe ogłoszenie', 'ogloszenia', 'zaplanuj wiadomość embed'], ['Nowe kanały', 'kanaly', 'stwórz kanał głosowy tekstowy kategoria'], ['Ozdobne nazwy kanałów', 'kanaly', 'wzór ikona emotka zmień nazwę', 1], ['Zapamiętane urządzenia', 'ustawienia', 'wyloguj logowanie sesja'], ['Nowa komenda', 'komendy', 'slash'], ['Dodaj emotkę', 'emotki', 'emoji ikona'], ['Emotki na serwer', 'emotki', 'wgraj emoji serwera gry płatności blik'], ['Status bota', 'ustawienia', 'gra w słucha'], ['Zdjęcie bota', 'ustawienia', 'avatar'], ['Nazwa bota', 'ustawienia', 'nick'], ['Kanał logów moderacji', 'ustawienia', 'logi'], ['Sugestie', 'ustawienia', 'pomysły'], ['Kolor przycisków', 'ustawienia', 'wygląd motyw tło'], ['Historia zmian', 'logi', 'logi dziennik'], ['Powiadomienia o filmach', 'powiadomienia', 'youtube twitch live stream transmisja shorts'], ['Odpowiedzi na słowa', 'odpowiedzi', 'autoresponder reakcja automatyczna'], ['Najlepsze wiadomości', 'tablica', 'starboard gwiazdka reakcje'], ['Życzenia urodzinowe', 'urodziny', 'tort sto lat'], ['Punkty za kanały głosowe', 'poziomy', 'voice xp'], ['Uruchom bota ponownie', 'przeglad', 'restart włącz wyłącz pamięć ram stan'], ['Własne kanały głosowe', 'glosowe', 'tymczasowe stwórz kanał voice limit'], ['Liczba osób na kanale', 'liczniki', 'licznik statystyki online boosty'], ['Usunięte wiadomości', 'pelne-logi', 'logi kto usunął zmienione'],
].map(([napis, widok, slowa, zakladka]) => ({ napis, widok, slowa, zakladka }));
