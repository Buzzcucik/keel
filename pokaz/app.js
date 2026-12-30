import { api, czesci, data, h, haslo, ico, mozna, pole, powiedz, przelacznik, stan, wpis, wybierak, zajety, znakBota, zapomnijZapas, zZapasu } from './elementy.js';
import { miejsca, wczytajEmotki, zamknijEmotki } from './emotki.js';
import { pigulka, potwierdz, zapomnijMiejsca } from './ruch.js';
import { twitchKarta } from './dodatki.js';
import { sterowanie } from './sterowanie.js';
import { DZIALY, WIDOKI } from './widoki.js';
import { saNowosci } from './nowosci.js';
import { bledyIKopie, kartaKlienta, podsumowanie } from './wlasciciel.js';
import { ogloszeniaKlientow, platnoscIAlarm, wiadomosciKlienta, wyborPakietu, zarobki } from './wlasciciel2.js';
import { kropka, wlacznikEkranu, zamkniete } from './wlacznik.js';
import { szukaj } from './szukaj.js';

const app = document.getElementById('app');
stan.wygaslo = () => { app.replaceChildren(); start(); };

// ---------- logowanie ----------
function ekranLogowania(pierwszy) {
  document.title = pierwszy ? 'Pierwsze uruchomienie' : 'Logowanie';
  const blad = h('p', { klasa: 'blad', role: 'alert', hidden: true });
  const btn = h('button', { klasa: 'gl' }, pierwszy ? 'Utwórz konto' : 'Zaloguj');
  const login = wpis({ name: 'login', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true });
  app.replaceChildren(h('main', { klasa: 'logowanie', styl: { padding: '24px' } }, h('form', {
    klasa: 'szklo', onsubmit: async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      blad.hidden = true; btn.disabled = true;
      try {
        if (pierwszy && d.haslo !== d.powtorz) throw new Error('Hasła nie są takie same');
        stan.konto = (await api(pierwszy ? 'start' : 'login', { login: d.login, haslo: d.haslo, zapamietaj: d.zapamietaj === 'tak' })).konto;
        glowny();
      } catch (x) { blad.textContent = x.message; blad.hidden = false; btn.disabled = false; }
    },
  },
  h('div', { klasa: 'marka' }, h('img', { src: 'ikona.svg', alt: '', width: 32, height: 32 }), 'Keel'),
  h('h1', {}, pierwszy ? 'Konto właściciela' : 'Zaloguj się'),
  pierwszy && h('p', {}, 'To konto widzi wszystkie boty i tworzy do nich loginy.'),
  pole('Login', login),
  pole('Hasło', haslo({ name: 'haslo', autocomplete: pierwszy ? 'new-password' : 'current-password', required: true }), pierwszy && 'Co najmniej 12 znaków'),
  pierwszy && pole('Powtórz hasło', haslo({ name: 'powtorz', autocomplete: 'new-password', required: true })),
  !pierwszy && h('label', { klasa: 'zapamietaj' }, h('input', { type: 'checkbox', name: 'zapamietaj', value: 'tak' }), h('span', {}, 'Zapamiętaj to urządzenie', h('small', {}, 'Przez 30 dni. Nie zaznaczaj na cudzym komputerze'))),
  blad, btn, h('a', { klasa: 'maly-link', href: 'https://buzzcucik.github.io/keel/prywatnosc.html', target: '_blank', rel: 'noopener noreferrer' }, 'Prywatność i cookies'))));
  login.focus();
}
async function wyloguj() { if (!(await mozna())) return; stan.niezapisane = false; await api('wyloguj', {}).catch(() => {}); stan.konto = null; history.replaceState(null, '', location.pathname); start(); }

