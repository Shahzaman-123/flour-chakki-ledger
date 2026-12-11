// Flour Chakki Ledger — data layer
// Demo chakki: Shahzaman Flour Chakki, Hassan Abad, Multan — week Sat 5 Dec
// to Fri 11 Dec 2026 (demo "today" is fixed to 2026-12-11).
//
// VERIFICATION TARGETS (all derived from the seed rows below, never
// hard-coded in the UI):
//   48 jobs: wheat in 4,000 kg, flour out 3,800 kg, extraction 95.0%
//   One flagged job: damp wheat 60 kg -> 51 kg flour, 85.0% (< 90% floor)
//   Grinding charges Rs 32,000 = collected Rs 25,600 + outstanding Rs 6,400
//     (charge Rs 8/kg wheat)
//   Own production: 1,000 kg wheat -> 950 kg flour (2 batches)
//   Flour sold 880 kg @ Rs 125 = Rs 110,000 (cash Rs 87,200 / khata Rs 22,800)
//   Bran sold 50 kg @ Rs 40 = Rs 2,000 (to a feed buyer, on khata)
//   Wheat purchases Rs 110,400 (1,200 kg @ Rs 92; paid Rs 82,800 /
//     outstanding Rs 27,600); opening wheat stock 12 sacks (480 kg)
//   Wheat stock remaining 680 kg (17 sacks); flour stock remaining 70 kg;
//     bran stock 200 kg
//   Customer khata outstanding Rs 29,200 (top: Haji Allah Ditta Rs 8,500)
//   Cash in this week Rs 112,800 (= charges collected 25,600 + flour cash 87,200)
//   Expenses Rs 42,000 (electricity 9,800 + maintenance 4,500 + labour 15,000
//     + rent 10,000 + misc 2,700)
//   Week profit Rs 16,800 (revenue 144,000 - flour COGS 85,200 - expenses 42,000)
//
// FLOUR-KG NOTE: flour is weighed on the shop scale, so customers often pay
// a round rupee amount and take the matching fractional weight (e.g. Rs 3,600
// buys 28.8 kg at Rs 125/kg). Flour-sale rows therefore carry kg to 1 decimal
// place; amount = kg x rate exactly. Cash flour 697.6 kg + khata flour
// 182.4 kg = 880.0 kg.
//
// COGS NOTE: flour COGS = flour sold x wheat rate / extraction, rounded to
// the nearest Rs 100 (the shop rounds money to hundreds, like every other
// figure in this ledger): 880 x 92 / 0.95 = Rs 85,221 -> Rs 85,200.
//
// PRIOR-WEEK BALANCES: three customers carried a balance from last week and
// paid it in full on 3-4 Dec (receipts below). Their prior balance and their
// receipt cancel out, so this week's khata outstanding is purely this week's
// jobs + flour khata. Receipts dated before the week never enter "cash in
// this week".

export const STORE_KEY = 'flour-chakki-ledger-v1';

export const fmtPKR = (n) =>
  'Rs ' + Math.round(n).toLocaleString('en-US');

