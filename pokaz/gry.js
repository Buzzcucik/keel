// Ekrany z grami: weryfikacja przez Robloxa i mapa na żywo.
import { api, grupa, h, haslo, kolory, podglad, pole, powiedz, przelacznik, pusto, stan, temu, wiersz, wpis, wybierak, zListy, zajety } from './elementy.js';
import { podmien, potwierdz } from './ruch.js';

const podpis = (t) => h('h2', { klasa: 'podpis' }, t);
const strona = (adres, t) => h('a', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, t);
const plik = (nazwa, t) => h('a', { href: nazwa, download: nazwa }, t);
const niezapisane = () => stan.niezapisane && (powiedz('Najpierw zapisz zmiany', true), true);
const krokiKlucza = (uprawnienia) => [
  h('li', {}, 'Otwórz ', strona('https://create.roblox.com/dashboard/credentials?activeTab=ApiKeysTab', 'stronę z kluczami'), ' i kliknij Create API Key.'),
  h('li', {}, 'W Access Permissions wybierz memory-store.sorted-map, tę grę i zaznacz ', h('b', {}, uprawnienia), '.'),
  h('li', {}, 'Kliknij Save & Generate key i wklej klucz niżej. Nie wysyłaj go nikomu.')];
const polaczenie = (kroki, link, maKlucz, wyslij) => {
  const btn = h('button', { klasa: 'cichy' }, 'Połącz');
  return h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); if (!niezapisane()) zajety(btn, () => wyslij(Object.fromEntries(new FormData(e.target)))); } }, h('ol', { klasa: 'kroki' }, kroki),
    pole('Link do gry', wpis({ name: 'link', value: link ?? '', required: true, autocomplete: 'off', spellcheck: 'false', placeholder: 'https://www.roblox.com/games/...' })),
    pole('Klucz', haslo({ name: 'klucz', autocomplete: 'off' }), maKlucz ? 'Zostaw puste, żeby użyć klucza, który już tu jest' : 'Po zapisaniu nie będzie widoczny'), h('div', {}, btn));
};

export function graKarta(c, d, zmiana, przyjmij) { // część ekranu weryfikacji
  const r = d.roblox, u = d.ustawienia;
  u.nick ??= r.nick;
  const odswiez = async (cialo, t) => { const x = await api('roblox', cialo), n = await api(`${c.baza}/weryfikacja`); n.ustawienia = u; przyjmij({ ...n, roblox: { ...n.roblox, gotowy: x.gotowy } }); powiedz(t); };
  const odlacz = h('button', { klasa: 'tekstowy zly', onclick: async () => { if (await potwierdz('Weryfikacja przez grę przestanie działać na wszystkich serwerach. Odłączyć?', 'Odłącz', true)) zajety(odlacz, () => odswiez({ rozlacz: true }, 'Gra odłączona')); } }, 'Odłącz');
  const gra = r.gotowy ? h('div', { klasa: 'karta' }, wiersz('Gra połączona', h('span', { klasa: 'dwa-guziki' }, r.wlasciciel && odlacz, h('a', { klasa: 'tekstowy srodek', href: r.link, target: '_blank', rel: 'noopener noreferrer' }, 'Otwórz')), 'Na końcu toru gracz dostaje kod ważny 10 minut'),
    wiersz('Nick z Robloxa', przelacznik('Nick z Robloxa', u.nick, (v) => { u.nick = v; zmiana(); }), r.mozeNick ? 'Bot ustawi go po weryfikacji' : 'Bot nie ma uprawnienia do zmiany nicków'))
    : !r.wlasciciel ? h('div', { klasa: 'karta' }, pusto('Gry jeszcze nie ma. Połączy ją właściciel bota'))
      : polaczenie([h('li', {}, 'Pobierz ', plik('gra-weryfikacja.rbxlx', 'gotową grę'), ' i otwórz ją w Roblox Studio.'), h('li', {}, 'Wybierz File, Publish i udostępnij grę wszystkim. Nowe gry Roblox pokazuje na początku tylko osobom od 16 lat ze sprawdzonym wiekiem.'), ...krokiKlucza('read i write')], '', false, (x) => odswiez(x, 'Gra połączona'));
  const usun = (k) => { const b = h('button', { klasa: 'tekstowy zly', 'aria-label': `Odłącz ${k.konto}`, onclick: async () => { if (!niezapisane() && await potwierdz(`Odłączyć konto ${k.konto}? Rola zostanie, ale konto będzie można połączyć z kimś innym.`, 'Odłącz', true)) zajety(b, async () => przyjmij(await api(`${c.baza}/weryfikacja/konto`, { id: k.id }))); } }, 'Odłącz'); return wiersz(k.konto, b, `${k.nazwa}, ${temu(k.od)}`); };
  return [podpis('Gra'), gra, ...(r.konta.length ? [podpis(`Połączone konta: ${r.ile}`), h('div', { klasa: 'karta' }, r.konta.map(usun))] : [])];
}

