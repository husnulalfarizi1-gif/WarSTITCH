# Dokumentasi Proposal Sistem WarSTITCH

> **Catatan penting (ruang lingkup dokumen):** Dokumen ini adalah proposal akademik/perencanaan untuk pengembangan sistem WarSTITCH / Ibu War Stitch dari website katalog statis menjadi toko jahit & fashion online. Dokumen ini **tidak mengandung hasil wawancara, observasi lapangan, data transaksi, maupun hasil pengujian nyata** kecuali disebut sebagai kebutuhan/rencana yang ditentukan pemilik. Setiap bagian yang memerlukan data nyata diberi penanda `[DILENGKAPI: ...]`.

---

## 1. Executive Summary

WarSTITCH (Ibu War Stitch) saat ini memiliki website katalog statis yang menampilkan koleksi fashion pria, wanita, busana Melayu keluarga, seragam, galeri, serta informasi tentang dan kontak. Website saat ini berfungsi sebagai media display/katalog (tanpa keranjang, pemesanan, pembayaran, akun, dan dashboard admin).

Proyek ini mengusulkan pengembangan WarSTITCH menjadi sistem toko jahit & fashion online berbasis web dengan backend Supabase. Sistem yang direncanakan mencakup autentikasi customer/admin, manajemen katalog produk, keranjang belanja, checkout, pembayaran, pelacakan pesanan, layanan jahit custom, dashboard admin, serta galeri/testimoni. Tujuan utamanya adalah memperluas jangkauan pemasaran, mempermudah pemesanan, meningkatkan transparansi status pesanan, dan menyediakan data operasional yang lebih rapi untuk pemilik usaha.

**Status saat ini (berdasarkan kondisi repositori saat proposal disusun):**
- Halaman statis yang tersedia: `index.html` (beranda), `pria.html`, `wanita.html`, `melayu.html`, `seragam.html`, `produk.html` (detail produk), `gallery.html` (galeri), `tentang.html`, `kontak.html`.
- Data katalog saat ini disimpan statis di `js/data.js`.
- Belum ada database operasional, autentikasi, transaksi, pembayaran, maupun panel admin.

**Target sistem (rencana/requirement):**
- Frontend web responsif untuk pelanggan dan admin.
- Backend Supabase (Auth, Database/PostgreSQL, Storage, Row Level Security).
- Fitur e-commerce/jahit: katalog, detail produk, keranjang, checkout, pembayaran, pesanan, custom order, pelacakan, galeri, testimoni.

`[DILENGKAPI: ringkasan profil usaha pemilik (nama usaha legal, lokasi operasional, tahun berdiri, kapasitas produksi, jumlah pegawai) berdasarkan data resmi pemilik]`

`[DILENGKAPI: metrik baseline nyata saat ini (jumlah pesanan/bulan, omzet rata-rata, kanal pemesanan existing, kendala operasional paling sering) setelah wawancara/observasi]`

---

## 2. System Request

### Project Sponsor

| Item | Keterangan |
|---|---|
| Project Sponsor | Pemilik usaha Ibu War Stitch / WarSTITCH |
| Peran Sponsor | Penyedia kebutuhan bisnis, pemberi persetujuan ruang lingkup, penyedia data usaha nyata, pengguna utama sisi admin |
| Kontak Sponsor | `[DILENGKAPI: nama lengkap, jabatan/peran, nomor/Email kontak sponsor]` |
| Tim Pengembang | `[DILENGKAPI: nama mahasiswa/tim pengembang, NIM/kelas, dosen pembimbing jika ada]` |

### Business Needs

Kebutuhan bisnis berikut dirumuskan dari permintaan pengembangan yang ditetapkan pemilik (rencana), bukan dari hasil wawancara formal yang terdokumentasi dalam sistem:

1. Mengubah katalog statis menjadi toko jahit & fashion online yang dapat menerima pemesanan.
2. Menyediakan akun pelanggan untuk menyimpan data pemesanan, riwayat pesanan, dan pelacakan status.
3. Menyediakan akun/admin dashboard untuk mengelola produk, pesanan, pembayaran, konten galeri/testimoni, dan pesanan jahit custom.
4. Mendukung alur pembelian produk jadi (katalog → keranjang → checkout → pembayaran → pelacakan).
5. Mendukung layanan jahit custom dengan pengumpulan spesifikasi pesanan (model, ukuran/ukur badan, bahan, catatan, referensi).
6. Menyediakan bukti/status pembayaran dan riwayat status pesanan yang transparan bagi pelanggan.
7. Menyediakan media kepercayaan berupa galeri hasil jahitan dan testimoni pelanggan.

`[DILENGKAPI: validasi dan prioritas kebutuhan bisnis berdasarkan wawancara resmi dengan pemilik]`

### Business Requirements

Persyaratan bisnis tingkat tinggi (ditetapkan sebagai target proyek):

- **BR-01:** Sistem menyediakan katalog produk fashion/jahit yang dapat dikelola admin.
- **BR-02:** Pelanggan dapat mendaftar, login, dan mengelola profil.
- **BR-03:** Pelanggan dapat menambahkan produk ke keranjang dan melakukan checkout.
- **BR-04:** Sistem mencatat pesanan, item pesanan, total, dan status pesanan.
- **BR-05:** Sistem mendukung pencatatan/konfirmasi pembayaran sesuai metode yang disepakati.
- **BR-06:** Pelanggan dapat melacak status pesanan dan riwayat pesanan miliknya.
- **BR-07:** Pelanggan dapat mengajukan pesanan jahit custom dengan detail kebutuhan.
- **BR-08:** Admin dapat mengelola produk, kategori, pesanan, pembayaran, custom order, galeri, dan testimoni.
- **BR-09:** Sistem menampilkan galeri hasil jahitan dan testimoni untuk meningkatkan kepercayaan calon pelanggan.
- **BR-10:** Sistem menyimpan data terstruktur di Supabase dengan kontrol akses yang sesuai.

`[DILENGKAPI: batasan ruang lingkup MVP vs fase lanjutan yang disepakati pemilik]`

### Business Value

Nilai bisnis yang diharapkan (proyeksi manfaat, bukan angka realisasi):

