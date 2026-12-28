import { api, data, h, haslo, ico, mozna, pole, powiedz, przelacznik, stan, wpis, wybierak, zajety, znakBota } from './elementy.js';
import { wczytajEmotki, zamknijEmotki } from './emotki.js';
import { pigulka, potwierdz, zapomnijMiejsca } from './ruch.js';
import { WIDOKI } from './widoki.js';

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
        stan.konto = (await api(pierwszy ? 'start' : 'login', { login: d.login, haslo: d.haslo })).konto;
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
  blad, btn, h('a', { klasa: 'maly-link', href: 'https://buzzcucik.github.io/keel/prywatnosc.html', target: '_blank', rel: 'noopener noreferrer' }, 'Prywatność i cookies'))));
  login.focus();
}
async function wyloguj() { if (!(await mozna())) return; stan.niezapisane = false; await api('wyloguj', {}).catch(() => {}); stan.konto = null; history.replaceState(null, '', location.pathname); start(); }

// ---------- menu ----------
function menu({ szer, gora, pozycje }) {
  const m = h('nav', { klasa: `menu szklo${szer ? ' szer' : ''}`, 'aria-label': 'Menu' });
  const rozwin = h('button', { klasa: 'rozwin', 'aria-label': 'Menu', 'aria-expanded': 'false', onclick: () => rozwin.setAttribute('aria-expanded', String(m.classList.toggle('otwarte'))) }, ico('menu'));
  m.append(h('div', { klasa: 'kto' }, ...gora, rozwin), ...pozycje, h('div', { klasa: 'dol' }, h('button', { klasa: 'poz', onclick: wyloguj }, ico('wyjdz'), 'Wyloguj')));
  return m;
}
let poprzedni; // przy przejściu między ekranami tego samego bota menu stoi w miejscu
function uklad(m, tresc, klucz) {
  if (klucz !== poprzedni || !app.querySelector('.uklad')) m.classList.add('wjezdza');
  poprzedni = klucz;
  tresc.classList.add('wejscie');
  app.replaceChildren(h('div', { klasa: 'uklad' }, m, tresc));
}