export async function mapaWidok(main, c, naglowek) {
  let d = await api(`${c.baza}/mapa`), u = d.ustawienia, skad = 'minecraft', obraz = null, gracze = [], numer = 0;
  const przyjmij = (x) => { d = x; u = d.ustawienia; rysuj(); wczytaj(); return x; };
  const zmianaN = naglowek(main, 'Mapa na żywo', async () => przyjmij(await api(`${c.baza}/mapa`, { ustawienia: u })));
  const lewa = h('div', { klasa: 'lewa' }), prawa = h('section', { klasa: 'prawa', 'aria-label': 'Podgląd' });
  main.append(h('div', { klasa: 'kolumny' }, lewa, prawa));
  const zmiana = () => { zmianaN(); pokaz(); };
  const uwaga = h('div', {});
  function pokaz() {
    const kanal = `# ${c.listy.kanaly.find((k) => k.id === u.kanal)?.nazwa ?? 'kanał'}`;
    prawa.replaceChildren(d.zrodlo ? podglad({ bot: c.bot.nazwa, kanal, kolor: u.kolor, tytul: u.tytul, tresc: obraz ? (gracze.length ? `Graczy na mapie: **${gracze.length}**` : 'Nikogo teraz nie ma na serwerze.') : 'Rysuję mapę', obraz, obrazDol: true, dol: u.przyblizanie && gracze.length > 0 && h('div', { klasa: 'dwybor' }, 'Przybliż gracza') }) : '');
  }
  async function wczytaj() {
    if (!d.zrodlo) return pokaz();
    const n = ++numer;
    try {
      const x = await api(`${c.baza}/mapa/obraz`);
      if (n !== numer || !main.isConnected) return;
      obraz = x.obraz ? `data:image/jpeg;base64,${x.obraz}` : null; gracze = x.gracze ?? [];
      podmien(uwaga, x.blad ? h('div', { klasa: 'uwaga' }, `${x.blad}.`) : '');
      if (x.blad) prawa.replaceChildren(); else pokaz();
    } catch (e) { if (n === numer) powiedz(e.message, true); }
  }
  function zrodlo() {
    if (d.zrodlo) {
      const b = h('button', { klasa: 'tekstowy zly', onclick: async () => { if (!niezapisane() && await potwierdz('Mapa zniknie z kanału. Odłączyć?', 'Odłącz', true)) zajety(b, async () => { obraz = null; przyjmij(await api(`${c.baza}/mapa/rozlacz`, {})); }); } }, 'Odłącz');
      return [h('div', { klasa: 'karta' }, wiersz({ squaremap: 'Minecraft, squaremap', bluemap: 'Minecraft, BlueMap', roblox: 'Gra w Robloxie' }[d.zrodlo] ?? 'Minecraft, Dynmap', b, d.adres || d.link))];
    }
    const polacz = async (x) => { przyjmij(await api(`${c.baza}/mapa/polacz`, { skad, ...x })); powiedz('Połączono. Wybierz jeszcze kanał'); };
    const btn = h('button', { klasa: 'gl' }, 'Połącz');
    return [...(d.wlasciciel ? grupa(null, wiersz('Gra', wybierak('Gra', skad, [['minecraft', 'Minecraft'], ['roblox', 'Roblox']], (v) => { skad = v; rysuj(); }))) : []),
      skad === 'roblox' ? polaczenie([h('li', {}, 'Pobierz ', plik('keel-mapa.rbxmx', 'skrypt mapy'), ' i wrzuć go do ServerScriptService w swojej grze.'), h('li', {}, 'Opublikuj grę i wejdź do niej na minutę, żeby mapa się narysowała.'), ...krokiKlucza('read')], '', d.maKlucz, polacz)
        : h('form', { klasa: 'karta pola', onsubmit: (e) => { e.preventDefault(); zajety(btn, () => polacz(Object.fromEntries(new FormData(e.target)))); } },
          h('p', {}, 'Na serwerze Minecrafta musi działać jeden z dodatków: Dynmap, squaremap albo BlueMap. Wklej adres, pod którym otwierasz mapę w przeglądarce.'),
          pole('Adres mapy', wpis({ name: 'adres', required: true, maxlength: 300, autocomplete: 'off', spellcheck: 'false', placeholder: 'http://mc.twojserwer.pl:8123' })), h('div', {}, btn))];
  }
  function rysuj() {
    podmien(lewa, uwaga, ...zrodlo(), ...(!d.zrodlo ? [] : [
      ...grupa('Na kanale', wiersz('Kanał', wybierak('Kanał', u.kanal, zListy(c.listy.kanaly, '#', 'Nie pokazuj'), (v) => { u.kanal = v; zmiana(); }), 'Bot trzyma tu jedną wiadomość i ją odświeża'),
        d.swiaty.length > 1 && wiersz('Świat', wybierak('Świat', u.swiat, d.swiaty.map((x) => [x.id, x.nazwa]), (v) => { u.swiat = v; zmiana(); })),
        wiersz('Odświeżaj', wybierak('Odświeżaj', u.co, [[15, 'Co 15 sekund'], [30, 'Co 30 sekund'], [60, 'Co minutę'], [300, 'Co 5 minut']], (v) => { u.co = v; zmiana(); }), 'Tylko gdy coś się zmieni')),
      ...grupa('Gracze', wiersz('Nazwy na mapie', przelacznik('Nazwy na mapie', u.nazwy, (v) => { u.nazwy = v; zmiana(); })),
        wiersz('Lista do przybliżania', przelacznik('Lista do przybliżania', u.przyblizanie, (v) => { u.przyblizanie = v; zmiana(); }), 'Każdy może podejrzeć z bliska, gdzie ktoś jest'),
        u.przyblizanie && wiersz('Pokazuj współrzędne', przelacznik('Pokazuj współrzędne', u.wspolrzedne, (v) => { u.wspolrzedne = v; zmiana(); }), 'Na serwerach z walką lepiej wyłączyć')),
      podpis('Wygląd'), h('div', { klasa: 'karta pola' }, pole('Tytuł', wpis({ value: u.tytul, maxlength: 100, oninput: (e) => { u.tytul = e.target.value; zmiana(); } }))),
      ...grupa(null, wiersz('Kolor', kolory(u.kolor, (v) => { u.kolor = v; zmiana(); })))]));
    pokaz();
  }
  rysuj(); wczytaj();
}