| Nilai Bisnis | Penjelasan | Indikator Pengukuran (diisi setelah implementasi) |
|---|---|---|
| Jangkauan pemasaran lebih luas | Katalog dapat diakses online dan diperbarui terpusat | `[DILENGKAPI: jumlah pengunjung/pertanyaan online per periode]` |
| Proses pemesanan lebih tertib | Pesanan tercatat dalam sistem, mengurangi pencatatan manual | `[DILENGKAPI: waktu proses pemesanan sebelum/sesudah]` |
| Transparansi status pesanan | Pelanggan dapat melihat progres pesanan | `[DILENGKAPI: jumlah komplain status pesanan sebelum/sesudah]` |
| Efisiensi administrasi | Admin mengelola produk/pesanan dari dashboard | `[DILENGKAPI: waktu administrasi harian sebelum/sesudah]` |
| Kepercayaan pelanggan | Galeri/testimoni ditampilkan sebagai bukti hasil jahitan | `[DILENGKAPI: tingkat konversi inquiry menjadi pesanan]` |
| Dasar pengambilan keputusan | Data pesanan/pembayaran tersedia untuk evaluasi usaha | `[DILENGKAPI: laporan yang digunakan pemilik]` |

### Special Issues / Constraints

| Kategori | Isu/Kendala |
|---|---|
| Data nyata | Data wawancara, observasi, volume transaksi, omzet, dan hasil uji belum tersedia saat proposal dibuat; wajib dilengkapi pemilik/tim setelah pengumpulan data. |
| Ruang lingkup | Sistem berkembang dari katalog statis menjadi e-commerce + custom tailoring; perlu prioritas MVP agar implementasi terkendali. |
| Infrastruktur | Bergantung pada layanan Supabase (Auth, PostgreSQL, Storage, RLS) dan konektivitas internet. |
| Pembayaran | Metode pembayaran (transfer manual/gateway) dan alur verifikasi harus dikonfirmasi pemilik. `[DILENGKAPI: metode pembayaran yang disepakati]` |
| Operasional jahit custom | Parameter ukuran, estimasi waktu pengerjaan, dan kebijakan revisi/pembatalan perlu aturan bisnis resmi. `[DILENGKAPI: SOP jahit custom]` |
| Keamanan & privasi | Data akun, alamat, pesanan, dan bukti pembayaran harus dilindungi dengan RLS dan kontrol akses. |
| Perangkat pengguna | Target pengguna memakai perangkat mobile/desktop dengan kualitas jaringan beragam; UI harus responsif dan ringan. |
| Konten | Foto produk, harga, stok/ketersediaan, deskripsi, dan kebijakan toko harus disediakan/validasi oleh pemilik. `[DILENGKAPI: daftar konten final]` |
| Bahasa | Antarmuka utama menggunakan Bahasa Indonesia. |
| Timeline & sumber daya | `[DILENGKAPI: jadwal proyek, anggaran, dan pembagian peran tim]` |

---

## 3. Requirement Definitions

### Functional Requirements

> Keterangan: FR di bawah ini adalah **kebutuhan fungsional yang direncanakan** (requirement target), diturunkan dari permintaan pengembangan pemilik. FR bukan bukti fitur yang sudah terimplementasi.

| ID | Kebutuhan Fungsional | Aktor Utama | Prioritas (usulan) |
|---|---|---|---|
| FR-01 | Sistem menampilkan beranda berisi highlight koleksi, CTA, dan navigasi ke halaman utama. | Pelanggan/Publik | Tinggi |
| FR-02 | Sistem menampilkan katalog produk berdasarkan kategori (pria, wanita, melayu, seragam). | Pelanggan/Publik | Tinggi |
| FR-03 | Sistem menampilkan detail produk (foto, deskripsi, harga, bahan/detail, pilihan varian/ukuran jika ada). | Pelanggan/Publik | Tinggi |
| FR-04 | Sistem menyediakan fitur pencarian/filter produk. | Pelanggan/Publik | Sedang |
| FR-05 | Pengguna dapat mendaftar akun pelanggan. | Pelanggan | Tinggi |
| FR-06 | Pengguna dapat login/logout sebagai pelanggan atau admin. | Pelanggan/Admin | Tinggi |
| FR-07 | Pelanggan dapat melihat dan memperbarui profil dasar (nama, kontak, alamat). | Pelanggan | Sedang |
| FR-08 | Pelanggan dapat menambahkan produk ke keranjang. | Pelanggan | Tinggi |
| FR-09 | Pelanggan dapat mengubah jumlah/menghapus item di keranjang. | Pelanggan | Tinggi |
| FR-10 | Pelanggan dapat melakukan checkout dari keranjang. | Pelanggan | Tinggi |
| FR-11 | Sistem membuat data pesanan dan item pesanan saat checkout berhasil. | Sistem | Tinggi |
| FR-12 | Sistem mendukung pencatatan pembayaran (metode, nominal, bukti/status pembayaran). | Pelanggan/Admin | Tinggi |
| FR-13 | Admin dapat memverifikasi/memperbarui status pembayaran. | Admin | Tinggi |
| FR-14 | Pelanggan dapat melihat daftar pesanan saya dan detail pesanan. | Pelanggan | Tinggi |
| FR-15 | Pelanggan dapat melacak status pesanan (riwayat status). | Pelanggan | Tinggi |
| FR-16 | Pelanggan dapat mengajukan pesanan jahit custom (jenis pakaian, ukuran/catatan, referensi, kontak). | Pelanggan | Tinggi |
| FR-17 | Admin dapat mengelola pesanan jahit custom (review, harga/estimasi, status). | Admin | Tinggi |
| FR-18 | Admin dapat mengelola data kategori dan produk (CRUD). | Admin | Tinggi |
| FR-19 | Admin dapat mengelola pesanan (lihat, ubah status, catat riwayat status). | Admin | Tinggi |
| FR-20 | Admin dapat mengelola galeri hasil jahitan (CRUD/tampil sembunyi). | Admin | Sedang |
| FR-21 | Sistem menampilkan galeri hasil jahitan kepada publik. | Pelanggan/Publik | Sedang |
| FR-22 | Pelanggan dapat memberi ulasan/testimoni untuk produk/pesanan yang memenuhi syarat. | Pelanggan | Sedang |
| FR-23 | Admin dapat memoderasi/menampilkan testimoni. | Admin | Sedang |
| FR-24 | Admin dapat melihat ringkasan dashboard (jumlah pesanan, status, pembayaran, pesanan custom). | Admin | Sedang |
| FR-25 | Sistem menyediakan halaman informasi (tentang, kontak) yang dapat diperbarui. | Admin/Publik | Rendah |

