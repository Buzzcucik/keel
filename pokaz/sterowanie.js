// Karta bota: stan, pamięć, włączanie i ponowne uruchamianie.
import { api, h, powiedz, temu, zajety } from './elementy.js';
import { potwierdz } from './ruch.js';

const spij = (ms) => new Promise((r) => setTimeout(r, ms));
export function sterowanie(id, dane, poZmianie) { // dane: { stan, zasoby }
  const box = h('div', { klasa: 'karta sterowanie' });
  let d = dane, zegar = null, koniec = Date.now() + d.zasoby.czekaj * 1000;
  async function wyslij(btn, co, napis) {
    await zajety(btn, async () => {
      await api(`bot/${id}/${co}`, {});
      if (co === 'restart') for (let n = 0; n < 40; n++) { d = await api(`bot/${id}`); if (d.stan !== 'Łączenie') break; await spij(1000); }
      else d = await api(`bot/${id}`);
      koniec = Date.now() + d.zasoby.czekaj * 1000;
      powiedz(co === 'restart' && d.stan !== 'Połączony' ? `Bot nie połączył się: ${d.stan}` : napis, co === 'restart' && d.stan !== 'Połączony');
      if (poZmianie) poZmianie(); else rysuj();
    });
  }
  function rysuj() {
    clearInterval(zegar);
    const z = d.zasoby, dziala = d.stan === 'Połączony', wyl = d.stan === 'Wyłączony';
    const start = h('button', { type: 'button', klasa: wyl ? 'gl' : 'cichy', onclick: async () => { if (wyl || await potwierdz('Bot zniknie z Discorda na kilka sekund i wróci. Uruchomić ponownie?', 'Uruchom ponownie')) wyslij(start, 'restart', 'Bot działa'); } });
    const stop = !wyl && h('button', { type: 'button', klasa: 'tekstowy zly', onclick: async () => { if (await potwierdz('Bot przestanie odpowiadać i chronić serwer, dopóki go nie włączysz. Wyłączyć?', 'Wyłącz', true)) wyslij(stop, 'wylacz', 'Bot wyłączony'); } }, 'Wyłącz');
    const napis = () => { const s = Math.ceil((koniec - Date.now()) / 1000); if (start.hasAttribute('aria-busy')) return; start.disabled = s > 0; start.textContent = `${wyl ? 'Włącz' : 'Uruchom ponownie'}${s > 0 ? ` za ${s} s` : ''}`; if (s <= 0) clearInterval(zegar); };
    napis();
    if (koniec > Date.now()) zegar = setInterval(() => (start.isConnected ? napis() : clearInterval(zegar)), 500);
   
    box.replaceChildren(
      h('div', { klasa: 'st-gora' }, h('span', { klasa: `lampka ${dziala ? 'tak' : wyl ? '' : 'czeka'}`, 'aria-hidden': 'true' }), h('div', {}, h('b', {}, dziala ? 'Bot działa' : wyl ? 'Bot jest wyłączony' : d.stan), h('small', {}, dziala ? [z.od && `Od ${temu(z.od) === 'teraz' ? 'chwili' : temu(z.od)}`, `pamięć ${z.pamiec} MB`].filter(Boolean).join(', ') : 'Uruchomić go można raz na minutę')), h('div', { klasa: 'st-guziki' }, stop, start)));
  }
  rysuj();
  return box;
}