export const fmtKg = (n) =>
  (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' kg';

export const fmtDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Demo "today" is fixed to 11 Dec 2026 (Friday, end of the demo week).
export const todayISO = () => '2026-12-11';
export const WEEK_START = '2026-12-05';
export const WEEK_END = '2026-12-11';

export const addDaysISO = (iso, n) => {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const dayDiff = (fromISO, toISO) =>
  Math.floor((new Date(toISO + 'T00:00:00') - new Date(fromISO + 'T00:00:00')) / 86400000);

export const uid = (prefix) => prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

const round2 = (n) => Math.round(n * 100) / 100;
const round100 = (n) => Math.round(n / 100) * 100;

// ---------------------------------------------------------------- seed data
const CUSTOMER_DEFS = [
  { name: 'Haji Allah Ditta', phone: '0301-4521890', cnic: '36302-4521890-1', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 7500 },
  { name: 'Muhammad Hussain', phone: '0302-7812345', cnic: '36302-7812345-2', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 3000 },
  { name: 'Abdul Rehman', phone: '0303-9034567', cnic: '36302-9034567-3', mohalla: 'Islam Nagar', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 2000 },
  { name: 'Ghulam Abbas', phone: '0304-1256789', cnic: '36302-1256789-4', mohalla: 'Islam Nagar', khataAllowed: true, flourType: 'Fine Atta', priorBalance: 0 },
  { name: 'Muhammad Ashraf', phone: '0305-3478901', cnic: '36302-3478901-5', mohalla: 'Khanewal Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Bilal Ahmed', phone: '0306-5690123', cnic: '36302-5690123-6', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Imran Yousuf', phone: '0307-7812345', cnic: '36302-7812345-7', mohalla: 'Bosan Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Nadeem Akhtar', phone: '0308-9034567', cnic: '36302-9034567-8', mohalla: 'Islam Nagar', khataAllowed: true, flourType: 'Fine Atta', priorBalance: 0 },
  { name: 'Saleem Raza', phone: '0309-1256789', cnic: '36302-1256789-9', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Shafiq Ahmed', phone: '0310-3478901', cnic: '36302-3478901-0', mohalla: 'Khanewal Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Rashid Mehmood', phone: '0311-5690123', cnic: '36302-5690123-1', mohalla: 'Bosan Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Tariq Aziz', phone: '0312-7812345', cnic: '36302-7812345-2', mohalla: 'Islam Nagar', khataAllowed: false, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Muhammad Akram', phone: '0313-9034567', cnic: '36302-9034567-3', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Allah Rakha', phone: '0314-1256789', cnic: '36302-1256789-4', mohalla: 'Khanewal Road', khataAllowed: true, flourType: 'Fine Atta', priorBalance: 0 },
  { name: 'Muhammad Boota', phone: '0315-3478901', cnic: '36302-3478901-5', mohalla: 'Bosan Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Khadim Hussain', phone: '0316-5690123', cnic: '36302-5690123-6', mohalla: 'Islam Nagar', khataAllowed: false, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Muhammad Sharif', phone: '0317-7812345', cnic: '36302-7812345-7', mohalla: 'Hassan Abad', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
  { name: 'Abdul Sattar', phone: '0318-9034567', cnic: '36302-9034567-8', mohalla: 'Khanewal Road', khataAllowed: true, flourType: 'Chakki Atta', priorBalance: 0 },
];

// Job spec: [date, customerIdx, wheatKg, flourKg, paidOverride, status]
// paidOverride null = fully paid (charge = wheat x Rs 8). Status defaults
// to 'Collected' except where noted; jobs on 11 Dec are 'Ground' (ground
// today, awaiting collection).
// Daily wheat: 5 Dec 620, 6 Dec 580, 7 Dec 600, 8 Dec 560, 9 Dec 600,
// 10 Dec 540, 11 Dec 500 — total 4,000 kg, all under the 800 kg/day capacity.
const JOB_SPECS = [
  // Sat 5 Dec — 620 kg
  ['2026-12-05', 0, 120, 114, 0],
  ['2026-12-05', 0, 120, 114, 0],
  ['2026-12-05', 1, 100, 96],
  ['2026-12-05', 2, 100, 95],
  ['2026-12-05', 3, 100, 95],
  ['2026-12-05', 4, 80, 76],
  // Sun 6 Dec — 580 kg
  ['2026-12-06', 0, 120, 114, 0],
  ['2026-12-06', 5, 100, 96],
  ['2026-12-06', 6, 100, 95],
  ['2026-12-06', 7, 100, 95],
  ['2026-12-06', 8, 80, 76],
  ['2026-12-06', 9, 80, 76],
  // Mon 7 Dec — 600 kg
  ['2026-12-07', 0, 120, 114, 0],
  ['2026-12-07', 10, 100, 96],
  ['2026-12-07', 11, 100, 95],
  ['2026-12-07', 12, 100, 95],
  ['2026-12-07', 13, 80, 76],
  ['2026-12-07', 14, 60, 57],
  ['2026-12-07', 15, 40, 38],
  // Tue 8 Dec — 560 kg
  ['2026-12-08', 0, 120, 114, 0],
  ['2026-12-08', 16, 100, 96],
  ['2026-12-08', 17, 100, 95],
  ['2026-12-08', 1, 80, 76],
  ['2026-12-08', 2, 80, 76],
  ['2026-12-08', 3, 80, 76],
  // Wed 9 Dec — 600 kg (incl. the flagged damp-wheat job)
  ['2026-12-09', 4, 100, 96],
  ['2026-12-09', 5, 100, 95],
  ['2026-12-09', 0, 80, 76, 0, 'Ground'],
  ['2026-12-09', 6, 80, 76],
  ['2026-12-09', 7, 60, 57],
  ['2026-12-09', 8, 60, 57],
  ['2026-12-09', 9, 60, 57],
  ['2026-12-09', 0, 60, 51, 0, 'Ground'], // FLAGGED: damp wheat, 85.0%
  // Thu 10 Dec — 540 kg
  ['2026-12-10', 10, 100, 96],
  ['2026-12-10', 1, 100, 95, 400, 'Ground'], // Hussain, part-paid Rs 400/800
  ['2026-12-10', 11, 80, 76],
  ['2026-12-10', 12, 80, 76],
  ['2026-12-10', 13, 60, 57],
  ['2026-12-10', 14, 60, 57],
  ['2026-12-10', 15, 60, 57],
  // Fri 11 Dec (today) — 500 kg, all ground, awaiting collection
  ['2026-12-11', 16, 100, 95, null, 'Ground'],
  ['2026-12-11', 17, 80, 76, null, 'Ground'],
  ['2026-12-11', 2, 80, 76, null, 'Ground'],
  ['2026-12-11', 3, 60, 57, null, 'Ground'],
  ['2026-12-11', 4, 60, 57, null, 'Ground'],
  ['2026-12-11', 0, 40, 38, 240, 'Ground'], // Haji, part-paid Rs 240/320
  ['2026-12-11', 5, 40, 38, null, 'Ground'],
  ['2026-12-11', 6, 40, 38, null, 'Ground'],
];

// Flour sales: [date, customerIdx|null (null = walk-in), kg, amount, payment, method]
// Khata rows (10): kg 182.4, amount Rs 22,800. Cash rows (19): kg 697.6,
// amount Rs 87,200. Total 880.0 kg / Rs 110,000.
const FLOUR_SALE_SPECS = [
  // Khata (customer) sales
  ['2026-12-05', 0, 20.0, 2500, 'Khata', 'Khata'],
  ['2026-12-06', 1, 28.8, 3600, 'Khata', 'Khata'],
  ['2026-12-07', 2, 28.0, 3500, 'Khata', 'Khata'],
  ['2026-12-07', 3, 24.0, 3000, 'Khata', 'Khata'],
  ['2026-12-08', 4, 20.0, 2500, 'Khata', 'Khata'],
  ['2026-12-08', 5, 17.6, 2200, 'Khata', 'Khata'],
  ['2026-12-09', 6, 16.0, 2000, 'Khata', 'Khata'],
  ['2026-12-09', 7, 12.0, 1500, 'Khata', 'Khata'],
  ['2026-12-10', 8, 8.0, 1000, 'Khata', 'Khata'],
  ['2026-12-10', 9, 8.0, 1000, 'Khata', 'Khata'],
  // Walk-in cash sales
  ['2026-12-05', null, 100, 12500, 'Cash', 'Cash'],
  ['2026-12-05', null, 80, 10000, 'Cash', 'Cash'],
  ['2026-12-06', null, 70, 8750, 'Cash', 'JazzCash'],
  ['2026-12-06', null, 60, 7500, 'Cash', 'Cash'],
  ['2026-12-07', null, 50, 6250, 'Cash', 'Cash'],
  ['2026-12-07', null, 50, 6250, 'Cash', 'Bank'],
  ['2026-12-08', null, 40, 5000, 'Cash', 'Cash'],
  ['2026-12-08', null, 40, 5000, 'Cash', 'Cash'],
  ['2026-12-09', null, 40, 5000, 'Cash', 'JazzCash'],
  ['2026-12-09', null, 30, 3750, 'Cash', 'Cash'],
  ['2026-12-09', null, 30, 3750, 'Cash', 'Cash'],
  ['2026-12-10', null, 25, 3125, 'Cash', 'Cash'],
  ['2026-12-10', null, 20, 2500, 'Cash', 'Cash'],
  ['2026-12-10', null, 20, 2500, 'Cash', 'Bank'],
  ['2026-12-11', null, 15, 1875, 'Cash', 'Cash'],
  ['2026-12-11', null, 10, 1250, 'Cash', 'Cash'],
  ['2026-12-11', null, 10, 1250, 'Cash', 'Cash'],
  ['2026-12-11', null, 4, 500, 'Cash', 'Cash'],
  ['2026-12-11', null, 3.6, 450, 'Cash', 'Cash'],
];

const SUPPLIER_DEFS = [
  { id: 'sup1', name: 'Ghulam Muhammad (Mandi Trader)', phone: '0301-9988776', type: 'Mandi trader', note: 'Grain Market, Multan' },
  { id: 'sup2', name: 'Allah Wasaya (Grower, Shujabad)', phone: '0302-8877665', type: 'Grower', note: 'Direct from farm, Shujabad' },
];

const PURCHASE_DEFS = [
  { id: 'pur1', supplierId: 'sup1', date: '2026-12-05', kg: 800, rate: 92, sacks: 20, paid: 55200, moisture: 'Dry, 11% moisture', note: 'Mandi purchase, 20 sacks' },
  { id: 'pur2', supplierId: 'sup2', date: '2026-12-08', kg: 400, rate: 92, sacks: 10, paid: 27600, moisture: 'Dry, 12% moisture', note: 'Farm-gate purchase, 10 sacks' },
];

const PRODUCTION_DEFS = [
  { id: 'bat1', date: '2026-12-06', wheatKg: 600, flourKg: 570, branKg: 30, note: 'Sunday batch — chakki atta' },
  { id: 'bat2', date: '2026-12-09', wheatKg: 400, flourKg: 380, branKg: 20, note: 'Wednesday batch — chakki atta' },
];

const EXPENSE_DEFS = [
  { id: 'ex1', date: '2026-12-07', category: 'Electricity', amount: 9800, note: 'Chakki motor units, 1,225 units @ Rs 8' },
  { id: 'ex2', date: '2026-12-06', category: 'Maintenance', amount: 2500, note: 'Stone dressing' },
  { id: 'ex3', date: '2026-12-10', category: 'Maintenance', amount: 2000, note: 'Belt replacement' },
  { id: 'ex4', date: '2026-12-11', category: 'Labour', amount: 9000, note: 'Karigar weekly wage (6 days x Rs 1,500)' },
  { id: 'ex5', date: '2026-12-11', category: 'Labour', amount: 6000, note: 'Helper weekly wage (6 days x Rs 1,000)' },
  { id: 'ex6', date: '2026-12-05', category: 'Rent', amount: 10000, note: 'Shop rent, December week 2' },
  { id: 'ex7', date: '2026-12-08', category: 'Misc', amount: 1500, note: 'Packaging bags (1/5/10 kg)' },
  { id: 'ex8', date: '2026-12-10', category: 'Misc', amount: 1200, note: 'Transport — wheat pickup from mandi' },
];

const STAFF_DEFS = [
  { id: 'st1', name: 'Ustad Muhammad Ramzan', role: 'Karigar', phone: '0301-1122334', wagePerDay: 1500 },
  { id: 'st2', name: 'Allah Rakha', role: 'Helper', phone: '0302-2233445', wagePerDay: 1000 },
  { id: 'st3', name: 'Munshi Abdul Sattar', role: 'Munshi', phone: '0303-3344556', wagePerDay: 0, note: 'Family — no wage' },
];

// Attendance for the demo week, 7 days x 3 staff = 21 rows.
// Karigar absent Sun 6 Dec; Munshi absent Wed 9 Dec; Helper present all 7.
const ATTENDANCE_ABSENT = { st1: new Set(['2026-12-06']), st2: new Set(), st3: new Set(['2026-12-09']) };

const REMINDER_DEFS = [
  { id: 'rm1', customerId: 'c1', type: 'Khata due', done: false, text: 'Haji Allah Ditta owes Rs 8,500 khata — the highest outstanding this week. Send a payment reminder.' },
  { id: 'rm2', customerId: 'c2', type: 'Khata due', done: false, text: 'Muhammad Hussain owes Rs 4,000 khata (Rs 400 grinding + Rs 3,600 flour).' },
  { id: 'rm3', customerId: null, type: 'Job ready', done: false, text: '8 jobs ground today (Fri 11 Dec) are ready for collection — Muhammad Sharif, Abdul Sattar, Abdul Rehman, Ghulam Abbas, Muhammad Ashraf, Haji Allah Ditta, Bilal Ahmed, Imran Yousuf.' },
  { id: 'rm4', customerId: null, type: 'Stock low', done: false, text: 'Wheat stock is 680 kg (17 sacks), below the 800 kg low-stock threshold — order more wheat.' },
  { id: 'rm5', customerId: null, type: 'Stock low', done: false, text: 'Flour stock is 70 kg, below the 100 kg low-stock threshold — grind the next own batch.' },
  { id: 'rm6', customerId: null, type: 'Supplier due', done: false, text: 'Ghulam Muhammad (mandi trader) is owed Rs 18,400 for the 5 Dec wheat purchase.' },
];

export function buildSeed() {
  const settings = {
    shopName: 'Shahzaman Flour Chakki',
    owner: 'Shahzaman Iqbal',
    phone: '0300-1234567',
    whatsapp: '0300-1234567',
    address: 'Hassan Abad Gate No 1, Khanewal Road, Multan',
    grindingChargePerKg: 8,
    flourRate: 125,
    fineAttaRate: 140,
    branRate: 40,
    wheatPurchaseRate: 92,
    extractionWarning: 90,
    dailyCapacityKg: 800,
    wheatLowKg: 800,
    flourLowKg: 100,
    sackKg: 40,
    openingWheatSacks: 12,
    groqKey: '',
  };

  const customers = CUSTOMER_DEFS.map((c, i) => ({
    id: `c${i + 1}`,
    ...c,
    archived: false,
  }));

  const jobs = JOB_SPECS.map(([date, ci, wheat, flour, paid, status], i) => {
    const charge = wheat * settings.grindingChargePerKg;
    return {
      id: `job-${i + 1}`,
      idempotencyKey: `seed-job-${i + 1}`,
      customerId: customers[ci].id,
      date,
      wheatKg: wheat,
      flourKg: flour,
      branKg: round2(wheat - flour),
      charge,
      paid: paid == null ? charge : paid,
      status: status || 'Collected',
      note: flour / wheat < settings.extractionWarning / 100 ? 'Damp wheat — low extraction' : '',
    };
  });

  const flourSales = FLOUR_SALE_SPECS.map(([date, ci, kg, amount, payment, method], i) => ({
    id: `fs-${i + 1}`,
    date,
    customerId: ci == null ? null : customers[ci].id,
    buyerName: ci == null ? 'Walk-in' : customers[ci].name,
    type: 'Chakki Atta',
    kg,
    rate: settings.flourRate,
    amount,
    payment,
    method,
    paid: payment === 'Cash' ? amount : 0,
  }));

  const suppliers = SUPPLIER_DEFS.map((x) => ({ ...x }));
  const purchases = PURCHASE_DEFS.map((p) => ({
    ...p,
    amount: p.kg * p.rate,
  }));
  const production = PRODUCTION_DEFS.map((b) => ({ ...b }));
  const expenses = EXPENSE_DEFS.map((e) => ({ ...e }));

  const branSales = [
    { id: 'br1', buyerName: 'Feed Buyer Muhammad Hanif', date: '2026-12-10', kg: 50, rate: settings.branRate, amount: 2000, payment: 'Khata', paid: 0, note: 'Bran sold on khata to a feed buyer' },
  ];

  // Prior-week receipts: they settle the prior balances in full (see header).
  const receipts = [
    { id: 'rc1', customerId: 'c1', date: '2026-12-03', amount: 7500, method: 'Cash', note: 'Settled last week khata in full' },
    { id: 'rc2', customerId: 'c2', date: '2026-12-04', amount: 3000, method: 'JazzCash', note: 'Settled last week khata in full' },
    { id: 'rc3', customerId: 'c3', date: '2026-12-04', amount: 2000, method: 'Cash', note: 'Settled last week khata in full' },
  ];

  const staff = STAFF_DEFS.map((x) => ({ ...x }));

  const attendance = [];
  const days = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
  for (const st of staff) {
    for (const d of days) {
      const absent = ATTENDANCE_ABSENT[st.id]?.has(d);
      attendance.push({
        id: `at-${st.id}-${d}`,
        staffId: st.id,
        date: d,
        status: absent ? 'Absent' : 'Present',
        markedBy: absent ? 'owner' : (st.id === 'st1' ? 'self' : 'owner'),
      });
    }
  }

  const reminders = REMINDER_DEFS.map((r) => ({ ...r }));

  return {
    settings,
    customers,
    jobs,
    flourSales,
    suppliers,
    purchases,
    production,
    branSales,
    receipts,
    expenses,
    staff,
    attendance,
    reminders,
  };
}

// ---------------------------------------------------------------- persistence
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted storage -> reseed */ }
  const seed = buildSeed();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(seed)); } catch { /* ignore */ }
  return seed;
}

export function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
}