`[DILENGKAPI: penyesuaian prioritas FR (MVP/fase 2) berdasarkan kesepakatan sponsor]`

### Nonfunctional Requirements

| ID | Kebutuhan Nonfungsional | Target/Ukuran (rencana) |
|---|---|---|
| NFR-01 | **Keamanan autentikasi** | Menggunakan Supabase Auth; password tidak disimpan plaintext; sesi login dikelola aman. |
| NFR-02 | **Otorisasi akses data** | RLS Supabase membatasi pelanggan hanya ke data miliknya; admin ke data operasional sesuai peran. |
| NFR-03 | **Privasi data** | Data profil, alamat, pesanan, dan bukti pembayaran hanya dapat diakses pihak berwenang. |
| NFR-04 | **Ketersediaan** | Sistem dapat diakses 24/7 kecuali pemeliharaan terjadwal/dependensi layanan. `[DILENGKAPI: target SLA operasional]` |
| NFR-05 | **Kinerja** | Halaman katalog/detail utama dapat dimuat layak pada koneksi mobile umum. `[DILENGKAPI: target waktu muat spesifik]` |
| NFR-06 | **Responsivitas UI** | Antarmuka usable pada layar mobile, tablet, dan desktop. |
| NFR-07 | **Usability** | Alur belanja/checkout/custom order mudah dipahami pengguna awam; label Bahasa Indonesia jelas. |
| NFR-08 | **Konsistensi data** | Pesanan, item pesanan, pembayaran, dan riwayat status saling terhubung melalui relasi database. |
| NFR-09 | **Auditabilitas** | Perubahan status pesanan/pembayaran tercatat (waktu/aktor). `[DILENGKAPI: level audit yang disepakati]` |
| NFR-10 | **Maintainability** | Struktur kode modular (halaman, komponen, service Supabase) dan terdokumentasi. |
| NFR-11 | **Backup & pemulihan** | Data database/storage memiliki mekanisme backup sesuai kemampuan platform. `[DILENGKAPI: kebijakan backup pemilik/tim]` |
| NFR-12 | **Kompatibilitas browser** | Dapat berjalan di browser modern utama (Chrome/Edge/Firefox/Safari versi terkini). |

---

## 4. Requirement Analysis Strategy

> Bagian ini menjelaskan **strategi/rencana analisis kebutuhan**. Hasil aktual belum dilakukan/didokumentasikan, sehingga seluruh hasil dicantumkan sebagai placeholder.

### Wawancara

**Tujuan:** Menggali kebutuhan bisnis, proses pemesanan saat ini, aturan jahit custom, metode pembayaran, dan ekspektasi pemilik.

**Rencana pelaksanaan:**
- Narasumber utama: pemilik Ibu War Stitch.
- Narasumber tambahan (opsional): admin/pencatat pesanan, pelanggan lama.
- Metode: wawancara semi-terstruktur (tatap muka/online).
- Topik: alur pesanan saat ini, kendala, jenis produk, harga, pembayaran, custom order, pelacakan, kebutuhan laporan.

**Output yang diharapkan:** catatan wawancara, daftar kebutuhan terkonfirmasi, prioritas fitur, aturan bisnis.

`[DILENGKAPI: tanggal wawancara, daftar pertanyaan, transkrip/ringkasan jawaban, dan kesimpulan hasil wawancara]`

### Observasi

**Tujuan:** Memahami proses operasional nyata (penerimaan order, pencatatan, produksi/jahit, serah terima, pembayaran).

**Rencana pelaksanaan:**
- Lokasi: tempat usaha/atelier Ibu War Stitch.
- Objek observasi: alur layanan pelanggan, pencatatan pesanan, penanganan ukuran/custom, konfirmasi pembayaran, penyerahan barang.
- Metode: observasi langsung dan pencatatan alur.

**Output yang diharapkan:** peta proses aktual, titik hambat (pain points), kebutuhan data yang harus masuk sistem.

`[DILENGKAPI: tanggal observasi, hasil pengamatan proses aktual, bottleneck, dan bukti foto/catatan observasi (jika diizinkan)]`

### Analisis Dokumen

**Tujuan:** Meninjau dokumen/artifact yang sudah ada untuk memahami kondisi awal dan kebutuhan data.

**Dokumen yang sudah ditinjau (awal, dari repositori):**
- `README.md` — gambaran website katalog statis.
- `index.html`, `pria.html`, `wanita.html`, `melayu.html`, `seragam.html`, `produk.html`, `gallery.html`, `tentang.html`, `kontak.html` — struktur halaman existing.
- `js/data.js` — struktur data katalog statik (produk, seragam, keluarga Melayu, galeri, kontak).

**Dokumen yang perlu dianalisis lanjutan:**
- Catatan pesanan/pembukuan pemilik.
- Daftar harga dan kebijakan custom order.
- Contoh bukti pembayaran/format konfirmasi order.
- Media foto produk/galeri yang valid digunakan.

**Output yang diharapkan:** daftar field data, aturan bisnis, gap antara proses manual dan sistem target.

`[DILENGKAPI: hasil analisis dokumen usaha nyata (format nota, rekap pesanan, daftar harga, SOP) dan temuan gap]`

---

## 5. User Interface Layer Design

### Use Scenarios

#### Skenario 1 — Pelanggan membeli produk katalog
- **Aktor:** Pelanggan
- **Prasyarat:** Produk aktif tersedia di katalog.
- **Alur utama:** Pelanggan membuka beranda/katalog → melihat detail produk → login/registrasi (jika belum) → menambah ke keranjang → checkout → mengisi data pengiriman/kontak → memilih metode pembayaran → konfirmasi pesanan.
- **Hasil:** Pesanan dan item pesanan tercatat; pelanggan dapat melihat status pesanan.
- **Kondisi alternatif:** Stok/produk tidak tersedia; data checkout tidak lengkap; pembayaran belum dikonfirmasi. `[DILENGKAPI: aturan bisnis stok/ketersediaan]`