// ---------- boty (właściciel) ----------
async function ekranBotow(wybrany) {
  document.title = 'Twoje boty';
  history.replaceState(null, '', location.pathname);
  let boty;
  try { boty = await api('boty'); } catch (e) { return powiedz(e.message, true); }
  const nowy = wybrany === 'nowy';
  const nr = Math.max(0, boty.findIndex((b) => b.id === wybrany));
  const idz = async (id) => (await mozna()) && (stan.niezapisane = false, ekranBotow(id));
  const m = menu({ szer: true, gora: [h('b', { styl: { fontSize: '17px', padding: '6px 2px' } }, 'Twoje boty')], pozycje: [
    ...boty.map((b, i) => h('button', { klasa: 'poz wys', 'aria-current': !nowy && i === nr ? 'true' : null, onclick: () => idz(b.id) }, !nowy && i === nr && pigulka('boty', '.menu'), znakBota(i), h('span', {}, b.nazwa, h('small', {}, b.stan)))),
    h('button', { klasa: 'poz wys', 'aria-current': nowy ? 'true' : null, onclick: () => idz('nowy') }, nowy && pigulka('boty', '.menu'), h('span', { styl: { width: '38px', display: 'grid', placeItems: 'center' } }, ico('plus')), 'Dodaj bota'),
  ] });
  const { adres } = await api('telefon').catch(() => ({ adres: '' }));
  uklad(m, nowy ? formularzNowego() : szczegolyBota(boty[nr], adres), 'boty');
}
function formularzNowego() {
  const btn = h('button', { klasa: 'gl' }, 'Dodaj bota');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, 'Nowy bot')), h('form', { klasa: 'karta pola', styl: { maxWidth: '620px' }, onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    zajety(btn, async () => { const b = await api('boty', d); powiedz(b.stan === 'Połączony' || b.stan === 'Łączenie' ? 'Bot dodany' : `Bot dodany. ${b.stan}`, !/^(Poł|Łą)/.test(b.stan)); ekranBotow(b.id); });
  } },
  pole('Nazwa bota', wpis({ name: 'nazwa', maxlength: 32, required: true, autocomplete: 'off' })),
  pole('Token', haslo({ name: 'token', required: true, autocomplete: 'off' }), 'Z zakładki Bot na stronie Discorda. Po zapisaniu nie będzie widoczny.'),
  pole('Login', wpis({ name: 'login', required: true, autocomplete: 'off', autocapitalize: 'none' }), 'Ten login zobaczy tylko tego bota'),
  pole('Hasło', haslo({ name: 'haslo', required: true, autocomplete: 'new-password' }), 'Co najmniej 12 znaków'),
  h('div', {}, btn)));
}
function szczegolyBota(b, adresTel) {
  const tel = wpis({ value: adresTel, inputmode: 'url', autocapitalize: 'none', spellcheck: 'false', placeholder: 'https://komputer.nazwa.ts.net:8443' });
  const btnT = h('button', { type: 'button', klasa: 'cichy', onclick: () => zajety(btnT, async () => { tel.value = (await api('telefon', { adres: tel.value })).adres; powiedz('Zapisano'); }) }, 'Zapisz adres');
  let aktywne = b.konto?.aktywne ?? true;
  const zapisz = h('button', { klasa: 'gl' }, 'Zapisz');
  const akcja = (nazwa, sciezka, komunikat, klasa = '') => { const x = h('button', { type: 'button', klasa: `cichy ${klasa}`, onclick: () => zajety(x, async () => { await api(`boty/${b.id}/${sciezka}`, {}); powiedz(komunikat); ekranBotow(b.id); }) }, nazwa); return x; };
  const usun = h('button', { type: 'button', klasa: 'tekstowy zly', onclick: async () => (await potwierdz(`Usunąć bota ${b.nazwa} z panelu? Jego login i token zostaną skasowane.`, 'Usuń', true)) && zajety(usun, async () => { await api(`boty/${b.id}/usun`, {}); powiedz('Bot usunięty z panelu'); ekranBotow(); }) }, 'Usuń bota z panelu');
  const btnH = h('button', { klasa: 'cichy' }, 'Zmień hasło');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, b.nazwa), h('div', {}, h('button', { klasa: 'gl', onclick: () => ekranBota(b.id) }, 'Otwórz panel'))),
    b.stan === 'Brak tokenu' && h('div', { klasa: 'karta pola' }, h('b', {}, 'Połącz bota z Discordem'), h('ol', { klasa: 'kroki' },
      h('li', {}, 'Otwórz ', h('a', { href: 'https://discord.com/developers/applications', target: '_blank', rel: 'noopener noreferrer' }, 'stronę Discorda dla twórców'), ' i kliknij New Application.'),
      h('li', {}, 'W zakładce Bot włącz Server Members Intent i Message Content Intent.'),
      h('li', {}, 'W tej samej zakładce kliknij Reset Token i skopiuj token.'),
      h('li', {}, 'Wklej go niżej w polu Nowy token i kliknij Zapisz. Potem dodaj bota na serwer.'))),
    h('div', { klasa: 'kolumny' }, h('div', { klasa: 'lewa' },
      h('h2', { klasa: 'podpis' }, 'Login do tego bota'),
      h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); zajety(zapisz, async () => { await api(`boty/${b.id}`, { ...d, aktywne }); powiedz('Zapisano'); ekranBotow(b.id); }); } },
        pole('Nazwa bota', wpis({ name: 'nazwa', value: b.nazwa, maxlength: 32, required: true, autocomplete: 'off' })),
        pole('Login', wpis({ name: 'login', value: b.konto?.login ?? '', autocomplete: 'off', autocapitalize: 'none', required: Boolean(b.konto) }), !b.konto && 'Ten bot nie ma jeszcze loginu'),
        pole(b.konto ? 'Nowe hasło' : 'Hasło', haslo({ name: 'haslo', autocomplete: 'new-password' }), b.konto ? 'Zostaw puste, aby nie zmieniać. Co najmniej 12 znaków.' : 'Co najmniej 12 znaków'),
        pole('Nowy token', haslo({ name: 'token', autocomplete: 'off' }), 'Zostaw puste, aby nie zmieniać. Obecny token nigdy nie jest pokazywany.'),
        b.konto && h('div', { klasa: 'dwa', styl: { flexWrap: 'nowrap' } }, h('div', {}, h('div', { styl: { fontWeight: 500 } }, 'Logowanie włączone'), h('div', { klasa: 'maly' }, 'Ten login widzi tylko tego bota')), przelacznik('Logowanie włączone', aktywne, (v) => { aktywne = v; })),
        h('div', { klasa: 'dwa' }, b.konto ? akcja('Wyloguj wszędzie', 'wyloguj', 'Wylogowano na wszystkich urządzeniach') : h('span'), zapisz)),
      !b.glowny && usun),
    h('div', { klasa: 'lewa' }, h('h2', { klasa: 'podpis' }, 'Bot'), h('div', { klasa: 'karta' },
      h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, 'Stan'), h('span', { klasa: 'w' }, b.stan)),
      h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, 'Serwery'), h('span', { klasa: 'w' }, b.serwery.join(', ') || 'Brak')),
      b.zaproszenie && h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, 'Dodaj na serwer'), h('a', { klasa: 'tekstowy', styl: { display: 'grid', placeItems: 'center' }, href: b.zaproszenie, target: '_blank', rel: 'noopener noreferrer' }, 'Otwórz Discorda')),
      h('div', { klasa: 'wiersz', styl: { padding: '14px 18px', flexWrap: 'wrap' } }, akcja(b.stan === 'Wyłączony' ? 'Włącz' : 'Uruchom ponownie', 'restart', 'Bot uruchomiony'), b.stan !== 'Wyłączony' && akcja('Wyłącz', 'wylacz', 'Bot wyłączony', 'zly'))),
    h('h2', { klasa: 'podpis' }, 'Ostatnie logowania'), h('div', { klasa: 'karta' }, b.konto?.logowania.length ? b.konto.logowania.slice(0, 5).map((l) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, l.urzadzenie), h('span', { klasa: 'w' }, data(l.kiedy)))) : h('div', { klasa: 'wiersz maly' }, 'Nikt się jeszcze nie logował')),
    h('h2', { klasa: 'podpis' }, 'Telefon'), h('div', { klasa: 'karta pola' }, pole('Adres z Tailscale', tel, 'Otwórz go w Safari, naciśnij Udostępnij, potem Do ekranu początkowego'), h('div', {}, btnT)),
    h('h2', { klasa: 'podpis' }, 'Twoje konto właściciela'), h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); const f = e.target; zajety(btnH, async () => { await api('haslo', Object.fromEntries(new FormData(f))); f.reset(); powiedz('Hasło zmienione'); }); } },
      pole('Obecne hasło', haslo({ name: 'obecne', autocomplete: 'current-password', required: true })), pole('Nowe hasło', haslo({ name: 'nowe', autocomplete: 'new-password', required: true }), 'Co najmniej 12 znaków'), h('div', {}, btnH)))));
}


