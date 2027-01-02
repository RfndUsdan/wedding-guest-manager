# Temu — Pengelolaan Tamu Pernikahan

Aplikasi pengelolaan daftar tamu bergaya spreadsheet. Frontend React + Vite, database PostgreSQL dan autentikasi Supabase, siap dibangun dan di-deploy ke Vercel.

## Fitur

- Tambah, edit langsung pada sel, dan hapus tamu.
- Peringatan nama duplikat saat tambah atau edit, mengabaikan kapital dan spasi berlebih. Pilih OK untuk tetap menyimpan atau Batal untuk membatalkan. Pemeriksaan memakai daftar yang sudah dimuat; muat ulang untuk mengambil perubahan dari perangkat lain.
- Data nama, kategori (Teman Ayah, Teman Ibu, Mempelai Pria, Mempelai Wanita), alamat, nomor HP, metode (Langsung / WhatsApp), status (Sudah dikirim / Belum dikirim).
- Klik sel teks untuk mengedit; Enter atau keluar dari sel untuk menyimpan, Escape untuk batal. Dropdown langsung menyimpan perubahan.
- Pencarian, filter kategori/metode/status, pengurutan, pagination 10–100 per halaman, statistik dan persentase progres.
- Ekspor daftar yang sedang difilter sebagai CSV (dapat dibuka di Excel).
- Impor CSV melalui **Impor CSV → Unduh template CSV → Pilih file → Impor**. Ganti/hapus data contoh template terlebih dahulu. Maksimal 500 tamu dan 1 MB per file; simpan sebagai CSV UTF-8 (koma, titik koma, atau tab). Kolom: `Nama Tamu,Kategori,Alamat,Nomor HP,Metode Undangan,Status`. Nama wajib, kolom lain opsional; default kategori Teman Ayah, metode Langsung, status Belum dikirim. Kategori mendukung label aplikasi atau `ayah/ibu/pria/wanita`; metode `Langsung/WhatsApp` atau `langsung/wa`; status `Sudah dikirim/Belum dikirim` atau `true/false`. Simpan nomor HP sebagai teks agar nol awal tidak hilang di Excel.
- Impor menampilkan pratinjau dan kesalahan per record CSV (baris alamat multiline tetap dihitung satu record). Semua kesalahan harus diperbaiki sebelum penyimpanan. Nama duplikat dalam file atau daftar yang dimuat dilewati secara default, tetapi opsi ini bisa dimatikan. Impor menambah baris baru ke akun aktif, tidak memperbarui baris lama. File ekspor aplikasi dapat digunakan kembali. Satu impor Supabase menggunakan satu INSERT atomik. Jika koneksi terputus saat menyimpan, muat ulang daftar untuk memeriksa hasil sebelum mengulang impor.
- Cetak daftar melalui tombol **Cetak daftar** dalam format A4 landscape, atau pilih **Simpan sebagai PDF** pada dialog cetak browser. Seluruh hasil pencarian/filter dicetak sesuai urutan aktif, bukan hanya halaman tabel yang terlihat. Reset filter untuk mencetak semua tamu.
- Buka WhatsApp dari baris dengan metode WhatsApp dan nomor HP valid. Aplikasi tidak mengirim pesan otomatis; ubah status secara manual setelah undangan dikirim.
- Login email/kata sandi dan Row Level Security (RLS). Setiap akun mengelola daftar sendiri.
- Mode demo (data fiktif, simpan hanya di browser, jangan masukkan informasi pribadi).

## 1. Jalankan secara lokal
### Pembaruan kolom Keterangan (Biasa / VIP)

Gunakan dropdown **Semua keterangan / Biasa / VIP** di atas tabel untuk menyaring tamu. Filter dapat digabungkan dengan pencarian dan filter lain, serta berlaku pada ekspor CSV dan cetakan. Tombol **Reset** mengembalikan pilihan ke Semua keterangan.

Untuk database yang sudah digunakan, jalankan seluruh isi `supabase/migrations/20270101_guest_type.sql` melalui **Supabase → SQL Editor → New query → Run**, **sebelum deploy frontend baru**. Migrasi menambahkan `guest_type` dengan default `biasa`; tamu lama otomatis menjadi Biasa. Untuk database baru gunakan `supabase/schema.sql` terbaru.

