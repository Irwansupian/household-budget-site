/* Data awal Dompet Keluarga: contoh realistis keluarga Indonesia, November 2026.
   Dipakai hanya saat pertama kali dibuka; setelah itu data tersimpan di localStorage. */
(function () {
  'use strict';

  var CATEGORIES = [
    { id: 'gaji', label: 'Gaji & Upah', kind: 'income' },
    { id: 'usaha', label: 'Usaha Sampingan', kind: 'income' },
    { id: 'lain-masuk', label: 'Pemasukan Lain', kind: 'income' },
    { id: 'belanja', label: 'Belanja Harian', kind: 'expense' },
    { id: 'listrik-air', label: 'Listrik & Air', kind: 'expense' },
    { id: 'transport', label: 'Transportasi', kind: 'expense' },
    { id: 'pendidikan', label: 'Pendidikan Anak', kind: 'expense' },
    { id: 'makan-luar', label: 'Makan di Luar', kind: 'expense' },
    { id: 'kesehatan', label: 'Kesehatan', kind: 'expense' },
    { id: 'hiburan', label: 'Hiburan', kind: 'expense' },
    { id: 'tabungan', label: 'Tabungan', kind: 'expense' },
    { id: 'lain-keluar', label: 'Pengeluaran Lain', kind: 'expense' }
  ];

  var DEFAULT_BUDGETS = {
    'belanja': 2500000,
    'listrik-air': 650000,
    'transport': 800000,
    'pendidikan': 1200000,
    'makan-luar': 500000,
    'kesehatan': 400000,
    'hiburan': 300000,
    'tabungan': 1000000,
    'lain-keluar': 500000
  };

  var SEED_TRANSACTIONS = [
    // Oktober 2026 — bulan sebelumnya, untuk perbandingan laporan.
    { id: 'okt-01', date: '2026-10-01', kind: 'income', category: 'gaji', amount: 8500000, note: 'Gaji bulanan' },
    { id: 'okt-02', date: '2026-10-03', kind: 'income', category: 'usaha', amount: 750000, note: 'Jualan kue pesanan tetangga' },
    { id: 'okt-03', date: '2026-10-02', kind: 'expense', category: 'belanja', amount: 420000, note: 'Belanja mingguan pasar' },
    { id: 'okt-04', date: '2026-10-05', kind: 'expense', category: 'listrik-air', amount: 385000, note: 'Tagihan listrik PLN' },
    { id: 'okt-05', date: '2026-10-06', kind: 'expense', category: 'listrik-air', amount: 95000, note: 'Tagihan air PDAM' },
    { id: 'okt-06', date: '2026-10-07', kind: 'expense', category: 'transport', amount: 300000, note: 'Bensin motor sebulan' },
    { id: 'okt-07', date: '2026-10-09', kind: 'expense', category: 'belanja', amount: 512000, note: 'Belanja bulanan supermarket' },
    { id: 'okt-08', date: '2026-10-10', kind: 'expense', category: 'pendidikan', amount: 650000, note: 'SPP sekolah anak' },
    { id: 'okt-09', date: '2026-10-12', kind: 'expense', category: 'makan-luar', amount: 185000, note: 'Makan malam keluarga' },
    { id: 'okt-10', date: '2026-10-15', kind: 'expense', category: 'kesehatan', amount: 220000, note: 'Periksa ke puskesmas + obat' },
    { id: 'okt-11', date: '2026-10-16', kind: 'expense', category: 'belanja', amount: 388000, note: 'Belanja mingguan pasar' },
    { id: 'okt-12', date: '2026-10-18', kind: 'expense', category: 'hiburan', amount: 149000, note: 'Langganan streaming keluarga' },
    { id: 'okt-13', date: '2026-10-20', kind: 'expense', category: 'transport', amount: 275000, note: 'Ojek online & parkir' },
    { id: 'okt-14', date: '2026-10-22', kind: 'expense', category: 'belanja', amount: 445000, note: 'Belanja mingguan pasar' },
    { id: 'okt-15', date: '2026-10-25', kind: 'expense', category: 'tabungan', amount: 1000000, note: 'Setoran tabungan pendidikan' },
    { id: 'okt-16', date: '2026-10-28', kind: 'expense', category: 'lain-keluar', amount: 120000, note: 'Iuran RT & kebersihan' },
    // November 2026 — bulan berjalan.
    { id: 'nov-01', date: '2026-11-01', kind: 'income', category: 'gaji', amount: 8500000, note: 'Gaji bulanan' },
    { id: 'nov-02', date: '2026-11-02', kind: 'income', category: 'usaha', amount: 920000, note: 'Jualan kue pesanan kantor' },
    { id: 'nov-03', date: '2026-11-02', kind: 'expense', category: 'belanja', amount: 435000, note: 'Belanja mingguan pasar' },
    { id: 'nov-04', date: '2026-11-04', kind: 'expense', category: 'listrik-air', amount: 412000, note: 'Tagihan listrik PLN' },
    { id: 'nov-05', date: '2026-11-05', kind: 'expense', category: 'listrik-air', amount: 98000, note: 'Tagihan air PDAM' },
    { id: 'nov-06', date: '2026-11-06', kind: 'expense', category: 'transport', amount: 310000, note: 'Bensin motor' },
    { id: 'nov-07', date: '2026-11-08', kind: 'expense', category: 'belanja', amount: 528000, note: 'Belanja bulanan supermarket' },
    { id: 'nov-08', date: '2026-11-09', kind: 'expense', category: 'pendidikan', amount: 650000, note: 'SPP sekolah anak' },
    { id: 'nov-09', date: '2026-11-10', kind: 'expense', category: 'pendidikan', amount: 275000, note: 'Buku & alat tulis anak' },
    { id: 'nov-10', date: '2026-11-12', kind: 'expense', category: 'makan-luar', amount: 210000, note: 'Makan malam keluarga' },
    { id: 'nov-11', date: '2026-11-14', kind: 'expense', category: 'belanja', amount: 402000, note: 'Belanja mingguan pasar' },
    { id: 'nov-12', date: '2026-11-16', kind: 'expense', category: 'kesehatan', amount: 185000, note: 'Vitamin & obat flu' },
    { id: 'nov-13', date: '2026-11-18', kind: 'expense', category: 'hiburan', amount: 149000, note: 'Langganan streaming keluarga' },
    { id: 'nov-14', date: '2026-11-20', kind: 'expense', category: 'transport', amount: 265000, note: 'Ojek online & parkir' },
    { id: 'nov-15', date: '2026-11-21', kind: 'expense', category: 'belanja', amount: 468000, note: 'Belanja mingguan pasar' },
    { id: 'nov-16', date: '2026-11-23', kind: 'expense', category: 'tabungan', amount: 1000000, note: 'Setoran tabungan pendidikan' },
    { id: 'nov-17', date: '2026-11-24', kind: 'expense', category: 'makan-luar', amount: 165000, note: 'Jajan akhir pekan' },
    { id: 'nov-18', date: '2026-11-25', kind: 'expense', category: 'lain-keluar', amount: 120000, note: 'Iuran RT & kebersihan' }
  ];

  window.DOMPET_DATA = {
    categories: CATEGORIES,
    defaultBudgets: DEFAULT_BUDGETS,
    seedTransactions: SEED_TRANSACTIONS
  };
})();
