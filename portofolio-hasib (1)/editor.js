/* editor.js: panel Edit (isi teks & gambar, tampilan warna/font/animasi, cadangan). Data tersimpan di browser (localStorage). */
(function () {
  var D = window.DATA, KD = 'hasib.data', KT = 'hasib.tema', dirty = false, tm, HT = window.HT || {};
  var STR = ['tag', 'hasil', 'program', 'tentang', 'pil'];
  var LBL = { nama: 'Nama', namaPanggilan: 'Nama panggilan', namaRaksasa: 'Nama raksasa (footer)', kota: 'Kota', logo: 'Logo', foto: 'Foto profil', fotoAlt: 'Teks alternatif foto', sapaan: 'Sapaan', peran: 'Peran', lencana: 'Lencana', objek: 'Gambar benda', teks: 'Teks', pil: 'Pil status', latar: 'Latar singkat', lead: 'Kalimat pembuka', email: 'Email', sosial: 'Tautan sosial', url: 'Tautan', ikon: 'Ikon (linkedin/instagram/whatsapp/email)', judulKlien: 'Judul logo berjalan', klien: 'Logo berjalan', pernyataan: 'Pernyataan', sapa: 'Pembuka', kiri: 'Chip kiri', kanan: 'Chip kanan', judulKarya: 'Judul karya pilihan', judulRak: 'Judul semua karya', ketRak: 'Keterangan rak', karya: 'Pengalaman / karya', judul: 'Judul', label: 'Nama singkat', sampul: 'Gambar sampul', ringkas: 'Ringkasan', dilakukan: 'Yang saya lakukan', hasil: 'Hasil / pencapaian', program: 'Program kerja', galeri: 'Dokumentasi', k: 'Gambar', c: 'Keterangan', tag: 'Tag', tahun: 'Waktu', tantangan: 'Tantangan', pelajaran: 'Pelajaran', unggulan: 'Tampil besar di Karya pilihan', judulAngka: 'Judul angka', ketAngka: 'Keterangan angka', angka: 'Angka', nilai: 'Nilai', satuan: 'Satuan', ket: 'Keterangan', sumber: 'Sumber', sumberKet: 'Keterangan sumber', judulCara: 'Judul cara kerja', cara: 'Cara kerja', judulTentang: 'Judul Tentang', tentang: 'Paragraf Tentang', pengalaman: 'Riwayat', tempat: 'Tempat', mulai: 'Mulai', selesai: 'Selesai', judulAjak: 'Judul ajakan', ketAjak: 'Keterangan ajakan', tombolAjak: 'Teks tombol', id: 'ID (tanpa spasi)' };
  var LONG = ['lead', 'latar', 'dilakukan', 'ringkas', 'tantangan', 'pelajaran', 'ketAjak', 'ket', 'ketRak', 'ketAngka', 'teks'];
  function lb(k) { return LBL[k] || k; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { var t = el('div', 'edt', m); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function save() { dirty = true; clearTimeout(tm); tm = setTimeout(function () { try { localStorage.setItem(KD, JSON.stringify(D)); refresh(); } catch (e) { toast('Penyimpanan browser penuh. Kecilkan gambar atau unduh cadangan.'); } }, 400); }
  function saveT() { try { localStorage.setItem(KT, JSON.stringify(HT)); } catch (e) {} refresh(); }
  function blank(o) { if (Array.isArray(o)) return []; var r = {}; Object.keys(o).forEach(function (k) { var v = o[k]; r[k] = typeof v === 'boolean' ? false : Array.isArray(v) ? [] : v && typeof v === 'object' ? blank(v) : ''; }); if ('id' in r) r.id = 'baru-' + Date.now().toString(36); return r; }
  function ensure() {
    (D.karya || []).forEach(function (k) { ['judul', 'label', 'klien', 'peran', 'tahun', 'ringkas', 'dilakukan', 'tantangan', 'pelajaran', 'sampul', 'objek', 'logo'].forEach(function (f) { if (k[f] == null) k[f] = ''; }); ['tag', 'hasil', 'program', 'galeri'].forEach(function (f) { if (!k[f]) k[f] = []; }); if (k.unggulan == null) k.unggulan = false; });
    (D.pengalaman || []).forEach(function (p) { if (p.logo == null) p.logo = ''; });
  }
  function isImg(k, v) { return /^(foto|logo|sampul|objek|og|k)$/.test(k) && typeof v === 'string' && (v === '' || /^(img\/|data:image|https?:)/.test(v)); }
  function name(it, i) { var n = it.nama || it.label || it.judul || it.peran || it.t || it.teks || it.sumber || (it.k ? 'Gambar ' + (i + 1) : 'Item ' + (i + 1)); return String(n).replace(/[{}]/g, '').slice(0, 60); }
  function shrink(file, max, png, cb) {
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); var x = c.getContext('2d'); if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); cb(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .85)); }; im.src = r.result; }; r.readAsDataURL(file);
  }
  function imgField(o, k, wrap) {
    var f = el('div', 'edf'), th = el('img', 'edth'), png = /^(logo|objek)$/.test(k);
    f.append(el('span', 0, lb(k))); th.src = o[k] || ''; th.style.visibility = o[k] ? 'visible' : 'hidden';
    var inp = el('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () { if (inp.files[0]) shrink(inp.files[0], png ? 360 : 1100, png, function (d) { o[k] = d; th.src = d; th.style.visibility = 'visible'; save(); }); };
    var del = el('button', 'edb', 'Hapus'); del.type = 'button'; del.onclick = function () { o[k] = ''; th.style.visibility = 'hidden'; save(); };
    var row = el('div', 'edr2'); row.append(th, inp, del); f.append(row); wrap.append(f);
  }
  function textField(o, k, wrap) {
    var f = el('label', 'edf'), long = LONG.indexOf(k) >= 0 || String(o[k]).length > 60 || /\n/.test(o[k]), i = el(long ? 'textarea' : 'input');
    f.append(el('span', 0, lb(k))); i.value = o[k]; if (long) i.rows = 3; i.oninput = function () { o[k] = i.value; save(); }; f.append(i); wrap.append(f);
  }
  function btn(t, fn, c) { var b = el('button', 'edb ' + (c || ''), t); b.type = 'button'; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fn(); }; return b; }
  function list(o, k, wrap) {
    var arr = o[k], box = el('div', 'edl'); wrap.append(box);
    function draw() {
      box.innerHTML = ''; box.append(el('div', 'edh', esc(lb(k)) + ' (' + arr.length + ')'));
      var strs = arr.length ? typeof arr[0] === 'string' : STR.indexOf(k) >= 0;
      arr.forEach(function (it, i) {
        var row, ctr = el('span', 'edc');
        ctr.append(btn('↑', function () { if (i) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); save(); draw(); } }), btn('↓', function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); save(); draw(); } }), btn('✕', function () { if (confirm('Hapus item ini?')) { arr.splice(i, 1); save(); draw(); } }, 'red'));
        if (strs) { row = el('div', 'edr'); var inp = el('textarea'); inp.rows = 1; inp.value = it; inp.oninput = function () { arr[i] = inp.value; save(); }; row.append(inp, ctr); }
        else { row = el('details', 'edi'); var sm = el('summary'); sm.append(el('b', 0, esc(name(it, i))), ctr); row.append(sm); Object.keys(it).forEach(function (kk) { field(it, kk, row); }); }
        box.append(row);
      });
      box.append(btn('+ Tambah', function () { arr.push(strs ? '' : blank(arr.length ? arr[arr.length - 1] : {})); save(); draw(); }, 'add'));
    }
    draw();
  }
  function field(o, k, wrap) {
    var v = o[k];
    if (typeof v === 'boolean') { var l = el('label', 'edf chk'), c = el('input'); c.type = 'checkbox'; c.checked = v; c.onchange = function () { o[k] = c.checked; save(); }; l.append(c, el('span', 0, lb(k))); wrap.append(l); }
    else if (typeof v === 'string') (isImg(k, v) ? imgField : textField)(o, k, wrap);
    else if (Array.isArray(v)) list(o, k, wrap);
    else if (v && typeof v === 'object') { var fs = el('fieldset'); fs.append(el('legend', 0, lb(k))); Object.keys(v).forEach(function (kk) { field(v, kk, fs); }); wrap.append(fs); }
  }
  function tabIsi(b) {
    ensure(); b.append(el('p', 'edn', 'Ubah teks, tambah/hapus item, dan ganti gambar. Teks dalam {kurung kurawal} tampil miring berwarna. Perubahan tersimpan otomatis di browser ini.'));
    var um = el('details', 'edi', '<summary><b>Umum, Hero & kontak</b></summary>'); um.open = true;
    Object.keys(D).forEach(function (k) { if (typeof D[k] === 'string' || (Array.isArray(D[k]) && STR.indexOf(k) >= 0) || k === 'lencana' || k === 'sosial') field(D, k, um); }); b.append(um);
    Object.keys(D).forEach(function (k) { var v = D[k]; if (typeof v === 'string' || STR.indexOf(k) >= 0 || k === 'lencana' || k === 'sosial') return; var d = el('details', 'edi', '<summary><b>' + esc(lb(k)) + '</b></summary>'); field(D, k, d); b.append(d); });
  }
  var PAL = ['#15803d', '#c8553d', '#2563eb', '#7c3aed', '#db2777', '#0f766e', '#9a3412', '#1f2937'];
  function cv(n) { var v = getComputedStyle(document.documentElement).getPropertyValue('--tema-' + n).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : '#888888'; }
  function sel(lab, key, opts, b) { var l = el('label', 'edf'), s = el('select'); l.append(el('span', 0, lab)); opts.forEach(function (o) { var op = el('option', 0, esc(o[1])); op.value = o[0]; if ((HT[key] || '') === o[0]) op.selected = true; s.append(op); }); s.onchange = function () { HT[key] = s.value; saveT(); window.aplTema(HT); window.postMessage({ tipe: 'tema' }, '*'); if (key === 'anim') { dirty = true; toast('Animasi diubah. Tekan "Terapkan & muat ulang".'); } }; l.append(s); b.append(l); }
  function tabTampil(b) {
    b.append(el('h4', 0, 'Warna'));
    var pal = el('div', 'edp'); PAL.forEach(function (c) { var x = el('button', 'edsw'); x.type = 'button'; x.style.background = c; x.title = c; x.onclick = function () { HT.utama = c; saveT(); window.aplTema(HT); window.postMessage({ tipe: 'tema', utama: c }, '*'); tab('tampil'); }; pal.append(x); }); b.append(pal);
    [['utama', 'Tombol & sorotan'], ['aksen', 'Aksen & badge'], ['latar', 'Latar halaman'], ['panel', 'Kartu & panel'], ['teks', 'Teks utama']].forEach(function (p) {
      var l = el('label', 'edf row'), c = el('input'); c.type = 'color'; c.value = HT[p[0]] || cv(p[0]); c.oninput = function () { HT[p[0]] = c.value; saveT(); window.aplTema(HT); window.postMessage({ tipe: 'tema', utama: HT.utama, aksen: HT.aksen }, '*'); }; l.append(el('span', 0, p[1]), c); b.append(l);
    });
    b.append(el('h4', 0, 'Font & bentuk'));
    var F = window.FONTS_OK.map(function (f) { return [f, f]; });
    sel('Font teks', 'font', [['', 'Bawaan (Inter Tight)']].concat(F), b); sel('Font judul', 'judul', [['', 'Bawaan (Fraunces)']].concat(F), b);
    var r = el('label', 'edf'), ri = el('input'); ri.type = 'range'; ri.min = 0; ri.max = 40; ri.value = HT.radius != null ? HT.radius : 28; ri.oninput = function () { HT.radius = +ri.value; saveT(); window.aplTema(HT); }; r.append(el('span', 0, 'Kelengkungan sudut'), ri); b.append(r);
    b.append(el('h4', 0, 'Animasi & gambar'));
    sel('Gerak halaman', 'anim', [['penuh', 'Penuh'], ['halus', 'Halus (lebih pelan)'], ['mati', 'Tanpa gerak']], b);
    sel('Benda mengambang', 'float', [['on', 'Hidup'], ['off', 'Mati']], b); sel('Logo berjalan (marquee)', 'marq', [['on', 'Hidup'], ['off', 'Mati']], b); sel('Foto profil', 'bw', [['asli', 'Warna asli'], ['on', 'Hitam-putih']], b);
    var m = el('label', 'edf'), ms = el('select'); m.append(el('span', 0, 'Mode')); [['terang', 'Terang'], ['gelap', 'Gelap'], ['auto', 'Ikuti perangkat']].forEach(function (o) { var op = el('option', 0, o[1]); op.value = o[0]; ms.append(op); }); ms.value = document.documentElement.getAttribute('data-mode'); ms.onchange = function () { var v = ms.value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang') : ms.value; document.documentElement.setAttribute('data-mode', v); try { localStorage.setItem('portofolio.mode', v); } catch (e) {} }; m.append(ms); b.append(m);
    b.append(btn('Kembalikan tampilan bawaan', function () { HT = {}; saveT(); try { localStorage.removeItem(KT); } catch (e) {} location.reload(); }, 'add'));
  }
  function dl(name, text, type) { var a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name; a.click(); }
  function tabCad(b) {
    b.append(el('p', 'edn', 'Isi dan tampilan tersimpan hanya di browser ini. Unduh cadangan agar aman, atau pindahkan ke perangkat lain dengan Impor.'));
    b.append(btn('Unduh cadangan (.json)', function () { dl('portofolio-hasib-cadangan.json', JSON.stringify({ data: D, tema: HT })); }, 'add'));
    var f = el('label', 'edf', '<span>Impor cadangan</span>'), i = el('input'); i.type = 'file'; i.accept = '.json'; i.onchange = function () { var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(r.result); if (j.data) localStorage.setItem(KD, JSON.stringify(j.data)); if (j.tema) localStorage.setItem(KT, JSON.stringify(j.tema)); location.reload(); } catch (e) { toast('Berkas tidak valid.'); } }; r.readAsText(i.files[0]); }; f.append(i); b.append(f);
    b.append(el('h4', 0, 'Publikasikan perubahan ke situs'));
    b.append(el('p', 'edn', 'Perubahan di panel ini hanya tampil di browser Anda. Agar pengunjung lain ikut melihatnya: unduh data.js di bawah, ganti berkas data.js di folder situs, lalu unggah ulang ke Netlify (tab Deploys).'));
    b.append(btn('Unduh data.js untuk dipublikasikan', function () { dl('data.js', '/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */\n/* Hasil ekspor panel Edit. */\nwindow.DATA = ' + JSON.stringify(D, null, 1) + ';\nwindow.TEMA_PUB = ' + JSON.stringify(HT) + ';\n', 'text/javascript'); }, 'add'));
    b.append(btn('Sembunyikan tombol Edit di browser ini', function () { if (confirm('Tombol Edit akan hilang. Untuk memunculkannya lagi, buka alamat situs diakhiri #edit.')) { try { localStorage.removeItem('hasib.owner'); } catch (x) {} location.reload(); } }, 'add'));
    b.append(btn('Kembalikan isi ke awal', function () { if (confirm('Hapus semua perubahan isi di browser ini?')) { try { localStorage.removeItem(KD); } catch (e) {} location.reload(); } }, 'red'));
  }
  var P, body, cur = 'isi', stage, ifr, rt;
  function refresh() { if (!ifr) return; clearTimeout(rt); rt = setTimeout(function () { try { var w = ifr.contentWindow; w.sessionStorage.setItem('hasib.sy', w.scrollY); w.location.reload(); } catch (x) { ifr.src = ifr.src; } }, 600); }
  function startStudio() {
    if (stage || innerWidth < 900 || /claude|anthropic/.test(location.hostname)) return;
    stage = el('div'); stage.id = 'edStage';
    stage.innerHTML = '<div class="edbar"><b>Pratinjau langsung</b><button data-w="100%" class="on">Laptop</button><button data-w="390px">HP</button></div><div class="edfr"><iframe title="Pratinjau"></iframe></div>';
    document.body.appendChild(stage); ifr = stage.querySelector('iframe'); ifr.src = location.pathname + location.search;
    [].forEach.call(stage.querySelectorAll('[data-w]'), function (x) { x.onclick = function () { ifr.style.width = x.dataset.w; [].forEach.call(stage.querySelectorAll('[data-w]'), function (y) { y.classList.toggle('on', y === x); }); }; });
    document.getElementById('edBtn').style.display = 'none';
  }
  function tab(t) { cur = t; body.innerHTML = ''; ({ isi: tabIsi, tampil: tabTampil, cad: tabCad })[t](body); [].forEach.call(P.querySelectorAll('.edtab button'), function (b) { b.classList.toggle('on', b.dataset.t === t); }); }
  function close() { P.hidden = true; if (stage) { stage.remove(); stage = ifr = null; document.getElementById('edBtn').style.display = ''; } document.documentElement.classList.remove('ed-open'); if (dirty) { try { sessionStorage.setItem('hasib.sy', scrollY); } catch (e) {} location.reload(); } }
  function init() {
    var s = el('style', 0, '#edBtn{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9998;border:0;border-radius:99px;padding:12px 20px;background:var(--tema-utama,#15803d);color:var(--tema-utama-teks,#fff);font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)}#edP{position:fixed;top:0;right:0;z-index:9999;width:min(440px,100vw);height:100dvh;background:#fffaf4;color:#2a211c;display:flex;flex-direction:column;font:14px/1.45 system-ui,sans-serif;box-shadow:-12px 0 40px -12px rgba(0,0,0,.45)}#edP[hidden]{display:none}#edP *{box-sizing:border-box}.edtab{display:flex;gap:6px;padding:12px;border-bottom:1px solid #e6d9c8}.edtab button{flex:1;border:0;border-radius:10px;padding:10px;background:#f1e6d8;font:600 13px system-ui;cursor:pointer;color:#2a211c}.edtab button.on{background:#15803d;color:#fff}.edtab .x{flex:0 0 40px;background:none;font-size:20px}#edBody{flex:1;overflow:auto;padding:14px}#edBody h4{margin:18px 0 8px;font-size:14px}.edn{margin:0 0 12px;color:#6b5c52;font-size:13px}.edf{display:grid;gap:4px;margin:8px 0}.edf>span{font-size:12px;font-weight:600;color:#6b5c52}.edf.row{display:flex;align-items:center;justify-content:space-between}.edf.chk{display:flex;gap:8px;align-items:center}#edP input:not([type=checkbox]):not([type=color]):not([type=file]):not([type=range]),#edP textarea,#edP select{width:100%;padding:9px 10px;border:1px solid #d9ccbb;border-radius:10px;background:#fff;color:#2a211c;font:14px system-ui}#edP textarea{resize:vertical}.edi{border:1px solid #e6d9c8;border-radius:12px;padding:8px 10px;margin:8px 0;background:#fff}.edi>summary{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none}.edi>summary b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.edc{display:inline-flex;gap:4px;flex:none}.edr{display:flex;gap:6px;align-items:flex-start;margin:6px 0}.edr textarea{flex:1}.edb{border:1px solid #d9ccbb;background:#fff;border-radius:8px;padding:6px 10px;font:600 12px system-ui;cursor:pointer;color:#2a211c}.edb.red{color:#b91c1c}.edb.add{border:1.5px dashed #15803d;color:#15803d;margin:8px 0;width:100%;padding:10px;border-radius:10px}.edh{font-weight:700;margin:10px 0 4px}.edl{margin:6px 0}fieldset{border:1px solid #e6d9c8;border-radius:12px;margin:8px 0;padding:6px 10px}legend{font-weight:700;font-size:12px;padding:0 6px}.edr2{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.edth{width:64px;height:48px;object-fit:contain;background:#f1e6d8;border-radius:8px;border:1px solid #e6d9c8}.edp{display:flex;gap:8px;flex-wrap:wrap}.edsw{width:34px;height:34px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #d9ccbb;cursor:pointer}#edP footer{padding:12px;border-top:1px solid #e6d9c8}#edP footer button{width:100%;border:0;border-radius:12px;padding:13px;background:#15803d;color:#fff;font:700 14px system-ui;cursor:pointer}.edt{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:10000;background:#2a211c;color:#fff;padding:10px 16px;border-radius:12px;font:13px system-ui;max-width:90vw}#edStage{position:fixed;top:0;left:0;bottom:0;right:440px;z-index:9997;background:#10141b;display:flex;flex-direction:column}.edbar{display:flex;align-items:center;gap:10px;padding:10px 14px;color:#cbd5e1;font:600 13px system-ui}.edbar b{flex:1}.edbar button{border:0;border-radius:8px;padding:8px 14px;background:#1e2733;color:#e2e8f0;font:600 13px system-ui;cursor:pointer}.edbar button.on{background:#15803d;color:#fff}.edfr{flex:1;display:flex;justify-content:center;padding:0 14px 14px;min-height:0}.edfr iframe{width:100%;height:100%;border:0;border-radius:14px;background:#fff;transition:width .3s}');
    document.head.appendChild(s);
    if (window.self !== window.top) { try { var sy0 = sessionStorage.getItem('hasib.sy'); if (sy0) { sessionStorage.removeItem('hasib.sy'); setTimeout(function () { scrollTo(0, +sy0); }, 700); } } catch (x) {} return; }
    var own = false; try { own = localStorage.getItem('hasib.owner') === '1'; } catch (x) {}
    if (location.hash === '#edit') { own = true; try { localStorage.setItem('hasib.owner', '1'); } catch (x) {} try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} toast('Mode pemilik aktif di browser ini. Tombol Edit hanya muncul untuk Anda.'); }
    if (!own) return;
    var b = el('button', 0, '✎ Edit'); b.id = 'edBtn'; b.type = 'button'; b.setAttribute('aria-label', 'Buka panel edit'); document.body.appendChild(b);
    P = el('aside'); P.id = 'edP'; P.hidden = true; P.setAttribute('aria-label', 'Panel edit');
    P.innerHTML = '<div class="edtab"><button data-t="isi">Isi</button><button data-t="tampil">Tampilan</button><button data-t="cad">Cadangan</button><button class="x" aria-label="Tutup">×</button></div><div id="edBody"></div><footer><button type="button">Terapkan &amp; muat ulang</button></footer>';
    document.body.appendChild(P); body = P.querySelector('#edBody');
    [].forEach.call(P.querySelectorAll('.edtab button[data-t]'), function (x) { x.onclick = function () { tab(x.dataset.t); }; });
    P.querySelector('.x').onclick = close; P.querySelector('footer button').onclick = function () { dirty = true; close(); };
    b.onclick = function () { P.hidden = false; tab(cur); startStudio(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !P.hidden) close(); });
    try { var sy = sessionStorage.getItem('hasib.sy'); if (sy) { sessionStorage.removeItem('hasib.sy'); setTimeout(function () { scrollTo(0, +sy); }, 700); } } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
