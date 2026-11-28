// Hearth & Ledger — views: one render function per hash route.
// Each view builds real HTML from the live state and wires every control to a
// data.js mutation, then asks main.js to re-render. Nothing is a placeholder.

import {
  CATEGORIES, categoryById, monthLabel, monthShort, monthTotals, budgetStatus,
  transactionsForMonth, recentTransactions, monthlySeries, topExpenses,
  addTransaction, updateTransaction, deleteTransaction, setBudget,
  addToGoal, addGoal, deleteGoal, toCSV, money, moneyShort, pct, shiftMonth,
} from './data.js';
import { drawBarChart, drawDonut } from './charts.js';

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function monthSwitcher(month, api) {
  return '<div class="month-switch" role="group" aria-label="Choose month">' +
    '<button type="button" data-month-shift="-1" aria-label="Previous month">‹</button>' +
    '<span class="month-name">' + esc(monthLabel(month)) + '</span>' +
    '<button type="button" data-month-shift="1" aria-label="Next month">›</button></div>';
}

function bindMonthSwitcher(root, api) {
  root.querySelectorAll('[data-month-shift]').forEach((b) => {
    b.addEventListener('click', () => api.setMonth(shiftMonth(api.month, Number(b.dataset.monthShift))));
  });
}

function budgetRow(b) {
  const usedPct = Math.min(100, Math.round(b.used * 100));
  const usedLabel = Math.round(b.used * 100);
  const pill = b.state === 'over'
    ? '<span class="pill over">Over by ' + esc(money(-b.remaining)) + '</span>'
    : b.state === 'limit'
      ? '<span class="pill warn">At the limit</span>'
      : b.state === 'close'
      ? '<span class="pill warn">Nearly there</span>'
      : '<span class="pill ok">On track</span>';
  const barClass = b.state === 'over' ? 'over' : b.state === 'close' || b.state === 'limit' ? 'warn' : '';
  return '<div class="budget-row"><div class="row-top">' +
    '<span class="cat-name"><span class="dot" style="background:' + b.color + '"></span>' + esc(b.name) + '</span>' +
    '<span class="amounts"><b>' + esc(money(b.spent)) + '</b> of ' + esc(money(b.budget)) + '</span></div>' +
    '<div class="bar" role="progressbar" aria-valuenow="' + usedPct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(b.name) + ' budget used"><i class="' + barClass + '" style="width:' + usedPct + '%"></i></div>' +
    '<div class="row-bottom"><span>' + usedLabel + '% used · ' + esc(money(Math.max(0, b.remaining))) + ' left</span>' + pill + '</div></div>';
}

// --- Dashboard -----------------------------------------------------------------

