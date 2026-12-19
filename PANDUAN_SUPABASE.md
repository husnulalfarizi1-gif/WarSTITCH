# Panduan Menghubungkan WarSTITCH ke Supabase

Ikuti langkah ini satu per satu. Total waktu kurang lebih 10–15 menit.

---

## Langkah 1 — Siapkan proyek Supabase

1. Buka https://supabase.com/dashboard dan login.
2. Klik proyek WarSTITCH Anda (atau **New project** jika belum ada).
   - Simpan **Database Password** di tempat aman.
   - Pilih region terdekat (Singapore paling umum untuk Indonesia).
3. Tunggu status proyek menjadi **Active**.

---

## Langkah 2 — Ambil Project URL dan API key

1. Klik tombol **Connect** di kanan atas dashboard, atau buka
   **Project Settings** (ikon gear) → **API Keys**.
2. Salin dua nilai ini:

   | Nilai | Contoh | Dipakai di |
   |---|---|---|
   | **Project URL** | `https://abcdefghijkl.supabase.co` | `js/config.js` → `supabaseUrl` |
   | **Publishable key** | `sb_publishable_...` | `js/config.js` → `supabaseAnonKey` |

   Dashboard terbaru menyebutnya **Publishable key** — pengganti anon key lama
   dan aman dipasang di browser. Kalau proyek Anda masih menampilkan **anon key**
   lama yang diawali `eyJ...`, key itu juga masih bisa dipakai (meski Supabase
   akan menghapusnya pada 2027).

> ⚠️ **Jangan** pakai **Secret key** (`sb_secret_...`) atau **service_role**
> (`eyJ...` bagian secret). Keduanya bypass RLS dan tidak boleh dikirim ke browser.

---

## Langkah 3 — Jalankan schema database

1. Di menu kiri Supabase, klik **SQL Editor**.
2. Klik **+ New query**.
3. Buka file `supabase/schema.sql` di folder proyek ini, **copy seluruh isinya**,
   lalu paste ke kolom query.
4. Klik **Run** (atau tekan `Ctrl+Enter`).
5. Pastikan muncul pesan **Success. No rows returned** / tanpa error merah.

Schema ini membuat 13 tabel (`profiles`, `settings`, `categories`, `products`,
`carts`, `cart_items`, `orders`, `order_items`, `custom_orders`, `payments`,
`order_status_history`, `galleries`, `reviews`), RLS, storage bucket, dan data awal.

> Aman dijalankan ulang: tabel memakai `create table if not exists` dan seed
> memakai `on conflict ... do update`.

---

## Langkah 4 — Buat akun admin

1. Klik **Authentication** → **Users** → **Add user** → **Create new user**.
2. Isi:
   - Email: `husnulalfarizi1@gmail.com`
   - Password: password kuat pilihan Anda
   - Centang **Auto Confirm User** agar langsung bisa login.
3. Klik **Create user**.

---

## Langkah 5 — Berikan role admin

1. Kembali ke **SQL Editor** → **+ New query**.
2. Paste dan jalankan:

```sql
update public.profiles
set role = 'admin', full_name = 'Admin WarSTITCH'
where email = 'husnulalfarizi1@gmail.com';
```

