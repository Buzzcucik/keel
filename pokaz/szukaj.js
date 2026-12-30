// Szukanie ustawień: jedno pole, wyniki od razu, strzałki i Enter.
import { h } from './elementy.js';
import { DZIALY, SZUKANE, WIDOKI } from './widoki.js';

const uprosc = (t) => t.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const WSZYSTKO = [...WIDOKI.map((w) => ({ napis: w.nazwa, widok: w.id, slowa: w.opis })), ...SZUKANE.filter((x) => !WIDOKI.some((w) => w.nazwa === x.napis))];
const gdzie = (x) => { const w = WIDOKI.find((y) => y.id === x.widok), d = DZIALY.find((y) => y.id === w.dzial).nazwa; return w.nazwa === d || w.nazwa === x.napis ? d : `${d}, ${w.nazwa}`; };
export function znajdz(tekst) {
  const slowa = uprosc(tekst).split(/\s+/).filter(Boolean);
  if (!slowa.length) return WSZYSTKO.slice(0, WIDOKI.length);
  return WSZYSTKO.map((x) => ({ x, n: uprosc(x.napis), c: uprosc(`${x.napis} ${x.slowa} ${gdzie(x)}`) })).filter((y) => slowa.every((s) => y.c.includes(s)))
    .sort((a, b) => b.n.includes(slowa[0]) - a.n.includes(slowa[0])).map((y) => y.x).slice(0, 12);
}
export function szukaj(wybrano) {
  let akt = 0, lista = [];
  const wyniki = h('div', { klasa: 'wyniki', id: 'wyniki', role: 'listbox', 'aria-label': 'Wyniki' });
  const pole = h('input', { klasa: 'wpis', type: 'search', placeholder: 'Czego szukasz?', 'aria-label': 'Szukaj w panelu', 'aria-controls': 'wyniki', autocomplete: 'off', oninput: () => { akt = 0; rysuj(); } });
  const zamknij = () => { d.close(); d.remove(); };
  const wez = (x) => { zamknij(); wybrano(x); };
  function rysuj() {
    lista = znajdz(pole.value);
    wyniki.replaceChildren(...(lista.length ? lista.map((x, i) => h('button', { type: 'button', role: 'option', 'aria-selected': String(i === akt), klasa: i === akt ? 'akt' : '', onclick: () => wez(x) }, h('span', {}, x.napis), h('small', {}, gdzie(x)))) : [h('p', {}, 'Nic takiego nie ma. Spróbuj innego słowa')]));
    wyniki.children[akt]?.scrollIntoView({ block: 'nearest' });
  }
  const d = h('dialog', { klasa: 'okienko szerokie szukajka', 'aria-label': 'Szukaj' }, h('form', { onsubmit: (e) => { e.preventDefault(); if (lista[akt]) wez(lista[akt]); } }, pole, wyniki));
  d.addEventListener('keydown', (e) => { const r = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (r && lista.length) { e.preventDefault(); akt = (akt + r + lista.length) % lista.length; rysuj(); } });
  d.addEventListener('cancel', (e) => { e.preventDefault(); zamknij(); });
  d.addEventListener('mousedown', (e) => { if (e.target === d) zamknij(); });
  document.body.append(d); d.showModal(); rysuj(); pole.focus();
}