export function renderDashboard(state, month, api) {
  const t = monthTotals(state, month);
  const budgets = budgetStatus(state, month);
  const over = budgets.filter((b) => b.state === 'over');
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const savingsRate = t.income > 0 ? (t.income - t.spent) / t.income : 0;
  const series = monthlySeries(state, 6);
  const spentSlices = budgets.filter((b) => b.spent > 0).sort((a, b) => b.spent - a.spent);
  const recent = recentTransactions(state, 5);
  const goalsDone = state.goals.filter((g) => g.saved >= g.target).length;

  const statClass = t.left < 0 ? 'bad' : savingsRate < 0.1 ? 'warn' : 'good';
  const html =
    '<div class="page-head"><div><h1>Good evening, Alvarez household</h1>' +
    '<p class="lede">Here is where the money stands in ' + esc(monthLabel(month)) + ' — what came in, what went out, and what is left for the rest of the month.</p></div>' +
    monthSwitcher(month, api) + '</div>' +
    (over.length
      ? '<div class="callout terra" role="alert"><p><strong>Heads up:</strong> ' + over.map((b) => esc(b.name)).join(', ') +
        (over.length === 1 ? ' is' : ' are') + ' over budget this month. See the <a href="#/budgets">budgets page</a> to adjust or move money between categories.</p></div>'
      : '<div class="callout green"><p><strong>All categories on track.</strong> Nothing is over budget in ' + esc(monthLabel(month)) + '.</p></div>') +
    '<div class="grid cols-4">' +
    '<section class="card stat"><div class="label">Income</div><div class="value">' + esc(money(t.income)) + '</div><div class="sub">Paydays on the 1st and 15th</div></section>' +
    '<section class="card stat"><div class="label">Spent</div><div class="value">' + esc(money(t.spent)) + '</div><div class="sub">of ' + esc(money(totalBudget)) + ' budgeted</div></section>' +
    '<section class="card stat ' + statClass + '"><div class="label">Left to spend</div><div class="value">' + esc(money(t.left)) + '</div><div class="sub">' + (t.left >= 0 ? 'Still in the green' : 'Over income this month') + '</div></section>' +
    '<section class="card stat"><div class="label">Savings rate</div><div class="value">' + pct(savingsRate) + '</div><div class="sub">' + goalsDone + ' of ' + state.goals.length + ' goals fully funded</div></section>' +
    '</div>' +
    '<div class="grid cols-2wide" style="margin-top:16px">' +
    '<section class="card"><h2>Income vs spending</h2><p class="hint">' + esc(monthShort(series[0].key)) + ' to ' + esc(monthShort(series[series.length - 1].key)) + ' 2026, side by side. Spending stays below income every month.</p>' +
    '<div class="chart-box"><canvas id="chart-bars" aria-label="Bar chart of income and spending by month"></canvas></div></section>' +
    '<section class="card"><h2>Where November went</h2><p class="hint">Spending by category, ' + esc(monthLabel(month)) + '.</p>' +
    '<div class="chart-box"><canvas id="chart-donut" aria-label="Donut chart of spending by category"></canvas></div>' +
    '<ul class="legend">' + spentSlices.slice(0, 6).map((b) =>
      '<li><span class="dot" style="background:' + b.color + '"></span>' + esc(b.name) +
      '<span class="pct">' + esc(money(b.spent)) + '</span></li>').join('') + '</ul></section>' +
    '</div>' +
    '<div class="grid cols-2" style="margin-top:16px">' +
    '<section class="card"><h2>Budget progress</h2><p class="hint">The categories closest to their limit.</p>' +
    budgets.slice().sort((a, b) => b.used - a.used).slice(0, 5).map(budgetRow).join('') +
    '<p style="margin-top:14px"><a class="btn ghost small" href="#/budgets">See all budgets</a></p></section>' +
    '<section class="card"><h2>Recent activity</h2><p class="hint">The latest five transactions.</p>' +
    '<ul class="txn-list">' + recent.map((tx) => {
      const c = categoryById(tx.category);
      return '<li><span class="dot" style="background:' + c.color + '"></span><span class="tx-main"><span class="tx-note">' +
        esc(tx.note) + '</span><br><span class="tx-meta">' + esc(tx.date) + ' · ' + esc(c.name) + '</span></span>' +
        '<span class="tx-amt ' + (tx.type === 'income' ? 'pos' : 'neg') + '">' + (tx.type === 'income' ? '+' : '−') + esc(money(tx.amount)) + '</span></li>';
    }).join('') + '</ul>' +
    '<p style="margin-top:14px"><a class="btn ghost small" href="#/transactions">All transactions</a> <a class="btn ghost small" href="#/goals">Savings goals</a></p></section>' +
    '</div>';

  api.view.innerHTML = html;
  bindMonthSwitcher(api.view, api);
  drawBarChart(api.view.querySelector('#chart-bars'), series.map((s) => monthShort(s.key)), series.map((s) => s.income), series.map((s) => s.spent));
  drawDonut(api.view.querySelector('#chart-donut'), spentSlices.map((b) => ({ label: b.name, value: b.spent, color: b.color })));
}

// --- Transactions ---------------------------------------------------------------

let txFilter = { month: '', category: '', type: '', q: '' };
let editingId = null;