// ---------- panel jednego bota ----------
async function ekranBota(id, serwerId, widokId = 'przeglad', wybor) {
  let bot, listy;
  try { bot = await api(`bot/${id}`); } catch (e) { return powiedz(e.message, true); }
  const s = bot.serwery.find((x) => x.id === serwerId) ?? bot.serwery[0];
  const w = WIDOKI.find((x) => x.id === widokId) ?? WIDOKI[0];
  const baza = s && `bot/${id}/serwer/${s.id}`;
  zamknijEmotki();
  if (s) try { [listy] = await Promise.all([api(`${baza}/listy`), wczytajEmotki(baza)]); } catch (e) { return powiedz(e.message, true); }
  const przejdz = async (nowy, poz, serwer = s.id) => { if (!(await mozna())) return false; stan.niezapisane = false; ekranBota(id, serwer, nowy, poz); return true; };
  document.title = `${w.nazwa}, ${bot.nazwa}`;
  if (s) history.replaceState(null, '', `#${id}/${s.id}/${w.id}`);
  const serwery = s && bot.serwery.length > 1 && wybierak('Serwer', s.id, bot.serwery.map((x) => [x.id, x.nazwa]), async (v) => { if (!(await przejdz(w.id, undefined, v))) serwery.value = s.id; });
  const m = menu({ gora: [znakBota(0), h('div', {}, h('b', {}, bot.nazwa), serwery || h('small', {}, s?.nazwa ?? bot.stan))], pozycje: [
    stan.konto?.wlasciciel && h('button', { klasa: 'poz', onclick: async () => (await mozna()) && (stan.niezapisane = false, ekranBotow(id)) }, ico('wstecz'), 'Twoje boty'),
    ...(s ? WIDOKI.flatMap((x) => [x.dzial && h('div', { klasa: 'dzial' }, x.dzial), h('button', { klasa: 'poz', 'aria-current': x === w ? 'page' : null, onclick: () => przejdz(x.id) }, x === w && pigulka('menu', '.menu'), ico(x.ikona), x.nazwa, x.modul && !listy.moduly.find((y) => y.id === x.modul).wl && h('i', {}, 'wył.'))]) : []),
  ].filter(Boolean) });
  const main = h('main');
  if (!s) {
    const ponow = h('button', { klasa: 'gl', onclick: () => ekranBota(id) }, 'Sprawdź ponownie');
    main.append(h('div', { klasa: 'gora' }, h('h1', {}, bot.nazwa)), h('div', { klasa: 'karta pola waski' },
      h('p', {}, bot.stan === 'Połączony' ? 'Bot nie jest jeszcze na żadnym serwerze.' : `Bot nie jest połączony: ${bot.stan}.`),
      h('div', { klasa: 'przyciski' }, ponow, bot.zaproszenie && h('a', { klasa: 'cichy', href: bot.zaproszenie, target: '_blank', rel: 'noopener noreferrer' }, 'Dodaj na serwer'))));
    return uklad(m, main, id);
  }
  const czekaj = h('div', { klasa: 'szkielet', role: 'status', 'aria-label': 'Wczytywanie' }, h('i'), h('i'), h('i'));
  zapomnijMiejsca();
  main.append(czekaj);
  const przewin = m.isConnected ? 0 : document.querySelector('.menu')?.scrollTop ?? 0;
  uklad(m, main, `${id}/${s.id}`);
  m.scrollTop = przewin;
  scrollTo(0, 0);
  try { await w.f(main, { bot, s, baza, listy, wybor, idz: przejdz }); } catch (e) { main.append(h('div', { klasa: 'karta pola waski' }, h('p', {}, e.message), h('div', {}, h('button', { klasa: 'cichy', onclick: () => przejdz(w.id) }, 'Spróbuj ponownie')))); }
  czekaj.remove();
  const modul = listy.moduly.find((x) => x.id === w.modul);
  if (modul && !modul.wl) {
    const wl = h('button', { klasa: 'cichy', onclick: async () => (await mozna()) && zajety(wl, async () => { const d = await api(`${baza}/moduly`, { id: modul.id, wl: true }); stan.niezapisane = false; powiedz(d.uwaga ?? `Włączono: ${modul.nazwa}`, Boolean(d.uwaga)); ekranBota(id, s.id, w.id); }) }, 'Włącz');
    main.querySelector('.gora')?.after(h('div', { klasa: 'uwaga dwa' }, `Ta funkcja jest wyłączona: ${modul.nazwa}`, wl));
  }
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
