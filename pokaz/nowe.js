// Ekrany: oszustwa, zaproszenia, podania i codzienne zabawy.
import { brakPraw, czesci, wiecej, api, data, grupa, h, ico, kolory, litera, podglad, pole, powiedz, przelacznik, pusto, stan, temu, wiele, wiersz, wpis, wybierak, zListy, zajety } from './elementy.js';
import { wlacznik } from './wlacznik.js';
import { podmien, potwierdz } from './ruch.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const pola = (...d) => h('div', { klasa: 'karta pola' }, ...d);
const kolumny = (main) => { const a = h('div', { klasa: 'lewa' }), b = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' }); main.append(h('div', { klasa: 'kolumny' }, a, b)); return [a, b]; };
const nazwaKanalu = (c, id, inna) => `# ${c.listy.kanaly.find((k) => k.id === id)?.nazwa ?? inna}`;

export async function oszustwaWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/oszustwa`), u = d.ustawienia;
  const zmiana = naglowek(main, 'Oszustwa', async () => { d = await api(`${c.baza}/oszustwa`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const [lewa, prawa] = kolumny(main);
  const tak = (n, k, opis) => wiersz(n, przelacznik(n, u[k], (v) => { u[k] = v; zmiana(); }), opis);
  let adres = '';
  const wynik = h('span', { klasa: 'maly', 'aria-live': 'polite' });
  const spr = h('button', { klasa: 'cichy', onclick: () => zajety(spr, async () => { const x = await api(`${c.baza}/oszustwa/proba`, { tekst: adres }); wynik.textContent = x.powod ?? 'Bot nic tu nie wykrył. To nie znaczy, że strona jest na pewno bezpieczna.'; }) }, 'Sprawdź');
  function rysuj() {
    podmien(lewa, brakPraw(c, d.brak) || '',
      ...grupa('Co zatrzymywać', tak('Fałszywe strony', 'linki', 'Adresy, które udają Discorda, Steam albo Robloxa'), tak('Przejęte konta', 'konta', 'Ta sama wiadomość albo zdjęcie na kilku kanałach w minutę'),
        wiersz('Na ilu kanałach', wybierak('Na ilu kanałach', u.kanalow, [2, 3, 4, 5].map((n) => [n, String(n)]), (v) => { u.kanalow = v; zmiana(); }), 'Najlepiej 3')),
      ...grupa('Co robić', wiersz('Kara', wybierak('Kara', u.godziny, [[0, 'Tylko usuń wiadomość'], [1, 'Wycisz na godzinę'], [24, 'Wycisz na dobę'], [168, 'Wycisz na tydzień']], (v) => { u.godziny = v; zmiana(); }), 'Obsługa dostanie wiadomość na kanał ochrony')),
      ...grupa('Filtr wbudowany w Discorda', wiersz('Blokuj, zanim się pojawi', przelacznik('Filtr Discorda', u.discord, (v) => { u.discord = v; zmiana(); }), d.mozeDiscord ? 'Wyzwiska, spam i masowe oznaczenia. Działa też, gdy bot jest wyłączony. Wyzwiska zna głównie po angielsku' : 'Bot potrzebuje uprawnienia Zarządzanie serwerem')),
      wiecej('Zaufane role', 'Ich wiadomości bot tu nie sprawdza', h('div', { klasa: 'temat' }, wiele('Zaufane role', zListy(c.listy.role, '@', null), u.zaufane, zmiana))));
    prawa.replaceChildren(podpis('Sprawdź adres'), pola(pole('Adres strony', wpis({ value: adres, maxlength: 300, autocomplete: 'off', spellcheck: 'false', placeholder: 'https://', oninput: (e) => { adres = e.target.value; } })), h('div', {}, spr), wynik),
      podpis(`Zatrzymane: ${d.ile}`), h('div', { klasa: 'karta' }, d.ostatnie.length ? d.ostatnie.map((x) => wiersz(x.nazwa, h('span', { klasa: 'w' }, temu(x.t)), x.powod)) : pusto('Na razie spokój')));
  }
  rysuj();
}

export async function zaproszeniaWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/zaproszenia`), u = d.ustawienia;
  const zmiana = naglowek(main, 'Zaproszenia', async () => { d = await api(`${c.baza}/zaproszenia`, { ustawienia: u }); u = d.ustawienia; rysuj(); return d; });
  const [lewa, prawa] = kolumny(main);
  function rysuj() {
    const wolne = c.listy.rozdawane;
    const zeruj = h('button', { klasa: 'tekstowy zly', onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz('Wszystkie liczby wrócą do zera. Role zostaną.', 'Wyzeruj', true)) await zajety(zeruj, async () => { d = await api(`${c.baza}/zaproszenia/zeruj`, {}); u = d.ustawienia; rysuj(); }); } }, 'Wyzeruj');
    podmien(lewa, brakPraw(c, d.brak) || '',
      ...grupa(null, wiersz('Pisz na kanale', wybierak('Pisz na kanale', u.kanal, zListy(c.listy.kanaly, '#', 'Nie pisz'), (v) => { u.kanal = v; zmiana(); }), 'Kto dołączył i z czyjego zaproszenia'),
        wiersz('Nie licz nowych kont', wybierak('Nie licz nowych kont', u.mlode, [[0, 'Licz wszystkie'], [1, 'Młodszych niż dzień'], [7, 'Młodszych niż tydzień'], [30, 'Młodszych niż miesiąc']], (v) => { u.mlode = v; zmiana(); }), 'Żeby nikt nie zapraszał własnych kont')),
      ...grupa('Nagrody', ...u.nagrody.map((n, i) => wiersz(h('span', { klasa: 'dwa-guziki' }, wpis({ type: 'number', min: 1, max: 10000, value: n.poziom, 'aria-label': 'Ile osób', styl: { width: '90px' }, oninput: (e) => { n.poziom = Number(e.target.value); zmiana(); } }), 'osób'), h('span', { klasa: 'dwa-guziki' }, wybierak('Rola', n.rola, zListy(wolne, '@', 'Wybierz rolę'), (v) => { n.rola = v; zmiana(); }), h('button', { type: 'button', klasa: 'tekstowy', 'aria-label': 'Usuń nagrodę', onclick: () => { u.nagrody.splice(i, 1); rysuj(); zmiana(); } }, ico('kosz', 18))))),
        u.nagrody.length < 20 && h('button', { klasa: 'dodaj', onclick: () => { u.nagrody.push({ poziom: (u.nagrody.at(-1)?.poziom ?? 0) + 5, rola: '' }); rysuj(); zmiana(); } }, ico('plus', 18), 'Dodaj nagrodę')),
      h('p', { klasa: 'maly odstep' }, 'Gdy zaproszona osoba wyjdzie, liczba spada. Każdy sprawdzi swój wynik komendą /zaproszenia. Bot liczy od chwili włączenia.'));
    prawa.replaceChildren(h('div', { klasa: 'dwa' }, podpis('Ranking'), d.ranking.length > 0 && zeruj), h('div', { klasa: 'karta' }, d.ranking.length ? d.ranking.map((x, i) => wiersz(`${i + 1}. ${x.nazwa}`, h('span', { klasa: 'w' }, String(x.ile)), `Weszło ${x.weszlo}, wyszło ${x.wyszlo}, nowe konta ${x.mlode}`)) : pusto('Nikt jeszcze nikogo nie zaprosił')));
  }
  rysuj();
}

