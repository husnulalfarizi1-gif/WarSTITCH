/* IBU WAR STITCH — lapisan e-commerce, akun, dan dashboard.
   Modul ini diload setelah data.js, chrome.js, app.js dan config.js.
   Jika Supabase belum dikonfigurasi, sebagian alur memakai penyimpanan lokal
   agar UI tetap dapat diuji; semua aksi akan otomatis memakai Supabase
   begitu URL dan anon key diisi di js/config.js. */

const CFG = window.IWS_CONFIG || {};
const CAT = (typeof IWS !== 'undefined') ? IWS : (window.IWS || {});
const SUPABASE_URL = CFG.supabaseUrl || '';
const SUPABASE_KEY = CFG.supabaseAnonKey || '';
const ADMIN_EMAIL = CFG.adminEmail || 'husnulalfarizi1@gmail.com';

const CART_KEY = 'iws_cart_v1';
const LOCAL_ORDERS_KEY = 'iws_orders_v1';
const LOCAL_CUSTOM_KEY = 'iws_custom_orders_v1';
const LOCAL_PROFILE_KEY = 'iws_profile_v1';

/* Nilai tersimpan di database (sesuai CHECK constraint supabase/schema.sql)
   dan label tampilan Bahasa Indonesia. */
const ORDER_STATUS_VALUES = [
  ['diterima', 'Pesanan diterima'],
  ['menunggu konfirmasi admin', 'Menunggu konfirmasi admin'],
  ['menunggu pembayaran', 'Menunggu pembayaran'],
  ['sedang dijahit', 'Sedang dijahit'],
  ['finishing', 'Proses finishing'],
  ['siap diambil/dikirim', 'Siap diambil atau dikirim'],
  ['selesai', 'Pesanan selesai']
];
const PAYMENT_STATUS_VALUES = [
  ['belum dibayar', 'Belum dibayar'],
  ['menunggu verifikasi', 'Menunggu verifikasi'],
  ['DP dibayar', 'DP dibayar'],
  ['lunas', 'Lunas'],
  ['ditolak', 'Ditolak']
];
const PAYMENT_METHOD_VALUES = [
  ['transfer bank', 'Transfer bank'],
  ['QRIS', 'QRIS'],
  ['langsung di toko', 'Pembayaran langsung di toko']
];
const PAYMENT_OPTION_VALUES = [
  ['penuh', 'Pembayaran penuh'],
  ['DP', 'Uang muka (DP 50%)']
];
const labelOf = (pairs, value) => pairs.find(p => p[0] === value)?.[1] || value;
const optionsOf = (pairs, selected) => pairs.map(([v, l]) => `<option value="${esc(v)}" ${v === selected ? 'selected' : ''}>${esc(l)}</option>`).join('');

