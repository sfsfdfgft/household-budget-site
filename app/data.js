// Hearth & Ledger — data layer: seed household figures, localStorage store, helpers.
// All money is in dollars (numbers with two decimals). Dates are YYYY-MM-DD.

export const STORE_KEY = 'hearth-ledger-v1';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1e4d3b' },
  { id: 'groceries', name: 'Groceries', color: '#3d6b8e' },
  { id: 'utilities', name: 'Utilities', color: '#c99a2e' },
  { id: 'transport', name: 'Transport', color: '#7a6a9b' },
  { id: 'dining', name: 'Dining out', color: '#c96f4a' },
  { id: 'entertainment', name: 'Entertainment', color: '#4a8f7d' },
  { id: 'health', name: 'Health', color: '#b3402e' },
  { id: 'shopping', name: 'Shopping', color: '#8a6d3b' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#5c7a54' },
  { id: 'other', name: 'Other', color: '#8a8f85' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function monthKey(dateStr) {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function monthShort(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export function todayKey() {
  return '2026-11-28';
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  if (Math.abs(n) >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.round(n);
}

export function pct(n) {
  return Math.round(n * 100) + '%';
}

let uidCounter = 1000;
export function nextId(prefix) {
  uidCounter += 1;
  return prefix + '-' + uidCounter + '-' + Date.now().toString(36);
}

// A realistic three-month ledger for a two-income household of four.
// November 2026 is the current month; September and October give the trends real depth.
function seedTransactions() {
  const rows = [
    // September 2026
    ['2026-09-01', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-09-01', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-09-01', 'expense', 'housing', 'Rent — Maple Court Apt 4B', 1650.00],
    ['2026-09-02', 'expense', 'utilities', 'Electric bill — City Power', 118.40],
    ['2026-09-03', 'expense', 'groceries', 'Weekly shop — GreenMart', 186.20],
    ['2026-09-05', 'expense', 'transport', 'Gas — Shell, Route 9', 42.10],
    ['2026-09-06', 'expense', 'dining', 'Pizza night — family', 38.50],
    ['2026-09-07', 'expense', 'subscriptions', 'Streaming bundle', 24.99],
    ['2026-09-09', 'expense', 'groceries', 'Weekly shop — GreenMart', 172.85],
    ['2026-09-10', 'expense', 'health', 'Pharmacy — inhaler refill', 28.00],
    ['2026-09-12', 'expense', 'entertainment', 'Movie night — two tickets', 31.00],
    ['2026-09-14', 'expense', 'transport', 'Bus passes — kids', 60.00],
    ['2026-09-15', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-09-15', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-09-16', 'expense', 'groceries', 'Weekly shop — GreenMart', 198.40],
    ['2026-09-17', 'expense', 'utilities', 'Water bill', 64.30],
    ['2026-09-19', 'expense', 'shopping', 'School shoes — Leo', 54.99],
    ['2026-09-21', 'expense', 'dining', 'Takeout — Thai', 46.20],
    ['2026-09-23', 'expense', 'groceries', 'Weekly shop — GreenMart', 164.10],
    ['2026-09-25', 'expense', 'transport', 'Gas — Shell, Route 9', 45.60],
    ['2026-09-27', 'expense', 'entertainment', 'Mini golf — family', 42.00],
    ['2026-09-28', 'expense', 'utilities', 'Internet — Fiber 300', 59.99],
    ['2026-09-30', 'expense', 'groceries', 'Weekly shop — GreenMart', 179.55],
    // October 2026
    ['2026-10-01', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-10-01', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-10-01', 'expense', 'housing', 'Rent — Maple Court Apt 4B', 1650.00],
    ['2026-10-02', 'expense', 'utilities', 'Electric bill — City Power', 104.75],
    ['2026-10-03', 'expense', 'groceries', 'Weekly shop — GreenMart', 191.30],
    ['2026-10-04', 'expense', 'transport', 'Gas — Shell, Route 9', 48.20],
    ['2026-10-06', 'expense', 'health', 'Dentist — checkups x2', 120.00],
    ['2026-10-08', 'expense', 'dining', 'Birthday dinner — Grandma', 86.40],
    ['2026-10-10', 'expense', 'groceries', 'Weekly shop — GreenMart', 205.60],
    ['2026-10-11', 'expense', 'subscriptions', 'Streaming bundle', 24.99],
    ['2026-10-12', 'expense', 'shopping', 'Winter coats — kids', 132.80],
    ['2026-10-14', 'expense', 'transport', 'Bus passes — kids', 60.00],
    ['2026-10-15', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-10-15', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-10-16', 'expense', 'groceries', 'Weekly shop — GreenMart', 178.90],
    ['2026-10-18', 'expense', 'utilities', 'Water bill', 58.20],
    ['2026-10-20', 'expense', 'entertainment', 'Pumpkin patch — family', 56.00],
    ['2026-10-22', 'expense', 'dining', 'Takeout — Thai', 44.75],
    ['2026-10-24', 'expense', 'groceries', 'Weekly shop — GreenMart', 189.45],
    ['2026-10-26', 'expense', 'transport', 'Gas — Shell, Route 9', 51.30],
    ['2026-10-28', 'expense', 'utilities', 'Internet — Fiber 300', 59.99],
    ['2026-10-29', 'expense', 'health', 'Flu shots — pharmacy', 40.00],
    ['2026-10-31', 'expense', 'groceries', 'Weekly shop — GreenMart', 212.15],
    ['2026-10-31', 'expense', 'entertainment', 'Halloween candy + decor', 38.60],
    // November 2026 (current month, through Nov 28)
    ['2026-11-01', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-11-01', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-11-01', 'expense', 'housing', 'Rent — Maple Court Apt 4B', 1650.00],
    ['2026-11-02', 'expense', 'utilities', 'Electric bill — City Power', 96.50],
    ['2026-11-03', 'expense', 'groceries', 'Weekly shop — GreenMart', 184.20],
    ['2026-11-04', 'expense', 'transport', 'Gas — Shell, Route 9', 44.80],
    ['2026-11-06', 'expense', 'dining', 'Pizza night — family', 41.25],
    ['2026-11-07', 'expense', 'subscriptions', 'Streaming bundle', 24.99],
    ['2026-11-08', 'expense', 'groceries', 'Weekly shop — GreenMart', 176.40],
    ['2026-11-10', 'expense', 'groceries', 'Farmers market', 52.60],
    ['2026-11-11', 'expense', 'health', 'Pharmacy — vitamins', 22.40],
    ['2026-11-12', 'expense', 'transport', 'Bus passes — kids', 60.00],
    ['2026-11-14', 'expense', 'entertainment', 'Board game — Catan', 34.99],
    ['2026-11-15', 'income', 'other', 'Payday — Maya (school district)', 1450.00],
    ['2026-11-15', 'income', 'other', 'Payday — Daniel (warehouse)', 1250.00],
    ['2026-11-16', 'expense', 'groceries', 'Weekly shop — GreenMart', 193.75],
    ['2026-11-17', 'expense', 'utilities', 'Water bill', 61.80],
    ['2026-11-18', 'expense', 'shopping', 'Winter boots — Maya', 89.00],
    ['2026-11-20', 'expense', 'dining', 'Takeout — Thai', 47.90],
    ['2026-11-22', 'expense', 'groceries', 'Weekly shop — GreenMart', 168.30],
    ['2026-11-24', 'expense', 'transport', 'Gas — Shell, Route 9', 47.50],
    ['2026-11-25', 'expense', 'groceries', 'Thanksgiving shop — GreenMart', 142.60],
    ['2026-11-26', 'expense', 'dining', 'Thanksgiving potluck share', 35.00],
    ['2026-11-27', 'expense', 'shopping', 'Black Friday — kids books', 28.40],
    ['2026-11-28', 'expense', 'utilities', 'Internet — Fiber 300', 59.99],
  ];
  return rows.map(([date, type, category, note, amount], i) => ({
    id: 'seed-' + (i + 1), date, type, category, note, amount,
  }));
}

function seedState() {
  return {
    household: 'Alvarez household',
    budgets: {
      housing: 1650, groceries: 850, utilities: 300, transport: 220,
      dining: 220, entertainment: 160, health: 120, shopping: 150,
      subscriptions: 30, other: 100,
    },
    goals: [
      { id: 'goal-1', name: 'Emergency fund', target: 6000, saved: 4250, deadline: '2027-06-30', color: '#1e4d3b' },
      { id: 'goal-2', name: 'Summer road trip', target: 1800, saved: 940, deadline: '2027-07-01', color: '#c96f4a' },
      { id: 'goal-3', name: 'New washing machine', target: 750, saved: 610, deadline: '2027-02-28', color: '#3d6b8e' },
    ],
    transactions: seedTransactions(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall through to seed */ }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// --- Summaries ---------------------------------------------------------------

export function monthTotals(state, key) {
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.id] = 0;
  for (const t of state.transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === 'income') income += t.amount;
    else {
      spent += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  return { income, spent, left: income - spent, byCategory };
}

export function budgetStatus(state, key) {
  const totals = monthTotals(state, key);
  return CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] || 0;
    const spent = totals.byCategory[c.id] || 0;
    const remaining = budget - spent;
    const used = budget > 0 ? spent / budget : 0;
    const stateName = spent > budget ? 'over' : used >= 1 ? 'limit' : used >= 0.85 ? 'close' : 'ok';
    return { ...c, budget, spent, remaining, used, state: stateName };
  });
}

export function monthList(state) {
  const keys = new Set(state.transactions.map((t) => monthKey(t.date)));
  return [...keys].sort();
}

export function transactionsForMonth(state, key) {
  return state.transactions
    .filter((t) => monthKey(t.date) === key)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function recentTransactions(state, n) {
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, n);
}

export function monthlySeries(state, monthsBack) {
  const keys = monthList(state);
  const current = todayKey().slice(0, 7);
  const all = [];
  for (let i = monthsBack - 1; i >= 0; i--) all.push(shiftMonth(current, -i));
  const present = new Set(keys);
  return all.filter((k) => present.has(k)).map((k) => ({ key: k, ...monthTotals(state, k) }));
}

export function topExpenses(state, key, n) {
  return state.transactions
    .filter((t) => t.type === 'expense' && monthKey(t.date) === key)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, n);
}

// --- Mutations ---------------------------------------------------------------

export function addTransaction(state, tx) {
  const clean = {
    id: nextId('tx'),
    date: tx.date,
    type: tx.type === 'income' ? 'income' : 'expense',
    category: categoryById(tx.category).id,
    note: String(tx.note || '').trim() || 'Untitled',
    amount: Math.max(0, Math.round(Number(tx.amount) * 100) / 100),
  };
  state.transactions.push(clean);
  saveState(state);
  return clean;
}

export function updateTransaction(state, id, patch) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return null;
  if (patch.date) t.date = patch.date;
  if (patch.type) t.type = patch.type === 'income' ? 'income' : 'expense';
  if (patch.category) t.category = categoryById(patch.category).id;
  if (patch.note !== undefined) t.note = String(patch.note).trim() || 'Untitled';
  if (patch.amount !== undefined) t.amount = Math.max(0, Math.round(Number(patch.amount) * 100) / 100);
  saveState(state);
  return t;
}

export function deleteTransaction(state, id) {
  const i = state.transactions.findIndex((x) => x.id === id);
  if (i < 0) return false;
  state.transactions.splice(i, 1);
  saveState(state);
  return true;
}

export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(Number(amount) * 100) / 100);
  saveState(state);
}

