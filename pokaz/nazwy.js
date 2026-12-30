// Ozdobne nazwy kanałów. Ten sam kod działa w podglądzie i w bocie, więc podgląd nie kłamie.
export const WZORY = [
  ['kreska', '{e}│{n}'], ['kropka', '{e}・{n}'], ['nawias', '〔{e}〕・{n}'], ['rog', '「{e}」{n}'], ['blok', '【{e}】{n}'], ['rogi', '『{e}』{n}'], ['gruba', '{e}┃{n}'], ['muszla', '꒰{e}꒱・{n}'],
  ['podwojna', '│{e}│{n}'], ['szyna', '┃{e}・{n}'], ['przerywana', '┊{e}・{n}'], ['ostrze', '⟦{e}⟧・{n}'], ['strzalka', '{e}➜{n}'], ['grot', '➤{e}・{n}'], ['iskra', '✦・{e}・{n}'], ['gwiazdka', '⋆{e}⋆{n}'], ['romb', '{e}◆{n}'], ['kolko', '●{e}・{n}'],
  ['drzewko', ['╭・{e}・{n}', '├・{e}・{n}', '╰・{e}・{n}']], ['drzewkoproste', ['┌{e}│{n}', '├{e}│{n}', '└{e}│{n}']], ['koniec', '{n}・{e}'], ['samaikona', '{e}{n}'], ['bezikony', '・{n}'], ['zwykly', '{n}'],
].map(([id, w]) => ({ id, w }));
export const WZORY_KATEGORII = [['prosta', '{e} {n}'], ['linie', '━━ {e} {n} ━━'], ['belki', '▬▬ {n} ▬▬'], ['ramka', '╔═ {e} {n} ═╗'], ['gwiazdki', '✦ {n} ✦'], ['nawiasy', '【 {e} {n} 】'], ['kropki', '・・・ {n} ・・・'], ['bez', '{n}']].map(([id, w]) => ({ id, w }));
export const KROJE = [['zwykly', 'Zwykłe'], ['gruby', 'Grube'], ['male', 'Małe wielkie'], ['pismo', 'Odręczne'], ['maszyna', 'Jak z maszyny']];

const zakres = (duze, male) => (c) => { const k = c.codePointAt(0); return k >= 97 && k <= 122 ? String.fromCodePoint(male + k - 97) : k >= 65 && k <= 90 ? String.fromCodePoint(duze + k - 65) : c; };
const MALE = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';
const LITERY = { gruby: zakres(0x1d5d4, 0x1d5ee), pismo: zakres(0x1d4d0, 0x1d4ea), maszyna: zakres(0x1d670, 0x1d68a), male: (c) => { const k = c.toLowerCase().codePointAt(0); return k >= 97 && k <= 122 ? MALE[k - 97] : c; } };
// Polskie znaki rozkładamy na literę i kreskę, żeby pisownia została poprawna.
const kroj = (t, k) => (LITERY[k] ? [...t.normalize('NFD')].map(LITERY[k]).join('') : t);

// Ozdobny tytuł wiadomości, tak samo robi to bot: emotki, wzmianki, adresy i pola w klamrach zostają bez zmian.
export const tytulW = (t, k) => (LITERY[k] ? String(t ?? '').split(/(<[^<>\s]+>|:\w{2,32}:|https?:\/\/\S+|\{\w+\}|@everyone|@here)/).map((x, n) => (n % 2 ? x : kroj(x, k))).join('') : t);

