// Emotki w panelu: wybierak, pola z formatowaniem i podgląd tekstu tak, jak pokaże go Discord.
import { api, h, ico, powiedz, stan, zajety, zZapasu } from './elementy.js';
import { paskaZLinii, pasek, wybierzPasek } from './ozdoby.js';
import { dymek, okno, zapytaj } from './ruch.js';
import { znakPlus } from './wlacznik.js';

export const zbior = { ikony: [], wlasne: [], serwer: [] };
export const miejsca = { kanaly: [], role: [] }; // do wstawiania kanałów i ról w tekst
let baza = '';
export async function wczytajEmotki(b) { baza = b; Object.assign(zbior, { ikony: [], wlasne: [], serwer: [] }, await zZapasu(`${b}/emotki`).catch(() => ({}))); }
const znajdz = (n) => (n.startsWith('k_') ? zbior.ikony : [...zbior.serwer, ...zbior.wlasne]).find((e) => e.nazwa === n);
export const obrazek = (e, klasa = 'emo') => h('img', { klasa, src: e.url, alt: `:${e.nazwa}:`, draggable: 'false', loading: 'lazy' });
export const klodkaE = () => h('i', { klasa: 'klodka-e' }, ico('klodka', 14));
export const nieWPakiecie = () => powiedz(stan.pakiet === 'wlasny' ? 'Tej emotki nie ma w Twoim pakiecie' : 'Ta emotka jest w pakiecie Plus', true);
export function znak(v) { // :nazwa: albo zwykła emotka
  const e = znajdz(/^:(\w+):$/.exec(v ?? '')?.[1] ?? '');
  return e ? obrazek(e) : v;
}

