# Smart Gym

Aplikasi pendamping untuk memantau latihan dengan dua alat beban pintar Bluetooth Low Energy (REALTEK-543D dan REALTEK-C904). Dibuat dengan React, TypeScript, dan Vite, lalu dibungkus Capacitor untuk Android.

Aplikasi berjalan sepenuhnya di perangkat, tanpa server.

## Fitur

- **Akun lokal:** daftar, login, dan logout. Password disimpan dalam bentuk hash bersalt di IndexedDB.
- **Control:** hubungkan dua alat, pilih jenis latihan (Standar, Eccentric, Concentric), atur beban 3–30 kg, dan target repetisi atau waktu.
- **Monitoring:** kecepatan, total tarikan, kalori, total beban, total panjang tarikan, dan waktu.
- **History:** filter bulanan atau mingguan, ringkasan, kalender, dan grafik detail tiap sesi.

## Alur Pemakaian

1. Daftar atau login.
2. Di tab **Control**, hubungkan alat lalu atur latihan.
3. Tekan **Start Latihan**. Kontrol terkunci dan aplikasi pindah ke **Monitoring**.
4. Tekan **Selesai & Simpan ke Riwayat**, atau tunggu target tercapai.
5. Lihat hasilnya di tab **History**.

## Tampilan

- Tema biru dan hitam bergaya kaca (*glassmorphism*) dengan font Poppins.
- Ikon menggunakan Bootstrap Icons.
- Dua alat berada dalam satu kartu **Device**.
- Setiap kartu di tab Control memiliki ikon dan judul.
- Informasi sesi dan status terkunci tampil sebagai notifikasi di bagian atas, yang bisa ditutup dan hilang otomatis setelah 6 detik.
- Di Monitoring, empat metrik berada dalam satu baris, dan Waktu di baris bawahnya.
- Tema tambahan berada di `src/styles/theme.css`, yang diimport setelah `app.css`.

## Kebutuhan

- Node.js 22 atau lebih baru
- Android Studio Otter (2025.2.1) atau lebih baru
- HP Android dengan Bluetooth untuk mencoba koneksi alat (emulator tidak bisa tersambung ke alat)

## Menjalankan

```bash
npm install
npm run dev
```

### Android

```bash
npm run cap:sync
npx cap open android
```

Tunggu Gradle Sync selesai, pilih perangkat, lalu klik **Run**. Jalankan `npm run cap:sync` setiap kali kode web berubah.

### Membuat APK Rilis

1. Jalankan `npm run cap:sync`.
2. Di Android Studio: **Build → Generate Signed App Bundle or APK → APK**.
3. Pilih atau buat keystore, lalu pilih varian **release**.
4. Hasilnya ada di `android/app/release/app-release.apk`.

Simpan file keystore, alias, dan password di tempat aman, dan jangan di-commit ke repository. Untuk update, naikkan `versionCode` di `android/app/build.gradle` dan gunakan keystore yang sama.

## Struktur Folder

```
src/
├── components/   Komponen UI
├── constants/    Konfigurasi BLE dan rumus estimasi
├── hooks/        useAuth, useBleManager
├── services/     BLE, deteksi repetisi, autentikasi, penyimpanan
├── styles/       app.css, theme.css
├── types/        Tipe TypeScript
├── utils/        Fungsi bantu
└── App.tsx       State utama dan alur latihan
android/          Project Android (Capacitor)
electron/         Pembungkus desktop (belum berfungsi)
```

## Komunikasi BLE

| Item | UUID |
|---|---|
| Service | `54430001-0354-432d-4a53-2d5031fbffff` |
| Write | `0000ffe1-0000-1000-8000-00805f9b34fb` |
| Notify | `0000ffe2-0000-1000-8000-00805f9b34fb` |

Format perintah: `5A 21 opcode 10 params CRC16` (CRC-16/XMODEM).

| Opcode | Fungsi |
|---|---|
| `0x0C` | Inisialisasi |
| `0x23` | Info perangkat |
| `0x0A` | Mulai sesi |
| `0x02` | Atur beban |
| `0x06` | Atur mode latihan |

Di browser dipakai Web Bluetooth, sedangkan di Android dipakai `@capacitor-community/bluetooth-le`.

## Catatan Akurasi

Repetisi dideteksi oleh aplikasi dari data sensor. Kalori, kecepatan, dan panjang tarikan adalah **estimasi** yang perlu dikalibrasi. Konstantanya ada di `src/constants/`, dan ambang deteksi repetisi ada di `src/services/RepDetector.ts`.

## Keterbatasan yang Diketahui

- Jika semua alat terputus saat latihan, sesi tersimpan dengan durasi 0 dan nama alat kosong.
- Saat target tercapai otomatis, kalori dan panjang tarikan repetisi terakhir bisa tidak tersimpan.
- **Hapus Semua Riwayat** langsung menghapus tanpa konfirmasi.
- Saat kontrol terkunci, Kontrol Beban masih menampilkan teks "Hubungkan device dulu".
- Versi Electron belum berjalan: `electron/main.js` memakai `require` pada project bertipe ES module, dan filter nama alatnya (`TT-BOT`) tidak sesuai.
- Akun dan riwayat hanya ada di perangkat itu. Menghapus aplikasi akan menghapus datanya, dan tidak ada reset password.