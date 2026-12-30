// Ekrany właściciela: podsumowanie, klient i wpłaty, błędy i kopie danych.
import { api, data, h, ico, pole, powiedz, temu, wpis, zajety } from './elementy.js';
import { potwierdz } from './ruch.js';
import { dzien, gotoweWiadomosci, NAZWY, zl } from './wlasciciel2.js';

const dni = (n) => (n === 1 ? '1 dzień' : `${n} dni`);
const razy = (n) => (n === 1 ? '' : `, ${n} razy`);
const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const pusto = (t) => h('div', { klasa: 'wiersz maly' }, t);

// Termin słowami i kolor: po terminie czerwony, na 3 dni przed żółty.
export function termin(k) {
  if (!k) return ['Bez danych klienta', ''];
  if (!k.hosting) return ['Bez hostingu', ''];
  if (k.dni === null) return ['Brak terminu', 'blisko'];
  if (k.dni < 0) return [`Po terminie ${dni(-k.dni)}`, 'po'];
  if (k.dni === 0) return ['Ostatni dzień', 'blisko'];
  return [`Zostało ${dni(k.dni)}`, k.dni <= 3 ? 'blisko' : ''];
}
const plakietka = (k) => { const [t, r] = termin(k); return h('span', { klasa: `termin ${r}` }, t); };
const rzad = (klik, nazwa, opis, ...reszta) => h('button', { klasa: 'rzad-w', onclick: klik }, h('span', { klasa: 'n' }, nazwa, opis && h('small', {}, opis)), ...reszta, ico('dalej', 18));

export function podsumowanie(d, idz) {
  const dziala = d.boty.filter((b) => b.stan === 'Połączony').length;
  const liczby = [['Boty działają', `${dziala} z ${d.boty.length}`], ['Serwery', d.boty.reduce((s, b) => s + b.serwery.length, 0)], ['Pamięć', `${d.pamiec} MB`], ['Hosting co miesiąc', zl(d.miesiecznie)], ['Wpłaty w tym miesiącu', zl(d.wplaty)]];
  const klienci = d.boty.filter((b) => b.klient).sort((a, b) => (a.klient.dni ?? 1e6) - (b.klient.dni ?? 1e6));
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, 'Podsumowanie')), h('p', { klasa: 'opis' }, 'Wszystkie boty i klienci w jednym miejscu.'),
    h('div', { klasa: 'pasek-start' }, h('div', { klasa: 'karta liczby' }, liczby.map(([n, w]) => h('div', {}, h('b', {}, w), h('span', {}, n))))),
    d.bledy > 0 && h('button', { klasa: 'karta nowina', onclick: () => idz('bledy') }, ico('mlotek'), h('span', {}, 'Boty miały błędy', h('small', {}, 'Zobacz, co się stało')), ico('dalej', 18)),
    h('div', { klasa: 'kolumny' },
      h('div', { klasa: 'lewa' }, podpis('Boty'), h('div', { klasa: 'karta' }, d.boty.map((b) => rzad(() => idz(b.id), b.nazwa, [b.stan, NAZWY[b.pakiet], b.serwery.length ? b.serwery.join(', ') : 'bez serwera'].join(', '), h('span', { klasa: `lampka ${b.stan === 'Połączony' ? 'tak' : b.stan === 'Wyłączony' ? '' : 'czeka'}`, 'aria-hidden': 'true' }))))),
      h('div', { klasa: 'lewa' }, podpis('Terminy hostingu'), h('div', { klasa: 'karta' }, klienci.length ? klienci.map((b) => rzad(() => idz(b.id), b.nazwa, b.klient.kontakt || 'Bez kontaktu', plakietka(b.klient))) : pusto('Otwórz bota i wpisz dane klienta, a jego termin pojawi się tutaj')))));
}