function txFormHTML(editing) {
  const d = editing || { date: '2026-11-28', type: 'expense', category: 'groceries', note: '', amount: '' };
  return '<fieldset><legend>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</legend>' +
    '<div class="form-row">' +
    '<label class="field">Date<input type="date" name="date" value="' + esc(d.date) + '" required></label>' +
    '<label class="field">Type<select name="type"><option value="expense"' + (d.type === 'expense' ? ' selected' : '') + '>Expense</option>' +
    '<option value="income"' + (d.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<label class="field">Category<select name="category">' + CATEGORIES.map((c) =>
      '<option value="' + c.id + '"' + (d.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label class="field">Amount ($)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" value="' + esc(d.amount) + '" required></label>' +
    '</div>' +
    '<label class="field">Note<input type="text" name="note" maxlength="120" placeholder="What was it for?" value="' + esc(d.note || '') + '"></label>' +
    '<div class="form-actions"><button class="btn" type="submit">' + (editing ? 'Save changes' : 'Add transaction') + '</button>' +
    (editing ? '<button class="btn ghost" type="button" data-cancel-edit>Cancel</button>' : '') +
    '<span class="form-note">Saved in this browser only.</span></div></fieldset>';
}

export function renderTransactions(state, month, api) {
  if (!txFilter.month) txFilter.month = month;
  const months = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
  let list = state.transactions.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (txFilter.month) list = list.filter((t) => t.date.slice(0, 7) === txFilter.month);
  if (txFilter.category) list = list.filter((t) => t.category === txFilter.category);
  if (txFilter.type) list = list.filter((t) => t.type === txFilter.type);
  if (txFilter.q) list = list.filter((t) => t.note.toLowerCase().includes(txFilter.q.toLowerCase()));
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  const html =
    '<div class="page-head"><div><h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out. Add, edit, delete, or filter — the totals below follow your filters.</p></div>' +
    '<a class="btn" href="#/reports">Monthly reports</a></div>' +
    '<section class="card"><form id="tx-form">' + txFormHTML(editing) + '</form></section>' +
    '<section class="card" style="margin-top:16px"><h2>Filter</h2>' +
    '<div class="form-row">' +
    '<label class="field">Month<select id="f-month"><option value="">All months</option>' + months.map((m) =>
      '<option value="' + m + '"' + (txFilter.month === m ? ' selected' : '') + '>' + esc(monthLabel(m)) + '</option>').join('') + '</select></label>' +
    '<label class="field">Category<select id="f-category"><option value="">All categories</option>' + CATEGORIES.map((c) =>
      '<option value="' + c.id + '"' + (txFilter.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label class="field">Type<select id="f-type"><option value="">Income &amp; expenses</option>' +
    '<option value="income"' + (txFilter.type === 'income' ? ' selected' : '') + '>Income only</option>' +
    '<option value="expense"' + (txFilter.type === 'expense' ? ' selected' : '') + '>Expenses only</option></select></label>' +
    '<label class="field">Search<input type="search" id="f-q" placeholder="Search notes…" value="' + esc(txFilter.q) + '"></label>' +
    '</div>' +
    '<p class="form-note" id="tx-count">' + list.length + ' transaction' + (list.length === 1 ? '' : 's') +
    ' · in ' + esc(money(list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0))) +
    ' · out ' + esc(money(list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0))) + '</p>' +
    '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Note</th><th>Category</th><th class="num">Amount</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
    (list.length ? list.map((tx) => {
      const c = categoryById(tx.category);
      return '<tr><td>' + esc(tx.date) + '</td><td>' + esc(tx.note) + '</td>' +
        '<td><span class="cat-tag"><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span></td>' +
        '<td class="num ' + (tx.type === 'income' ? 'pos' : 'neg') + '">' + (tx.type === 'income' ? '+' : '−') + esc(money(tx.amount)) + '</td>' +
        '<td class="num"><button class="rowbtn" type="button" data-edit="' + tx.id + '">Edit</button>' +
        '<button class="rowbtn danger" type="button" data-delete="' + tx.id + '">Delete</button></td></tr>';
    }).join('') : '<tr><td colspan="5"><div class="empty">No transactions match these filters.</div></td></tr>') +
    '</tbody></table></div></section>';

  api.view.innerHTML = html;

  const form = api.view.querySelector('#tx-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const patch = {
      date: fd.get('date'), type: fd.get('type'), category: fd.get('category'),
      note: fd.get('note'), amount: fd.get('amount'),
    };
    if (editing) updateTransaction(state, editing.id, patch);
    else addTransaction(state, patch);
    editingId = null;
    api.rerender();
  });
  const cancel = api.view.querySelector('[data-cancel-edit]');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; api.rerender(); });

  const refilter = () => {
    txFilter.month = api.view.querySelector('#f-month').value;
    txFilter.category = api.view.querySelector('#f-category').value;
    txFilter.type = api.view.querySelector('#f-type').value;
    txFilter.q = api.view.querySelector('#f-q').value;
    api.rerender();
  };
  api.view.querySelector('#f-month').addEventListener('change', refilter);
  api.view.querySelector('#f-category').addEventListener('change', refilter);
  api.view.querySelector('#f-type').addEventListener('change', refilter);
  api.view.querySelector('#f-q').addEventListener('input', (e) => {
    txFilter.q = e.target.value;
    clearTimeout(api.view._qTimer);
    api.view._qTimer = setTimeout(api.rerender, 350);
  });
  api.view.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    editingId = b.dataset.edit;
    api.rerender();
    api.view.querySelector('#tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  api.view.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', () => {
    if (window.confirm('Delete this transaction?')) {
      if (editingId === b.dataset.delete) editingId = null;
      deleteTransaction(state, b.dataset.delete);
      api.rerender();
    }
  }));
}