Dropdown Keterangan tersedia pada formulir tambah tamu dan dapat diedit langsung di tabel. Kolom ini juga ada pada hasil cetak, ekspor, template dan pratinjau impor CSV. Isi `Keterangan` dengan `Biasa` atau `VIP`; CSV lama tanpa kolom ini tetap diterima sebagai Biasa.


Gunakan Node.js >=22. Buka terminal di folder proyek:

```bash
npm ci
npm run dev
```

Buka URL yang muncul (biasanya http://localhost:5173). Jika belum ada konfigurasi Supabase, aplikasi menampilkan mode demo.

## 2. Hubungkan ke Supabase

1. Buat project baru di https://supabase.com/dashboard.
2. Buka **SQL Editor** → buat query baru. Salin semua isi file `supabase/schema.sql`, lalu jalankan. Skema membuat tabel tamu, indeks, trigger, grant dan empat kebijakan RLS.
3. Buka **Authentication → Users**. Buat akun pengelola menggunakan email dan password yang kuat, serta pastikan akun sudah dikonfirmasi/aktif agar bisa masuk. Aplikasi tidak mempunyai form pendaftaran publik. Untuk penggunaan privat, nonaktifkan pendaftaran pengguna baru di pengaturan Authentication.
4. Melalui dashboard Supabase, salin **Project URL** dan **Publishable key** (atau anon/public key untuk project lama). Jangan gunakan secret key atau service_role.
5. Salin `.env.example` menjadi `.env.local` dan isi, misalnya:

```env
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx
```

   Jika hanya tersedia anon key, gunakan `VITE_SUPABASE_ANON_KEY` dan hapus baris publishable key.

6. Hentikan dan jalankan kembali `npm run dev`. Halaman login muncul; masuk dengan akun pengelola yang dibuat. Data demo tidak dipindahkan ke Supabase. Tambahkan tamu sebenarnya setelah login.

**Keamanan:** publishable key boleh ada pada frontend. Perlindungan data ditentukan oleh grant dan RLS di database. Jangan pernah memasukkan secret key / service_role ke variabel `VITE_`, repository maupun frontend. Untuk memastikan konfigurasi benar, buat dua akun pengujian sementara, masukkan data contoh dari masing-masing akun, dan pastikan keduanya tidak bisa membaca atau mengubah daftar akun lain. Pengguna belum login tidak boleh membaca tabel. Hapus akun pengujian setelah selesai.

## 3. Hosting di Vercel

1. Buat repository GitHub dan unggah file proyek (jangan commit file .env.local).
2. Di https://vercel.com/new, impor repository tersebut.
3. Pilih Framework Preset **Vite**, Root Directory folder proyek (atau root repo jika file berada di root), Install Command `npm ci`, Build Command `npm run build`, Output Directory `dist`. Konfigurasi dasar sudah ada pada `vercel.json`.
4. Masukkan dua **Environment Variables** yang sama seperti langkah 2, untuk lingkungan Production (dan Preview jika diperlukan).
5. Klik Deploy. Setelah deployment berhasil, buka URL Vercel; pastikan halaman login muncul, bukan banner mode demo.
6. Uji tambah, edit, hapus, filter, dan refresh halaman dengan data fiktif. Pastikan data tetap ada setelah logout/login kembali.
7. Jika variabel lingkungan diubah, lakukan deployment ulang karena Vite mengompilasi nilai variabel pada waktu build.

## Pemasangan aplikasi PWA

Temu bisa dipasang dari website pada URL HTTPS (termasuk Vercel). Tidak memerlukan repository atau APK terpisah.

- **Android (Chrome/Edge):** buka URL website, tekan **Pasang aplikasi** jika tersedia, atau gunakan menu browser → **Instal aplikasi / Tambahkan ke layar utama**. Tombol mengikuti dukungan dan kelayakan pemasangan browser.
- **iPhone/iPad:** buka website di Safari → **Bagikan** → **Tambahkan ke Layar Utama** → **Tambah**.
- **Desktop (Chrome/Edge):** gunakan ikon instal di address bar atau tombol **Pasang aplikasi**.

Service worker menyimpan aset tampilan aplikasi agar pembukaan berikutnya lebih cepat. Login, pemuatan dan penyimpanan data Supabase tetap membutuhkan internet. Data/API Supabase tidak disimpan dalam cache service worker; fitur sinkronisasi perubahan offline belum tersedia. Mode demo tetap menggunakan localStorage seperti sebelumnya.

Saat versi baru tersedia, banner **Perbarui** muncul. Simpan perubahan terlebih dahulu, lalu tekan tombol tersebut untuk memuat versi baru. Jika banner belum muncul setelah deployment, tutup dan buka ulang aplikasi dengan koneksi internet. Pembaruan tidak memaksa reload saat sedang mengisi formulir.

Untuk pengujian PWA lokal gunakan build produksi:

```bash
npm run build
npm run preview
```

Buka URL localhost yang ditampilkan. Service worker tidak aktif pada `npm run dev`. Untuk pengujian di HP, gunakan URL HTTPS deployment Vercel; alamat HTTP LAN biasa tidak memenuhi syarat service worker.

Pemeriksaan manual setelah deployment:
1. Pastikan manifest dan service worker terlihat di DevTools → Application.
2. Pasang aplikasi dan buka dari ikon layar utama; pastikan terbuka sebagai aplikasi mandiri.
3. Login, tambah/edit tamu contoh, dan pastikan data tetap ada setelah aplikasi dibuka ulang.
4. Setelah satu kunjungan online, putuskan internet dan buka ulang aplikasi: tampilan aplikasi dapat dimuat dan pesan offline muncul; operasi Supabase memerlukan internet.
5. Deploy perubahan baru, buka ulang aplikasi online, lalu gunakan banner pembaruan.
6. Coba **Cetak daftar**; banner PWA tidak disertakan dalam cetakan.

Ikon tersedia di `public/icons/`. Untuk membuat ulang ikon bawaan di Windows, jalankan `powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1` dari root project.

## Struktur database

Tabel `public.guests`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Pemilik data (mengacu ke auth.users), default pengguna aktif |
| name | text | Nama tamu, wajib |
| category | text | ayah / ibu / pria / wanita |
| address | text | Alamat opsional |
| phone | text | Nomor HP opsional (teks agar angka 0 di awal tidak hilang) |
| delivery_method | text | langsung / wa |
| sent | boolean | Status pengiriman, default false |
| guest_type | text | Keterangan biasa / vip, default biasa |
| created_at | timestamptz | Waktu pembuatan |
| updated_at | timestamptz | Waktu perubahan terakhir |

RLS membatasi operasi SELECT, INSERT, UPDATE dan DELETE pada baris dengan `user_id = auth.uid()`. Tidak ada akses untuk role anon.

## Struktur proyek

```text
wedding-guest-manager/
├── src/
│   ├── main.jsx       # UI dashboard, login, CRUD dan dialog
│   ├── store.js       # Supabase client + database / demo
│   ├── style.css      # Tampilan responsif
│   ├── utils.js       # Validasi, filter, CSV, normalisasi HP
│   └── utils.test.js  # Unit test
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

## Pengujian

```bash
npm test
npm run build
npm run preview
```

Pengujian unit mencakup normalisasi nomor HP, validasi, filter kombinasi, dan keamanan ekspor CSV. Pengujian database secara live memerlukan project Supabase milik Anda.

## Batasan desain saat ini

- Satu daftar per akun pengelola; belum ada workspace kolaboratif lintas akun.
- Status dikirim adalah catatan manual, tidak terhubung ke API WhatsApp dan bukan bukti pesan telah diterima.
- Belum ada impor XLSX langsung, undangan digital, pengelompokan acara, atau RSVP.
- Mode demo berbeda dari Supabase dan tidak boleh digunakan menyimpan daftar tamu nyata.
- Database belum terhubung ke akun Supabase tertentu dan aplikasi belum di-deploy ke Vercel karena membutuhkan project serta akun hosting Anda.

Dokumentasi resmi:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/reference/javascript/auth
- https://vercel.com/docs/frameworks/frontend/vite
