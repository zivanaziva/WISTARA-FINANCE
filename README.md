WISTARA FINANCE — PANDUAN PEMASANGAN FINAL

1. Ganti seluruh isi repositori GitHub dengan isi ZIP ini.
2. Di Vercel, pastikan Root Directory adalah ./ (root repositori), Framework Preset = Other, Build Command dan Output Directory dikosongkan/nonaktif. File API berada di /api dan situs statis berada di root. Simpan lalu lakukan Redeploy.
3. Firebase Console > Authentication > Sign-in method: aktifkan Anonymous dan Email/Password. Google Sign-In tidak diperlukan.
4. Firestore Rules tetap menggunakan aturan UID pribadi yang sudah dipasang; jangan ubah menjadi akses publik.
5. Buka aplikasi di PERANGKAT YANG SUDAH MEMILIKI DATA LAMA terlebih dahulu. Masuk Pengaturan, masukkan kata sandi bersama minimal 6 karakter, lalu tekan Buat / masuk dengan kata sandi. Proses ini menghubungkan sesi anonim lama ke akun bersama tanpa menghapus data.
6. Setelah berhasil, buka aplikasi di HP/perangkat lain. Masukkan kata sandi yang SAMA. Data dompet dan transaksi akan tampil dari akun yang sama.
7. Simpan kata sandi dengan aman. Siapa pun yang memilikinya dapat mengakses data keuangan bersama.

PENTING: jangan menghapus data browser/perangkat pertama sebelum langkah 5 berhasil. Jangan membuat kata sandi berbeda di perangkat lain. Jika akun bersama sudah dibuat, perangkat berikutnya harus MASUK menggunakan kata sandi pertama, bukan membuat akun baru.

Pasang sebagai aplikasi: buka situs melalui Brave Android > menu ⋮ > Install app / Tambahkan ke layar utama. PWA memerlukan internet untuk sinkronisasi cloud.

## WISTARA QUICK

The build also publishes `/quick/` as a separate installable quick-entry PWA. It uses the same Firebase project and `wistaraFinanceUsers/{uid}` data as the main app. Sign in with the existing shared WISTARA FINANCE password; the quick app reads the same wallets and writes transactions to the same `transactions` and `dailyCodes` collections. It does not require Telegram. To install on Android, open `https://wistara-finance-pi.vercel.app/quick/` in Brave/Chrome, open the browser menu, then choose Install app / Add to Home screen. Keep the Telegram Mini App available as an alternative input route.