3. Jika hasilnya **0 rows updated** (profil belum terbentuk), jalankan ini juga:

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, 'Admin WarSTITCH', 'admin'
from auth.users
where email = 'husnulalfarizi1@gmail.com'
on conflict (id) do update set role = 'admin', full_name = excluded.full_name;
```

4. Cek hasilnya:

```sql
select email, role from public.profiles;
```

Baris `husnulalfarizi1@gmail.com` harus ber-role `admin`.

> 🔒 **Akses admin terkunci hanya untuk email tersebut.** Fungsi `is_admin()` di
> `supabase/schema.sql` kini memeriksa **role = admin DAN email =
> `husnulalfarizi1@gmail.com`**. Walaupun ada user lain yang role-nya diubah,
> mereka tetap tidak bisa membuka `admin.html`, mengubah data, atau mengunggah
> foto. Jika Anda sudah menjalankan schema lama, **jalankan ulang
> `supabase/schema.sql`** (atau hanya fungsi `is_admin()` saja) supaya aturan ini aktif.

---

## Langkah 6 — Isi `js/config.js`

Buka file `js/config.js` dengan editor teks, lalu ganti dua placeholder:

```js
window.IWS_CONFIG = {
  supabaseUrl: 'https://abcdefghijkl.supabase.co', // ← Project URL Anda
  supabaseAnonKey: 'eyJhbGciOi...',                 // ← anon public key Anda
  adminEmail: 'husnulalfarizi1@gmail.com',
  whatsappNumber: '6289606943542'
};
```

Simpan file. Sekarang website otomatis memakai Supabase — kode di `app-pro.js`
tidak lagi memakai localStorage sebagai pengganti database.

---

## Langkah 7 — Lengkapi pengaturan toko (opsional tapi disarankan)

Schema sudah mengisi nomor WhatsApp `6289606943542` dan email
`husnulalfarizi1@gmail.com`. Data lain masih contoh dan perlu Anda sesuaikan.

Di Supabase: **Table Editor** → tabel **settings** → edit baris berikut:

| key | Contoh nilai |
|---|---|
| `store_address` | Alamat toko sebenarnya |
| `store_hours` | Jam buka toko |
| `bank_name` | BCA / BNI / Mandiri, dll. |
| `bank_account_name` | Nama pemilik rekening |
| `bank_account_number` | Nomor rekening |
| `qris_image_url` | URL gambar QRIS (upload dulu ke Storage → bucket `gallery-images`) |
| `dp_percent` | `50` |

Nilai `whatsapp_number` di tabel ini akan mengganti nomor WA di seluruh situs.

---

## Langkah 8 — Upload foto dari dashboard admin

1. Buka `admin.html` dan login dengan `husnulalfarizi1@gmail.com`.
2. Pilih menu **Upload Foto** di sidebar dashboard:
   - Isi judul, pilih kategori, lalu pilih **satu atau beberapa foto**
     (JPG/PNG/WebP, maks. 5 MB per foto).
   - Klik **Unggah & Tampilkan Foto**.
   - Foto masuk ke bucket **`gallery-images`** di Supabase Storage dan langsung
     tampil di halaman **Galeri** website.
   - Tombol **Hapus** pada daftar galeri juga menghapus file dari Storage.
   - **Anda tidak perlu membuka Supabase sama sekali untuk mengunggah, melihat,
     atau menghapus foto.** Supabase hanya berjalan di belakang layar.
3. Untuk foto produk, buka menu **Manajemen Produk**:
   - Pilih **Foto utama produk** dan, jika perlu, **Foto tambahan** (bisa banyak).
   - Foto masuk ke bucket **`product-images`** dan tersimpan di tabel `products`.
   - Jika tidak mengganti foto saat mengedit, foto lama tetap dipertahankan.
4. Foto/produk yang ditambahkan admin langsung tampil di halaman **Galeri** dan
   halaman koleksi (**Pria/Wanita/Melayu/Seragam**). Katalog lama di `js/data.js`
   tetap tampil sebagai data bawaan, jadi tidak ada foto yang hilang.

Semua aksi upload dilindungi RLS: hanya akun pemilik yang bisa menulis ke bucket
tersebut.

---

## Langkah 9 — Deploy dan uji

1. Commit dan push perubahan:
   ```bash
   git add js/config.js
   git commit -m "Hubungkan Supabase"
   git push origin main
   ```
2. Tunggu GitHub Pages selesai build, lalu buka
   https://husnulalfarizi1-gif.github.io/WarSTITCH/
3. Uji alur berikut:

   - [ ] Registrasi akun baru → cek di **Authentication → Users**
   - [ ] Login → menu "Akun Saya" muncul di header
   - [ ] Tambah produk ke keranjang → checkout → cek tabel `orders` & `order_items`
   - [ ] Unggah bukti transfer → cek bucket `payment-proofs` dan status `menunggu verifikasi`
   - [ ] Login sebagai admin → buka `admin.html` → verifikasi pembayaran → status jadi `lunas`
   - [ ] Ubah status pesanan → cek tabel `order_status_history`
   - [ ] Kirim jahit custom → cek tabel `custom_orders`
   - [ ] Beri testimoni dari pesanan selesai → cek tabel `reviews`
   - [ ] Upload foto galeri → cek bucket `gallery-images` dan tabel `galleries`
   - [ ] Upload foto produk → cek bucket `product-images`
   - [ ] Coba buka `admin.html` dari akun pelanggan → harus muncul "Akses ditolak"

---

## Langkah 10 — Troubleshooting

| Masalah | Penyebab umum | Solusi |
|---|---|---|
| Tetap memakai keranjang localStorage | URL/key masih placeholder atau salah ketik | Cek `js/config.js`, lalu hard refresh (`Ctrl+F5`) |
| Login gagal / "Invalid login credentials" | User belum dibuat atau email belum terkonfirmasi | Cek **Authentication → Users**, aktifkan **Auto Confirm** |
| Error `row-level security policy` saat menyimpan | Schema belum dijalankan | Ulangi Langkah 3 |
| `permission denied for table ...` / `42501` | Hak GRANT belum ada di proyek | Jalankan ulang `supabase/schema.sql` (bagian **9b) GRANT**) |
| Admin website kosong / "akses ditolak" | Role belum `admin` atau email bukan `husnulalfarizi1@gmail.com` | Ulangi Langkah 4–5 dan jalankan ulang `supabase/schema.sql` |
| Nomor WhatsApp tidak berubah | `settings.whatsapp_number` meng-override config | Edit baris `whatsapp_number` di Table Editor |
| Tombol WA mengarah ke nomor lama | Browser cache | Hard refresh / buka tab baru |

---

## Ringkasan singkat

**Supabase → Project Settings → API** → salin URL + anon key →
tempel ke `js/config.js` → **SQL Editor** → jalankan `supabase/schema.sql` →
**Auth → Users** → buat admin → SQL promosi role admin → push ke GitHub.

Jika Anda kirim **Project URL** dan **anon key** ke saya, saya bisa mengisi
`js/config.js` dan membantu menguji alurnya bersama Anda.
