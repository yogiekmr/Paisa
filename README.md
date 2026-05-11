# Paisa — Family Budget Planner

A single-earner household budget dashboard built for **Test User**'s family (Ma, Papa, Brother, Sister). Tracks expenses, EMIs, SIPs & FDs, savings goals, recurring bills, and multiple income streams — all in INR (₹).

> Static React prototype. No build step, no server. Drop the folder on any web server (or open `index.html`) and it runs.

---

## ✨ Features

- **Dashboard** — KPIs, spending trend, category donut, recent transactions, budget pulse, savings progress, alerts
- **Expenses** — searchable/filterable ledger, "paid by" family attribution, Add Expense modal
- **Income** — multiple streams (salary, rental, freelance, dividends), recent inflows, composition breakdown
- **Forecast** — 3-month projection with **Lean / Base / Ambitious** scenarios + per-stream contribution
- **Recurring bills** — auto-detected subscriptions with confidence, next-due, pause controls
- **Duplicate detection** — side-by-side "Possible duplicates" cards with **Merge / Keep A / Keep B / Skip**
- **Import statement** — drop PDF/XLSX/CSV → auto-categorize → review → commit
- **EMIs** — home loan, car loan, personal loan; amortization + EMI calculator
- **Savings** — goals (vacation, emergency, Ma's & Papa's care funds), SIP/FD tracking
- **Budget** — monthly envelopes per category with progress bars
- **Tweaks panel** — palette, layout, chart style, density (live, persisted)
- **Storage** — auto-saves to `localStorage` + optional **Supabase** cloud sync

---

## 🚀 Quick start (local)

No build tools required.

```bash
# Option A — Python
python3 -m http.server 8000

# Option B — Node
npx serve .

# Option C — VS Code
# Install "Live Server" extension → right-click index.html → "Open with Live Server"
```

Then open <http://localhost:8000>.

> Opening `index.html` directly via `file://` works in most browsers but some block `fetch` of local `.jsx` files. A local server is safer.

---

## 📂 Project structure

```
.
├── index.html          # Entry — loads React/Babel + all modules, defines <App/>
├── styles.css          # Design tokens + component styles
├── data.js             # Seed data: transactions, EMIs, savings, family, recurring, rules
├── ui.jsx              # Shared icons, avatars, toasts
├── charts.jsx          # SVG charts (trend, donut, sparkline)
├── dashboard.jsx       # Dashboard page
├── expenses.jsx        # Expenses page + Add Expense modal
├── income.jsx          # Income, Forecast, Recurring, Duplicates, Import-statement
├── budget.jsx          # Budget page
├── savings.jsx         # Savings goals page
├── emis.jsx            # EMIs page + calculator
├── storage.jsx         # localStorage + Supabase sync + Sync panel
├── tweaks-panel.jsx    # Tweaks shell (palette/layout/density)
└── README.md
```

---

## 💾 Data persistence

### Local (always on)

Every change — add expense, edit budget, contribute to a goal, import, resolve a duplicate — writes through to `localStorage` immediately under the key `paisa-state-v1`. Refresh-safe.

### Supabase (optional)

1. Create a free project at <https://supabase.com>.
2. In the SQL editor, paste the schema from **Data & sync → First-time setup → Show SQL** and run it. This creates four tables and opens RLS policies for the `anon` role.
3. In the app, go to **Data & sync**, paste the project URL + anon key, click **Test connection**, then **Push all to cloud**.

Keys are stored only in your browser (`localStorage`), never sent to any third party.

> ⚠️ The provided RLS policies are open (`anon` can do anything). Fine for a private personal prototype. For real multi-user use, add Supabase Auth and scope policies to `auth.uid()`.

#### Schema

```sql
create table if not exists transactions (
  id text primary key, date date not null, cat text, name text,
  amt numeric, "by" text
);
create table if not exists incomes (
  id text primary key, date date not null, src text, amt numeric, note text
);
create table if not exists savings (
  id text primary key, name text, icon text, tint text, type text,
  monthly numeric, since date, "assumedReturn" numeric, invested numeric,
  current numeric, target numeric, note text
);
create table if not exists budgets (
  category text primary key, amount numeric
);

alter table transactions enable row level security;
alter table incomes      enable row level security;
alter table savings      enable row level security;
alter table budgets      enable row level security;

create policy "anon all" on transactions for all to anon using (true) with check (true);
create policy "anon all" on incomes      for all to anon using (true) with check (true);
create policy "anon all" on savings      for all to anon using (true) with check (true);
create policy "anon all" on budgets      for all to anon using (true) with check (true);
```

---

## 🎨 Tweaks

Toggle the **Tweaks** button in the toolbar to live-edit:

- **Accent palette** — 5 curated palettes
- **Dashboard layout** — Split / Focus / Stacked
- **Chart style** — Bar / Line / Donut
- **Density** — Cozy / Compact

Selections persist in `localStorage`.

---

## 🛠️ Tech stack

- **React 18.3.1** (UMD)
- **Babel Standalone 7.29.0** (in-browser JSX transpilation)
- **Bricolage Grotesque** + **JetBrains Mono** (Google Fonts)
- Inline SVG icons & charts (no icon CDN)
- `fetch` against Supabase PostgREST (no SDK)

---

## 🗺️ Roadmap

- [ ] Pull-from-cloud (currently push-only)
- [ ] Supabase Auth with per-user RLS
- [ ] Real PDF/XLSX parsing (currently a polished simulation)
- [ ] Rule creation from a single transaction
- [ ] Income forecast: confidence band + manual override per month
- [ ] Mobile responsive layout

---

## 📄 License

MIT — do whatever, no warranty.
