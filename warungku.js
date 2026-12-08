/* ===== WARUNGKU - warungku.js =====
   Data menu + foto disimpan di localStorage browser.
   Admin menambah/mengganti foto -> Pengguna & Kasir (di browser yang sama) ikut berubah.
   Untuk foto permanen tanpa upload: taruh file di folder images/ lalu isi "img" di DEFAULT_MENU,
   contoh  img: 'images/nasi-goreng.jpg'
*/
(function () {
  var KEY = 'warungku_menu_v1';
  var DEFAULT_MENU = [
    { id: 'nasi-goreng', nama: 'Nasi Goreng', harga: 15000, stok: 40, ket: 'Telur, ayam suwir', emoji: '🍛', img: '' },
    { id: 'mie-ayam', nama: 'Mie Ayam', harga: 12000, stok: 32, ket: 'Bakso, pangsit', emoji: '🍜', img: '' },
    { id: 'ayam-geprek', nama: 'Ayam Geprek', harga: 18000, stok: 25, ket: 'Sambal level 1-5', emoji: '🍗', img: '' },
    { id: 'soto', nama: 'Soto Ayam', harga: 14000, stok: 20, ket: 'Nasi terpisah', emoji: '🍲', img: '' },
    { id: 'es-teh', nama: 'Es Teh Manis', harga: 5000, stok: 60, ket: 'Dingin', emoji: '🧋', img: '' }
  ];

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(d) && d.length) return d;
    } catch (e) {}
    return DEFAULT_MENU.map(function (x) { return Object.assign({}, x); });
  }
  function save(menu) {
    try { localStorage.setItem(KEY, JSON.stringify(menu)); return true; }
    catch (e) { alert('Penyimpanan browser penuh. Hapus beberapa foto atau pakai ukuran lebih kecil.'); return false; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rp(n) { return 'Rp' + Number(n).toLocaleString('id-ID'); }
  function media(it) {
    return it.img ? '<img src="' + it.img + '" alt="' + esc(it.nama) + '">' : it.emoji || '🍽️';
  }

  /* Ubah foto jadi JPEG maks 500px supaya hemat penyimpanan */
  function resizeImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 500, r = Math.min(1, max / Math.max(im.width, im.height));
        var c = document.createElement('canvas');
        c.width = Math.round(im.width * r);
        c.height = Math.round(im.height * r);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8));
      };
      im.onerror = function () { alert('File bukan gambar yang valid.'); };
      im.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  var menu = load();

  function render() {
    document.querySelectorAll('[data-menu="grid"]').forEach(function (el) {
      var href = el.getAttribute('data-href') || '#';
      el.innerHTML = menu.map(function (it) {
        return '<div class="product"><div class="pic">' + media(it) + '</div><h4>' + esc(it.nama) +
          '</h4><p class="price">' + rp(it.harga) + '</p><a class="add" href="' + href + '">+ Tambah</a></div>';
      }).join('');
    });

    document.querySelectorAll('[data-menu="list"]').forEach(function (el) {
      var href = el.getAttribute('data-href') || '#';
      el.innerHTML = menu.map(function (it) {
        return '<div class="card"><div class="row"><div class="thumb">' + media(it) + '</div><div class="info"><b>' +
          esc(it.nama) + '</b><small>' + esc(it.ket || '') + '</small></div><div><div class="amount">' + rp(it.harga) +
          '</div><a href="' + href + '" style="font-size:12px;color:var(--accent);font-weight:600">+ Tambah</a></div></div></div>';
      }).join('');
    });

    document.querySelectorAll('[data-menu="admin"]').forEach(function (el) {
      el.innerHTML = menu.map(function (it) {
        return '<div class="card"><div class="row"><div class="thumb">' + media(it) + '</div><div class="info"><b>' +
          esc(it.nama) + '</b><small>' + rp(it.harga) + ' · Stok ' + it.stok + '</small></div>' +
          '<div class="actions"><label class="mini">📷 Foto<input type="file" accept="image/*" hidden data-foto="' + esc(it.id) + '"></label>' +
          '<button type="button" class="mini del" data-hapus="' + esc(it.id) + '">Hapus</button></div></div></div>';
      }).join('');
    });

    document.querySelectorAll('[data-thumb]').forEach(function (el) {
      var id = el.getAttribute('data-thumb');
      var it = menu.filter(function (m) { return m.id === id; })[0];
      if (it) el.innerHTML = media(it);
    });

    document.querySelectorAll('[data-menu-count]').forEach(function (el) { el.textContent = menu.length; });
  }

  /* ---- Fitur admin ---- */
  var form = document.getElementById('formMenu');
  if (form) {
    var fFoto = document.getElementById('fFoto');
    var prev = document.getElementById('fPreview');
    var fotoBaru = '';

    fFoto.addEventListener('change', function () {
      if (!fFoto.files[0]) return;
      resizeImage(fFoto.files[0], function (data) {
        fotoBaru = data;
        prev.innerHTML = '<img src="' + data + '" alt="Pratinjau">';
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nama = document.getElementById('fNama').value.trim();
      var harga = parseInt(document.getElementById('fHarga').value, 10);
      if (!nama || !(harga > 0)) { alert('Isi nama menu dan harga dengan benar.'); return; }
      var id = nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'menu';
      if (menu.some(function (m) { return m.id === id; })) id += '-' + Date.now();
      menu.push({ id: id, nama: nama, harga: harga, stok: 0, ket: '', emoji: '🍽️', img: fotoBaru });
      if (!save(menu)) { menu.pop(); return; }
      form.reset(); fotoBaru = '';
      prev.innerHTML = '📷 Ketuk untuk pilih foto';
      render();
    });

    document.addEventListener('change', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-foto');
      if (!id || !e.target.files[0]) return;
      resizeImage(e.target.files[0], function (data) {
        var it = menu.filter(function (m) { return m.id === id; })[0];
        var lama = it.img; it.img = data;
        if (save(menu)) render(); else it.img = lama;
      });
    });

    document.addEventListener('click', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-hapus');
      if (!id) return;
      if (!confirm('Hapus menu ini?')) return;
      menu = menu.filter(function (m) { return m.id !== id; });
      save(menu); render();
    });
  }

  render();
})();