// --- Budgets ---------------------------------------------------------------------

export function renderBudgets(state, month, api) {
  const budgets = budgetStatus(state, month);
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const over = budgets.filter((b) => b.state === 'over');

  const html =
    '<div class="page-head"><div><h1>Budgets for ' + esc(monthLabel(month)) + '</h1>' +
    '<p class="lede">Set a monthly limit per category. Change any number and it saves at once — the bars and the totals update immediately.</p></div>' +
    monthSwitcher(month, api) + '</div>' +
    (over.length
      ? '<div class="callout terra"><p><strong>' + over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + ' over budget:</strong> ' +
        over.map((b) => esc(b.name) + ' is ' + esc(money(-b.remaining)) + ' over').join('; ') +
        '. Lower a limit, or move money from a category with room to spare.</p></div>'
      : '') +
    '<div class="grid cols-3">' +
    '<section class="card stat"><div class="label">Total budgeted</div><div class="value">' + esc(money(totalBudget)) + '</div><div class="sub">Across ' + budgets.length + ' categories</div></section>' +
    '<section class="card stat"><div class="label">Total spent</div><div class="value">' + esc(money(totalSpent)) + '</div><div class="sub">' + pct(totalBudget > 0 ? totalSpent / totalBudget : 0) + ' of the month’s budget</div></section>' +
    '<section class="card stat ' + (totalBudget - totalSpent < 0 ? 'bad' : 'good') + '"><div class="label">Budget remaining</div><div class="value">' + esc(money(totalBudget - totalSpent)) + '</div><div class="sub">' + (totalBudget - totalSpent >= 0 ? 'Room to spare' : 'Over the total budget') + '</div></section>' +
    '</div>' +
    '<section class="card" style="margin-top:16px"><h2>Category limits</h2><p class="hint">Type a new limit and press Enter, or click away — it saves.</p>' +
    budgets.map((b) => {
      const usedPct = Math.min(100, Math.round(b.used * 100));
      const usedLabel = Math.round(b.used * 100);
      const barClass = b.state === 'over' ? 'over' : b.state === 'close' || b.state === 'limit' ? 'warn' : '';
      const pill = b.state === 'over'
        ? '<span class="pill over">Over by ' + esc(money(-b.remaining)) + '</span>'
        : b.state === 'limit' ? '<span class="pill warn">At the limit</span>'
        : b.state === 'close' ? '<span class="pill warn">Nearly there</span>' : '<span class="pill ok">On track</span>';
      return '<div class="budget-row"><div class="row-top"><span class="cat-name"><span class="dot" style="background:' + b.color + '"></span>' +
        esc(b.name) + '</span><span class="amounts"><b>' + esc(money(b.spent)) + '</b> spent</span></div>' +
        '<div class="bar" role="progressbar" aria-valuenow="' + usedPct + '" aria-valuemin="0" aria-valuemax="100"><i class="' + barClass + '" style="width:' + usedPct + '%"></i></div>' +
        '<div class="row-bottom"><span>' + usedLabel + '% used · ' + esc(money(Math.max(0, b.remaining))) + ' left</span>' +
        '<span>Monthly limit: $ <input type="number" min="0" step="1" value="' + b.budget + '" data-budget-for="' + b.id + '" aria-label="' + esc(b.name) + ' monthly budget" style="width:84px;padding:4px 8px;border:1px solid #cfc6ae;border-radius:7px"> ' + pill + '</span></div></div>';
    }).join('') + '</section>' +
    '<section class="card" style="margin-top:16px"><h2>How the limits were set</h2>' +
    '<p class="hint">A rule of thumb that works for this household: housing about a quarter of take-home pay, groceries the next biggest slice, and everything fun capped so the emergency fund keeps growing.</p>' +
    '<p>Groceries run about ' + esc(money(monthTotals(state, month).byCategory.groceries || 0)) + ' so far in ' + esc(monthLabel(month)) +
    ' against a ' + esc(money(state.budgets.groceries)) + ' limit — the weekly shop is the easiest place to find savings. Dining out is capped at ' +
    esc(money(state.budgets.dining)) + ' a month, which covers one pizza night and one takeout a week and no more.</p></section>';

  api.view.innerHTML = html;
  bindMonthSwitcher(api.view, api);
  api.view.querySelectorAll('[data-budget-for]').forEach((input) => {
    input.addEventListener('change', () => {
      setBudget(state, input.dataset.budgetFor, input.value);
      api.rerender();
    });
  });
}

