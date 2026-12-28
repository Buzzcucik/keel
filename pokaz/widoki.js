// Ekrany panelu jednego serwera. Każdy dostaje pusty <main> i kontekst: { bot, s, baza, listy, odswiezListy, idz }.
import { AKCENTY, adresZdjecia, api, data, godzina, grupa, h, ico, kolory, litera, motyw, mozna, podglad, pole, powiedz, przelacznik, pusto, stan, temu, ustawMotyw, wiele, wiersz, wpis, wybierak, zListy, zajety, zakladki, zdjecie, znakBota } from './elementy.js';
import { dodawanie, edytor, wybierzGotowy, obrazek, poleIkony, tekst, wiersz as zEmotkami, zbior, zEmotka, znak } from './emotki.js';
import { pasek as pasekImg, poleDaty, polePaska, wybierzSzablon } from './ozdoby.js';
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
  const o = x.ozdoby = { pasek: '', gdzie: 'tytul', ikona: false, data: false, bezKoloru: false, stopka: '', ...x.ozdoby };
  return [...grupa('Ozdoby', wiersz('Świecący pasek', polePaska(o, 'pasek', zmiana)), wyborW('Miejsce paska', o, 'gdzie', [['tytul', 'Pod tytułem'], ['dol', 'Na dole'], ['oba', 'Tu i tu']], zmiana),
    ikona && tak('Ikona serwera w rogu', o, 'ikona', zmiana), tak('Bez kolorowego paska z boku', o, 'bezKoloru', zmiana), d && tak('Data i godzina na dole', o, 'data', zmiana)),
  ...(stopka ? [pola(pole('Dopisek na dole', liniaE(o, 'stopka', 150, zmiana, { placeholder: 'Na przykład nazwa serwera' })))] : [])];
}
const linkiForm = (x, zmiana, rysuj) => { x.linki ??= []; return grupa('Przyciski z linkiem', ...x.linki.map((l, n) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, poleIkony(l, 'emoji', zmiana, `Ikona przycisku ${n + 1}`), linia(l, 'napis', 60, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Napis' }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń przycisk ${n + 1}`, onclick: () => { x.linki.splice(n, 1); rysuj(); } }, ico('kosz'))), linia(l, 'url', 500, zmiana, { inputmode: 'url', 'aria-label': 'Adres', placeholder: 'https://' }))),
  x.linki.length < 5 && h('button', { klasa: 'dodaj', onclick: () => { x.linki.push({ napis: '', url: '', emoji: '' }); rysuj(); } }, ico('plus', 18), 'Dodaj przycisk')); };
const BARWY_P = [['szary', 'Szary'], ['fioletowy', 'Fioletowy'], ['zielony', 'Zielony'], ['czerwony', 'Czerwony']], KL = { szary: 's', fioletowy: '', zielony: 'z', czerwony: 'c' };
const POLA = 'Możesz wpisać {osoba}, {serwer} i {numer}';
const wstaw = (t, w) => (t ?? '').replace(/\{(\w+)\}/g, (c, k) => w[k] ?? c);

// Pasek z tytułem i przyciskiem Zapisz. "zapis" wysyła dane i zwraca odpowiedź serwera.
function naglowek(main, tytul, zapis, ...obok) {
  const napis = h('span', { klasa: 'maly', 'aria-live': 'polite' });
  const btn = zapis && h('button', { klasa: 'gl', 'data-zapisz': true, disabled: true, onclick: async () => {
    const ok = await zajety(btn, async () => { const d = await zapis(); stan.niezapisane = false; powiedz(d?.uwaga ?? 'Zapisano', Boolean(d?.uwaga)); return true; });
    btn.disabled = Boolean(ok); if (ok) napis.textContent = '';
  } }, 'Zapisz');
  main.append(h('div', { klasa: 'gora' }, h('h1', {}, tytul), h('div', {}, napis, ...obok, btn)));
  return () => { stan.niezapisane = true; btn.disabled = false; napis.textContent = 'Niezapisane zmiany'; };
}
function dwieKolumny(main) {
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  main.append(h('div', { klasa: 'kolumny' }, lewa, prawa));
  return [lewa, prawa];
}

// Ekran z listą po lewej, edycją pośrodku i podglądem po prawej.
async function kolekcja(main, c, o) {
  let lista = o.zOdpowiedzi(await api(`${c.baza}/${o.trasa}`));
  let id = null, x = null;
  const box = h('div', { klasa: 'spis' }), srodek = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  const nowy = h('button', { klasa: 'cichy', onclick: () => otworz(null) }, o.dodaj);
  const zmiana = naglowek(main, o.tytul, async () => {
    const d = await api(`${c.baza}/${o.trasa}`, o.cialo(x, id));
    lista = o.zOdpowiedzi(d);
    id = d.id ?? o.id(x);
    x = structuredClone(lista.find((y) => o.id(y) === id) ?? lista.at(-1));
    id = o.id(x);
    rysuj();
    return d;
  }, nowy);
  main.append(h('div', { klasa: 'kolumny' }, box, srodek, prawa));
  const pokaz = () => prawa.replaceChildren(o.podglad(x));
  const poZmianie = () => { zmiana(); pokaz(); };
  async function otworz(nowe) {
    if (!(await mozna())) return;
    stan.niezapisane = false;
    main.querySelector('[data-zapisz]').disabled = true;
    main.querySelector('.gora .maly').textContent = '';
    id = nowe === null ? null : nowe;
    x = id === null ? o.nowy() : structuredClone(lista.find((y) => o.id(y) === id));
    rysuj();
    if (id === null) srodek.querySelector('input,textarea')?.focus();
  }
  function rysuj() {
    podmien(box, h('div', { klasa: 'karta' }, lista.length ? lista.map((y) => h('button', { klasa: 'poz wys', 'aria-current': o.id(y) === id ? 'true' : null, onclick: () => otworz(o.id(y)) }, h('span', {}, h('span', {}, zEmotkami(o.napis(y))), h('small', {}, o.opis(y))))) : pusto(o.pusto)));
    const usun = h('button', { klasa: 'tekstowy zly', onclick: async () => (await potwierdz(o.pytanie(x), 'Usuń', true)) && zajety(usun, async () => {
      const d = await api(`${c.baza}/${o.trasa}/usun`, o.usun(id));
      lista = o.zOdpowiedzi(d); stan.niezapisane = false; powiedz(d.uwaga ?? 'Usunięto', Boolean(d.uwaga)); start();
    }) }, 'Usuń');
    podmien(srodek, ...o.formularz(x, poZmianie, () => { rysuj(); poZmianie(); }, { id, wLiscie: (k, v) => { lista.find((y) => o.id(y) === id)[k] = v; }, nowaLista: (l) => { lista = l; x = structuredClone(l.find((y) => o.id(y) === id)); rysuj(); } }).filter(Boolean), ...(id === null ? [] : [usun]));
    pokaz();
  }
  function start() { otworz(lista.length ? o.id(lista[0]) : null); }
  id = lista.length ? o.id(lista[0]) : null;
  x = id === null ? o.nowy() : structuredClone(lista[0]);
  rysuj();
}

// ---------- przegląd ----------
const czasTrwania = (s) => (s === null ? 'Brak danych' : s < 60 ? 'poniżej minuty' : s < 3600 ? `${Math.round(s / 60)} min` : s < 172800 ? `${(s / 3600).toFixed(1).replace('.', ',')} godz.` : `${Math.round(s / 86400)} dni`);
async function przegladWidok(main, c) {
  const d = await api(`${c.baza}/przeglad`);
  naglowek(main, 'Przegląd');
  const liczba = (n, w) => h('div', {}, h('b', {}, w), h('span', {}, n));
  const maks = Math.max(1, ...d.dni.map((x) => x.ile));
  main.append(h('div', { klasa: 'karta liczby' }, liczba('Osób na serwerze', d.czlonkowie), liczba('Otwarte tickety', d.otwarte), liczba('Zamknięte w tym tygodniu', d.zamknieteTydzien), liczba('Czas pierwszej odpowiedzi', czasTrwania(d.odpowiedz)), liczba(d.ocen ? `Ocena, głosów: ${d.ocen}` : 'Ocena', d.ocena ? `${d.ocena.toFixed(1).replace('.', ',')} / 5` : 'Brak danych')));
  const funkcje = h('div', { klasa: 'karta' });
  const rysuj = () => funkcje.replaceChildren(...c.listy.moduly.map((m) => wiersz(m.nazwa, przelacznik(m.nazwa, m.wl, async (wl) => {
    try { const l = await api(`${c.baza}/moduly`, { id: m.id, wl }); Object.assign(c.listy, l); powiedz(l.uwaga ?? (wl ? `Włączono: ${m.nazwa}` : `Wyłączono: ${m.nazwa}`), Boolean(l.uwaga)); } catch (e) { powiedz(e.message, true); rysuj(); }
  }), m.opis)));
  rysuj();
  main.append(h('div', { klasa: 'kolumny' },
    h('div', { klasa: 'lewa' },
      podpis('Czekają na odpowiedź'), h('div', { klasa: 'karta' }, d.czekaja.length ? d.czekaja.map((z) => h('button', { klasa: 'poz wys', onclick: () => c.idz('rozmowy', z.kanal) }, litera(z.autor), h('span', {}, z.temat, h('small', {}, `${z.autor ?? 'Nieznana osoba'}, #${String(z.numer).padStart(4, '0')}, ${temu(z.otwarty * 1000)}`)))) : pusto('Nikt nie czeka')),
      podpis('Nowe tickety w ostatnich 7 dniach'), h('div', { klasa: 'karta wykres', role: 'img', 'aria-label': d.dni.map((x) => `${x.dzien}: ${x.ile}`).join(', ') }, d.dni.map((x, n) => h('div', {}, h('b', {}, x.ile), h('i', { styl: { animationDelay: `${n * 40}ms`, height: `${Math.max(3, (x.ile / maks) * 110)}px` } }), h('span', {}, x.dzien)))),
      podpis('Ostatnio'), h('div', { klasa: 'karta' }, d.ostatnie.length ? d.ostatnie.map((w) => wiersz(w.tytul, h('span', { klasa: 'w' }, temu(w.t)), w.opis)) : pusto('Nic się jeszcze nie działo')),
      d.ranking?.length ? [podpis('Najbardziej aktywni'), h('div', { klasa: 'karta' }, d.ranking.map((r) => wiersz(r.nazwa, h('span', { klasa: 'w' }, `Poziom ${r.poziom}`))))] : null),
    h('div', { klasa: 'lewa' }, podpis('Funkcje'), funkcje)));
}

// ---------- rozmowy ----------
async function rozmowy(main, c) {
  let d = await api(`${c.baza}/rozmowy`), wybrany = c.wybor && d.otwarte.some((z) => z.id === c.wybor) ? c.wybor : d.otwarte[0]?.id, historia = false, ostatnia = '', nrCzytania = 0;
  naglowek(main, 'Rozmowy');
  const box = h('div', { klasa: 'spis' }), okno = h('div', { klasa: 'prawa' });
  main.append(h('div', { klasa: 'kolumny' }, box, okno));
  const spis = () => {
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
  naglowek(main, 'Moderacja');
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
  const zmiana = naglowek(main, 'Automoderacja', async () => { const d = await api(`${c.baza}/automod`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const a = h('div', { klasa: 'lewa' }), b = h('div', { klasa: 'lewa' });
  main.append(h('div', { klasa: 'kolumny' }, a, b));
  const poPrzecinku = (k, n) => h('textarea', { klasa: 'wpis', rows: 4, 'aria-label': n, value: u[k].join(', '), oninput: (e) => { u[k] = e.target.value.split(/[,\n]/).map((x) => x.trim()).filter(Boolean); zmiana(); } });
  const zRys = () => { zmiana(); rysuj(); };
  function rysuj() {
    podmien(a, ...grupa('Co usuwać', tak('Zaproszenia na inne serwery', u, 'zaproszenia', zmiana), tak('Spam', u, 'spam', zRys), u.spam && wyborW('Limit spamu', u, 'spamIle', [4, 5, 6, 8, 10, 15].map((n) => [n, `${n} wiadomości w 7 s`]), zmiana), tak('Dużo oznaczeń', u, 'wzmianki', zRys), u.wzmianki && wyborW('Limit oznaczeń', u, 'wzmiankiIle', [3, 5, 8, 10, 15].map((n) => [n, `${n} w wiadomości`]), zmiana), tak('Same wielkie litery', u, 'wielkie', zmiana), tak('Linki', u, 'linki', zRys, 'Poza dozwolonymi stronami')),
      ...(u.linki ? [podpis('Dozwolone strony'), pola(poPrzecinku('dozwolone', 'Dozwolone strony'))] : []), podpis('Zakazane słowa'), pola(poPrzecinku('slowa', 'Zakazane słowa'), h('span', { klasa: 'maly' }, 'Oddziel przecinkami')));
    podmien(b, ...grupa('Co potem', wyborW('Działanie', u, 'akcja', [['usun', 'Tylko usuń'], ['ostrzez', 'Usuń i ostrzeż'], ['wycisz', 'Usuń i wycisz']], zRys), u.akcja === 'wycisz' && wyborW('Czas wyciszenia', u, 'minuty', [[5, '5 minut'], [10, '10 minut'], [30, '30 minut'], [60, '1 godzina'], [1440, '1 dzień']], zmiana)),
      podpis('Pomijane kanały'), pola(wiele('Pomijane kanały', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana)), podpis('Pomijane role'), pola(wiele('Pomijane role', zListy(c.listy.role, '@', null), u.bezRol, zmiana), h('span', { klasa: 'maly' }, 'Moderatorzy i kanały ticketów są zawsze pomijane')));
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
      h('div', { klasa: 'karta' }, tak('Wysyłaj wiadomość', x, 'wl', zmiana), wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), k === 'powitanie' && tak('Oznacz osobę', x, 'oznacz', zmiana)),
      podpis('Wiadomość'), pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Treść', obszar(x, 'tresc', 1500, 4, zmiana), POLA)),
      ...grupa('Zdjęcie i kolor', zdjecie(c.baza, k, u.zdjecia[k], (z) => { u.zdjecia[k] = z; rysuj(); }), u.zdjecia[k] && tak('Pokaż zdjęcie', x, 'pokazZdjecie', zmiana), u.zdjecia[k] && tak('Zdjęcie pod tekstem', x, 'zdjecieDol', zmiana), tak('Zdjęcie profilowe osoby', x, 'awatar', zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
      ...ozdoby(x, zmiana), ...linkiForm(x, zmiana, () => { rysuj(); zmiana(); }),
      ...(k === 'powitanie' ? grupa('Rola na start', wyborW('Rola dla nowych osób', u, 'rola', zListy(c.listy.rozdawane, '@', 'Brak'), zmiana, 'Role z uprawnieniami moderatora są ukryte')) : []));
    pokaz();
  }
  rysuj();
}

// ---------- role ----------
const role = (main, c) => kolekcja(main, c, {
  trasa: 'role', tytul: 'Role', dodaj: 'Nowe menu', pusto: 'Nie ma jeszcze menu ról', zOdpowiedzi: (d) => d.menu, id: (x) => x.id, napis: (x) => x.tytul, opis: (x) => (x.wyslane ? `Na ${kanalNazwa(c.listy, x.kanal)}` : 'Niewysłane'),
  nowy: () => ({ tytul: 'Wybierz role', opis: 'Kliknij przycisk, żeby dostać rolę. Kliknij jeszcze raz, żeby ją oddać.', kolor: '#5865f2', kanal: '', jedna: false, uklad: 'przyciski', przyciski: 'szary', zdjecie: null, ozdoby: { pasek: 'neon-fiolet', gdzie: 'tytul' }, role: [{ rola: '', nazwa: '', emoji: '' }] }),
  cialo: (x) => ({ menu: x }), usun: (id) => ({ id }), pytanie: (x) => `Usunąć menu „${x.tytul}” z panelu i z Discorda?`,
  formularz: (x, zmiana, rysuj, { id, wLiscie }) => [podpis('Wiadomość'), pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Opis', obszar(x, 'opis', 1500, 3, zmiana))),
    ...grupa('Ustawienia', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), tak('Tylko jedna rola naraz', x, 'jedna', zmiana), wyborW('Role jako', x, 'uklad', [['przyciski', 'Przyciski'], ['menu', 'Lista rozwijana']], rysuj), x.uklad !== 'menu' && wyborW('Kolor przycisków', x, 'przyciski', BARWY_P, zmiana), id && zdjecie(c.baza, `rola-${id}`, x.zdjecie, (v) => { x.zdjecie = v; wLiscie('zdjecie', v); rysuj(); }), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
    ...grupa('Role do wyboru', ...x.role.map((r, n) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, wybierak(`Rola ${n + 1}`, r.rola, zListy(c.listy.rozdawane, '@', 'Wybierz rolę'), (v) => { r.rola = v; zmiana(); }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń rolę ${n + 1}`, disabled: x.role.length < 2, onclick: () => { x.role.splice(n, 1); rysuj(); } }, ico('kosz'))),
      h('div', { klasa: 'dwa' }, poleIkony(r, 'emoji', zmiana, `Ikona roli ${n + 1}`), linia(r, 'nazwa', 60, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Napis, domyślnie nazwa roli' })))),
    x.role.length < 25 && h('button', { klasa: 'dodaj', onclick: () => { x.role.push({ rola: '', nazwa: '', emoji: '' }); rysuj(); } }, ico('plus', 18), 'Dodaj rolę')),
    ...ozdoby(x, zmiana),
    !c.listy.rozdawane.length && h('div', { klasa: 'uwaga' }, 'Bot nie może rozdawać żadnej roli. Na Discordzie przesuń rolę bota nad role, które ma nadawać.')],
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), kolor: x.kolor, tytul: x.tytul, tresc: x.opis, obraz: adresZdjecia(c.baza, `rola-${x.id}`, x.zdjecie), ozdoby: { ...x.ozdoby, serwer: c.s.nazwa }, dol: x.uklad === 'menu' ? h('div', { klasa: 'dmenu' }, 'Wybierz rolę', h('span', {}, '⌄')) : h('div', { klasa: 'przyciski' }, x.role.map((r) => h('span', { klasa: `dbtn ${KL[x.przyciski ?? 'szary']}` }, r.emoji && znak(r.emoji), r.nazwa || c.listy.role.find((y) => y.id === r.rola)?.nazwa || 'Rola'))), stopka: x.jedna && 'Możesz mieć jedną z tych ról naraz' }),
});

// ---------- ogłoszenia ----------
const ogloszenia = (main, c) => kolekcja(main, c, {
  trasa: 'ogloszenia', tytul: 'Ogłoszenia', dodaj: 'Nowe ogłoszenie', pusto: 'Nie ma jeszcze ogłoszeń', zOdpowiedzi: (d) => d.ogloszenia, id: (x) => x.id, napis: (x) => x.tytul || x.tresc.slice(0, 60), opis: (x) => (x.wl && x.kiedy ? data(x.kiedy) : x.stan),
  nowy: () => ({ tytul: '', tresc: '', kolor: '#5865f2', kanal: '', oznacz: '', kiedy: null, powtarzaj: 'raz', wl: false, zdjecie: null, zdjecieDol: false, linki: [] }), cialo: (x) => ({ ogloszenie: x }), usun: (id) => ({ id }), pytanie: () => 'Usunąć to ogłoszenie z panelu? Wysłane wiadomości zostaną na Discordzie.',
  formularz: (x, zmiana, rysuj, { id, nowaLista, wLiscie }) => {
    const wyslij = h('button', { klasa: 'cichy', onclick: async () => { if (stan.niezapisane) return powiedz('Najpierw zapisz zmiany', true); if (await potwierdz(`Wysłać teraz na ${kanalNazwa(c.listy, x.kanal)}?`, 'Wyślij')) zajety(wyslij, async () => { const d = await api(`${c.baza}/ogloszenia/wyslij`, { id }); powiedz('Wysłano'); nowaLista(d.ogloszenia); }); } }, 'Wyślij teraz');
    const szablon = h('button', { klasa: 'cichy', onclick: () => wybierzSzablon(({ nazwa, ...s }) => { if (x.zdjecie) delete s.baner; Object.assign(x, s); rysuj(); }) }, 'Użyj szablonu');
    return [h('div', { klasa: 'nad-forma' }, szablon), podpis('Wiadomość'), pola(pole('Tytuł', liniaE(x, 'tytul', 200, zmiana)), pole('Treść', obszar(x, 'tresc', 3500, 8, zmiana))),
      ...linkiForm(x, zmiana, rysuj), ...ozdoby(x, zmiana),
      ...grupa('Gdzie i komu', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), wyborW('Oznacz', x, 'oznacz', [['', 'Nikogo'], ['wszyscy', '@everyone'], ...c.listy.role.map((r) => [r.id, `@${r.nazwa}`])], zmiana), id && zdjecie(c.baza, `ogl-${id}`, x.zdjecie, (z) => { const bylo = stan.niezapisane; x.zdjecie = z; wLiscie('zdjecie', z); rysuj(); if (!bylo) { stan.niezapisane = false; main.querySelector('[data-zapisz]').disabled = true; main.querySelector('.gora .maly').textContent = ''; } }), x.zdjecie && tak('Zdjęcie pod tekstem', x, 'zdjecieDol', zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
      !id && h('p', { klasa: 'maly odstep' }, 'Własne zdjęcie dodasz po pierwszym zapisaniu.'),
      ...grupa('Kiedy', tak('Wyślij o wybranej porze', x, 'wl', () => { if (x.wl && !(x.kiedy > Date.now())) x.kiedy = Math.ceil((Date.now() + 3600000) / 3600000) * 3600000; rysuj(); }),
        x.wl && wiersz('Data', poleDaty('Data', x, 'kiedy', zmiana)), x.wl && wyborW('Powtarzaj', x, 'powtarzaj', [['raz', 'Nie'], ['dzien', 'Codziennie'], ['tydzien', 'Co tydzień'], ['miesiac', 'Co miesiąc']], zmiana), x.stan && wiersz('Stan', h('span', { klasa: 'w' }, x.stan))),
      x.wl && h('p', { klasa: 'maly odstep' }, 'Bot musi być wtedy włączony.'), id && h('div', { klasa: 'odstep' }, wyslij)];
  },
  podglad: (x) => podglad({ bot: c.bot.nazwa, kanal: kanalNazwa(c.listy, x.kanal), ping: x.oznacz === 'wszyscy' ? '@everyone' : x.oznacz && `@${c.listy.role.find((r) => r.id === x.oznacz)?.nazwa ?? 'rola'}`, kolor: x.kolor, tytul: x.tytul, tresc: x.tresc || 'Treść ogłoszenia', obraz: x.zdjecie ? adresZdjecia(c.baza, `ogl-${x.id}`, x.zdjecie) : x.baner && `gotowe/${x.baner}`, obrazDol: x.zdjecieDol, linki: x.linki, ozdoby: { ...x.ozdoby, serwer: c.s.nazwa } }),
});

// ---------- własne komendy ----------
const komendy = (main, c) => kolekcja(main, c, {
  trasa: 'komendy', tytul: 'Własne komendy', dodaj: 'Nowa komenda', pusto: 'Nie ma jeszcze własnych komend', zOdpowiedzi: (d) => d.komendy, id: (x) => x.id, napis: (x) => `/${x.nazwa}`, opis: (x) => x.opis,
  nowy: () => ({ nazwa: '', opis: '', tresc: '', ramka: true, tytul: '', kolor: '#5865f2', ukryta: false }), cialo: (x) => ({ komenda: x }), usun: (id) => ({ id }), pytanie: (x) => `Usunąć komendę /${x.nazwa}?`,
  formularz: (x, zmiana, rysuj) => [podpis('Komenda'), pola(pole('Nazwa', linia(x, 'nazwa', 32, zmiana, { autocapitalize: 'none', placeholder: 'regulamin' }), 'Małe litery, bez spacji'), pole('Opis', linia(x, 'opis', 100, zmiana), 'Widać go na liście komend'), pole('Odpowiedź', obszar(x, 'tresc', 1900, 6, zmiana), 'Możesz wpisać {osoba}, {serwer}, {numer} i {kanal}')),
    ...grupa('Wygląd', tak('Odpowiedź w ramce', x, 'ramka', rysuj), x.ramka && wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); })), tak('Widzi ją tylko ta osoba', x, 'ukryta', zmiana)), ...(x.ramka ? [pola(pole('Tytuł ramki', liniaE(x, 'tytul', 200, zmiana))), ...ozdoby(x, zmiana)] : [])],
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
    podmien(a, ...grupa('Punkty', wyborW('Tempo', u, 'tempo', [[0.5, 'Wolne'], [1, 'Zwykłe'], [1.5, 'Szybsze'], [2, 'Podwójne'], [3, 'Potrójne']], zmiana, 'Punkty wpadają najwyżej raz na minutę')),
      ...grupa('Awans', wyborW('Wiadomość', u, 'ogloszenie', [['kanal', 'Tam, gdzie ktoś pisze'], ['wybrany', 'Na wybranym kanale'], ['nie', 'Bez wiadomości']], zRys), u.ogloszenie === 'wybrany' && wyborW('Kanał', u, 'kanal', zListy(c.listy.kanaly, '#'), zmiana)),
      u.ogloszenie !== 'nie' ? pola(pole('Treść', liniaE(u, 'tresc', 500, zmiana), 'Możesz wpisać {osoba}, {poziom} i {serwer}')) : '',
      ...(u.ogloszenie !== 'nie' ? grupa('Wygląd', tak('Karta ze zdjęciem osoby', u, 'karta', zRys), u.karta && wiersz('Kolor paska', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); })), u.karta && wiersz('Świecący pasek', polePaska(u.ozdoby, 'pasek', zmiana))) : []),
      ...grupa('Nagrody', ...u.nagrody.map((n, i) => h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, wpis({ klasa: 'wpis ik szerszy', type: 'number', min: 1, max: 500, 'aria-label': 'Poziom', value: n.poziom, oninput: (e) => { n.poziom = Number(e.target.value); zmiana(); } }), wybierak('Rola za poziom', n.rola, zListy(c.listy.rozdawane, '@', 'Wybierz rolę'), (v) => { n.rola = v; zmiana(); }), h('button', { klasa: 'tekstowy', 'aria-label': `Usuń nagrodę za poziom ${n.poziom}`, onclick: () => { u.nagrody.splice(i, 1); zRys(); } }, ico('kosz'))))),
        h('button', { klasa: 'dodaj', disabled: u.nagrody.length >= 30, onclick: () => { u.nagrody.push({ poziom: (u.nagrody.at(-1)?.poziom ?? 0) + 5, rola: '' }); zRys(); } }, ico('plus', 18), 'Dodaj nagrodę')),
      podpis('Kanały bez punktów'), pola(wiele('Kanały bez punktów', zListy(c.listy.kanaly, '#', null), u.bezKanalow, zmiana)));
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
    podmien(srodek, podpis('Nowy konkurs'), pola(pole('Nagroda', liniaE(x, 'nagroda', 200, zmiana)), pole('Opis', obszar(x, 'opis', 1000, 3, zmiana))),
      ...grupa('Zasady', wyborW('Kanał', x, 'kanal', zListy(c.listy.kanaly, '#'), zmiana), wiersz('Koniec', poleDaty('Koniec', x, 'koniec', zmiana)), wyborW('Zwycięzcy', x, 'ile', [1, 2, 3, 5, 10, 20].map((n) => [n, String(n)]), zmiana), wiersz('Kolor paska', kolory(x.kolor, (v) => { x.kolor = v; zmiana(); }))),
      ...grupa('Wygląd', wiersz('Zdjęcie', h('div', { klasa: 'obok' }, x.baner && h('button', { klasa: 'tekstowy zly', onclick: () => { x.baner = ''; formularz(); zmiana(); } }, 'Usuń'), h('button', { klasa: 'tekstowy', onclick: () => wybierzGotowy((id) => { x.baner = id; formularz(); zmiana(); }) }, 'Wybierz'))), h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, h('span', {}, 'Napis na przycisku'), linia(x, 'napis', 40, zmiana, { 'aria-label': 'Napis na przycisku', placeholder: 'Biorę udział' })))), ...ozdoby(x, zmiana), btn);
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
  naglowek(main, 'Logi', null, odsw);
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
  const u = await api(`${c.baza}/ustawienia`), st = { ...c.bot.status };
  const zmiana = naglowek(main, 'Ustawienia', async () => { await api(`${c.baza}/ustawienia`, u); c.bot.status = (await api(`bot/${c.bot.id}/status`, st)).status; });
  const nazwa = wpis({ value: c.bot.nazwaDiscord, maxlength: 32, minlength: 2, 'aria-label': 'Nazwa bota' });
  const btnN = h('button', { klasa: 'cichy', onclick: () => zajety(btnN, async () => { await api(`bot/${c.bot.id}/nazwa`, { nazwa: nazwa.value }); powiedz('Nazwa zmieniona'); }) }, 'Zmień nazwę');
  const plik = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true, onchange: (e) => { const p = e.target.files[0]; if (!p) return; if (p.size > 8 * 1024 * 1024) return powiedz('Zdjęcie może mieć najwyżej 8 MB', true); zajety(btnZ, async () => { await api(`bot/${c.bot.id}/avatar`, p, { typ: 'application/octet-stream' }); powiedz('Zdjęcie bota zmienione'); }); } });
  const btnZ = h('button', { klasa: 'tekstowy', onclick: () => plik.click() }, 'Wybierz');
  const akcenty = h('div', { klasa: 'kolory' });
  const rysujAkcenty = () => akcenty.replaceChildren(...AKCENTY.map(([n, k], i) => h('button', { 'aria-label': n, 'aria-pressed': String(motyw.akcent === i), onclick: () => { ustawMotyw({ akcent: i }); rysujAkcenty(); } }, h('span', { styl: { background: k } }))));
  rysujAkcenty();
  main.append(h('div', { klasa: 'kolumny' }, h('div', { klasa: 'lewa' },
    ...grupa('Kanały', wyborW('Logi moderacji', u, 'logi', zListy(c.listy.kanaly, '#', 'Brak'), zmiana), wyborW('Sugestie', u, 'sugestie', zListy(c.listy.kanaly, '#', 'Brak'), zmiana, 'Tu trafia /sugestia')),
    ...grupa('Status bota', wyborW('Dostępność', st, 'dostepnosc', [['online', 'Dostępny'], ['idle', 'Zaraz wracam'], ['dnd', 'Nie przeszkadzać'], ['invisible', 'Niewidoczny']], zmiana), wyborW('Rodzaj', st, 'typ', [['gra', 'Gra w'], ['slucha', 'Słucha'], ['oglada', 'Ogląda'], ['wlasny', 'Własny tekst']], zmiana)),
    pola(pole('Tekst statusu', linia(st, 'tekst', 120, zmiana), 'Widać go pod nazwą bota na wszystkich serwerach')),
    podpis('Profil bota'), h('div', { klasa: 'karta' }, h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, nazwa, btnN)), wiersz('Zdjęcie bota', h('div', {}, btnZ, plik), 'Discord pozwala na kilka zmian na godzinę'))),
  h('div', { klasa: 'lewa' }, ...grupa('Wygląd panelu', wiersz('Kolor przycisków', akcenty), wiersz('Tło', wybierak('Tło', motyw.tlo, [['fale', 'Ruchome fale'], ['stoi', 'Nieruchome fale'], ['czyste', 'Gładkie']], (tlo) => ustawMotyw({ tlo }))), wiersz('Mniejsze odstępy', przelacznik('Mniejsze odstępy', motyw.gesto, (gesto) => ustawMotyw({ gesto })))),
    ...grupa('Kopia', wiersz('Dane tego serwera', h('a', { klasa: 'tekstowy srodek', href: `/api/${c.baza}/kopia`, download: '' }, 'Pobierz'), 'Kopia robi się też sama raz dziennie. Zawiera prywatne dane, nie wysyłaj jej nikomu')))));
}

// ---------- tickety ----------
async function tickety(main, { bot, s, baza, listy }) {
  let dane = await api(`${baza}/tickety`);
  let u = dane.ustawienia, mj = dane.miejsca, tab = 0;
  const napis = h('span', { klasa: 'maly', 'aria-live': 'polite' });
  const zapisz = h('button', { klasa: 'gl', 'data-zapisz': true, onclick: () => wyslij(zapisz, false) }, 'Zapisz');
  const publikuj = h('button', { klasa: 'cichy', onclick: () => wyslij(publikuj, true) }, 'Wyślij na Discorda');
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' }), uwagi = h('div');
  main.append(h('div', { klasa: 'gora' }, h('h1', {}, 'Tickety'), h('div', {}, napis, publikuj, zapisz)), uwagi, h('div', { klasa: 'kolumny' }, lewa, prawa));

  const przyciski = () => { zapisz.disabled = !stan.niezapisane; publikuj.hidden = dane.opublikowany; napis.textContent = stan.niezapisane ? 'Niezapisane zmiany' : ''; };
  const zmiana = () => { stan.niezapisane = true; przyciski(); pokazPodglad(); };
  function pokazUwagi() {
    uwagi.replaceChildren(...[
      dane.braki.length && h('div', { klasa: 'uwaga' }, 'Zanim wyślesz panel na Discorda, uzupełnij zakładki Kanał i Zamykanie:', h('ul', {}, dane.braki.map((b) => h('li', {}, b)))),
      dane.logiPubliczne && h('div', { klasa: 'uwaga' }, 'Kanał z zapisami rozmów widzą wszyscy na serwerze. Ukryj go na Discordzie, bo trafiają tam prywatne rozmowy.'),
    ].filter(Boolean));
  }
  async function wyslij(btn, opublikuj) {
    await zajety(btn, async () => {
      const d = await api(`${baza}/tickety`, { ustawienia: u, miejsca: mj, opublikuj });
      dane = d; u = d.ustawienia; mj = d.miejsca; stan.niezapisane = false;
      powiedz(d.uwaga ?? (d.opublikowany ? 'Zapisano i zmieniono na Discordzie' : 'Zapisano'), Boolean(d.uwaga));
      rysuj();
    });
    przyciski();
  }
  const wlacznik = (n, k, opis) => wiersz(n, przelacznik(n, u[k], (v) => { u[k] = v; zmiana(); }), opis);
  const lista = (n, k, opcje, znak = '') => { const x = h('select', { 'aria-label': n, onchange: (e) => { mj[k] = e.target.value; zmiana(); } }, h('option', { value: '' }, 'Wybierz'), opcje.map((o) => h('option', { value: o.id }, znak + o.nazwa))); x.value = opcje.some((o) => o.id === mj[k]) ? mj[k] : ''; return wiersz(n, x); };
  const liczby = (n, k, opcje, opis) => { const x = h('select', { 'aria-label': n, onchange: (e) => { u[k] = Number(e.target.value); zmiana(); } }, opcje.map(([v, t]) => h('option', { value: v }, t))); x.value = u[k]; return wiersz(n, x, opis); };
  const usunBtn = (n, f, wyl) => h('button', { klasa: 'tekstowy', 'aria-label': n, disabled: wyl, onclick: f }, ico('kosz'));

  const TABY = [['Wygląd', () => {
    return [h('h2', { klasa: 'podpis' }, 'Wiadomość'), h('div', { klasa: 'karta pola' }, pole('Tytuł', liniaE(u, 'tytul', 100, zmiana)), pole('Opis', obszar(u, 'opis', 500, 3, zmiana)), pole('Dopisek na dole', liniaE(u, 'stopka', 150, zmiana, { placeholder: 'Na przykład godziny pracy' }))),
      ...grupa('Zdjęcie i kolor', zdjecie(baza, 'tickety', u.zdjecie, (z) => { u.zdjecie = z; if (z) u.pokazZdjecie = true; rysuj(); zmiana(); }), u.zdjecie && wlacznik('Pokaż zdjęcie', 'pokazZdjecie'), wiersz('Kolor paska', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); }))),
      ...grupa('Układ', wyborW('Tematy jako', u, 'uklad', [['lista', 'Wiersze z przyciskiem'], ['przyciski', 'Same przyciski'], ['menu', 'Lista rozwijana']], () => { rysuj(); zmiana(); }), u.uklad !== 'menu' && wyborW('Kolor przycisków', u, 'przyciski', BARWY_P, zmiana), u.uklad === 'lista' && h('div', { klasa: 'temat' }, h('div', { klasa: 'dwa' }, h('span', {}, 'Napis na przycisku'), linia(u, 'napis', 30, zmiana, { 'aria-label': 'Napis na przycisku' })))),
      ...ozdoby(u, zmiana, { stopka: false, data: false }),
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
  ['Kanał', () => [...grupa('Gdzie i kto', lista('Kanał z panelem', 'panel', listy.kanaly, '#'), lista('Obsługa', 'rola', listy.role, '@'), lista('Kategoria ticketów', 'kategoria', listy.kategorie)),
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
    const [gdzie, f] = WID[tab];
    prawa.replaceChildren(h('div', { klasa: 'discord' }, h('header', {}, h('span', {}, gdzie), h('span', {}, 'Podgląd')), h('div', { klasa: 'wiad' }, znakBota(0), h('div', {}, h('b', {}, bot.nazwa), ' ', h('span', { klasa: 'znak' }, 'BOT'), f()))));
  }
  function rysuj() {
    const zak = zakladki(TABY.map(([n]) => n), tab, (i) => { tab = i; rysuj(); lewa.querySelectorAll('[role=tab]')[i].focus(); }, 'Część ticketu');
    podmien(lewa, zak, ...TABY[tab][1]().filter(Boolean));
    pokazUwagi(); przyciski(); pokazPodglad();
  }
  rysuj();
}


// ---------- emotki ----------
async function emotkiWidok(main, c) {
  naglowek(main, 'Emotki', null, dodawanie(() => rysuj(), 'gl'));
  const a = h('div', { klasa: 'lewa' }), b = h('div', { klasa: 'lewa' });
  main.append(h('div', { klasa: 'kolumny' }, a, b));
  const kopiuj = (e) => h('button', { klasa: 'kafel', title: 'Kopiuj nazwę', 'aria-label': `Kopiuj :${e.nazwa}:`, onclick: () => navigator.clipboard.writeText(`:${e.nazwa}:`).then(() => powiedz(`Skopiowano :${e.nazwa}:`), () => powiedz(`Wpisz :${e.nazwa}:`)) }, obrazek(e, 'emo duza'), h('small', {}, e.nazwa.replace(/^k_/, '')));
  function rysuj() {
    podmien(a, podpis('Twoje'), h('div', { klasa: 'karta' }, zbior.wlasne.length ? zbior.wlasne.map((e) => { const u = h('button', { klasa: 'tekstowy zly', 'aria-label': `Usuń ${e.nazwa}`, onclick: async () => (await potwierdz(`Usunąć emotkę :${e.nazwa}:? W wysłanych wiadomościach też może zniknąć.`, 'Usuń', true)) && zajety(u, async () => { Object.assign(zbior, await api(`${c.baza}/emotki/usun`, { id: e.id })); powiedz('Usunięto'); rysuj(); }) }, 'Usuń'); return h('div', { klasa: 'wiersz' }, obrazek(e, 'emo duza'), h('span', { klasa: 'n' }, `:${e.nazwa}:`), u); }) : pusto('Dodaj obrazek PNG, JPG, WEBP albo ruchomy GIF do 256 KB')),
      h('p', { klasa: 'maly odstep' }, 'Działają na każdym serwerze tego bota. W treści wpisz nazwę w dwukropkach albo wybierz emotkę z listy.'),
      podpis('Z serwera'), h('div', { klasa: 'karta' }, zbior.serwer.length ? h('div', { klasa: 'kafle' }, zbior.serwer.map(kopiuj)) : pusto('Na tym serwerze nie ma emotek')));
    podmien(b, podpis('Ikony Keel'), h('div', { klasa: 'karta' }, h('div', { klasa: 'kafle' }, zbior.ikony.map(kopiuj))));
  }
  rysuj();
}

export const WIDOKI = [
  ['przeglad', 'Przegląd', 'dom', przegladWidok], ['rozmowy', 'Rozmowy', 'czat', rozmowy, 'tickety'], ['tickety', 'Tickety', 'ticket', tickety, 'tickety'], ['faq', 'FAQ', 'faq', faq, 'faq'],
  ['moderacja', 'Moderacja', 'tarcza', moderacja, 'moderacja', 'Społeczność'], ['automod', 'Automoderacja', 'oko', automod, 'automod'], ['powitania', 'Powitania', 'osoba', powitania, 'powitania'], ['role', 'Role', 'etykieta', role, 'role'], ['poziomy', 'Poziomy', 'gwiazda', poziomy, 'poziomy'], ['konkursy', 'Konkursy', 'prezent', konkursy, 'konkursy'],
  ['ogloszenia', 'Ogłoszenia', 'glosnik', ogloszenia, 'ogloszenia', 'Bot'], ['emotki', 'Emotki', 'usmiech', emotkiWidok], ['komendy', 'Własne komendy', 'slash', komendy, 'komendy'], ['logi', 'Logi', 'lista', logi], ['ustawienia', 'Ustawienia', 'suwak', ustawieniaWidok],
].map(([id, nazwa, ikona, f, modul, dzial]) => ({ id, nazwa, ikona, f, modul, dzial }));
