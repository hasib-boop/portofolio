/* boot.js: menerapkan isi & tampilan tersimpan sebelum app.js berjalan. */
(function () {
  var h = document.documentElement;
  var FONTS = { 'Inter Tight': 1, Inter: 1, Poppins: 1, 'DM Sans': 1, 'Space Grotesk': 1, Nunito: 1, Lora: 1, Merriweather: 1, Fraunces: 1, 'Playfair Display': 1, 'DM Serif Display': 2 };
  function loadFont(n) {
    if (!FONTS[n] || document.querySelector('link[data-hf="' + n + '"]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-hf', n);
    l.href = 'https://fonts.googleapis.com/css2?family=' + n.replace(/ /g, '+') + (FONTS[n] === 2 ? '' : ':wght@400;600;700') + '&display=swap';
    document.head.appendChild(l);
  }
  function apply(t) {
    var s = h.style;
    ['utama', 'aksen', 'latar', 'panel', 'nav', 'teks'].forEach(function (k) { if (t[k]) s.setProperty('--tema-' + k, t[k]); else s.removeProperty('--tema-' + k); });
    if (t.radius != null && t.radius !== '') s.setProperty('--tema-radius', t.radius + 'px');
    if (t.font) { loadFont(t.font); s.setProperty('--tema-font', '"' + t.font + '", system-ui, sans-serif'); } else s.removeProperty('--tema-font');
    if (t.judul) { loadFont(t.judul); s.setProperty('--judul', '"' + t.judul + '", Georgia, serif'); } else s.removeProperty('--judul');
    h.setAttribute('data-anim', t.anim || 'penuh');
    h.setAttribute('data-float', t.float || 'on'); h.setAttribute('data-marq', t.marq || 'on'); h.setAttribute('data-bw', t.bw || 'asli');
    if (t.anim === 'mati') h.classList.remove('mo');
  }
  window.HT = {}; window.FONTS_OK = Object.keys(FONTS); window.aplTema = apply;
  try { var d = localStorage.getItem('hasib.data'); if (d) window.DATA = JSON.parse(d); } catch (e) {}
  try { var t = JSON.parse(localStorage.getItem('hasib.tema') || 'null'); if (t) window.HT = t; } catch (e) {}
  if (!Object.keys(window.HT).length && window.TEMA_PUB) window.HT = window.TEMA_PUB;
  apply(window.HT);
  window.addEventListener('DOMContentLoaded', function () { setTimeout(function () { window.postMessage({ tipe: 'tema' }, '*'); }, 80); });
})();
