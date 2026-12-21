# tautanku — panduan pemasangan

Platform link-in-bio: landing page, daftar/masuk (Google & email), dashboard pengguna,
halaman publik `tautanku.my.id/username`, dan panel admin.

## Isi folder

| File / folder | Fungsi |
|---|---|
| `index.html` | Landing page publik |
| `masuk/` | Daftar & masuk (Google atau email), lalu pilih username |
| `dashboard/` | Pengguna mengatur profil, avatar, tema, tautan, rekomendasi |
| `admin/` | Panel admin: statistik, cari, tangguhkan, aktifkan, hapus halaman |
| `404.html` | Menampilkan halaman publik `/username` (trik GitHub Pages) |
| `alat/` | Alat gratis: kompres gambar, ubah format JPG/PNG/WebP, gambar → PDF (diproses di browser) |
| `twibbon/` | Halaman twibbon publik: pengunjung memasang foto ke bingkai & mengunduh |
| `ketentuan/` | Ketentuan layanan & kebijakan privasi |
| `assets/config.js` | **Tempat menempel konfigurasi Firebase** |
| `firestore.rules` | Aturan keamanan database (ditempel ke Firebase) |
| `CNAME` | Domain: tautanku.my.id |

## 0. Coba dulu (mode demo)

Tanpa Firebase, situs otomatis berjalan dalam **mode demo**: semua akun dan halaman hanya
tersimpan di browser yang dipakai. Akun pertama yang mendaftar otomatis jadi admin.
Cocok untuk mencoba alur sebelum online sungguhan.

## 1. Buat project Firebase (gratis)

1. Buka https://console.firebase.google.com → **Add project** → nama `tautanku`.
   Google Analytics boleh dimatikan.
2. Paket **Spark (gratis)** sudah cukup untuk tahap awal. Tidak perlu kartu kredit.

## 2. Aktifkan login

1. **Build → Authentication → Get started**.
2. Tab **Sign-in method** → aktifkan **Google** (isi email dukungan) dan **Email/Password**.
3. Tab **Settings → Authorized domains** → **Add domain** → `tautanku.my.id`.

## 3. Buat database

1. **Build → Firestore Database → Create database**.
2. Lokasi: **asia-southeast2 (Jakarta)**. Mode: **production**.
3. Tab **Rules** → hapus isinya → tempel seluruh isi `firestore.rules` → **Publish**.

## 4. Sambungkan website ke Firebase

1. **Project settings** (ikon gerigi) → **Your apps** → ikon **</>** (Web) → nama `tautanku` → Register.
2. Salin bagian `firebaseConfig` (apiKey, authDomain, projectId, appId).
3. Buka `assets/config.js`, isi bagian `FIREBASE` dengan nilai tersebut.

> `apiKey` Firebase memang boleh terlihat publik. Keamanan data dijaga oleh `firestore.rules`,
> bukan oleh kerahasiaan apiKey.

## 5. Online-kan di GitHub Pages