// ---------- menu ----------
function menu({ szer, gora, pozycje, lupa, boty }) {
  const m = h('nav', { klasa: `menu szklo${szer ? ' szer' : ''}`, 'aria-label': 'Menu' });
  const rozwin = h('button', { klasa: 'rozwin', 'aria-label': 'Menu', 'aria-expanded': 'false', onclick: () => rozwin.setAttribute('aria-expanded', String(m.classList.toggle('otwarte'))) }, ico('menu'));
  m.append(h('div', { klasa: 'kto' }, ...gora, h('span', { klasa: 'nakoncu' }, lupa && h('button', { klasa: 'rozwin', 'aria-label': 'Szukaj', onclick: lupa }, ico('lupa')), rozwin)), h('div', { klasa: 'lista' }, pozycje), h('div', { klasa: 'dol' }, boty, h('button', { klasa: 'poz', onclick: wyloguj }, ico('wyjdz'), 'Wyloguj')));
  return m;
}
let poprzedni; // przy przejściu między ekranami tego samego bota menu stoi w miejscu
function uklad(m, tresc, klucz, dolny) {
  if (klucz !== poprzedni || !app.querySelector('.uklad')) m.classList.add('wjezdza');
  poprzedni = klucz;
  tresc.classList.add('wejscie');
  app.replaceChildren(h('div', { klasa: `uklad${dolny ? ' zdolnym' : ''}` }, m, tresc, dolny));
}

