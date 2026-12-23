<img src="assets/icon.svg" width="64" height="64" alt="Ikon Kotak Merah">

# Dashboard Kotak Merah

**Kotak Merah** dimulai dari kebutuhan sederhana: punya aplikasi kasir dan pencatatan pendapatan toko yang ringan, langsung bisa dipakai di browser, dan dibangun perlahan supaya setiap fiturnya bisa diaudit satu per satu.

Banyak aplikasi kasir dipenuhi menu yang jarang disentuh, angka grafik yang tidak jelas asalnya, dan alur yang lambat saat antrean mulai ramai. Kotak Merah mengambil jalur sebaliknya. Fokus awalnya hanya pada hal-hal yang benar-benar menentukan kerja harian di meja kasir: memilih barang tanpa bingung, memisahkan harga modal dan harga jual, mencetak struk bersih, lalu memeriksa uang kotor dan uang bersih yang benar-benar masuk.

Saat ini aplikasi masih berjalan dalam tahap draft awal dengan penyimpanan lokal browser (`localStorage`) dan memakai tema netral bawaan `shadcn/ui` sebelum masuk ke tahap penentuan identitas visual dan integrasi backend.

## Yang sudah berjalan

- **Dashboard**: ringkasan pendapatan hari ini, jumlah transaksi, unit terjual, dan daftar struk harian yang terisi otomatis dari transaksi di Kasir.
- **Kasir**: katalog barang dengan pencarian ber-debounce dan pagination, pencegahan duplikasi nama barang, input serta ubah harga modal dan harga jual lengkap dengan selisih margin, keranjang belanja ber-pagination, input nama pembeli, hitung kembalian, dan cetak struk (`@media print`).
- **Pendapatan**: filter periode (keseluruhan, bulanan, 7 hari terakhir, dan harian), bar chart perbandingan pendapatan kotor dan bersih yang bisa digeser horizontal, daftar ranking 3 kolom dengan rincian bila harga barang pernah berubah, serta history transaksi ber-pagination (10, 25, atau 50 baris per halaman).

Setiap transaksi menyimpan snapshot harga modal dan harga jual pada saat checkout. Jika harga barang naik di kemudian hari, laporan transaksi lama tetap akurat dan perubahan harganya tercatat untuk diaudit.

## Teknologi

- React 19 + Vite
- Tailwind CSS v4 + `shadcn/ui` (Radix UI)
- `lucide-react`

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
```

## Privasi data untuk pengembangan ke depan

Berkas [.gitignore](.gitignore) sudah dikonfigurasi untuk mengecualikan berkas environment (`.env*`), kunci/kredensial, basis data lokal (`*.db`, `*.sqlite`, `*.sql`), ekspor data (`*.csv`, `*.xlsx`), serta folder data privat (`data/`, `private/`, `exports/`, `backups/`, `secrets/`) agar data toko yang sensitif tidak ikut terpublikasi ke GitHub.