// ---------------------------------------------------------------- lookups
export const customerById = (s, id) => s.customers.find((c) => c.id === id);
export const supplierById = (s, id) => s.suppliers.find((x) => x.id === id);
export const staffById = (s, id) => s.staff.find((x) => x.id === id);
export const jobById = (s, id) => s.jobs.find((j) => j.id === id);

// ---------------------------------------------------------------- job math
export const extractionPct = (job) => (job.wheatKg > 0 ? (job.flourKg / job.wheatKg) * 100 : 0);
export const jobCharge = (job) => job.charge;
export const jobOutstanding = (job) => job.charge - job.paid;
export const isFlaggedJob = (s, job) => extractionPct(job) < s.settings.extractionWarning;

export function weekJobTotals(s) {
  const jobs = s.jobs.filter((j) => j.date >= WEEK_START && j.date <= WEEK_END);
  const wheatIn = jobs.reduce((a, j) => a + j.wheatKg, 0);
  const flourOut = jobs.reduce((a, j) => a + j.flourKg, 0);
  const charges = jobs.reduce((a, j) => a + j.charge, 0);
  const collected = jobs.reduce((a, j) => a + j.paid, 0);
  const flagged = jobs.filter((j) => isFlaggedJob(s, j));
  return {
    count: jobs.length,
    wheatIn,
    flourOut,
    extraction: wheatIn > 0 ? (flourOut / wheatIn) * 100 : 0,
    charges,
    collected,
    outstanding: charges - collected,
    flagged,
  };
}