export const TEKSTOWE_TYPY = ['tekst', 'info'];
// poz: 'pierwszy' | 'srodek' | 'ostatni' | 'jedyny'
export function nazwij({ typ, ikona = '', nazwa }, { wzor, wzorKat, litery }, poz = 'srodek') {
  let n = String(nazwa).trim().replace(/\s+/g, ' ');
  if (TEKSTOWE_TYPY.includes(typ)) n = n.toLowerCase().replace(/ /g, '-');
  let w = typ === 'kategoria' ? (WZORY_KATEGORII.find((x) => x.id === wzorKat) ?? WZORY_KATEGORII[0]).w : (WZORY.find((x) => x.id === wzor) ?? WZORY[0]).w;
  if (Array.isArray(w)) w = w[{ pierwszy: 0, ostatni: 2 }[poz] ?? 1];
  if (!ikona) w = w.replace(/[〔「【『꒰⟦]\{e\}[〕」】』꒱⟧]・?/u, '').replace(/│\{e\}│/, '│').replace(/⋆\{e\}⋆/, '⋆').replace(/\{e\}[│・┃➜◆]?/u, '').replace(/・$/, '');
  return w.replace('{e}', ikona).replace('{n}', () => kroj(n, litery)).trim().slice(0, 100);
}
export const pozycja = (i, ile) => (ile === 1 ? 'ostatni' : i === 0 ? 'pierwszy' : i === ile - 1 ? 'ostatni' : 'srodek');

// Zdejmuje stare ozdoby: zostają litery i cyfry nazwy.
const ODWROTNIE = new Map(Object.entries(LITERY).flatMap(([, f]) => [...'abcdefghijklmnopqrstuvwxyz'].map((c) => [f(c), c])).filter(([a, b]) => a !== b));
for (const f of [LITERY.gruby, LITERY.pismo, LITERY.maszyna]) for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') ODWROTNIE.set(f(c), c);
export const samaNazwa = (t) => [...String(t).normalize('NFD')].map((c) => ODWROTNIE.get(c) ?? c).join('').normalize('NFC').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})!?]+$/gu, '') || String(t);
export const jegoIkona = (t) => String(t).match(/\p{Extended_Pictographic}(?:\ufe0f|\u200d\p{Extended_Pictographic}|\p{Emoji_Modifier})*/u)?.[0] ?? '';

// [ikona, słowa do szukania]. Pierwsze pasujące słowo podpowiada ikonę dla wpisanej nazwy.
export const IKONY_KANALOW = [
  ['👋', 'welcome witaj powitania hej'], ['📜', 'regulamin zasady rules'], ['📢', 'ogłoszenia news announcements'], ['💬', 'ogólny czat chat general rozmowy'], ['🗣️', 'ogólne gadanie głos'], ['🔊', 'publiczny głosowy voice kanał'], ['🔒', 'prywatny private zamknięty'], ['✅', 'weryfikacja verify'],
  ['🎫', 'ticket tickety zgłoszenia'], ['🆘', 'pomoc help support'], ['❓', 'pytania faq'], ['🤖', 'bot komendy commands'], ['📸', 'zdjęcia media foto screeny'], ['🎬', 'filmy film klipy wideo'], ['🎨', 'grafika art rysunki'], ['😂', 'memy meme śmieszne'],
  ['🎮', 'gry gaming gra'], ['⛏️', 'minecraft'], ['🧱', 'roblox budowanie'], ['🔫', 'cs valorant strzelanki fps'], ['⚔️', 'pvp klan walka'], ['🏆', 'turnieje ranking wyniki top'], ['🎯', 'cele wyzwania'], ['🎲', 'losowe zabawa'], ['🎉', 'konkursy giveaway event'], ['🎁', 'nagrody prezenty drop'],
  ['🎵', 'muzyka music'], ['🎧', 'słuchanie radio'], ['🎙️', 'podcast nagrania scena'], ['📺', 'stream live twitch youtube'], ['💤', 'afk'], ['☕', 'luz kawa pogaduchy'], ['🌙', 'noc nocne'], ['🔞', 'dorośli'],
  ['🛒', 'sklep shop zakupy'], ['💰', 'cennik ceny kasa'], ['📦', 'zamówienia dostawa'], ['⭐', 'opinie recenzje oceny'], ['💎', 'vip premium'], ['👑', 'właściciel król'], ['🤝', 'partnerzy współpraca reklama'], ['💼', 'praca rekrutacja'],
  ['🛡️', 'administracja admin moderacja obsługa'], ['📋', 'lista zadania'], ['📝', 'notatki podania'], ['📁', 'logi archiwum pliki'], ['📊', 'statystyki ankiety'], ['💡', 'pomysły sugestie propozycje'], ['🔔', 'powiadomienia'], ['🔗', 'linki'], ['📌', 'ważne przypięte'], ['📅', 'kalendarz plan'],
  ['ℹ️', 'informacje info'], ['🎭', 'role rangi'], ['🌍', 'świat języki english'], ['📚', 'nauka szkoła lekcje'], ['💻', 'programowanie kod komputery'], ['📱', 'telefon'], ['⚙️', 'ustawienia technika'], ['🔧', 'naprawa zmiany'], ['🚀', 'start nowości aktualizacje'], ['🔥', 'hot popularne'], ['✨', 'nowe wyróżnione'], ['❤️', 'miłość'], ['🐾', 'zwierzęta'], ['🍕', 'jedzenie'], ['⚽', 'sport piłka'], ['🏎️', 'auta samochody'], ['✈️', 'podróże'], ['🌸', 'anime'], ['🎂', 'urodziny'], ['👥', 'społeczność osoby'], ['🚪', 'pożegnania wyjście'], ['🟢', 'online'], ['🔴', 'na żywo'],
];
const bezOgonkow = (t) => t.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function podpowiedzIkone(nazwa) {
  const cz = bezOgonkow(nazwa).split(/[^a-z0-9]+/).filter((x) => x.length > 1);
  for (const c of cz) { const t = IKONY_KANALOW.find(([, s]) => bezOgonkow(s).split(' ').includes(c)); if (t) return t[0]; }
  for (const c of cz.filter((x) => x.length > 3)) { const t = IKONY_KANALOW.find(([, s]) => bezOgonkow(s).split(' ').some((y) => y.length > 3 && (y.startsWith(c.slice(0, 5)) || c.startsWith(y)))); if (t) return t[0]; }
  return '💬';
}
export const szukajIkon = (t) => IKONY_KANALOW.filter(([, s]) => bezOgonkow(s).includes(bezOgonkow(t.trim())));

