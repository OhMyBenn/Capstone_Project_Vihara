# Panduan instalasi Vihara Samantabhadra Palembang

Panduan ini menggunakan **Samantabhadra-Kritik-Saran.zip**. Laravel 13 menyediakan API dan menyimpan data di MySQL. React 19 menampilkan website melalui Vite. Keduanya berjalan di terminal terpisah pada komputer yang sama.

| Kondisi Anda | Mulai di sini |
| --- | --- |
| Baru pertama kali memasang proyek | [Instalasi baru](#instalasi-baru) |
| Sudah memasang versi MySQL dan ingin menambahkan fitur kritik dan saran | [Pembaruan MySQL](#pembaruan-mysql) |
| Sudah selesai memasang dan ingin membuka website lagi | [Menjalankan kembali website](#menjalankan-kembali-website) |
| Menemui pesan kesalahan | [Pemecahan masalah](#pemecahan-masalah) |

## Instalasi baru

### 1. Siapkan perangkat lunak

Gunakan versi berikut untuk instalasi lokal di Windows, macOS, atau Linux. Klik nama perangkat lunak untuk membuka situs resminya.

| Perangkat lunak | Versi yang disarankan | Cara memeriksa di terminal |
| --- | --- | --- |
| [PHP](https://www.php.net/downloads.php) | 8.3 atau lebih baru | `php -v` |
| [Composer](https://getcomposer.org/download/) | 2.x | `composer --version` |
| [MySQL Community Edition](https://dev.mysql.com/downloads/mysql/) | 8.0 | `mysql --version` untuk klien, `SELECT VERSION();` untuk server |
| [Node.js](https://nodejs.org/en/download) dan npm | Node.js 24 LTS atau 22.12+ pada seri 22 | `node -v` dan `npm -v` |

Instalasi ini telah diuji dengan PHP 8.3.37 dan MySQL Community Edition 8.0.46. Gunakan `composer install` agar versi paket mengikuti `backend/composer.lock` yang kompatibel dengan PHP 8.3.

- Pastikan layanan **MySQL** aktif. Siapkan akses administrator MySQL untuk membuat database dan akun aplikasi. Anda dapat menggunakan MySQL Workbench, phpMyAdmin, atau terminal.
- Jalankan `php -m` untuk memeriksa ekstensi PHP. Pastikan PDO, **pdo_mysql**, mbstring, openssl, fileinfo, DOM, XML dan XMLWriter aktif. Versi PHP yang terpasang bersama paket server lokal bisa berbeda dari PHP di terminal. Periksa dengan `php --ini`.
- Pastikan komputer tersambung ke internet untuk mengunduh dependensi. Laravel dan Vite sudah menyediakan server pengembangan lokal.

### 2. Ekstrak proyek

Ekstrak ZIP **kode sumber**. Berkas demo HTML hanya untuk mencoba tampilan. Buka folder `samantabhadra` di VS Code atau pengelola berkas. Folder tersebut harus berisi susunan berikut.

```text
samantabhadra/
├── README.md
├── backend/
│   ├── .env.example
│   ├── artisan
│   ├── composer.json
│   ├── composer.lock
│   └── database/
│       └── samantabhadra.sql
└── frontend/
    ├── package.json
    ├── package-lock.json
    └── vite.config.js
```

Buka terminal di folder `samantabhadra`. Di VS Code, pilih **Terminal → New Terminal**. Di Windows, Anda juga bisa membuka folder itu di File Explorer, mengetik `cmd` di bilah alamat, lalu menekan Enter.

### 3. Buat database dan akun MySQL

Jika sudah memiliki database kosong dan akun yang dapat membuat tabel di dalamnya, lanjutkan ke langkah 4 dengan data koneksi tersebut.

Bila memakai terminal, masuk ke MySQL dengan perintah berikut. Ketik kata sandi administrator saat diminta. Karakter yang diketik biasanya tidak terlihat.

```sh
mysql -h 127.0.0.1 -u root -p
```

Jalankan SQL berikut di prompt `mysql>`, editor SQL MySQL Workbench, atau tab **SQL** di phpMyAdmin. Ganti `GANTI_DENGAN_PASSWORD_UNIK` dengan kata sandi baru yang kuat. Simpan kata sandi tersebut untuk langkah 4.

```sql
CREATE DATABASE samantabhadra CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'samantabhadra_app'@'127.0.0.1' IDENTIFIED BY 'GANTI_DENGAN_PASSWORD_UNIK';
GRANT ALL PRIVILEGES ON samantabhadra.* TO 'samantabhadra_app'@'127.0.0.1';
```

Jika menggunakan prompt MySQL, ketik `exit` lalu tekan Enter untuk kembali ke terminal biasa. Akun aplikasi ini dapat menjalankan migrasi pada database `samantabhadra`.

### 4. Pasang Laravel dan atur koneksi

Di **terminal 1**, mulai dari folder `samantabhadra`. Jalankan setiap baris secara berurutan.

```sh
cd backend
composer install
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate
```

Perintah terakhir membuat `APP_KEY` untuk instalasi baru. Pertahankan nilainya. Buka **backend/.env** dengan editor teks. Sesuaikan baris yang sudah ada, lalu simpan. Gunakan kata sandi akun aplikasi dari langkah 3.

```dotenv
APP_ENV=local
APP_URL=http://localhost:9000
APP_TIMEZONE=Asia/Jakarta

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=samantabhadra
DB_USERNAME=samantabhadra_app
DB_PASSWORD="GANTI_DENGAN_PASSWORD_UNIK"
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
```

Biarkan `DB_URL` tidak disetel agar Laravel menggunakan nilai di atas. Pastikan nama berkas tetap `.env` tanpa akhiran `.txt`. Jangan membagikan berkas ini.

### 5. Buat tabel dan isi data awal

Dari folder `backend`, muat ulang konfigurasi.

```sh
php artisan config:clear
```

**Pilih satu cara saja untuk database kosong.** Cara A paling sederhana.

**Cara A — Laravel**

```sh
php artisan migrate --seed
```

Laravel membuat tabel, termasuk `feedback`, lalu mengisi profil, agenda dan contoh album.

**Cara B — Impor SQL melalui phpMyAdmin**

Pilih database kosong `samantabhadra`, buka tab **Impor**, pilih berkas `backend/database/samantabhadra.sql`, lalu jalankan impor. Berkas ini sudah memuat tabel, riwayat migrasi, dan data awal. Lewati cara A jika memakai cara ini.

**Cara C — Impor SQL melalui klien MySQL**

Dari folder `backend`, jalankan `mysql -h 127.0.0.1 -u samantabhadra_app -p samantabhadra`. Setelah masuk, ketik `SOURCE database/samantabhadra.sql;` lalu `exit`.

Sesudah salah satu cara selesai, periksa status dari terminal biasa di folder `backend`.

```sh
php artisan migrate:status
```

Semua migrasi, termasuk `create_feedback_table`, seharusnya berstatus **Ran**.

### 6. Aktifkan akses admin

Di terminal 1, buat kunci admin acak.

```sh
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
```

Salin hasil 64 karakter ke baris `VIHARA_ADMIN_TOKEN=` di **backend/.env**, tepat setelah tanda `=`. Simpan berkas dan simpan salinan kunci di pengelola kata sandi. Kunci ini digunakan saat masuk admin. Biarkan `APP_KEY` dan kata sandi MySQL tetap terpisah.

Jika hanya ingin membuka halaman publik, biarkan `VIHARA_ADMIN_TOKEN` kosong. Akses admin akan dinonaktifkan.

### 7. Jalankan backend dan frontend

**Terminal 1** masih berada di folder `backend`. Jalankan Laravel dan biarkan terminal ini terbuka.

```sh
php artisan config:clear
php artisan serve --host=127.0.0.1 --port=9000
```

Buka [API profil dan agenda](http://127.0.0.1:9000/api/vihara). Jika muncul teks JSON yang memuat `profile`, `events`, dan `albums`, backend sudah dapat membaca data.

**Terminal 2** dibuka dari folder `samantabhadra`. Pasang dependensi frontend dan jalankan Vite.

```sh
cd frontend
npm ci
npm run dev
```

Biarkan terminal 2 terbuka. Vite meneruskan permintaan `/api` ke Laravel pada port 9000. Untuk instalasi lokal ini, pengaturan bawaan di `frontend/vite.config.js` sudah cukup.

### 8. Periksa hasil instalasi

| Halaman | Hasil yang diharapkan |
| --- | --- |
| [Beranda](http://localhost:3000/) | Foto vihara, profil, kegiatan, dan dokumentasi tampil. |
| [Kritik dan Saran](http://localhost:3000/#kritik-saran) | Formulir di footer menyediakan pilihan **Website** dan **Acara**. |
| [Panel pengurus](http://localhost:3000/kelola) | Masuk dengan kunci dari langkah 6 untuk melihat pengaturan dan kotak masuk. |

Untuk menguji penyimpanan di **instalasi lokal**, kirim satu pesan percobaan melalui footer. Muat ulang halaman, masuk sebagai admin dan pilih **Lihat masukan**. Jika pesan muncul, pengiriman dari React dan penyimpanan di MySQL sudah berfungsi. Pesan percobaan ikut tersimpan di database.

## Menjalankan kembali website

Pastikan MySQL aktif. Buka dua terminal dari folder `samantabhadra`.

**Terminal 1 — Laravel**

```sh
cd backend
php artisan serve --host=127.0.0.1 --port=9000
```

**Terminal 2 — React**

```sh
cd frontend
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Tekan **Ctrl+C** di masing-masing terminal untuk menghentikan server. Pada penggunaan rutin, lewati instalasi dependensi, pembuatan kunci, migrasi dan impor SQL.

## Pembaruan MySQL

Gunakan bagian ini jika versi MySQL sebelumnya sudah berisi data vihara.

1. Cadangkan seluruh database, `backend/.env`, `backend/storage`, dan gambar tambahan di `frontend/public/images`. Gunakan ekspor MySQL atau phpMyAdmin untuk mencakup pesan pengunjung.
2. Hentikan kedua server. Pasang kode baru sambil mempertahankan konfigurasi lama, termasuk `APP_KEY`, `VIHARA_ADMIN_TOKEN`, koneksi database, dan foto yang sudah diunggah.
3. Dari folder `backend`, jalankan perintah berikut.

   ```sh
   composer install
   php artisan config:clear
   php artisan migrate
   php artisan migrate:status
   ```

4. Dari folder `frontend`, jalankan `npm ci`. Untuk pengembangan lokal, [jalankan kembali website](#menjalankan-kembali-website). Untuk hosting, jalankan `npm run build` lalu terapkan isi `frontend/dist`.
5. Periksa profil, agenda, album dan menu **Lihat masukan**.

**Hindari `migrate:fresh` dan `migrate:refresh` pada database berisi data.** Keduanya dapat menghapus tabel beserta isinya. Pembaruan ini cukup memakai migrasi yang belum dijalankan. Lewati impor SQL, seeder dan pembuatan kunci baru.

## Pemecahan masalah

| Gejala | Yang perlu diperiksa |
| --- | --- |
| `php`, `composer`, `node`, atau `npm` tidak dikenali | Pastikan program sudah terpasang dan foldernya masuk ke PATH. Buka ulang terminal, lalu ulangi pemeriksaan versi. |
| PowerShell memblokir `npm.ps1` | Jalankan `npm.cmd ci` dan `npm.cmd run dev` atau gunakan Command Prompt. |
| `Could not open input file: artisan` atau `package.json` tidak ditemukan | Gunakan folder `backend` untuk Artisan dan Composer, serta `frontend` untuk npm. |
| Composer melaporkan versi PHP atau ekstensi tidak cocok | Periksa `php -v`, `php --ini`, dan `composer check-platform-reqs --lock`. Sesuaikan PHP yang dipakai terminal. |
| `could not find driver` | Aktifkan `pdo_mysql` di berkas konfigurasi yang ditunjukkan oleh `php --ini`. Periksa `php -m` lalu mulai ulang Laravel. |
| MySQL `1045 Access denied` atau `1049 Unknown database` | Cocokkan nama database, akun, host, izin dan kata sandi dengan langkah 3. Jalankan `php artisan config:clear` setelah mengubah `.env`. |
| MySQL `Connection refused` | Aktifkan layanan MySQL dan periksa `DB_HOST` serta `DB_PORT`. Port bawaan adalah 3306. |
| `Table ... feedback doesn't exist` | Periksa `php artisan migrate:status`, lalu jalankan `php artisan migrate` di folder `backend`. |
| Website gagal memuat informasi | Buka [API lokal](http://127.0.0.1:9000/api/vihara). Pastikan terminal 1 berjalan di port 9000. Untuk galat 500, periksa `backend/storage/logs/laravel.log` dan izin tulis folder `storage` serta `bootstrap/cache`. |
| Port 3000 atau 9000 sudah terpakai | Periksa apakah proyek sudah berjalan. Hentikan salinan server lama dengan Ctrl+C. Jika port backend diubah, sesuaikan juga tujuan proxy di `frontend/vite.config.js` lalu mulai ulang Vite. |
| Admin gagal masuk | Periksa `VIHARA_ADMIN_TOKEN` di `backend/.env`, jalankan `php artisan config:clear` dan mulai ulang Laravel. Masukkan nilai kuncinya saja. |

## Halaman pengurus

Di bagian bawah beranda pilih **Masuk admin**, masukkan kunci pengurus dari langkah 6 lalu tekan **Masuk**. Bilah **Mode edit** akan muncul di atas halaman. Klik **Keluar** setelah selesai. Kunci disimpan dalam memori halaman sampai keluar atau memuat ulang halaman.

Akses pengelolaan nonaktif jika kunci kosong atau kurang dari 32 karakter. Untuk mencabut akses, ganti kunci di server dan muat ulang konfigurasi. Jangan memasukkannya ke folder frontend, kode publik, atau variabel `VITE_`. Gunakan HTTPS untuk akses jarak jauh.

## Kritik dan Saran

- Buka bagian bawah beranda atau gunakan tautan `/#kritik-saran`. Tanpa masuk akun, pengunjung dapat memilih **Website** atau **Acara**, mengisi nama bila diinginkan, lalu mengirim pesan hingga 2.000 karakter. Untuk kegiatan yang tidak tercantum, pilih **Acara lainnya** dan isi nama kegiatan.
- Pengurus dapat memilih **Lihat masukan** di bagian yang sama setelah masuk mode edit atau dari panel `/kelola`. Filter **Semua**, **Website**, dan **Acara** menampilkan pesan terbaru lebih dahulu, 10 pesan per halaman. Nama acara disimpan saat pesan masuk agar tetap terbaca setelah jadwal berubah.
- Laravel membatasi pengiriman hingga lima permintaan setiap menit per alamat IP. Gunakan zona waktu Asia/Jakarta. Saat memakai reverse proxy, atur penerusan alamat IP klien dan percayai hanya proxy yang dikelola.
- Pesan tersimpan di tabel MySQL `feedback` dan tidak disertakan dalam API publik atau ekspor konten `vihara:export`. SQL untuk instalasi baru menyertakan tabel kosong. Cadangan penuh MySQL dapat memuat pesan pribadi. Batasi akses dan jangan memublikasikannya.

## Mengedit dari halaman website

- Gunakan **Edit beranda** untuk sambutan atau **Ganti foto** untuk memperbarui foto gedung di beranda dan profil.
- Pilih **Edit profil** untuk nama, riwayat, tanggal pendirian, alamat, dan tautan folder utama Google Drive.
- Tekan **Edit** di kartu agenda atau album. Formulir juga bisa dibuka dari detail kegiatan, termasuk melalui kalender. Saat mengedit Uposatha, perubahan berlaku untuk seluruh rangkaian kebaktian yang berulang.
- Gunakan **Tambah kegiatan** dan **Tambah album** untuk entri baru. Untuk menghapus entri, buka formulir edit, pilih **Hapus**, kemudian konfirmasikan.
- **Simpan perubahan** langsung menerbitkan informasi. **Batal** menutup formulir tanpa menyimpan. **Pratinjau** menyembunyikan tombol edit agar Anda bisa memeriksa tampilan pengunjung. Pilih **Edit halaman** untuk kembali.
- Untuk mengakses arsip lama dan mengubah banyak entri sekaligus, buka [panel pengurus](http://localhost:3000/kelola). Simpan semua tab sebelum memilih **Edit langsung di website**.

Jika berbagi tugas antaradmin, muat ulang halaman setelah pengurus lain memperbarui data. Bila terjadi konflik, salin perubahan Anda sebelum memuat ulang dan masuk kembali. Kunci pengurus hanya untuk pengelola tepercaya.

## Isi awal dan kalender

- Riwayat pendirian 16 April 2004 di Palembang, Suhu Jayabhumi, sumbangan Bapak Johan Winarta dan arisan umat mengikuti keterangan pemilik proyek.
- Kebaktian Uposatha mengikuti tanggal 1 (Cue It) dan 15 (Cap Go) setiap bulan Imlek, termasuk bulan kabisat. Opsi pengulangan memakai kolom tanggal sebagai awal perhitungan. Tahun awal bawaan mengacu pada pendirian vihara. Kartu menampilkan kebaktian terdekat. Kalender memuat tahun sebelumnya hingga akhir dua tahun mendatang. Jam dapat ditambahkan saat dikonfirmasi.
- Tabel awal bulan dihitung dengan lunar-javascript 1.7.9 hingga akhir 2099. Skrip pembentuk tabel ada di backend/tools/calendar.cjs. Tabel sudah tersedia di backend/database/cue-it.json. Tidak perlu memasang Node di server Laravel.
- Imlek, Waisak, Asadha dan Kathina mempunyai tanggal acuan 2027. Jadwal Kathina bergantung pada kesepakatan dengan Sangha. Sesuaikan tanggal, jam, dan kegiatan dengan pengumuman pengurus sebelum menghapus penanda tanggal acuan. Keterangan persiapan dan rangkaian ibadah adalah contoh praktik umum. Tambahkan entri tersendiri untuk tiap perayaan tahunan.
- Foto gedung asli dari pemilik proyek berada di frontend/public/images/vihara-samantabhadra.jpg. Beranda dan profil menggunakan berkas yang sama. Untuk memperbaruinya, buka tab **Profil**, pilih **Foto vihara**, periksa pratinjau lalu klik **Pasang foto**. Perubahan foto langsung berlaku, terpisah dari tombol penyimpanan teks. Format JPG, PNG atau WebP, maksimum 2 MB dan 8192 piksel per sisi. Foto unggahan disimpan apa adanya di backend/storage/app/private/vihara/photo dan tersedia untuk publik. Sertakan berkas ini dalam pencadangan terpisah dari ekspor JSON.
- Gambar kegiatan dan sampul album awal merupakan ilustrasi buatan AI. Enam contoh album tahun 2026 tidak menyatakan bahwa acara tersebut telah berlangsung di vihara. Ganti atau hapus sebelum publikasi resmi. Situs hanya menampilkan album dari tanggal setahun yang lalu hingga hari ini, inklusif. Arsip yang lebih lama tetap tersimpan.

## Google Drive

Halaman pengurus menerima ID folder atau tautan berbentuk `https://drive.google.com/drive/folders/ID_FOLDER`.

- Pada tab Profil, isi folder utama untuk menampilkan tombol Google Drive di bawah galeri.
- Pada tab Dokumentasi, tambahkan album, tanggal kegiatan, deskripsi, gambar sampul dan folder album. Gunakan folder khusus berisi materi yang diizinkan untuk pengunjung. Pastikan izin melihat sesuai dengan audiens. Untuk publik, uji tautan di jendela privat tanpa akun pengurus.
- Sampul dapat menggunakan URL HTTPS langsung ke berkas gambar atau jalur seperti `/images/waisak.webp` jika berkas disimpan di frontend/public/images. Setelah mengganti ilustrasi dengan dokumentasi asli, hapus tanda ilustrasi lalu simpan.
- Album menampilkan folder melalui Google Drive embeddedfolderview dan tombol buka langsung. Apabila penyematan dibatasi browser atau Google, gunakan tombol tersebut. Isi folder mengikuti perubahan di Drive. Judul, tanggal, dan daftar album dikelola di Laravel. Situs tidak meminta kata sandi Google, mengubah izin, atau mengunggah berkas ke Drive.
- Kolom folder dapat dikosongkan. Belum ada folder resmi yang disambungkan.

## API, pemeliharaan dan pengujian

| Rute | Fungsi |
| --- | --- |
| GET /api/vihara | Profil, kegiatan, dan album 12 bulan terakhir |
| GET /api/vihara/photo | Foto pengganti setelah diunggah pengurus |
| POST /api/feedback | Kirim topic (website atau event), message dan name opsional. Untuk event sertakan event_slug atau event_title bila acara di luar daftar. |
| GET /api/manage/feedback | Kotak masuk pengurus dengan Bearer token. Parameter opsional topic (website atau event) dan page (mulai dari 1). |
| POST /api/manage/photo | Ganti foto dengan mengirim berkas multipart bernama photo, memerlukan Bearer token |
| GET /api/manage | Semua konten termasuk arsip dan versi data, memerlukan Bearer token |
| PUT /api/manage | Simpan objek content dan version hasil pembacaan terakhir dengan Bearer token |

Laravel memvalidasi masukan dan menyimpan perubahan dalam satu transaksi. Respons 409 menandakan data baru telah masuk sejak halaman dibuka. Salin suntingan lokal sebelum memuat ulang. Simpan cadangan di luar direktori publik.

Pengujian otomatis menggunakan database MySQL khusus **samantabhadra_test**. Laravel dapat membuat ulang tabel selama tes. Jangan menyimpan data penting di sana. Hanya untuk pengembangan, siapkan database ini sekali melalui akun administrator MySQL.

```sql
CREATE DATABASE samantabhadra_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON `samantabhadra\_test`.* TO 'samantabhadra_app'@'127.0.0.1';
```

```sh
cd backend
php artisan config:clear
php artisan test
```

Untuk mencadangkan konten dari backend, jalankan `php artisan vihara:export cadangan.json`. Gunakan mysqldump atau fitur ekspor phpMyAdmin untuk cadangan seluruh database.

Untuk pemulihan, periksa berkas dahulu, lalu jalankan `php artisan vihara:import cadangan.json`. Impor mengganti seluruh konten setelah dikonfirmasi. Dalam berkas JSON, drive_folder harus berupa ID saja atau null. Seeder hanya mengisi database jika profil belum ada.

## Penerapan di hosting

Gunakan akun MySQL operasional dengan izin SELECT, INSERT, UPDATE dan DELETE setelah migrasi. Gunakan akun terpisah untuk perubahan struktur tabel.

Jalankan `npm run build` di frontend. Sajikan frontend/dist pada server statis dengan fallback ke index.html untuk jalur React seperti /kelola. Arahkan /api ke Laravel dengan document root backend/public dan teruskan header Authorization. Bila memakai origin API berbeda, isi VITE_API_URL di frontend/.env dengan URL HTTPS berakhiran /api tanpa garis miring terakhir, atur CORS untuk domain tampilan, lalu bangun ulang. Gunakan APP_ENV=production dan APP_DEBUG=false serta APP_URL yang sesuai di Laravel. Lindungi .env, storage, basis data dan cadangan dari akses web. Jangan gunakan server pengembangan sebagai server produksi.
