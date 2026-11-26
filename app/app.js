/* Dompet Keluarga — logika aplikasi: state, routing hash, dasbor, transaksi, anggaran, laporan. */
(function () {
  'use strict';

  var STORE_KEY = 'dompet-keluarga-v1';
  var MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  var rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  function fmt(value) { return rupiah.format(value); }
  function monthLabel(ym) {
    var parts = ym.split('-');
    return MONTH_NAMES[Number(parts[1]) - 1] + ' ' + parts[0];
  }
  function monthKeyOf(dateStr) { return dateStr.slice(0, 7); }
  function prevMonth(ym) {
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7)) - 1;
    if (m === 0) { m = 12; y -= 1; }
    return y + '-' + String(m).padStart(2, '0');
  }
  function shiftMonth(ym, delta) {
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7)) - 1 + delta;
    y += Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    return y + '-' + String(m + 1).padStart(2, '0');
  }
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- penyimpanan ---------- */
  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
      }
    } catch (e) { /* localStorage tidak tersedia: pakai data awal di memori */ }
    return {
      transactions: window.DOMPET_DATA.seedTransactions.slice(),
      budgets: Object.assign({}, window.DOMPET_DATA.defaultBudgets)
    };
  }
  function saveState() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
  }

  var state = loadState();
  var currentMonth = '2026-11';
  var currentView = 'dashboard';
  var editingId = null;

  function $(id) { return document.getElementById(id); }
  function categoryLabel(id) {
    var found = window.DOMPET_DATA.categories.find(function (c) { return c.id === id; });
    return found ? found.label : id;
  }
  function monthTransactions(ym, kind) {
    return state.transactions.filter(function (t) {
      return monthKeyOf(t.date) === ym && (!kind || t.kind === kind);
    });
  }
  function monthTotal(ym, kind) {
    return monthTransactions(ym, kind).reduce(function (sum, t) { return sum + t.amount; }, 0);
  }
  function spentByCategory(ym) {
    var out = {};
    monthTransactions(ym, 'expense').forEach(function (t) {
      out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }

  /* ---------- routing ---------- */
  var VIEWS = ['dashboard', 'transaksi', 'anggaran', 'laporan'];
  function route() {
    var hash = window.location.hash || '#/dashboard';
    var name = hash.replace('#/', '').split('/')[0];
    if (VIEWS.indexOf(name) === -1) name = 'dashboard';
    currentView = name;
    VIEWS.forEach(function (v) {
      var el = $('view-' + v);
      if (el) el.hidden = (v !== name);
    });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === name);
    });
    renderAll();
  }

  /* ---------- dasbor ---------- */
  function renderDashboard() {
    var income = monthTotal(currentMonth, 'income');
    var expense = monthTotal(currentMonth, 'expense');
    var balance = income - expense;
    $('dash-month-name').textContent = monthLabel(currentMonth);
    $('sum-income').textContent = fmt(income);
    $('sum-expense').textContent = fmt(expense);
    $('sum-balance').textContent = fmt(balance);
    $('sum-income-note').textContent = monthTransactions(currentMonth, 'income').length + ' pemasukan bulan ini';
    $('sum-expense-note').textContent = monthTransactions(currentMonth, 'expense').length + ' pengeluaran bulan ini';
    $('sum-balance-note').textContent = balance >= 0
      ? 'Masih tersisa ' + fmt(balance) + ' untuk ditabung.'
      : 'Pengeluaran melebihi pemasukan sebesar ' + fmt(-balance) + '.';

    var months = [];
    var incomes = [];
    var expenses = [];
    var cursor = currentMonth;
    for (var i = 5; i >= 0; i--) {
      var key = shiftMonth(currentMonth, -i);
      months.push(SHORT_MONTHS[Number(key.slice(5, 7)) - 1] + ' ' + key.slice(2, 4));
      incomes.push(monthTotal(key, 'income'));
      expenses.push(monthTotal(key, 'expense'));
    }
    window.DOMPET_CHART.drawGroupedBars($('trend-chart'), months, incomes, expenses);

    var byCat = spentByCategory(currentMonth);
    var rows = Object.keys(byCat).map(function (cat) {
      return { cat: cat, amount: byCat[cat] };
    }).sort(function (a, b) { return b.amount - a.amount; });
    var maxCat = rows.length ? rows[0].amount : 1;
    $('category-bars').innerHTML = rows.length ? rows.map(function (r) {
      var pct = Math.round((r.amount / maxCat) * 100);
      return '<div class="cat-row"><span>' + escapeHtml(categoryLabel(r.cat)) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="cat-amount">' + fmt(r.amount) + '</span></div>';
    }).join('') : '<p class="empty">Belum ada pengeluaran bulan ini.</p>';

    var recent = state.transactions.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date);
    }).slice(0, 5);
    $('recent-list').innerHTML = recent.map(function (t) {
      var sign = t.kind === 'income' ? '+' : '−';
      return '<li><span><strong>' + escapeHtml(t.note) + '</strong><br><span class="meta">' +
        t.date + ' · ' + escapeHtml(categoryLabel(t.category)) + '</span></span>' +
        '<span class="amt ' + (t.kind === 'income' ? 'in' : 'out') + '">' + sign + ' ' + fmt(t.amount) + '</span></li>';
    }).join('');
  }

  /* ---------- transaksi ---------- */
  function fillCategorySelects() {
    var expenseCats = window.DOMPET_DATA.categories.filter(function (c) { return c.kind === 'expense'; });
    var incomeCats = window.DOMPET_DATA.categories.filter(function (c) { return c.kind === 'income'; });
    var kindSel = $('tx-kind');
    var catSel = $('tx-category');
    function fillCats() {
      var list = kindSel.value === 'income' ? incomeCats : expenseCats;
      catSel.innerHTML = list.map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>';
      }).join('');
    }
    kindSel.addEventListener('change', fillCats);
    fillCats();

    var filter = $('tx-filter');
    filter.innerHTML = '<option value="">Semua kategori</option>' +
      window.DOMPET_DATA.categories.map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>';
      }).join('');
    filter.addEventListener('change', renderTransactions);

    var budgetCat = $('budget-category');
    budgetCat.innerHTML = expenseCats.map(function (c) {
      return '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>';
    }).join('');
    budgetCat.addEventListener('change', function () {
      $('budget-limit').value = state.budgets[budgetCat.value] || 0;
    });
    $('budget-limit').value = state.budgets[budgetCat.value] || 0;
  }

  function renderTransactions() {
    $('tx-month-name').textContent = monthLabel(currentMonth);
    var filterCat = $('tx-filter').value;
    var list = monthTransactions(currentMonth).filter(function (t) {
      return !filterCat || t.category === filterCat;
    }).sort(function (a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); });
    var body = $('tx-body');
    body.innerHTML = list.map(function (t) {
      return '<tr><td>' + t.date + '</td><td>' + escapeHtml(t.note) + '</td>' +
        '<td>' + escapeHtml(categoryLabel(t.category)) + '</td>' +
        '<td class="' + (t.kind === 'income' ? 'in' : 'out') + '">' +
        (t.kind === 'income' ? 'Pemasukan' : 'Pengeluaran') + '</td>' +
        '<td class="num">' + fmt(t.amount) + '</td>' +
        '<td><span class="row-actions">' +
        '<button type="button" class="btn small" data-edit="' + t.id + '">Ubah</button>' +
        '<button type="button" class="btn small danger" data-delete="' + t.id + '">Hapus</button>' +
        '</span></td></tr>';
    }).join('');
    $('tx-empty').hidden = list.length > 0;
    var income = monthTotal(currentMonth, 'income');
    var expense = monthTotal(currentMonth, 'expense');
    $('tx-totals').textContent = 'Total bulan ini: pemasukan ' + fmt(income) +
      ' · pengeluaran ' + fmt(expense) + ' · sisa ' + fmt(income - expense) + '.';

    body.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { startEdit(btn.getAttribute('data-edit')); });
    });
    body.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-delete');
        var tx = state.transactions.find(function (t) { return t.id === id; });
        if (tx && window.confirm('Hapus transaksi "' + tx.note + '" (' + fmt(tx.amount) + ')?')) {
          state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
          saveState();
          renderAll();
        }
      });
    });
  }

  function startEdit(id) {
    var tx = state.transactions.find(function (t) { return t.id === id; });
    if (!tx) return;
    editingId = id;
    $('tx-id').value = id;
    $('tx-date').value = tx.date;
    $('tx-kind').value = tx.kind;
    $('tx-kind').dispatchEvent(new Event('change'));
    $('tx-category').value = tx.category;
    $('tx-amount').value = tx.amount;
    $('tx-note').value = tx.note;
    $('tx-form-title').textContent = 'Ubah transaksi';
    $('tx-submit').textContent = 'Simpan perubahan';
    $('tx-cancel').hidden = false;
    $('tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('tx-status').textContent = '';
  }

  function resetTxForm() {
    editingId = null;
    $('tx-id').value = '';
    $('tx-form').reset();
    $('tx-date').value = currentMonth + '-01';
    $('tx-kind').dispatchEvent(new Event('change'));
    $('tx-form-title').textContent = 'Tambah transaksi';
    $('tx-submit').textContent = 'Simpan transaksi';
    $('tx-cancel').hidden = true;
  }

  /* ---------- anggaran ---------- */
  function renderBudgets() {
    var byCat = spentByCategory(currentMonth);
    var expenseCats = window.DOMPET_DATA.categories.filter(function (c) { return c.kind === 'expense'; });
    var overCount = 0;
    $('budget-list').innerHTML = expenseCats.map(function (c) {
      var limit = state.budgets[c.id] || 0;
      var spent = byCat[c.id] || 0;
      var pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      var over = limit > 0 && spent > limit;
      if (over) overCount += 1;
      var cls = over ? 'over' : (pct >= 80 ? 'warn' : '');
      var remaining = limit - spent;
      var status = over
        ? '<p class="warn">⚠ Melewati batas sebesar ' + fmt(spent - limit) + '. Kurangi belanja kategori ini.</p>'
        : '<p class="ok">Sisa anggaran ' + fmt(Math.max(0, remaining)) + ' (' + (100 - pct) + '% lagi).</p>';
      return '<article class="budget-card' + (over ? ' over' : '') + '"><h3>' + escapeHtml(c.label) + '</h3>' +
        '<div class="figures"><span>Terpakai ' + fmt(spent) + '</span><span>Batas ' + fmt(limit) + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + pct + '%"></div></div>' +
        '<p class="figures"><span>' + pct + '% dari batas</span></p>' + status + '</article>';
    }).join('');
    if (overCount > 0) {
      var warn = document.createElement('p');
      warn.className = 'warn';
      warn.textContent = overCount + ' kategori melewati batas bulan ini.';
      $('budget-list').prepend(warn);
    }
  }

  /* ---------- laporan ---------- */
  function renderReport() {
    var income = monthTotal(currentMonth, 'income');
    var expense = monthTotal(currentMonth, 'expense');
    $('rep-income').textContent = fmt(income);
    $('rep-expense').textContent = fmt(expense);
    $('rep-diff').textContent = fmt(income - expense);

    var byCat = spentByCategory(currentMonth);
    var rows = Object.keys(byCat).map(function (cat) {
      return { cat: cat, amount: byCat[cat] };
    }).sort(function (a, b) { return b.amount - a.amount; });
    var labels = rows.map(function (r) { return categoryLabel(r.cat); });
    var values = rows.map(function (r) { return r.amount; });
    window.DOMPET_CHART.drawCategoryBars($('report-chart'), labels, values);
    $('report-categories').innerHTML = rows.length ? rows.map(function (r) {
      var share = expense > 0 ? Math.round((r.amount / expense) * 100) : 0;
      return '<div class="cat-row"><span>' + escapeHtml(categoryLabel(r.cat)) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + share + '%"></div></div>' +
        '<span class="cat-amount">' + share + '% · ' + fmt(r.amount) + '</span></div>';
    }).join('') : '<p class="empty">Belum ada pengeluaran bulan ini.</p>';

    var prev = prevMonth(currentMonth);
    var prevExpense = monthTotal(prev, 'expense');
    var prevIncome = monthTotal(prev, 'income');
    var diff = expense - prevExpense;
    $('rep-compare').textContent = 'Bulan ' + monthLabel(prev) + ': pemasukan ' + fmt(prevIncome) +
      ', pengeluaran ' + fmt(prevExpense) + '. Bulan ini pengeluaran ' +
      (diff >= 0 ? 'naik ' + fmt(diff) : 'turun ' + fmt(-diff)) + ' dibanding bulan lalu.';

    var tips = [];
    rows.slice(0, 2).forEach(function (r) {
      var limit = state.budgets[r.cat] || 0;
      if (limit > 0 && r.amount > limit) {
        tips.push(categoryLabel(r.cat) + ' melewati batas ' + fmt(limit) + ' — coba batasi ke ' +
          fmt(Math.round(limit * 0.9)) + ' bulan depan.');
      } else {
        tips.push(categoryLabel(r.cat) + ' adalah pengeluaran terbesar (' + fmt(r.amount) +
          '). Cek lagi pos kecil yang bisa dipangkas.');
      }
    });
    if (income - expense > 0) {
      tips.push('Sisa ' + fmt(income - expense) + ' bulan ini bisa langsung dipindah ke tabungan sebelum terpakai.');
    }
    if (tips.length === 0) tips.push('Belum ada pengeluaran bulan ini — mulai catat dari menu Transaksi.');
    $('rep-tips').innerHTML = tips.map(function (t) {
      return '<li>' + escapeHtml(t) + '</li>';
    }).join('');
  }

  /* ---------- render gabungan & pemilih bulan ---------- */
  function renderAll() {
    $('month-input').value = currentMonth;
    renderDashboard();
    renderTransactions();
    renderBudgets();
    renderReport();
  }

  function setMonth(ym) {
    currentMonth = ym;
    $('tx-date').value = ym + '-01';
    renderAll();
  }

  function init() {
    fillCategorySelects();
    $('month-input').addEventListener('change', function () {
      if ($('month-input').value) setMonth($('month-input').value);
    });
    $('month-prev').addEventListener('click', function () { setMonth(shiftMonth(currentMonth, -1)); });
    $('month-next').addEventListener('click', function () { setMonth(shiftMonth(currentMonth, 1)); });

    $('tx-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var amount = Math.round(Number($('tx-amount').value));
      if (!amount || amount <= 0) {
        $('tx-status').textContent = 'Jumlah harus lebih dari Rp0.';
        return;
      }
      var record = {
        id: editingId || ('tx-' + Date.now()),
        date: $('tx-date').value,
        kind: $('tx-kind').value,
        category: $('tx-category').value,
        amount: amount,
        note: $('tx-note').value.trim()
      };
      if (editingId) {
        var idx = state.transactions.findIndex(function (t) { return t.id === editingId; });
        if (idx >= 0) state.transactions[idx] = record;
        $('tx-status').textContent = 'Transaksi berhasil diubah.';
      } else {
        state.transactions.push(record);
        $('tx-status').textContent = 'Transaksi berhasil ditambahkan.';
      }
      saveState();
      resetTxForm();
      renderAll();
    });
    $('tx-cancel').addEventListener('click', function () {
      resetTxForm();
      $('tx-status').textContent = '';
    });

    $('budget-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var cat = $('budget-category').value;
      var limit = Math.round(Number($('budget-limit').value));
      if (limit < 0 || Number.isNaN(limit)) {
        $('budget-status').textContent = 'Batas harus angka 0 atau lebih.';
        return;
      }
      state.budgets[cat] = limit;
      saveState();
      renderBudgets();
      $('budget-status').textContent = 'Batas ' + categoryLabel(cat) + ' diubah menjadi ' + fmt(limit) + '.';
    });

    window.addEventListener('hashchange', route);
    route();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