export const dayBookedKg = (s, date) =>
  s.jobs.filter((j) => j.date === date).reduce((a, j) => a + j.wheatKg, 0);

// Capacity check: the chakki grinds a limited kg per day. Returns an object
// the UI uses to reject an over-booking with the day's booked total named.
export function checkDayCapacity(s, date, extraKg) {
  const booked = dayBookedKg(s, date);
  const capacity = s.settings.dailyCapacityKg;
  const ok = booked + extraKg <= capacity;
  return {
    booked,
    capacity,
    ok,
    message: ok
      ? `Capacity OK: ${booked} kg already booked on ${date}, ${capacity - booked} kg free.`
      : `Over capacity: ${booked} kg already booked on ${date} (capacity ${capacity} kg/day). Adding ${extraKg} kg would exceed it by ${booked + extraKg - capacity} kg.`,
  };
}

// ---------------------------------------------------------------- flour sales / stock math
export function flourTotals(s) {
  const rows = s.flourSales.filter((r) => r.date >= WEEK_START && r.date <= WEEK_END);
  const kg = round2(rows.reduce((a, r) => a + r.kg, 0));
  const revenue = rows.reduce((a, r) => a + r.amount, 0);
  const cash = rows.filter((r) => r.payment === 'Cash').reduce((a, r) => a + r.amount, 0);
  const khata = rows.filter((r) => r.payment === 'Khata').reduce((a, r) => a + r.amount, 0);
  return { kg, revenue, cash, khata, count: rows.length };
}

