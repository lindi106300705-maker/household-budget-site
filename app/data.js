// Hearth & Ledger — seed data and local store for the Rowan household.
// All figures are the household's own sample books: three months of real
// transactions (September to November 2026), monthly budgets, savings goals
// and recurring bills. The store keeps the household's edits on this device
// (localStorage, guarded so the site still works where storage is blocked).

const HOUSEHOLD = {
  name: 'The Rowans',
  members: 'Maya & Daniel, with June (9) and Theo (6), and Biscuit the dog',
  home: 'Maple Street, Willow Creek',
  currency: 'USD'
};

const CATEGORIES = [
  { id: 'Housing',       color: '#33523f' },
  { id: 'Groceries',     color: '#6a994e' },
  { id: 'Utilities',     color: '#4a7fa5' },
  { id: 'Transport',     color: '#bc6c25' },
  { id: 'Dining Out',    color: '#c1666b' },
  { id: 'Kids & School', color: '#e9c46a' },
  { id: 'Health',        color: '#7d8597' },
  { id: 'Entertainment', color: '#9c6644' },
  { id: 'Clothing',      color: '#577590' },
  { id: 'Home & Garden', color: '#8a7967' },
  { id: 'Subscriptions', color: '#6d6875' },
  { id: 'Pets',           color: '#b5838d' },
  { id: 'Misc',           color: '#adb5bd' }
];

const CATEGORY_IDS = CATEGORIES.map(function (c) { return c.id; });

function categoryColor(id) {
  const found = CATEGORIES.find(function (c) { return c.id === id; });
  return found ? found.color : '#999999';
}

// Monthly plan: what the household means to spend in each category.
const BUDGET_PLAN = {
  'Housing': 1850,
  'Groceries': 720,
  'Utilities': 310,
  'Transport': 380,
  'Dining Out': 240,
  'Kids & School': 420,
  'Health': 260,
  'Entertainment': 150,
  'Clothing': 120,
  'Home & Garden': 180,
  'Subscriptions': 86,
  'Pets': 95,
  'Misc': 150
};