#### Skenario 2 — Pelanggan mengajukan jahit custom
- **Aktor:** Pelanggan
- **Prasyarat:** Pelanggan memiliki akun / mengisi kontak valid.
- **Alur utama:** Pelanggan membuka halaman jahit custom → mengisi jenis pakaian, ukuran/catatan, referensi gambar → mengirim permintaan → admin mereview → admin memberi estimasi harga/jadwal → pelanggan menyetujui dan melanjutkan pembayaran.
- **Hasil:** Custom order tercatat dengan status awal.
- **Kondisi alternatif:** Data ukuran tidak lengkap; permintaan revisi; penolakan pesanan. `[DILENGKAPI: SOP estimasi dan revisi custom order]`

#### Skenario 3 — Admin mengelola operasional toko
- **Aktor:** Admin/Pemilik
- **Prasyarat:** Admin login dengan peran admin.
- **Alur utama:** Admin login → membuka dashboard → mengelola produk/kategori → memproses pesanan masuk → memverifikasi pembayaran → memperbarui status pesanan → mengelola galeri/testimoni.
- **Hasil:** Data katalog dan status operasional terbaru tersaji ke pelanggan.
- **Kondisi alternatif:** Bukti pembayaran tidak valid; pesanan dibatalkan. `[DILENGKAPI: kebijakan pembatalan/refund]`

#### Skenario 4 — Pelanggan melacak pesanan
- **Aktor:** Pelanggan
- **Prasyarat:** Pelanggan sudah memiliki pesanan.
- **Alur utama:** Pelanggan login → buka "Pesanan Saya" → pilih pesanan → lihat riwayat status dan informasi pembayaran.
- **Hasil:** Pelanggan mengetahui progres pesanan.
- **Kondisi alternatif:** Pesanan belum diproses; pembayaran ditolak. `[DILENGKAPI: daftar status final yang dipakai usaha]`

### Use Case Diagram

```mermaid
flowchart LR
    Guest[Pengunjung/Calon Pelanggan]
    Customer[Pelanggan]
    Admin[Admin/Pemilik]

    subgraph Sistem_WarSTITCH[Sistem WarSTITCH]
        UC1((Lihat Katalog & Detail Produk))
        UC2((Cari/Filter Produk))
        UC3((Lihat Galeri & Testimoni))
        UC4((Registrasi))
        UC5((Login/Logout))
        UC6((Kelola Profil))
        UC7((Kelola Keranjang))
        UC8((Checkout & Buat Pesanan))
        UC9((Pembayaran / Unggah Bukti))
        UC10((Lihat & Lacak Pesanan))
        UC11((Ajukan Jahit Custom))
        UC12((Beri Testimoni))
        UC13((Kelola Kategori & Produk))
        UC14((Kelola Pesanan & Status))
        UC15((Verifikasi Pembayaran))
        UC16((Kelola Custom Order))
        UC17((Kelola Galeri/Testimoni))
        UC18((Lihat Dashboard))
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4
    Guest --> UC5

    Customer --> UC5
    Customer --> UC6
    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC7
    Customer --> UC8
    Customer --> UC9
    Customer --> UC10
    Customer --> UC11
    Customer --> UC12

    Admin --> UC5
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
```

### Activity Diagram

#### Activity: Checkout Pesanan Produk

```mermaid
flowchart TD
    A([Mulai]) --> B[Pelanggan membuka keranjang]
    B --> C{Keranjang ada item?}
    C -- Tidak --> D[Tampilkan pesan keranjang kosong]
    D --> Z([Selesai])
    C -- Ya --> E[Pelanggan klik checkout]
    E --> F{Sudah login?}
    F -- Tidak --> G[Login / Registrasi]
    G --> H{Login berhasil?}
    H -- Tidak --> Z
    H -- Ya --> I[Isi alamat/kontak & catatan]
    F -- Ya --> I
    I --> J[Pilih metode pembayaran]
    J --> K[Konfirmasi pesanan]
    K --> L[Sistem validasi data & item]
    L --> M{Valid?}
    M -- Tidak --> N[Tampilkan error/perbaiki data]
    N --> I
    M -- Ya --> O[Simpan order & order_items]
    O --> P[Simpan payment/status awal]
    P --> Q[Tampilkan halaman sukses & ringkasan pesanan]
    Q --> Z
```

#### Activity: Pengajuan Jahit Custom

```mermaid
flowchart TD
    A([Mulai]) --> B[Pelanggan buka halaman Jahit Custom]
    B --> C[Isi form custom order]
    C --> D[Kirim permintaan]
    D --> E{Data lengkap?}
    E -- Tidak --> F[Tampilkan validasi form]
    F --> C
    E -- Ya --> G[Simpan custom_order status: menunggu review]
    G --> H[Admin review permintaan]
    H --> I{Disetujui?}
    I -- Tidak --> J[Update status: ditolak/revisi + catatan]
    J --> K[Pelanggan melihat status]
    K --> Z([Selesai])
    I -- Ya --> L[Admin isi estimasi harga/jadwal]
    L --> M[Update status: menunggu persetujuan/pembayaran]
    M --> N[Pelanggan konfirmasi & bayar]
    N --> O[Update status sesuai progres produksi]
    O --> Z
```

### User Interface Design

**Prinsip desain UI (rencana):**
- Bahasa Indonesia, visual bersih, konsisten dengan identitas WarSTITCH (fashion/atelier).
- Mobile-first dan responsif.
- CTA jelas (Lihat Detail, Tambah ke Keranjang, Checkout, Lacak Pesanan).
- Status pesanan/pembayaran ditampilkan dengan label dan warna yang mudah dibedakan.
- Form menggunakan validasi dan pesan error yang jelas.

**Daftar halaman yang direncanakan:**