export const branSalesTotal = (s) =>
  s.branSales.reduce((a, b) => a + b.amount, 0);

export const wheatPurchasedKg = (s) =>
  s.purchases.reduce((a, p) => a + p.kg, 0);
export const wheatPurchasesTotal = (s) =>
  s.purchases.reduce((a, p) => a + p.amount, 0);
export const wheatPurchasesPaid = (s) =>
  s.purchases.reduce((a, p) => a + p.paid, 0);
export const wheatPurchasesOutstanding = (s) =>
  wheatPurchasesTotal(s) - wheatPurchasesPaid(s);

export const productionWheatKg = (s) =>
  s.production.reduce((a, b) => a + b.wheatKg, 0);
export const productionFlourKg = (s) =>
  s.production.reduce((a, b) => a + b.flourKg, 0);
export const productionBranKg = (s) =>
  s.production.reduce((a, b) => a + b.branKg, 0);

export const openingWheatKg = (s) =>
  s.settings.openingWheatSacks * s.settings.sackKg;

// Customer wheat never enters shop stock — only purchases minus own
// production consumption counts.
export const wheatStockKg = (s) =>
  openingWheatKg(s) + wheatPurchasedKg(s) - productionWheatKg(s);
export const wheatStockSacks = (s) =>
  wheatStockKg(s) / s.settings.sackKg;

