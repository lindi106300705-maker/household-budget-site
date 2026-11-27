// Hearth & Ledger — the six pages and every control on them.
// Each view renders from the store, and every button and form on it does
// what it says: add, edit and delete transactions; change a budget; add
// funds to a goal; pay a bill; filter, search and export. After any change
// the store is saved and the page is drawn again.

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function monthTx(ym) {
  return store.state.transactions
    .filter(function (t) { return monthOf(t.date) === ym; })
    .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
}

function state() { return store.state; }

let editingId = null;

function transactionRow(t, showBalance, balance) {
  const cls = t.type === 'income' ? 'in' : 'out';
  const amt = (t.type === 'income' ? '+' : '−') + fmtMoney(t.amount);
  return '<tr>' +
    '<td>' + esc(shortDate(t.date)) + '</td>' +
    '<td><strong>' + esc(t.payee) + '</strong>' + (t.note ? '<div class="note">' + esc(t.note) + '</div>' : '') + '</td>' +
    '<td><span class="tag" style="--tag:' + categoryColor(t.category) + '">' + esc(t.category) + '</span></td>' +
    '<td class="num ' + cls + '">' + amt + '</td>' +
    (showBalance ? '<td class="num">' + fmtMoney(balance) + '</td>' : '') +
    '<td class="actions"><button data-action="edit-tx" data-id="' + t.id + '">Edit</button>' +
    '<button data-action="del-tx" data-id="' + t.id + '" class="danger">Delete</button></td>' +
    '</tr>';
}

// ---- Dashboard ----

function viewDashboard(ym) {
  const s = monthSummary(ym);
  const txs = monthTx(ym);
  const recent = txs.slice(0, 5);
  const topCats = CATEGORY_IDS
    .map(function (c) { return { id: c, spent: s.byCategory[c], color: categoryColor(c) }; })
    .filter(function (c) { return c.spent > 0; })
    .sort(function (a, b) { return b.spent - a.spent; });
  const bills = BILLS_SEED.map(function (b) {
    return { bill: b, status: billStatus(b, ym) };
  }).filter(function (x) { return x.status !== 'paid'; }).slice(0, 3);
  const goals = state().goals.slice().sort(function (a, b) {
    return (b.saved / b.target) - (a.saved / a.target);
  }).slice(0, 3);
  const pct = s.planned > 0 ? Math.round((s.spent / s.planned) * 100) : 0;

  let html = '<section class="hero"><h1>Good evening, Rowans.</h1>' +
    '<p>' + esc(monthLabel(ym)) + ' so far: you have spent <strong>' + fmtMoney(s.spent) + '</strong> of ' +
    fmtMoney(s.planned) + ' planned, and put aside <strong>' + fmtMoney(s.saved) + '</strong>.</p></section>';

  html += '<section class="cards">' +
    statCard('Income', fmtMoney(s.income), 'Paychecks and side jobs') +
    statCard('Spent', fmtMoney(s.spent), pct + '% of the month’s plan') +
    statCard('Saved', fmtMoney(s.saved), 'Income minus spending') +
    statCard('Left to spend', fmtMoney(Math.max(0, s.left)), s.left < 0 ? 'Over plan — see Budgets' : 'Across all categories') +
    '</section>';

  html += '<section class="split"><div class="panel"><h2>Where the money went</h2>' +
    '<div class="donut-wrap"><canvas id="donut" width="220" height="220" role="img" aria-label="Spending by category"></canvas>' +
    '<ul class="legend">' + topCats.slice(0, 6).map(function (c) {
      return '<li><span class="dot" style="background:' + c.color + '"></span>' + esc(c.id) +
        '<strong>' + fmtMoney(c.spent) + '</strong></li>';
    }).join('') + '</ul></div></div>';

  html += '<div class="panel"><h2>Recent activity</h2><table class="mini">' +
    recent.map(function (t) { return transactionRow(t, false, 0); }).join('') +
    '</table><p class="more"><a href="#/transactions">See all transactions →</a></p></div></section>';

  html += '<section class="split"><div class="panel"><h2>Coming up</h2>' +
    (bills.length ? '<ul class="bills">' + bills.map(function (x) {
      return '<li><span class="bill-day">' + x.bill.day + '</span><div><strong>' + esc(x.bill.payee) + '</strong>' +
        '<div class="note">' + esc(monthLabel(ym)) + ' · ' + esc(x.bill.category) + '</div></div>' +
        '<strong class="' + (x.status === 'overdue' ? 'over' : '') + '">' + fmtMoney(x.bill.amount) + '</strong>' +
        '<span class="pill ' + x.status + '">' + (x.status === 'overdue' ? 'Overdue' : 'Due') + '</span></li>';
    }).join('') + '</ul>' : '<p>Nothing left to pay this month. Nicely done.</p>') +
    '<p class="more"><a href="#/bills">All bills →</a></p></div>';

  html += '<div class="panel"><h2>Savings goals</h2>' +
    goals.map(goalCard).join('') +
    '<p class="more"><a href="#/goals">All goals →</a></p></div></section>';

  return html;
}

