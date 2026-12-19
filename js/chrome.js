/* IBU WAR STITCH — header, footer, dan overlay bersama (katalog saja) */
(function () {
  const iconSearch = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';

  const nav = [
    ['home', 'Beranda', 'index.html'],
    ['pria', 'Fashion Pria', 'pria.html'],
    ['wanita', 'Fashion Wanita', 'wanita.html'],
    ['melayu', 'Keluarga Melayu', 'melayu.html'],
    ['seragam', 'Seragam', 'seragam.html'],
    ['custom', 'Jahit Custom', 'jahit-custom.html'],
    ['gallery', 'Galeri', 'gallery.html'],
    ['tentang', 'Tentang Kami', 'tentang.html'],
    ['kontak', 'Kontak', 'kontak.html']
  ];

  const header = `
  <header class="site-header">
    <div class="container navbar">
      <a class="logo" href="index.html" aria-label="IBU WAR STITCH — Beranda">
        <img class="logo-img" src="assets/images/logo-transparent.png" alt="Logo IBU WAR STITCH">
        <span class="logo-text"><span class="logo-top">IBU WAR</span><span class="logo-main">STITCH</span></span>
      </a>
      <nav class="nav-links" aria-label="Menu utama">
        ${nav.map(([key, label, href]) => `<a href="${href}" data-nav="${key}">${label}</a>`).join('')}
      </nav>
      <div class="nav-actions">
        <button class="icon-btn" id="search-open" aria-label="Cari produk">${iconSearch}</button>
        <button class="hamburger" aria-label="Buka menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
    </div>
    <nav class="mobile-menu" aria-label="Menu seluler">
      ${nav.map(([key, label, href]) => `<a href="${href}" data-nav="${key}">${label}</a>`).join('')}
      <a href="keranjang.html">Keranjang Belanja</a>
    </nav>
  </header>`;

  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="logo" href="index.html">
            <img class="logo-img" src="assets/images/logo-transparent.png" alt="Logo IBU WAR STITCH">
            <span class="logo-text"><span class="logo-top">IBU WAR</span><span class="logo-main">STITCH</span></span>
          </a>
          <p>Katalog fashion modern yang menampilkan koleksi pria, wanita, dan busana Melayu keluarga dengan sentuhan elegan.</p>
          <p style="font-family:var(--serif);font-style:italic;font-size:15px;color:var(--beige)">Gayamu, Jahitan Kami.</p>
        </div>
        <div class="footer-col">
          <h4>Navigasi</h4>
          <ul>
            ${nav.map(([, label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}
            <li><a href="keranjang.html">Keranjang Belanja</a></li>
            <li><a href="dashboard.html">Akun Saya</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Hubungi Kami</h4>
          <ul>
            <li><a data-iws-wa-link href="#">WhatsApp · <span data-iws-wa-text></span></a></li>
            <li><a data-iws-ig-link href="#">Instagram · <span data-iws-ig-text></span></a></li>
            <li><a data-iws-email-link href="#"><span data-iws-email-text></span></a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Alamat & Jam</h4>
          <p style="font-size:13px;line-height:1.8" data-iws-address></p>
          <p style="font-size:13px;line-height:1.8" data-iws-hours></p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} IBU WAR STITCH. Seluruh hak dilindungi.</span>
        <span class="footer-tagline">Setiap Jahitan Menceritakan Kisah.</span>
      </div>
    </div>
  </footer>`;

  const overlays = `
  <div class="search-panel" id="search-panel" aria-label="Pencarian">
    <div class="search-inner">
      <div class="search-field">
        <button class="icon-btn" id="search-close" aria-label="Tutup pencarian">✕</button>
        <input id="search-input" placeholder="Cari gamis, kebaya, seragam, baju Melayu..." autocomplete="off">
      </div>
      <div class="search-results" id="search-results"><p class="search-empty">Mulai ketik untuk mencari koleksi.</p></div>
    </div>
  </div>

  <div class="lightbox" id="lightbox">
    <button id="lightbox-close" aria-label="Tutup">✕</button>
    <img id="lightbox-img" alt="Foto fashion">
  </div>

  <div class="toast" id="toast"></div>`;

  /* Latar polos diambil sebagai warna netral lembut dari foto itu sendiri.
     Bukan blur, bukan gambar lain — hanya solid color agar ruang kosong
     di sekitar foto contain terasa disengaja dan tetap elegan. */
  const matFrames = '.product-media,.family-card-media,.gallery-item-media,.gallery-main,.gallery-thumb,.search-result';

  function applyPhotoMat(root) {
    (root || document).querySelectorAll(matFrames).forEach(frame => {
      const img = frame.querySelector('img');
      if (!img || img.dataset.matReady) return;

      const paint = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 10;
          canvas.height = 10;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, 10, 10);
          const data = ctx.getImageData(0, 0, 10, 10).data;
          let r = 0, g = 0, b = 0, n = 0;
          for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
              if (x > 1 && x < 8 && y > 1 && y < 8) continue;
              const k = (y * 10 + x) * 4;
              r += data[k]; g += data[k + 1]; b += data[k + 2]; n++;
            }
          }
          r /= n; g /= n; b /= n;
          const lum = .299 * r + .587 * g + .114 * b;
          const channels = [r, g, b];
          const neutral = [247, 246, 243];
          const mat = neutral.map((base, i) => Math.max(0, Math.min(255,
            Math.round(base + (channels[i] - lum) * .12))));
          frame.style.setProperty('--mat', `rgb(${mat.join(',')})`);
          img.dataset.matReady = '1';
        } catch (e) {
          img.dataset.matReady = 'skip';
        }
      };

      if (img.complete && img.naturalWidth) paint();
      else img.addEventListener('load', paint, { once: true });
    });
  }

  window.IWS = window.IWS || {};
  window.IWS.applyPhotoMat = applyPhotoMat;

  document.addEventListener('DOMContentLoaded', () => {
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if (h) h.innerHTML = header;
    if (f) f.innerHTML = footer;
    document.body.insertAdjacentHTML('beforeend', overlays);

    const fill = (selector, value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
    const waNumber = IWS.whatsapp.replace(/^62/, '0').replace(/(\d{4})(\d{4})(\d{4,})/, '$1-$2-$3');
    fill('[data-iws-wa-text]', waNumber);
    fill('[data-iws-ig-text]', IWS.instagram.split('/').filter(Boolean).pop());
    fill('[data-iws-email-text]', IWS.email);
    fill('[data-iws-address]', IWS.address);
    fill('[data-iws-hours]', IWS.hours);
    document.querySelectorAll('[data-iws-wa-link]').forEach(a => { a.href = 'https://wa.me/' + IWS.whatsapp; });
    document.querySelectorAll('[data-iws-ig-link]').forEach(a => { a.href = IWS.instagram; });
    document.querySelectorAll('[data-iws-email-link]').forEach(a => { a.href = 'mailto:' + IWS.email; });

    applyPhotoMat(document);
    new MutationObserver(mutations => {
      mutations.forEach(m => {
        if (m.type === 'attributes' && m.target.tagName === 'IMG') delete m.target.dataset.matReady;
      });
      requestAnimationFrame(() => applyPhotoMat(document));
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  });
})();