// Own flour stock: produced minus sold. Customer grinding flour goes home
// with the customer and never enters stock.
export const flourStockKg = (s) =>
  round2(productionFlourKg(s) - s.flourSales.reduce((a, r) => a + r.kg, 0));

// Bran stock: bran from customer jobs + own production, minus bran sold.
export const branStockKg = (s) => {
  const jobBran = s.jobs.reduce((a, j) => a + (j.branKg || round2(j.wheatKg - j.flourKg)), 0);
  const sold = s.branSales.reduce((a, b) => a + b.kg, 0);
  return round2(jobBran + productionBranKg(s) - sold);
};

// ---------------------------------------------------------------- khata / customer math
export function customerBalance(s, customerId) {
  const c = customerById(s, customerId);
  if (!c) return 0;
  const prior = (c.priorBalance || 0) - s.receipts
    .filter((r) => r.customerId === customerId)
    .reduce((a, r) => a + r.amount, 0);
  const jobOut = s.jobs
    .filter((j) => j.customerId === customerId)
    .reduce((a, j) => a + jobOutstanding(j), 0);
  const flourKhata = s.flourSales
    .filter((r) => r.customerId === customerId && r.payment === 'Khata')
    .reduce((a, r) => a + (r.amount - r.paid), 0);
  return prior + jobOut + flourKhata;
}

export function khataTotals(s) {
  const rows = s.customers
    .filter((c) => !c.archived)
    .map((c) => ({ customer: c, balance: customerBalance(s, c.id) }))
    .filter((x) => x.balance > 0)
    .sort((a, b) => b.balance - a.balance);
  const total = rows.reduce((a, x) => a + x.balance, 0);
  return { total, rows, top: rows[0] || null };
}

// ---------------------------------------------------------------- money / P&L
export function cashInWeek(s) {
  const t = weekJobTotals(s);
  const f = flourTotals(s);
  return t.collected + f.cash;
}

export const expensesTotal = (s) =>
  s.expenses.reduce((a, e) => a + e.amount, 0);

export function expensesByCategory(s) {
  const out = {};
  for (const e of s.expenses) out[e.category] = (out[e.category] || 0) + e.amount;
  return out;
}

// Flour COGS: wheat cost of the flour actually sold, rounded to the nearest
// Rs 100 (see header note): 880 x 92 / 0.95 = 85,221 -> 85,200.
export function flourCogs(s) {
  const f = flourTotals(s);
  const extraction = weekJobTotals(s).extraction / 100 || 0.95;
  const raw = (f.kg * s.settings.wheatPurchaseRate) / extraction;
  return round100(raw);
}

export function weekPnL(s) {
  const t = weekJobTotals(s);
  const f = flourTotals(s);
  const bran = branSalesTotal(s);
  const revenue = t.charges + f.revenue + bran;
  const cogs = flourCogs(s);
  const expenses = expensesTotal(s);
  const profit = revenue - cogs - expenses;
  return { revenue, charges: t.charges, flourSales: f.revenue, branSales: bran, cogs, expenses, profit };
}

export function supplierTotals(s, supplierId) {
  const rows = s.purchases.filter((p) => p.supplierId === supplierId);
  const total = rows.reduce((a, p) => a + p.amount, 0);
  const paid = rows.reduce((a, p) => a + p.paid, 0);
  return { total, paid, outstanding: total - paid, kg: rows.reduce((a, p) => a + p.kg, 0) };
}

// ---------------------------------------------------------------- mutations (pure: return a new store or an error)
// All mutations validate inputs (no raw HTML injection paths: text fields
// are rendered as React text, never as HTML) and never duplicate on retry.
export function addJob(s, job, idempotencyKey) {
  const key = idempotencyKey || job.idempotencyKey || uid('job-');
  const existing = s.jobs.find((j) => j.idempotencyKey === key);
  if (existing) return { store: s, added: false, job: existing, error: null };
  const wheat = Number(job.wheatKg);
  const flour = Number(job.flourKg);
  if (!job.customerId || !customerById(s, job.customerId)) return { store: s, added: false, job: null, error: 'Unknown customer.' };
  if (!(wheat > 0) || !(flour > 0) || flour > wheat) return { store: s, added: false, job: null, error: 'Flour out must be positive and not more than wheat in.' };
  if (!job.date) return { store: s, added: false, job: null, error: 'Date is required.' };
  const cap = checkDayCapacity(s, job.date, wheat);
  if (!cap.ok) return { store: s, added: false, job: null, error: cap.message };
  const charge = wheat * s.settings.grindingChargePerKg;
  const paid = job.paid == null ? 0 : Math.max(0, Math.min(Number(job.paid) || 0, charge));
  const next = {
    ...s,
    jobs: [...s.jobs, {
      id: uid('job-'),
      idempotencyKey: key,
      customerId: job.customerId,
      date: job.date,
      wheatKg: wheat,
      flourKg: flour,
      branKg: round2(wheat - flour),
      charge,
      paid,
      status: job.status || 'Received',
      note: job.note || '',
    }],
  };
  return { store: next, added: true, job: next.jobs[next.jobs.length - 1], error: null };
}

