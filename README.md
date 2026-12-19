# IBU WAR STITCH — Toko Jahit & Fashion Online

Website WarSTITCH yang dikembangkan dari katalog statis menjadi toko jahit dan fashion
online dengan pemesanan, keranjang, pembayaran, pelacakan pesanan, akun pelanggan,
dashboard admin, dan database Supabase. Desain, warna, logo, foto, serta halaman lama
tetap dipertahankan.

## Halaman

### Halaman pelanggan
- `index.html` — Beranda
- `pria.html` — Fashion Pria
- `wanita.html` — Fashion Wanita
- `melayu.html` — Keluarga Melayu
- `seragam.html` — Seragam & Busana
- `jahit-custom.html` — Jahit Custom
- `produk.html` — Detail produk (`#id=...`)
- `keranjang.html` — Keranjang belanja
- `checkout.html` — Checkout + unggah bukti pembayaran
- `login.html`, `registrasi.html` — Autentikasi
- `dashboard.html` — Dashboard pelanggan
- `pesanan-saya.html`, `riwayat-transaksi.html`, `alamat-saya.html`, `profil-saya.html` — Halaman turunan dashboard
- `gallery.html` — Galeri + testimoni
- `tentang.html` — Tentang Kami
- `kontak.html` — Kontak

### Halaman admin
- `admin.html` — Dashboard admin (hash `#dashboard`, `#produk`, `#kategori`, `#pesanan`, `#custom`, `#pelanggan`, `#pembayaran`, `#laporan`, `#galeri`, `#pengaturan`)

## Struktur kode

- `css/style.css` — sistem desain asli WarSTITCH
- `css/pro.css` — komponen pemesanan, akun, keranjang, dan dashboard
- `js/data.js` — katalog asli (sumber foto dan identitas produk)
- `js/chrome.js` — header/footer/overlay bersama
- `js/app.js` — katalog, filter, pencarian, galeri, detail lama
- `js/config.js` — konfigurasi Supabase dan nomor WhatsApp (**isi oleh pemilik**)
- `js/app-pro.js` — Supabase client, auth, keranjang, checkout, custom order, dashboard, testimoni
- `supabase/schema.sql` — seluruh tabel, relasi, RLS, storage bucket, dan seed awal
- `PANDUAN_SUPABASE.md` — tutorial langkah demi langkah menghubungkan website ke Supabase
- `DOKUMENTASI_PROPOSAL.md` — dokumentasi proposal akademik (bagian `[DILENGKAPI: ...]` diisi pemilik)

## Konfigurasi yang wajib dilakukan pemilik

1. Buat proyek di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh isi `supabase/schema.sql` sekali saja.
3. Buka **Authentication → Users**, tambahkan user `husnulalfarizi1@gmail.com` dan passwordnya.
4. Di **SQL Editor**, jalankan:
   ```sql
   update public.profiles
   set role = 'admin', full_name = 'Admin WarSTITCH'
   where email = 'husnulalfarizi1@gmail.com';
   ```
5. Isi `js/config.js`:
   ```js
   window.IWS_CONFIG = {
     supabaseUrl: 'https://XXXX.supabase.co',
     supabaseAnonKey: 'sb_publishable_...',
     adminEmail: 'husnulalfarizi1@gmail.com',
     whatsappNumber: '6289606943542'
   };
   ```
   Gunakan **Publishable key** (`sb_publishable_...`) atau anon key lama (`eyJ...`). Jangan gunakan Secret key/`service_role`.
6. Di Supabase **Table Editor → settings**, isi nomor WhatsApp, alamat, jam buka, serta detail pembayaran yang sebenarnya. Nilai `whatsapp_number` akan mengganti nomor WA di seluruh situs.
7. Semua upload foto dilakukan dari `admin.html` (menu **Upload Foto** dan **Manajemen Produk**). Foto masuk ke bucket `product-images` / `gallery-images` otomatis; tidak perlu mengunggah manual lewat dashboard Supabase.
8. Deploy ke GitHub Pages seperti biasa. Frontend tetap statis; Supabase bertindak sebagai backend.

## Catatan keamanan

- Password dikelola Supabase Auth; tidak disimpan sebagai teks biasa di frontend.
- Row Level Security aktif: pelanggan hanya melihat data miliknya.
- Dashboard admin hanya bisa diakses oleh `husnulalfarizi1@gmail.com` dengan role `admin`; fungsi `is_admin()` di database juga membatasi akses tulis/upload hanya untuk email tersebut.
- Bukti pembayaran dan referensi desain disimpan di bucket privat; admin melihatnya lewat tautan bertanda tangan. Foto galeri/produk disimpan di bucket publik dan diunggah langsung dari dashboard admin.
- Status pembayaran tidak otomatis "lunas" sebelum admin memverifikasi.

## Status fitur

Semua fitur yang diminta sudah terpasang dan terhubung dengan Supabase: katalog + harga/ukuran/warna/stok, detail produk, jahit custom, keranjang, checkout, auth, dashboard pelanggan, dashboard admin, pembayaran + verifikasi, pelacakan status, WhatsApp, galeri/testimoni, dan dokumentasi proposal.

Bagian yang masih bergantung pada data nyata pemilik: kredensial Supabase, akun admin, pengaturan toko/rekening, serta isian `[DILENGKAPI: ...]` pada dokumen proposal. Nomor WhatsApp dan email admin sudah terisi.
