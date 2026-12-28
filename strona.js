// Na GitHub Pages adres nazwa.github.io/repozytorium wskazuje, skąd pobrać najnowsze wydanie.
const konto = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1];
if (konto) {
  const repo = `https://github.com/${konto}/${location.pathname.split('/')[1] || `${konto}.github.io`}`;
  document.getElementById('pobierz').href = `${repo}/releases/latest/download/Keel.exe`;
  const kod = document.getElementById('kod');
  kod.href = repo;
  kod.hidden = false;
}