const money = CAT.formatPrice || ((n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID'));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let supabase = null;
let dbReady = false;
let waNumber = CFG.whatsappNumber || CAT.whatsapp || '6281234567890';

const state = {
  user: null,
  profile: null,
  role: 'guest',
  cart: [],
  ready: false
};

/* ------------------------------------------------------------------ */
/* Utilitas                                                            */
/* ------------------------------------------------------------------ */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function toast(message) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

function findProduct(id) {
  if (!id) return null;
  return CAT.find?.(id) || (CAT.allProducts?.() || []).find(p => p.id === id) || null;
}

function colorLabel(key) {
  const c = CAT.colors?.[key];
  return c ? c.name : key;
}

function colorHex(key) {
  return CAT.colors?.[key]?.hex || '#D8C3A5';
}

function orderNumber(prefix = 'WS') {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefix}-${ymd}-${rand}`;
}

function waUrl(message) {
  return 'https://wa.me/' + String(waNumber).replace(/\D/g, '') + '?text=' + encodeURIComponent(message);
}

/* Admin hanya boleh diakses oleh email pemilik DAN role 'admin' dari database.
   Pemeriksaan email juga dipakai RLS di supabase/schema.sql ( fungsi is_admin() ). */
function isAdmin() {
  return !!(dbReady && state.user && state.profile &&
    state.profile.role === 'admin' &&
    String(state.user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

function safeFileName(name) {
  return String(name || 'foto').replace(/[^\w.\-]/g, '_').slice(-120);
}

function storagePathFromUrl(url, bucket) {
  if (!url) return '';
  const marker = `/storage/v1/object/public/${bucket}/`;
  const i = String(url).indexOf(marker);
  return i === -1 ? '' : decodeURIComponent(String(url).slice(i + marker.length).split('?')[0]);
}

async function uploadImage(file, bucket, folder = 'admin') {
  if (!file || !file.name) throw new Error('Pilih foto terlebih dahulu');
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5 MB');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safeFileName(file.name)}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

function orderMessage(o) {
  return [
    'Halo Ibu War Stitch, saya ingin mengonfirmasi pesanan.',
    '',
    'Nomor pesanan: ' + (o.order_number || '-'),
    'Nama pelanggan: ' + (o.customer_name || '-'),
    'Jenis pakaian: ' + (o.garment || o.items_summary || '-'),
    'Jumlah: ' + (o.qty || '-'),
    'Ukuran: ' + (o.size || '-'),
    'Total harga: ' + money(o.total || 0),
    '',
    'Mohon informasi lebih lanjut mengenai pesanan saya.'
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Supabase + sesi                                                     */
/* ------------------------------------------------------------------ */
async function initSupabase() {
  if (dbReady) return true;
  const ok = SUPABASE_URL && SUPABASE_KEY &&
    !SUPABASE_URL.includes('YOUR_PROJECT') && !SUPABASE_KEY.includes('YOUR_');
  if (!ok) return false;
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
    if (!window.supabase || !window.supabase.createClient) return false;
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    dbReady = true;
    return true;
  } catch (err) {
    console.warn('Supabase tidak dapat dimuat:', err);
    return false;
  }
}

async function loadSettings() {
  if (!dbReady) return;
  const { data } = await supabase.from('settings').select('key,value');
  (data || []).forEach(row => {
    if (row.key === 'whatsapp_number' && row.value) waNumber = String(row.value).replace(/\D/g, '');
  });
}

async function refreshSession() {
  if (!dbReady) {
    /* Tanpa Supabase tidak ada sesi asli, jadi tidak boleh ada akses admin. */
    state.user = null;
    state.role = 'guest';
    applyAuthUI();
    return;
  }
  const { data } = await supabase.auth.getSession();
  state.user = data?.session?.user || null;
  if (state.user) {
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', state.user.id).maybeSingle();
    /* Role bersumber dari tabel profiles (RLS), bukan dari email sembarangan. */
    state.profile = prof || {
      id: state.user.id,
      full_name: state.user.user_metadata?.full_name || '',
      phone: state.user.user_metadata?.phone || '',
      email: state.user.email,
      role: 'customer'
    };
    state.role = state.profile.role === 'admin' ? 'admin' : 'customer';
    await loadCartFromDb();
  } else {
    state.profile = null;
    state.role = 'guest';
  }
  applyAuthUI();
}

function applyAuthUI() {
  const nav = $('.nav-actions');
  if (nav && !$('#pro-auth-link')) {
    const link = document.createElement('a');
    link.id = 'pro-auth-link';
    link.className = 'btn btn-outline btn-sm auth-top';
    link.href = state.user ? (isAdmin() ? 'admin.html' : 'dashboard.html') : 'login.html';
    link.textContent = state.user ? (isAdmin() ? 'Dashboard Admin' : 'Akun Saya') : 'Masuk';
    nav.appendChild(link);
  } else if ($('#pro-auth-link')) {
    const link = $('#pro-auth-link');
    link.href = state.user ? (isAdmin() ? 'admin.html' : 'dashboard.html') : 'login.html';
    link.textContent = state.user ? (isAdmin() ? 'Dashboard Admin' : 'Akun Saya') : 'Masuk';
  }
  const mobile = $('.mobile-menu');
  if (mobile && !$('[data-pro-mobile]', mobile)) {
    mobile.insertAdjacentHTML('beforeend', `
      <a href="keranjang.html" data-nav="cart" data-pro-mobile>Keranjang</a>
      <a href="jahit-custom.html" data-nav="custom" data-pro-mobile>Jahit Custom</a>
      <a href="${isAdmin() ? 'admin.html' : state.user ? 'dashboard.html' : 'login.html'}" data-nav="account" data-pro-account>${isAdmin() ? 'Dashboard Admin' : state.user ? 'Akun Saya' : 'Masuk'}</a>`);
  }
  if ($('[data-pro-account]')) {
    $('[data-pro-account]').href = isAdmin() ? 'admin.html' : state.user ? 'dashboard.html' : 'login.html';
    $('[data-pro-account]').textContent = isAdmin() ? 'Dashboard Admin' : state.user ? 'Akun Saya' : 'Masuk';
  }
  updateCartBadge();
}

/* ------------------------------------------------------------------ */
/* Keranjang                                                           */
/* ------------------------------------------------------------------ */
function loadLocalCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
}
function saveLocalCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  updateCartBadge();
}
function cartKey(i) { return `${i.id}|${i.size || ''}|${i.color || ''}`; }
function cartCount() { return state.cart.reduce((n, i) => n + (Number(i.qty) || 0), 0); }
function cartTotal() { return state.cart.reduce((n, i) => n + (Number(i.price) || 0) * (Number(i.qty) || 0), 0); }

function updateCartBadge() {
  let badge = $('.cart-count');
  if (!badge) {
    const actions = $('.nav-actions');
    if (actions && !$('.cart-icon')) {
      const a = document.createElement('a');
      a.className = 'icon-btn cart-icon';
      a.href = 'keranjang.html';
      a.setAttribute('aria-label', 'Keranjang belanja');
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="cart-count">0</span>';
      actions.insertBefore(a, $('#pro-auth-link'));
      badge = $('.cart-count');
    }
  }
  if (badge) badge.textContent = cartCount();
}

function addToCart(item, qty = 1) {
  const entry = { id: item.id, name: item.name, image: item.image, price: Number(item.price) || 0, size: item.size || 'S', color: item.color || 'cream', qty: Number(qty) || 1 };
  const found = state.cart.find(i => cartKey(i) === cartKey(entry));
  if (found) found.qty += entry.qty;
  else state.cart.push(entry);
  saveLocalCart();
  syncCartToDb();
  toast('Produk ditambahkan ke keranjang');
}

async function ensureCartId() {
  if (!dbReady || !state.user) return null;
  const { data } = await supabase.from('carts').select('id').eq('user_id', state.user.id).maybeSingle();
  if (data?.id) return data.id;
  const { data: inserted, error } = await supabase.from('carts').insert({ user_id: state.user.id }).select('id').single();
  if (error) { console.warn('Gagal membuat keranjang:', error.message); return null; }
  return inserted?.id || null;
}

async function syncCartToDb() {
  const cartId = await ensureCartId();
  if (!cartId) return;
  await supabase.from('cart_items').delete().eq('cart_id', cartId);
  if (!state.cart.length) return;
  const rows = state.cart.map(i => ({
    cart_id: cartId, product_id: i.id, name: i.name, image: i.image,
    price: i.price, size: i.size, color: i.color, qty: i.qty
  }));
  const { error } = await supabase.from('cart_items').insert(rows);
  if (error) console.warn('Gagal menyinkronkan keranjang:', error.message);
}

async function loadCartFromDb() {
  if (!dbReady || !state.user) return;
  const { data: cart } = await supabase.from('carts').select('id').eq('user_id', state.user.id).maybeSingle();
  if (!cart) return;
  const { data: items } = await supabase.from('cart_items').select('*').eq('cart_id', cart.id);
  if (!items) return;
  state.cart = items.map(i => ({
    id: i.product_id, name: i.name, image: i.image, price: Number(i.price) || 0,
    size: i.size || 'S', color: i.color || 'cream', qty: Number(i.qty) || 1
  }));
  saveLocalCart();
}

/* ------------------------------------------------------------------ */
/* Augmentasi katalog & detail produk                                  */
/* ------------------------------------------------------------------ */
function augmentProductCards() {
  $$('.product-card').forEach(card => {
    if (card.dataset.proReady) return;
    const p = findProduct(card.dataset.id);
    if (!p || !p.price) return;
    const body = $('.product-body', card);
    if (body && !$('.product-price', body)) {
      const price = document.createElement('div');
      price.className = 'product-price';
      price.textContent = money(p.price);
      const cat = $('.product-cat', body);
      if (cat) cat.after(price);
      else body.prepend(price);
    }
    const actions = $('.product-actions', card);
    if (actions && !$('[data-pro-add]', actions)) {
      actions.insertAdjacentHTML('beforeend', `
        <button type="button" class="btn btn-primary btn-sm" data-pro-add="${esc(p.id)}">Keranjang</button>
        <button type="button" class="btn btn-outline btn-sm" data-pro-buy="${esc(p.id)}">Beli Sekarang</button>`);
    }
    card.dataset.proReady = '1';
  });
}

function augmentFamilyCards() {
  $$('.family-card').forEach(card => {
    if (card.dataset.proReady) return;
    const p = findProduct(card.dataset.id);
    if (!p) return;
    const body = $('.family-card-body', card);
    const actions = $('.family-actions', body);
    if (body && !$('.product-price', body)) {
      const price = document.createElement('div');
      price.className = 'product-price';
      price.textContent = money(p.price || p.pricePackage || 0);
      const head = $('.family-card-head', body);
      if (head) head.after(price);
    }
    if (actions && !$('[data-pro-add]', actions)) {
      actions.insertAdjacentHTML('beforeend', `
        <button type="button" class="btn btn-primary btn-sm" data-pro-add="${esc(p.id)}">Keranjang</button>`);
    }
    card.dataset.proReady = '1';
  });
}

function currentDetailId() {
  const fromHash = new URLSearchParams(location.hash.replace(/^#/, '')).get('id');
  const fromSearch = new URLSearchParams(location.search).get('id');
  return fromHash || fromSearch || (CAT.products?.[0]?.id);
}

function augmentDetail() {
  const root = $('[data-detail]');
  if (!root) return;
  const p = findProduct(currentDetailId());
  const info = $('.detail-info', root);
  if (!p || !info || $('.pro-options', info)) return;

  const sizes = (p.sizes && p.sizes.length ? p.sizes : ['S', 'M', 'L', 'XL', 'XXL']);
  const colors = p.colors && p.colors.length ? p.colors : ['cream'];
  const sizeOpts = sizes.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  const colorOpts = colors.map(c => `<option value="${esc(c)}">${esc(colorLabel(c))}</option>`).join('');
  const stok = p.stock ?? 24;

  info.insertAdjacentHTML('beforeend', `
    <div class="pro-price">${money(p.price || 0)}</div>
    <div class="pro-stock">Stok: <strong>${stok} pcs tersedia</strong> · Estimasi pengerjaan 3–5 hari kerja</div>
    <div class="pro-options">
      <label>Ukuran<select id="pro-size">${sizeOpts}</select></label>
      <label>Warna<select id="pro-color">${colorOpts}</select></label>
      <label>Jumlah<input id="pro-qty" type="number" min="1" max="${stok}" value="1"></label>
    </div>
    <div class="detail-buy">
      <button type="button" class="btn btn-primary" id="pro-add">Tambah ke Keranjang</button>
      <button type="button" class="btn btn-outline" id="pro-buy">Beli Sekarang</button>
    </div>
    <a class="btn btn-ghost btn-block pro-wa" id="pro-wa" target="_blank" rel="noopener">Tanya via WhatsApp</a>
    <p class="pro-hint">Pilihan ukuran, warna, dan jumlah akan ikut tersimpan di keranjang sesuai produk yang Anda pilih.</p>`);
}

function injectWhatsApp() {
  if ($('.wa-float')) return;
  const page = document.body.dataset.page;
  if (['admin', 'login', 'register'].includes(page)) return;
  const a = document.createElement('a');
  a.className = 'wa-float';
  a.target = '_blank';
  a.rel = 'noopener';
  a.href = waUrl('Halo Ibu War Stitch, saya ingin bertanya mengenai koleksi dan pemesanan.');
  a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.1-1.4-1.3-1.6-.1-.2 0-.3.1-.4l.4-.5c.1-.1.2-.3.3-.4 0-.2 0-.3 0-.4l-.8-1.8c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.5s1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.4 1 2.9.8 3.4.8.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3Z"/></svg><span>WhatsApp</span>';
  document.body.appendChild(a);
}

/* ------------------------------------------------------------------ */
/* Halaman keranjang                                                   */
/* ------------------------------------------------------------------ */
function initCartPage() {
  const root = $('[data-cart-root]');
  if (!root) return;
  if (!state.cart.length) {
    root.innerHTML = `<div class="empty-state"><h3>Keranjang masih kosong</h3><p>Jelajahi koleksi dan tambahkan produk favorit Anda.</p><a class="btn btn-primary" href="index.html">Lihat Koleksi</a></div>`;
    return;
  }
  const rows = state.cart.map((i, idx) => {
    const p = findProduct(i.id);
    const sizes = p?.sizes?.length ? p.sizes : ['S', 'M', 'L', 'XL', 'XXL'];
    const colors = p?.colors?.length ? p.colors : [i.color || 'cream'];
    return `
      <div class="cart-row" data-index="${idx}">
        <img src="${esc(i.image)}" alt="${esc(i.name)}">
        <div>
          <div class="product-cat">${esc(p?.category || 'Produk')}</div>
          <h3>${esc(i.name)}</h3>
          <div class="cart-opts">
            <select data-cart-size="${idx}">${sizes.map(s => `<option ${s === i.size ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
            <select data-cart-color="${idx}">${colors.map(c => `<option value="${esc(c)}" ${c === i.color ? 'selected' : ''}>${esc(colorLabel(c))}</option>`).join('')}</select>
            <input type="number" min="1" value="${Number(i.qty)}" data-cart-qty="${idx}">
            <button type="button" class="cart-remove" data-cart-remove="${idx}">Hapus</button>
          </div>
          <div class="muted" style="font-size:11px">${money(i.price)} / pcs</div>
        </div>
        <div class="cart-subtotal">${money(i.price * i.qty)}</div>
      </div>`;
  }).join('');
  root.innerHTML = `
    <div class="cart-layout">
      <div>
        <div class="cart-list">${rows}</div>
        <div class="form-actions" style="margin-top:20px"><a class="btn btn-ghost" href="index.html">Lanjut Belanja</a></div>
      </div>
      <aside class="summary-card">
        <h3>Ringkasan Belanja</h3>
        <div class="summary-line"><span>Jumlah item</span><strong>${cartCount()} pcs</strong></div>
        <div class="summary-line"><span>Subtotal</span><strong>${money(cartTotal())}</strong></div>
        <div class="summary-line"><span>Ongkos kirim</span><span>Dihitung saat checkout</span></div>
        <div class="summary-line total"><span>Total sementara</span><strong>${money(cartTotal())}</strong></div>
        <a class="btn btn-primary btn-block" href="checkout.html">Lanjut ke Checkout</a>
      </aside>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* Checkout + pembuatan pesanan                                        */
/* ------------------------------------------------------------------ */
function initCheckoutPage() {
  const root = $('[data-checkout-root]');
  if (!root) return;
  if (!state.cart.length) {
    root.innerHTML = `<div class="empty-state"><h3>Belum ada produk untuk checkout</h3><p>Tambahkan produk ke keranjang terlebih dahulu.</p><a class="btn btn-primary" href="index.html">Jelajahi Koleksi</a></div>`;
    return;
  }
  const profile = state.profile || {};
  const items = state.cart.map(i => `
    <div class="summary-line"><span>${esc(i.name)} <small class="muted">(${esc(i.size)} · ${esc(colorLabel(i.color))}) × ${i.qty}</small></span><strong>${money(i.price * i.qty)}</strong></div>`).join('');
  root.innerHTML = `
    <div class="checkout-layout">
      <form class="pro-form" id="checkout-form">
        <section class="form-section">
          <h2>Informasi Pelanggan</h2>
          <p>Data ini dipakai untuk menghubungi Anda saat pesanan diproses.</p>
          <div class="form-grid-pro">
            <label class="full">Nama lengkap<input name="customer_name" required value="${esc(profile.full_name || '')}"></label>
            <label>Nomor WhatsApp<input name="phone" required value="${esc(profile.phone || '')}" placeholder="08xxxxxxxxxx"></label>
            <label>Email<input name="email" type="email" required value="${esc(profile.email || state.user?.email || '')}"></label>
            <label class="full">Alamat pengiriman<textarea name="address" required placeholder="Nama jalan, nomor rumah, kota, kode pos">${esc(profile.address || '')}</textarea></label>
          </div>
        </section>
        <section class="form-section">
          <h2>Pembayaran</h2>
          <p>Pembayaran diverifikasi oleh admin sebelum pesanan diproses.</p>
          <div class="form-grid-pro">
            <label>Metode pembayaran
              <select name="payment_method" id="co-method">${optionsOf(PAYMENT_METHOD_VALUES, 'transfer bank')}</select>
            </label>
            <label>Opsi pembayaran
              <select name="payment_option" id="co-option">${optionsOf(PAYMENT_OPTION_VALUES, 'penuh')}</select>
            </label>
            <label class="full">Catatan pesanan<textarea name="notes" placeholder="Contoh: tolong dipadukan dengan kancing kayu"></textarea></label>
          </div>
        </section>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Buat Pesanan</button>
          <a class="btn btn-ghost" href="keranjang.html">Kembali ke Keranjang</a>
        </div>
      </form>
      <aside class="summary-card">
        <h3>Ringkasan Pesanan</h3>
        ${items}
        <div class="summary-line"><span>Subtotal</span><strong id="co-subtotal">${money(cartTotal())}</strong></div>
        <div class="summary-line" id="co-dp-line" style="display:none"><span>DP (50%)</span><strong id="co-dp">${money(cartTotal() / 2)}</strong></div>
        <div class="summary-line total"><span>Total</span><strong id="co-total">${money(cartTotal())}</strong></div>
        <p class="pro-hint" id="co-pay-note">Pembayaran penuh. Bukti pembayaran dapat diunggah setelah pesanan dibuat.</p>
        <a class="btn btn-outline btn-block" id="co-wa" target="_blank" rel="noopener">Tanya via WhatsApp</a>
      </aside>
    </div>`;

  $('#co-option').addEventListener('change', (e) => {
    const dp = e.target.value === 'DP';
    $('#co-dp-line').style.display = dp ? '' : 'none';
    $('#co-total').textContent = money(dp ? cartTotal() / 2 : cartTotal());
    $('#co-pay-note').textContent = dp
      ? 'DP 50% dibayar terlebih dahulu. Sisa pelunasan setelah pengerjaan selesai.'
      : 'Pembayaran penuh. Bukti pembayaran dapat diunggah setelah pesanan dibuat.';
  });
  $('#co-wa').href = waUrl('Halo Ibu War Stitch, saya ingin bertanya mengenai pembayaran pesanan.');

  $('#checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const dp = f.get('payment_option') === 'DP';
    const total = dp ? cartTotal() / 2 : cartTotal();
    const order = {
      order_number: orderNumber(),
      user_id: state.user?.id || null,
      customer_name: f.get('customer_name'),
      phone: f.get('phone'),
      email: f.get('email'),
      address: f.get('address'),
      total,
      payment_method: f.get('payment_method'),
      payment_option: f.get('payment_option'),
      notes: f.get('notes') || '',
      status: 'diterima',
      payment_status: 'belum dibayar',
      items: state.cart.map(i => ({ ...i })),
      items_summary: state.cart.map(i => i.name).join(', '),
      qty: cartCount(),
      size: [...new Set(state.cart.map(i => i.size))].join(', ')
    };
    const savedId = await createOrder(order);
    if (!savedId) return;
    await clearCart();
    root.innerHTML = `
      <div class="pro-alert ok"><strong>Pesanan berhasil dibuat.</strong> Nomor pesanan Anda: <strong>${esc(order.order_number)}</strong>. Simpan nomor ini untuk memantau pesanan.</div>
      <div class="panel" style="max-width:620px">
        <h2>Unggah Bukti Pembayaran</h2>
        <p class="pro-hint">Berlaku untuk transfer bank atau QRIS. Bukti akan diverifikasi admin sebelum pesanan diproses.</p>
        <form class="form-grid-pro" id="proof-form">
          <label class="full">Foto bukti pembayaran<input type="file" name="proof" accept="image/*" required></label>
          <div class="full"><button class="btn btn-outline" type="submit">Kirim Bukti</button></div>
        </form>
        <div id="proof-status"></div>
      </div>
      <div class="form-actions">
        <a class="btn btn-primary" href="${state.user ? 'dashboard.html#pesanan' : 'login.html'}">${state.user ? 'Lihat Pesanan Saya' : 'Masuk untuk Memantau'}</a>
        <a class="btn btn-outline" target="_blank" rel="noopener" href="${esc(waUrl(orderMessage(order)))}">Kirim ke WhatsApp</a>
        <a class="btn btn-ghost" href="index.html">Lanjut Belanja</a>
      </div>`;

    $('#proof-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const file = new FormData(ev.currentTarget).get('proof');
      if (!file || !file.name) { toast('Pilih foto bukti pembayaran'); return; }
      let url = URL.createObjectURL(file);
      if (dbReady && state.user) {
        const path = `${state.user.id}/proofs/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
        const { error: upErr } = await supabase.storage.from('payment-proofs').upload(path, file, { upsert: false });
        if (upErr) { toast(upErr.message); return; }
        url = path; // bucket bersifat privat; admin membuat tautan bertanda tangan saat melihat bukti
        const { data: pay } = await supabase.from('payments').select('id').eq('order_id', savedId).maybeSingle();
        if (pay) {
          const { error } = await supabase.from('payments').update({ proof_url: url, status: 'menunggu verifikasi' }).eq('id', pay.id);
          if (error) { toast(error.message); return; }
          await supabase.from('orders').update({ payment_status: 'menunggu verifikasi' }).eq('id', savedId);
        }
      }
      $('#proof-status').innerHTML = `<div class="pro-alert info" style="margin-top:16px">Bukti pembayaran terkirim. Status akan berubah setelah admin memverifikasi.</div>`;
      toast('Bukti pembayaran dikirim');
    });
  });
}