// Dane klienta przy bocie. nowe(b) przerysowuje ekran świeżymi danymi.
export function kartaKlienta(b, nowe) {
  const k = b.klient;
  const wyslij = (btn, sciezka, dane, napis) => zajety(btn, async () => { const x = await api(`boty/${b.id}/${sciezka}`, dane); powiedz(napis); nowe(x); });
  const zapisz = h('button', { klasa: 'gl' }, 'Zapisz');
  const liczba = (name, value) => wpis({ name, value, type: 'number', min: 0, max: 100000, step: 1, inputmode: 'numeric', required: true });
  const forma = h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); wyslij(zapisz, 'klient', { ...d, cena: Number(d.cena), hosting: Number(d.hosting) }, 'Zapisano'); } },
    pole('Kontakt', wpis({ name: 'kontakt', value: k?.kontakt ?? '', maxlength: 100, autocomplete: 'off', placeholder: 'Na przykład nick z Discorda' })),
    h('div', { klasa: 'trojka' }, pole('Cena bota (zł)', liczba('cena', k?.cena ?? (b.pakiet === 'start' ? 29 : 50))), pole('Hosting co miesiąc (zł)', liczba('hosting', k?.hosting ?? 15)), pole('Opłacony do', wpis({ name: 'do', type: 'date', value: k?.do ?? '' }))),
    h('small', { klasa: 'maly' }, 'Wpisz 0 przy hostingu, jeśli klient trzyma bota u siebie.'),
    pole('Notatka', h('textarea', { klasa: 'wpis', name: 'notatka', maxlength: 1000, rows: 3 }, k?.notatka ?? ''), 'Widzisz ją tylko Ty'),
    h('div', { klasa: 'dwa' }, k ? h('button', { type: 'button', klasa: 'tekstowy zly', onclick: async (e) => { const x = e.currentTarget; if (await potwierdz('Usunąć dane klienta? Bot zostanie, a wpłaty dalej będą liczyć się w zarobkach.', 'Usuń', true)) wyslij(x, 'usun-klienta', {}, 'Dane klienta usunięte'); } }, 'Usuń dane klienta') : h('span'), zapisz));
  if (!k) return [forma];
  const hosting = k.hosting > 0 && h('button', { type: 'button', klasa: 'gl', onclick: () => wyslij(hosting, 'wplata', { za: 'hosting' }, 'Zapisano wpłatę') }, `Zapłacił za hosting, ${zl(k.hosting)}`);
  const bot = !k.zaBota && h('button', { type: 'button', klasa: 'cichy', onclick: () => wyslij(bot, 'wplata', { za: 'bot' }, 'Zapisano wpłatę') }, `Zapłacił za bota, ${zl(k.cena)}`);
  const cofnij = h('button', { type: 'button', klasa: 'tekstowy', onclick: () => wyslij(cofnij, 'cofnij-wplate', {}, 'Cofnięto ostatnią wpłatę') }, 'Cofnij ostatnią');
  const wplaty = [...k.wplaty].reverse();
  return [h('div', { klasa: 'karta stan-w' }, h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, k.hosting ? 'Hosting' : 'Klient ma własny hosting', k.do && k.hosting > 0 && h('small', {}, `Opłacony do ${dzien(k.do)}`)), plakietka(k)), h('div', { klasa: 'przyciski-w' }, hosting, bot), hosting && h('small', { klasa: 'maly' }, 'Wpłata za hosting przesuwa termin o miesiąc.')),
    ...gotoweWiadomosci(b), podpis('Dane klienta'), forma, podpis('Wpłaty'), h('div', { klasa: 'karta' }, wplaty.length ? [...wplaty.slice(0, 12).map((w) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, w.za === 'bot' ? 'Bot' : 'Hosting', h('small', {}, data(w.kiedy))), h('span', { klasa: 'w' }, zl(w.kwota)))), cofnij] : pusto('Nie ma jeszcze wpłat'))];
}

export function bledyIKopie(d, odswiez) {
  const rozmiar = (kb) => (kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1).replace('.', ',')} MB`);
  const czysc = h('button', { klasa: 'cichy', onclick: () => zajety(czysc, async () => { await api('wlasciciel/bledy/wyczysc', {}); powiedz('Lista wyczyszczona'); odswiez(); }) }, 'Wyczyść listę');
  const kopia = h('button', { klasa: 'gl', onclick: () => zajety(kopia, async () => { await api('wlasciciel/kopia', {}); powiedz('Kopia gotowa'); odswiez(); }) }, 'Zrób kopię teraz');
  return h('main', {}, h('div', { klasa: 'gora' }, h('h1', {}, 'Błędy i kopie')), h('p', { klasa: 'opis' }, 'Co poszło nie tak i kiedy ostatnio zapisano kopię danych.'), h('div', { klasa: 'kolumny' },
    h('div', { klasa: 'lewa' }, podpis('Błędy'), h('div', { klasa: 'karta' }, d.bledy.length ? d.bledy.map((x) => h('details', { klasa: 'blad-w' }, h('summary', {}, h('span', { klasa: 'n' }, x.opis, h('small', {}, `${[x.co, x.bot].filter(Boolean).join(', ')}, ${data(x.kiedy)}${razy(x.ile)}`)), ico('dalej', 18)), h('code', {}, x.szczegoly || x.co))) : pusto('Od uruchomienia programu nie było błędów')), d.bledy.length > 0 && h('div', {}, czysc)),
    h('div', { klasa: 'lewa' }, podpis('Kopie danych'), h('div', { klasa: 'karta pola' }, h('p', { klasa: 'maly' }, 'Kopia robi się sama raz dziennie. Są w niej ustawienia serwerów, klienci i loginy, bez tokenów. Leży na tym komputerze i tylko tu da się ją otworzyć.'), h('div', {}, kopia)),
      h('div', { klasa: 'karta' }, d.kopie.length ? d.kopie.map((x) => h('div', { klasa: 'wiersz' }, h('span', { klasa: 'n' }, x.reczna ? 'Zrobiona przez Ciebie' : 'Codzienna', h('small', {}, data(x.kiedy))), h('span', { klasa: 'w' }, rozmiar(x.kb)))) : pusto('Nie ma jeszcze kopii')))));
}