| Kelompok | Halaman | Fungsi utama |
|---|---|---|
| Pelanggan | Beranda | Highlight koleksi, promosi, CTA ke katalog/custom |
| Pelanggan | Pria | Katalog produk kategori pria |
| Pelanggan | Wanita | Katalog produk kategori wanita |
| Pelanggan | Melayu | Katalog busana Melayu/keluarga |
| Pelanggan | Seragam | Katalog seragam/busana |
| Pelanggan | Jahit Custom | Form pengajuan jahit custom + informasi alur |
| Pelanggan | Detail Produk | Informasi produk, varian, harga, tambah keranjang |
| Pelanggan | Keranjang | Kelola item keranjang |
| Pelanggan | Checkout | Isi data pemesan/pengiriman, ringkasan, konfirmasi |
| Pelanggan | Login | Masuk akun |
| Pelanggan | Registrasi | Daftar akun pelanggan |
| Pelanggan | Dashboard Pelanggan | Ringkasan akun, pesanan terbaru, shortcut |
| Pelanggan | Pesanan Saya | Daftar pesanan dan detail/pelacakan |
| Pelanggan | Galeri | Galeri hasil jahitan/testimoni visual |
| Pelanggan | Tentang | Profil usaha/atelier |
| Pelanggan | Kontak | Informasi kontak dan kanal komunikasi |
| Admin | Dashboard Admin | Ringkasan metrik operasional |
| Admin | Kelola Produk/Kategori | CRUD produk dan kategori |
| Admin | Kelola Pesanan | Daftar pesanan, detail, update status |
| Admin | Kelola Custom Order | Review permintaan custom, estimasi, status |
| Admin | Kelola Pembayaran | Verifikasi pembayaran/bukti bayar |
| Admin | Kelola Galeri/Testimoni | CRUD galeri dan moderasi testimoni |

**Komponen UI utama (rencana):**
- Header/navigasi global + status login.
- Kartu produk (foto, nama, harga, badge).
- Filter/pencarian katalog.
- Halaman detail dengan galeri gambar.
- Tabel/daftar keranjang dan ringkasan checkout.
- Form custom order (upload referensi opsional).
- Timeline status pesanan.
- Dashboard admin dengan kartu ringkasan dan tabel manajemen.

`[DILENGKAPI: wireframe/mockup fidelity tinggi (Figma/gambar) dan hasil usability testing jika dilakukan]`

---

## 6. Physical Architecture Layer Design

### Deployment Diagram

```mermaid
flowchart TB
    subgraph Client[Perangkat Pengguna]
        B1[Browser Mobile/Desktop\nPelanggan]
        B2[Browser Desktop/Mobile\nAdmin]
    end

    subgraph Hosting[Web Hosting / Static Frontend Hosting]
        FE[Aplikasi Web WarSTITCH\nHTML/CSS/JS atau framework frontend]
    end

    subgraph Supabase[Supabase Platform]
        AUTH[Supabase Auth]
        DB[(PostgreSQL Database)]
        STORAGE[(Storage Bucket\nfoto produk/galeri/bukti bayar)]
        RLS[RLS Policies]
        API[Supabase API / PostgREST]
    end

    subgraph External[Layanan Eksternal Opsional]
        PAY[Payment Gateway / Metode Transfer Manual]
        WA[WhatsApp/Email untuk notifikasi manual]
    end

    B1 -->|HTTPS| FE
    B2 -->|HTTPS| FE
    FE -->|HTTPS Auth| AUTH
    FE -->|HTTPS API| API
    API --> DB
    FE -->|Upload/Download| STORAGE
    DB --- RLS
    FE -.->|Konfirmasi/redirect opsional| PAY
    FE -.->|Link komunikasi| WA
```

### Hardware Specifications

> Spesifikasi berikut adalah **kebutuhan minimum yang diusulkan** untuk pengembangan/penggunaan. Belum merupakan hasil uji beban.

#### Sisi Pengguna (Pelanggan/Admin)

| Komponen | Spesifikasi Minimum (usulan) |
|---|---|
| Perangkat | Smartphone Android/iOS atau PC/laptop |
| RAM | 2 GB (mobile) / 4 GB (PC/laptop) |
| Koneksi internet | Stabil, cukup untuk akses web dan upload gambar |
| Layar | Mobile 5" ke atas / desktop 1366x768 ke atas |

#### Sisi Pengembangan (Tim)

| Komponen | Spesifikasi Minimum (usulan) |
|---|---|
| Perangkat | Laptop/PC Windows/macOS/Linux |
| Prosesor | Dual-core setara atau lebih tinggi |
| RAM | 8 GB (disarankan) |
| Storage | 10 GB ruang kosong untuk project/assets |
| Software pendukung | Browser modern, Git, editor kode, Node.js (jika build tool dipakai) |

#### Sisi Server/Platform

| Komponen | Spesifikasi/Peran |
|---|---|
| Hosting frontend | Static hosting/web hosting yang mendukung HTTPS |
| Backend | Supabase managed service (Auth, PostgreSQL, Storage, API) |
| Database | PostgreSQL (dikelola Supabase) |
| Storage file | Supabase Storage bucket |

`[DILENGKAPI: spesifikasi hosting/domain aktual yang dipilih saat deployment]`

### Software Specifications

| Layer | Software/Teknologi | Keterangan |
|---|---|---|
| Frontend | HTML5, CSS3, JavaScript | Basis existing proyek; dapat ditingkatkan sesuai kebutuhan implementasi |
| Backend/BaaS | Supabase | Auth, PostgreSQL, Storage, RLS, API |
| Database | PostgreSQL (Supabase) | Penyimpanan data terstruktur |
| Autentikasi | Supabase Auth | Login/registrasi customer & admin |
| Storage | Supabase Storage | Foto produk, galeri, referensi custom, bukti bayar |
| Browser | Chrome/Edge/Firefox/Safari modern | Target kompatibilitas |
| Version control | Git | Pengelolaan source code |
| Editor | VS Code / editor setara | Pengembangan |
| Diagram dokumentasi | Mermaid (Markdown) | Diagram use case/activity/deployment/ERD |
| OS pengembangan | Windows/macOS/Linux | Lingkungan pengembangan |

`[DILENGKAPI: versi library/framework final yang dipakai saat implementasi]`

---

## 7. System Prototype

> Prototype di bawah ini adalah **rencana tampilan/fungsi halaman** (prototype requirement), bukan bukti implementasi final. Status implementasi saat proposal dibuat: website masih katalog statis.

