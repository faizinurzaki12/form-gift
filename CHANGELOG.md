# CHANGELOG

## 2.19.0 - 2026-12-21

- Fix: Diskusi 10 - layout photobooth mobile dirapikan menjadi urutan Card 1 Kamera, Card 2 Pratinjau Hasil, Card 3 Edit Style untuk Solo dan Duo.
- Fix: Card kamera live di Duo tetap menampilkan Host kiri dan Partner kanan, dengan tombol aksi foto di bawah kamera.
- Refactor: `StudioPreviewCard` dipisah dari kontrol style; kontrol orientasi/timer/filter/bingkai/warna dipindah ke `StudioStyleCard` agar struktur kartu mobile konsisten.
- Test: Build dan unit test lulus.

## 2.18.0 - 2026-12-20

- Feat: Diskusi 9 - satu klik kamera mengambil semua slot foto tersisa secara otomatis, dengan countdown 3s/5s sebelum tiap jepretan, berlaku untuk Solo dan Duo.
- Feat: Tombol kamera berubah menjadi "Hentikan" saat rangkaian berjalan; foto yang sudah dijepret tetap tersimpan dan bisa dilanjutkan dengan "Foto Berikutnya".
- Fix: Mode Duo mengirim countdown dan frame per slot ke Guest serta menghentikan countdown Guest saat Host menekan "Hentikan" lewat event aplikasi `SEQUENCE_STOP`.
- Fix: Filter tidak diterapkan dua kali pada jepretan berikutnya dalam satu rangkaian.
- Test: Build dan unit test lulus.

## 2.17.0 - 2026-12-20

- Feat: Diskusi 7 - halaman pemilihan template dipisah dari kamera; "Gunakan Template Ini" langsung masuk kamera (dan membuat sesi duo) dengan tombol "Ganti Template" sebelum foto diambil.
- Fix: Tampilan HP dirapikan: kamera kecil di kiri dan pratinjau hasil di kanan, sedangkan desktop memakai pratinjau di kiri dan kamera di kanan.
- Feat: Pratinjau menampilkan foto yang sudah dijepret, pilihan orientasi horizontal/vertikal, timer 3s/5s, filter, dan warna bingkai dari template yang bisa diganti.
- Fix: Hasil foto dan ekspor memakai warna serta frame style template, bukan tema bawaan web; tiap klik kamera mengambil satu foto, termasuk mode berdua.
- Feat: Editor dua kolom dengan pratinjau di kiri dan pemilih stiker di kanan; stiker bisa dipindah, diperbesar/diperkecil, dan dimiringkan langsung dari frame.
- Test: Build dan unit test lulus.

## 2.16.0 - 2026-12-20

- Feat: Diskusi 4-6 - alur pilih mode dulu, lalu style/template dipilih saat kamera dibuka dengan pratinjau berbingkai yang dipakai setelah tombol "Gunakan Template".
- Feat: Kamera di kanan dan panel style di kiri (solo & berdua), hasil jepretan tersimpan dengan bingkai template, timer dibatasi 3s dan 5s, tombol ambil foto disatukan dengan tombol buka kamera.
- Fix: Semua footer memakai teks "GiftBooth"; tombol mute mikrofon dipindah ke bawah kamera untuk Host dan Guest masing-masing.
- Feat: Galeri template menjadi 6 kategori dengan 6 preset tiap kategori (36 total) yang tetap berada pada tema masing-masing.
- Test: Build dan unit test lulus.

## 2.15.0 - 2026-12-20

- Feat: Diskusi photobooth - Host yang memulai sesi, Guest menunggu, pilihan template/timer/style oleh Host, dan status panggilan ala WhatsApp.
- Feat: Galeri 6 kategori template photobooth orisinal (Klasik, Polaroid, Film, 4-Cut, Hitam Putih, Birthday) yang terpisah dari tema bawaan web.
- Feat: Layout capture responsif berbeda di HP dan desktop, posisi kamera per slot, serta filter yang melekat saat pengambilan foto.
- Feat: Hasil cetak PNG resolusi tinggi + dialog print, sama untuk mode solo dan berdua.
- Feat: Nama aplikasi diganti menjadi GiftBooth pada judul halaman, manifest, navbar, beranda, README, dan dokumentasi proyek.
- Test: Build dan unit test lulus.

## 2.14.6 - 2026-12-01

- Fix: Revisi 6 - handshake polling PEER_HELLO, TURN server, status koneksi WebRTC.
- Test: Build dan unit test lulus.

## 2.14.5 - 2026-12-01