// --- Goals ------------------------------------------------------------------------

export function renderGoals(state, month, api) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  const html =
    '<div class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="lede">Money with a job to do. Add to a goal whenever there is spare cash — the bars move at once.</p></div>' +
    '<a class="btn" href="#/reports">Monthly reports</a></div>' +
    '<div class="grid cols-3">' +
    '<section class="card stat"><div class="label">Saved toward goals</div><div class="value">' + esc(money(totalSaved)) + '</div><div class="sub">Across ' + state.goals.length + ' goals</div></section>' +
    '<section class="card stat"><div class="label">Total target</div><div class="value">' + esc(money(totalTarget)) + '</div><div class="sub">' + pct(totalTarget > 0 ? totalSaved / totalTarget : 0) + ' of the way there</div></section>' +
    '<section class="card stat good"><div class="label">Next milestone</div><div class="value">' + esc(money(Math.min(...state.goals.map((g) => g.target - g.saved).filter((x) => x > 0)))) + '</div><div class="sub">Shortest distance to a finished goal</div></section>' +
    '</div>' +
    '<div class="grid cols-3" style="margin-top:16px">' +
    state.goals.map((g) => {
      const used = Math.min(100, Math.round((g.saved / g.target) * 100));
      const done = g.saved >= g.target;
      return '<section class="card goal-card"><div class="goal-top"><h2>' + esc(g.name) + '</h2>' +
        (done ? '<span class="pill ok">Funded</span>' : '<span class="pill info">' + used + '%</span>') + '</div>' +
        '<p class="goal-target">Target ' + esc(money(g.target)) + (g.deadline ? ' · by ' + esc(g.deadline) : '') + '</p>' +
        '<div class="goal-amt">' + esc(money(g.saved)) + ' <span style="font-size:14px;color:var(--ink-soft)">saved</span></div>' +
        '<div class="bar" role="progressbar" aria-valuenow="' + used + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + used + '%;background:' + g.color + '"></i></div>' +
        '<p class="form-note">' + esc(money(g.target - g.saved)) + ' to go</p>' +
        (done ? '' : '<div class="quick-add">' +
          [25, 50, 100].map((a) => '<button type="button" data-goal-add="' + g.id + '" data-amount="' + a + '">+ $' + a + '</button>').join('') + '</div>') +
        '<p style="margin-top:12px"><button class="rowbtn danger" type="button" data-goal-delete="' + g.id + '">Delete goal</button></p></section>';
    }).join('') +
    '</div>' +
    '<section class="card" style="margin-top:16px"><h2>Start a new goal</h2>' +
    '<form id="goal-form"><div class="form-row">' +
    '<label class="field">Goal name<input type="text" name="name" maxlength="60" placeholder="e.g. New bikes" required></label>' +
    '<label class="field">Target ($)<input type="number" name="target" min="1" step="1" placeholder="1000" required></label>' +
    '<label class="field">Already saved ($)<input type="number" name="saved" min="0" step="1" value="0"></label>' +
    '<label class="field">Deadline<input type="date" name="deadline"></label>' +
    '</div><div class="form-actions"><button class="btn" type="submit">Create goal</button></div></form></section>';

  api.view.innerHTML = html;
  api.view.querySelectorAll('[data-goal-add]').forEach((b) => b.addEventListener('click', () => {
    addToGoal(state, b.dataset.goalAdd, Number(b.dataset.amount));
    api.rerender();
  }));
  api.view.querySelectorAll('[data-goal-delete]').forEach((b) => b.addEventListener('click', () => {
    if (window.confirm('Delete this goal? Its saved amount is just a number — the money itself stays in your accounts.')) {
      deleteGoal(state, b.dataset.goalDelete);
      api.rerender();
    }
  }));
  api.view.querySelector('#goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    addGoal(state, {
      name: fd.get('name'), target: fd.get('target'), saved: fd.get('saved'),
      deadline: fd.get('deadline'), color: ['#1e4d3b', '#c96f4a', '#3d6b8e', '#c99a2e'][state.goals.length % 4],
    });
    api.rerender();
  });
}