export async function podaniaWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/podania`), u = d.ustawienia, otwarte = 0;
  const wyslij = async (opublikuj) => { d = await api(`${c.baza}/podania`, { ustawienia: u, opublikuj }); u = d.ustawienia; rysuj(); return d; };
  const zmianaN = naglowek(main, 'Podania', () => wyslij(false));
  const [lewa, prawa] = kolumny(main);
  const box = h('div', {}), lista = h('div', {}); prawa.append(box, lista);
  const pokaz = () => box.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: nazwaKanalu(c, u.kanal, 'podania'), tytul: u.tytul, tresc: u.tresc, kolor: u.kolor, dol: h('div', { klasa: 'przyciski' }, u.formularze.filter((f) => f.wl).map((f) => h('span', { klasa: 'dbtn s' }, f.nazwa || 'Podanie'))) }));
  const zmiana = () => { zmianaN(); pokaz(); };
  const formularz = (f, i) => {
    if (i !== otwarte) return h('button', { klasa: 'poz wys', onclick: () => { otwarte = i; rysuj(); } }, h('span', {}, f.nazwa || 'Nowe podanie', h('small', {}, `Pytania: ${f.pytania.length}${f.wl ? '' : ', wyłączone'}`)), ico('dalej', 18));
    return h('div', { klasa: 'pola formularz-p' }, pole('Nazwa', wpis({ value: f.nazwa, maxlength: 45, oninput: (e) => { f.nazwa = e.target.value; zmiana(); } })),
      f.pytania.map((p, n) => h('div', { klasa: 'kanal-rzad' }, wpis({ value: p.tekst, maxlength: 45, placeholder: 'Pytanie', 'aria-label': `Pytanie ${n + 1}`, oninput: (e) => { p.tekst = e.target.value; zmiana(); } }), wybierak(`Odpowiedź ${n + 1}`, p.dlugie, [[false, 'Krótka'], [true, 'Długa']], (v) => { p.dlugie = v; zmiana(); }), f.pytania.length > 1 && h('button', { type: 'button', klasa: 'tekstowy', 'aria-label': `Usuń pytanie ${n + 1}`, onclick: () => { f.pytania.splice(n, 1); rysuj(); zmiana(); } }, ico('kosz', 18)))),
      f.pytania.length < 5 && h('button', { klasa: 'dodaj', onclick: () => { f.pytania.push({ tekst: '', dlugie: false, wymagane: true }); rysuj(); zmiana(); } }, ico('plus', 18), 'Dodaj pytanie'),
      wiersz('Rola po przyjęciu', wybierak('Rola po przyjęciu', f.rola, zListy(c.listy.rozdawane, '@', 'Dam ją ręcznie'), (v) => { f.rola = v; zmiana(); }), 'Ról z władzą bot sam nie rozdaje'),
      wiersz('Włączone', przelacznik('Włączone', f.wl, (v) => { f.wl = v; zmiana(); })),
      h('div', {}, h('button', { klasa: 'tekstowy zly', onclick: async () => { if (await potwierdz(`Usunąć podanie: ${f.nazwa || 'bez nazwy'}?`, 'Usuń', true)) { u.formularze.splice(i, 1); otwarte = 0; rysuj(); zmiana(); } } }, 'Usuń podanie')));
  };
  function rysuj() {
    const opub = h('button', { klasa: 'gl', onclick: () => zajety(opub, async () => { const x = await wyslij(true); stan.niezapisane = false; main.czysto(); powiedz(x.uwaga ?? 'Przyciski są na kanale', Boolean(x.uwaga)); }) }, d.wyslane ? 'Wyślij ponownie' : 'Wyślij na kanał');
    podmien(lewa, d.publiczne ? h('div', { klasa: 'uwaga' }, 'Kanał z odpowiedziami widzi każdy. Wybierz taki, który widzi tylko obsługa.') : '',
      czesci('Podania', [['Gdzie', [...grupa(null, wiersz('Przyciski', wybierak('Przyciski', u.kanal, zListy(c.listy.kanaly, '#'), (v) => { u.kanal = v; zmiana(); }), 'Tu osoby składają podanie'), wiersz('Odpowiedzi', wybierak('Odpowiedzi', u.obsluga, zListy(c.listy.kanaly, '#'), (v) => { u.obsluga = v; zmiana(); }), 'Tu obsługa przyjmuje albo odrzuca'),
        wiersz('Kolejne podanie po odmowie', wybierak('Kolejne podanie po odmowie', u.przerwa, [[0, 'Od razu'], [1, 'Po 1 dniu'], [7, 'Po 7 dniach'], [30, 'Po 30 dniach']], (v) => { u.przerwa = v; zmiana(); })))]],
      ['Podania', [h('div', { klasa: 'karta' }, u.formularze.map(formularz), u.formularze.length < 5 && h('button', { klasa: 'dodaj', onclick: () => { u.formularze.push({ nazwa: '', pytania: [{ tekst: 'Ile masz lat?', dlugie: false, wymagane: true }, { tekst: 'Dlaczego Ty?', dlugie: true, wymagane: true }], rola: '', wl: true }); otwarte = u.formularze.length - 1; rysuj(); zmiana(); } }, ico('plus', 18), 'Dodaj podanie'))]],
      ['Wiadomość', [pola(pole('Tytuł', wpis({ value: u.tytul, maxlength: 200, oninput: (e) => { u.tytul = e.target.value; zmiana(); } })), pole('Treść', h('textarea', { klasa: 'wpis', rows: 3, maxlength: 1500, value: u.tresc, oninput: (e) => { u.tresc = e.target.value; zmiana(); } }))),
      ...grupa(null, wiersz('Kolor', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); })))]]]), h('div', { klasa: 'na-dole' }, opub));
    lista.replaceChildren(h('div', { klasa: 'odstep' }), podpis('Ostatnie podania'), h('div', { klasa: 'karta' }, d.zlozone.length ? d.zlozone.map((z) => wiersz(z.nazwa, h('span', { klasa: 'w' }, { tak: 'Przyjęte', nie: 'Odrzucone', '': 'Czeka' }[z.stan]), `${z.co}, ${data(z.t)}${z.kto ? `. ${z.kto}` : ''}`)) : pusto('Nikt jeszcze nie złożył podania')));
    pokaz();
  }
  rysuj();
}

export async function zabawyWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/zabawy`), l = d.liczenie, p = d.pytanie;
  const przyjmij = (x) => { d = x; l = d.liczenie; p = d.pytanie; rysuj(); return x; };
  const zmianaN = naglowek(main, 'Zabawy', async () => przyjmij(await api(`${c.baza}/zabawy`, { ustawienia: { liczenie: l, pytanie: { ...p, wlasne: p.wlasne.map((t) => t.trim()).filter(Boolean) } } })));
  const [lewa, prawa] = kolumny(main);
  const pokaz = () => prawa.replaceChildren(podglad({ bot: c.bot.nazwa, kanal: nazwaKanalu(c, p.kanal, 'pytanie-dnia'), ping: p.oznacz && `@${c.listy.role.find((r) => r.id === p.oznacz)?.nazwa ?? 'everyone'}`, tytul: 'Pytanie dnia', tresc: p.wlasne.find((t) => t.trim()) ?? d.przyklad, kolor: p.kolor }), h('div', { klasa: 'odstep' }),
    h('div', { klasa: 'discord' }, h('header', {}, h('span', {}, nazwaKanalu(c, l.kanal, 'liczenie')), h('span', {}, 'Podgląd')), h('div', { klasa: 'dlogi' }, [['Ala', '41', '✅'], ['Kuba', '42', '✅'], ['Jan', '44', '❌']].map(([o, t, e]) => h('div', {}, h('b', {}, o), h('span', {}, `${t}  ${e}`))), h('div', {}, h('span', {}, l.zeruj ? 'Pomyłka: @Jan. Było 42, zaczynamy od 1.' : '@Jan, następna liczba to 43.')))));
  const zmiana = () => { zmianaN(); pokaz(); };
  const funkcja = (id, ...d) => { const w = h('div', {}, ...d); return [h('div', { klasa: 'karta wlacznik-g' }, wlacznik(c, id, { zwin: (v) => { w.hidden = v; } })), w]; };
  function rysuj() {
    const proba = h('button', { klasa: 'cichy', onclick: async () => { if (stan.niezapisane && !(await main.zapisz())) return; if (await potwierdz('Bot od razu wyśle pytanie na kanał. Dzisiaj nie zada już drugiego.', 'Wyślij')) await zajety(proba, async () => { przyjmij(await api(`${c.baza}/zabawy/zapytaj`, {})); powiedz('Wysłano'); }); } }, 'Zadaj teraz');
    podmien(lewa, czesci('Zabawy', [['Pytanie dnia', funkcja('pytanie', ...grupa(null, wiersz('Kanał', wybierak('Kanał z pytaniem', p.kanal, zListy(c.listy.kanaly, '#', 'Nie zadawaj'), (v) => { p.kanal = v; zmiana(); }), 'Jedno pytanie dziennie, żeby zacząć rozmowę'),
      wiersz('Godzina', wybierak('Godzina', p.godzina, Array.from({ length: 24 }, (_, n) => [n, `${n}:00`]), (v) => { p.godzina = v; zmiana(); }), 'Czas polski'),
      wiersz('Oznacz', wybierak('Oznacz', p.oznacz, zListy(c.listy.role, '@', 'Nikogo'), (v) => { p.oznacz = v; zmiana(); })),
      wiersz('Gotowe pytania', przelacznik('Gotowe pytania', p.gotowe, (v) => { p.gotowe = v; zmiana(); }), `Bot zna ich ${d.gotowych}. Twoje idą pierwsze`), wiersz('Kolor', kolory(p.kolor, (v) => { p.kolor = v; zmiana(); }))),
    wiecej('Twoje pytania', 'Bot zada je przed gotowymi', h('div', { klasa: 'pola' }, pole('Każde w nowej linii', h('textarea', { klasa: 'wpis', rows: 6, value: p.wlasne.join('\n'), oninput: (e) => { p.wlasne = e.target.value.split('\n'); zmiana(); } })), p.kanal && h('div', {}, proba))))],
    ['Liczenie', funkcja('liczenie', ...grupa(null, wiersz('Kanał', wybierak('Kanał liczenia', l.kanal, zListy(c.listy.kanaly, '#', 'Wyłączone'), (v) => { l.kanal = v; zmiana(); }), 'Osoby piszą kolejne liczby, nigdy dwa razy z rzędu'),
      wiersz('Pomyłka zaczyna od nowa', przelacznik('Pomyłka zaczyna od nowa', l.zeruj, (v) => { l.zeruj = v; zmiana(); }), 'Bez tego bot tylko usuwa złą liczbę'), wiersz('Teraz', h('span', { klasa: 'w' }, String(l.teraz)), `Rekord: ${l.rekord}`)))]]));
    pokaz();
  }
  rysuj();
}