- Feat: Revisi 5 - validasi form wajib isi pada semua form hadiah.
- Test: Build dan unit test lulus.

## 2.14.4 - 2026-12-01

- Fix: Revisi 4 - perbaikan koneksi room Photobooth Berdua (Presence/WebRTC).
- Test: Build dan unit test lulus.

## 2.14.3 - 2026-12-01

- Fix: Revisi 3 - hapus halaman perantara /create/photobooth dan redirect ke /photobooth.
- Test: Build dan unit test lulus.

## 2.14.2 - 2026-12-01

- Fix: Revisi 2 - tampilan form buat hadiah dan UploadDropzone.
- Test: Build dan unit test lulus.

## 2.14.1 - 2026-12-01

- Fix: Revisi 1 - layout settings vertikal dan responsif mobile.
- Test: Build dan unit test lulus.

## 2.14.0 - 2026-12-01

- Feat: Update 8 - redesign UI/UX, settings visual, upload dropzone.
- Test: Build dan unit test lulus.

## 2.13.0 - 2026-12-01

- Feat: Update 7 - pilihan grid foto (1x3,1x4,2x2,3x3,4x4) + orientasi vertikal/horizontal, preset warna navbar/halaman, preset bingkai foto, voice chat WebRTC mute/unmute.
- Test: Build dan unit test lulus.

## 2.12.0 - 2026-12-01

- Feat: Update 6 - photobooth berdua via direct invite link & role host-guest (Supabase Presence/Broadcast + WebRTC), 4 pose otomatis, filter/frame/stiker, export canvas tajam.
- Feat: Pengaturan gaya tampilan (newbrutalism, claymorphism, neomorphism, glassmorphism, skeuomorphism, minimalism, maximalism) + warna kustom.
- Feat: Composable `useDuoBooth` untuk koneksi realtime & signaling.
- Fix: Hapus alur kode random/PIN manual pada mode berdua (lobby auto-buat sesi).
- Test: Build dan unit test lulus.

## 2.11.0 - 2026-11-15

- Fix: Favicon lama (gambar dari Google) dihapus dan diganti ikon orisinal (`src/assets/favicon.svg` + render PNG).
- Fix: Nama situs referensi pada komentar kode & changelog dinetralkan.
- Chore: `sql/`, `TASKS.md`, `report.md` tidak lagi disertakan di repo (ditambahkan ke `.gitignore`, tetap ada di lokal).
- Chore: Riwayat Git dibersihkan dari aset lama (favicon dari Google, screenshot referensi, `sql/`, `TASKS.md`, `report.md`).
- Test: Build dan unit test lulus.

## 2.10.0 - 2026-11-15

- Feat: Favicon orisinal baru (squircle kuning + kue + 3 lilin) dibuat sendiri dalam `src/assets/favicon.svg`.
- Feat: `public/favicon.svg` + `public/favicon.png` (500x500, hasil render sendiri) menggantikan gambar dari Google Images.
- Feat: `index.html` memakai SVG favicon + fallback PNG, manifest PWA mendukung SVG & PNG.
- Docs: Risiko hak cipta favicon turun jadi rendah (aset orisinal, tercatat di dokumen lokal).

## 2.9.0 - 2026-11-15

- Docs: Pemeriksaan hak cipta terhadap situs referensi (hasil dicatat di dokumen lokal).
- Docs: Evaluasi asal `favicon.png` (bukan lisensi bebas) → diganti ikon orisinal.
- Docs: Daftar sumber ikon yang aman (MIT/Apache/OFL/CC) ditambahkan di dokumen lokal.
- Test: Tidak ada perubahan kode; unit test & build tetap lulus.

## 2.8.0 - 2026-11-15

- Feat: Ganti favicon bawaan Vue dengan `src/assets/favicon.png` (disalin ke `public/favicon.png`).
- Feat: Manifest PWA memakai ikon PNG baru + `apple-touch-icon`.
- Test: Build dan unit test lulus.

## 2.7.0 - 2026-11-15

- Docs: Deskripsi project versi orang awam di README.md (fitur, cara pakai, teknologi, setup).
- Docs: Catatan tugas terbaru di TASKS.md.
- Test: Build dan unit test lulus.

## 2.6.0 - 2026-11-14

- Feat: Update 6 - kamera auto-mati + ambil ulang di photobooth.
- Test: Build dan unit test lulus.

## 2.5.0 - 2026-11-14

- Feat: Tampilan - squircle cards, p5js, image compression, tests.
- Test: Build dan unit test lulus (4 tests).

## 2.4.0 - 2026-11-14