### Seluruh Halaman Pelanggan

| No | Halaman | Tujuan | Komponen/Konten Utama | Status Saat Proposal |
|---|---|---|---|---|
| 1 | Beranda | Pengenalan brand dan pintu masuk katalog | Hero, kategori, produk unggulan, CTA, galeri singkat | Ada (statis) |
| 2 | Pria | Menampilkan koleksi pria | Grid produk, filter kategori, link detail | Ada (statis) |
| 3 | Wanita | Menampilkan koleksi wanita | Grid produk, filter kategori, link detail | Ada (statis) |
| 4 | Melayu | Menampilkan koleksi Melayu/keluarga | Card paket keluarga, detail koleksi | Ada (statis) |
| 5 | Seragam | Menampilkan koleksi seragam | Grid produk seragam, filter kategori | Ada (statis) |
| 6 | Jahit Custom | Mengajukan pesanan jahit custom | Form jenis pakaian, ukuran/catatan, upload referensi, estimasi/alur | Rencana |
| 7 | Detail Produk | Melihat detail produk | Foto, deskripsi, harga, bahan, ukuran/varian, tombol keranjang | Ada sebagian (statis, tanpa harga/keranjang) |
| 8 | Keranjang | Mengelola item sebelum checkout | Daftar item, qty, subtotal, hapus item, tombol checkout | Rencana |
| 9 | Checkout | Konfirmasi pemesanan | Data pelanggan/alamat, ringkasan order, metode pembayaran, konfirmasi | Rencana |
| 10 | Login | Autentikasi pengguna | Form email/password, tautan registrasi/lupa password | Rencana |
| 11 | Registrasi | Pendaftaran pelanggan | Form nama, email, password, kontak | Rencana |
| 12 | Dashboard Pelanggan | Ringkasan akun pelanggan | Profil singkat, pesanan terbaru, status custom order | Rencana |
| 13 | Pesanan Saya | Pelacakan riwayat pesanan | Daftar pesanan, detail, timeline status, info pembayaran | Rencana |
| 14 | Galeri | Kepercayaan visual hasil jahitan | Grid foto galeri, filter, lightbox | Ada (statis) |
| 15 | Tentang | Profil usaha | Cerita brand, nilai, foto proses | Ada (statis) |
| 16 | Kontak | Kanal komunikasi | WhatsApp, Instagram, email, alamat, form pesan | Ada (statis) |

### Seluruh Halaman Admin

| No | Halaman Admin | Tujuan | Komponen/Konten Utama | Status Saat Proposal |
|---|---|---|---|---|
| 1 | Dashboard Admin | Monitoring operasional | Kartu metrik (pesanan baru, diproses, selesai, pembayaran pending, custom order) | Rencana |
| 2 | Kelola Kategori | Manajemen kategori katalog | Tabel kategori, tambah/edit/nonaktifkan | Rencana |
| 3 | Kelola Produk | Manajemen produk | CRUD produk, harga, stok/status, foto, deskripsi | Rencana |
| 4 | Kelola Pesanan | Manajemen pesanan produk | Daftar pesanan, detail item, update status, riwayat status | Rencana |
| 5 | Kelola Custom Order | Manajemen pesanan jahit custom | Daftar permintaan, detail ukuran/referensi, estimasi, status | Rencana |
| 6 | Kelola Pembayaran | Verifikasi pembayaran | Daftar pembayaran, bukti bayar, status verifikasi | Rencana |
| 7 | Kelola Galeri | Manajemen konten galeri | Upload/hapus/publish foto galeri | Rencana |
| 8 | Kelola Testimoni/Review | Moderasi testimoni | Daftar review, approve/hide, balasan/catatan internal | Rencana |
| 9 | Pengaturan Toko | Pengaturan umum | Kontak toko, jam buka, alamat, rekening/metode bayar | Rencana |

`[DILENGKAPI: screenshot/wireframe tiap halaman setelah desain UI dibuat]`

### Form Pemesanan

Rencana form pemesanan dibagi menjadi dua jenis:

#### A. Form Checkout (Pesanan Produk Katalog)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| Nama penerima | Text | Ya | Nama pemesan/penerima |
| No. WhatsApp/telepon | Text | Ya | Kontak konfirmasi |
| Email | Email | Opsional/Ya | Tergantung kebijakan akun; bisa otomatis dari profil |
| Alamat pengiriman/pengambilan | Textarea | Ya | `[DILENGKAPI: apakah mendukung kirim/ambil di toko]` |
| Catatan pesanan | Textarea | Tidak | Catatan tambahan |
| Metode pembayaran | Select | Ya | Transfer manual/gateway `[DILENGKAPI: metode final]` |
| Bukti pembayaran | File upload | Kondisional | Wajib jika transfer manual |
| Ringkasan item | Read-only list | Ya | Item, qty, harga, subtotal, total |

#### B. Form Jahit Custom

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| Nama pelanggan | Text | Ya | Bisa otomatis dari profil |
| Kontak (WA/telepon) | Text | Ya | Untuk konfirmasi |
| Jenis pakaian | Select/Text | Ya | Contoh: gamis, kebaya, kemeja, seragam, melayu |
| Kategori/untuk siapa | Select | Ya | Pria/wanita/anak/keluarga |
| Ukuran/ukuran badan | Textarea/structured fields | Ya | `[DILENGKAPI: format ukuran standar usaha]` |
| Bahan/warna | Text/Select | Opsional | Sesuai ketersediaan |
| Referensi desain | File upload/URL | Opsional | Foto contoh/model |
| Jumlah pcs | Number | Ya | Jumlah potong |
| Tanggal dibutuhkan | Date | Opsional | Deadline permintaan |
| Catatan tambahan | Textarea | Tidak | Detail khusus |

`[DILENGKAPI: aturan validasi final dan dokumen persetujuan desain/ukuran custom]`

### Dashboard

#### Dashboard Pelanggan (rencana)

| Widget/Bagian | Isi |
|---|---|
| Profil singkat | Nama, kontak, alamat default |
| Pesanan terbaru | 3-5 pesanan terakhir + status |
| Custom order aktif | Permintaan custom yang sedang diproses |
| Aksi cepat | Lihat katalog, ajukan custom, buka keranjang |

