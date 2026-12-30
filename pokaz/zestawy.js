// Stawianie całego serwera z gotowego zestawu.
import { brakPraw, api, grupa, h, ico, powiedz, przelacznik, pusto, stan, wiersz, wpis, wybierak, zajety, zakladki } from './elementy.js';
import { KROJE, nazwij, pozycja, WZORY, WZORY_KATEGORII } from './nazwy.js';
import { znakPlus } from './wlacznik.js';
import { okno, podmien, potwierdz } from './ruch.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const OPCJE = [
  ['weryfikacja', 'Weryfikacja', 'Nowa osoba klika przycisk, zanim zobaczy serwer'],
  ['tickety', 'Tickety', 'Prywatne rozmowy z obsługą'],
  ['podania', 'Podania', 'Formularze dla chętnych do ekipy'],
  ['poziomy', 'Poziomy', 'Punkty za pisanie i 5 ról do zdobycia'],
  ['glosowe', 'Własne kanały głosowe', 'Każdy może zrobić swój'],
  ['dodatki', 'Zabawy', 'Liczenie, pytanie dnia, urodziny i najlepsze wiadomości'],
];

export async function zestawWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/zestaw`); Object.assign(c.listy, d.listy);
  let wybrany = null, plan = null, nrPlanu = 0, zegar = null, tab = 0;
  const opcje = { weryfikacja: true, tickety: true, podania: true, poziomy: true, glosowe: true, dodatki: true, maly: d.osob < 100, usun: false };
  const styl = { wzor: 'kreska', wzorKat: 'linie', litery: 'zwykly' };
  naglowek(main, 'Postaw serwer');
  const box = h('div', {});
  main.append(box);
  const przyjmij = (x) => { d = x; Object.assign(c.listy, x.listy); rysuj(); };
  const dane = () => ({ zestaw: wybrany, styl, opcje });

  // ---------- praca i wynik ----------
  function czekaj() {
    clearTimeout(zegar);
    zegar = setTimeout(async () => { if (!box.isConnected) return; try { const x = await api(`${c.baza}/zestaw`); przyjmij(x); } catch { czekaj(); } }, 1200);
  }
  function wTrakcie() {
    const ile = Math.min(99, Math.round((d.praca.zrobione / d.praca.z) * 100));
    czekaj();
    return h('div', { klasa: 'waski' }, h('div', { klasa: 'karta pola' }, h('b', {}, d.praca.co), h('div', { klasa: 'postep', role: 'progressbar', 'aria-valuenow': ile, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Postęp' }, h('i', { styl: { width: `${ile}%` } })), h('span', { klasa: 'maly' }, `${ile}%. Może to potrwać kilka minut. Możesz wyjść z tego ekranu, bot dokończy sam.`)), kroki());
  }
  const kroki = () => (d.stan?.kroki.length ? h('div', { klasa: 'karta' }, d.stan.kroki.map((k) => wiersz(k.co, h('span', { klasa: `krok-stan${k.ok ? '' : ' zle'}` }, k.ok ? 'Gotowe' : 'Nie udało się'), k.opis))) : '');
  function wynik() {
    const s = d.stan, cof = h('button', { klasa: 'cichy', onclick: async () => {
      if (await potwierdz(`Znikną kanały (${s.kanaly}) i role (${s.role}) z tego zestawu, razem z wiadomościami na nich. ${s.usunieto ? 'Stare kanały wrócą z kopii.' : 'Twoje poprzednie kanały zostaną.'} Cofnąć?`, 'Cofnij', true)) await zajety(cof, async () => przyjmij(await api(`${c.baza}/zestaw/cofnij`, {})));
    } }, 'Cofnij wszystko');
    const ok = h('button', { klasa: 'gl', onclick: async () => { if (await potwierdz('Po zatwierdzeniu nie cofniesz tego jednym kliknięciem. Kanały i role zmienisz dalej na Discordzie i w panelu.', 'Zatwierdź')) await zajety(ok, async () => { przyjmij(await api(`${c.baza}/zestaw/zatwierdz`, {})); powiedz('Zatwierdzono'); }); } }, 'Zostaw tak');
    return h('div', { klasa: 'waski' }, s.przerwane && h('div', { klasa: 'uwaga' }, 'Bot wyłączył się w trakcie, więc serwer nie jest skończony. Cofnij to i postaw go jeszcze raz.'),
      h('div', { klasa: 'karta' }, wiersz(s.nazwa, h('span', { klasa: 'dwa-guziki' }, cof, ok), `Kanały: ${s.kanaly}, role: ${s.role}`)),
      s.dalej.length > 0 && [podpis('Co teraz zrobić'), h('div', { klasa: 'karta pola' }, h('ol', { klasa: 'kroki' }, s.dalej.map((t) => h('li', {}, t))))], podpis('Co zrobił bot'), kroki());
  }

  // ---------- wybór ----------
  const naLiscie = (typ, nazwa, extra) => h('div', { klasa: 'dkan' }, ico(typ === 'glos' ? 'glos' : 'kratka', 20), h('span', {}, nazwa), extra);
  function podgladPlanu(prawa) {
    if (!plan) return prawa.replaceChildren(h('div', { klasa: 'dserwer' }, pusto('Wybierz zestaw, a zobaczysz tu cały serwer')));
    const kolor = (k) => ({ background: k || '#99aab5' });
    const role = () => [{ grupa: 'Obsługa', role: d.obsluga }, ...plan.role].flatMap((g) => [h('div', { klasa: 'dkat' }, g.grupa), ...g.role.map((r) => h('div', { klasa: 'dkan' }, h('i', { klasa: 'kropka-roli', styl: kolor(r.kolor) }), h('span', {}, [r.ikona, r.nazwa].filter(Boolean).join(' '))))]);
    const kanaly = () => plan.kategorie.flatMap((k) => { const l = [k.kanaly.filter((x) => x.typ !== 'glos'), k.kanaly.filter((x) => x.typ === 'glos')]; return [h('div', { klasa: 'dkat' }, nazwij({ typ: 'kategoria', ikona: k.ikona, nazwa: k.nazwa }, styl)), ...l.flatMap((g) => g.map((x, i) => naLiscie(x.typ, nazwij(x, styl, pozycja(i, g.length)), x.limit ? h('i', {}, `00 / ${String(x.limit).padStart(2, '0')}`) : k.kto && ico('klodka', 16))))]; });
    const ile = plan.kategorie.reduce((a, k) => a + k.kanaly.length, 0);
    const lista = h('div', {}, tab ? role() : kanaly());
    prawa.replaceChildren(h('div', { klasa: 'dserwer' }, h('header', {}, h('span', {}, d.serwer), h('span', {}, 'Podgląd')), h('div', { klasa: 'dwybor-z' }, zakladki([`Kanały (${ile})`, 'Role'], tab, (i) => { tab = i; podgladPlanu(prawa); }, 'Co pokazać')), lista));
  }
  async function wezPlan(prawa) {
    const nr = ++nrPlanu;
    try { const x = await api(`${c.baza}/zestaw/plan`, dane()); if (nr === nrPlanu) { plan = x; podgladPlanu(prawa); } } catch (e) { powiedz(e.message, true); }
  }
  async function postaw() {
    const z = d.zestawy.find((x) => x.id === wybrany), ile = plan.kategorie.reduce((a, k) => a + k.kanaly.length, 0);
    let haslo = '';
    const start = h('button', { klasa: opcje.usun ? 'gl zly' : 'gl', disabled: opcje.usun, onclick: () => zajety(start, async () => { const x = await api(`${c.baza}/zestaw`, { ...dane(), potwierdzenie: haslo }); zamknij(); przyjmij(x); }) }, 'Postaw serwer');
    const zamknij = okno(`Postawić zestaw ${z.nazwa}?`, [
      h('p', {}, `Bot zrobi kopię serwera, a potem doda kanały (${ile}), role i ustawienia. Rolę Właściciel dostanie właściciel serwera na Discordzie.`),
      opcje.weryfikacja && h('p', {}, 'Osoby, które już tu są, zachowają dostęp. Nowe zobaczą serwer po kliknięciu przycisku.'),
      opcje.usun ? h('div', { klasa: 'uwaga' }, `Zniknie obecnych kanałów: ${d.kanalow}, razem z wiadomościami. W kopii zostaje do 100 ostatnich wiadomości z każdego kanału.`) : h('p', {}, 'Twoje obecne kanały zostaną pod nowymi.'),
      opcje.usun && h('label', { klasa: 'pole' }, h('span', {}, `Przepisz nazwę serwera: ${d.serwer}`), wpis({ autocomplete: 'off', oninput: (e) => { haslo = e.target.value; start.disabled = haslo.trim() !== d.serwer.trim(); } })),
    ].filter(Boolean), start);
  }
  function wybor() {
    const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
    const zmiana = () => { if (wybrany) wezPlan(prawa); };
    const siatka = h('div', { klasa: 'zestawy-s', role: 'radiogroup', 'aria-label': 'Zestaw' });
    const rysujSiatke = () => [...siatka.children].forEach((b, i) => b.setAttribute('aria-checked', String(d.zestawy[i].id === wybrany)));
    siatka.append(...d.zestawy.map((z) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(z.id === wybrany), onclick: () => { if (z.plus) return powiedz('Tego zestawu nie ma w pakiecie', true); const pierwszy = !wybrany; wybrany = z.id; if (z.id === 'znajomi') Object.assign(opcje, { maly: true, tickety: false, podania: false }); rysujSiatke(); if (pierwszy || z.id === 'znajomi') rysujReszte(); zmiana(); } }, h('img', { src: `zestawy/${z.id}.svg`, alt: '', width: 40, height: 40 }), h('b', {}, z.nazwa, z.plus && znakPlus()), h('small', {}, z.opis))));
    const reszta = h('div', {});
    function rysujReszte() {
      if (!wybrany) return;
      const btn = h('button', { klasa: 'gl', disabled: d.brak.length > 0, onclick: () => (plan ? postaw() : powiedz('Poczekaj chwilę na podgląd', true)) }, 'Dalej');
      podmien(reszta, ...grupa('Co dodać', ...OPCJE.filter(([id]) => !d.listy.moduly.find((m) => m.id === (id === 'dodatki' ? 'pytanie' : id))?.plus).map(([id, n, o]) => wiersz(n, przelacznik(n, opcje[id], (v) => { opcje[id] = v; zmiana(); }), o))),
        h('p', { klasa: 'maly odstep' }, 'Ochrona, powitania, role, regulamin i logi są zawsze.'),
        ...grupa('Kanały', wiersz('Ile kanałów', wybierak('Ile kanałów', opcje.maly, [[false, 'Wszystkie'], [true, 'Tylko najważniejsze']], (v) => { opcje.maly = v; zmiana(); }), 'Na małym serwerze lepiej mniej, wtedy rozmowy nie giną'),
          wiersz('Obecne kanały', wybierak('Obecne kanały', opcje.usun, [[false, 'Zostaw'], [true, 'Usuń']], (v) => { opcje.usun = v; }), 'Usunięte wrócą z kopii, gdy wszystko cofniesz')),
        ...grupa('Wygląd nazw', wiersz('Kanały', wybierak('Wzór kanałów', styl.wzor, WZORY.map((w) => [w.id, nazwij({ typ: 'tekst', ikona: '💬', nazwa: 'ogólny' }, { ...styl, litery: 'zwykly', wzor: w.id }, 'pierwszy')]), (v) => { styl.wzor = v; podgladPlanu(prawa); })),
          wiersz('Kategorie', wybierak('Wzór kategorii', styl.wzorKat, WZORY_KATEGORII.map((w) => [w.id, nazwij({ typ: 'kategoria', ikona: '🎮', nazwa: 'Gry' }, { ...styl, litery: 'zwykly', wzorKat: w.id })]), (v) => { styl.wzorKat = v; podgladPlanu(prawa); })),
          wiersz('Litery', wybierak('Litery', styl.litery, KROJE, (v) => { styl.litery = v; podgladPlanu(prawa); }))),
        h('div', { klasa: 'na-dole' }, btn));
    }
    rysujSiatke(); rysujReszte();
    lewa.append(...[brakPraw(c, d.brak),
      d.nisko && h('div', { klasa: 'uwaga' }, 'Nad rolą bota są inne role. Przesuń ją na samą górę: Ustawienia serwera, Role. Bez tego nie ułoży ról po kolei.'),
      !d.brak.length && d.dodatkowe.length > 0 && h('div', { klasa: 'uwaga' }, `Bot może rozdać tylko to, co sam ma. Brakuje mu: ${d.dodatkowe.join(', ')}. Możesz to dodać jego roli na Discordzie.`),
      podpis('Jaki to serwer?'), siatka, reszta].filter(Boolean));
    podgladPlanu(prawa); zmiana();
    return h('div', { klasa: 'kolumny' }, lewa, prawa);
  }
  function rysuj() { clearTimeout(zegar); podmien(box, d.praca ? wTrakcie() : d.stan ? wynik() : wybor()); }
  rysuj();
}