1. Buat repo baru, misalnya `tautanku`, **Public**.
2. Unggah **seluruh isi** folder ini (bukan foldernya) ke repo, lalu Commit.
3. **Settings → Pages** → Deploy from a branch → `main` / `(root)` → Save.
4. **Custom domain**: `tautanku.my.id` → Save.
5. DNS di registrar tautanku.my.id (sama seperti aufst.my.id):
   - 4 record **A** untuk `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **CNAME** `www` → `khaerulmahruf.github.io`
6. Setelah DNS check hijau, centang **Enforce HTTPS**.

## 6. Jadikan akunmu admin

1. Daftar di https://tautanku.my.id/masuk/ dan pilih username.
2. Firebase Console → **Authentication → Users** → salin **User UID** akunmu.
3. **Firestore Database → Start collection** → Collection ID: `admins`
   → Document ID: *(tempel UID)* → field `role` (string) = `admin` → Save.
4. Buat **kata sandi admin**:
   - Buka https://tautanku.my.id/admin/ → klik **"Belum mengatur kata sandi admin? Buat hash…"**
   - Ketik kata sandi admin baru (minimal 8 karakter, beda dengan kata sandi akunmu) → **Buat hash** → salin hasilnya.
   - Firestore → **Start collection** → Collection ID: `adminSecret` → Document ID: `main`
     → field `hash` (string) = *(tempel hash)* → Save.
5. Muat ulang `/admin/`, masukkan kata sandi admin → panel terbuka. Sesi berlaku maksimal 12 jam,
   atau sampai kamu menekan **Kunci** / **Keluar**.

**Lapisan keamanan admin:** (1) harus login dengan akun yang terdaftar di `admins`,
(2) harus memasukkan kata sandi admin. Keduanya dicek oleh aturan Firebase di server,
jadi tidak bisa dilewati dengan mengutak-atik halaman. Hash kata sandi di `adminSecret`
tidak bisa dibaca dari website; kata sandi aslinya tidak disimpan di mana pun.
Untuk mengganti kata sandi admin, buat hash baru dan timpa field `hash`.

Admin tidak bisa ditambahkan dari website (aturan keamanan melarangnya), hanya dari Firebase Console.
Di **mode demo**, kata sandi admin dibuat langsung di halaman `/admin/` saat pertama kali dibuka.

## Batasan versi ini (perlu diketahui)

- **Halaman profil belum terbaca Google** dan pratinjau saat dibagikan masih umum, karena
  GitHub Pages hanya menyajikan file statis (profil ditampilkan lewat `404.html`).
  Jika nanti butuh SEO per profil, perlu hosting dengan server (misalnya Firebase Hosting + Functions).
- **Belum ada unggah gambar.** Avatar dan gambar produk memakai alamat gambar (URL).
  Firebase Storage untuk project baru memerlukan paket berbayar (Blaze).
- **Belum ada statistik klik** per tautan.
- **Login Google di browser bawaan Instagram/TikTok** bisa ditolak oleh Google.
  Pengunjung tetap bisa melihat halaman; yang mau daftar sebaiknya membuka situs di Chrome/Safari
  atau memakai daftar dengan email.
- Username tidak bisa diganti (supaya tautan di bio tidak rusak).

## Pembagian peran

- **Pengguna** mengatur sendiri isi dan tampilannya di dashboard: nama, bio, stiker, teks berjalan,
  avatar (inisial/ikon/gambar), tema terang/gelap, warna aksen, font (Modern/Klasik/Bulat/Terminal),
  latar (Bertekstur/Polos/Titik/Kotak/Cahaya), sudut kartu (Bulat/Halus/Tegas), tombol utama,
  sosial media, tautan dengan ukuran dan warna kartu masing-masing, **agenda acara** (tombol daftar,
  lokasi, simpan ke Google Calendar / kalender HP), dan **twibbon** (maks. 10 per pengguna; bingkai PNG
  transparan disimpan di Firestore maks. ~900 KB setelah dikompres otomatis; foto pengunjung diproses di
  perangkat mereka dan tidak diunggah).
- **Admin** mengelola platform: tab **Pengguna** (statistik, kunjungan per halaman, cari, edit halaman pengguna, tangguhkan, aktifkan, hapus, ekspor CSV),
  tab **Laporan** (laporan pengunjung), tab **Twibbon** (sembunyikan/hapus), tab **Admin** (tambah/cabut admin lewat username), dan
  tab **Pengaturan platform** (buka/tutup pendaftaran, pengumuman untuk semua pengguna, info teknis).
  Penutupan pendaftaran juga dijaga oleh `firestore.rules`, bukan hanya oleh tampilan.

## Moderasi

Di panel admin: **Tangguhkan** menyembunyikan halaman dari publik (pemilik melihat alasannya
di dashboard), **Aktifkan** mengembalikannya, **Hapus** menghapus halaman dan username secara permanen.
Akun login pengguna tetap ada di Authentication; hapus manual di Firebase Console bila perlu.