// ---------- boty (właściciel) ----------
let ostatniEkranW;
async function ekranBotow(wybrany) {
  document.title = 'Twoje boty';
  history.replaceState(null, '', location.pathname);
  let d, x;
  try { [d, x] = await Promise.all([api('wlasciciel'), ['bledy', 'ustawienia', 'zarobki', 'ogloszenia'].includes(wybrany) && api(`wlasciciel/${wybrany}`)]); } catch (e) { return powiedz(e.message, true); }
  const { boty } = d, nr = boty.findIndex((b) => b.id === wybrany), nowy = wybrany === 'nowy';
  const gdzie = nr >= 0 ? 'bot' : ['nowy', 'bledy', 'ustawienia', 'zarobki', 'ogloszenia'].includes(wybrany) ? wybrany : 'start';
  const idz = async (id) => (await mozna()) && (stan.niezapisane = false, ekranBotow(id));
  const strona = (id, ikona, nazwa, dodatek) => h('button', { klasa: 'poz', 'aria-current': gdzie === (id ?? 'start') ? 'true' : null, onclick: () => idz(id) }, gdzie === (id ?? 'start') && pigulka('boty', '.lista'), ico(ikona), h('span', {}, nazwa), dodatek);
  const m = menu({ szer: true, gora: [h('b', { styl: { fontSize: '17px', padding: '6px 2px' } }, 'Twoje boty')], pozycje: [
    strona(undefined, 'dom', 'Podsumowanie', d.terminy > 0 && h('i', { klasa: 'ile-w', 'aria-label': 'Terminy do sprawdzenia' }, d.terminy)),
    ...boty.map((b, i) => h('button', { klasa: 'poz wys', 'aria-current': i === nr ? 'true' : null, onclick: () => idz(b.id) }, i === nr && pigulka('boty', '.lista'), znakBota(i), h('span', {}, b.nazwa, h('small', {}, b.stan)))),
    h('button', { klasa: 'poz wys', 'aria-current': nowy ? 'true' : null, onclick: () => idz('nowy') }, nowy && pigulka('boty', '.lista'), h('span', { styl: { width: '38px', display: 'grid', placeItems: 'center' } }, ico('plus')), 'Dodaj bota'),
    strona('zarobki', 'wykres', 'Zarobki'),
    strona('ogloszenia', 'glosnik', 'Wiadomości'),
    strona('bledy', 'mlotek', 'Błędy i kopie', d.bledy > 0 && h('i', { klasa: 'ile-w', 'aria-label': 'Błędy' }, d.bledy)),
    strona('ustawienia', 'suwak', 'Ustawienia'),
  ] });
  const tresc = { nowy: () => formularzNowego(d.funkcje), bledy: () => bledyIKopie(x, () => ekranBotow('bledy')), ustawienia: () => ustawieniaWlasciciela(x), zarobki: () => zarobki(x, idz), ogloszenia: () => ogloszeniaKlientow(x, () => ekranBotow('ogloszenia')), bot: () => szczegolyBota(boty[nr], d.funkcje), start: () => podsumowanie(d, idz) }[gdzie]();
  uklad(m, tresc, 'boty');
  if (gdzie !== ostatniEkranW) scrollTo(0, 0);
  ostatniEkranW = gdzie;
}
function formularzNowego(funkcje) {
  const pakiet = wyborPakietu('start', [], funkcje);
  const btn = h('button', { klasa: 'gl' }, 'Dodaj bota');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, 'Nowy bot')), h('form', { klasa: 'karta pola', onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    zajety(btn, async () => { const b = await api('boty', { ...d, ...pakiet.bez() }); powiedz(b.stan === 'Połączony' || b.stan === 'Łączenie' ? 'Bot dodany' : `Bot dodany. ${b.stan}`, !/^(Poł|Łą)/.test(b.stan)); ekranBotow(b.id); });
  } },
  pole('Nazwa bota', wpis({ name: 'nazwa', maxlength: 32, required: true, autocomplete: 'off' })),
  pakiet,
  pole('Token', haslo({ name: 'token', required: true, autocomplete: 'off' }), 'Z zakładki Bot na stronie Discorda. Po zapisaniu nie będzie widoczny.'),
  pole('Login', wpis({ name: 'login', required: true, autocomplete: 'off', autocapitalize: 'none' }), 'Ten login zobaczy tylko tego bota'),
  pole('Hasło', haslo({ name: 'haslo', required: true, autocomplete: 'new-password' }), 'Co najmniej 12 znaków'),
  h('div', {}, btn)));
}
function ustawieniaWlasciciela(u) {
  const twitch = h('div', {}); twitchKarta().then((k) => twitch.replaceChildren(k));
  const tel = wpis({ value: u.adres, inputmode: 'url', autocapitalize: 'none', spellcheck: 'false', placeholder: 'https://komputer.nazwa.ts.net:8443' });
  const btnT = h('button', { type: 'button', klasa: 'cichy', onclick: () => zajety(btnT, async () => { tel.value = (await api('telefon', { adres: tel.value })).adres; powiedz('Zapisano'); }) }, 'Zapisz adres');
  const btnH = h('button', { klasa: 'cichy' }, 'Zmień hasło');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, 'Ustawienia')), h('p', { klasa: 'opis' }, 'Twoje konto, alarmy, płatności, telefon i Twitch.'), h('div', { klasa: 'kolumny' },
    h('div', { klasa: 'lewa' }, h('h2', { klasa: 'podpis' }, 'Twoje konto właściciela'), h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); const f = e.target; zajety(btnH, async () => { await api('haslo', Object.fromEntries(new FormData(f))); f.reset(); powiedz('Hasło zmienione'); }); } },
      pole('Obecne hasło', haslo({ name: 'obecne', autocomplete: 'current-password', required: true })), pole('Nowe hasło', haslo({ name: 'nowe', autocomplete: 'new-password', required: true }), 'Co najmniej 12 znaków'), h('div', {}, btnH)), h('h2', { klasa: 'podpis' }, 'Telefon'), h('div', { klasa: 'karta pola' }, pole('Adres z Tailscale', tel, 'Otwórz go w Safari, naciśnij Udostępnij, potem Do ekranu początkowego'), h('div', {}, btnT))),
    h('div', { klasa: 'lewa' }, ...platnoscIAlarm(u), twitch)));
}
function szczegolyBota(b, funkcje) {
  const pakiet = wyborPakietu(b.pakiet, b.bez, funkcje);
  let aktywne = b.konto?.aktywne ?? true;
  const zapisz = h('button', { klasa: 'gl' }, 'Zapisz');
  const akcja = (nazwa, sciezka, komunikat, klasa = '') => { const x = h('button', { type: 'button', klasa: `cichy ${klasa}`, onclick: () => zajety(x, async () => { await api(`boty/${b.id}/${sciezka}`, {}); powiedz(komunikat); ekranBotow(b.id); }) }, nazwa); return x; };
  const usun = h('button', { type: 'button', klasa: 'tekstowy zly', onclick: async () => (await potwierdz(`Usunąć bota ${b.nazwa} z panelu? Jego login i token zostaną skasowane.`, 'Usuń', true)) && zajety(usun, async () => { await api(`boty/${b.id}/usun`, {}); powiedz('Bot usunięty z panelu'); ekranBotow(); }) }, 'Usuń bota z panelu');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, b.nazwa), h('div', {}, h('button', { klasa: 'gl', onclick: () => ekranBota(b.id) }, 'Otwórz panel'))),
    b.stan === 'Brak tokenu' && h('div', { klasa: 'karta pola' }, h('b', {}, 'Połącz bota z Discordem'), h('ol', { klasa: 'kroki' },
      h('li', {}, 'Otwórz ', h('a', { href: 'https://discord.com/developers/applications', target: '_blank', rel: 'noopener noreferrer' }, 'stronę Discorda dla twórców'), ' i kliknij New Application.'),
      h('li', {}, 'W zakładce Bot włącz Server Members Intent i Message Content Intent.'),
      h('li', {}, 'W tej samej zakładce kliknij Reset Token i skopiuj token.'),
      h('li', {}, 'Wklej go niżej w polu Nowy token i kliknij Zapisz. Potem dodaj bota na serwer.'))),
    h('div', { klasa: 'kolumny' }, h('div', { klasa: 'lewa' }, czesci(`Bot ${b.id}`, [['Klient i wpłaty', kartaKlienta(b, () => ekranBotow(b.id))], ['Login i pakiet', [
      h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); zajety(zapisz, async () => { await api(`boty/${b.id}`, { ...d, ...pakiet.bez(), aktywne }); powiedz('Zapisano'); ekranBotow(b.id); }); } },
        pole('Nazwa bota', wpis({ name: 'nazwa', value: b.nazwa, maxlength: 32, required: true, autocomplete: 'off' })),
        pole('Login', wpis({ name: 'login', value: b.konto?.login ?? '', autocomplete: 'off', autocapitalize: 'none', required: Boolean(b.konto) }), !b.konto && 'Ten bot nie ma jeszcze loginu'),
        pole(b.konto ? 'Nowe hasło' : 'Hasło', haslo({ name: 'haslo', autocomplete: 'new-password' }), b.konto ? 'Zostaw puste, aby nie zmieniać. Co najmniej 12 znaków.' : 'Co najmniej 12 znaków'),
        pole('Nowy token', haslo({ name: 'token', autocomplete: 'off' }), 'Zostaw puste, aby nie zmieniać. Obecny token nigdy nie jest pokazywany.'),
        pakiet,
        b.konto && h('div', { klasa: 'dwa', styl: { flexWrap: 'nowrap' } }, h('div', {}, h('div', { styl: { fontWeight: 500 } }, 'Logowanie włączone'), h('div', { klasa: 'maly' }, 'Ten login widzi tylko tego bota')), przelacznik('Logowanie włączone', aktywne, (v) => { aktywne = v; })),
        h('div', { klasa: 'dwa' }, b.konto ? akcja('Wyloguj wszędzie', 'wyloguj', 'Wylogowano na wszystkich urządzeniach') : h('span'), zapisz)),
      !b.glowny && usun]]])),
    h('div', { klasa: 'lewa' }, h('h2', { klasa: 'podpis' }, 'Bot'), sterowanie(b.id, b, () => ekranBotow(b.id)), h('div', { klasa: 'karta' },
      h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, 'Serwery'), h('span', { klasa: 'w' }, b.serwery.join(', ') || 'Brak')),
      b.zaproszenie && h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, 'Dodaj na serwer'), h('a', { klasa: 'tekstowy', styl: { display: 'grid', placeItems: 'center' }, href: b.zaproszenie, target: '_blank', rel: 'noopener noreferrer' }, 'Otwórz Discorda'))),
    h('h2', { klasa: 'podpis' }, 'Ostatnie logowania'), h('div', { klasa: 'karta' }, b.konto?.logowania.length ? b.konto.logowania.slice(0, 5).map((l) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, l.urzadzenie), h('span', { klasa: 'w' }, data(l.kiedy)))) : h('div', { klasa: 'wiersz maly' }, 'Nikt się jeszcze nie logował')))));
}