- Fix: Bug 8 - foto menyesuaikan rasio (contain) + card squircle.
- Test: Build dan unit test lulus.

## 2.3.0 - 2026-11-14

- Feat: Update 5 - halaman index center & squircle cards.
- Test: Build dan unit test lulus.

## 2.2.0 - 2026-11-14

- Feat: Update 4 - p5.js celebration di halaman penerima + squircle cards.
- Test: Build dan unit test lulus.

## 2.1.0 - 2026-11-14

- Fix: Bug 7 - foto center, netlify.toml, p5js lebih terlihat, report.
- Test: Build dan unit test lulus.

## 2.0.0 - 2026-11-14

- Feat: Update 3 - p5.js animasi, preview foto di form, URL tanpa hash (history + vercel rewrite).
- Test: Build dan unit test lulus.

## 1.9.0 - 2026-11-14

- Feat: Perbaikan 2 - solo camera fix + layout neubrutalism + p5.js animasi.
- Test: Build dan unit test lulus.

## 1.8.2 - 2026-11-14

- Fix: Bug 5 solo (tombol lanjut foto & editor).
- Test: Build dan unit test lulus.

## 1.8.1 - 2026-11-14

- Fix: Verifikasi flow solo photobooth (kamera auto-start, ambil foto, custom).
- Test: Build dan unit test lulus.

## 1.8.0 - 2026-11-14

- Feat: Update 2 - host kontrol layout/capture; guest menunggu; sync settings/capture.
- Feat: Solo photobooth langsung pilih layout & foto.
- Fix: Widen input kode ruangan + tombol Refresh.
- Test: Build dan unit test lulus.

## 1.7.0 - 2026-11-14

- Fix: Bug 406 photobooth_rooms (pakai maybeSingle).
- Test: Build dan unit test lulus.

## 1.6.0 - 2026-11-14

- Fix: Bug WebRTC 2 orang (presence sync + signaling + fallback).
- Fix: Binding video remote & watch.
- Test: Build dan unit test lulus.

## 1.5.1 - 2026-11-14

- Feat: Penambahan halaman Photobooth Sendiri (solo) satu perangkat.
- Feat: Lobby photobooth menampilkan pilihan Sendiri, Buat Ruangan, Masuk Ruangan.
- Feat: Penyimpanan mode room (single/two) pada create/join/store.
- Fix: Penambahan tombol kembali di halaman strip photobooth.
- Docs: Penambahan link pembuatan YouTube API key di .env.example.
- Test: Build dan unit test lulus.

## 1.5.0 - 2026-11-14

- Fix: Bug mode column (fallback + panduan SQL alter table).
- Fix: 404 manifest.webmanifest (tambah manifest + link).
- Feat: Custom photobooth (frame presets + filter foto).
- Test: Build dan unit test lulus.

## 1.4.0 - 2026-11-14

- Feat: Photobooth 2 tipe (solo & 2 orang real-time).
- Fix: Back button ke halaman utama.
- Test: Build dan unit test lulus.

## 1.3.0 - 2026-11-14

- Fix: Bug tombol kembali di photobooth (kini ke halaman utama).
- Feat: Waiting room + 2 kamera + WebRTC live preview + capture sinkron.
- Test: Build dan unit test lulus.

## 1.2.0 - 2026-11-14

- Feat: Penyesuaian Photobooth mengikuti referensi (bingkai 4:3, alur room).
- Fix: Penambahan tombol kembali di setiap halaman terkait.
- Test: Build dan unit test lulus.

## 1.1.0 - 2026-11-14

- Feat: Penambahan responsivitas mobile (layout, grid, tombol, form).
- Fix: Penyesuaian bentuk form (squircle) konsisten dengan button.
- Test: Penambahan unit test util room code (lulus).
- Docs: Update CHANGELOG.

## 1.0.0 - 2026-11-14

- Feat: Inisialisasi proyek Birthday Surprise (Vue 3 + Vite + Bun).
- Feat: Implementasi fitur hadiah: ucapan sahabat, ucapan pacar, surat cinta, kue ulang tahun (balon tap + musik YouTube).
- Feat: Implementasi Photobooth berbasis kode ruangan (host/guest, timer, layout 2/2x2/3x3, editor custom).
- Feat: Integrasi Supabase (database, storage, realtime) + skema SQL.
- Fix: Penyesuaian room code otomatis (nama + kode acak) dan pemisahan halaman buat/masuk ruangan.
- Fix: Penghapusan tombol tiup lilin; diganti interaksi tap balon.
- Docs: Penambahan Agent.md, README.md, .env.example.