// ---------- tekst jak na Discordzie ----------
const WZORY = /\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\|\|(.+?)\|\||`(.+?)`|\*(.+?)\*|\b_(.+?)_\b|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|<a?:(\w+):(\d+)>|<(#|@&)(\d+)>|:(\w{2,32}):|(https?:\/\/\S+)|(@everyone|@here)/;
export function wiersz(t) {
  const w = [];
  for (let r = t; r;) {
    const m = WZORY.exec(r);
    if (!m) { w.push(r); break; }
    if (m.index) w.push(r.slice(0, m.index));
    const [c, b, u, s, sp, kod, i1, i2, ln, , en, , mz, mid, ne, url, ping] = m;
    const cel = mid && miejsca[mz === '#' ? 'kanaly' : 'role'].find((x) => x.id === mid);
    w.push(b ? h('b', {}, wiersz(b)) : u ? h('u', {}, wiersz(u)) : s ? h('s', {}, wiersz(s)) : sp ? h('span', { klasa: 'spoiler' }, wiersz(sp)) : kod ? h('code', {}, kod) : i1 || i2 ? h('em', {}, wiersz(i1 || i2)) : ln ? h('span', { klasa: 'dlink' }, wiersz(ln)) : url ? h('span', { klasa: 'dlink' }, url) : ping ? h('span', { klasa: 'wzmianka' }, ping) : mid ? h('span', { klasa: 'wzmianka' }, cel ? (mz === '#' ? '# ' : '@') + cel.nazwa : mz === '#' ? '# nieznany' : '@nieznana') : znajdz(en ?? ne) ? obrazek(znajdz(en ?? ne)) : c);
    r = r.slice(m.index + c.length);
  }
  return w;
}
export function tekst(t) {
  const w = [];
  for (const l of String(t ?? '').split('\n')) {
    const m = /^(#{1,3}|-#|>|[-*]) (.*)$/.exec(l);
    const swieci = paskaZLinii(l);
    if (swieci) w.push(pasek(swieci));
    else if (/^\s*-{3,}\s*$/.test(l)) w.push(h('hr'));
    else if (!m) w.push(h('div', { klasa: 'dl' }, l ? wiersz(l) : '\u200b'));
    else w.push(m[1][0] === '#' ? h(`h${m[1].length + 2}`, { klasa: `dh${m[1].length}` }, wiersz(m[2])) : h('div', { klasa: m[1] === '-#' ? 'dmaly' : m[1] === '>' ? 'dcytat' : 'dlista' }, wiersz(m[2])));
  }
  return w;
}

// ---------- wybierak ----------
const ZWYKLE = `😀 uśmiech|😂 śmiech płacz|🤣 śmiech|😊 miło|😉 oczko|😍 zakochany|😘 buziak|😎 fajny okulary|🤩 wow gwiazdy|🥳 impreza|🤔 myśli|🙄 przewraca oczami|😴 śpi|😢 smutny|😭 płacz|😡 zły|🤯 szok|😱 strach|🥶 zimno|🥺 proszę|😈 diabeł|👻 duch|💀 czaszka|🤖 robot|👽 kosmita|🤡 klaun|💩 kupa|👋 cześć hej witaj|👍 super tak|👎 nie|👌 ok|✌️ pokój|🤞 powodzenia|🤝 umowa|👏 brawo|🙌 hura|🙏 dziękuję proszę|💪 siła|👀 oczy patrzy|🧠 mózg|👇 w dół|👉 w prawo|👆 w górę|❤️ serce czerwone|🧡 serce|💛 serce|💚 serce|💙 serce|💜 serce|🖤 serce czarne|🤍 serce białe|💔 złamane serce|💯 sto|💥 wybuch|💫 gwiazdka|⚡ błyskawica prąd|🔥 ogień|✨ błysk|⭐ gwiazda|🌟 gwiazda|🌈 tęcza|☀️ słońce|🌙 księżyc|❄️ śnieg zima|🎄 choinka święta|🎃 dynia halloween|🎉 impreza konkurs|🎊 konfetti|🎈 balon|🎁 prezent|🎂 tort urodziny|🏆 puchar|🥇 pierwszy złoto|🥈 drugi srebro|🥉 trzeci brąz|🎮 gra pad|🕹️ gra|🎲 kostka|🎯 cel|🎵 muzyka|🎤 mikrofon|🎧 słuchawki|🎬 film|📸 zdjęcie aparat|🎨 sztuka|⚽ piłka|🏀 kosz|⚔️ miecze walka|🏹 łuk|🛡️ tarcza|⛏️ kilof minecraft|🧱 cegły|💎 diament|💰 pieniądze|💵 pieniądze|🛒 sklep koszyk|🏷️ cena|📦 paczka|📣 ogłoszenie|📢 ogłoszenie|🔔 dzwonek|📌 pinezka|📎 spinacz|📝 notatka|📜 regulamin zwój|📚 książki|📅 data|⏰ budzik czas|⏳ czas|💡 pomysł|🔍 szukaj|🔑 klucz|🔒 zamek|🔓 otwarte|🔗 link|⚙️ ustawienia|🛠️ narzędzia pomoc|🧰 narzędzia|💻 komputer|📱 telefon|🚀 rakieta start|✈️ samolot|🚗 auto|🏠 dom|🌍 świat|👑 korona|💼 praca|👤 osoba|👥 ludzie|✅ tak gotowe|☑️ tak|❌ nie błąd|⛔ zakaz|🚫 zakaz|⚠️ uwaga|🚨 alarm|❗ ważne|❓ pytanie|➕ plus|➖ minus|➡️ strzałka prawo|⬅️ strzałka lewo|⬆️ strzałka góra|⬇️ strzałka dół|🔴 czerwony|🟠 pomarańczowy|🟡 żółty|🟢 zielony|🔵 niebieski|🟣 fioletowy|⚫ czarny|⚪ biały|1️⃣ jeden|2️⃣ dwa|3️⃣ trzy|4️⃣ cztery|5️⃣ pięć|🐶 pies|🐱 kot|🦊 lis|🐻 miś|🐼 panda|🐸 żaba|🐧 pingwin|🦄 jednorożec|🐉 smok|🌸 kwiat|🌹 róża|🍀 szczęście koniczyna|🍕 pizza|🍔 burger|🍿 popcorn|☕ kawa|🍺 piwo|🥂 toast`.split('|').map((x) => { const [z, ...s] = x.split(' '); return { znak: z, szukaj: s.join(' ') }; });
let otwarty = null;
export function zamknijEmotki() { if (!otwarty) return; const { okno, przy } = otwarty; otwarty = null; przy.removeAttribute('data-otwarta'); okno.classList.add('znika'); setTimeout(() => okno.remove(), 150); }
export function wybierzEmotke(przy, wstaw, brak) {
  const byl = otwarty?.przy === przy;
  zamknijEmotki();
  if (byl) return;
  const szukaj = h('input', { klasa: 'wpis', placeholder: 'Szukaj emotki', 'aria-label': 'Szukaj emotki', autocomplete: 'off', spellcheck: 'false' });
  const lista = h('div', { klasa: 'emotki' });
  const napis = h('span', { klasa: 'maly' }, 'Wybierz emotkę');
  const daj = (v) => { zamknijEmotki(); wstaw(v); };
  const btn = (v, nazwa, tresc) => h('button', { type: 'button', 'aria-label': nazwa, onclick: () => daj(v), onpointerenter: () => { napis.textContent = nazwa; } }, tresc);
  function rysuj() {
    const q = szukaj.value.trim().toLowerCase();
    const pasuje = (e) => !q || `${e.nazwa ?? ''} ${e.szukaj ?? ''}`.toLowerCase().includes(q);
    const dzial = (n, l) => l.length && [h('h3', {}, n, l[0].classList.contains('zamknieta') && znakPlus()), h('div', { klasa: 'siatka' }, l)];
    const obr = (l) => l.filter(pasuje).map((e) => (e.plus ? h('button', { type: 'button', klasa: 'zamknieta', 'aria-label': `:${e.nazwa}:, nie ma w pakiecie`, onclick: nieWPakiecie, onpointerenter: () => { napis.textContent = 'Nie ma w pakiecie'; } }, obrazek(e), klodkaE()) : btn(`:${e.nazwa}:`, `:${e.nazwa}:`, obrazek(e))));
    const wDzialach = (plus) => (zbior.dzialy ?? []).map((d) => dzial(d, obr(zbior.ikony.filter((e) => e.dzial === d && Boolean(e.plus) === plus))));
    const w = [dzial('Twoje', obr(zbior.wlasne)), dzial('Z serwera', obr(zbior.serwer)), ...wDzialach(false), dzial('Święta i inne', obr(zbior.ikony.filter((e) => !e.biala && !e.dzial))), dzial('Białe', obr(zbior.ikony.filter((e) => e.biala))), dzial('Zwykłe', ZWYKLE.filter(pasuje).map((e) => btn(e.znak, e.szukaj, e.znak))), ...wDzialach(true)].flat(2).filter(Boolean);
    lista.replaceChildren(...(w.length ? w : [h('p', { klasa: 'pusto' }, 'Nic nie pasuje')]));
  }
  szukaj.addEventListener('input', () => { rysuj(); lista.scrollTop = 0; });
  szukaj.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lista.querySelector('button:not(.zamknieta)')?.click(); } });
  const okno = h('div', { klasa: 'lista-wyboru wybor-emotki', role: 'dialog', 'aria-label': 'Emotki', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); zamknijEmotki(); przy.focus(); } } }, szukaj, lista,
    h('div', { klasa: 'stopka' }, napis, brak && h('button', { type: 'button', klasa: 'tekstowy', onclick: () => daj('') }, 'Bez ikony'), dodawanie(() => { szukaj.value = ''; rysuj(); lista.scrollTop = 0; })));
  rysuj();
  document.body.append(okno);
  const r = przy.getBoundingClientRect(), M = 10, W = okno.offsetWidth, H = okno.offsetHeight;
  okno.style.left = `${Math.max(M, Math.min(r.right - W, innerWidth - W - M))}px`;
  okno.style.top = `${r.bottom + 6 + H < innerHeight - M ? r.bottom + 6 : Math.max(M, Math.min(r.top - H - 6, innerHeight - H - M))}px`;
  otwarty = { okno, przy };
  przy.setAttribute('data-otwarta', '');
  if (matchMedia('(pointer:fine)').matches) szukaj.focus({ preventScroll: true });
}
document.addEventListener('mousedown', (e) => { if (otwarty && !otwarty.okno.contains(e.target) && !otwarty.przy.contains(e.target) && !e.target.closest('dialog')) zamknijEmotki(); }, true);

