# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Irwansupian/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Irwansupian/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Dompet Keluarga adalah situs anggaran rumah tangga berbahasa Indonesia yang
berjalan sepenuhnya dari berkas statis, tanpa jaringan. Keluarga mencatat
pemasukan dan pengeluaran dalam Rupiah, memantau batas belanja tiap kategori,
dan membaca laporan bulanan — semuanya tersimpan di peramban sendiri
(localStorage), tidak dikirim ke mana pun.

## Yang bisa dilakukan

- **Dasbor** — total pemasukan, pengeluaran, dan sisa uang bulan berjalan;
  grafik batang pemasukan vs pengeluaran enam bulan terakhir; pengeluaran per
  kategori; lima transaksi terbaru.
- **Transaksi** — tambah, ubah, dan hapus pemasukan atau pengeluaran; saring
  menurut kategori; pindah bulan dengan pemilih bulan di bilah atas.
- **Anggaran** — batas belanja per kategori dengan bilah kemajuan; bilah
  berubah warna dan muncul peringatan saat batas terlampaui; batas bisa diubah
  dari formulir di halaman yang sama.
- **Laporan** — rincian bulan yang dipilih, grafik pengeluaran per kategori,
  perbandingan dengan bulan sebelumnya, dan tips hemat berdasarkan kategori
  terbesar.

Data awal berisi contoh realistis keluarga Indonesia (gaji, belanja pasar,
listrik, air, transportasi, SPP sekolah, dan lain-lain) untuk Oktober dan
November 2026, supaya setiap halaman langsung terisi angka nyata.

## Menjalankan

Sajikan `app/` dengan server berkas statis apa pun, lalu buka
`http://localhost:8080/`:

```sh
cd app && python3 -m http.server 8080
```

Atau buka `app/index.html` langsung di peramban. Tidak ada langkah build dan
tidak ada permintaan jaringan.

## Menyerahkan (hand-in)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `app/` dan `screenshots/` ke direktori keluaran dan menulis
`dossier.json` memakai `buildDossier` dari `vendor/makefun-frontend.ts`
(salinan kit yang tidak diubah).

## Struktur

- `app/` — situsnya: `index.html`, `style.css`, `data.js` (kategori, batas
  anggaran, dan data awal), `chart.js` (grafik batang di canvas),
  `app.js` (state, routing hash, dasbor, transaksi, anggaran, laporan).
- `main.ts` — program penyerahan (Node 22, pustaka standar saja).
- `screenshots/` — tangkapan layar asli situs di Chrome headless: dasbor
  desktop, transaksi, anggaran, dan dasbor ukuran ponsel.
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa perubahan.

Lisensi MIT.

---

Dibangun untuk kompetisi make.fun
[Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457).
Coba make.fun lewat tautan referral saya: https://make.fun/r/ynek51tm
