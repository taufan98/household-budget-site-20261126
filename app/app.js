// HomeLedger — a household budget site for the Rivera family.
// Everything runs client-side: data lives in localStorage, charts are
// drawn on plain canvas/SVG, and the site makes no network requests.
(function () {
  "use strict";

  var KEY = "homeledger-v1";
  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  // ---------- state ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* corrupted storage: fall through to seed */ }
    var seed = clone(window.HOMELEDGER_SEED);
    seed.ui = { month: "2026-11", txFilter: { type: "all", category: "all", search: "" } };
    return seed;
  }

  var state = loadState();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }

  // ---------- helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return "$" + Math.round(Number(n)).toLocaleString("en-US");
  }
  function monthLabel(m) {
    var parts = m.split("-");
    return MONTHS[Number(parts[1]) - 1] + " " + parts[0];
  }
  function monthOf(dateStr) { return dateStr.slice(0, 7); }
  function catById(id) {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === id) return state.categories[i];
    }
    return { id: id, name: "Other", color: "#64748b", icon: "•" };
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function monthTxns(month) {
    return state.transactions.filter(function (t) { return monthOf(t.date) === month; });
  }
  function totals(month) {
    var inc = 0, exp = 0;
    monthTxns(month).forEach(function (t) {
      if (t.type === "income") inc += t.amount; else exp += t.amount;
    });
    return { income: inc, expenses: exp, remaining: inc - exp };
  }
  function spentByCategory(month) {
    var out = {};
    monthTxns(month).forEach(function (t) {
      if (t.type !== "expense") return;
      out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }
  function budgetFor(month) {
    if (state.budgets[month]) return state.budgets[month];
    // No budget set for this month yet: copy the latest month's budget.
    var keys = Object.keys(state.budgets).sort();
    var latest = keys[keys.length - 1];
    var copy = {};
    Object.keys(state.budgets[latest]).forEach(function (k) { copy[k] = state.budgets[latest][k]; });
    state.budgets[month] = copy;
    save();
    return copy;
  }
  function availableMonths() {
    var set = {};
    state.transactions.forEach(function (t) { set[monthOf(t.date)] = true; });
    Object.keys(state.budgets).forEach(function (m) { set[m] = true; });
    return Object.keys(set).sort().reverse();
  }
  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  }
  function pct(part, whole) {
    return whole > 0 ? Math.round((part / whole) * 100) : 0;
  }

  // ---------- charts ----------
  function drawBarChart(canvas, labels, values, colors) {
    var ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var max = Math.max.apply(null, values.concat([1]));
    var padL = 8, padB = 22, padT = 14, barW = Math.min(46, (W - padL * 2) / labels.length * 0.55);
    var gap = (W - padL * 2) / labels.length;
    ctx.font = "11px system-ui, sans-serif";
    ctx.textAlign = "center";
    labels.forEach(function (label, i) {
      var h = (values[i] / max) * (H - padB - padT);
      var x = padL + gap * i + gap / 2;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x - barW / 2, H - padB - h, barW, h);
      ctx.fillStyle = "#334155";
      ctx.fillText(money0(values[i]), x, H - padB - h - 4);
      ctx.fillStyle = "#64748b";
      ctx.fillText(label, x, H - 8);
    });
  }

  function drawTrendChart(canvas, months, income, expenses) {
    var ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var max = Math.max.apply(null, income.concat(expenses).concat([1]));
    var padL = 46, padB = 24, padT = 16, padR = 10;
    var stepX = (W - padL - padR) / (months.length - 1 || 1);
    ctx.font = "11px system-ui, sans-serif";
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "right";
    for (var g = 0; g <= 4; g++) {
      var y = padT + ((H - padB - padT) * g) / 4;
      var val = max * (1 - g / 4);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillText(money0(val), padL - 6, y + 4);
    }
    function line(values, color) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      values.forEach(function (v, i) {
        var x = padL + stepX * i;
        var y = padT + (H - padB - padT) * (1 - v / max);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.lineWidth = 1;
      values.forEach(function (v, i) {
        var x = padL + stepX * i;
        var y = padT + (H - padB - padT) * (1 - v / max);
        ctx.beginPath(); ctx.fillStyle = color; ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
    line(income, "#16a34a");
    line(expenses, "#dc2626");
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    months.forEach(function (m, i) {
      ctx.fillText(m, padL + stepX * i, H - 8);
    });
  }

  function donutSVG(spent) {
    var total = 0;
    Object.keys(spent).forEach(function (k) { total += spent[k]; });
    if (total <= 0) return '<p class="muted">No spending in this month yet.</p>';
    var r = 70, c = 2 * Math.PI * r, offset = 0, circles = "";
    Object.keys(spent).sort(function (a, b) { return spent[b] - spent[a]; }).forEach(function (k) {
      var frac = spent[k] / total;
      circles += '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="' + catById(k).color +
        '" stroke-width="26" stroke-dasharray="' + (frac * c).toFixed(1) + " " + (c - frac * c).toFixed(1) +
        '" stroke-dashoffset="' + (-offset * c).toFixed(1) + '" transform="rotate(-90 90 90)"/>';
      offset += frac;
    });
    return '<svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Spending by category">' + circles +
      '<text x="90" y="84" text-anchor="middle" class="donut-total">' + money0(total) + '</text>' +
      '<text x="90" y="104" text-anchor="middle" class="donut-label">spent</text></svg>';
  }

  // ---------- shared chrome ----------
  function monthOptions(selected) {
    return availableMonths().map(function (m) {
      return '<option value="' + m + '"' + (m === selected ? " selected" : "") + ">" + monthLabel(m) + "</option>";
    }).join("");
  }

  function nav(active) {
    var links = [
      ["#/", "Dashboard", "dashboard"],
      ["#/transactions", "Transactions", "transactions"],
      ["#/budgets", "Budgets", "budgets"],
      ["#/goals", "Savings Goals", "goals"],
      ["#/reports", "Reports", "reports"],
      ["#/settings", "Settings", "settings"]
    ];
    return '<nav class="mainnav" aria-label="Main">' + links.map(function (l) {
      return '<a href="' + l[0] + '"' + (l[2] === active ? ' class="active" aria-current="page"' : "") + ">" + l[1] + "</a>";
    }).join("") + "</nav>";
  }

  function header(active, monthPicker) {
    return '<header class="topbar"><div class="brand"><span class="brand-mark">⌂</span>' +
      '<div><strong>HomeLedger</strong><span class="brand-sub">' + esc(state.household.name) + '</span></div></div>' +
      (monthPicker ? '<label class="month-picker">Month <select id="monthSelect">' + monthOptions(state.ui.month) + "</select></label>" : "") +
      "</header>" + nav(active);
  }

  function budgetBar(spent, budget) {
    var p = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    var cls = spent > budget ? "over" : (p >= 85 ? "warn" : "");
    return '<div class="bar"><div class="bar-fill ' + cls + '" style="width:' + p + '%"></div></div>' +
      '<div class="bar-meta"><span>' + money(spent) + " of " + money(budget) + '</span><span class="' + (spent > budget ? "over-text" : "") + '">' + p + "%</span></div>";
  }

  // ---------- views ----------
  function viewDashboard() {
    var m = state.ui.month;
    var t = totals(m);
    var spent = spentByCategory(m);
    var budget = budgetFor(m);
    var budgetTotal = Object.keys(budget).reduce(function (s, k) { return s + budget[k]; }, 0);
    var spentTotal = t.expenses;
    var savingsRate = t.income > 0 ? Math.round(((t.income - t.expenses) / t.income) * 100) : 0;
    var topCat = Object.keys(spent).sort(function (a, b) { return spent[b] - spent[a]; })[0];
    var recent = monthTxns(m).slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var catLabels = Object.keys(spent).sort(function (a, b) { return spent[b] - spent[a]; }).slice(0, 7);
    var catValues = catLabels.map(function (k) { return spent[k]; });
    var catColors = catLabels.map(function (k) { return catById(k).color; });
    var catNames = catLabels.map(function (k) { return catById(k).name; });

    var html = header("dashboard", true) +
      '<main><h1>Dashboard — ' + monthLabel(m) + '</h1>' +
      '<p class="lede">Your household at a glance: what came in, what went out, and what is left for ' + esc(state.household.name) + '.</p>' +
      '<section class="cards">' +
      '<article class="card income"><span class="card-label">Income</span><strong>' + money(t.income) + '</strong><span class="card-note">Target ' + money(state.household.monthIncomeTarget) + ' / month</span></article>' +
      '<article class="card expense"><span class="card-label">Expenses</span><strong>' + money(t.expenses) + '</strong><span class="card-note">Budgeted ' + money(budgetTotal) + '</span></article>' +
      '<article class="card remaining"><span class="card-label">Remaining</span><strong>' + money(t.remaining) + '</strong><span class="card-note">Savings rate ' + savingsRate + '%</span></article>' +
      '<article class="card top"><span class="card-label">Biggest category</span><strong>' + (topCat ? esc(catById(topCat).name) : "—") + '</strong><span class="card-note">' + (topCat ? money(spent[topCat]) + " spent" : "No spending yet") + '</span></article>' +
      '</section>' +
      '<section class="grid2">' +
      '<article class="panel"><h2>Spending by category</h2><canvas id="catChart" width="560" height="260"></canvas>' +
      '<p class="muted">Top categories this month. See the full breakdown in <a href="#/reports">Reports</a>.</p></article>' +
      '<article class="panel"><h2>Budget progress</h2>' +
      '<p>Spent <strong>' + money(spentTotal) + '</strong> of a <strong>' + money(budgetTotal) + '</strong> budget — ' + pct(spentTotal, budgetTotal) + '% used.</p>' +
      budgetBar(spentTotal, budgetTotal) +
      '<p><a class="btn" href="#/budgets">Review budgets</a> <a class="btn ghost" href="#/transactions">See transactions</a></p></article>' +
      '</section>' +
      '<section class="panel"><h2>Recent transactions</h2>' +
      (recent.length ? txnTable(recent) : '<p class="muted">No transactions this month yet. <a href="#/transactions">Add one</a>.</p>') +
      '<p><a href="#/transactions">View all transactions →</a></p></section>' +
      '</main>';
    render(html);
    if (catLabels.length) drawBarChart($("#catChart"), catNames, catValues, catColors);
  }

  function txnRow(t, showActions) {
    var c = catById(t.category);
    return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.payee) + '</td>' +
      '<td><span class="chip" style="--chip:' + c.color + '">' + esc(c.name) + '</span></td>' +
      '<td class="' + (t.type === "income" ? "inc" : "exp") + '">' + (t.type === "income" ? "+" : "−") + money(t.amount) + '</td>' +
      '<td class="note">' + esc(t.note || "") + '</td>' +
      (showActions ? '<td class="actions"><button class="linkbtn" data-edit="' + t.id + '">Edit</button> ' +
        '<button class="linkbtn danger" data-del="' + t.id + '">Delete</button></td>' : "") + '</tr>';
  }

  function txnTable(list) {
    return '<table class="txns"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Amount</th><th>Note</th><th></th></tr></thead><tbody>' +
      list.map(function (t) { return txnRow(t, true); }).join("") + "</tbody></table>";
  }

  function viewTransactions() {
    var m = state.ui.month;
    var f = state.ui.txFilter;
    var list = monthTxns(m).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (f.type !== "all") list = list.filter(function (t) { return t.type === f.type; });
    if (f.category !== "all") list = list.filter(function (t) { return t.category === f.category; });
    if (f.search) {
      var q = f.search.toLowerCase();
      list = list.filter(function (t) { return (t.payee + " " + (t.note || "")).toLowerCase().indexOf(q) !== -1; });
    }
    var catOpts = '<option value="all">All categories</option>' + state.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (f.category === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");

    var html = header("transactions", true) +
      '<main><h1>Transactions — ' + monthLabel(m) + '</h1>' +
      '<p class="lede">Every dollar in and out. Add a transaction, or edit and delete the ones already here.</p>' +
      '<section class="filters"><label>Type <select id="fType">' +
      '<option value="all"' + (f.type === "all" ? " selected" : "") + '>All</option>' +
      '<option value="income"' + (f.type === "income" ? " selected" : "") + '>Income</option>' +
      '<option value="expense"' + (f.type === "expense" ? " selected" : "") + '>Expenses</option></select></label>' +
      '<label>Category <select id="fCat">' + catOpts + '</select></label>' +
      '<label>Search <input id="fSearch" type="search" placeholder="Payee or note…" value="' + esc(f.search) + '"></label>' +
      '<button class="btn" id="addTxnBtn">+ Add transaction</button></section>' +
      '<section class="panel"><p><strong>' + list.length + '</strong> transaction' + (list.length === 1 ? "" : "s") + ' shown · ' +
      'Income <strong class="inc">' + money(list.filter(function (t) { return t.type === "income"; }).reduce(function (s, t) { return s + t.amount; }, 0)) + '</strong> · ' +
      'Expenses <strong class="exp">' + money(list.filter(function (t) { return t.type === "expense"; }).reduce(function (s, t) { return s + t.amount; }, 0)) + '</strong></p>' +
      (list.length ? txnTable(list) : '<p class="muted">Nothing matches these filters. Try clearing the search or choosing another category.</p>') +
      '</section></main>';
    render(html);
    wireTxnFilters();
  }

  function viewBudgets() {
    var m = state.ui.month;
    var budget = budgetFor(m);
    var spent = spentByCategory(m);
    var rows = state.categories.map(function (c) {
      var b = budget[c.id] || 0;
      var s = spent[c.id] || 0;
      var left = b - s;
      return '<article class="budget-row"><div class="budget-head"><span class="chip" style="--chip:' + c.color + '">' + esc(c.name) + '</span>' +
        '<span class="' + (left < 0 ? "over-text" : "muted") + '">' + (left < 0 ? money(-left) + " over budget" : money(left) + " left") + '</span></div>' +
        budgetBar(s, b) +
        '<label class="budget-edit">Monthly budget $ <input type="number" min="0" step="1" value="' + b + '" data-budget-cat="' + c.id + '"> ' +
        '<button class="btn small" data-save-budget="' + c.id + '">Save</button></label></article>';
    }).join("");
    var total = Object.keys(budget).reduce(function (s, k) { return s + budget[k]; }, 0);
    var html = header("budgets", true) +
      '<main><h1>Budgets — ' + monthLabel(m) + '</h1>' +
      '<p class="lede">A monthly limit for every category. Total budget: <strong>' + money(total) + '</strong>. Change any amount and press Save — it applies to this month only.</p>' +
      '<section class="budget-grid">' + rows + '</section>' +
      '<p class="muted">Tip: budgets carry over as a starting point next month — set November once and December starts from the same numbers.</p></main>';
    render(html);
    wireBudgetSaves(m);
  }

  function viewGoals() {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var cards = state.goals.map(function (g) {
      var p = pct(g.saved, g.target);
      return '<article class="panel goal"><h2>' + esc(g.name) + '</h2>' +
        '<p class="muted">' + esc(g.note || "") + '</p>' +
        '<p><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + p + '% · due ' + esc(g.deadline) + '</p>' +
        '<div class="bar"><div class="bar-fill goal-fill" style="width:' + Math.min(100, p) + '%"></div></div>' +
        '<div class="goal-actions"><label>Add $ <input type="number" min="1" step="1" placeholder="100" data-contrib="' + g.id + '"></label>' +
        '<button class="btn small" data-add-funds="' + g.id + '">Add funds</button>' +
        '<button class="btn ghost small" data-del-goal="' + g.id + '">Delete goal</button></div></article>';
    }).join("");
    var html = header("goals", false) +
      '<main><h1>Savings Goals</h1>' +
      '<p class="lede">What the family is saving for. <strong>' + money(totalSaved) + '</strong> saved toward <strong>' + money(totalTarget) + '</strong> across ' + state.goals.length + ' goals.</p>' +
      '<section class="grid2">' + cards + '</section>' +
      '<section class="panel"><h2>New savings goal</h2>' +
      '<form id="goalForm" class="form-grid"><label>Goal name <input name="name" required maxlength="80" placeholder="e.g. New washing machine"></label>' +
      '<label>Target amount ($) <input name="target" type="number" min="1" step="1" required placeholder="1500"></label>' +
      '<label>Target date <input name="deadline" type="date" required></label>' +
      '<label>Note <input name="note" maxlength="200" placeholder="Why are we saving for this?"></label>' +
      '<button class="btn" type="submit">Create goal</button></form></section></main>';
    render(html);
    wireGoals();
  }

  function viewReports() {
    var m = state.ui.month;
    var spent = spentByCategory(m);
    var months = availableMonths().slice().reverse().slice(-6);
    var inc = months.map(function (mm) { return totals(mm).income; });
    var exp = months.map(function (mm) { return totals(mm).expenses; });
    var labels = months.map(function (mm) { return monthLabel(mm).slice(0, 3); });
    var legend = Object.keys(spent).sort(function (a, b) { return spent[b] - spent[a]; }).map(function (k) {
      return '<li><span class="dot" style="background:' + catById(k).color + '"></span>' + esc(catById(k).name) +
        ' — <strong>' + money(spent[k]) + '</strong> (' + pct(spent[k], totals(m).expenses) + '%)</li>';
    }).join("");
    var top3 = Object.keys(spent).sort(function (a, b) { return spent[b] - spent[a]; }).slice(0, 3);
    var avgMonthly = months.length ? exp.reduce(function (s, v) { return s + v; }, 0) / months.length : 0;
    var html = header("reports", true) +
      '<main><h1>Reports — ' + monthLabel(m) + '</h1>' +
      '<p class="lede">Where the money goes, and how this month compares with the months before it.</p>' +
      '<section class="grid2">' +
      '<article class="panel"><h2>Income vs expenses — last ' + months.length + ' months</h2>' +
      '<canvas id="trendChart" width="560" height="260"></canvas>' +
      '<p class="legend"><span class="dot" style="background:#16a34a"></span>Income &nbsp; <span class="dot" style="background:#dc2626"></span>Expenses</p></article>' +
      '<article class="panel"><h2>Where November spending goes</h2><div class="donut-wrap">' + donutSVG(spent) +
      '<ul class="cat-legend">' + legend + '</ul></div></article>' +
      '</section>' +
      '<section class="panel"><h2>What the numbers say</h2><ul class="insights">' +
      '<li><strong>Average monthly spending</strong> over the last ' + months.length + ' months: ' + money(avgMonthly) + '.</li>' +
      '<li><strong>Biggest spending category</strong> in ' + monthLabel(m) + ': ' + (top3[0] ? esc(catById(top3[0]).name) + " at " + money(spent[top3[0]]) : "none yet") + '.</li>' +
      '<li><strong>Top three categories</strong> together: ' + money(top3.reduce(function (s, k) { return s + spent[k]; }, 0)) + ' of ' + money(totals(m).expenses) + ' spent (' + pct(top3.reduce(function (s, k) { return s + spent[k]; }, 0), totals(m).expenses) + '%).</li>' +
      '<li><strong>Savings rate</strong> this month: ' + (totals(m).income > 0 ? Math.round(((totals(m).income - totals(m).expenses) / totals(m).income) * 100) : 0) + '% of income left after expenses.</li>' +
      '</ul></section></main>';
    render(html);
    drawTrendChart($("#trendChart"), labels, inc, exp);
  }

  function viewSettings() {
    var h = state.household;
    var html = header("settings", false) +
      '<main><h1>Settings</h1>' +
      '<p class="lede">Household details and your data. Everything is stored only in this browser — nothing leaves your device.</p>' +
      '<section class="panel"><h2>Household</h2>' +
      '<form id="settingsForm" class="form-grid"><label>Household name <input name="name" required maxlength="80" value="' + esc(h.name) + '"></label>' +
      '<label>Members (comma separated) <input name="members" maxlength="200" value="' + esc(h.members.join(", ")) + '"></label>' +
      '<label>Monthly income target ($) <input name="target" type="number" min="0" step="1" value="' + h.monthIncomeTarget + '"></label>' +
      '<button class="btn" type="submit">Save settings</button></form>' +
      '<p id="settingsSaved" class="saved-note" hidden>Settings saved.</p></section>' +
      '<section class="panel"><h2>Your data</h2>' +
      '<p>' + state.transactions.length + ' transactions, ' + state.goals.length + ' savings goals, budgets for ' + Object.keys(state.budgets).length + ' months.</p>' +
      '<p><button class="btn" id="exportBtn">Download my data (JSON)</button> ' +
      '<button class="btn ghost" id="resetBtn">Reset to sample data</button> ' +
      '<button class="btn danger" id="clearBtn">Delete all data</button></p>' +
      '<p class="muted">Download saves a JSON copy of every transaction, budget and goal. Reset restores the Rivera family sample data. Delete all removes everything — the next visit starts empty, with no sample data.</p></section>' +
      '<section class="panel"><h2>About HomeLedger</h2>' +
      '<p>HomeLedger is a household budget site that works entirely offline: add transactions, set monthly budgets per category, track savings goals and read monthly reports. It was built as an original entry for a make.fun bounty, with sample data for a fictional family.</p></section></main>';
    render(html);
    wireSettings();
  }

  // ---------- transaction modal ----------
  function openTxnModal(existing) {
    var t = existing || { id: "", date: new Date().toISOString().slice(0, 10), type: "expense", category: "groceries", payee: "", amount: "", note: "" };
    var catOpts = state.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (t.category === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="Transaction">' +
      '<h2>' + (existing ? "Edit transaction" : "Add transaction") + '</h2>' +
      '<form id="txnForm" class="form-grid">' +
      '<input type="hidden" name="id" value="' + esc(t.id) + '">' +
      '<label>Date <input name="date" type="date" required value="' + esc(t.date) + '"></label>' +
      '<label>Type <select name="type"><option value="expense"' + (t.type === "expense" ? " selected" : "") + '>Expense</option>' +
      '<option value="income"' + (t.type === "income" ? " selected" : "") + '>Income</option></select></label>' +
      '<label>Category <select name="category">' + catOpts + '</select></label>' +
      '<label>Payee <input name="payee" required maxlength="100" placeholder="e.g. GreenMart Supermarket" value="' + esc(t.payee) + '"></label>' +
      '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" value="' + esc(t.amount) + '"></label>' +
      '<label>Note <input name="note" maxlength="200" placeholder="Optional note" value="' + esc(t.note || "") + '"></label>' +
      '<div class="modal-actions"><button class="btn" type="submit">' + (existing ? "Save changes" : "Add transaction") + '</button>' +
      '<button class="btn ghost" type="button" id="cancelModal">Cancel</button></div></form></div>';
    document.body.appendChild(overlay);
    $("#cancelModal").addEventListener("click", function () { overlay.remove(); });
    overlay.addEventListener("click", function (e) { if (e.target === overlay) overlay.remove(); });
    $("#txnForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var rec = {
        id: fd.get("id") || uid("t"),
        date: fd.get("date"),
        type: fd.get("type"),
        category: fd.get("category"),
        payee: fd.get("payee").trim(),
        amount: Math.round(Number(fd.get("amount")) * 100) / 100,
        note: (fd.get("note") || "").trim()
      };
      if (!rec.payee || !(rec.amount > 0) || !rec.date) return;
      var idx = -1;
      state.transactions.forEach(function (x, i) { if (x.id === rec.id) idx = i; });
      if (idx >= 0) state.transactions[idx] = rec; else state.transactions.push(rec);
      state.ui.month = monthOf(rec.date);
      save();
      overlay.remove();
      route();
    });
  }

  // ---------- wiring ----------
  function wireMonthSelect() {
    var sel = $("#monthSelect");
    if (sel) sel.addEventListener("change", function () {
      state.ui.month = sel.value;
      save();
      route();
    });
  }

  function wireTxnFilters() {
    var ft = $("#fType"), fc = $("#fCat"), fs = $("#fSearch");
    if (ft) ft.addEventListener("change", function () { state.ui.txFilter.type = ft.value; save(); route(); });
    if (fc) fc.addEventListener("change", function () { state.ui.txFilter.category = fc.value; save(); route(); });
    if (fs) fs.addEventListener("input", function () { state.ui.txFilter.search = fs.value; save(); renderTxnListOnly(); });
    var add = $("#addTxnBtn");
    if (add) add.addEventListener("click", function () { openTxnModal(null); });
    document.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var found = null;
        state.transactions.forEach(function (t) { if (t.id === b.getAttribute("data-edit")) found = t; });
        if (found) openTxnModal(clone(found));
      });
    });
    document.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!window.confirm("Delete this transaction?")) return;
        state.transactions = state.transactions.filter(function (t) { return t.id !== b.getAttribute("data-del"); });
        save();
        route();
      });
    });
  }

  // Live search re-renders only the list section without losing focus.
  function renderTxnListOnly() {
    var f = state.ui.txFilter, m = state.ui.month;
    var list = monthTxns(m).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (f.type !== "all") list = list.filter(function (t) { return t.type === f.type; });
    if (f.category !== "all") list = list.filter(function (t) { return t.category === f.category; });
    if (f.search) {
      var q = f.search.toLowerCase();
      list = list.filter(function (t) { return (t.payee + " " + (t.note || "")).toLowerCase().indexOf(q) !== -1; });
    }
    var panel = document.querySelector("main .panel");
    if (!panel) return;
    panel.innerHTML = '<p><strong>' + list.length + '</strong> transaction' + (list.length === 1 ? "" : "s") + ' shown · ' +
      'Income <strong class="inc">' + money(list.filter(function (t) { return t.type === "income"; }).reduce(function (s, t) { return s + t.amount; }, 0)) + '</strong> · ' +
      'Expenses <strong class="exp">' + money(list.filter(function (t) { return t.type === "expense"; }).reduce(function (s, t) { return s + t.amount; }, 0)) + '</strong></p>' +
      (list.length ? txnTable(list) : '<p class="muted">Nothing matches these filters.</p>');
    wireTxnFilters();
    var fs = $("#fSearch");
    if (fs) { fs.focus(); fs.setSelectionRange(fs.value.length, fs.value.length); }
  }

  function wireBudgetSaves(month) {
    document.querySelectorAll("[data-save-budget]").forEach(function (b) {
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-save-budget");
        var input = document.querySelector('[data-budget-cat="' + cat + '"]');
        var val = Math.max(0, Math.round(Number(input.value) || 0));
        var budget = budgetFor(month);
        budget[cat] = val;
        save();
        route();
      });
    });
  }

  function wireGoals() {
    document.querySelectorAll("[data-add-funds]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-add-funds");
        var input = document.querySelector('[data-contrib="' + id + '"]');
        var amt = Math.round(Number(input.value) || 0);
        if (amt <= 0) { input.focus(); return; }
        state.goals.forEach(function (g) { if (g.id === id) g.saved = Math.round((g.saved + amt) * 100) / 100; });
        save();
        route();
      });
    });
    document.querySelectorAll("[data-del-goal]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-del-goal");
        var g = null;
        state.goals.forEach(function (x) { if (x.id === id) g = x; });
        if (g && !window.confirm("Delete the goal “" + g.name + "”?")) return;
        state.goals = state.goals.filter(function (x) { return x.id !== id; });
        save();
        route();
      });
    });
    var form = $("#goalForm");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      state.goals.push({
        id: uid("g"), name: fd.get("name").trim(),
        target: Math.round(Number(fd.get("target")) * 100) / 100,
        saved: 0, deadline: fd.get("deadline"), note: (fd.get("note") || "").trim()
      });
      save();
      route();
    });
  }

  function wireSettings() {
    var form = $("#settingsForm");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      state.household.name = fd.get("name").trim() || state.household.name;
      state.household.members = fd.get("members").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      state.household.monthIncomeTarget = Math.max(0, Math.round(Number(fd.get("target")) || 0));
      save();
      var note = $("#settingsSaved");
      if (note) note.hidden = false;
      route();
    });
    var ex = $("#exportBtn");
    if (ex) ex.addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "homeledger-data.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    var rs = $("#resetBtn");
    if (rs) rs.addEventListener("click", function () {
      if (!window.confirm("Reset to the sample data? Your current transactions, budgets and goals will be replaced.")) return;
      var seed = clone(window.HOMELEDGER_SEED);
      seed.ui = { month: "2026-11", txFilter: { type: "all", category: "all", search: "" } };
      state = seed;
      save();
      route();
    });
    var cl = $("#clearBtn");
    if (cl) cl.addEventListener("click", function () {
      if (!window.confirm("Delete ALL data? This cannot be undone.")) return;
      state = {
        household: { name: "My Household", members: [], currency: "USD", monthIncomeTarget: 0, started: "2026-11-26" },
        categories: clone(window.HOMELEDGER_SEED.categories),
        budgets: {}, goals: [], transactions: [],
        ui: { month: "2026-11", txFilter: { type: "all", category: "all", search: "" } }
      };
      save();
      route();
    });
  }

  // ---------- router ----------
  function render(html) {
    var app = $("#app");
    app.innerHTML = html;
    var footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = "<p>HomeLedger — a household budget for " + esc(state.household.name) +
      ". Data stays in your browser. <a href=\"#/settings\">Settings &amp; data</a></p>";
    app.appendChild(footer);
    wireMonthSelect();
    window.scrollTo(0, 0);
  }

  function route() {
    var hash = location.hash || "#/";
    if (hash === "#/" || hash === "#") viewDashboard();
    else if (hash.indexOf("#/transactions") === 0) viewTransactions();
    else if (hash.indexOf("#/budgets") === 0) viewBudgets();
    else if (hash.indexOf("#/goals") === 0) viewGoals();
    else if (hash.indexOf("#/reports") === 0) viewReports();
    else if (hash.indexOf("#/settings") === 0) viewSettings();
    else viewDashboard();
  }

  window.addEventListener("hashchange", route);
  document.addEventListener("DOMContentLoaded", route);
  if (document.readyState !== "loading") route();
})();
