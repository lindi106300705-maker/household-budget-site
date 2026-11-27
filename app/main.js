// Hearth & Ledger — boot, hash routing and the wiring behind every control.
// The month picker lives in the header and applies to every page. All clicks
// are handled in one place, so a control added later works the same way.

let currentMonth = null;
let filters = { q: '', cat: '', type: '' };

function availableMonths() { return monthsAvailable(); }

function setMonth(ym) {
  if (availableMonths().indexOf(ym) === -1) return;
  currentMonth = ym;
  const sel = document.getElementById('monthSelect');
  if (sel) sel.value = ym;
  render();
}

function route() {
  const hash = window.location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/');
  return parts[0] || '';
}

function render() {
  const view = document.getElementById('view');
  const page = route();
  document.querySelectorAll('nav a').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + page || (page === '' && a.getAttribute('href') === '#/'));
  });
  if (page === 'transactions') view.innerHTML = viewTransactions(currentMonth, filters);
  else if (page === 'budgets') view.innerHTML = viewBudgets(currentMonth);
  else if (page === 'goals') view.innerHTML = viewGoals();
  else if (page === 'bills') view.innerHTML = viewBills(currentMonth);
  else if (page === 'reports') view.innerHTML = viewReports(currentMonth);
  else view.innerHTML = viewDashboard(currentMonth);
  afterRender(page);
}

function afterRender(page) {
  if (page === '') {
    const s = monthSummary(currentMonth);
    const slices = CATEGORY_IDS.map(function (c) {
      return { label: c, value: s.byCategory[c] || 0, color: categoryColor(c) };
    });
    const donut = document.getElementById('donut');
    if (donut) drawDonut(donut, slices);
  }
  if (page === 'reports') {
    const months = availableMonths().map(function (m) {
      const s = monthSummary(m);
      return { label: monthLabel(m).split(' ')[0].slice(0, 3), income: s.income, spent: s.spent };
    });
    const bars = document.getElementById('bars');
    if (bars) drawBars(bars, months);
  }
  if (page === 'transactions') wireTransactionForm();
  if (page === 'goals') wireGoalForms();
  if (page === 'bills') wireBillForm();
}

// ---- transaction form: add and edit share one form ----

function wireTransactionForm() {
  const form = document.getElementById('addForm');
  if (!form) return;
  if (editingId) {
    const t = state().transactions.find(function (x) { return x.id === editingId; });
    if (t) {
      form.hidden = false;
      document.getElementById('fId').value = t.id;
      document.getElementById('fDate').value = t.date;
      document.getElementById('fPayee').value = t.payee;
      document.getElementById('fCat').value = t.category;
      document.getElementById('fAmount').value = t.amount;
      document.getElementById('fType').value = t.type;
      document.getElementById('fNote').value = t.note || '';
      document.getElementById('fSubmit').textContent = 'Save changes';
    }
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const err = document.getElementById('fError');
    const date = document.getElementById('fDate').value;
    const payee = document.getElementById('fPayee').value.trim();
    const amount = parseFloat(document.getElementById('fAmount').value);
    if (!date || !payee || !(amount > 0)) { err.textContent = 'Please fill in a date, a payee and an amount over $0.'; return; }
    const type = document.getElementById('fType').value;
    const cat = type === 'income' ? 'Income' : document.getElementById('fCat').value;
    const note = document.getElementById('fNote').value.trim();
    const id = document.getElementById('fId').value;
    if (id) {
      const t = state().transactions.find(function (x) { return x.id === id; });
      if (t) { t.date = date; t.payee = payee; t.category = cat; t.amount = amount; t.type = type; t.note = note; }
      editingId = null;
    } else {
      state().transactions.push({ id: uid('u'), date: date, payee: payee, category: cat, amount: amount, type: type, note: note });
    }
    store.save();
    setMonth(monthOf(date));
  });
}

function wireGoalForms() {
  document.querySelectorAll('.inline-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = form.querySelector('input');
      const amount = parseFloat(input.value);
      if (!(amount > 0)) return;
      const goal = state().goals.find(function (g) { return g.id === form.getAttribute('data-goal'); });
      if (!goal) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      store.save();
      render();
    });
  });
  const gf = document.getElementById('goalForm');
  if (gf) gf.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('gName').value.trim();
    const target = parseFloat(document.getElementById('gTarget').value);
    const saved = parseFloat(document.getElementById('gSaved').value) || 0;
    if (!name || !(target > 0)) return;
    state().goals.push({ id: uid('g'), name: name, target: target, saved: saved,
      note: document.getElementById('gNote').value.trim() || 'A new goal for the household.' });
    store.save();
    render();
  });
}