async function createOrder(order) {
  if (dbReady && state.user) {
    const payload = {
      order_number: order.order_number,
      user_id: order.user_id,
      customer_name: order.customer_name,
      phone: order.phone,
      email: order.email,
      address: order.address,
      total: order.total,
      payment_method: order.payment_method,
      payment_option: order.payment_option,
      notes: order.notes,
      status: order.status,
      payment_status: order.payment_status
    };
    const { data: inserted, error } = await supabase.from('orders').insert(payload).select('id').single();
    if (error) { toast('Gagal menyimpan pesanan: ' + error.message); return false; }
    const items = order.items.map(i => ({
      order_id: inserted.id, product_id: i.id, name: i.name, image: i.image,
      price: i.price, qty: i.qty, size: i.size, color: i.color, subtotal: i.price * i.qty
    }));
    await supabase.from('order_items').insert(items);
    await supabase.from('payments').insert({
      order_id: inserted.id, user_id: order.user_id, method: order.payment_method,
      option: order.payment_option, amount: order.total,
      dp_amount: order.payment_option === 'DP' ? order.total : 0,
      status: 'Belum dibayar'
    });
    await supabase.from('order_status_history').insert({
      order_id: inserted.id, status: order.status, note: 'Pesanan dibuat oleh pelanggan'
    });
    return inserted.id;
  }
  const all = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
  all.unshift(order);
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(all));
  return order.order_number;
}

async function clearCart() {
  state.cart = [];
  saveLocalCart();
  if (dbReady && state.user) {
    const cartId = await ensureCartId();
    if (cartId) await supabase.from('cart_items').delete().eq('cart_id', cartId);
  }
}

async function loadOrders() {
  if (dbReady && state.user) {
    const { data } = await supabase.from('orders').select('*, order_items(*)').eq('user_id', state.user.id).order('created_at', { ascending: false });
    return data || [];
  }
  return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
}