export function addToGoal(state, id, amount) {
  const g = state.goals.find((x) => x.id === id);
  if (!g) return null;
  g.saved = Math.min(g.target, Math.round((g.saved + Number(amount)) * 100) / 100);
  saveState(state);
  return g;
}

export function addGoal(state, goal) {
  const clean = {
    id: nextId('goal'),
    name: String(goal.name || '').trim() || 'New goal',
    target: Math.max(1, Math.round(Number(goal.target) * 100) / 100),
    saved: Math.max(0, Math.round(Number(goal.saved || 0) * 100) / 100),
    deadline: goal.deadline || '',
    color: goal.color || '#1e4d3b',
  };
  state.goals.push(clean);
  saveState(state);
  return clean;
}

export function deleteGoal(state, id) {
  const i = state.goals.findIndex((x) => x.id === id);
  if (i < 0) return false;
  state.goals.splice(i, 1);
  saveState(state);
  return true;
}

export function toCSV(state, key) {
  const rows = [['Date', 'Type', 'Category', 'Note', 'Amount']];
  for (const t of transactionsForMonth(state, key)) {
    rows.push([t.date, t.type, categoryById(t.category).name, '"' + t.note.replace(/"/g, '""') + '"', t.amount.toFixed(2)]);
  }
  return rows.map((r) => r.join(',')).join('\n');
}
