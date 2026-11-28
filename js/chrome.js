/* IBU WAR STITCH — header, footer, dan overlay bersama (katalog saja) */
(function () {
  const iconSearch = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';

  const nav = [
    ['home', 'Beranda', 'index.html'],
    ['pria', 'Fashion Pria', 'pria.html'],
    ['wanita', 'Fashion Wanita', 'wanita.html'],
    ['melayu', 'Keluarga Melayu', 'melayu.html'],
    ['seragam', 'Seragam', 'seragam.html'],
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
        <button class="hamburger" aria-label="Buka menu"><span></span><span></span><span></span></button>
      </div>
    </div>
    <nav class="mobile-menu" aria-label="Menu seluler">
      ${nav.map(([key, label, href]) => `<a href="${href}" data-nav="${key}">${label}</a>`).join('')}
      <a href="gallery.html">Galeri Fashion</a>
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
            <li><a href="gallery.html">Galeri Fashion</a></li>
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

  /* Setiap foto tampil utuh: latar belakang lembut diambil dari foto itu sendiri,
     sehingga tidak ada ruang kosong di sekitar gambar. */
  function applyPhotoFit(root) {
    const frames = '.product-media,.family-card-media,.gallery-main,.gallery-thumb,.gallery-item,.cat-card,.hero-media,.family-hero-media,.about-split > div:first-child';
    (root || document).querySelectorAll(frames).forEach(frame => {
      const img = frame.querySelector('img');
      const src = img && (img.currentSrc || img.src);
      if (src) frame.style.setProperty('--photo', `url("${src}")`);
    });
  }
  window.IWS = window.IWS || {};
  window.IWS.applyPhotoFit = applyPhotoFit;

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

    applyPhotoFit(document);
    new MutationObserver(() => requestAnimationFrame(() => applyPhotoFit(document)))
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  });
})();