/* ------------------------------------------------------------------ */
/* Jahit custom                                                        */
/* ------------------------------------------------------------------ */
function initCustomPage() {
  const root = $('[data-custom-root]');
  if (!root) return;
  root.innerHTML = `
    <form class="pro-form" id="custom-form">
      <section class="form-section">
        <h2>Data Pelanggan</h2>
        <p>Data ini dipakai untuk komunikasi dan pengiriman pesanan jahit.</p>
        <div class="form-grid-pro">
          <label class="full">Nama lengkap<input name="customer_name" required value="${esc(state.profile?.full_name || '')}"></label>
          <label>Nomor WhatsApp<input name="phone" required value="${esc(state.profile?.phone || '')}" placeholder="08xxxxxxxxxx"></label>
          <label>Email<input name="email" type="email" required value="${esc(state.profile?.email || state.user?.email || '')}"></label>
          <label class="full">Alamat<textarea name="address" required>${esc(state.profile?.address || '')}</textarea></label>
        </div>
      </section>
      <section class="form-section">
        <h2>Detail Pakaian</h2>
        <p>Jelaskan model dan bahan yang Anda inginkan sejelas mungkin.</p>
        <div class="form-grid-pro">
          <label>Jenis pakaian<input name="garment_type" required placeholder="Contoh: gamis, kemeja, jubah"></label>
          <label>Model pakaian<input name="model" required placeholder="Contoh: potongan A-line, lengan balon"></label>
          <label>Jenis kain<input name="fabric" required placeholder="Contoh: katun twill, linen"></label>
          <label>Warna kain<input name="fabric_color" required placeholder="Contoh: krem pasir"></label>
          <label>Jumlah pesanan<input name="qty" type="number" min="1" value="1" required></label>
          <label>Ukuran pakaian<select name="size"><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option><option>Ukuran custom</option></select></label>
          <label class="full">Tanggal pakaian dibutuhkan<input name="needed_date" type="date" required></label>
        </div>
      </section>
      <section class="form-section">
        <h2>Ukuran Badan</h2>
        <p>Isi ukuran sesuai ukuran badan. Boleh dikosongkan jika akan diukur langsung di toko.</p>
        <div class="form-grid-pro">
          <label>Lingkar dada (cm)<input name="chest" type="number" min="0"></label>
          <label>Lingkar pinggang (cm)<input name="waist" type="number" min="0"></label>
          <label>Lingkar pinggul (cm)<input name="hip" type="number" min="0"></label>
          <label>Lebar bahu (cm)<input name="shoulder" type="number" min="0"></label>
          <label>Panjang lengan (cm)<input name="sleeve" type="number" min="0"></label>
          <label>Panjang baju (cm)<input name="shirt_length" type="number" min="0"></label>
          <label class="full">Panjang celana atau rok (cm)<input name="pants_length" type="number" min="0"></label>
        </div>
      </section>
      <section class="form-section">
        <h2>Referensi Desain</h2>
        <p>Unggah foto desain atau contoh model pakaian (maksimal 5 file per jenis).</p>
        <div class="form-grid-pro">
          <label class="full">Foto desain<div class="upload-box"><input name="design_files" type="file" accept="image/*" multiple></div></label>
          <label class="full">Contoh model pakaian<div class="upload-box"><input name="model_files" type="file" accept="image/*" multiple></div></label>
          <label class="full">Catatan tambahan<textarea name="notes" placeholder="Detail lain yang perlu diketahui penjahit"></textarea></label>
        </div>
        <div class="upload-preview" id="custom-preview"></div>
      </section>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Kirim Pesanan</button>
        <button type="reset" class="btn btn-ghost" id="custom-reset">Reset Formulir</button>
        <a class="btn btn-outline" target="_blank" rel="noopener" id="custom-wa">Tanya via WhatsApp</a>
      </div>
    </form>`;

  $('#custom-wa').href = waUrl('Halo Ibu War Stitch, saya ingin berkonsultasi pesanan jahit custom.');
  ['design_files', 'model_files'].forEach(name => {
    $(`[name="${name}"]`).addEventListener('change', (e) => {
      const box = $('#custom-preview');
      Array.from(e.target.files).slice(0, 6).forEach(file => {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.alt = file.name;
        box.appendChild(img);
      });
    });
  });

  $('#custom-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const number = orderNumber('WS-C');
    const measurements = {
      chest: f.get('chest'), waist: f.get('waist'), hip: f.get('hip'),
      shoulder: f.get('shoulder'), sleeve: f.get('sleeve'),
      shirt_length: f.get('shirt_length'), pants_length: f.get('pants_length')
    };
    const useDb = dbReady && !!state.user;
    const refs = [];
    for (const name of ['design_files', 'model_files']) {
      for (const file of (f.getAll(name) || [])) {
        if (!file || typeof file === 'string' || !file.name) continue;
        if (useDb) {
          const path = `${state.user.id}/custom/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
          const { error } = await supabase.storage.from('design-uploads').upload(path, file, { upsert: false });
          if (!error) refs.push(path);
        } else {
          refs.push(URL.createObjectURL(file));
        }
      }
    }
    const record = {
      order_number: number,
      user_id: state.user?.id || null,
      customer_name: f.get('customer_name'), phone: f.get('phone'), email: f.get('email'),
      address: f.get('address'), garment_type: f.get('garment_type'), model: f.get('model'),
      fabric: f.get('fabric'), fabric_color: f.get('fabric_color'), qty: Number(f.get('qty')),
      size: f.get('size'), needed_date: f.get('needed_date'), measurements,
      reference_images: refs, notes: f.get('notes') || '',
      status: 'diterima', payment_status: 'belum dibayar', total: 0,
      items_summary: f.get('garment_type'), qty_total: Number(f.get('qty'))
    };
    if (useDb) {
      const { error } = await supabase.from('custom_orders').insert({
        order_number: record.order_number, user_id: record.user_id,
        customer_name: record.customer_name, phone: record.phone, email: record.email,
        address: record.address, garment_type: record.garment_type, model: record.model,
        fabric: record.fabric, fabric_color: record.fabric_color, qty: record.qty,
        size: record.size, needed_date: record.needed_date, measurements: record.measurements,
        reference_images: record.reference_images, notes: record.notes,
        status: record.status, payment_status: record.payment_status, total: 0
      });
      if (error) { toast('Gagal mengirim pesanan: ' + error.message); return; }
    } else {
      const all = JSON.parse(localStorage.getItem(LOCAL_CUSTOM_KEY) || '[]');
      all.unshift(record);
      localStorage.setItem(LOCAL_CUSTOM_KEY, JSON.stringify(all));
    }
    root.innerHTML = `
      <div class="pro-alert ok"><strong>Pesanan jahit custom berhasil dikirim.</strong> Nomor pesanan: <strong>${esc(number)}</strong>. ${state.user ? 'Pesanan dapat dipantau di dashboard Anda.' : 'Masuk ke akun untuk memantau pesanan Anda.'}</div>
      <div class="form-actions">
        <a class="btn btn-primary" href="${state.user ? 'dashboard.html#pesanan' : 'login.html'}">${state.user ? 'Pantau Pesanan' : 'Masuk / Daftar'}</a>
        <a class="btn btn-outline" target="_blank" rel="noopener" href="${esc(waUrl(orderMessage({ ...record, total: 0 })))}">Kirim ke WhatsApp</a>
      </div>`;
  });
}

/* ------------------------------------------------------------------ */
/* Login & registrasi                                                  */
/* ------------------------------------------------------------------ */
function initAuthPage() {
  const page = document.body.dataset.page;
  const root = $('[data-auth-root]');
  if (!root) return;
  if (page === 'login') {
    root.innerHTML = `
      <div class="auth-wrap"><div class="auth-card">
        <span class="eyebrow">Akun WarSTITCH</span>
        <h1>Masuk</h1>
        <p class="sub">Kelola pesanan, alamat, dan riwayat transaksi Anda.</p>
        <div class="auth-error" id="auth-error"></div>
        <form id="login-form">
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="current-password"></div>
          <div class="auth-actions"><button class="btn btn-primary btn-block" type="submit">Masuk</button></div>
        </form>
        <div class="auth-links"><a href="registrasi.html">Daftar akun baru</a><a href="lupa-sandi.html" id="forgot-link">Lupa sandi</a></div>
      </div></div>`;
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const err = $('#auth-error');
      err.classList.remove('show');
      if (!dbReady) {
        err.textContent = 'Supabase belum dikonfigurasi. Isi URL dan anon key di js/config.js terlebih dahulu.';
        err.classList.add('show');
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') });
      if (error) {
        err.textContent = error.message;
        err.classList.add('show');
        return;
      }
      await refreshSession();
      location.href = isAdmin() ? 'admin.html' : 'dashboard.html';
    });
  } else if (page === 'forgot') {
    const sudahLogin = !!state.user;
    const emailAwal = new URLSearchParams(location.search).get('email') || '';
    if (sudahLogin) {
      /* Tautan reset dari email sudah memvalidasi sesi pemulihan. */
      root.innerHTML = `
        <div class="auth-wrap"><div class="auth-card">
          <span class="eyebrow">Akun WarSTITCH</span>
          <h1>Sandi Baru</h1>
          <p class="sub">Masukkan sandi baru untuk akun Anda.</p>
          <div class="auth-error" id="auth-error"></div>
          <form id="reset-form">
            <div class="field"><label for="new-password">Sandi baru</label><input id="new-password" name="password" type="password" minlength="6" required autocomplete="new-password"></div>
            <div class="field"><label for="confirm-password">Ulangi sandi baru</label><input id="confirm-password" name="confirm" type="password" minlength="6" required autocomplete="new-password"></div>
            <div class="auth-actions"><button class="btn btn-primary btn-block" type="submit">Simpan Sandi Baru</button></div>
          </form>
          <div class="auth-links"><a href="login.html">Kembali ke halaman masuk</a></div>
        </div></div>`;
      $('#reset-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const err = $('#auth-error');
        err.classList.remove('show');
        if (f.get('password') !== f.get('confirm')) {
          err.textContent = 'Sandi dan konfirmasi tidak sama.';
          err.classList.add('show');
          return;
        }
        if (!dbReady) { err.textContent = 'Supabase belum dikonfigurasi.'; err.classList.add('show'); return; }
        const { error } = await supabase.auth.updateUser({ password: f.get('password') });
        if (error) { err.textContent = error.message; err.classList.add('show'); return; }
        await supabase.auth.signOut();
        toast('Sandi berhasil diganti. Silakan masuk dengan sandi baru.');
        location.href = 'login.html';
      });
    } else {
      root.innerHTML = `
        <div class="auth-wrap"><div class="auth-card">
          <span class="eyebrow">Akun WarSTITCH</span>
          <h1>Lupa Sandi</h1>
          <p class="sub">Masukkan email akun Anda. Kami akan mengirim tautan untuk mengatur ulang sandi.</p>
          <div class="auth-error" id="auth-error"></div>
          <div class="auth-ok" id="auth-ok"></div>
          <form id="forgot-form">
            <div class="field"><label for="f-email">Email terdaftar</label><input id="f-email" name="email" type="email" required autocomplete="email" value="${esc(emailAwal)}"></div>
            <div class="auth-actions"><button class="btn btn-primary btn-block" type="submit">Kirim Tautan Reset</button></div>
          </form>
          <div class="auth-links"><a href="login.html">← Kembali ke halaman masuk</a><a href="registrasi.html">Daftar akun baru</a></div>
        </div></div>`;
      $('#forgot-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const err = $('#auth-error');
        const ok = $('#auth-ok');
        err.classList.remove('show');
        ok.classList.remove('show');
        if (!dbReady) { err.textContent = 'Supabase belum dikonfigurasi.'; err.classList.add('show'); return; }
        const redirectTo = new URL('lupa-sandi.html', location.href).href;
        const { error } = await supabase.auth.resetPasswordForEmail(String(f.get('email')).trim(), { redirectTo });
        if (error) { err.textContent = error.message; err.classList.add('show'); return; }
        ok.textContent = 'Tautan pengaturan sandi telah dikirim. Buka email Anda, lalu klik tautan tersebut untuk membuat sandi baru.';
        ok.classList.add('show');
      });
    }
  } else {
    root.innerHTML = `
      <div class="auth-wrap"><div class="auth-card">
        <span class="eyebrow">Akun WarSTITCH</span>
        <h1>Daftar</h1>
        <p class="sub">Buat akun untuk memesan dan memantau jahitan Anda.</p>
        <div class="auth-error" id="auth-error"></div>
        <div class="auth-ok" id="auth-ok"></div>
        <form id="register-form">
          <div class="field"><label for="full_name">Nama lengkap</label><input id="full_name" name="full_name" required></div>
          <div class="field"><label for="r-email">Email</label><input id="r-email" name="email" type="email" required></div>
          <div class="field"><label for="r-phone">Nomor WhatsApp</label><input id="r-phone" name="phone" required placeholder="08xxxxxxxxxx"></div>
          <div class="field"><label for="r-password">Password</label><input id="r-password" name="password" type="password" minlength="6" required></div>
          <div class="field"><label for="r-confirm">Konfirmasi password</label><input id="r-confirm" name="confirm" type="password" minlength="6" required></div>
          <div class="auth-actions"><button class="btn btn-primary btn-block" type="submit">Buat Akun</button></div>
        </form>
        <div class="auth-links"><a href="login.html">Sudah punya akun? Masuk</a></div>
      </div></div>`;
    $('#register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const err = $('#auth-error'), ok = $('#auth-ok');
      err.classList.remove('show'); ok.classList.remove('show');
      if (f.get('password') !== f.get('confirm')) {
        err.textContent = 'Konfirmasi password tidak sama.'; err.classList.add('show'); return;
      }
      if (!dbReady) {
        err.textContent = 'Supabase belum dikonfigurasi. Isi URL dan anon key di js/config.js terlebih dahulu.';
        err.classList.add('show'); return;
      }
      const { error } = await supabase.auth.signUp({
        email: f.get('email'), password: f.get('password'),
        options: { data: { full_name: f.get('full_name'), phone: f.get('phone') } }
      });
      if (error) { err.textContent = error.message; err.classList.add('show'); return; }
      ok.textContent = 'Registrasi berhasil. Silakan cek email untuk verifikasi, lalu masuk ke akun Anda.';
      ok.classList.add('show');
    });
  }
}

/* ------------------------------------------------------------------ */
/* Dashboard pelanggan                                                 */
/* ------------------------------------------------------------------ */
const DASH_MENU = [
  ['dashboard', 'Dashboard'], ['profil', 'Profil Saya'], ['pesanan', 'Pesanan Saya'],
  ['riwayat', 'Riwayat Transaksi'], ['alamat', 'Alamat Saya']
];

function dashHash() {
  const h = location.hash.replace(/^#/, '');
  return DASH_MENU.some(m => m[0] === h) ? h : 'dashboard';
}

async function initDashboardPage() {
  const root = $('[data-dashboard-root]');
  if (!root) return;
  const active = dashHash();
  const orders = await loadOrders();
  const profile = state.profile || {};
  const menu = DASH_MENU.map(([key, label]) => `<a href="#${key}" class="${key === active ? 'active' : ''}">${label}</a>`).join('');
  const head = `<div class="dash-head"><div><h1>${DASH_MENU.find(m => m[0] === active)?.[1] || 'Dashboard'}</h1><p>Halo, ${esc(profile.full_name || state.user?.email || 'Pelanggan')}</p></div></div>`;
  let body = '';

  if (active === 'dashboard') {
    const done = orders.filter(o => o.status === 'selesai').length;
    const proses = orders.filter(o => o.status !== 'selesai').length;
    const total = orders.reduce((n, o) => n + Number(o.total || 0), 0);
    body = `
      <div class="stat-grid">
        <div class="stat-card"><span>Total Pesanan</span><strong>${orders.length}</strong></div>
        <div class="stat-card"><span>Sedang Diproses</span><strong>${proses}</strong></div>
        <div class="stat-card"><span>Pesanan Selesai</span><strong>${done}</strong></div>
        <div class="stat-card"><span>Total Transaksi</span><strong>${money(total)}</strong></div>
      </div>
      <div class="panel"><h2>Pesanan Terbaru</h2>${ordersTable(orders.slice(0, 5))}</div>`;
  } else if (active === 'profil') {
    body = `
      <div class="panel"><h2>Profil Saya</h2>
        <form class="form-grid-pro" id="profile-form">
          <label class="full">Nama lengkap<input name="full_name" value="${esc(profile.full_name || '')}" required></label>
          <label>Email<input value="${esc(profile.email || state.user?.email || '')}" disabled></label>
          <label>Nomor WhatsApp<input name="phone" value="${esc(profile.phone || '')}"></label>
          <div class="full"><button class="btn btn-primary" type="submit">Simpan Profil</button></div>
        </form>
      </div>`;
  } else if (active === 'pesanan' || active === 'riwayat') {
    const list = active === 'riwayat' ? orders.filter(o => o.status === 'selesai') : orders;
    const completed = orders.filter(o => o.status === 'selesai');
    const reviewPanel = (active === 'riwayat' && completed.length && state.user) ? `
      <div class="panel"><h2>Beri Testimoni</h2>
        <p class="pro-hint">Testimoni hanya dapat diberikan untuk pesanan yang sudah selesai.</p>
        <form class="form-grid-pro" id="review-form">
          <label>Pesanan selesai<select name="order_id">${completed.map(o => `<option value="${esc(o.id || o.order_number)}">${esc(o.order_number)}</option>`).join('')}</select></label>
          <label>Nama produk<select name="product_id">${[...new Set(completed.flatMap(o => (o.order_items || o.items || []).map(i => i.product_id || i.id)))].filter(Boolean).map(id => `<option value="${esc(id)}">${esc(findProduct(id)?.name || id)}</option>`).join('') || '<option value="">Produk jahit custom</option>'}</select></label>
          <label>Rating<select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label>
          <label class="full">Komentar<textarea name="comment" required placeholder="Ceritakan pengalaman Anda dengan jahitan kami"></textarea></label>
          <label class="full">Foto produk (opsional)<input name="image" type="file" accept="image/*"></label>
          <div class="full"><button class="btn btn-primary" type="submit">Kirim Ulasan</button></div>
        </form>
      </div>` : '';
    body = `<div class="panel"><h2>${active === 'riwayat' ? 'Riwayat Transaksi' : 'Pesanan Saya'}</h2>${ordersTable(list, true)}</div>${reviewPanel}`;
  } else if (active === 'alamat') {
    body = `
      <div class="panel"><h2>Alamat Saya</h2>
        <form class="form-grid-pro" id="address-form">
          <label class="full">Alamat lengkap<textarea name="address" required>${esc(profile.address || '')}</textarea></label>
          <div class="full"><button class="btn btn-primary" type="submit">Simpan Alamat</button></div>
        </form>
      </div>`;
  }

  root.innerHTML = `
    <div class="dash-layout">
      <aside class="dash-side">
        <div class="dash-user"><strong>${esc(profile.full_name || 'Pelanggan')}</strong><small>${esc(profile.email || state.user?.email || '')}</small></div>
        ${menu}
        <a href="keranjang.html">Keranjang</a>
        <button class="btn btn-outline btn-block" id="dash-logout">Logout</button>
      </aside>
      <div class="dash-main">${head}${body}</div>
    </div>`;

  $('#dash-logout').addEventListener('click', async () => { await signOut(); });
  if ($('#profile-form')) $('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const patch = { full_name: f.get('full_name'), phone: f.get('phone') };
    if (dbReady && state.user) {
      const { error } = await supabase.from('profiles').update(patch).eq('id', state.user.id);
      if (error) { toast(error.message); return; }
    } else {
      const saved = { ...(state.profile || {}), ...patch };
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(saved));
      state.profile = saved;
    }
    toast('Profil tersimpan');
  });
  if ($('#address-form')) $('#address-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const address = new FormData(e.currentTarget).get('address');
    if (dbReady && state.user) {
      const { error } = await supabase.from('profiles').update({ address }).eq('id', state.user.id);
      if (error) { toast(error.message); return; }
    } else {
      const saved = { ...(state.profile || {}), address };
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(saved));
      state.profile = saved;
    }
    toast('Alamat tersimpan');
  });
  if ($('#review-form')) $('#review-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!dbReady) { toast('Supabase belum dikonfigurasi'); return; }
    let imageUrl = null;
    const file = f.get('image');
    if (file && file.name) {
      const path = `${state.user.id}/reviews/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
      const { error } = await supabase.storage.from('design-uploads').upload(path, file, { upsert: false });
      if (error) { toast(error.message); return; }
      imageUrl = path;
    }
    const { error } = await supabase.from('reviews').insert({
      user_id: state.user.id,
      order_id: f.get('order_id'),
      product_id: f.get('product_id') || null,
      rating: Number(f.get('rating')),
      comment: f.get('comment'),
      image: imageUrl
    });
    if (error) { toast(error.message); return; }
    toast('Terima kasih, testimoni Anda terkirim');
    e.currentTarget.reset();
  });
}

function ordersTable(orders, withTimeline = false) {
  if (!orders.length) return '<div class="empty-state"><p>Belum ada pesanan.</p></div>';
  return `
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>No. Pesanan</th><th>Tanggal</th><th>Jenis</th><th>Jumlah</th><th>Total</th><th>Pembayaran</th><th>Status</th>${withTimeline ? '<th>Detail</th>' : ''}</tr></thead>
      <tbody>${orders.map(o => `
        <tr>
          <td><strong>${esc(o.order_number || '-')}</strong></td>
          <td>${o.created_at ? new Date(o.created_at).toLocaleDateString('id-ID') : '-'}</td>
          <td>${esc(o.items_summary || o.garment_type || 'Produk')}</td>
          <td>${esc(o.qty ?? o.qty_total ?? '-')}</td>
          <td>${money(o.total || 0)}</td>
          <td><span class="badge ${badgeClass(o.payment_status)}">${esc(labelOf(PAYMENT_STATUS_VALUES, o.payment_status))}</span></td>
          <td><span class="badge ${badgeClass(o.status)}">${esc(labelOf(ORDER_STATUS_VALUES, o.status))}</span></td>
          ${withTimeline ? `<td><button type="button" data-order-detail="${esc(o.order_number || '')}">Lihat</button></td>` : ''}
        </tr>`).join('')}</tbody>
    </table></div>
    ${withTimeline ? '<div id="order-detail-box"></div>' : ''}`;
}

function badgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (s.includes('selesai') || s.includes('lunas') || s.includes('dibayar') || s.includes('diterima')) return 'badge-ok';
  if (s.includes('ditolak') || s.includes('gagal')) return 'badge-bad';
  if (s.includes('jahit') || s.includes('finishing') || s.includes('verifikasi')) return 'badge-warn';
  return 'badge-info';
}

