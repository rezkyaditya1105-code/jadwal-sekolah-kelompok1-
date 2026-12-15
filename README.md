# Sistem Informasi Jadwal Sekolah & Monitoring Lab

> **Proyek Kelompok 1 — KIK**  
> Aplikasi web untuk memantau jadwal KBM dan kondisi penggunaan ruang kelas maupun laboratorium di lingkungan sekolah secara *real-time*.

---

## Tentang Proyek

Web ini dibuat untuk membantu pihak sekolah, guru, dan siswa mengecek jadwal pelajaran sekaligus melihat ketersediaan ruang kelas dan lab tanpa ribet. Cakupannya meliputi **Ruang 1.1.1 hingga 3.3.12** (total 108 ruangan) di beberapa gedung dan lantai.

---

## Tim Kelompok

* **Kelompok:** 1 (KIK)
* **Mata Pelajaran / Praktikum:** Kejuruan / KIK
* **Anggota Tim:**
  1. Aulia Putri Andita — Ketua Kelompok
  2. Arka Nada Bramantio — Analisis Logika dan Perancang Alur
  3. Rezky Aditya — Pengembang & Desain Tampilan
  4. Rafael Wiji Andika — Desainer UI/UX
  5. Alisa Naurah Agatha — Pemasaran Produk

---

## Skor Gagasan Terpilih & Kanvas Konsep Produk

### Skor Gagasan Terpilih
* **Pengembangan / Perubahan Produk:** Penambahan fitur penunjuk waktu otomatis (*live status*), pengingat tugas, dan informasi ruangan.
* **Manfaat bagi Pengguna:** Membantu siswa, guru, dan laboran memantau perpindahan jam pelajaran serta pemakaian ruangan agar kegiatan sekolah berjalan lebih tepat waktu.
* **Skor:** Kebaruan `2` | Manfaat `3` | Total `5`.

### Kanvas Konsep Produk
1. **Nilai yang Ditawarkan:** Memudahkan pengguna mengetahui ruangan/lab mana yang sedang dipakai sekaligus mengajukan *booking* lab.
2. **Sasaran Pengguna:** Guru dan siswa (serta pihak terkait di lingkungan sekolah).
3. **Keunggulan Pembeda:** Dilengkapi pencarian langsung (*live search*) dan fitur *booking* lab lewat web.
4. **Sumber Daya:** Admin untuk mengelola sistem dan menangani proses persetujuan/pemesanan lab.

---

## Fitur Utama

### 1. Login User & Admin
* **Sisi User:** Bisa masuk ke akun untuk mengajukan *booking* ruangan yang tersedia sesuai kebutuhan kegiatan atau jadwal yang kosong.
* **Sisi Admin:** Memiliki akses khusus untuk melihat daftar pengajuan *booking* dari user dan melakukan persetujuan (*approve*/*reject*) sebelum jadwal resmi tercatat.

### 2. Tabel Jadwal Horizontal & Ringkasan Statistik
* Tampilan jadwal per sesi (termasuk jeda istirahat) dengan *header* waktu dan kolom nama ruangan yang tetap terlihat saat digeser.
* Kartu ringkasan di bagian atas menampilkan jumlah total ruangan/lab, sesi yang sedang ditempati KBM, sesi yang masih berstatus *booking*/menunggu persetujuan, serta jumlah sesi ruang kosong.
* Dilengkapi panel pemantauan ruangan dan kelas aktif sesuai waktu berjalan.

### 3. Kode Warna Status Ruangan & Sesi
* 🔴 **Ditempati (KBM):** Ruangan sedang dipakai kegiatan belajar mengajar, lengkap dengan informasi mata pelajaran, kelas, dan guru/PJ terkait.
* 🟠 **Dibooking:** Ruangan sudah direservasi untuk agenda tertentu (seperti kegiatan khusus, pelatihan, atau jadwal yang sudah terpesan).
* ⚪ **Menunggu Persetujuan Admin:** Pengajuan *booking* ruangan sudah masuk dan sedang menunggu konfirmasi dari admin.
* 🟢 **Kosong:** Ruangan belum dipakai pada sesi tersebut dan tersedia untuk dijadwalkan atau di-*booking*.
* 🔵 **Akan Ditempati (Sesi Berikutnya):** Penanda bahwa ruangan akan segera dipakai pada sesi berikutnya.
* ⚫ **Kelas Terpilih (Sesi Berikutnya):** Penanda visual untuk kelas atau jadwal terpilih pada sesi berikutnya.

### 4. Cakupan 108 Ruangan (1.1.1 – 3.3.12)
* Format penomoran mengikuti pola `[Gedung].[Lantai].[Ruang]` (Gedung 1–3, Lantai 1–3, nomor ruang 1–12).
* Mencakup berbagai ruang praktik dan kelas, seperti lab komputer/jaringan/desain/kejuruan serta ruang kelas teori.

### 5. Filter, Pencarian, & Mode Tampilan
* Navigasi hari dari **Senin sampai Sabtu**, ditambah filter gedung, lantai, kelas, serta kolom pencarian cepat (nomor ruang, nama guru, kelas, atau mata pelajaran).
* Tersedia **Mode Gelap** dan **Mode Terang** agar nyaman dilihat di berbagai kondisi pencahayaan.
* Dilengkapi halaman profil tim (`about.html`) untuk melihat informasi anggota kelompok.

---

## Teknologi yang Digunakan

* **HTML5** untuk struktur halaman (`index.html`, `dashboard.html`, `about.html`, `home(rezky).html`).
* **CSS3** untuk tata letak, variabel warna, responsivitas, dan dukungan tema terang/gelap.
* **JavaScript** untuk logika autentikasi login, pengolahan data jadwal, filter/pencarian, alur *booking* & persetujuan admin, serta interaktivitas halaman.

---

## Struktur File Proyek

```text
├── README.md
├── about.css
├── about.html
├── about.js
├── alisa-naurah-agatha.jpg
├── arka-nada-bramantio.jpg
├── aulia-putri-andita.jpg
├── auth.js
├── dashboard.html
├── dashboard.js
├── home(rezky).html
├── index.html
├── login.css
├── login.js
├── main.css
├── rafael-wiji-andika.jpg
├── rezky-aditya.jpg
├── script(rezky).js
├── script.js
├── style(rezky).css
└── style.css