const k = (typ, ikona, nazwa) => ({ typ, ikona, nazwa });
export const ZESTAWY = [
  { nazwa: 'Społeczność', kategoria: k('kategoria', '👥', 'Społeczność'), kanaly: [k('info', '👋', 'welcome'), k('info', '📜', 'regulamin'), k('info', '📢', 'ogłoszenia'), k('tekst', '💬', 'ogólny'), k('tekst', '📸', 'zdjęcia'), k('tekst', '🤖', 'komendy'), k('glos', '🗣️', 'Ogólne'), k('glos', '🔊', 'Publiczny 1'), k('glos', '🔊', 'Publiczny 2')] },
  { nazwa: 'Gry', kategoria: k('kategoria', '🎮', 'Gry'), kanaly: [k('tekst', '🎮', 'szukam ekipy'), k('tekst', '🎬', 'klipy'), k('tekst', '🏆', 'turnieje'), k('tekst', '😂', 'memy'), k('glos', '🎧', 'Ekipa 1'), k('glos', '🎧', 'Ekipa 2'), k('glos', '💤', 'AFK')] },
  { nazwa: 'Sklep', kategoria: k('kategoria', '🛒', 'Sklep'), kanaly: [k('info', '🛒', 'oferta'), k('info', '💰', 'cennik'), k('info', '📢', 'promocje'), k('tekst', '⭐', 'opinie'), k('tekst', '❓', 'pytania'), k('info', '🎫', 'zamówienia')] },
  { nazwa: 'Głosowe', kategoria: k('kategoria', '🔊', 'Kanały głosowe'), kanaly: [k('glos', '🔊', 'Publiczny 1'), k('glos', '🔊', 'Publiczny 2'), k('glos', '🔊', 'Publiczny 3'), k('glos', '🎵', 'Muzyka'), k('glos', '💤', 'AFK')] },
  { nazwa: 'Obsługa', prywatne: true, kategoria: k('kategoria', '🛡️', 'Obsługa'), kanaly: [k('tekst', '🛡️', 'administracja'), k('tekst', '📝', 'notatki'), k('tekst', '📁', 'logi'), k('glos', '🔒', 'Narada')] },
];