// ---------- własne emotki ----------
const nazwaZPliku = (n) => { const x = n.replace(/\.\w+$/, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W+/g, '_').replace(/^_+|_+$/g, '').replace(/^k_/i, '').slice(0, 32); return x.length < 2 ? `emotka_${x}` : x; };
async function zmniejsz(p) { // zdjęcia zmniejsza do rozmiaru emotki, ruchome GIF-y zostawia
  if (p.type === 'image/gif') { if (p.size > 256 * 1024) throw new Error('Ruchoma emotka może mieć najwyżej 256 KB'); return p; }
  const o = await createImageBitmap(p).catch(() => { throw new Error('Nie da się otworzyć tego obrazka'); });
  const k = Math.min(1, 128 / Math.max(o.width, o.height));
  const c = h('canvas', { width: Math.max(1, Math.round(o.width * k)), height: Math.max(1, Math.round(o.height * k)) });
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, c.width, c.height);
  return new Promise((ok) => { c.toBlob(ok, 'image/png'); });
}
export function dodawanie(poDodaniu, klasa = 'tekstowy') {
  const plik = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', multiple: true, hidden: true, onchange: () => {
    const l = [...plik.files]; plik.value = '';
    if (!l.length) return;
    zajety(btn, async () => {
      for (const p of l) {
        const dane = await zmniejsz(p);
        const n = l.length > 1 ? nazwaZPliku(p.name) : await zapytaj('Nazwa emotki, bez spacji i polskich liter', nazwaZPliku(p.name), 'text');
        if (n === null) return;
        Object.assign(zbior, await api(`${baza}/emotki/dodaj/${encodeURIComponent(n.trim().replace(/^:|:$/g, '') || '_')}`, dane, { typ: 'application/octet-stream' }));
      }
      powiedz(l.length > 1 ? `Dodano emotki: ${l.length}` : 'Emotka dodana');
      poDodaniu();
    });
  } });
  const btn = h('button', { type: 'button', klasa, onclick: () => plik.click() }, 'Dodaj własną');
  return h('span', {}, btn, plik);
}