#### Dashboard Admin (rencana)

| Widget/Bagian | Isi |
|---|---|
| Ringkasan pesanan | Jumlah pesanan baru/diproses/selesai/dibatalkan |
| Ringkasan pembayaran | Pembayaran menunggu verifikasi/terverifikasi/gagal |
| Ringkasan custom order | Permintaan baru, review, produksi, selesai |
| Produk aktif | Jumlah produk/kategori aktif |
| Pesanan terbaru | Tabel pesanan terbaru untuk tindakan cepat |
| Notifikasi tugas | Pesanan perlu diproses, bukti bayar perlu cek `[DILENGKAPI: kebutuhan notifikasi]` |

### Pengelolaan Pesanan

Rencana alur pengelolaan pesanan:

1. **Pesanan masuk** — dibuat dari checkout/custom order.
2. **Verifikasi** — admin cek data pesanan dan pembayaran.
3. **Diproses** — pesanan disiapkan/dijahit.
4. **Siap diambil/dikirim** — sesuai metode pemenuhan.
5. **Selesai** — pesanan diterima pelanggan.
6. **Dibatalkan/ditolak** — jika tidak valid atau disepakati batal.

**Status pesanan yang diusulkan (dapat disesuaikan):**
- `pending` (menunggu)
- `menunggu_pembayaran`
- `pembayaran_diverifikasi`
- `diproses`
- `siap_diambil`
- `dikirim` (opsional)
- `selesai`
- `dibatalkan`

**Data pengelolaan yang dicatat:**
- Identitas pesanan, pelanggan, waktu dibuat.
- Item pesanan dan total.
- Status pembayaran.
- Riwayat perubahan status (`order_status_history`) beserta waktu dan catatan.
- Catatan admin/pelanggan.

`[DILENGKAPI: SOP final status pesanan, durasi produksi, kebijakan pembatalan, dan kebijakan pengiriman/pengambilan]`

---

## 8. Database Design

> Desain database berikut adalah **rancangan awal** untuk implementasi Supabase/PostgreSQL. Nama tabel/field dapat disesuaikan saat implementasi.

### ERD

```mermaid
erDiagram
    PROFILES ||--o{ CARTS : "memiliki"
    PROFILES ||--o{ ORDERS : "membuat"
    PROFILES ||--o{ CUSTOM_ORDERS : "mengajukan"
    PROFILES ||--o{ REVIEWS : "menulis"
    PROFILES ||--o{ ORDER_STATUS_HISTORY : "mengubah"

    CATEGORIES ||--o{ PRODUCTS : "mengelompokkan"
    PRODUCTS ||--o{ CART_ITEMS : "dimasukkan"
    PRODUCTS ||--o{ ORDER_ITEMS : "dipesan"
    PRODUCTS ||--o{ REVIEWS : "menerima"

    CARTS ||--o{ CART_ITEMS : "berisi"

    ORDERS ||--o{ ORDER_ITEMS : "memiliki"
    ORDERS ||--o{ PAYMENTS : "memiliki"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "memiliki_riwayat"
    ORDERS ||--o{ REVIEWS : "dapat_direview"

    SETTINGS {
        uuid id PK
        string key
        string value
        timestamptz updated_at
    }

    PROFILES {
        uuid id PK
        uuid auth_user_id FK
        string full_name
        string phone
        string email
        text address
        string role
        timestamptz created_at
    }

    CATEGORIES {
        uuid id PK
        string name
        string slug
        text description
        boolean is_active
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        string name
        string slug
        text description
        numeric price
        string image_url
        boolean is_active
        timestamptz created_at
    }

    CARTS {
        uuid id PK
        uuid user_id FK
        string status
        timestamptz created_at
        timestamptz updated_at
    }

    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid product_id FK
        int quantity
        numeric unit_price
        text note
    }

    ORDERS {
        uuid id PK
        uuid user_id FK
        string order_number
        string status
        numeric total_amount
        text shipping_address
        text note
        timestamptz created_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        string product_name_snapshot
        int quantity
        numeric unit_price
        numeric subtotal
    }

    CUSTOM_ORDERS {
        uuid id PK
        uuid user_id FK
        string category
        text measurements
        text design_note
        string reference_image_url
        string status
        numeric estimated_price
        timestamptz created_at
    }

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        string method
        numeric amount
        string status
        string proof_url
        string reference_no
        timestamptz paid_at
    }

    ORDER_STATUS_HISTORY {
        uuid id PK
        uuid order_id FK
        string old_status
        string new_status
        text note
        uuid changed_by FK
        timestamptz created_at
    }

    GALLERIES {
        uuid id PK
        string title
        string image_url
        string category
        boolean is_published
        timestamptz created_at
    }

    REVIEWS {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        uuid order_id FK
        int rating
        text comment
        boolean is_approved
        timestamptz created_at
    }
```

### Struktur Tabel

#### 1. `profiles`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID profil |
| auth_user_id | uuid (FK, unique) | Referensi user Supabase Auth |
| full_name | varchar/text | Nama lengkap |
| phone | varchar | Nomor WA/telepon |
| email | varchar | Email |
| address | text | Alamat default |
| role | varchar | `customer` / `admin` |
| created_at | timestamptz | Waktu dibuat |

#### 2. `settings`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID setting |
| key | varchar (unique) | Nama konfigurasi (mis. kontak, jam buka, rekening) |
| value | text/jsonb | Nilai konfigurasi |
| updated_at | timestamptz | Waktu update |

#### 3. `categories`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID kategori |
| name | varchar | Nama kategori |
| slug | varchar (unique) | Slug URL |
| description | text | Deskripsi |
| is_active | boolean | Status aktif |

#### 4. `products`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID produk |
| category_id | uuid (FK) | Relasi ke `categories` |
| name | varchar | Nama produk |
| slug | varchar (unique) | Slug URL |
| description | text | Deskripsi produk |
| price | numeric | Harga |
| image_url | text | Foto utama |
| is_active | boolean | Tampil/nonaktif |
| created_at | timestamptz | Waktu dibuat |

