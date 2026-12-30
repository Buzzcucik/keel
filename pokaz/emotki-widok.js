// Ekran emotek: przeglądanie, własne emotki i dodawanie gotowych na serwer.
import { api, grupa, h, ico, powiedz, pusto, wiersz, wybierak, zajety } from './elementy.js';
import { dodawanie, klodkaE, nieWPakiecie, obrazek, zbior } from './emotki.js';
import { podmien, potwierdz } from './ruch.js';
import { znakPlus } from './wlacznik.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const krotka = (e) => e.nazwa.replace(/^k_/, '');

export async function emotkiWidok(main, c, naglowek) {
  const wybrane = new Set();
  let wybor = false, ruch = false, wDziale = '', szukane = '', zegar = null;
  naglowek(main, 'Emotki', null, dodawanie(() => rysuj(), 'cichy'));
  const gora = h('div', {}), dol = h('div', {}), siatki = h('div', {}), pasek = h('div', { klasa: 'pasek-emotek', role: 'region', 'aria-label': 'Wybrane emotki' });
  const przyjmij = (x) => { Object.assign(zbior, x); rysuj(); };
  const jest = (e) => zbior.serwer.some((x) => x.nazwa === krotka(e));
  const kopiuj = (e) => navigator.clipboard.writeText(`:${e.nazwa}:`).then(() => powiedz(`Skopiowano :${e.nazwa}:`), () => powiedz(`Wpisz :${e.nazwa}:`));

  // ---------- dodawanie na serwer ----------
  function postep() {
    const p = zbior.wgrywanie;
    clearTimeout(zegar);
    if (p?.trwa) zegar = setTimeout(async () => { if (!main.isConnected) return; try { const x = await api(`${c.baza}/emotki`); if (!main.isConnected) return; Object.assign(zbior, x); if (x.wgrywanie?.trwa) stanGora(); else { rysuj(); if (x.wgrywanie && !x.wgrywanie.blad) powiedz(`Dodano na serwer: ${x.wgrywanie.zrobione}`); } } catch { postep(); } }, 1500);
  }
  function stanGora() {
    const p = zbior.wgrywanie, brak = zbior.brakPraw ?? [], ile = (r) => zbior.serwer.filter((e) => Boolean(e.ruch) === r).length;
    postep();
    if (p?.trwa) {
      const stop = h('button', { klasa: 'cichy', disabled: p.stop, onclick: () => zajety(stop, async () => przyjmij(await api(`${c.baza}/emotki/stop`, {}))) }, p.stop ? 'Kończę' : 'Przerwij');
      const proc = Math.round(p.zrobione / p.z * 100), stoi = Date.now() - p.ost > 20000;
      return podmien(gora, h('div', { klasa: 'karta pola' }, h('div', { klasa: 'dwa' }, h('div', {}, h('b', {}, `Dodaję emotki na serwer: ${p.zrobione} z ${p.z}`), h('div', { klasa: 'maly' }, stoi ? 'Discord kazał chwilę poczekać. Bot dokończy sam.' : 'Możesz wyjść z tego ekranu, bot dokończy sam.')), stop),
        h('div', { klasa: 'postep', role: 'progressbar', 'aria-valuenow': proc, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Postęp' }, h('i', { styl: { width: `${proc}%` } }))));
    }
    const start = h('button', { klasa: wybor ? 'cichy' : 'gl', onclick: () => { wybor = !wybor; if (!wybor) wybrane.clear(); rysuj(); } }, wybor ? 'Anuluj' : 'Wybierz emotki');
    podmien(gora, p?.blad ? h('div', { klasa: 'uwaga' }, `Dodano ${p.zrobione} z ${p.z}. ${p.blad}.`) : '',
      brak.length ? h('div', { klasa: 'uwaga' }, 'Bot nie może jeszcze dodawać emotek. Na Discordzie wejdź w Ustawienia serwera, Role, rola bota i włącz tworzenie emotek (po angielsku Create Expressions). Potem odśwież ten ekran.') : '',
      h('div', { klasa: 'karta' }, wiersz('Dodaj emotki na serwer', brak.length ? '' : start, wybor ? 'Kliknij te, które chcesz. Potem naciśnij Dodaj na dole.' : `Każdy użyje ich na czacie. Teraz na serwerze: ${ile(false)} zwykłych i ${ile(true)} ruchomych. Bez ulepszeń mieści się po 50.`)));
  }
  function rysujPasek() {
    const n = wybrane.size;
    pasek.classList.toggle('widac', wybor && n > 0);
    pasek.inert = !(wybor && n > 0);
    const dodaj = h('button', { klasa: 'gl', onclick: () => zajety(dodaj, async () => { const x = await api(`${c.baza}/emotki/wgraj`, { nazwy: [...wybrane], ruch }); wybor = false; wybrane.clear(); przyjmij(x); scrollTo({ top: 0, behavior: 'smooth' }); }) }, `Dodaj (${n})`);
    pasek.replaceChildren(h('div', { klasa: 'n' }, wybierak('Rodzaj', ruch, [[false, 'Nieruchome'], [true, 'Ruchome']], (v) => { ruch = v; rysujPasek(); }), h('small', {}, ruch ? 'Na czacie wyślą je tylko osoby z Nitro' : 'Na czacie wyśle je każdy')), dodaj);
  }

  // ---------- lista ----------
  function kafel(e) {
    if (e.plus) return h('button', { type: 'button', klasa: 'kafel zamknieta', 'aria-label': `${krotka(e)}, nie ma w pakiecie`, onclick: nieWPakiecie }, obrazek(e, 'emo duza'), klodkaE(), h('small', {}, krotka(e)));
    const mam = jest(e);
    const b = h('button', { type: 'button', klasa: `kafel${wybor && mam ? ' mam' : ''}`, title: wybor ? null : 'Kopiuj nazwę', disabled: wybor && mam, 'aria-pressed': wybor ? String(wybrane.has(e.nazwa)) : null, 'aria-label': wybor ? `${krotka(e)}${mam ? ', już na serwerze' : ''}` : `Kopiuj :${e.nazwa}:`,
      onclick: () => { if (!wybor) return kopiuj(e); if (!wybrane.delete(e.nazwa)) wybrane.add(e.nazwa); b.setAttribute('aria-pressed', String(wybrane.has(e.nazwa))); rysujPasek(); rysujCale(); } }, obrazek(e, 'emo duza'), h('small', {}, wybor && mam ? 'na serwerze' : krotka(e).replace(/^b_/, '')));
    return b;
  }
  let cale = [];
  const rysujCale = () => cale.forEach((f) => f());
  function rysujSiatki() {
    cale = [];
    const q = szukane.trim().toLowerCase(), pasuje = (e) => !q || `${krotka(e)} ${e.szukaj ?? ''} ${e.dzial ?? ''}`.toLowerCase().includes(q);
    const dzial = (n, l) => {
      if (!l.length) return '';
      const wolne = l.filter((e) => !e.plus && !jest(e)), pelny = () => wolne.every((e) => wybrane.has(e.nazwa));
      const btn = wybor && wolne.length > 0 && h('button', { type: 'button', klasa: 'tekstowy', onclick: () => { const p = pelny(); for (const e of wolne) if (p) wybrane.delete(e.nazwa); else wybrane.add(e.nazwa); rysujSiatki(); rysujPasek(); } }, '');
      if (btn) { const f = () => { btn.textContent = pelny() ? 'Odznacz' : 'Zaznacz wszystkie'; }; f(); cale.push(f); }
      return h('section', {}, h('div', { klasa: 'naglowek-emotek' }, podpis(n), l[0].plus ? znakPlus() : btn), h('div', { klasa: 'karta' }, h('div', { klasa: 'kafle' }, l.map(kafel))));
    };
    const ikony = zbior.ikony.filter(pasuje), kolor = ikony.filter((e) => !e.biala), dzialy = zbior.dzialy ?? [];
    const grupy = [...dzialy.map((d) => [d, kolor.filter((e) => e.dzial === d)]), ['Święta i inne', kolor.filter((e) => !dzialy.includes(e.dzial))], ['Białe, spokojne', ikony.filter((e) => e.biala)]].sort((a, b) => Boolean(a[1][0]?.plus) - Boolean(b[1][0]?.plus));
    const nazwy = [...grupy.map(([n]) => n), ...(wybor ? [] : ['Twoje'])];
    if (!nazwy.includes(wDziale)) wDziale = nazwy[0];
    dzialyE.hidden = Boolean(q);
    dzialyE.replaceChildren(...nazwy.map((n) => h('button', { type: 'button', klasa: 'zeton', 'aria-pressed': String(n === wDziale), onclick: () => { wDziale = n; rysujSiatki(); } }, n, grupy.some(([g, l]) => g === n && l[0]?.plus) && ico('klodka', 15))));
    dol.hidden = Boolean(q) || wDziale !== 'Twoje'; siatki.hidden = !dol.hidden;
    const w = grupy.filter(([n]) => q || n === wDziale).map(([n, l]) => dzial(n, l)).filter(Boolean);
    siatki.replaceChildren(...(w.length ? w : [h('div', { klasa: 'karta' }, pusto('Nic nie pasuje'))]));
  }
  function rysujSwoje() {
    podmien(dol, wybor ? '' : h('div', { klasa: 'kolumny' }, h('div', { klasa: 'lewa' }, podpis('Twoje'), h('div', { klasa: 'karta' }, zbior.wlasne.length ? zbior.wlasne.map((e) => { const u = h('button', { klasa: 'tekstowy zly', 'aria-label': `Usuń ${e.nazwa}`, onclick: async () => (await potwierdz(`Usunąć emotkę :${e.nazwa}:? W wysłanych wiadomościach też może zniknąć.`, 'Usuń', true)) && zajety(u, async () => { przyjmij(await api(`${c.baza}/emotki/usun`, { id: e.id })); powiedz('Usunięto'); }) }, 'Usuń'); return h('div', { klasa: 'wiersz' }, obrazek(e, 'emo duza'), h('span', { klasa: 'n' }, `:${e.nazwa}:`), u); }) : pusto('Dodaj obrazek PNG, JPG, WEBP albo ruchomy GIF do 256 KB')),
      h('p', { klasa: 'maly odstep' }, 'Bot użyje ich na każdym swoim serwerze.')),
    h('div', { klasa: 'lewa' }, podpis('Na tym serwerze'), h('div', { klasa: 'karta' }, zbior.serwer.length ? h('div', { klasa: 'kafle' }, zbior.serwer.map((e) => h('button', { type: 'button', klasa: 'kafel', title: 'Kopiuj nazwę', 'aria-label': `Kopiuj :${e.nazwa}:`, onclick: () => kopiuj(e) }, obrazek(e, 'emo duza'), h('small', {}, e.nazwa)))) : pusto('Na tym serwerze nie ma emotek')))));
  }
  const szukaj = h('input', { klasa: 'wpis szukaj-emotek', type: 'search', placeholder: 'Szukaj, na przykład blik albo minecraft', 'aria-label': 'Szukaj emotki', autocomplete: 'off', oninput: (e) => { szukane = e.target.value; rysujSiatki(); } });
  const dzialyE = h('div', { klasa: 'dzialy-e' });
  function rysuj() { stanGora(); rysujSwoje(); rysujSiatki(); rysujPasek(); }
  main.append(gora, szukaj, dzialyE, dol, siatki, pasek);
  rysuj();
}
