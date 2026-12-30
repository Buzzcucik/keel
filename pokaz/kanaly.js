// Ekran Kanały: nowe kanały z ozdobną nazwą i zmiana nazw istniejących.
import { czesci, api, h, ico, powiedz, przelacznik, stan, wiersz, wpis, wybierak, zajety, zakladki, zListy } from './elementy.js';
import { IKONY_KANALOW, jegoIkona, KROJE, nazwij, podpowiedzIkone, pozycja, samaNazwa, szukajIkon, WZORY, WZORY_KATEGORII, ZESTAWY } from './nazwy.js';
import { okno, podmien, potwierdz } from './ruch.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const OBRAZ = { tekst: 'kratka', info: 'kratka', glos: 'glos' };
const naLiscie = (typ, nazwa, extra) => (typ === 'kategoria' ? h('div', { klasa: 'dkat' }, nazwa, extra) : h('div', { klasa: 'dkan' }, ico(OBRAZ[typ], 20), h('span', {}, nazwa), extra));

export function wybierzIkone(zmiana, brak = true) {
  const siatka = h('div', { klasa: 'siatka-ikon' });
  const rysuj = (t = '') => { const l = t ? szukajIkon(t) : IKONY_KANALOW; siatka.replaceChildren(...(l.length ? l.map(([e, s]) => h('button', { type: 'button', 'aria-label': s.split(' ')[0], title: s.split(' ')[0], onclick: () => { zamknij(); zmiana(e); } }, e)) : [h('p', {}, 'Nic nie pasuje')])); };
  const pole = wpis({ type: 'search', placeholder: 'Szukaj, na przykład muzyka', 'aria-label': 'Szukaj ikony', autocomplete: 'off', oninput: (e) => rysuj(e.target.value) });
  const wlasna = wpis({ maxlength: 16, placeholder: 'Wklej inną emotkę', 'aria-label': 'Inna emotka', autocomplete: 'off', oninput: (e) => { const i = jegoIkona(e.target.value); if (i) { zamknij(); zmiana(i); } } });
  rysuj();
  const zamknij = okno('Wybierz ikonę', [pole, siatka, wlasna], brak && h('button', { type: 'button', klasa: 'tekstowy', onclick: () => { zamknij(); zmiana(''); } }, 'Bez ikony'));
}

const PAMIEC = 'keel-styl-kanalow';
const wczytajStyl = () => { const d = { wzor: 'kreska', wzorKat: 'linie', litery: 'zwykly' }; try { return { ...d, ...JSON.parse(localStorage.getItem(PAMIEC) ?? '{}') }; } catch { return d; } };