// --- Reports -----------------------------------------------------------------------

export function renderReports(state, month, api) {
  const series = monthlySeries(state, 6);
  const t = monthTotals(state, month);
  const budgets = budgetStatus(state, month);
  const spentSlices = budgets.filter((b) => b.spent > 0).sort((a, b) => b.spent - a.spent);
  const top = topExpenses(state, month, 5);
  const totalSpent = spentSlices.reduce((s, b) => s + b.spent, 0);

  const html =
    '<div class="page-head"><div><h1>Reports — ' + esc(monthLabel(month)) + '</h1>' +
    '<p class="lede">The month in numbers: trends, where the money went, and the biggest single spends.</p></div>' +
    monthSwitcher(month, api) + '</div>' +
    '<section class="card"><h2>Six-month trend</h2><p class="hint">Income against spending, ' +
    esc(monthShort(series[0].key)) + ' to ' + esc(monthShort(series[series.length - 1].key)) + ' 2026.</p>' +
    '<div class="chart-box"><canvas id="chart-bars" aria-label="Bar chart of income and spending by month"></canvas></div>' +
    '<p class="chart-note">Average monthly income ' + esc(money(series.reduce((s, x) => s + x.income, 0) / series.length)) +
    ' · average spending ' + esc(money(series.reduce((s, x) => s + x.spent, 0) / series.length)) + ' · average saved ' +
    esc(money(series.reduce((s, x) => s + (x.income - x.spent), 0) / series.length)) + ' a month.</p></section>' +
    '<div class="grid cols-2" style="margin-top:16px">' +
    '<section class="card"><h2>Where it went — ' + esc(monthLabel(month)) + '</h2><p class="hint">Share of ' + esc(money(totalSpent)) + ' spent.</p>' +
    '<div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th></tr></thead><tbody>' +
    spentSlices.map((b) => '<tr><td><span class="cat-tag"><span class="dot" style="background:' + b.color + '"></span>' + esc(b.name) +
      '</span></td><td class="num">' + esc(money(b.spent)) + '</td><td class="num">' + pct(totalSpent > 0 ? b.spent / totalSpent : 0) +
      '</td><td class="num">' + esc(money(b.budget)) + '</td></tr>').join('') +
    '</tbody></table></div></section>' +
    '<section class="card"><h2>Biggest single spends</h2><p class="hint">The five largest expenses in ' + esc(monthLabel(month)) + '.</p>' +
    '<ul class="txn-list">' + top.map((tx) => {
      const c = categoryById(tx.category);
      return '<li><span class="dot" style="background:' + c.color + '"></span><span class="tx-main"><span class="tx-note">' +
        esc(tx.note) + '</span><br><span class="tx-meta">' + esc(tx.date) + ' · ' + esc(c.name) + '</span></span>' +
        '<span class="tx-amt neg">' + esc(money(tx.amount)) + '</span></li>';
    }).join('') + '</ul>' +
    '<p style="margin-top:14px">Housing is the fixed cost; groceries are the lever — the weekly shop is where a month is won or lost.</p></section>' +
    '</div>' +
    '<section class="card" style="margin-top:16px"><h2>Take the numbers with you</h2>' +
    '<p class="hint">Download this month’s transactions as a spreadsheet file, or start over from the original demo figures.</p>' +
    '<div class="form-actions"><button class="btn" type="button" id="export-csv">Download ' + esc(monthLabel(month)) + ' as CSV</button>' +
    '<button class="btn ghost" type="button" id="reset-data">Reset demo data</button>' +
    '<span class="form-note" id="export-note"></span></div></section>';

  api.view.innerHTML = html;
  bindMonthSwitcher(api.view, api);
  drawBarChart(api.view.querySelector('#chart-bars'), series.map((s) => monthShort(s.key)), series.map((s) => s.income), series.map((s) => s.spent));
  api.view.querySelector('#export-csv').addEventListener('click', () => {
    const blob = new Blob([toCSV(state, month)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hearth-ledger-' + month + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    api.view.querySelector('#export-note').textContent = 'Downloaded ' + transactionsForMonth(state, month).length + ' rows.';
  });
  api.view.querySelector('#reset-data').addEventListener('click', () => {
    if (window.confirm('Reset all data to the original demo figures? Your changes will be lost.')) {
      api.resetAll();
    }
  });
}
