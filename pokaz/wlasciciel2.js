// Zarobki, ogłoszenia dla klientów, gotowe wiadomości, pakiet i alarm. Tylko dla właściciela.
import { api, data, h, ico, pole, powiedz, przelacznik, stan, wpis, wybierak, wiersz, zajety } from './elementy.js';
import { okno, potwierdz } from './ruch.js';

export const zl = (n) => `${Number(n).toLocaleString('pl-PL')} zł`;
export const dzien = (t) => new Date(`${t}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const pusto = (t) => h('div', { klasa: 'wiersz maly' }, t);
const gora = (t, o) => [h('div', { klasa: 'gora' }, h('h1', {}, t)), h('p', { klasa: 'opis' }, o)];

// ---------- zarobki ----------
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
export function zarobki(d, idz) {
  const maks = Math.max(1, ...d.miesiace.map((m) => m.bot + m.hosting)), suma = d.miesiace.reduce((a, m) => a + m.bot + m.hosting, 0), teraz = d.miesiace.at(-1);
  const slup = (kwota, klasa) => kwota > 0 && h('i', { klasa, styl: { height: `${Math.max(3, (kwota / maks) * 100)}%` } });
  const liczby = [['W tym miesiącu', zl(teraz.bot + teraz.hosting)], ['Ostatnie 12 miesięcy', zl(suma)], ['Od początku', zl(d.razem)], ['Hosting co miesiąc', zl(d.miesiecznie)]];
  return h('main', {}, ...gora('Zarobki', 'Liczą się wpłaty, które zapisujesz przy klientach.'),
    h('div', { klasa: 'pasek-start' }, h('div', { klasa: 'karta liczby' }, liczby.map(([n, w]) => h('div', {}, h('b', {}, w), h('span', {}, n))))),
    h('div', { klasa: 'kolumny zarobki-k' },
      h('div', { klasa: 'lewa' }, h('div', { klasa: 'zarobki-g' }, podpis('Wpłaty co miesiąc'), h('span', { klasa: 'legenda' }, h('i', { klasa: 'z-bot' }), 'Boty', h('i', { klasa: 'z-host' }), 'Hosting')),
        h('div', { klasa: 'slupki', role: 'img', 'aria-label': d.miesiace.map((m) => `${MIES[m.mies - 1]} ${m.rok}: ${zl(m.bot + m.hosting)}`).join(', ') }, d.miesiace.map((m) => h('div', { title: `Boty ${zl(m.bot)}, hosting ${zl(m.hosting)}` }, h('b', {}, m.bot + m.hosting ? zl(m.bot + m.hosting) : ''), h('div', { klasa: 'slup' }, slup(m.bot, 'z-bot'), slup(m.hosting, 'z-host')), h('span', {}, MIES[m.mies - 1]))))),
      h('div', { klasa: 'lewa' }, podpis('Jeszcze nie zapłacili'), h('div', { klasa: 'karta' }, d.czeka.length ? d.czeka.map((x) => h('button', { klasa: 'rzad-w', onclick: () => idz(x.id) }, h('span', { klasa: 'n' }, x.nazwa, h('small', {}, [x.kontakt, x.za === 'bot' ? 'za bota' : `za hosting, ${x.dni === 1 ? '1 dzień' : `${x.dni} dni`} po terminie`].filter(Boolean).join(', '))), h('span', { klasa: `termin ${x.za === 'bot' ? 'blisko' : 'po'}` }, zl(x.kwota)), ico('dalej', 18))) : pusto('Wszyscy zapłacili')))));
}

// ---------- ogłoszenia w panelu klienta ----------
const baner = (o, zamknij) => h('div', { klasa: `ogl-k${o.wazne ? ' wazne' : ''}`, role: 'status' }, ico('glosnik'), h('div', {}, h('b', {}, o.wazne ? 'Ważna wiadomość' : 'Wiadomość od właściciela bota'), h('p', {}, o.tresc)), h('button', { type: 'button', klasa: 'cichy', onclick: zamknij }, 'Rozumiem'));
export function ogloszeniaKlientow(d, odswiez) {
  const x = { tresc: '', wazne: false, bot: '', do: '' };
  const podglad = h('div', {});
  const rysuj = () => podglad.replaceChildren(baner({ ...x, tresc: x.tresc || 'Tu pojawi się Twoja wiadomość' }, () => {}));
  const nazwa = (id) => (id ? d.boty.find((b) => b.id === id)?.nazwa ?? 'Usunięty bot' : 'Wszyscy klienci');
  const wyslij = h('button', { type: 'button', klasa: 'gl', onclick: () => zajety(wyslij, async () => { await api('wlasciciel/ogloszenia', x); powiedz('Klienci zobaczą to w panelu'); odswiez(); }) }, 'Pokaż klientom');
  rysuj();
  return h('main', {}, ...gora('Wiadomości dla klientów', 'Klient zobaczy wiadomość u góry swojego panelu, dopóki nie kliknie Rozumiem.'), h('div', { klasa: 'kolumny' },
    h('div', { klasa: 'lewa' }, podpis('Nowa wiadomość'), h('div', { klasa: 'karta pola' }, pole('Treść', h('textarea', { klasa: 'wpis', rows: 4, maxlength: 600, placeholder: 'Na przykład: W sobotę od 20:00 do 21:00 boty będą wyłączone', oninput: (e) => { x.tresc = e.target.value; rysuj(); } }))),
      h('div', { klasa: 'karta' }, wiersz('Kto zobaczy', wybierak('Kto zobaczy', '', [['', 'Wszyscy klienci'], ...d.boty.map((b) => [b.id, b.nazwa])], (v) => { x.bot = v; })), wiersz('Ważna', przelacznik('Ważna', false, (v) => { x.wazne = v; rysuj(); }), 'Wyróżniona na żółto'), wiersz('Pokazuj do', wpis({ type: 'date', 'aria-label': 'Pokazuj do', onchange: (e) => { x.do = e.target.value; } }), 'Puste: bez końca')),
      podpis('Tak to wygląda'), podglad, h('div', { klasa: 'na-dole' }, wyslij)),
    h('div', { klasa: 'lewa' }, podpis('Wysłane'), h('div', { klasa: 'karta' }, d.ogloszenia.length ? d.ogloszenia.map((o) => { const usun = h('button', { klasa: 'tekstowy zly', onclick: async () => (await potwierdz('Usunąć tę wiadomość z paneli klientów?', 'Usuń', true)) && zajety(usun, async () => { await api('wlasciciel/ogloszenia/usun', { id: o.id }); powiedz('Usunięto'); odswiez(); }) }, 'Usuń'); return h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, o.tresc, h('small', {}, [nazwa(o.bot), data(o.kiedy), o.widac ? o.do && `do ${dzien(o.do)}` : 'już niewidoczna'].filter(Boolean).join(', '))), usun); }) : pusto('Nie ma jeszcze wiadomości')))));
}
// U klienta: wiadomości, których jeszcze nie zamknął na tym urządzeniu.
const KLUCZ = 'keel-wiadomosci';
const zamkniete = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? []; } catch { return []; } };
export function wiadomosciKlienta(l = []) {
  const byly = zamkniete();
  return l.filter((o) => !byly.includes(o.id)).map((o) => { const e = baner(o, () => { try { localStorage.setItem(KLUCZ, JSON.stringify([...zamkniete(), o.id].slice(-60))); } catch {} e.remove(); }); return e; });
}

// ---------- gotowe wiadomości do skopiowania ----------
export function gotoweWiadomosci(b) {
  const k = b.klient;
  const TYPY = [
    k.hosting > 0 && ['Przypomnienie o opłacie', (u) => [`Cześć! Hosting bota ${b.nazwa} ${k.do ? (k.dni < 0 ? `był opłacony do ${dzien(k.do)}` : `jest opłacony do ${dzien(k.do)}`) : 'czeka na opłatę'}.`, `Kolejny miesiąc kosztuje ${zl(k.hosting)}.`, u.platnosc && `Jak zapłacić: ${u.platnosc}`, 'Daj znać, gdy wyślesz. Dzięki!']],
    ['Powitanie z loginem', (u) => [`Cześć! Twój bot ${b.nazwa} jest gotowy.`, u.adres && `Panel: ${u.adres}`, b.konto && `Login: ${b.konto.login}`, b.konto && 'Hasło wyślę Ci osobno. Po zalogowaniu możesz je zmienić.', k.hosting > 0 && k.do && `Hosting jest opłacony do ${dzien(k.do)}, potem kosztuje ${zl(k.hosting)} miesięcznie.`, 'Jak czegoś nie wiesz, pisz śmiało.']],
    ['Potwierdzenie wpłaty', () => ['Dzięki, wpłata dotarła!', k.hosting > 0 && k.do && `Hosting bota ${b.nazwa} jest opłacony do ${dzien(k.do)}.`]],
    !k.zaBota && k.cena > 0 && ['Prośba o opłatę za bota', (u) => [`Cześć! Bot ${b.nazwa} kosztuje ${zl(k.cena)}${k.hosting > 0 ? ', a pierwszy miesiąc hostingu masz w cenie' : ''}.`, u.platnosc && `Jak zapłacić: ${u.platnosc}`, 'Po wpłacie od razu go uruchomię.']],
  ].filter(Boolean);
  const otworz = (btn, nazwa, f) => zajety(btn, async () => {
    const u = await api('wlasciciel/ustawienia');
    const t = h('textarea', { klasa: 'wpis', rows: 8, 'aria-label': nazwa }, f(u).filter(Boolean).join('\n'));
    const kopiuj = h('button', { type: 'button', klasa: 'gl', onclick: () => navigator.clipboard.writeText(t.value).then(() => { powiedz('Skopiowano. Wklej klientowi'); zamknij(); }, () => { t.focus(); t.select(); powiedz('Naciśnij Ctrl+C, żeby skopiować', true); }) }, 'Kopiuj');
    const zamknij = okno(nazwa, h('div', { klasa: 'pola-o' }, t, h('small', { klasa: 'maly' }, u.platnosc ? 'Możesz to jeszcze zmienić. Nic nie wysyła się samo.' : 'Nic nie wysyła się samo. Sposób płatności wpiszesz w Ustawieniach.')), kopiuj);
  });
  return [podpis('Wiadomości do klienta'), h('div', { klasa: 'karta' }, TYPY.map(([n, f]) => { const x = h('button', { type: 'button', klasa: 'rzad-w', onclick: () => otworz(x, n, f) }, h('span', { klasa: 'n' }, n), ico('dalej', 18)); return x; }))];
}

// ---------- pakiet ----------
export const NAZWY = { start: 'Start', plus: 'Plus', wlasny: 'Indywidualny' };
const OPISY = { start: 'Bez asystenta AI, Robloxa, mapy na żywo, zestawu Minecraft i 142 emotek', plus: 'Klient ma wszystko', wlasny: 'Wyłącz to, czego klient ma nie mieć' };
export function wyborPakietu(wartosc, bez, funkcje) {
  const brak = new Set(bez), opis = h('small', {}, OPISY[wartosc]);
  const lista = h('div', { klasa: 'pakiet-l' }, funkcje.map((f) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, f.nazwa), przelacznik(f.nazwa, !brak.has(f.id), (wl) => (wl ? brak.delete(f.id) : brak.add(f.id))))));
  const s = wybierak('Pakiet', wartosc, Object.entries(NAZWY), (v) => { opis.textContent = OPISY[v]; lista.hidden = v !== 'wlasny'; });
  s.name = 'pakiet';
  lista.hidden = wartosc !== 'wlasny';
  const e = h('div', { klasa: 'pakiet-w' }, h('label', { klasa: 'pole' }, h('span', {}, 'Pakiet'), s, opis), lista);
  e.bez = () => ({ bez: funkcje.filter((f) => brak.has(f.id)).map((f) => f.id) });
  return e;
}

// ---------- ustawienia: płatność i alarm ----------
export function platnoscIAlarm(u) {
  const jak = wpis({ value: u.platnosc, maxlength: 300, autocomplete: 'off', placeholder: 'Na przykład: BLIK na numer, który znasz' });
  const zapisz = h('button', { type: 'button', klasa: 'cichy', onclick: () => zajety(zapisz, async () => { await api('wlasciciel/platnosc', { platnosc: jak.value }); powiedz('Zapisano'); }) }, 'Zapisz');
  const box = h('div', { klasa: 'karta' });
  const rysuj = (a) => {
    const ustaw = (co) => async (v) => { const n = { ...a, [co]: v }; try { rysuj((await api('wlasciciel/alarm', { boty: n.boty, terminy: n.terminy })).alarm); powiedz(v ? 'Alarm włączony' : 'Alarm wyłączony'); } catch (e) { powiedz(e.message, true); rysuj(a); } };
    const proba = h('button', { type: 'button', klasa: 'cichy', onclick: () => zajety(proba, async () => { await api('wlasciciel/alarm/proba', {}); powiedz('Wysłano. Sprawdź wiadomości na Discordzie'); }) }, 'Wyślij próbną');
    box.replaceChildren(wiersz('Bot klienta nie działa', przelacznik('Bot klienta nie działa', a.boty, ustaw('boty')), 'Po 5 minutach przerwy i gdy znów ruszy'), wiersz('Kończy się hosting', przelacznik('Kończy się hosting', a.terminy, ustaw('terminy')), '3 dni przed terminem i dzień po nim'),
      ...((a.boty || a.terminy) ? [wiersz(`Pisze do: ${a.nick}`, proba, 'Do osoby, która założyła głównego bota')] : []));
  };
  rysuj(u.alarm);
  return [podpis('Alarm na Discordzie'), box, h('p', { klasa: 'maly' }, 'Alarm wysyła Twój główny bot. Gdy wyłączysz komputer albo zniknie internet, nie napisze.'), podpis('Płatności'), h('div', { klasa: 'karta pola' }, pole('Jak klient płaci', jak, 'Trafi do gotowych wiadomości'), h('div', {}, zapisz))];
}