/* ------------------------------------------------------------------ */
/* Dashboard admin                                                     */
/* ------------------------------------------------------------------ */
const ADMIN_MENU = [
  ['dashboard', 'Dashboard'], ['produk', 'Manajemen Produk'], ['kategori', 'Kategori Produk'],
  ['pesanan', 'Manajemen Pesanan'], ['custom', 'Pesanan Jahit Custom'], ['pelanggan', 'Data Pelanggan'],
  ['pembayaran', 'Pembayaran'], ['laporan', 'Laporan Penjualan'],
  ['galeri', 'Upload Foto'], ['pengaturan', 'Pengaturan Website']
];

function adminHash() {
  const h = location.hash.replace(/^#/, '');
  return ADMIN_MENU.some(m => m[0] === h) ? h : 'dashboard';
}

async function initAdminPage() {
  const root = $('[data-admin-root]');
  if (!root) return;
  if (!isAdmin()) {
    root.innerHTML = `<div class="pro-alert err"><strong>Akses ditolak.</strong> Halaman ini hanya untuk pemilik toko (${esc(ADMIN_EMAIL)}). <a href="login.html">Masuk sebagai admin</a>.</div>`;
    return;
  }
  const active = adminHash();
  const menu = ADMIN_MENU.map(([key, label]) => `<a href="#${key}" class="${key === active ? 'active' : ''}">${label}</a>`).join('');
  const body = await adminPanel(active);
  root.innerHTML = `
    <div class="dash-layout">
      <aside class="dash-side">
        <div class="dash-user"><strong>Ibu War Stitch</strong><small>Administrator</small></div>
        ${menu}
        <button class="btn btn-outline btn-block" id="admin-logout">Logout</button>
      </aside>
      <div class="dash-main">
        <div class="dash-head"><div><h1>${ADMIN_MENU.find(m => m[0] === active)?.[1] || 'Dashboard'}</h1><p>Pengelolaan usaha WarSTITCH terintegrasi dengan database.</p></div></div>
        ${body}
      </div>
    </div>`;
  $('#admin-logout').addEventListener('click', async () => { await signOut(); });
  bindAdminPanel(active);
}

async function adminPanel(key) {
  if (!dbReady) return `<div class="pro-alert info">Supabase belum dikonfigurasi. Isi <code>js/config.js</code> dan jalankan <code>supabase/schema.sql</code> untuk mengelola data langsung dari database.</div>`;
  if (key === 'dashboard') {
    const [{ count: products }, { count: customers }, { count: photos }, { data: orders }, { data: customs }, { data: payments }] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('galleries').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('status,total'),
      supabase.from('custom_orders').select('status'),
      supabase.from('payments').select('status,amount')
    ]);
    const o = orders || [], c = customs || [], pay = payments || [];
    const satuan = (x) => Number(x || 0).toLocaleString('id-ID');
    return `
      <div class="stat-grid">
        <div class="stat-card"><span>Total Produk</span><strong>${satuan(products)}</strong></div>
        <div class="stat-card"><span>Foto Galeri</span><strong>${satuan(photos)}</strong></div>
        <div class="stat-card"><span>Total Pelanggan</span><strong>${satuan(customers)}</strong></div>
        <div class="stat-card"><span>Total Pesanan</span><strong>${satuan(o.length + c.length)}</strong></div>
        <div class="stat-card"><span>Pesanan Baru</span><strong>${satuan(o.filter(x => x.status === 'diterima').length)}</strong></div>
        <div class="stat-card"><span>Sedang Dijahit</span><strong>${satuan(o.filter(x => x.status === 'sedang dijahit').length)}</strong></div>
        <div class="stat-card"><span>Pesanan Selesai</span><strong>${satuan(o.filter(x => x.status === 'selesai').length)}</strong></div>
        <div class="stat-card"><span>Total Transaksi</span><strong>${money(pay.filter(x => x.status === 'lunas').reduce((n, x) => n + Number(x.amount || 0), 0))}</strong></div>
      </div>
      <div class="panel">
        <h2>Upload Foto</h2>
        <p class="pro-hint">Unggah foto galeri atau foto produk langsung dari dashboard ini. Foto otomatis tersimpan di cloud dan tampil di website — tidak perlu membuka Supabase.</p>
        <div class="detail-buy"><a class="btn btn-primary" href="#galeri">Unggah Foto Galeri</a><a class="btn btn-outline" href="#produk">Tambah Produk & Foto</a></div>
      </div>`;
  }
  if (key === 'produk') {
    const { data } = await supabase.from('products').select('*').order('name');
    return `
      <div class="pro-alert info"><strong>Foto produk diunggah langsung di sini.</strong> Pilih foto utama dan foto tambahan, lalu simpan. Foto otomatis masuk ke cloud dan tampil di halaman koleksi — tidak perlu mengunggah manual di Supabase.</div>
      <div class="panel"><h2>Tambah Produk</h2>
        <form class="form-grid-pro" id="product-form">
          <label>ID lama / slug<input name="legacy_id" placeholder="pria-kemeja-casual"></label>
          <label>Nama produk<input name="name" required></label>
          <label>Koleksi<select name="collection"><option>pria</option><option>wanita</option><option>melayu</option><option>seragam</option></select></label>
          <label>Kategori<input name="category" required></label>
          <label>Harga<input name="price" type="number" min="0" required></label>
          <label>Stok<input name="stock" type="number" min="0" value="24"></label>
          <label class="full upload-box">Foto utama produk
            <input type="file" name="image_file" accept="image/*">
            <small class="pro-hint">JPG/PNG/WebP, maksimal 5 MB. Foto lama dipertahankan jika tidak diubah.</small>
          </label>
          <div class="full upload-preview" id="product-main-preview"></div>
          <input type="hidden" name="image">
          <label class="full upload-box">Foto tambahan (bisa lebih dari satu)
            <input type="file" name="gallery_files" accept="image/*" multiple>
          </label>
          <input type="hidden" name="gallery">
          <div class="full upload-preview" id="product-gallery-preview"></div>
          <label class="full">Warna (koma)<input name="colors" placeholder="cream,navy"></label>
          <label class="full">Ukuran (koma)<input name="sizes" placeholder="S,M,L,XL,XXL"></label>
          <label class="full">Deskripsi<textarea name="description"></textarea></label>
          <label>Bahan<input name="material"></label>
          <label>Detail jahitan<input name="stitching"></label>
          <div class="full"><button class="btn btn-primary" type="submit">Simpan Produk</button></div>
        </form>
      </div>
      <div class="panel"><h2>Daftar Produk</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>No</th><th>Foto</th><th>Nama Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${(data || []).map((p, i) => `
          <tr data-product-row="${esc(p.id)}">
            <td>${i + 1}</td><td><img src="${esc(p.image)}" alt=""></td>
            <td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${esc(p.stock ?? '-')}</td>
            <td><span class="badge badge-ok">${esc(p.status || 'Aktif')}</span></td>
            <td><div class="row-actions"><button data-product-edit="${esc(p.id)}">Ubah</button><button data-product-delete="${esc(p.id)}">Hapus</button></div></td>
          </tr>`).join('')}</tbody>
      </table></div></div>`;
  }
  if (key === 'kategori') {
    const { data } = await supabase.from('categories').select('*').order('name');
    return `
      <div class="panel"><h2>Tambah Kategori</h2>
        <form class="form-grid-pro" id="category-form">
          <label>Nama<input name="name" required></label>
          <label>Slug<input name="slug" required></label>
          <label>Koleksi<select name="collection"><option>pria</option><option>wanita</option><option>melayu</option><option>seragam</option><option>jahit-custom</option></select></label>
          <label>Deskripsi<input name="description"></label>
          <div class="full"><button class="btn btn-primary" type="submit">Simpan Kategori</button></div>
        </form>
      </div>
      <div class="panel"><h2>Daftar Kategori</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Nama</th><th>Slug</th><th>Koleksi</th><th>Aksi</th></tr></thead>
        <tbody>${(data || []).map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.slug)}</td><td>${esc(c.collection)}</td><td><button data-category-delete="${esc(c.id)}">Hapus</button></td></tr>`).join('')}</tbody>
      </table></div></div>`;
  }
  if (key === 'pesanan') {
    const { data } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
    return `
      <div class="panel"><h2>Seluruh Pesanan</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>No. Pesanan</th><th>Pelanggan</th><th>WhatsApp</th><th>Jenis</th><th>Jumlah</th><th>Ukuran</th><th>Total</th><th>Bayar</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${(data || []).map(o => `
          <tr>
            <td><strong>${esc(o.order_number)}</strong></td><td>${esc(o.customer_name)}</td><td>${esc(o.phone)}</td>
            <td>${esc((o.order_items || []).map(i => i.name).join(', ') || '-')}</td>
            <td>${esc((o.order_items || []).reduce((n, i) => n + Number(i.qty || 0), 0))}</td>
            <td>${esc([...new Set((o.order_items || []).map(i => i.size))].join(', '))}</td>
            <td>${money(o.total)}</td>
            <td><select data-order-pay="${esc(o.id)}">${optionsOf(PAYMENT_STATUS_VALUES, o.payment_status)}</select></td>
            <td><select data-order-status="${esc(o.id)}">${optionsOf(ORDER_STATUS_VALUES, o.status)}</select></td>
            <td><div class="row-actions">
              <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="${esc(waUrl(orderMessage({ ...o, items_summary: (o.order_items || []).map(i => i.name).join(', '), size: [ ...new Set((o.order_items || []).map(i => i.size)) ].join(', '), qty: (o.order_items || []).reduce((n, i) => n + Number(i.qty || 0), 0) })))}">WhatsApp</a>
              <button data-order-detail-admin="${esc(o.id)}">Detail</button>
            </div></td>
          </tr>`).join('')}</tbody>
      </table></div><div id="admin-order-detail"></div></div>`;
  }
  if (key === 'custom') {
    const { data } = await supabase.from('custom_orders').select('*').order('created_at', { ascending: false });
    return `
      <div class="panel"><h2>Pesanan Jahit Custom</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>No. Pesanan</th><th>Pelanggan</th><th>Jenis</th><th>Jumlah</th><th>Ukuran</th><th>Dibutuhkan</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${(data || []).map(o => `
          <tr><td><strong>${esc(o.order_number)}</strong></td><td>${esc(o.customer_name)}</td><td>${esc(o.garment_type)}</td>
            <td>${esc(o.qty)}</td><td>${esc(o.size)}</td><td>${o.needed_date ? new Date(o.needed_date).toLocaleDateString('id-ID') : '-'}</td>
            <td><select data-custom-status="${esc(o.id)}">${optionsOf(ORDER_STATUS_VALUES, o.status)}</select></td>
            <td><a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="${esc(waUrl(orderMessage(o)))}">WhatsApp</a></td></tr>`).join('')}</tbody>
      </table></div></div>`;
  }
  if (key === 'pelanggan') {
    const { data } = await supabase.from('profiles').select('*').order('full_name');
    return `<div class="panel"><h2>Data Pelanggan</h2><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Role</th><th>Alamat</th></tr></thead>
      <tbody>${(data || []).map(p => `<tr><td>${esc(p.full_name || '-')}</td><td>${esc(p.email)}</td><td>${esc(p.phone || '-')}</td><td><span class="badge ${p.role === 'admin' ? 'badge-info' : 'badge-ok'}">${esc(p.role)}</span></td><td>${esc(p.address || '-')}</td></tr>`).join('')}</tbody>
    </table></div></div>`;
  }
  if (key === 'pembayaran') {
    const { data } = await supabase.from('payments').select('*, orders(order_number,customer_name)').order('created_at', { ascending: false });
    const links = {};
    for (const p of (data || [])) {
      if (p.proof_url) {
        const { data: signed } = await supabase.storage.from('payment-proofs').createSignedUrl(p.proof_url, 3600);
        links[p.id] = signed?.signedUrl || '#';
      }
    }
    return `<div class="panel"><h2>Verifikasi Pembayaran</h2><div class="pro-alert info">Status pembayaran baru dianggap lunas setelah admin memverifikasi bukti pembayaran.</div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>No. Pesanan</th><th>Pelanggan</th><th>Metode</th><th>Jumlah</th><th>Bukti</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${(data || []).map(p => `
          <tr><td>${esc(p.orders?.order_number || '-')}</td><td>${esc(p.orders?.customer_name || '-')}</td><td>${esc(labelOf(PAYMENT_METHOD_VALUES, p.method))}</td>
            <td>${money(p.amount)}</td><td>${p.proof_url ? `<a href="${esc(links[p.id] || '#')}" target="_blank" rel="noopener">Lihat bukti</a>` : 'Belum diunggah'}</td>
            <td><select data-pay-status="${esc(p.id)}">${optionsOf(PAYMENT_STATUS_VALUES, p.status)}</select></td>
            <td><button data-pay-verify="${esc(p.id)}" data-pay-value="lunas">Verifikasi</button> <button data-pay-verify="${esc(p.id)}" data-pay-value="ditolak">Tolak</button></td></tr>`).join('')}</tbody>
      </table></div></div>`;
  }
  if (key === 'laporan') {
    const { data } = await supabase.from('orders').select('total,status,created_at').order('created_at');
    const rows = data || [];
    const total = rows.reduce((n, o) => n + Number(o.total || 0), 0);
    return `<div class="panel"><h2>Laporan Penjualan</h2>
      <div class="stat-grid"><div class="stat-card"><span>Total Pesanan</span><strong>${rows.length}</strong></div><div class="stat-card"><span>Total Nilai</span><strong>${money(total)}</strong></div></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Tanggal</th><th>Status</th><th>Total</th></tr></thead>
        <tbody>${rows.map(o => `<tr><td>${new Date(o.created_at).toLocaleDateString('id-ID')}</td><td>${esc(o.status)}</td><td>${money(o.total)}</td></tr>`).join('')}</tbody></table></div></div>`;
  }
  if (key === 'galeri') {
    const [{ data: galeri }, { data: ulasan }] = await Promise.all([
      supabase.from('galleries').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*').order('created_at', { ascending: false })
    ]);
    const types = ['pria', 'wanita', 'melayu', 'seragam', 'custom', 'proses', 'detail'];
    return `
      <div class="pro-alert info"><strong>Unggah foto langsung di sini.</strong> Pilih satu atau beberapa foto, lalu klik tombol unggah. Foto otomatis tersimpan di cloud dan langsung muncul di halaman Galeri website — <b>Anda tidak perlu membuka Supabase lagi</b>.</div>
      <div class="panel"><h2>Unggah Foto Baru</h2>
        <form class="form-grid-pro" id="gallery-form">
          <label>Judul<input name="title" required placeholder="Contoh: Kemeja Custom Pelanggan"></label>
          <label>Kategori<select name="type">${types.map(t => `<option value="${t}">${t === 'custom' ? 'Jahit Custom' : esc(t)}</option>`).join('')}</select></label>
          <label class="full upload-box">Pilih foto (bisa lebih dari satu)
            <input type="file" name="image_files" accept="image/*" multiple required>
            <small class="pro-hint">JPG/PNG/WebP, maksimal 5 MB per foto. Tahan Ctrl (Windows) atau Cmd (Mac) untuk memilih banyak foto.</small>
          </label>
          <div class="full upload-preview" id="gallery-preview"></div>
          <div class="full"><button class="btn btn-primary" type="submit">Unggah & Tampilkan Foto</button></div>
        </form>
      </div>
      <div class="panel"><h2>Foto Tersimpan (${(galeri || []).length})</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Foto</th><th>Judul</th><th>Kategori</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${(galeri || []).length ? (galeri || []).map(g => `<tr><td><img src="${esc(g.image)}" alt=""></td><td>${esc(g.title)}</td><td>${esc(g.type)}</td><td><span class="badge ${g.active ? 'badge-ok' : 'badge-warn'}">${g.active ? 'Aktif' : 'Nonaktif'}</span></td><td><a href="gallery.html" target="_blank" rel="noopener">Lihat</a> <button data-gallery-delete="${esc(g.id)}" data-gallery-path="${esc(storagePathFromUrl(g.image, 'gallery-images'))}">Hapus</button></td></tr>`).join('') : '<tr><td colspan="5">Belum ada foto. Unggah foto pertama Anda di atas.</td></tr>'}</tbody>
      </table></div></div>
      <div class="panel"><h2>Testimoni Masuk</h2><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Pelanggan</th><th>Rating</th><th>Komentar</th><th>Tanggal</th><th>Aksi</th></tr></thead>
        <tbody>${(ulasan || []).map(r => `<tr><td>${esc(r.user_name || r.user_id || '-')}</td><td>${'★'.repeat(Number(r.rating) || 5)}</td><td>${esc(r.comment)}</td><td>${r.created_at ? new Date(r.created_at).toLocaleDateString('id-ID') : '-'}</td><td><button data-review-delete="${esc(r.id)}">Hapus</button></td></tr>`).join('')}</tbody>
      </table></div></div>`;
  }
  if (key === 'pengaturan') {
    const { data } = await supabase.from('settings').select('*');
    const get = (k) => data?.find(x => x.key === k)?.value || '';
    return `<div class="panel"><h2>Pengaturan Website</h2>
      <form class="form-grid-pro" id="settings-form">
        <label>Nomor WhatsApp toko<input name="whatsapp_number" value="${esc(get('whatsapp_number'))}" placeholder="62812xxxxxxxxx"></label>
        <label>Nama toko<input name="store_name" value="${esc(get('store_name'))}" placeholder="Ibu War Stitch"></label>
        <label class="full">Alamat toko<input name="store_address" value="${esc(get('store_address'))}"></label>
        <label class="full">Jam operasional<input name="store_hours" value="${esc(get('store_hours'))}"></label>
        <div class="full"><button class="btn btn-primary" type="submit">Simpan Pengaturan</button></div>
      </form></div>`;
  }
  return '';
}

async function updateOrderStatus(id, field, value) {
  const { error } = await supabase.from('orders').update({ [field]: value }).eq('id', id);
  if (error) { toast(error.message); return; }
  if (field === 'status') {
    await supabase.from('order_status_history').insert({ order_id: id, status: value, note: 'Status diperbarui admin' });
  }
  toast('Status pesanan diperbarui');
}

let adminGlobalBound = false;

function bindAdminPanel(key) {
  if (!isAdmin()) return;
  if (key === 'produk') {
    const preview = (sel, boxSel) => {
      const input = $(sel);
      input?.addEventListener('change', () => {
        const box = $(boxSel);
        if (box) box.innerHTML = Array.from(input.files || []).map(file =>
          `<img src="${URL.createObjectURL(file)}" alt="Pratinjau foto">`).join('');
      });
    };
    preview('#product-form [name="image_file"]', '#product-main-preview');
    preview('#product-form [name="gallery_files"]', '#product-gallery-preview');

    $('#product-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      try {
        let image = String(f.get('image') || '').trim();
        const main = f.get('image_file');
        if (main && main.name) image = await uploadImage(main, 'product-images', 'admin');
        if (!image) throw new Error('Pilih foto utama produk');

        const gallery = [];
        for (const file of f.getAll('gallery_files')) {
          if (file && file.name) gallery.push(await uploadImage(file, 'product-images', 'admin/gallery'));
        }
        if (!gallery.length) {
          String(f.get('gallery') || '').split(',').map(s => s.trim()).filter(Boolean).forEach(x => gallery.push(x));
        }

        const payload = {
          legacy_id: f.get('legacy_id') || null, name: f.get('name'), collection: f.get('collection'),
          category: f.get('category'), price: Number(f.get('price')), stock: Number(f.get('stock') || 0),
          image, gallery,
          colors: String(f.get('colors') || '').split(',').map(s => s.trim()).filter(Boolean),
          sizes: String(f.get('sizes') || '').split(',').map(s => s.trim()).filter(Boolean),
          description: f.get('description') || '', material: f.get('material') || '', stitching: f.get('stitching') || '',
          status: 'active'
        };
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        toast('Produk dan foto tersimpan'); location.reload();
      } catch (err) {
        toast(err.message || 'Gagal menyimpan produk');
      }
    });
  }
  if (key === 'kategori') {
    $('#category-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const { error } = await supabase.from('categories').insert({
        name: f.get('name'), slug: f.get('slug'), collection: f.get('collection'),
        description: f.get('description') || '', active: true
      });
      if (error) toast(error.message); else location.reload();
    });
  }
  if (key === 'galeri') {
    const input = $('#gallery-form [name="image_files"]');
    input?.addEventListener('change', () => {
      const box = $('#gallery-preview');
      if (box) box.innerHTML = Array.from(input.files || []).map(file =>
        `<img src="${URL.createObjectURL(file)}" alt="Pratinjau foto">`).join('');
    });

    $('#gallery-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const files = f.getAll('image_files').filter(file => file && file.name);
      try {
        if (!files.length) throw new Error('Pilih minimal satu foto');
        const judul = String(f.get('title') || 'Foto WarSTITCH').trim();
        const rows = [];
        for (let i = 0; i < files.length; i++) {
          const url = await uploadImage(files[i], 'gallery-images', 'admin');
          rows.push({
            title: files.length > 1 ? `${judul} (${i + 1})` : judul,
            image: url, type: f.get('type'), active: true
          });
        }
        const { error } = await supabase.from('galleries').insert(rows);
        if (error) throw error;
        form.reset();
        const preview = $('#gallery-preview');
        if (preview) preview.innerHTML = '';
        toast(`${rows.length} foto berhasil diunggah dan tampil di Galeri`);
        await initAdminPage();
      } catch (err) {
        toast(err.message || 'Gagal mengunggah foto');
      }
    });
  }
  if (key === 'pengaturan') {
    $('#settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const rows = Array.from(f.entries()).map(([k, v]) => ({ key: k, value: v, updated_at: new Date().toISOString() }));
      const { error } = await supabase.from('settings').upsert(rows);
      if (error) toast(error.message); else toast('Pengaturan tersimpan');
    });
  }

  if (adminGlobalBound) return;
  adminGlobalBound = true;

  document.addEventListener('click', async (e) => {
    const del = e.target.closest('[data-product-delete]');
    if (del && confirm('Hapus produk ini?')) {
      const { error } = await supabase.from('products').delete().eq('id', del.dataset.productDelete);
      if (error) toast(error.message); else location.reload();
      return;
    }
    const edit = e.target.closest('[data-product-edit]');
    if (edit) {
      const { data } = await supabase.from('products').select('*').eq('id', edit.dataset.productEdit).single();
      const form = $('#product-form');
      if (data && form) {
        Object.keys(data).forEach(k => {
          const el = form.elements[k];
          if (el) el.value = Array.isArray(data[k]) ? data[k].join(', ') : (data[k] ?? '');
        });
        form.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    const cat = e.target.closest('[data-category-delete]');
    if (cat && confirm('Hapus kategori ini?')) {
      const { error } = await supabase.from('categories').delete().eq('id', cat.dataset.categoryDelete);
      if (error) toast(error.message); else location.reload();
      return;
    }
    const gal = e.target.closest('[data-gallery-delete]');
    if (gal && confirm('Hapus foto galeri ini?')) {
      const { error } = await supabase.from('galleries').delete().eq('id', gal.dataset.galleryDelete);
      if (error) { toast(error.message); return; }
      const path = gal.dataset.galleryPath;
      if (path) await supabase.storage.from('gallery-images').remove([path]);
      toast('Foto galeri dihapus');
      await initAdminPage();
      return;
    }
    const rev = e.target.closest('[data-review-delete]');
    if (rev && confirm('Hapus testimoni ini?')) {
      const { error } = await supabase.from('reviews').delete().eq('id', rev.dataset.reviewDelete);
      if (error) toast(error.message); else location.reload();
      return;
    }
    const d = e.target.closest('[data-order-detail-admin]');
    if (d) {
      const { data } = await supabase.from('order_status_history').select('*').eq('order_id', d.dataset.orderDetailAdmin).order('created_at');
      const box = $('#admin-order-detail');
      if (box) box.innerHTML = `<div class="panel"><h2>Riwayat Status</h2><ul class="timeline">${(data || []).map(h => `
        <li class="done"><strong>${esc(labelOf(ORDER_STATUS_VALUES, h.status))}</strong><small>${new Date(h.created_at).toLocaleString('id-ID')}</small><p>${esc(h.note || '')}</p></li>`).join('')}</ul></div>`;
      return;
    }
    const pay = e.target.closest('[data-pay-verify]');
    if (pay) {
      const patch = { status: pay.dataset.payValue, verified_by: state.user?.id || null };
      const { error } = await supabase.from('payments').update(patch).eq('id', pay.dataset.payVerify);
      if (error) { toast(error.message); return; }
      const { data: row } = await supabase.from('payments').select('order_id,status').eq('id', pay.dataset.payVerify).single();
      if (row && row.status === 'lunas') await supabase.from('orders').update({ payment_status: 'lunas' }).eq('id', row.order_id);
      toast('Pembayaran diverifikasi'); location.reload();
    }
  });

  document.addEventListener('change', async (e) => {
    const st = e.target.closest('[data-order-status]');
    if (st) { await updateOrderStatus(st.dataset.orderStatus, 'status', st.value); return; }
    const op = e.target.closest('[data-order-pay]');
    if (op) { await updateOrderStatus(op.dataset.orderPay, 'payment_status', op.value); return; }
    const cs = e.target.closest('[data-custom-status]');
    if (cs) {
      const { error } = await supabase.from('custom_orders').update({ status: cs.value }).eq('id', cs.dataset.customStatus);
      if (error) toast(error.message); else toast('Status pesanan custom diperbarui');
      return;
    }
    const ps = e.target.closest('[data-pay-status]');
    if (ps) {
      const { error } = await supabase.from('payments').update({ status: ps.value }).eq('id', ps.dataset.payStatus);
      if (error) toast(error.message); else toast('Status pembayaran diperbarui');
    }
  });
}

async function signOut() {
  if (dbReady) await supabase.auth.signOut();
  localStorage.removeItem(LOCAL_PROFILE_KEY);
  state.user = null; state.profile = null; state.role = 'guest';
  location.href = 'index.html';
}

/* ------------------------------------------------------------------ */
/* Testimoni / ulasan                                                  */
/* ------------------------------------------------------------------ */
async function initReviews() {
  const root = $('[data-reviews]');
  if (!root) return;
  let reviews = [];
  const signed = {};
  if (dbReady) {
    const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(12);
    reviews = data || [];
    for (const r of reviews) {
      if (r.image) {
        const { data: s } = await supabase.storage.from('design-uploads').createSignedUrl(r.image, 3600);
        signed[r.id] = s?.signedUrl || '';
      }
    }
  }
  if (!reviews.length) {
    root.innerHTML = '<div class="empty-state"><p>Belum ada testimoni. Ulasan akan tampil setelah pelanggan menyelesaikan transaksi.</p></div>';
    return;
  }
  root.innerHTML = `<div class="review-grid">${reviews.map(r => `
    <article class="review-card">
      ${r.image && signed[r.id] ? `<img src="${esc(signed[r.id])}" alt="Foto produk">` : ''}
      <div class="stars">${'★'.repeat(Number(r.rating) || 5)}${'☆'.repeat(5 - (Number(r.rating) || 5))}</div>
      <p>${esc(r.comment)}</p>
      <div class="who">${esc(r.user_name || 'Pelanggan')} · ${r.created_at ? new Date(r.created_at).toLocaleDateString('id-ID') : ''}</div>
    </article>`).join('')}</div>`;
}

/* ------------------------------------------------------------------ */
/* Event global                                                        */
/* ------------------------------------------------------------------ */
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-pro-add]');
  if (add) {
    e.preventDefault();
    const p = findProduct(add.dataset.proAdd);
    if (p) addToCart({ id: p.id, name: p.name, image: p.image, price: p.price || p.pricePackage || 0, size: p.sizes?.[0] || 'S', color: p.colors?.[0] || 'cream' });
    return;
  }
  const buy = e.target.closest('[data-pro-buy]');
  if (buy) {
    e.preventDefault();
    const p = findProduct(buy.dataset.proBuy);
    if (p) {
      addToCart({ id: p.id, name: p.name, image: p.image, price: p.price || 0, size: p.sizes?.[0] || 'S', color: p.colors?.[0] || 'cream' });
      location.href = 'checkout.html';
    }
    return;
  }
  if (e.target.closest('#pro-add')) {
    const p = findProduct(currentDetailId());
    const qty = Math.max(1, Number($('#pro-qty')?.value) || 1);
    if (p) addToCart({ id: p.id, name: p.name, image: p.image, price: p.price || 0, size: $('#pro-size')?.value || 'S', color: $('#pro-color')?.value || 'cream' }, qty);
    return;
  }
  if (e.target.closest('#pro-buy')) {
    const p = findProduct(currentDetailId());
    const qty = Math.max(1, Number($('#pro-qty')?.value) || 1);
    if (p) {
      addToCart({ id: p.id, name: p.name, image: p.image, price: p.price || 0, size: $('#pro-size')?.value || 'S', color: $('#pro-color')?.value || 'cream' }, qty);
      location.href = 'checkout.html';
    }
    return;
  }
  if (e.target.closest('#pro-wa')) {
    const p = findProduct(currentDetailId());
    if (p) window.open(waUrl(`Halo Ibu War Stitch, saya ingin bertanya tentang ${p.name}.`), '_blank', 'noopener');
    return;
  }
  const rm = e.target.closest('[data-cart-remove]');
  if (rm) {
    state.cart.splice(Number(rm.dataset.cartRemove), 1);
    saveLocalCart(); syncCartToDb(); initCartPage(); return;
  }
  const qty = e.target.closest('[data-cart-qty]');
  if (qty) {
    state.cart[Number(qty.dataset.cartQty)].qty = Math.max(1, Number(qty.value) || 1);
    saveLocalCart(); syncCartToDb(); initCartPage(); return;
  }
  const detail = e.target.closest('[data-order-detail]');
  if (detail) {
    const all = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    const o = all.find(x => x.order_number === detail.dataset.orderDetail);
    if (o) {
      $('#order-detail-box').innerHTML = `
        <div class="panel"><h2>Detail Pesanan ${esc(o.order_number)}</h2>
          <ul class="timeline">${ORDER_STATUS_VALUES.map(([v, l]) => `<li class="${v === o.status ? 'done' : ''}"><strong>${l}</strong><small>${v === o.status ? 'Status saat ini' : ''}</small></li>`).join('')}</ul>
          <p class="pro-hint">Untuk riwayat lengkap dengan tanggal dan catatan admin, pesanan perlu dibuat melalui akun dan Supabase.</p>
        </div>`;
    }
  }
});

document.addEventListener('change', async (e) => {
  const size = e.target.closest('[data-cart-size]');
  if (size) { state.cart[Number(size.dataset.cartSize)].size = size.value; saveLocalCart(); syncCartToDb(); }
  const color = e.target.closest('[data-cart-color]');
  if (color) { state.cart[Number(color.dataset.cartColor)].color = color.value; saveLocalCart(); syncCartToDb(); }
});

window.addEventListener('hashchange', () => {
  if (document.body.dataset.page === 'detail') augmentDetail();
  if (document.body.dataset.page === 'dashboard') initDashboardPage();
  if (document.body.dataset.page === 'admin') initAdminPage();
});

/* ------------------------------------------------------------------ */
/* Inisialisasi                                                        */
/* ------------------------------------------------------------------ */

/* Katalog & galeri publik dibaca dari database. Data dari Supabase digabung
   ke IWS, lalu grid dirender ulang — top-level await tidak selalu menunda
   DOMContentLoaded, jadi render ulang memastikan foto admin tetap tampil. */
function refreshPublicGrids() {
  const productCard = (p) => `
    <article class="product-card reveal" data-id="${esc(p.id)}">
      <div class="product-media"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
        ${p.badge ? `<span class="product-tag">${esc(p.badge)}</span>` : ''}</div>
      <div class="product-body">
        <div class="product-cat">${esc(p.category)}</div>
        <h3 class="product-name">${esc(p.name)}</h3>
        ${p.short ? `<p class="product-desc">${esc(p.short)}</p>` : ''}
        <div class="product-actions"><a class="btn btn-outline btn-sm" href="produk.html#id=${esc(p.id)}">Lihat Detail</a></div>
      </div>
    </article>`;

  $$('[data-product-grid]').forEach(grid => {
    const filter = $('[data-filter].active')?.dataset.filter || 'all';
    const items = (CAT.allProducts?.() || []).filter(p => p.collection === grid.dataset.productGrid);
    grid.innerHTML = items.filter(p => filter === 'all' || p.category === filter).map(productCard).join('');
  });

  $$('[data-featured-grid]').forEach(grid => {
    grid.innerHTML = (grid.dataset.featuredGrid || '').split(',')
      .map(id => (CAT.allProducts?.() || []).find(p => p.id === id)).filter(Boolean)
      .map(productCard).join('');
  });

  const galleryGrid = $('[data-gallery]');
  if (galleryGrid) {
    const filter = $('[data-gallery-filter].active')?.dataset.galleryFilter || 'all';
    galleryGrid.innerHTML = (CAT.gallery || [])
      .filter(g => filter === 'all' || g.type === filter)
      .map(g => `
        <figure class="gallery-item reveal" data-type="${esc(g.type)}">
          <div class="gallery-item-media"><img src="${esc(g.image)}" alt="${esc(g.title)}" loading="lazy"></div>
          <figcaption>${esc(g.title)}</figcaption>
        </figure>`).join('');
    $$('.gallery-item', galleryGrid).forEach(item => item.addEventListener('click', () => {
      const img = $('#lightbox-img');
      const box = $('#lightbox');
      if (img && box) {
        img.src = $('img', item).src;
        box.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    }));
  }
  /* Elemen hasil render ulang tidak lagi diamati IntersectionObserver dari
     app.js, jadi harus langsung diberi kelas `visible` — kalau tidak, foto
     tampak blank karena CSS .reveal menyembunyikannya. */
  $$('[data-product-grid] .reveal, [data-featured-grid] .reveal, [data-gallery] .reveal')
    .forEach(el => el.classList.add('visible'));
  augmentProductCards();
  augmentFamilyCards();
}

async function bootstrapCatalog() {
  const ok = SUPABASE_URL && SUPABASE_KEY &&
    !SUPABASE_URL.includes('YOUR_PROJECT') && !SUPABASE_KEY.includes('YOUR_');
  if (!ok) return;
  let berubah = false;
  try {
    await Promise.race([
      initSupabase(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Supabase lambat')), 5000))
    ]);
    if (!dbReady) return;
    const [{ data: prods }, { data: gals }] = await Promise.all([
      supabase.from('products').select('*').eq('status', 'active').order('name'),
      supabase.from('galleries').select('*').eq('active', true).order('created_at', { ascending: false })
    ]);

    if (prods?.length) {
      const lokal = CAT.allProducts?.() || [];
      const tambahan = prods
        .filter(p => !lokal.some(x => String(x.id) === String(p.legacy_id || '')))
        .map(p => {
          const gallery = Array.isArray(p.gallery) && p.gallery.length
            ? p.gallery : [p.image].filter(Boolean);
          return {
            id: p.id, legacy_id: p.legacy_id, name: p.name,
            collection: p.collection || 'pria', category: p.category || 'Produk',
            price: Number(p.price || 0), stock: Number(p.stock || 0),
            image: p.image || gallery[0] || '', gallery,
            colors: Array.isArray(p.colors) ? p.colors : [],
            sizes: Array.isArray(p.sizes) ? p.sizes : [],
            description: p.description || '', material: p.material || '',
            stitching: p.stitching || '',
            short: p.description ? String(p.description).slice(0, 72) : ''
          };
        });
      CAT.products = [...tambahan, ...(CAT.products || [])];
      berubah = true;
    }

    if (gals?.length) {
      CAT.gallery = [
        ...gals.map(g => ({ title: g.title, image: g.image, type: g.type })),
        ...(CAT.gallery || [])
      ];
      berubah = true;
    }
    if (berubah) refreshPublicGrids();
  } catch (err) {
    console.warn('Katalog Supabase tidak dimuat:', err?.message || err);
  }
}

await bootstrapCatalog();

async function initApp() {
  state.cart = loadLocalCart();
  await initSupabase();
  await refreshSession();
  if (dbReady) await loadSettings();

  injectWhatsApp();
  updateCartBadge();
  augmentProductCards();
  augmentFamilyCards();
  augmentDetail();
  initReviews();

  const page = document.body.dataset.page;
  if (page === 'cart') initCartPage();
  if (page === 'checkout') initCheckoutPage();
  if (page === 'custom') initCustomPage();
  if (page === 'login' || page === 'register' || page === 'forgot') initAuthPage();
  if (page === 'dashboard') initDashboardPage();
  if (page === 'admin') initAdminPage();

  new MutationObserver(() => {
    augmentProductCards();
    augmentFamilyCards();
    if (document.body.dataset.page === 'detail') augmentDetail();
  }).observe(document.body, { childList: true, subtree: true });

  state.ready = true;
  window.IWSPro = { state, addToCart, cartTotal, orderNumber, waUrl, orderMessage, refreshSession };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  /* Top-level await bisa membuat DOMContentLoaded lewat sebelum listener dipasang. */
  initApp();
}