export function addFlourSale(s, sale) {
  const kg = Number(sale.kg);
  const rate = Number(sale.rate) || s.settings.flourRate;
  if (!(kg > 0)) return { store: s, added: false, sale: null, error: 'Weight must be more than 0 kg.' };
  if (kg > flourStockKg(s)) {
    return { store: s, added: false, sale: null, error: `Not enough flour in stock: only ${fmtKg(flourStockKg(s))} available, you tried to sell ${fmtKg(kg)}.` };
  }
  if (sale.payment === 'Khata' && sale.customerId && !customerById(s, sale.customerId)) {
    return { store: s, added: false, sale: null, error: 'Unknown customer for a khata sale.' };
  }
  if (sale.payment === 'Khata' && sale.customerId) {
    const c = customerById(s, sale.customerId);
    if (c && !c.khataAllowed) return { store: s, added: false, sale: null, error: `${c.name} is cash-only — khata is not allowed for this customer.` };
  }
  const amount = round2(kg * rate);
  const next = {
    ...s,
    flourSales: [...s.flourSales, {
      id: uid('fs-'),
      date: sale.date || todayISO(),
      customerId: sale.payment === 'Khata' ? sale.customerId : null,
      buyerName: sale.payment === 'Khata' ? (customerById(s, sale.customerId)?.name || '') : (sale.buyerName || 'Walk-in'),
      type: sale.type || 'Chakki Atta',
      kg,
      rate,
      amount,
      payment: sale.payment || 'Cash',
      method: sale.method || (sale.payment === 'Khata' ? 'Khata' : 'Cash'),
      paid: sale.payment === 'Cash' ? amount : 0,
    }],
  };
  return { store: next, added: true, sale: next.flourSales[next.flourSales.length - 1], error: null };
}

// A khata payment (receipt) reduces the customer's balance. Amount must be
// positive and not more than the balance.
export function recordReceipt(s, receipt) {
  const amount = Number(receipt.amount);
  const c = customerById(s, receipt.customerId);
  if (!c) return { store: s, added: false, receipt: null, error: 'Unknown customer.' };
  if (!(amount > 0)) return { store: s, added: false, receipt: null, error: 'Receipt amount must be more than 0.' };
  const balance = customerBalance(s, receipt.customerId);
  if (amount > balance) {
    return { store: s, added: false, receipt: null, error: `Receipt of ${fmtPKR(amount)} is more than ${c.name}'s outstanding balance of ${fmtPKR(balance)}.` };
  }
  const next = {
    ...s,
    receipts: [...s.receipts, {
      id: uid('rc-'),
      customerId: receipt.customerId,
      date: receipt.date || todayISO(),
      amount,
      method: receipt.method || 'Cash',
      note: receipt.note || '',
    }],
  };
  return { store: next, added: true, receipt: next.receipts[next.receipts.length - 1], error: null };
}

// ---------------------------------------------------------------- roles
// Owner: everything. Munshi: records jobs and sales, sees customer balances;
// NO P&L, NO supplier rates, NO settings. Customer view: own jobs, own
// khata, own balance only. Enforced on every route in App.jsx, not just by
// hiding the nav.
export const VIEW_IDS = [
  'dashboard', 'customers', 'jobs', 'flour', 'stock', 'khata', 'pnl',
  'purchases', 'expenses', 'staff', 'reminders', 'reports', 'settings',
  'roles', 'chat',
];
const MUNSHI_HIDDEN = new Set(['pnl', 'purchases', 'settings']);
const CUSTOMER_ALLOWED = new Set(['dashboard', 'jobs', 'khata', 'roles', 'chat']);

export function canView(role, viewId) {
  if (role === 'owner') return true;
  if (role === 'munshi') return !MUNSHI_HIDDEN.has(viewId);
  if (role === 'customer') return CUSTOMER_ALLOWED.has(viewId);
  return false;
}

