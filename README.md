WISTARA FINANCE — PANDUAN SINGKAT

1. Upload/replace isi ZIP ini ke repositori GitHub WISTARA FINANCE.
2. Pastikan Vercel menggunakan folder root repositori (Root Directory: ./) dan deploy ulang.
3. Di Firebase Console proyek wistara-finance: Authentication > Settings > Authorized domains, tambahkan domain Vercel aplikasi, wistara-finance-pi.vercel.app (sesuai alamat aplikasi yang sedang digunakan).
4. Authentication > Sign-in method: pastikan Anonymous berstatus Enabled.
5. Firestore Database > Rules: salin seluruh isi file firestore.rules dari ZIP ini, lalu klik Publish.
6. Buka ulang aplikasi Vercel. Tunggu tulisan “Cloud aktif” sebelum menambah dompet atau transaksi.

Catatan: data tersimpan per sesi akun anonim pada browser/perangkat tersebut. Browser atau perangkat berbeda dapat memiliki ID anonim berbeda; jangan hapus data situs/browser sebelum menyiapkan metode akun tetap dan pemindahan data.

Bukti transaksi dikompres di browser dan disimpan bersama data transaksi di Firestore.