export async function kanalyWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/kanaly`), tab = Number(c.wybor?.zakladka ?? 0);
  const styl = wczytajStyl();
  let nowe = structuredClone(ZESTAWY[0].kanaly), kat = { ...ZESTAWY[0].kategoria }, katId = 'nowa', rola = '';
  let wybrane = new Map(), wiecej = false; // id -> ikona
  naglowek(main, 'Kanały');
  const zak = h('div', { klasa: 'waski' }), lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  main.append(zak, h('div', { klasa: 'kolumny' }, lewa, prawa));
  const przyjmij = (x) => { d = { kanaly: x.kanaly, cofnij: x.cofnij }; if (x.listy) Object.assign(c.listy, x.listy); };

  const pokaz = () => (tab ? podgladZmian() : podgladNowych());
  function ustaw(k, v) { styl[k] = v; try { localStorage.setItem(PAMIEC, JSON.stringify(styl)); } catch { /* bez pamięci przeglądarki */ } pokaz(); }
  function wzory() {
    const probka = tab ? { typ: 'tekst', ikona: '💬', nazwa: 'ogólny' } : { typ: 'tekst', ikona: nowe[0]?.ikona || '💬', nazwa: samaNazwa(nowe[0]?.nazwa || 'ogólny') };
    const siatka = (l, pole, f) => { const box = h('div', { klasa: 'wzory', role: 'radiogroup' }); const r = () => box.replaceChildren(...(wiecej || l.length < 12 ? l : l.filter((w, i) => i < 8 || w.id === styl[pole])).map((w) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(styl[pole] === w.id), onclick: () => { ustaw(pole, w.id); r(); } }, f(w))), ...(!wiecej && l.length >= 12 ? [h('button', { type: 'button', klasa: 'wiecej', onclick: () => { wiecej = true; r(); } }, 'Więcej wzorów')] : [])); r(); return box; };
    return [podpis('Wzór nazwy'), siatka(WZORY, 'wzor', (w) => nazwij(probka, { ...styl, litery: 'zwykly', wzor: w.id }, 'pierwszy')), podpis('Wzór kategorii'), siatka(WZORY_KATEGORII, 'wzorKat', (w) => nazwij({ typ: 'kategoria', ikona: '🎮', nazwa: 'Gry' }, { ...styl, litery: 'zwykly', wzorKat: w.id })),
      h('div', { klasa: 'karta' }, wiersz('Litery', wybierak('Litery', styl.litery, KROJE, (v) => ustaw('litery', v)), 'Ozdobnych liter nie znajdzie wyszukiwarka Discorda'))];
  }

  // ---------- nowe ----------
  function podgladNowych() {
    const pis = nowe.filter((x) => x.typ !== 'glos'), glos = nowe.filter((x) => x.typ === 'glos');
    const nazwaKat = katId === 'nowa' ? nazwij({ ...kat, typ: 'kategoria', nazwa: kat.nazwa || 'Kategoria' }, styl) : d.kanaly.find((x) => x.id === katId)?.nazwa;
    prawa.replaceChildren(h('div', { klasa: 'dserwer' }, h('header', {}, h('span', {}, c.s.nazwa), h('span', {}, 'Podgląd')), nazwaKat && naLiscie('kategoria', nazwaKat),
      [pis, glos].flatMap((g) => g.map((x, i) => naLiscie(x.typ, nazwij({ ...x, nazwa: x.nazwa || 'nazwa' }, styl, pozycja(i, g.length)), x.limit ? h('i', {}, `00 / ${String(x.limit).padStart(2, '0')}`) : rola && ico('klodka', 16))))));
  }
  function noweForm() {
    const ikona = (x, n) => { const b = h('button', { type: 'button', klasa: 'wpis ik', 'aria-label': `Ikona: ${n}`, onclick: () => wybierzIkone((e) => { x.ikona = e; x.sam = false; b.textContent = e || '+'; pokaz(); }) }, x.ikona || '+'); return b; };
    const rzad = (x, i) => {
      const ik = ikona(x, x.nazwa || `kanał ${i + 1}`);
      return h('div', { klasa: 'kanal-rzad' }, ik, wpis({ value: x.nazwa, maxlength: 60, placeholder: 'Nazwa kanału', 'aria-label': `Nazwa kanału ${i + 1}`, oninput: (e) => { x.nazwa = e.target.value; if (x.sam) { x.ikona = podpowiedzIkone(x.nazwa); ik.textContent = x.ikona; } pokaz(); } }),
        wybierak(`Rodzaj kanału ${i + 1}`, x.typ, [['tekst', 'Tekstowy'], ['info', 'Tylko do czytania'], ['glos', 'Głosowy']], (v) => { x.typ = v; rysuj(); }),
        x.typ === 'glos' && wybierak(`Limit osób ${i + 1}`, x.limit ?? 0, [[0, 'Bez limitu'], [2, '2 osoby'], [5, '5 osób'], [10, '10 osób'], [25, '25 osób'], [99, '99 osób']], (v) => { x.limit = v; pokaz(); }),
        h('button', { type: 'button', klasa: 'tekstowy', 'aria-label': `Usuń ${x.nazwa || 'kanał'}`, onclick: () => { nowe.splice(i, 1); rysuj(); } }, ico('kosz', 18)));
    };
    const zrob = h('button', { klasa: 'gl', onclick: async () => {
      if (!nowe.length) return powiedz('Dodaj chociaż jeden kanał', true);
      if (nowe.some((x) => !x.nazwa.trim())) return powiedz('Wpisz nazwę każdego kanału', true);
      if (katId === 'nowa' && !kat.nazwa.trim()) return powiedz('Wpisz nazwę kategorii', true);
      const ile = nowe.length;
      if (!(await potwierdz(`Zrobić na serwerze ${c.s.nazwa} kanały (${ile})${katId === 'nowa' ? ' i kategorię' : ''}?`, 'Zrób'))) return;
      await zajety(zrob, async () => {
        const x = await api(`${c.baza}/kanaly`, { styl, rola, kategoria: katId === 'nowa' ? kat : { id: katId }, kanaly: nowe.map(({ typ, ikona: i, nazwa, limit }) => ({ typ, ikona: i, nazwa, limit: typ === 'glos' ? limit ?? 0 : 0 })) });
        przyjmij(x); powiedz(x.uwaga ?? 'Kanały są już na Discordzie', Boolean(x.uwaga)); nowe = [{ typ: 'tekst', ikona: '💬', nazwa: '', sam: true }]; kat = { ikona: '', nazwa: '' }; katId = ''; rysuj();
      });
    } }, 'Zrób kanały');
    return [czesci('Nowe kanały', [['Kanały', [podpis('Gotowe zestawy'), h('div', { klasa: 'zetony zestawy' }, ZESTAWY.map((z) => h('button', { type: 'button', klasa: 'zeton', onclick: () => { nowe = structuredClone(z.kanaly); kat = { ...z.kategoria }; katId = 'nowa'; rola = ''; rysuj(); if (z.prywatne) powiedz('Wybierz niżej rolę, która ma widzieć te kanały'); } }, `${z.kategoria.ikona} ${z.nazwa}`))),
      podpis('Kategoria'), h('div', { klasa: 'karta' }, wiersz('Gdzie', wybierak('Kategoria', katId, [['nowa', 'Nowa kategoria'], ['', 'Bez kategorii'], ...d.kanaly.filter((x) => x.typ === 'kategoria').map((x) => [x.id, x.nazwa])], (v) => { katId = v; rysuj(); })),
        katId === 'nowa' && h('div', { klasa: 'kanal-rzad' }, ikona(kat, 'kategoria'), wpis({ value: kat.nazwa, maxlength: 60, placeholder: 'Nazwa kategorii', 'aria-label': 'Nazwa kategorii', oninput: (e) => { kat.nazwa = e.target.value; pokaz(); } })),
        wiersz('Kto widzi', wybierak('Kto widzi', rola, zListy(c.listy.role, 'Tylko @', 'Wszyscy'), (v) => { rola = v; pokaz(); }))),
      podpis('Kanały'), h('div', { klasa: 'karta' }, nowe.map(rzad), nowe.length < 25 && h('button', { type: 'button', klasa: 'dodaj', onclick: () => { nowe.push({ typ: 'tekst', ikona: '💬', nazwa: '', sam: true }); rysuj(); const p = lewa.querySelectorAll('.kanal-rzad input'); p[p.length - 1]?.focus(); } }, ico('plus', 18), 'Dodaj kanał'))]], ['Wygląd nazw', wzory()]], true), h('div', { klasa: 'na-dole przyklejone-d' }, zrob)];
  }

  // ---------- zmiana nazw ----------
  function noweNazwy() {
    const m = new Map();
    for (const x of d.kanaly) if (wybrane.has(x.id)) { const obok = d.kanaly.filter((y) => y.rodzic === x.rodzic && y.typ === x.typ && wybrane.has(y.id)); m.set(x.id, nazwij({ typ: x.typ, ikona: wybrane.get(x.id), nazwa: samaNazwa(x.nazwa) }, styl, pozycja(obok.indexOf(x), obok.length))); }
    return m;
  }
  function podgladZmian() {
    const m = noweNazwy();
    prawa.replaceChildren(h('div', { klasa: 'dserwer' }, h('header', {}, h('span', {}, c.s.nazwa), h('span', {}, 'Po zmianie')), d.kanaly.map((x) => { const e = naLiscie(x.typ, m.get(x.id) ?? x.nazwa); if (m.has(x.id)) e.classList.add('zmieniony'); return e; })));
  }
  function zmianaForm() {
    const domyslna = (x) => jegoIkona(x.nazwa) || podpowiedzIkone(samaNazwa(x.nazwa));
    const rzad = (x) => {
      const ik = h('button', { type: 'button', klasa: 'wpis ik', hidden: !wybrane.has(x.id), 'aria-label': `Ikona: ${x.nazwa}`, onclick: () => wybierzIkone((e) => { wybrane.set(x.id, e); ik.textContent = e || '+'; pokaz(); }) }, wybrane.get(x.id) || '+');
      return h('div', { klasa: `wiersz${x.typ === 'kategoria' ? ' kategoria' : ''}` }, h('span', { klasa: 'n' }, x.nazwa), ik, przelacznik(`Zmień ${x.nazwa}`, wybrane.has(x.id), (v) => { if (v) wybrane.set(x.id, domyslna(x)); else wybrane.delete(x.id); ik.hidden = !v; ik.textContent = wybrane.get(x.id) || '+'; pokaz(); }));
    };
    const zmien = h('button', { klasa: 'gl', onclick: async () => {
      if (!wybrane.size) return powiedz('Włącz kanały, które chcesz zmienić', true);
      if (await potwierdz(`Zmienić nazwy kanałów (${wybrane.size})? Możesz to potem cofnąć.`, 'Zmień')) await zajety(zmien, async () => { const x = await api(`${c.baza}/kanaly/nazwy`, { styl, kanaly: [...wybrane].map(([id, ikona]) => ({ id, ikona })) }); przyjmij(x); wybrane = new Map(); powiedz(x.uwaga ?? 'Nazwy zmienione', Boolean(x.uwaga)); rysuj(); });
    } }, 'Zmień nazwy');
    const cofnij = d.cofnij > 0 && h('button', { klasa: 'cichy', onclick: () => zajety(cofnij, async () => { const x = await api(`${c.baza}/kanaly/cofnij`, {}); przyjmij(x); powiedz(x.uwaga ?? 'Poprzednie nazwy wróciły', Boolean(x.uwaga)); rysuj(); }) }, 'Cofnij ostatnią zmianę');
    const wszystkie = h('button', { klasa: 'tekstowy', onclick: () => { wybrane = wybrane.size ? new Map() : new Map(d.kanaly.map((x) => [x.id, domyslna(x)])); rysuj(); } }, wybrane.size ? 'Odznacz wszystkie' : 'Zaznacz wszystkie');
    return [czesci('Zmiana nazw', [['Wygląd nazw', wzory()], ['Które kanały', [h('div', { klasa: 'dwa' }, podpis('Które kanały zmienić'), wszystkie), h('div', { klasa: 'karta' }, d.kanaly.map(rzad))]]], true), h('div', { klasa: 'na-dole przyklejone-d' }, zmien, cofnij)];
  }
  function rysuj() {
    zak.replaceChildren(zakladki(['Nowe kanały', 'Zmień nazwy'], tab, (i) => { tab = i; rysuj(); }, 'Co zrobić z kanałami'));
    podmien(lewa, ...(tab ? zmianaForm() : noweForm()));
    pokaz();
  }
  rysuj();
}

// Zapamiętane urządzenia w Ustawieniach.
export async function urzadzenia() {
  const box = h('div', { klasa: 'karta' });
  const rysuj = (l) => box.replaceChildren(...(l.length ? l.map((u) => { const b = h('button', { klasa: 'cichy', onclick: () => zajety(b, async () => { const x = await api('urzadzenia', { id: u.id }); if (u.to) { stan.niezapisane = false; stan.konto = null; stan.wygaslo(); } else rysuj(x.urzadzenia); }) }, 'Zapomnij'); return wiersz(u.nazwa, b, `${u.to ? 'To urządzenie. ' : ''}Do ${new Date(u.koniec).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}`); }) : [h('div', { klasa: 'wiersz maly' }, 'Zaznacz „Zapamiętaj to urządzenie” przy logowaniu')]));
  try { rysuj((await api('urzadzenia')).urzadzenia); } catch { return null; }
  return [podpis('Zapamiętane urządzenia'), box];
}