function statCard(label, value, sub) {
  return '<div class="card"><div class="card-label">' + label + '</div>' +
    '<div class="card-value">' + value + '</div><div class="card-sub">' + esc(sub) + '</div></div>';
}

function goalCard(g) {
  const p = Math.min(100, Math.round((g.saved / g.target) * 100));
  return '<div class="goal"><div class="goal-head"><strong>' + esc(g.name) + '</strong>' +
    '<span>' + fmtMoney(g.saved) + ' of ' + fmtMoney(g.target) + '</span></div>' +
    '<div class="bar"><i style="width:' + p + '%"></i></div>' +
    '<div class="note">' + p + '% funded' + (p >= 100 ? ' — goal reached!' : '') + '</div></div>';
}

// ---- Transactions ----

function viewTransactions(ym, filters) {
  filters = filters || {};
  let list = monthTx(ym);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(function (t) {
      return (t.payee + ' ' + (t.note || '')).toLowerCase().indexOf(q) !== -1;
    });
  }
  if (filters.cat) list = list.filter(function (t) { return t.category === filters.cat; });
  if (filters.type) list = list.filter(function (t) { return t.type === filters.type; });

  let balance = 0;
  const rows = list.slice().reverse().map(function (t) {
    balance += t.type === 'income' ? t.amount : -t.amount;
    return { t: t, balance: balance };
  }).reverse();

  const s = monthSummary(ym);
  let html = '<section class="page-head"><div><h1>Transactions</h1>' +
    '<p>' + esc(monthLabel(ym)) + ' · ' + list.length + ' entries · ' +
    'in ' + fmtMoney(s.income) + ', out ' + fmtMoney(s.spent) + '</p></div>' +
    '<button class="btn" data-action="toggle-add">+ Add transaction</button></section>';

  html += '<form id="addForm" class="form-card" hidden>' +
    '<input type="hidden" id="fId" value="">' +
    '<label>Date <input type="date" id="fDate" value="2026-11-27" required></label>' +
    '<label>Payee <input type="text" id="fPayee" placeholder="Who was it for?" required></label>' +
    '<label>Category <select id="fCat">' + CATEGORY_IDS.map(function (c) {
      return '<option>' + esc(c) + '</option>';
    }).join('') + '</select></label>' +
    '<label>Amount <input type="number" id="fAmount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Type <select id="fType"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
    '<label class="wide">Note <input type="text" id="fNote" placeholder="Optional note"></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary" id="fSubmit">Add transaction</button>' +
    '<button type="button" class="btn" data-action="cancel-add">Cancel</button>' +
    '<span class="form-error" id="fError"></span></div></form>';

  html += '<section class="filters">' +
    '<input type="search" id="q" placeholder="Search payee or note…" value="' + esc(filters.q || '') + '">' +
    '<select id="fCat2"><option value="">All categories</option>' +
    CATEGORY_IDS.concat(['Income']).map(function (c) {
      return '<option' + (filters.cat === c ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('') + '</select>' +
    '<select id="fType2"><option value="">Income &amp; expenses</option>' +
    '<option value="expense"' + (filters.type === 'expense' ? ' selected' : '') + '>Expenses only</option>' +
    '<option value="income"' + (filters.type === 'income' ? ' selected' : '') + '>Income only</option></select>' +
    '<button class="btn" data-action="reset-data">Reset to sample data</button></section>';

  html += '<table class="full"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Amount</th><th>Balance</th><th></th></tr></thead><tbody>' +
    (rows.length ? rows.map(function (r) { return transactionRow(r.t, true, r.balance); }).join('') :
      '<tr><td colspan="6" class="empty">Nothing matches — try a different search or month.</td></tr>') +
    '</tbody></table>';
  return html;
}

// ---- Budgets ----

function viewBudgets(ym) {
  const s = monthSummary(ym);
  const cards = CATEGORY_IDS.map(function (c) {
    const planned = state().budgets[c] || 0;
    const spent = s.byCategory[c] || 0;
    const p = planned > 0 ? Math.round((spent / planned) * 100) : 0;
    const left = planned - spent;
    const cls = p > 100 ? 'over' : p >= 80 ? 'warm' : 'ok';
    return '<div class="budget-card">' +
      '<div class="budget-head"><span class="dot" style="background:' + categoryColor(c) + '"></span>' +
      '<strong>' + esc(c) + '</strong><span class="pct ' + cls + '">' + p + '%</span></div>' +
      '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(100, p) + '%"></i></div>' +
      '<div class="budget-nums"><span>Spent <strong>' + fmtMoney(spent) + '</strong></span>' +
      '<span>Planned <strong class="planned-val" data-cat="' + esc(c) + '">' + fmtMoney(planned) + '</strong></span>' +
      '<span>' + (left >= 0 ? 'Left ' : 'Over ') + '<strong class="' + (left < 0 ? 'over' : '') + '">' + fmtMoney(Math.abs(left)) + '</strong></span></div>' +
      '<button class="btn small" data-action="edit-budget" data-cat="' + esc(c) + '">Edit plan</button>' +
      '<span class="budget-edit" hidden><input type="number" min="0" step="1" value="' + planned + '" aria-label="Planned amount for ' + esc(c) + '">' +
      '<button class="btn small primary" data-action="save-budget" data-cat="' + esc(c) + '">Save</button>' +
      '<button class="btn small" data-action="cancel-budget">Cancel</button></span>' +
      '</div>';
  }).join('');

  return '<section class="page-head"><div><h1>Budgets — ' + esc(monthLabel(ym)) + '</h1>' +
    '<p>Planned ' + fmtMoney(s.planned) + ' · spent ' + fmtMoney(s.spent) + ' · ' +
    (s.left >= 0 ? fmtMoney(s.left) + ' still to spend' : fmtMoney(-s.left) + ' over plan') + '</p></div></section>' +
    '<section class="budget-grid">' + cards + '</section>';
}

// ---- Goals ----

function viewGoals() {
  const cards = state().goals.map(function (g) {
    const p = Math.min(100, Math.round((g.saved / g.target) * 100));
    return '<div class="panel goal-panel"><h2>' + esc(g.name) + '</h2>' +
      '<p class="note">' + esc(g.note) + '</p>' +
      '<div class="big-num">' + fmtMoney(g.saved) + ' <span>of ' + fmtMoney(g.target) + '</span></div>' +
      '<div class="bar"><i style="width:' + p + '%"></i></div>' +
      '<p class="note">' + p + '% funded' + (p >= 100 ? ' — goal reached!' : ' · ' + fmtMoney(g.target - g.saved) + ' to go') + '</p>' +
      '<form class="inline-form" data-goal="' + g.id + '">' +
      '<label>Add funds <input type="number" min="1" step="1" placeholder="$" required></label>' +
      '<button type="submit" class="btn primary">Add</button></form></div>';
  }).join('');

  return '<section class="page-head"><div><h1>Savings goals</h1>' +
    '<p>Money set aside on purpose, separate from the month’s spending.</p></div></section>' +
    '<section class="goal-grid">' + cards + '</section>' +
    '<section class="panel"><h2>Start a new goal</h2>' +
    '<form id="goalForm" class="form-card flat">' +
    '<label>Goal <input type="text" id="gName" placeholder="e.g. Summer camp" required></label>' +
    '<label>Target amount <input type="number" id="gTarget" min="1" step="1" placeholder="1000" required></label>' +
    '<label>Already saved <input type="number" id="gSaved" min="0" step="1" value="0"></label>' +
    '<label class="wide">Why it matters <input type="text" id="gNote" placeholder="One line about this goal"></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Create goal</button></div></form></section>';
}

// ---- Bills ----

function viewBills(ym) {
  const rows = BILLS_SEED.map(function (b) {
    const st = billStatus(b, ym);
    const paid = st === 'paid';
    return '<tr><td><strong>' + esc(b.payee) + '</strong></td>' +
      '<td>' + esc(b.category) + '</td><td class="num">' + fmtMoney(b.amount) + '</td>' +
      '<td>Due the ' + b.day + 'th</td>' +
      '<td><span class="pill ' + st + '">' + (paid ? 'Paid' : st === 'overdue' ? 'Overdue' : 'Due') + '</span></td>' +
      '<td class="actions">' + (paid ? '<span class="note">✓ done</span>' :
        '<button class="btn small primary" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button>') + '</td></tr>';
  }).join('');
  const due = BILLS_SEED.filter(function (b) { return billStatus(b, ym) !== 'paid'; })
    .reduce(function (sum, b) { return sum + b.amount; }, 0);

  return '<section class="page-head"><div><h1>Bills — ' + esc(monthLabel(ym)) + '</h1>' +
    '<p>' + fmtMoney(due) + ' still to pay this month. Marking a bill paid records it in the month’s spending.</p></div></section>' +
    '<table class="full"><thead><tr><th>Bill</th><th>Category</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>' +
    '<section class="panel"><h2>Add a recurring bill</h2>' +
    '<form id="billForm" class="form-card flat">' +
    '<label>Bill <input type="text" id="bPayee" placeholder="e.g. Piano tuner" required></label>' +
    '<label>Amount <input type="number" id="bAmount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Day of month <input type="number" id="bDay" min="1" max="28" value="1" required></label>' +
    '<label>Category <select id="bCat">' + CATEGORY_IDS.map(function (c) {
      return '<option>' + esc(c) + '</option>';
    }).join('') + '</select>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Add bill</button></div></form></section>';
}

// ---- Reports ----

function viewReports(ym) {
  const months = monthsAvailable();
  const data = months.map(function (m) {
    const s = monthSummary(m);
    return { label: monthLabel(m).split(' ')[0].slice(0, 3), income: s.income, spent: s.spent };
  });
  const s = monthSummary(ym);
  const prev = months[months.indexOf(ym) - 1];
  const prevS = prev ? monthSummary(prev) : null;
  const change = prevS ? Math.round(((s.spent - prevS.spent) / prevS.spent) * 100) : null;
  const topCat = CATEGORY_IDS.map(function (c) { return { id: c, spent: s.byCategory[c] }; })
    .sort(function (a, b) { return b.spent - a.spent; })[0];
  const rate = s.income > 0 ? Math.round(((s.income - s.spent) / s.income) * 100) : 0;

  const payees = {};
  monthTx(ym).forEach(function (t) {
    if (t.type !== 'expense') return;
    payees[t.payee] = (payees[t.payee] || 0) + t.amount;
  });
  const topPayees = Object.keys(payees).map(function (p) { return { payee: p, amount: payees[p] }; })
    .sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);

  const catRows = CATEGORY_IDS.map(function (c) {
    const spent = s.byCategory[c] || 0;
    const planned = state().budgets[c] || 0;
    const share = s.spent > 0 ? Math.round((spent / s.spent) * 100) : 0;
    return '<tr><td><span class="dot" style="background:' + categoryColor(c) + '"></span>' + esc(c) + '</td>' +
      '<td class="num">' + fmtMoney(spent) + '</td><td class="num">' + share + '%</td>' +
      '<td class="num">' + fmtMoney(planned) + '</td></tr>';
  }).join('');

  return '<section class="page-head"><div><h1>Reports — ' + esc(monthLabel(ym)) + '</h1>' +
    '<p>How this month compares, and where the money actually went.</p></div>' +
    '<button class="btn" data-action="export-csv">↓ Export this month as CSV</button></section>' +
    '<section class="panel"><h2>Income vs spending</h2>' +
    '<canvas id="bars" width="640" height="260" role="img" aria-label="Income versus spending by month"></canvas></section>' +
    '<section class="split"><div class="panel"><h2>What the month says</h2><ul class="insights">' +
    '<li>Biggest category: <strong>' + esc(topCat.id) + '</strong> at ' + fmtMoney(topCat.spent) + '.</li>' +
    '<li>Spending is ' + (change === null ? 'new this month' : (change >= 0 ? change + '% higher' : (-change) + '% lower') + ' than ' + esc(monthLabel(prev))) + '.</li>' +
    '<li>Savings rate: <strong>' + rate + '%</strong> of income kept (' + fmtMoney(s.saved) + ').</li>' +
    '<li>' + (s.left >= 0 ? fmtMoney(s.left) + ' of the plan is still unspent.' : 'The plan is overspent by ' + fmtMoney(-s.left) + ' — see Budgets.') + '</li>' +
    '</ul></div>' +
    '<div class="panel"><h2>Top payees</h2><ol class="ranked">' +
    topPayees.map(function (p) { return '<li><span>' + esc(p.payee) + '</span><strong>' + fmtMoney(p.amount) + '</strong></li>'; }).join('') +
    '</ol></div></section>' +
    '<section class="panel"><h2>By category</h2>' +
    '<table class="full"><thead><tr><th>Category</th><th>Spent</th><th>Share</th><th>Planned</th></tr></thead>' +
    '<tbody>' + catRows + '</tbody></table></section>';
}