#### 5. `carts`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID keranjang |
| user_id | uuid (FK) | Pemilik keranjang (`profiles`) |
| status | varchar | `active` / `converted` / `abandoned` |
| created_at | timestamptz | Waktu dibuat |
| updated_at | timestamptz | Waktu update |

#### 6. `cart_items`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID item keranjang |
| cart_id | uuid (FK) | Relasi ke `carts` |
| product_id | uuid (FK) | Relasi ke `products` |
| quantity | int | Jumlah |
| unit_price | numeric | Harga satuan saat ditambahkan |
| note | text | Catatan item |

#### 7. `orders`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID order |
| user_id | uuid (FK) | Pemilik order (`profiles`) |
| order_number | varchar (unique) | Nomor order |
| status | varchar | Status order |
| total_amount | numeric | Total tagihan |
| shipping_address | text | Alamat/keterangan ambil-kirim |
| note | text | Catatan |
| created_at | timestamptz | Waktu dibuat |

#### 8. `order_items`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID item order |
| order_id | uuid (FK) | Relasi ke `orders` |
| product_id | uuid (FK, nullable) | Relasi ke `products` (referensi) |
| product_name_snapshot | varchar/text | Nama produk saat transaksi |
| quantity | int | Jumlah |
| unit_price | numeric | Harga satuan saat transaksi |
| subtotal | numeric | Subtotal |

#### 9. `custom_orders`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID custom order |
| user_id | uuid (FK) | Pemohon (`profiles`) |
| category | varchar | Jenis/kategori custom |
| measurements | text/jsonb | Ukuran/catatan ukuran |
| design_note | text | Catatan desain |
| reference_image_url | text | Referensi gambar |
| status | varchar | Status permintaan custom |
| estimated_price | numeric | Estimasi harga |
| created_at | timestamptz | Waktu dibuat |

#### 10. `payments`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID pembayaran |
| order_id | uuid (FK) | Relasi ke `orders` |
| method | varchar | Metode bayar |
| amount | numeric | Nominal |
| status | varchar | `pending`/`verified`/`failed`/`refunded` (usulan) |
| proof_url | text | Bukti bayar |
| reference_no | varchar | Nomor referensi |
| paid_at | timestamptz | Waktu bayar |

#### 11. `order_status_history`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID riwayat |
| order_id | uuid (FK) | Relasi ke `orders` |
| old_status | varchar | Status lama |
| new_status | varchar | Status baru |
| note | text | Catatan perubahan |
| changed_by | uuid (FK) | Profil admin/pengubah |
| created_at | timestamptz | Waktu perubahan |

#### 12. `galleries`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID galeri |
| title | varchar | Judul/caption |
| image_url | text | URL gambar |
| category | varchar | Kategori galeri |
| is_published | boolean | Tampil publik |
| created_at | timestamptz | Waktu dibuat |

#### 13. `reviews`
| Kolom | Tipe (usulan) | Keterangan |
|---|---|---|
| id | uuid (PK) | ID review |
| user_id | uuid (FK) | Penulis review (`profiles`) |
| product_id | uuid (FK, nullable) | Produk yang direview |
| order_id | uuid (FK, nullable) | Order terkait |
| rating | int | Skor rating (mis. 1-5) |
| comment | text | Isi testimoni |
| is_approved | boolean | Moderasi admin |
| created_at | timestamptz | Waktu dibuat |

### Relasi Antarentitas

Daftar relasi utama:

1. **profiles 1..N carts** — satu pelanggan dapat memiliki banyak keranjang (umumnya 1 aktif).
2. **carts 1..N cart_items** — satu keranjang berisi banyak item.
3. **products 1..N cart_items** — satu produk dapat muncul di banyak item keranjang.
4. **profiles 1..N orders** — satu pelanggan dapat membuat banyak pesanan.
5. **orders 1..N order_items** — satu pesanan memiliki banyak item pesanan.
6. **products 1..N order_items** — satu produk dapat muncul di banyak item pesanan (snapshot harga/nama tetap disimpan di order_items).
7. **orders 1..N payments** — satu pesanan dapat memiliki satu atau lebih catatan pembayaran (mis. cicilan/ulang bayar; kebijakan final `[DILENGKAPI: satu order satu pembayaran atau multi]`).
8. **orders 1..N order_status_history** — satu pesanan memiliki riwayat status.
9. **profiles 1..N custom_orders** — satu pelanggan dapat mengajukan banyak custom order.
10. **profiles 1..N reviews** — satu pelanggan dapat menulis banyak review.
11. **products 1..N reviews** — satu produk dapat memiliki banyak review.
12. **orders 1..N reviews** — satu order dapat dikaitkan ke review (opsional, sesuai kebijakan).
13. **categories 1..N products** — satu kategori memiliki banyak produk.
14. **profiles (admin) 1..N order_status_history** — admin/petugas yang mengubah status tercatat melalui `changed_by`.
15. **settings** — tabel konfigurasi (key-value), tidak selalu berelasi langsung ke transaksi, tetapi dipakai oleh sistem/admin.

**Catatan integritas & keamanan data (rencana):**
- Gunakan foreign key untuk menjaga konsistensi relasi.
- Gunakan enum/check constraint untuk status (`orders`, `payments`, `custom_orders`, `carts`).
- Simpan snapshot nama/harga di `order_items` agar riwayat pesanan tidak berubah saat produk diupdate.
- Terapkan Supabase RLS: pelanggan hanya akses data miliknya; admin akses data operasional.
- Simpan file (gambar/bukti bayar) di Supabase Storage dan referensinya di kolom URL.

---

## Catatan Penutup

- Dokumen ini adalah **proposal/rancangan**. Implementasi teknis, desain UI final, dan skema SQL final dapat berubah sesuai hasil validasi kebutuhan.
- **Angka/transaksi nyata (jumlah pesanan, omzet, waktu produksi aktual, biaya, tingkat kepuasan, hasil pengujian) wajib diisi pemilik setelah sistem dipakai atau setelah data operasional dikumpulkan.**
- Seluruh placeholder `[DILENGKAPI: ...]` harus dilengkapi sebelum dokumen digunakan sebagai laporan akhir/skripsi/dokumen akademik final.
