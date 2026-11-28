// Hearth & Ledger — bootstrap: hash router, state, re-rendering.
// Routes: #/dashboard #/transactions #/budgets #/goals #/reports.
// The dashboard is the default; an unknown hash falls back to it.

import { loadState, resetState, todayKey } from './data.js';
import {
  renderDashboard, renderTransactions, renderBudgets, renderGoals, renderReports,
} from './views.js';

const ROUTES = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  goals: renderGoals,
  reports: renderReports,
};

let state = loadState();
let month = todayKey().slice(0, 7);
const view = document.getElementById('view');

const api = {
  view,
  get month() { return month; },
  setMonth(next) {
    month = next;
    render();
  },
  rerender() { render(); },
  resetAll() {
    state = resetState();
    render();
  },
  go(route) {
    location.hash = '#/' + route;
  },
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  ROUTES[route](state, month, api);
  document.title = {
    dashboard: 'Hearth & Ledger — Household Budget',
    transactions: 'Transactions — Hearth & Ledger',
    budgets: 'Budgets — Hearth & Ledger',
    goals: 'Savings Goals — Hearth & Ledger',
    reports: 'Reports — Hearth & Ledger',
  }[route];
}

window.addEventListener('hashchange', render);

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset all data to the original demo figures? Your changes will be lost.')) {
    api.resetAll();
  }
});

render();