// ---------- pola ----------
function wstawW(pole, przed, po = '', caly) {
  const { selectionStart: a, selectionEnd: b, value: v } = pole;
  let [od, t] = [a, v.slice(a, b)];
  if (caly) { od = v.lastIndexOf('\n', a - 1) + 1; t = v.slice(od, b).split('\n').map((l) => (l.startsWith(przed) ? l.slice(przed.length) : przed + l)).join('\n'); przed = ''; }
  const nowy = `${przed}${t}${po}`;
  if (pole.maxLength > 0 && v.length - (b - od) + nowy.length > pole.maxLength) return powiedz('Brakuje miejsca w tym polu', true);
  pole.setRangeText(nowy, od, b, 'end');
  if (t && po) pole.setSelectionRange(od + przed.length, od + przed.length + t.length); else if (po) pole.setSelectionRange(od + przed.length, od + przed.length);
  pole.focus({ preventScroll: true });
  pole.dispatchEvent(new Event('input', { bubbles: true }));
}
const guzikEmotek = (pole) => { const b = h('button', { type: 'button', klasa: 'nar', 'aria-label': 'Wstaw emotkę', title: 'Wstaw emotkę', onclick: () => wybierzEmotke(b, (v) => v && wstawW(pole, v)) }, ico('usmiech', 20)); return b; };
function wstawMiejsce(przy, pole) { // lista kanałów i ról, na Discordzie zrobi się z nich kolorowy odnośnik
  const { selectionStart: a, selectionEnd: b } = pole;
  const daj = (v) => { zamknij(); pole.setSelectionRange(a, b); wstawW(pole, v); };
  const lista = h('div', { klasa: 'miejsca' });
  const rysuj = (q = '') => { const f = (l) => l.filter((x) => x.nazwa.toLowerCase().includes(q.toLowerCase())).slice(0, 60), k = f(miejsca.kanaly), r = f(miejsca.role); lista.replaceChildren(...(k.length ? [h('i', {}, 'Kanały'), ...k.map((x) => h('button', { type: 'button', onclick: () => daj(`<#${x.id}>`) }, '# ', x.nazwa))] : []), ...(r.length ? [h('i', {}, 'Role'), ...r.map((x) => h('button', { type: 'button', onclick: () => daj(`<@&${x.id}>`) }, '@', x.nazwa))] : []), ...(k.length + r.length ? [] : [h('i', {}, 'Nic nie znaleziono')])); };
  rysuj();
  const szukaj = h('input', { klasa: 'wpis', placeholder: 'Szukaj', 'aria-label': 'Szukaj kanału albo roli', oninput: (e) => rysuj(e.target.value) });
  const zamknij = dymek(przy, h('div', { klasa: 'wybor-miejsca' }, szukaj, lista), 'Wstaw kanał albo rolę');
  if (szukaj.isConnected) szukaj.focus();
}
export function edytor(pole) { // pole jest pierwsze, żeby klik w etykietę trafiał w tekst
  const n = (nazwa, napis, f, klasa = '') => h('button', { type: 'button', klasa: `nar ${klasa}`, 'aria-label': nazwa, title: nazwa, onclick: f }, napis);
  return h('div', { klasa: 'edytor' }, pole, h('div', { klasa: 'narzedzia', role: 'toolbar', 'aria-label': 'Formatowanie' }, n('Pogrubienie', 'B', () => wstawW(pole, '**', '**'), 'gruby'), n('Kursywa', 'I', () => wstawW(pole, '*', '*'), 'kurs'), n('Nagłówek', 'H', () => wstawW(pole, '### ', '', true), 'gruby'), n('Lista', ico('lista', 18), () => wstawW(pole, '- ', '', true)), n('Cytat', '❝', () => wstawW(pole, '> ', '', true)), n('Kreska', '—', () => wstawW(pole, `${pole.selectionStart && pole.value[pole.selectionStart - 1] !== '\n' ? '\n' : ''}---\n`)), n('Świecący pasek', ico('blask', 19), () => { const { selectionStart: a, selectionEnd: b } = pole; wybierzPasek('', (v) => { if (!v) return; pole.setSelectionRange(a, b); wstawW(pole, `${a && pole.value[a - 1] !== '\n' ? '\n' : ''}--- ${v.replace('-', ' ')} ---\n`); }, false); }), (() => { const b = n('Wstaw kanał albo rolę', '#', () => wstawMiejsce(b, pole)); return b; })(), guzikEmotek(pole)));
}
export const zEmotka = (pole) => h('span', { klasa: 'zemotka' }, pole, guzikEmotek(pole));
export function poleIkony(x, k, zmiana, nazwa = 'Ikona') {
  const rysuj = () => { b.replaceChildren(...(x[k] ? [znak(x[k])] : [ico('usmiech', 20)])); b.classList.toggle('puste', !x[k]); };
  const b = h('button', { type: 'button', klasa: 'wpis ik', 'aria-label': nazwa, title: nazwa, onclick: () => wybierzEmotke(b, (v) => { x[k] = v; rysuj(); zmiana(); b.focus(); }, true) });
  rysuj();
  return b;
}

// ---------- gotowe banery ----------
export const BANERY = [['zorza.gif', 'Zorza, ruchomy'], ['fale.gif', 'Fale, ruchomy'], ['kosmos.gif', 'Kosmos, ruchomy'], ['neon.gif', 'Neon, ruchomy'], ['grafit.webp', 'Grafit'], ['granat.webp', 'Granat'], ['fiolet.webp', 'Fiolet'], ['zielen.webp', 'Zieleń'], ['bursztyn.webp', 'Bursztyn'], ['malina.webp', 'Malina']];
export function wybierzGotowy(wybrany, stopka) {
  const zamknij = okno('Gotowe zdjęcia', h('div', { klasa: 'banery' }, BANERY.map(([id, n]) => h('button', { type: 'button', onclick: (e) => zajety(e.currentTarget, async () => { await wybrany(id); zamknij(); }) }, h('img', { src: `gotowe/${id}`, alt: '' }), n))), stopka?.(() => zamknij()));
}
export const wybierzBaner = (b, slot, zmiana) => wybierzGotowy(async (nazwa) => { const w = await api(`${b}/baner`, { slot, nazwa }); zmiana(w.zdjecie); powiedz('Zdjęcie dodane'); });
