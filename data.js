// Paisa — seed data
// Family of 4 managing INR budget. Numbers calibrated to feel real.

window.PAISA = (() => {
  // ── Categories ──────────────────────────────────────────────────────
  const CATEGORIES = [
    { id: 'groceries', name: 'Groceries', em: '🥬', tint: 'mint',   budget: 18000 },
    { id: 'petrol',    name: 'Petrol',    em: '⛽', tint: 'peach',  budget: 10000 },
    { id: 'utilities', name: 'Utilities', em: '💡', tint: 'yellow', budget: 6500  },
    { id: 'education', name: 'Education', em: '📚', tint: 'sky',    budget: 8500  },
    { id: 'dining',    name: 'Dining',    em: '🍽️', tint: 'pink',   budget: 4500  },
    { id: 'health',    name: 'Health',    em: '💊', tint: 'mint',   budget: 3500  },
    { id: 'kids',      name: 'Kids',      em: '🧸', tint: 'pink',   budget: 5000  },
    { id: 'maid',      name: 'Help & Maid', em: '🧹', tint: 'sky', budget: 4500 },
    { id: 'entertainment', name: 'Entertainment', em: '🎬', tint: 'purple', budget: 2500 },
    { id: 'household', name: 'Household', em: '🏠', tint: 'yellow', budget: 4000  },
    { id: 'travel',    name: 'Travel',    em: '✈️', tint: 'sky',    budget: 3000 },
    { id: 'gifts',     name: 'Gifts',     em: '🎁', tint: 'pink',   budget: 1500 },
  ];

  const catBy = id => CATEGORIES.find(c => c.id === id);

  // ── Transactions (May 2026, current month) ──────────────────────────
  // Hand-curated to feel like a family's month. Amounts in INR.
  const TX = [
    { id: 1,  date: '2026-05-10', cat: 'groceries', name: 'BigBasket weekly haul',   amt: 3240, by: 'Yogesh' },
    { id: 2,  date: '2026-05-10', cat: 'petrol',    name: 'HP Petrol — Amaze',       amt: 2500, by: 'Yogesh' },
    { id: 3,  date: '2026-05-09', cat: 'dining',    name: 'Saturday at Mainland China', amt: 1840, by: 'Yogesh' },
    { id: 4,  date: '2026-05-08', cat: 'kids',      name: 'Shubham — cricket kit',   amt: 2199, by: 'Yogesh' },
    { id: 5,  date: '2026-05-08', cat: 'utilities', name: 'BESCOM electricity',      amt: 2870, by: 'Yogesh' },
    { id: 6,  date: '2026-05-07', cat: 'groceries', name: 'Nature\'s Basket fruits', amt: 940,  by: 'Ma' },
    { id: 7,  date: '2026-05-06', cat: 'education', name: 'Muskan — art class',     amt: 1500, by: 'Yogesh' },
    { id: 8,  date: '2026-05-06', cat: 'health',    name: 'Apollo Pharmacy — Papa', amt: 612,  by: 'Yogesh' },
    { id: 9,  date: '2026-05-05', cat: 'maid',      name: 'Lakshmi — May salary',    amt: 4500, by: 'Yogesh' },
    { id: 10, date: '2026-05-05', cat: 'entertainment', name: 'BookMyShow — family movie', amt: 1280, by: 'Yogesh' },
    { id: 11, date: '2026-05-04', cat: 'utilities', name: 'Airfiber broadband',      amt: 999,  by: 'Yogesh' },
    { id: 12, date: '2026-05-04', cat: 'dining',    name: 'Swiggy — biryani night',  amt: 720,  by: 'Shubham' },
    { id: 13, date: '2026-05-03', cat: 'petrol',    name: 'Shell Petrol — Activa',   amt: 480,  by: 'Yogesh' },
    { id: 14, date: '2026-05-03', cat: 'groceries', name: 'Reliance Fresh',          amt: 1820, by: 'Ma' },
    { id: 15, date: '2026-05-02', cat: 'household', name: 'Asian Paints — touch up', amt: 1450, by: 'Yogesh' },
    { id: 16, date: '2026-05-02', cat: 'kids',      name: 'Muskan — birthday gift',  amt: 850,  by: 'Yogesh' },
    { id: 17, date: '2026-05-01', cat: 'utilities', name: 'JioFi recharge',          amt: 599,  by: 'Yogesh' },
    { id: 18, date: '2026-05-01', cat: 'education', name: "Shubham — Byju's plan",   amt: 2400, by: 'Yogesh' },
    { id: 19, date: '2026-04-30', cat: 'petrol',    name: 'IOCL — Amaze',            amt: 2600, by: 'Yogesh' },
    { id: 20, date: '2026-04-30', cat: 'groceries', name: 'DMart monthly',           amt: 4280, by: 'Ma' },
    { id: 21, date: '2026-04-29', cat: 'travel',    name: 'IRCTC — Haridwar tickets', amt: 2100, by: 'Yogesh' },
    { id: 22, date: '2026-04-28', cat: 'dining',    name: 'Sunday brunch — Truffles',amt: 2100, by: 'Yogesh' },
    { id: 23, date: '2026-04-27', cat: 'health',    name: 'Dr. Mehta — Ma consult',   amt: 800,  by: 'Yogesh' },
    { id: 24, date: '2026-04-26', cat: 'gifts',     name: "Ma's birthday gift",       amt: 4500, by: 'Yogesh' },
    { id: 25, date: '2026-04-25', cat: 'utilities', name: 'Gas cylinder refill',     amt: 1110, by: 'Yogesh' },
  ];

  // ── EMIs ────────────────────────────────────────────────────────────
  // Car loan calibrated to monthly ₹15,884 (principal 7.5L, 10% pa, 60mo)
  const EMIS = [
    {
      id: 'car',
      name: 'Honda Amaze car loan',
      lender: 'HDFC Bank',
      icon: '🚗',
      monthly: 15884,
      principal: 750000,
      ratePct: 10.0,
      tenureMonths: 60,
      paidMonths: 26,
      startDate: '2024-03-05',
      nextDue: '2026-05-15',
    },
    {
      id: 'home',
      name: 'Home renovation loan',
      lender: 'ICICI Bank',
      icon: '🏠',
      monthly: 8420,
      principal: 350000,
      ratePct: 11.5,
      tenureMonths: 48,
      paidMonths: 18,
      startDate: '2024-11-10',
      nextDue: '2026-05-10',
    },
  ];

  // ── Savings goals ───────────────────────────────────────────────────
  // SIP @ ₹1000/mo since Jan 2020 (76 months through May 2026) at 25% pa → ~₹1.86L each
  // SIP FV formula: FV = P × [((1+r)^n − 1) / r] × (1+r) with r = 0.25/12, n = 76
  const SAVINGS = [
    {
      id: 'maa',
      name: "Maa's care fund",
      icon: '🌸',
      tint: 'pink',
      type: 'SIP',
      monthly: 1000,
      since: '2020-01-01',
      assumedReturn: 0.25,
      invested: 76000,
      current: 185860,
      target: 500000,
      note: 'For Maa — long-horizon equity SIP',
    },
    {
      id: 'papa',
      name: "Papa's care fund",
      icon: '🍵',
      tint: 'mint',
      type: 'SIP',
      monthly: 1000,
      since: '2020-01-01',
      assumedReturn: 0.25,
      invested: 76000,
      current: 185860,
      target: 500000,
      note: 'For Papa — long-horizon equity SIP',
    },
    {
      id: 'edu',
      name: "Shubham & Muskan — Education",
      icon: '🎓',
      tint: 'sky',
      type: 'SIP',
      monthly: 5000,
      since: '2023-04-01',
      assumedReturn: 0.12,
      invested: 190000,
      current: 232500,
      target: 1500000,
      note: 'Index fund + ELSS blend',
    },
    {
      id: 'vacation',
      name: 'Family vacation — Goa',
      icon: '🏝️',
      tint: 'yellow',
      type: 'RD',
      monthly: 3500,
      since: '2026-01-01',
      assumedReturn: 0.065,
      invested: 17500,
      current: 17820,
      target: 75000,
      note: 'Recurring deposit, target Dec 2026',
    },
  ];

  // ── Notifications ───────────────────────────────────────────────────
  const NOTIFS = [
    { id: 1, kind: 'due',   em: '⏰', text: 'Car EMI ₹15,884 due in 4 days', when: 'May 15' },
    { id: 2, kind: 'warn',  em: '⚠️',  text: "Dining at 41% of budget — slow down on weekends", when: '2h ago' },
    { id: 3, kind: 'good',  em: '🎉', text: "Maa's fund crossed ₹1.85L — great work!", when: 'yesterday' },
    { id: 4, kind: 'tip',   em: '💡', text: 'Switch ₹500/wk from Dining → Vacation goal?', when: '3 days' },
  ];

  // ── Family ──────────────────────────────────────────────────────────
  const FAMILY = [
    { id: 'yogesh',  name: 'Yogesh',  role: 'You — sole earner', color: '#6B4EE6' },
    { id: 'ma',      name: 'Ma',      role: 'Mother',            color: '#E26B9C' },
    { id: 'papa',    name: 'Papa',    role: 'Father',            color: '#3A8DC4' },
    { id: 'shubham', name: 'Shubham', role: 'Brother',           color: '#5FBF89' },
    { id: 'muskan',  name: 'Muskan',  role: 'Sister',            color: '#D6A21A' },
  ];

  // ── Monthly trend (₹k spent, last 6 months) ─────────────────────────
  const MONTHLY = [
    { m: 'Dec',  v: 58.4 },
    { m: 'Jan',  v: 62.1 },
    { m: 'Feb',  v: 55.8 },
    { m: 'Mar',  v: 67.3 },
    { m: 'Apr',  v: 71.0 },
    { m: 'May',  v: 48.9 }, // partial month so far
  ];

  // ── Income / inflows ────────────────────────────────────────────────
  const INCOME_SOURCES = [
    { id: 'salary_yogesh', name: 'Yogesh — Salary',  em: '💼', tint: 'purple', kind: 'salary',    person: 'Yogesh', monthly: 257000, dayOfMonth: 1,  active: true, since: '2025-04-01' },
    { id: 'rent_flat',     name: 'Rental — HSR flat', em: '🏠', tint: 'mint',   kind: 'rental',   person: 'Yogesh', monthly: 28000,  dayOfMonth: 5,  active: true },
    { id: 'freelance',     name: 'Yogesh — Side gigs', em: '🎨', tint: 'sky',   kind: 'freelance', person: 'Yogesh', monthly: 18000, dayOfMonth: null, active: true },
    { id: 'dividends',     name: 'Mutual fund dividends', em: '📈', tint: 'yellow', kind: 'investment', person: 'Yogesh', monthly: 4200, dayOfMonth: null, active: true },
  ];

  const INCOME_TX = [
    { id: 'i1',  date: '2026-05-01', src: 'salary_yogesh', amt: 257000, note: 'May salary credit' },
    { id: 'i3',  date: '2026-05-05', src: 'rent_flat',     amt: 28000,  note: 'Tenant — May rent' },
    { id: 'i4',  date: '2026-05-08', src: 'freelance',     amt: 22000,  note: 'Logo project — final invoice' },
    { id: 'i5',  date: '2026-04-30', src: 'dividends',     amt: 4180,   note: 'Q1 dividends — Parag Parikh Flexi Cap' },
    { id: 'i6',  date: '2026-04-05', src: 'rent_flat',     amt: 28000,  note: 'Tenant — Apr rent' },
    { id: 'i7',  date: '2026-04-01', src: 'salary_yogesh', amt: 257000, note: 'April salary' },
    { id: 'i9',  date: '2026-04-18', src: 'freelance',     amt: 14000,  note: 'Brand consult — half payment' },
  ];

  // ── Recurring bills (auto-detected & rule-tagged) ───────────────────
  const RECURRING = [
    { id: 'r1', merchant: 'BESCOM',         label: 'Electricity',  amt: 2870, cat: 'utilities', cadence: 'monthly', nextDue: '2026-06-08', confidence: 0.98, last: '2026-05-08' },
    { id: 'r2', merchant: 'JioFi',          label: 'Mobile + data', amt: 599,  cat: 'utilities', cadence: 'monthly', nextDue: '2026-06-01', confidence: 0.99, last: '2026-05-01' },
    { id: 'r3', merchant: 'Airtel Fiber',   label: 'Broadband',    amt: 999,  cat: 'utilities', cadence: 'monthly', nextDue: '2026-06-04', confidence: 0.97, last: '2026-05-04' },
    { id: 'r4', merchant: 'Byju\'s',        label: 'Shubham coaching', amt: 2400, cat: 'education', cadence: 'monthly', nextDue: '2026-06-01', confidence: 0.95, last: '2026-05-01' },
    { id: 'r5', merchant: 'Netflix',        label: 'Streaming',    amt: 649,  cat: 'entertainment', cadence: 'monthly', nextDue: '2026-05-22', confidence: 0.99, last: '2026-04-22' },
    { id: 'r6', merchant: 'Lakshmi (maid)', label: 'Help salary',  amt: 4500, cat: 'maid', cadence: 'monthly', nextDue: '2026-06-05', confidence: 0.92, last: '2026-05-05' },
    { id: 'r7', merchant: 'Spotify Family', label: 'Music',        amt: 199,  cat: 'entertainment', cadence: 'monthly', nextDue: '2026-05-18', confidence: 0.99, last: '2026-04-18' },
    { id: 'r8', merchant: 'Indane gas',     label: 'LPG refill',   amt: 1110, cat: 'utilities', cadence: '~45 days', nextDue: '2026-06-08', confidence: 0.82, last: '2026-04-25' },
  ];

  // ── Recurring duplicates the detector flagged for review ────────────
  // Pairs of suspected dupes: same merchant/cadence with slight name drift,
  // OR a legacy entry that's been superseded by a new card-on-file.
  const RECURRING_DUPES = [
    {
      id: 'd1',
      reason: 'Same merchant, two cadences detected',
      a: { merchant: 'Airtel Fiber',       label: 'Broadband',     amt: 999,  cadence: 'monthly',   last: '2026-05-04', confidence: 0.97 },
      b: { merchant: 'AIRTEL BROADBAND',   label: 'Broadband bill', amt: 999, cadence: 'monthly',   last: '2026-04-04', confidence: 0.81 },
      hint: 'Likely a name drift after Airtel renamed the autopay mandate in March.',
    },
    {
      id: 'd2',
      reason: 'Possible legacy subscription',
      a: { merchant: 'Netflix',            label: 'Streaming',     amt: 649,  cadence: 'monthly',   last: '2026-04-22', confidence: 0.99 },
      b: { merchant: 'Netflix India',      label: 'Streaming (old)', amt: 499, cadence: 'monthly', last: '2025-11-22', confidence: 0.62 },
      hint: 'Old plan stopped charging in Nov — safe to remove from active list.',
    },
    {
      id: 'd3',
      reason: 'Two phone plans on the same line',
      a: { merchant: 'JioFi',              label: 'Mobile + data', amt: 599,  cadence: 'monthly',   last: '2026-05-01', confidence: 0.99 },
      b: { merchant: 'Jio Prepaid',        label: 'Mobile recharge', amt: 399, cadence: 'monthly', last: '2026-05-02', confidence: 0.74 },
      hint: 'Different numbers? Keep both. Same number? Cancel one.',
    },
  ];

  // ── Auto-categorize rules (merchant substring → category) ───────────
  const RULES = [
    { id: 'ru1', match: 'BESCOM',       cat: 'utilities',     hits: 14 },
    { id: 'ru2', match: 'JioFi',        cat: 'utilities',     hits: 12 },
    { id: 'ru3', match: 'Airtel',       cat: 'utilities',     hits: 11 },
    { id: 'ru4', match: 'HP Petrol',    cat: 'petrol',        hits: 22 },
    { id: 'ru5', match: 'Shell',        cat: 'petrol',        hits: 9  },
    { id: 'ru6', match: 'IOCL',         cat: 'petrol',        hits: 14 },
    { id: 'ru7', match: 'BigBasket',    cat: 'groceries',     hits: 41 },
    { id: 'ru8', match: 'DMart',        cat: 'groceries',     hits: 18 },
    { id: 'ru9', match: 'Swiggy',       cat: 'dining',        hits: 26 },
    { id: 'ru10', match: 'Zomato',      cat: 'dining',        hits: 19 },
    { id: 'ru11', match: 'BookMyShow',  cat: 'entertainment', hits: 7  },
    { id: 'ru12', match: 'Netflix',     cat: 'entertainment', hits: 12 },
    { id: 'ru13', match: 'Apollo',      cat: 'health',        hits: 8  },
    { id: 'ru14', match: "Byju",        cat: 'education',     hits: 12 },
    { id: 'ru15', match: 'Lakshmi',     cat: 'maid',          hits: 12 },
  ];

  // ── A simulated bank statement (HDFC May 1–11 — partial) ─────────────
  // This is what we "pretend" to extract from an uploaded PDF/Excel.
  const IMPORTABLE = [
    { date: '2026-05-11', desc: 'UPI/Q12345/HP Petrol Pump',    amt: 2200, type: 'debit'  },
    { date: '2026-05-11', desc: 'NEFT/Tenant ANIL/Rent May',    amt: 28000, type: 'credit' },
    { date: '2026-05-10', desc: 'POS/SWIGGY*BIRYANI',           amt: 540,  type: 'debit'  },
    { date: '2026-05-09', desc: 'UPI/BigBasket Order',          amt: 1280, type: 'debit'  },
    { date: '2026-05-09', desc: 'AUTOPAY/Netflix Subscription', amt: 649,  type: 'debit'  },
    { date: '2026-05-08', desc: 'IMPS/Lakshmi Helper',          amt: 4500, type: 'debit'  },
    { date: '2026-05-07', desc: 'POS/Apollo Pharmacy',          amt: 412,  type: 'debit'  },
    { date: '2026-05-06', desc: 'UPI/Zomato Pro Membership',    amt: 299,  type: 'debit'  },
    { date: '2026-05-05', desc: 'NEFT/ACME Design Ltd/INV-082', amt: 22000, type: 'credit' },
    { date: '2026-05-04', desc: 'POS/DMart',                    amt: 2840, type: 'debit'  },
    { date: '2026-05-03', desc: 'UPI/Spotify Family Plan',      amt: 199,  type: 'debit'  },
    { date: '2026-05-02', desc: 'AUTOPAY/Airtel Fiber Bill',    amt: 999,  type: 'debit'  },
  ];

  return { CATEGORIES, catBy, TX, EMIS, SAVINGS, NOTIFS, FAMILY, MONTHLY, INCOME_SOURCES, INCOME_TX, RECURRING, RECURRING_DUPES, RULES, IMPORTABLE };
})();

// ── Helpers exposed globally ──────────────────────────────────────────
window.fmtINR = (n, opts = {}) => {
  const { compact = false, signed = false } = opts;
  const sign = signed && n > 0 ? '+' : '';
  if (compact) {
    if (n >= 10000000) return sign + '₹' + (n / 10000000).toFixed(2) + 'Cr';
    if (n >= 100000)   return sign + '₹' + (n / 100000).toFixed(2) + 'L';
    if (n >= 1000)     return sign + '₹' + (n / 1000).toFixed(1) + 'k';
    return sign + '₹' + Math.round(n);
  }
  // Indian comma grouping
  const s = Math.abs(Math.round(n)).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return sign + (n < 0 ? '-' : '') + '₹' + grouped;
};

window.fmtDate = (iso) => {
  const d = new Date(iso);
  const today = new Date('2026-05-11');
  const diff = Math.round((today - d) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return diff + 'd ago';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