const GOALS_SEED = [
  { id: 'g1', name: 'Emergency fund', target: 15000, saved: 11400, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', name: 'Family vacation — Florida', target: 2400, saved: 2400, note: 'Fully funded! Beach week in March.' },
  { id: 'g3', name: 'New car fund', target: 8000, saved: 3250, note: 'Replacing the 2012 hatchback next year.' },
  { id: 'g4', name: 'New roof', target: 6500, saved: 1800, note: 'Quoted in October; saving through spring.' }
];

const BILLS_SEED = [
  { id: 'b1', payee: 'Mortgage — Willow Creek Bank', amount: 1850, day: 1, category: 'Housing' },
  { id: 'b2', payee: 'Internet — Northline', amount: 79, day: 3, category: 'Utilities' },
  { id: 'b3', payee: 'Gym membership — Willow Creek Fitness', amount: 54, day: 5, category: 'Health' },
  { id: 'b4', payee: 'Piano lessons — Ms. Alvarez', amount: 160, day: 7, category: 'Kids & School' },
  { id: 'b5', payee: 'Car insurance — Prairie Mutual', amount: 186, day: 9, category: 'Transport' },
  { id: 'b6', payee: 'Electric — Willow Creek Power', amount: 132, day: 12, category: 'Utilities' },
  { id: 'b7', payee: 'Water — Town Utilities', amount: 48, day: 15, category: 'Utilities' },
  { id: 'b8', payee: 'Phone plan — Northline Mobile', amount: 112, day: 18, category: 'Utilities' },
  { id: 'b9', payee: 'Streaming bundle', amount: 32, day: 21, category: 'Subscriptions' },
  { id: 'b10', payee: 'Vet care plan — Creekside Vets', amount: 45, day: 25, category: 'Pets' }
];

// Which bills are already paid in each month (the rest are due or overdue).
const BILLS_PAID_SEED = {
  '2026-09': { b1: true, b2: true, b3: true, b4: true, b5: true, b6: true, b7: true, b8: true, b9: true, b10: true },
  '2026-10': { b1: true, b2: true, b3: true, b4: true, b5: true, b6: true, b7: true, b8: true, b9: true, b10: true },
  '2026-11': { b1: true, b2: true, b3: true, b4: true, b6: true, b7: true, b9: true, b10: true }
};

const TRANSACTIONS_SEED = [
  // ---- November 2026: income ----
  { id: 't001', date: '2026-11-01', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't002', date: '2026-11-07', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  { id: 't003', date: '2026-11-14', payee: 'Daniel — weekend job', category: 'Income', amount: 240, type: 'income', note: 'Rewired the Patels’ garage' },
  { id: 't004', date: '2026-11-15', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't005', date: '2026-11-21', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  // ---- November 2026: spending ----
  { id: 't006', date: '2026-11-01', payee: 'Mortgage — Willow Creek Bank', category: 'Housing', amount: 1850, type: 'expense', note: 'Monthly mortgage' },
  { id: 't007', date: '2026-11-01', payee: 'City bus passes', category: 'Transport', amount: 60, type: 'expense', note: 'November passes for Maya' },
  { id: 't008', date: '2026-11-02', payee: 'GreenMart Groceries', category: 'Groceries', amount: 86.42, type: 'expense', note: 'Weekly shop' },
  { id: 't009', date: '2026-11-03', payee: 'Internet — Northline', category: 'Utilities', amount: 79, type: 'expense', note: 'Monthly broadband' },
  { id: 't010', date: '2026-11-03', payee: 'School lunch — June & Theo', category: 'Kids & School', amount: 85, type: 'expense', note: 'November lunch money' },
  { id: 't011', date: '2026-11-04', payee: 'Shell — fuel', category: 'Transport', amount: 45, type: 'expense', note: 'Fill-up' },
  { id: 't012', date: '2026-11-05', payee: 'Willow Creek Fitness', category: 'Health', amount: 54, type: 'expense', note: 'Gym membership' },
  { id: 't013', date: '2026-11-05', payee: 'The Corner Bistro', category: 'Dining Out', amount: 38.5, type: 'expense', note: 'Date night' },
  { id: 't014', date: '2026-11-06', payee: 'GreenMart Groceries', category: 'Groceries', amount: 74.18, type: 'expense', note: 'Weekly shop' },
  { id: 't015', date: '2026-11-06', payee: 'Pharmacy — Main Street', category: 'Health', amount: 28.4, type: 'expense', note: 'Allergy medicine' },
  { id: 't016', date: '2026-11-07', payee: 'Piano lessons — Ms. Alvarez', category: 'Kids & School', amount: 160, type: 'expense', note: 'June’s lessons' },
  { id: 't017', date: '2026-11-08', payee: 'Garden supplies — HomeBase', category: 'Home & Garden', amount: 42.3, type: 'expense', note: 'Winterizing the beds' },
  { id: 't018', date: '2026-11-08', payee: 'Pizza night — Tony’s', category: 'Dining Out', amount: 52.75, type: 'expense', note: 'Friday pizza' },
  { id: 't019', date: '2026-11-08', payee: 'Car wash', category: 'Transport', amount: 12, type: 'expense', note: '' },
  { id: 't020', date: '2026-11-09', payee: 'GreenMart Groceries', category: 'Groceries', amount: 92.55, type: 'expense', note: 'Weekly shop + Thanksgiving list' },
  { id: 't021', date: '2026-11-09', payee: 'Cinema — family movie night', category: 'Entertainment', amount: 34, type: 'expense', note: 'Two adults, two kids' },
  { id: 't022', date: '2026-11-10', payee: 'Kids’ shoes — Shoe Barn', category: 'Clothing', amount: 58, type: 'expense', note: 'Theo outgrew his sneakers' },
  { id: 't023', date: '2026-11-11', payee: 'Shell — fuel', category: 'Transport', amount: 48.5, type: 'expense', note: 'Fill-up' },
  { id: 't024', date: '2026-11-11', payee: 'Pet food — Biscuit', category: 'Pets', amount: 42, type: 'expense', note: 'Large bag, lasts a month' },
  { id: 't025', date: '2026-11-12', payee: 'Electric — Willow Creek Power', category: 'Utilities', amount: 132.4, type: 'expense', note: 'October usage' },
  { id: 't026', date: '2026-11-12', payee: 'Soccer gear — June', category: 'Kids & School', amount: 64.99, type: 'expense', note: 'Shin guards and socks' },
  { id: 't027', date: '2026-11-13', payee: 'GreenMart Groceries', category: 'Groceries', amount: 68.3, type: 'expense', note: 'Weekly shop' },
  { id: 't028', date: '2026-11-13', payee: 'Dentist copay', category: 'Health', amount: 75, type: 'expense', note: 'Theo’s check-up' },
  { id: 't029', date: '2026-11-14', payee: 'Light bulbs & batteries', category: 'Home & Garden', amount: 18.75, type: 'expense', note: '' },
  { id: 't030', date: '2026-11-14', payee: 'Sushi takeout', category: 'Dining Out', amount: 44.2, type: 'expense', note: 'Saturday treat' },
  { id: 't031', date: '2026-11-15', payee: 'Water — Town Utilities', category: 'Utilities', amount: 48.15, type: 'expense', note: 'Monthly water' },
  { id: 't032', date: '2026-11-15', payee: 'Work boots — Daniel', category: 'Clothing', amount: 89.99, type: 'expense', note: 'Steel-toe pair' },
  { id: 't033', date: '2026-11-16', payee: 'GreenMart Groceries', category: 'Groceries', amount: 81.47, type: 'expense', note: 'Weekly shop' },
  { id: 't034', date: '2026-11-16', payee: 'Board game — Family Game Night', category: 'Entertainment', amount: 27.5, type: 'expense', note: 'Ticket to Ride' },
  { id: 't035', date: '2026-11-17', payee: 'The Corner Bistro', category: 'Dining Out', amount: 61.3, type: 'expense', note: 'Dinner with the Patels' },
  { id: 't036', date: '2026-11-18', payee: 'Shell — fuel', category: 'Transport', amount: 42.75, type: 'expense', note: 'Fill-up' },
  { id: 't037', date: '2026-11-18', payee: 'Birthday gift — Grandma', category: 'Misc', amount: 25, type: 'expense', note: 'Scarf and card' },
  { id: 't038', date: '2026-11-19', payee: 'School books — June', category: 'Kids & School', amount: 42.5, type: 'expense', note: 'Reading list' },
  { id: 't039', date: '2026-11-20', payee: 'GreenMart Groceries', category: 'Groceries', amount: 77.9, type: 'expense', note: 'Weekly shop' },
  { id: 't040', date: '2026-11-20', payee: 'Vitamins — Main Street', category: 'Health', amount: 22.99, type: 'expense', note: '' },
  { id: 't041', date: '2026-11-21', payee: 'Streaming bundle', category: 'Subscriptions', amount: 15.99, type: 'expense', note: 'Monthly' },
  { id: 't042', date: '2026-11-21', payee: 'Music streaming', category: 'Subscriptions', amount: 10.99, type: 'expense', note: 'Family plan' },
  { id: 't043', date: '2026-11-21', payee: 'Cloud storage', category: 'Subscriptions', amount: 2.99, type: 'expense', note: 'Photo backup' },
  { id: 't044', date: '2026-11-21', payee: 'Storage bins — HomeBase', category: 'Home & Garden', amount: 34.99, type: 'expense', note: 'Garage tidy-up' },
  { id: 't045', date: '2026-11-21', payee: 'Burger joint — lunch', category: 'Dining Out', amount: 48.9, type: 'expense', note: 'After soccer practice' },
  { id: 't046', date: '2026-11-22', payee: 'Field trip — Theo’s class', category: 'Kids & School', amount: 35, type: 'expense', note: 'Science museum' },
  { id: 't047', date: '2026-11-24', payee: 'GreenMart Groceries', category: 'Groceries', amount: 64.25, type: 'expense', note: 'Weekly shop' },
  { id: 't048', date: '2026-11-24', payee: 'Stationery — school fair', category: 'Misc', amount: 12.4, type: 'expense', note: '' },
  { id: 't049', date: '2026-11-25', payee: 'Shell — fuel', category: 'Transport', amount: 46.2, type: 'expense', note: 'Fill-up' },
  { id: 't050', date: '2026-11-25', payee: 'Vet care plan — Creekside Vets', category: 'Pets', amount: 45, type: 'expense', note: 'Biscuit’s monthly plan' },
  { id: 't051', date: '2026-11-26', payee: 'GreenMart Groceries', category: 'Groceries', amount: 58.6, type: 'expense', note: 'Thanksgiving extras' },
  { id: 't052', date: '2026-11-26', payee: 'Thanksgiving dinner out', category: 'Dining Out', amount: 57.4, type: 'expense', note: 'With Grandma and Grandpa' },
  // ---- October 2026 ----
  { id: 't101', date: '2026-10-01', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't102', date: '2026-10-01', payee: 'Mortgage — Willow Creek Bank', category: 'Housing', amount: 1850, type: 'expense', note: 'Monthly mortgage' },
  { id: 't103', date: '2026-10-03', payee: 'Internet — Northline', category: 'Utilities', amount: 79, type: 'expense', note: 'Monthly broadband' },
  { id: 't104', date: '2026-10-05', payee: 'Willow Creek Fitness', category: 'Health', amount: 54, type: 'expense', note: 'Gym membership' },
  { id: 't105', date: '2026-10-07', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  { id: 't106', date: '2026-10-07', payee: 'Piano lessons — Ms. Alvarez', category: 'Kids & School', amount: 160, type: 'expense', note: 'June’s lessons' },
  { id: 't107', date: '2026-10-09', payee: 'Car insurance — Prairie Mutual', category: 'Transport', amount: 186, type: 'expense', note: 'Monthly premium' },
  { id: 't108', date: '2026-10-10', payee: 'GreenMart Groceries', category: 'Groceries', amount: 198.4, type: 'expense', note: 'Two weeks of shops' },
  { id: 't109', date: '2026-10-12', payee: 'Electric — Willow Creek Power', category: 'Utilities', amount: 118.6, type: 'expense', note: 'September usage' },
  { id: 't110', date: '2026-10-14', payee: 'Pumpkin patch — family day', category: 'Entertainment', amount: 46, type: 'expense', note: 'Tickets and pumpkins' },
  { id: 't111', date: '2026-10-15', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't112', date: '2026-10-15', payee: 'Water — Town Utilities', category: 'Utilities', amount: 44.2, type: 'expense', note: 'Monthly water' },
  { id: 't113', date: '2026-10-17', payee: 'Daniel — weekend job', category: 'Income', amount: 290, type: 'income', note: 'Panel upgrade for the Nguyens' },
  { id: 't114', date: '2026-10-18', payee: 'GreenMart Groceries', category: 'Groceries', amount: 214.75, type: 'expense', note: 'Two weeks of shops' },
  { id: 't115', date: '2026-10-18', payee: 'Phone plan — Northline Mobile', category: 'Utilities', amount: 112, type: 'expense', note: 'Family plan' },
  { id: 't116', date: '2026-10-19', payee: 'Halloween costumes', category: 'Kids & School', amount: 72.5, type: 'expense', note: 'Astronaut and fox' },
  { id: 't117', date: '2026-10-21', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  { id: 't118', date: '2026-10-21', payee: 'Streaming bundle', category: 'Subscriptions', amount: 15.99, type: 'expense', note: 'Monthly' },
  { id: 't119', date: '2026-10-22', payee: 'Shell — fuel', category: 'Transport', amount: 96.4, type: 'expense', note: 'Two fill-ups' },
  { id: 't120', date: '2026-10-24', payee: 'GreenMart Groceries', category: 'Groceries', amount: 188.3, type: 'expense', note: 'Two weeks of shops' },
  { id: 't121', date: '2026-10-25', payee: 'Vet care plan — Creekside Vets', category: 'Pets', amount: 45, type: 'expense', note: 'Biscuit’s monthly plan' },
  { id: 't122', date: '2026-10-26', payee: 'Dining out — three evenings', category: 'Dining Out', amount: 142.6, type: 'expense', note: 'Pizza, tacos, bistro' },
  { id: 't123', date: '2026-10-28', payee: 'Winter coats — June & Theo', category: 'Clothing', amount: 132, type: 'expense', note: 'Sale at Shoe Barn' },
  { id: 't124', date: '2026-10-30', payee: 'School fundraiser', category: 'Misc', amount: 40, type: 'expense', note: 'Bake sale donation' },
  // ---- September 2026 ----
  { id: 't201', date: '2026-09-01', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't202', date: '2026-09-01', payee: 'Mortgage — Willow Creek Bank', category: 'Housing', amount: 1850, type: 'expense', note: 'Monthly mortgage' },
  { id: 't203', date: '2026-09-03', payee: 'Internet — Northline', category: 'Utilities', amount: 79, type: 'expense', note: 'Monthly broadband' },
  { id: 't204', date: '2026-09-05', payee: 'Willow Creek Fitness', category: 'Health', amount: 54, type: 'expense', note: 'Gym membership' },
  { id: 't205', date: '2026-09-07', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  { id: 't206', date: '2026-09-07', payee: 'Piano lessons — Ms. Alvarez', category: 'Kids & School', amount: 160, type: 'expense', note: 'June’s lessons' },
  { id: 't207', date: '2026-09-09', payee: 'Car insurance — Prairie Mutual', category: 'Transport', amount: 186, type: 'expense', note: 'Monthly premium' },
  { id: 't208', date: '2026-09-12', payee: 'Daniel — weekend job', category: 'Income', amount: 180, type: 'income', note: 'Garage lighting for the Kims' },
  { id: 't209', date: '2026-09-12', payee: 'GreenMart Groceries', category: 'Groceries', amount: 402.15, type: 'expense', note: 'Back-to-school shops' },
  { id: 't210', date: '2026-09-12', payee: 'Electric — Willow Creek Power', category: 'Utilities', amount: 104.8, type: 'expense', note: 'August usage' },
  { id: 't211', date: '2026-09-15', payee: 'Maya — salary', category: 'Income', amount: 2310, type: 'income', note: 'Willow Creek Schools' },
  { id: 't212', date: '2026-09-15', payee: 'Water — Town Utilities', category: 'Utilities', amount: 41.6, type: 'expense', note: 'Monthly water' },
  { id: 't213', date: '2026-09-18', payee: 'Phone plan — Northline Mobile', category: 'Utilities', amount: 112, type: 'expense', note: 'Family plan' },
  { id: 't214', date: '2026-09-19', payee: 'School supplies — both kids', category: 'Kids & School', amount: 96.4, type: 'expense', note: 'Notebooks, pencils, glue' },
  { id: 't215', date: '2026-09-21', payee: 'Daniel — salary', category: 'Income', amount: 1590, type: 'income', note: 'BrightSpark Electrical' },
  { id: 't216', date: '2026-09-21', payee: 'Streaming bundle', category: 'Subscriptions', amount: 15.99, type: 'expense', note: 'Monthly' },
  { id: 't217', date: '2026-09-23', payee: 'Shell — fuel', category: 'Transport', amount: 88.9, type: 'expense', note: 'Two fill-ups' },
  { id: 't218', date: '2026-09-25', payee: 'Vet care plan — Creekside Vets', category: 'Pets', amount: 45, type: 'expense', note: 'Biscuit’s monthly plan' },
  { id: 't219', date: '2026-09-26', payee: 'GreenMart Groceries', category: 'Groceries', amount: 196.2, type: 'expense', note: 'Two weeks of shops' },
  { id: 't220', date: '2026-09-27', payee: 'Dining out — two evenings', category: 'Dining Out', amount: 98.75, type: 'expense', note: 'Bistro and tacos' },
  { id: 't221', date: '2026-09-29', payee: 'New backpacks', category: 'Clothing', amount: 64, type: 'expense', note: 'June and Theo' }
];

// ---- formatting helpers ----

function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return sign + '$' + abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fmtMoney0(n) {
  return fmtMoney(Math.round(n));
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function monthLabel(ym) {
  const parts = ym.split('-');
  return MONTH_NAMES[Number(parts[1]) - 1] + ' ' + parts[0];
}

function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

function shortDate(dateStr) {
  const parts = dateStr.split('-');
  return MONTH_NAMES[Number(parts[1]) - 1].slice(0, 3) + ' ' + Number(parts[2]);
}

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

// ---- the store: seed + the household's edits, kept on this device ----

const STORE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    version: 1,
    transactions: TRANSACTIONS_SEED.map(function (t) { return Object.assign({}, t); }),
    budgets: Object.assign({}, BUDGET_PLAN),
    goals: GOALS_SEED.map(function (g) { return Object.assign({}, g); }),
    billsPaid: JSON.parse(JSON.stringify(BILLS_PAID_SEED))
  };
}

const store = {
  state: seedState(),
  load: function () {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && saved.version === 1 && Array.isArray(saved.transactions)) {
        this.state = saved;
      }
    } catch (e) { /* storage blocked or corrupt: keep the seed */ }
  },
  save: function () {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(this.state));
    } catch (e) { /* storage blocked: edits last for this visit only */ }
  },
  reset: function () {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    this.state = seedState();
  }
};

// ---- month summaries, computed from the state ----

function monthsAvailable() {
  const seen = {};
  store.state.transactions.forEach(function (t) { seen[monthOf(t.date)] = true; });
  return Object.keys(seen).sort();
}

function monthSummary(ym) {
  let income = 0, spent = 0;
  const byCategory = {};
  CATEGORY_IDS.forEach(function (c) { byCategory[c] = 0; });
  store.state.transactions.forEach(function (t) {
    if (monthOf(t.date) !== ym) return;
    if (t.type === 'income') { income += t.amount; return; }
    spent += t.amount;
    if (byCategory[t.category] !== undefined) byCategory[t.category] += t.amount;
  });
  let planned = 0;
  Object.keys(store.state.budgets).forEach(function (k) { planned += store.state.budgets[k]; });
  return { month: ym, income: income, spent: spent, planned: planned,
    saved: income - spent, left: planned - spent, byCategory: byCategory };
}

function billStatus(bill, ym) {
  const paid = store.state.billsPaid[ym] && store.state.billsPaid[ym][bill.id];
  if (paid) return 'paid';
  const today = new Date();
  const due = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, bill.day);
  const thisMonth = ym === today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0');
  if (thisMonth && due < today) return 'overdue';
  return 'due';
}
