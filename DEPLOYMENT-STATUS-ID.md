# WISTARA FINANCE — panduan deployment (Indonesia)

## Yang sudah disiapkan dalam paket
- Frontend React/Vite untuk Vercel (`Frontend/dist`).
- Backend Node.js untuk Render. Database TiDB memakai koneksi TLS (`DB_SSL=true`).
- Redis URL TLS (`rediss://`) untuk BullMQ.
- Penyimpanan bukti transaksi melalui S3-compatible object storage (Cloudflare R2 direkomendasikan), dengan filesystem lokal hanya untuk pengembangan.
- Jalur upload, baca/download, hapus, ekspor backup `.cvn`, impor backup, dan hapus akun menggunakan modul penyimpanan yang sama.
- Mode produksi sekarang menolak startup jika kredensial S3 belum lengkap; ini mencegah bukti transaksi diam-diam tersimpan di disk sementara.
- GitHub Actions memeriksa sintaks backend dan build frontend.

## Yang perlu dilakukan setelah ZIP diunggah
1. Hubungkan repo GitHub ke Vercel dan Render.
2. Buat database TiDB Cloud Starter, aktifkan public endpoint, dan gunakan port 4000 dengan TLS.
3. Buat Redis gratis di Upstash.
4. Buat bucket privat Cloudflare R2. Jangan aktifkan public bucket untuk bukti transaksi.
5. Isi environment variables di Render: `DB_HOST`, `DB_PORT=4000`, `DB_SSL=true`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (otomatis dibuat Render), `ENCRYPTION_KEY` (otomatis dibuat Render), `REDIS_URL`, `CORS_ORIGIN`, `APP_URL`, `ALLOWED_EMAILS` (email Google pemilik), `GOOGLE_CLIENT_ID`, `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION=auto`, `S3_FORCE_PATH_STYLE=true`.
6. Isi `VITE_API_URL=https://HOST-API-RENDER/api` di Vercel sebelum build. Ganti URL contoh dengan URL service Render milik sendiri.
7. Buat OAuth Client ID Google untuk domain Vercel, lalu isi `GOOGLE_CLIENT_ID` di Render. Isi `ALLOWED_EMAILS` dengan email Google yang boleh masuk.
8. Migrasi database dijalankan otomatis sebelum API mulai. Pastikan database baru/kosong atau sudah dicadangkan sebelum deployment.

## Catatan penting
- Penggantian bukti transaksi kini menulis file baru terlebih dahulu dan memperbarui database sebelum mencoba menghapus file lama, agar kegagalan upload tidak menghapus bukti lama.
- S3 credentials hanya dimasukkan ke Environment Variables provider. Jangan menaruh secret di GitHub, ZIP, atau chat.
- Di mode pengembangan, storage lokal tetap tersedia. Di mode produksi (`NODE_ENV=production`), aplikasi sengaja gagal startup jika salah satu variabel S3 belum diisi. Lengkapi seluruh variabel S3 sebelum deployment; jangan mengubah guard ini untuk mengakali konfigurasi.
- Render free dapat spin-down setelah tidak ada trafik. Worker inline hanya berjalan saat API aktif; pekerjaan terjadwal dan notifikasi tidak dijamin berjalan tepat waktu. Untuk operasi keuangan yang butuh notifikasi andal, gunakan worker yang selalu aktif atau scheduler eksternal.
- Database dan layanan eksternal tidak dibuat otomatis oleh ZIP. Pengujian end-to-end tetap memerlukan akun dan kredensial provider milik pemilik aplikasi.
