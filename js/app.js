/* IBU WAR STITCH — katalog interaksi (tanpa pemesanan) */
(function () {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  function param(key) {
    const fromSearch = new URLSearchParams(location.search).get(key);
    if (fromSearch) return fromSearch;
    return new URLSearchParams(location.hash.replace(/^#/, '')).get(key);
  }

  let toastTimer;
  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function closeAll() {
    $$('.overlay').forEach(el => el.classList.remove('show'));
    $$('.search-panel,.modal,.lightbox').forEach(el => el.classList.remove('open'));
    document.body.style.overflow = '';
  }

  /* ---------- Opsi tampil ---------- */
  function swatchHTML(colors) {
    return colors.map((c, i) => {
      const col = IWS.colors[c] || { name: c, hex: '#ccc' };
      return `<button type="button" class="swatch ${i === 0 ? 'active' : ''}" data-color="${c}" title="${col.name}" aria-label="${col.name}" style="background:${col.hex}"></button>`;
    }).join('');
  }
  /* ---------- Kartu produk ---------- */
  function productCard(p) {
    return `
    <article class="product-card reveal" data-id="${p.id}">
      <div class="product-media">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-tag">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <h3 class="product-name">${p.name}</h3>
        ${p.short ? `<p class="product-desc">${p.short}</p>` : ''}
        <div class="option-label">Pilihan Warna</div>
        <div class="swatches">${swatchHTML(p.colors)}</div>
        <div class="product-actions">
          <a class="btn btn-outline btn-sm" href="produk.html#id=${p.id}">Lihat Detail</a>
        </div>
      </div>
    </article>`;
  }

  function renderProducts() {
    const grid = $('[data-product-grid]');
    if (!grid) return;
    const products = IWS.allProducts().filter(p => p.collection === grid.dataset.productGrid);
    grid.innerHTML = products.map(productCard).join('');

    const chips = $$('[data-filter]');
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.filter;
      $$('.product-card', grid).forEach(card => {
        const p = IWS.find(card.dataset.id);
        card.style.display = (f === 'all' || p.category === f) ? '' : 'none';
      });
    }));
  }

  function renderFeatured() {
    const grid = $('[data-featured-grid]');
    if (!grid) return;
    grid.innerHTML = (grid.dataset.featuredGrid || '').split(',')
      .map(id => IWS.find(id)).filter(Boolean).map(productCard).join('');
  }

  function familyCard(p) {
    return `
    <article class="family-card reveal" data-id="${p.id}">
      <div class="family-card-media">
        <img src="${p.image}" alt="${p.name} — keluarga lengkap mengenakan busana Melayu" loading="lazy">
        ${p.badge ? `<span class="product-tag">${p.badge}</span>` : ''}
      </div>
      <div class="family-card-body">
        <div class="family-card-head">
          <div>
            <div class="product-cat">${p.category}</div>
            <h3>${p.name}</h3>
          </div>
        </div>
        <p class="product-desc">${p.description}</p>
        <ul class="includes">${p.includes.map(i => `<li>${i}</li>`).join('')}</ul>
        <div>
          <div class="option-label">Pilihan Warna</div>
          <div class="swatches">${swatchHTML(p.colors)}</div>
          <div class="color-note">${p.colors.map(c => IWS.colors[c]?.name).filter(Boolean).join(' · ')}</div>
        </div>
        <div class="family-actions">
          <a class="btn btn-primary btn-sm" href="produk.html#id=${p.id}">Lihat Koleksi</a>
        </div>
      </div>
    </article>`;
  }
  function renderFamily() {
    const grid = $('[data-family-grid]');
    if (grid) grid.innerHTML = IWS.family.map(familyCard).join('');
  }

  /* ---------- Detail produk (tampilan saja) ---------- */
  function renderDetail() {
    const root = $('[data-detail]');
    if (!root) return;
    const p = IWS.find(param('id')) || IWS.products[0];
    document.title = p.name + ' — Ibu War Stitch';

    root.innerHTML = `
      <a class="back-link" href="${p.collection === 'pria' ? 'pria.html' : p.collection === 'wanita' ? 'wanita.html' : p.collection === 'seragam' ? 'seragam.html' : 'melayu.html'}">← Kembali ke koleksi</a>
      <div class="detail-wrap">
        <div>
          <div class="gallery-main ${p.collection === 'melayu' ? 'melayu-full' : ''}"><img id="main-image" src="${p.gallery[0]}" alt="${p.name}"></div>
          <div class="gallery-thumbs">
            ${p.gallery.map((g, i) => `<button type="button" class="gallery-thumb ${i === 0 ? 'active' : ''} ${p.collection === 'melayu' ? 'melayu-full' : ''}" data-img="${g}"><img src="${g}" alt="Tampilan ${i + 1}"></button>`).join('')}
          </div>
          <div class="detail-meta">
            <div><span>Bahan</span><strong>${p.material}</strong></div>
            <div><span>Detail Jahitan</span><strong>${p.stitching}</strong></div>
          </div>
        </div>
        <div class="detail-info">
          <div class="product-cat">${p.category}</div>
          <h1>${p.name}</h1>
          <p class="detail-desc">${p.description}</p>
          ${p.note ? `<p class="muted" style="font-size:12px">${p.note}</p>` : ''}

          <div class="detail-block">
            <div class="option-label">Pilihan Warna</div>
            <div class="swatches">${swatchHTML(p.colors)}</div>
            <div class="color-note">${p.colors.map(c => IWS.colors[c]?.name).filter(Boolean).join(' · ')}</div>
          </div>
        </div>
      </div>`;

    $$('.gallery-thumb', root).forEach(thumb => thumb.addEventListener('click', () => {
      $$('.gallery-thumb', root).forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      $('#main-image', root).src = thumb.dataset.img;
    }));
  }

  /* ---------- Galeri ---------- */
  function renderGallery() {
    const grid = $('[data-gallery]');
    if (!grid) return;
    grid.innerHTML = IWS.gallery.map(g => `
      <figure class="gallery-item reveal" data-type="${g.type}">
        <div class="gallery-item-media"><img src="${g.image}" alt="${g.title}" loading="lazy"></div>
        <figcaption>${g.title}</figcaption>
      </figure>`).join('');

    const chips = $$('[data-gallery-filter]');
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.galleryFilter;
      $$('.gallery-item', grid).forEach(item => {
        item.style.display = (f === 'all' || item.dataset.type === f) ? '' : 'none';
      });
    }));

    $$('.gallery-item', grid).forEach(item => item.addEventListener('click', () => {
      $('#lightbox-img').src = $('img', item).src;
      $('#lightbox').classList.add('open');
      document.body.style.overflow = 'hidden';
    }));
  }

  /* ---------- Kontak ---------- */
  function initContact() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const msg = `Halo Ibu War Stitch,\n\nNama: ${d.get('nama')}\nPesan: ${d.get('pesan')}\n\nMohon balas pesan saya. Terima kasih.`;
      window.open(IWS.waLink(msg), '_blank', 'noopener');
      toast('Pertanyaan siap dikirim via WhatsApp');
      form.reset();
    });
  }

  /* ---------- Pencarian ---------- */
  function initSearch() {
    const panel = $('#search-panel');
    const input = $('#search-input');
    if (!panel || !input) return;

    input.addEventListener('input', () => {
      const q = input.value.trim();
      const box = $('#search-results');
      if (!q) { box.innerHTML = '<p class="search-empty">Mulai ketik untuk mencari koleksi.</p>'; return; }
      const found = IWS.allProducts().filter(p =>
        (p.name + p.category + p.description).toLowerCase().includes(q.toLowerCase()));
      box.innerHTML = found.length
        ? found.slice(0, 8).map(p => `
            <a class="search-result" href="produk.html#id=${p.id}">
              <img src="${p.image}" alt="">
              <span><strong>${p.name}</strong><small>${p.category}</small></span>
            </a>`).join('')
        : '<p class="search-empty">Produk tidak ditemukan. Coba kata kunci lain.</p>';
    });

    $('#search-open').addEventListener('click', () => {
      panel.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => input.focus(), 120);
    });
    $('#search-close').addEventListener('click', closeAll);
  }

  /* ---------- Klik global ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target;

    if (t.closest('#search-close') || t.closest('#lightbox-close') || t === $('#lightbox')) {
      closeAll();
    }
    const burger = t.closest('.hamburger');
    if (burger) {
      const menu = $('.mobile-menu');
      menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', menu.classList.contains('open') ? 'true' : 'false');
    }
    if (t.closest('.mobile-menu a')) {
      $('.mobile-menu').classList.remove('open');
      $('.hamburger')?.setAttribute('aria-expanded', 'false');
    }

    const swatch = t.closest('.swatch');
    if (swatch) {
      e.preventDefault();
      $$('.swatch', swatch.parentElement).forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
    }
  });

  /* ---------- Init ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    els.forEach(el => io.observe(el));
  }
  function initActiveNav() {
    const page = document.body.dataset.page;
    if (!page) return;
    $$(`.nav-links a[data-nav="${page}"], .mobile-menu a[data-nav="${page}"]`).forEach(a => a.classList.add('active'));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });

  document.addEventListener('DOMContentLoaded', () => {
    initActiveNav();
    initSearch();
    renderProducts();
    renderFeatured();
    renderFamily();
    renderDetail();
    renderGallery();
    initContact();
    initReveal();
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', closeAll));
    window.addEventListener('hashchange', () => { renderDetail(); initReveal(); });
  });
})();