// ---------- panel jednego bota ----------
let otwartyDzial = null; // dział rozwinięty w menu
const ostatnie = {}; // ostatnio otwarta zakładka w każdym dziale
let doPokazania = null, skrotSzukaj = null, poprzedniNr = 0;
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && skrotSzukaj && app.querySelector('.dolny') && !document.querySelector('dialog[open]')) { e.preventDefault(); skrotSzukaj(); } });
function pokazWiersz(main) { // po wyszukaniu: przewiń do ustawienia i na chwilę je podświetl
  const n = doPokazania; doPokazania = null;
  const el = n && [...main.querySelectorAll('.wiersz>.n,.podpis,label.pole>span')].find((e) => e.textContent.toLowerCase().startsWith(n.toLowerCase()));
  if (!el) return n && [...main.querySelectorAll('[role=tab]')].find((e) => e.textContent === n)?.click();
  el.closest('.czesc[hidden]')?.pokaz();
  for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  const cel = el.closest('.wiersz') ?? el;
  cel.scrollIntoView({ block: 'center' }); cel.classList.add('znalezione'); setTimeout(() => cel.classList.remove('znalezione'), 2200);
}

async function ekranBota(id, serwerId, widokId = 'przeglad', wybor) {
  let bot, listy;
  try { bot = await zZapasu(`bot/${id}`); } catch (e) { return powiedz(e.message, true); }
  const s = bot.serwery.find((x) => x.id === serwerId) ?? bot.serwery[0];
  const w = WIDOKI.find((x) => x.id === widokId) ?? WIDOKI[0];
  const baza = s && `bot/${id}/serwer/${s.id}`;
  zamknijEmotki();
  if (s) try { [listy] = await Promise.all([zZapasu(`${baza}/listy`), wczytajEmotki(baza)]); Object.defineProperties(miejsca, { kanaly: { get: () => listy.kanaly, configurable: true }, role: { get: () => listy.role, configurable: true } }); } catch (e) { return powiedz(e.message, true); }
  const przejdz = async (nowy, poz, serwer = s.id) => { if (!(await mozna())) return false; stan.niezapisane = false; ekranBota(id, serwer, nowy, poz); return true; };
  stan.cofnij = async () => { const y = scrollY; await ekranBota(id, serwerId, w.id, wybor); scrollTo(0, y); };
  document.title = `${w.nazwa}, ${bot.nazwa}`;
  if (s) history.replaceState(null, '', `#${id}/${s.id}/${w.id}`);
  const serwery = s && bot.serwery.length > 1 && wybierak('Serwer', s.id, bot.serwery.map((x) => [x.id, x.nazwa]), async (v) => { if (!(await przejdz(w.id, undefined, v))) serwery.value = s.id; });
  if (s) ostatnie[w.dzial] = w.id;
  otwartyDzial = w.dzial;
  const doDzialu = (x) => przejdz(x.id === w.dzial ? WIDOKI.find((y) => y.dzial === x.id).id : ostatnie[x.id] ?? WIDOKI.find((y) => y.dzial === x.id).id);
  const otworzSzukaj = () => szukaj((x) => { doPokazania = x.napis; przejdz(x.widok, x.zakladka === undefined ? undefined : { zakladka: x.zakladka }).then((ok) => { if (!ok) doPokazania = null; }); });
  skrotSzukaj = s ? otworzSzukaj : null;
  const rozwinDzial = (id) => { otwartyDzial = otwartyDzial === id ? null : id; for (const g of m.querySelectorAll('.galaz')) { const wl = g.dataset.dzial === otwartyDzial; g.classList.toggle('zwin', !wl); g.inert = !wl; g.previousElementSibling.setAttribute('aria-expanded', String(wl)); } };
  const m = menu({ boty: stan.konto?.wlasciciel && h('button', { klasa: 'poz', onclick: async () => (await mozna()) && (stan.niezapisane = false, ekranBotow()) }, ico('wstecz'), 'Twoje boty', bot.terminy > 0 && h('i', { klasa: 'ile-w', 'aria-label': 'Terminy do sprawdzenia' }, bot.terminy)), gora: [znakBota(0), h('div', {}, h('b', {}, bot.nazwa), serwery || h('small', {}, s?.nazwa ?? bot.stan))], pozycje: [
    s && h('button', { klasa: 'poz szuk', onclick: () => otworzSzukaj() }, ico('lupa'), 'Szukaj', h('i', {}, 'Ctrl K')),
    ...(s ? DZIALY.flatMap((x) => {
      const tu = x.id === w.dzial;
      return [h('button', { klasa: `poz glowna${tu ? ' tu' : ''}`, 'aria-expanded': String(tu), onclick: () => rozwinDzial(x.id) }, ico(x.ikona), h('span', {}, x.nazwa), ico('dalej', 16)),
        h('div', { klasa: `galaz${tu ? '' : ' zwin'}`, 'data-dzial': x.id, inert: !tu }, h('div', {}, WIDOKI.filter((y) => y.dzial === x.id).map((y) => h('button', { klasa: 'poz pod', 'aria-current': y === w ? 'page' : null, onclick: () => y !== w && przejdz(y.id) }, y === w && pigulka('menu', '.lista'), ico(y.ikona, 19), h('span', {}, y.nazwa), y.id === 'nowosci' && saNowosci() && h('b', { klasa: 'kropka', 'aria-label': 'Są nowości' }), y.modul && kropka({ listy }, y.modul)))))];
    }) : []),
  ].filter(Boolean), lupa: s && (() => otworzSzukaj()) });
  const dolny = s && h('nav', { klasa: 'dolny', 'aria-label': 'Działy' }, DZIALY.map((x) => h('button', { 'aria-current': x.id === w.dzial ? 'page' : null, onclick: () => doDzialu(x) }, ico(x.ikona, 22), h('span', {}, x.nazwa))));
  const main = h('main'), nr = WIDOKI.indexOf(w); // ekran wjeżdża z tej strony, w którą idziesz
  main.style.setProperty('--dx', nr === poprzedniNr ? '0px' : nr > poprzedniNr ? '28px' : '-28px');
  poprzedniNr = nr; 
  if (!s) {
    const ponow = h('button', { klasa: 'gl', onclick: () => { zapomnijZapas(); ekranBota(id); } }, 'Sprawdź ponownie');
    main.append(h('div', { klasa: 'gora' }, h('h1', {}, bot.nazwa)), h('div', { klasa: 'waski' }, sterowanie(id, bot, () => ekranBota(id))), bot.stan === 'Wyłączony' ? '' : h('div', { klasa: 'karta pola waski' },
      h('p', {}, bot.stan === 'Połączony' ? 'Bot nie jest jeszcze na żadnym serwerze.' : 'Bot jeszcze się łączy albo coś mu przeszkadza.'),
      h('div', { klasa: 'przyciski' }, ponow, bot.zaproszenie && h('a', { klasa: 'cichy', href: bot.zaproszenie, target: '_blank', rel: 'noopener noreferrer' }, 'Dodaj na serwer'))));
    return uklad(m, main, id);
  }
  const czekaj = h('div', { klasa: 'szkielet', role: 'status', 'aria-label': 'Wczytywanie' }, h('i'), h('i'), h('i'));
  zapomnijMiejsca();
  const obok = WIDOKI.filter((x) => x.dzial === w.dzial);
  if (obok.length > 1) main.append(h('nav', { klasa: 'podmenu', 'aria-label': 'Zakładki działu' }, obok.map((x) => h('button', { 'aria-current': x === w ? 'page' : null, onclick: () => x !== w && przejdz(x.id) }, x.nazwa, x.modul && kropka({ listy }, x.modul)))));
  main.append(czekaj);
  const przewin = m.isConnected ? 0 : document.querySelector('.menu .lista')?.scrollTop ?? 0;
  uklad(m, main, `${id}/${s.id}`, dolny);
  const wybrana = main.querySelector('.podmenu [aria-current]'); if (wybrana) wybrana.parentElement.scrollLeft = wybrana.offsetLeft - 40;
  m.querySelector('.lista').scrollTop = przewin;
  scrollTo(0, 0);
  stan.pakiet = listy.pakiet;
  const modul = listy.moduly.find((x) => x.id === w.modul);
  if (modul?.plus) main.append(h('div', { klasa: 'gora' }, h('h1', {}, w.nazwa)), zamkniete());
  else try { await w.f(main, { bot, s, baza, listy, wybor, idz: przejdz }); } catch (e) { main.append(h('div', { klasa: 'karta pola waski' }, h('p', {}, e.message), h('div', {}, h('button', { klasa: 'cichy', onclick: () => przejdz(w.id) }, 'Spróbuj ponownie')))); }
  czekaj.remove();
  const tytul = main.querySelector('.gora h1'); if (tytul) tytul.textContent = w.nazwa; // taki sam jak na zakładce
  main.querySelector('.gora')?.after(h('p', { klasa: 'opis' }, w.opis), ...wiadomosciKlienta(bot.ogloszenia));
  // Zabawy mają na jednym ekranie dwie funkcje, więc same rysują przełączniki. Weryfikację włącza przycisk Ustaw weryfikację.
  if (modul && !modul.plus && w.id !== 'zabawy' && (modul.wl || modul.id !== 'weryfikacja')) { const [prz, karta] = wlacznikEkranu({ baza, listy }, modul.id, main); main.querySelector('.gora>div').append(prz); main.querySelector('.opis').after(karta); }
  if (doPokazania) for (const b of main.querySelectorAll('.mimo:not([hidden]),.wylaczona:not([hidden]) .mimo-g')) b.click(); // szukane ustawienie nie może być zwinięte
  pokazWiersz(main);
}

// ---------- start ----------
function glowny() {
  const [id, serwer, widok] = location.hash.slice(1).split('/');
  if (!stan.konto.wlasciciel) return ekranBota(stan.konto.bot, serwer, widok);
  return id && serwer ? ekranBota(id, serwer, widok).then(() => app.querySelector('.uklad') ?? ekranBotow()) : ekranBotow();
}
async function start() {
  try {
    const s = await api('stan');
    stan.konto = s.konto;
    if (s.etap === 'panel') glowny(); else ekranLogowania(s.etap === 'start');
  } catch (e) {
    app.replaceChildren(h('div', { klasa: 'wczytywanie' }, h('p', {}, e.message), h('button', { klasa: 'gl', styl: { marginTop: '16px' }, onclick: start }, 'Spróbuj ponownie')));
  }
}
start();
// Pasek z tytułem i przyciskiem Zapisz dostaje tło dopiero, gdy coś się pod nim przewija.
addEventListener('scroll', () => { const g = document.querySelector('.gora'); document.documentElement.dataset.przewiniete = String(Boolean(g) && scrollY > 20 && g.getBoundingClientRect().top < 2); }, { passive: true });