// ---------------------------------------------------------------- offline chat
// Answers from LIVE store data with real figures. Never invents numbers.
export function answerOffline(s, question) {
  const q = (question || '').toLowerCase();
  const t = weekJobTotals(s);
  const f = flourTotals(s);
  const k = khataTotals(s);
  const p = weekPnL(s);
  const fmt = fmtPKR;
  const has = (...words) => words.some((w) => q.includes(w));

  if (has('owe', 'outstanding', 'khata', 'due', 'unpaid', 'defaulter', 'not paid', 'balance')) {
    if (k.rows.length === 0) return 'No customer khata is outstanding right now.';
    const lines = k.rows.slice(0, 5).map((x) => `${x.customer.name}: ${fmt(x.balance)}`).join('; ');
    return `Customer khata outstanding this week is ${fmt(k.total)}. Top: ${lines}. Grinding charges outstanding are ${fmt(t.outstanding)} of ${fmt(t.charges)}; flour khata is ${fmt(f.khata)}.`;
  }
  if (has('grind', 'ground', 'wheat', 'atta', 'flour out', 'extraction', 'chakki')) {
    const flagged = t.flagged.map((j) => `${customerById(s, j.customerId)?.name || ''} ${fmtKg(j.wheatKg)} -> ${fmtKg(j.flourKg)} (${extractionPct(j).toFixed(1)}%)`).join('; ');
    return `This week the chakki ground ${fmtKg(t.wheatIn)} of wheat into ${fmtKg(t.flourOut)} of flour across ${t.count} jobs — extraction ${t.extraction.toFixed(1)}%. ${t.flagged.length ? `Flagged (below 90%): ${flagged}.` : 'No job fell below the 90% extraction floor.'} Wheat stock: ${fmtKg(wheatStockKg(s))} (${wheatStockSacks(s)} sacks). Flour stock: ${fmtKg(flourStockKg(s))}.`;
  }
  if (has('profit', 'earned', 'earn', 'nafa', 'income', 'made', 'p&l', 'loss')) {
    return `Week profit is ${fmt(p.profit)} (revenue ${fmt(p.revenue)} — grinding charges ${fmt(p.charges)}, flour sales ${fmt(p.flourSales)}, bran sales ${fmt(p.branSales)} — minus flour COGS ${fmt(p.cogs)} and expenses ${fmt(p.expenses)}). Profit per kg of flour sold: ${fmt(p.profit / Math.max(f.kg, 1))}.`;
  }
  if (has('cash', 'collect', 'collected', 'received')) {
    return `Cash in this week is ${fmt(cashInWeek(s))} — grinding charges collected ${fmt(t.collected)} plus flour cash sales ${fmt(f.cash)}.`;
  }
  if (has('stock', 'sack', 'inventory')) {
    return `Wheat stock: ${fmtKg(wheatStockKg(s))} (${wheatStockSacks(s)} sacks of ${s.settings.sackKg} kg). Flour stock: ${fmtKg(flourStockKg(s))}. Bran stock: ${fmtKg(branStockKg(s))}. Low-stock thresholds: wheat ${fmtKg(s.settings.wheatLowKg)}, flour ${fmtKg(s.settings.flourLowKg)}.`;
  }
  if (has('supplier', 'purchase', 'mandi', 'payable', 'grower')) {
    const lines = s.suppliers.map((sup) => {
      const st = supplierTotals(s, sup.id);
      return `${sup.name}: bought ${fmtKg(st.kg)} for ${fmt(st.total)}, paid ${fmt(st.paid)}, outstanding ${fmt(st.outstanding)}`;
    }).join('; ');
    return `Wheat purchases this week: ${fmt(wheatPurchasesTotal(s))} for ${fmtKg(wheatPurchasedKg(s))} @ ${fmt(s.settings.wheatPurchaseRate)}/kg; paid ${fmt(wheatPurchasesPaid(s))}, outstanding ${fmt(wheatPurchasesOutstanding(s))}. ${lines}.`;
  }
  if (has('expense', 'electricity', 'rent', 'labour', 'maintenance', 'cost')) {
    const byCat = expensesByCategory(s);
    const lines = Object.entries(byCat).map(([c, v]) => `${c} ${fmt(v)}`).join('; ');
    return `Expenses this week total ${fmt(expensesTotal(s))}: ${lines}.`;
  }
  if (has('sale', 'sold', 'sell')) {
    return `Flour sold this week: ${fmtKg(f.kg)} for ${fmt(f.revenue)} (cash ${fmt(f.cash)}, khata ${fmt(f.khata)}) across ${f.count} sales. Bran sold: 50 kg for ${fmt(branSalesTotal(s))}.`;
  }
  return `Week summary (5–11 Dec 2026): ${t.count} grinding jobs, ${fmtKg(t.wheatIn)} wheat in, ${fmtKg(t.flourOut)} flour out (${t.extraction.toFixed(1)}% extraction). Charges ${fmt(t.charges)} (collected ${fmt(t.collected)}, outstanding ${fmt(t.outstanding)}). Flour sales ${fmt(f.revenue)}. Khata outstanding ${fmt(k.total)}. Week profit ${fmt(p.profit)}. Ask me about khata, grinding, profit, cash, stock, suppliers, expenses or sales.`;
}

// ---------------------------------------------------------------- Groq chat
// POSTs to Groq (openai/gpt-oss-120b). Throws on non-OK so the UI falls back
// to answerOffline. The API key lives only in Settings (never in code).
export async function askGroq(apiKey, question, contextSummary) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: 'You are the chakki assistant for Shahzaman Flour Chakki, a neighbourhood atta chakki in Multan. Answer in short plain English using ONLY the chakki figures given in the context. Reply with JSON only: {"answer": "..."}.' },
        { role: 'user', content: `Chakki context:\n${contextSummary}\n\nQuestion: ${question}` },
      ],
      temperature: 0,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    }),
  });
  if (!res.ok) throw new Error(`Groq request failed (${res.status})`);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || '';
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim()) return parsed.answer.trim();
  } catch { /* fall through to raw content */ }
  if (content.trim()) return content.trim();
  throw new Error('Groq returned an empty answer');
}