function wireBillForm() {
  const bf = document.getElementById('billForm');
  if (!bf) return;
  bf.addEventListener('submit', function (e) {
    e.preventDefault();
    const payee = document.getElementById('bPayee').value.trim();
    const amount = parseFloat(document.getElementById('bAmount').value);
    const day = parseInt(document.getElementById('bDay').value, 10);
    if (!payee || !(amount > 0) || !(day >= 1 && day <= 28)) return;
    BILLS_SEED.push({ id: uid('b'), payee: payee, amount: amount, day: day,
      category: document.getElementById('bCat').value });
    store.save();
    render();
  });
}

// ---- one delegated click handler for every button on the site ----

document.addEventListener('click', function (e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  const id = el.getAttribute('data-id');

  if (action === 'toggle-add') {
    const form = document.getElementById('addForm');
    editingId = null;
    if (form) { form.hidden = !form.hidden; if (!form.hidden) document.getElementById('fPayee').focus(); }
  } else if (action === 'cancel-add') {
    editingId = null;
    const form = document.getElementById('addForm');
    if (form) form.hidden = true;
  } else if (action === 'edit-tx') {
    editingId = id;
    render();
    const form = document.getElementById('addForm');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'del-tx') {
    const t = state().transactions.find(function (x) { return x.id === id; });
    if (t && window.confirm('Delete "' + t.payee + '" (' + fmtMoney(t.amount) + ')?')) {
      state().transactions = state().transactions.filter(function (x) { return x.id !== id; });
      store.save();
      render();
    }
  } else if (action === 'reset-data') {
    if (window.confirm('Reset everything to the Rowans’ sample books? Your edits will be lost.')) {
      store.reset();
      setMonth(availableMonths().slice(-1)[0]);
    }
  } else if (action === 'edit-budget') {
    const card = el.closest('.budget-card');
    const editor = card.querySelector('.budget-edit');
    if (editor) { editor.hidden = false; el.hidden = true; editor.querySelector('input').focus(); }
  } else if (action === 'cancel-budget') {
    render();
  } else if (action === 'save-budget') {
    const card = el.closest('.budget-card');
    const input = card.querySelector('.budget-edit input');
    const amount = parseFloat(input.value);
    if (amount >= 0) {
      state().budgets[el.getAttribute('data-cat')] = Math.round(amount * 100) / 100;
      store.save();
    }
    render();
  } else if (action === 'pay-bill') {
    const bill = BILLS_SEED.find(function (b) { return b.id === id; });
    if (!bill) return;
    if (!state().billsPaid[currentMonth]) state().billsPaid[currentMonth] = {};
    state().billsPaid[currentMonth][bill.id] = true;
    const already = state().transactions.some(function (t) {
      return t.payee === bill.payee && t.amount === bill.amount && monthOf(t.date) === currentMonth;
    });
    if (!already) {
      const day = String(bill.day).padStart(2, '0');
      state().transactions.push({ id: uid('u'), date: currentMonth + '-' + day, payee: bill.payee,
        category: bill.category, amount: bill.amount, type: 'expense', note: 'Bill paid' });
    }
    store.save();
    render();
  } else if (action === 'export-csv') {
    exportCsv(currentMonth);
  }
});

document.addEventListener('input', function (e) {
  if (e.target.id === 'q') { filters.q = e.target.value; render(); keepFocus('q'); }
  if (e.target.id === 'fCat2') { filters.cat = e.target.value; render(); }
  if (e.target.id === 'fType2') { filters.type = e.target.value; render(); }
});

function keepFocus(id) {
  const input = document.getElementById(id);
  if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
}

function exportCsv(ym) {
  const rows = [['Date', 'Payee', 'Category', 'Type', 'Amount', 'Note']];
  monthTx(ym).slice().reverse().forEach(function (t) {
    rows.push([t.date, t.payee, t.category, t.type, t.amount.toFixed(2), t.note || '']);
  });
  const csv = rows.map(function (r) {
    return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hearth-ledger-' + ym + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}

// ---- boot ----

function boot() {
  store.load();
  const months = availableMonths();
  currentMonth = months[months.length - 1];
  const sel = document.getElementById('monthSelect');
  months.forEach(function (m) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = monthLabel(m);
    sel.appendChild(opt);
  });
  sel.value = currentMonth;
  sel.addEventListener('change', function () { setMonth(sel.value); });
  window.addEventListener('hashchange', render);
  render();
}

document.addEventListener('DOMContentLoaded', boot);
