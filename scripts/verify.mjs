// Verification script for Flour Chakki Ledger data layer.
// Run: node scripts/verify.mjs
// Every target below must reconcile — the script exits non-zero on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSeed, extractionPct, jobOutstanding, isFlaggedJob, weekJobTotals,
  dayBookedKg, checkDayCapacity, flourTotals, branSalesTotal,
  wheatPurchasedKg, wheatPurchasesTotal, wheatPurchasesPaid, wheatPurchasesOutstanding,
  productionWheatKg, productionFlourKg, openingWheatKg, wheatStockKg, wheatStockSacks,
  flourStockKg, branStockKg, customerBalance, khataTotals, cashInWeek,
  expensesTotal, expensesByCategory, flourCogs, weekPnL, supplierTotals,
  addJob, addFlourSale, recordReceipt, canView, answerOffline,
} from '../src/lib/data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const s = buildSeed();
let fail = 0;
let pass = 0;
const check = (name, got, want) => {
  const ok = got === want;
  if (ok) pass++; else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got}, want ${want}`);
};

// ---- Seed shape ----
check('customers', s.customers.length, 18);
check('jobs', s.jobs.length, 48);
check('suppliers', s.suppliers.length, 2);
check('purchases', s.purchases.length, 2);
check('flour sales rows', s.flourSales.length, 29);
check('production batches', s.production.length, 2);
check('bran sales rows', s.branSales.length, 1);
check('receipts (prior week)', s.receipts.length, 3);
check('expense rows', s.expenses.length, 8);
check('staff', s.staff.length, 3);
check('attendance rows (3 staff x 7 days)', s.attendance.length, 21);
check('reminders', s.reminders.length, 6);

// ---- Grinding jobs: 48 jobs, 4,000 kg in, 3,800 kg out, 95.0% ----
const t = weekJobTotals(s);
check('job count', t.count, 48);
check('wheat in (kg)', t.wheatIn, 4000);
check('flour out (kg)', t.flourOut, 3800);
check('extraction %', Number(t.extraction.toFixed(1)), 95.0);
check('flagged jobs (< 90%)', t.flagged.length, 1);
const flagged = t.flagged[0];
check('flagged job wheat', flagged.wheatKg, 60);
check('flagged job flour', flagged.flourKg, 51);
check('flagged job extraction %', Number(extractionPct(flagged).toFixed(1)), 85.0);
check('flagged job belongs to Haji Allah Ditta', s.customers.find((c) => c.id === flagged.customerId)?.name, 'Haji Allah Ditta');
check('all other jobs at/above 90%', s.jobs.filter((j) => j.id !== flagged.id && isFlaggedJob(s, j)).length, 0);

// Daily capacity: every day under the 800 kg/day limit
for (const d of ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']) {
  check(`booked ${d} <= 800 kg`, dayBookedKg(s, d) <= 800, true);
}
check('booked 5 Dec', dayBookedKg(s, '2026-12-05'), 620);
check('booked 9 Dec (incl. flagged job)', dayBookedKg(s, '2026-12-09'), 600);
check('booked 11 Dec', dayBookedKg(s, '2026-12-11'), 500);

// ---- Grinding charges: 32,000 = 25,600 + 6,400 ----
check('grinding charges', t.charges, 32000);
check('charges collected', t.collected, 25600);
check('charges outstanding', t.outstanding, 6400);
check('collected + outstanding = charges', t.collected + t.outstanding, t.charges);
check('charge = wheat x Rs 8/kg', t.wheatIn * 8, t.charges);

// ---- Own production: 1,000 kg wheat -> 950 kg flour ----
check('production wheat', productionWheatKg(s), 1000);
check('production flour', productionFlourKg(s), 950);
check('production extraction %', Number((productionFlourKg(s) / productionWheatKg(s) * 100).toFixed(1)), 95.0);

// ---- Flour sales: 880 kg @ 125 = 110,000 (cash 87,200 / khata 22,800) ----
const f = flourTotals(s);
check('flour sold kg', f.kg, 880);
check('flour sales revenue', f.revenue, 110000);
check('flour cash sales', f.cash, 87200);
check('flour khata sales', f.khata, 22800);
check('cash + khata = revenue', f.cash + f.khata, f.revenue);
check('880 kg x Rs 125 = revenue', 880 * 125, f.revenue);
check('flour sale rows', f.count, 29);
check('khata flour kg', Math.round(s.flourSales.filter((r) => r.payment === 'Khata').reduce((a, r) => a + r.kg, 0) * 10) / 10, 182.4);
check('cash flour kg', Math.round(s.flourSales.filter((r) => r.payment === 'Cash').reduce((a, r) => a + r.kg, 0) * 10) / 10, 697.6);

// ---- Bran sales: 50 kg @ 40 = 2,000 ----
check('bran sales', branSalesTotal(s), 2000);
check('bran sale kg', s.branSales[0].kg, 50);
check('bran sale rate', s.branSales[0].rate, 40);

// ---- Wheat purchases: 110,400 (1,200 kg @ 92; paid 82,800 / outstanding 27,600) ----
check('wheat purchased kg', wheatPurchasedKg(s), 1200);
check('wheat purchases total', wheatPurchasesTotal(s), 110400);
check('wheat purchases paid', wheatPurchasesPaid(s), 82800);
check('wheat purchases outstanding', wheatPurchasesOutstanding(s), 27600);
check('1,200 kg x Rs 92 = purchases', 1200 * 92, wheatPurchasesTotal(s));
const sup1 = supplierTotals(s, 'sup1');
check('supplier 1 total', sup1.total, 73600);
check('supplier 1 paid', sup1.paid, 55200);
check('supplier 1 outstanding', sup1.outstanding, 18400);
const sup2 = supplierTotals(s, 'sup2');
check('supplier 2 total', sup2.total, 36800);
check('supplier 2 paid', sup2.paid, 27600);
check('supplier 2 outstanding', sup2.outstanding, 9200);

// ---- Stock: wheat 680 kg (17 sacks), flour 70 kg, bran 200 kg ----
check('opening wheat kg (12 sacks)', openingWheatKg(s), 480);
check('wheat stock kg', wheatStockKg(s), 680);
check('wheat stock sacks', wheatStockSacks(s), 17);
check('wheat stock = opening + purchased - ground', openingWheatKg(s) + wheatPurchasedKg(s) - productionWheatKg(s), wheatStockKg(s));
check('flour stock kg', flourStockKg(s), 70);
check('flour produced = sold + in stock', f.kg + flourStockKg(s), productionFlourKg(s));
check('bran stock kg', branStockKg(s), 200);
check('bran stock = job bran + production bran - sold', Math.round((s.jobs.reduce((a, j) => a + j.branKg, 0) + 50 - 50) * 10) / 10, branStockKg(s));

// ---- Customer khata: 29,200 total, top Haji Allah Ditta 8,500 ----
const k = khataTotals(s);
check('khata outstanding total', k.total, 29200);
check('top defaulter name', k.top.customer.name, 'Haji Allah Ditta');
check('top defaulter balance', k.top.balance, 8500);
check('Haji balance', customerBalance(s, 'c1'), 8500);
check('Hussain balance', customerBalance(s, 'c2'), 4000);
check('Rehman balance', customerBalance(s, 'c3'), 3500);
check('Abbas balance', customerBalance(s, 'c4'), 3000);
check('Ashraf balance', customerBalance(s, 'c5'), 2500);
check('Bilal balance', customerBalance(s, 'c6'), 2200);
check('Imran balance', customerBalance(s, 'c7'), 2000);
check('Nadeem balance', customerBalance(s, 'c8'), 1500);
check('Saleem balance', customerBalance(s, 'c9'), 1000);
check('Shafiq balance', customerBalance(s, 'c10'), 1000);
check('customers with khata > 0', k.rows.length, 10);
check('khata = job outstanding + flour khata', t.outstanding + f.khata, k.total);
check('prior balances fully settled (receipts cancel them)', s.customers.reduce((a, c) => a + (c.priorBalance || 0), 0), s.receipts.reduce((a, r) => a + r.amount, 0));

// ---- Cash in this week: 112,800 ----
check('cash in this week', cashInWeek(s), 112800);
check('cash in = charges collected + flour cash', t.collected + f.cash, cashInWeek(s));

// ---- Expenses: 42,000 by category ----
check('expenses total', expensesTotal(s), 42000);
const byCat = expensesByCategory(s);
check('electricity', byCat.Electricity, 9800);
check('maintenance', byCat.Maintenance, 4500);
check('labour', byCat.Labour, 15000);
check('rent', byCat.Rent, 10000);
check('misc', byCat.Misc, 2700);

// ---- P&L: revenue 144,000 - COGS 85,200 - expenses 42,000 = profit 16,800 ----
const p = weekPnL(s);
check('revenue', p.revenue, 144000);
check('revenue = charges + flour + bran', p.charges + p.flourSales + p.branSales, p.revenue);
check('flour COGS (rounded to Rs 100)', flourCogs(s), 85200);
check('flour COGS raw is 85,221 -> rounds to 85,200', Math.round((880 * 92 / 0.95) / 100) * 100, 85200);
check('week profit', p.profit, 16800);
check('profit = revenue - cogs - expenses', p.revenue - p.cogs - p.expenses, p.profit);

// ---- Job CRUD round-trip ----
let s2 = buildSeed();
const before = s2.jobs.length;
const added = addJob(s2, { customerId: 'c2', date: '2026-12-11', wheatKg: 50, flourKg: 47, paid: 0, status: 'Received' }, 'test-key-1');
check('add job succeeds', added.added, true);
s2 = added.store;
check('job count +1 after add', s2.jobs.length, before + 1);
const newJob = added.job;
s2 = { ...s2, jobs: s2.jobs.map((j) => j.id === newJob.id ? { ...j, flourKg: 48 } : j) };
check('edit job flour', s2.jobs.find((j) => j.id === newJob.id).flourKg, 48);
s2 = { ...s2, jobs: s2.jobs.filter((j) => j.id !== newJob.id) };
check('job count back after delete', s2.jobs.length, before);

// ---- Double-submit guard: same idempotency key twice -> one job ----
let s3 = buildSeed();
const r1 = addJob(s3, { customerId: 'c2', date: '2026-12-11', wheatKg: 50, flourKg: 47, paid: 0 }, 'dup-key-9');
s3 = r1.store;
const r2 = addJob(s3, { customerId: 'c2', date: '2026-12-11', wheatKg: 50, flourKg: 47, paid: 0 }, 'dup-key-9');
check('second submit with same key not added', r2.added, false);
check('job count still +1 after double submit', r2.store.jobs.length, before + 1);

// ---- Capacity conflict: 5 Dec already has 620 kg booked; +200 kg exceeds 800 ----
const cap = checkDayCapacity(s, '2026-12-05', 200);
check('capacity check rejects 200 kg on 5 Dec', cap.ok, false);
check('capacity message names booked 620 kg', cap.message.includes('620 kg'), true);
check('capacity message names 800 kg limit', cap.message.includes('800 kg'), true);
const capOk = checkDayCapacity(s, '2026-12-05', 100);
check('capacity check allows 100 kg on 5 Dec', capOk.ok, true);
const overJob = addJob(s, { customerId: 'c2', date: '2026-12-05', wheatKg: 200, flourKg: 190, paid: 0 }, 'over-cap-key');
check('over-capacity job rejected by addJob', overJob.added, false);
check('over-capacity error names booked total', (overJob.error || '').includes('620 kg'), true);

// ---- Sale beyond stock blocked: flour stock is 70 kg ----
const tooBig = addFlourSale(s, { date: '2026-12-11', kg: 71, type: 'Chakki Atta', payment: 'Cash', method: 'Cash' });
check('71 kg sale beyond 70 kg stock rejected', tooBig.added, false);
check('stock error names available 70 kg', (tooBig.error || '').includes('70'), true);
const okSale = addFlourSale(s, { date: '2026-12-11', kg: 10, type: 'Chakki Atta', payment: 'Cash', method: 'Cash' });
check('10 kg sale within stock succeeds', okSale.added, true);
check('flour stock drops to 60 after 10 kg sale', flourStockKg(okSale.store), 60);

// ---- Payment receipt math: Rs 1,000 receipt drops Haji 8,500 -> 7,500 ----
const rc = recordReceipt(s, { customerId: 'c1', amount: 1000, method: 'Cash', date: '2026-12-11' });
check('receipt recorded', rc.added, true);
check('Haji balance after Rs 1,000 receipt', customerBalance(rc.store, 'c1'), 7500);
check('khata total after receipt', khataTotals(rc.store).total, 28200);
const rcTooBig = recordReceipt(s, { customerId: 'c1', amount: 9000, method: 'Cash', date: '2026-12-11' });
check('receipt above balance rejected', rcTooBig.added, false);

// ---- Role gating ----
check('munshi cannot view P&L', canView('munshi', 'pnl'), false);
check('munshi cannot view purchases (supplier rates)', canView('munshi', 'purchases'), false);
check('munshi cannot view settings', canView('munshi', 'settings'), false);
check('munshi can view jobs', canView('munshi', 'jobs'), true);
check('munshi can view khata', canView('munshi', 'khata'), true);
check('customer can view own jobs', canView('customer', 'jobs'), true);
check('customer can view own khata', canView('customer', 'khata'), true);
check('customer cannot view P&L', canView('customer', 'pnl'), false);
check('customer cannot view purchases', canView('customer', 'purchases'), false);
check('customer cannot view flour sales', canView('customer', 'flour'), false);
check('customer cannot view settings', canView('customer', 'settings'), false);
check('owner can view everything', canView('owner', 'pnl') && canView('owner', 'settings') && canView('owner', 'purchases'), true);

// ---- Offline chat answers from live data ----
const a1 = answerOffline(s, 'which customer still owes khata?');
check('chat khata: mentions Haji 8,500', a1.includes('8,500'), true);
check('chat khata: mentions total 29,200', a1.includes('29,200'), true);
check('chat khata: no undefined/NaN', !/undefined|NaN/.test(a1), true);
const a2 = answerOffline(s, 'how much wheat did we grind this week?');
check('chat grind: mentions 4,000 kg', a2.includes('4,000'), true);
check('chat grind: mentions 95.0% extraction', a2.includes('95.0%'), true);
const a3 = answerOffline(s, 'what is the week profit?');
check('chat profit: mentions 16,800', a3.includes('16,800'), true);
const a4 = answerOffline(s, 'how much cash came in this week?');
check('chat cash: mentions 112,800', a4.includes('112,800'), true);
const a5 = answerOffline(s, 'what is the wheat stock?');
check('chat stock: mentions 680 kg', a5.includes('680'), true);

// ---- Groq request shape (source inspection) ----
const dataSrc = fs.readFileSync(path.join(ROOT, 'src/lib/data.js'), 'utf-8');
check('Groq endpoint in data.js', dataSrc.includes('https://api.groq.com/openai/v1/chat/completions'), true);
check('Groq model openai/gpt-oss-120b', dataSrc.includes('openai/gpt-oss-120b'), true);
check('Groq Bearer auth header', dataSrc.includes('Authorization: `Bearer ${apiKey}`') || dataSrc.includes('Bearer'), true);
check('Groq JSON-only response format', dataSrc.includes("response_format: { type: 'json_object' }"), true);
check('Groq key default empty in seed', dataSrc.includes("groqKey: ''"), true);

// ---- Source hygiene: no secrets, no dangerous HTML, English UI ----
const srcFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx?|css|html)$/.test(e.name)) srcFiles.push(p);
  }
})(path.join(ROOT, 'src'));
let srcText = '';
for (const f of srcFiles) srcText += fs.readFileSync(f, 'utf-8') + '\n';
srcText += fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
check('no real Groq/OpenAI keys in src', !/(gsk_[A-Za-z0-9]{20,}|sk-[a-zA-Z0-9]{10,})/.test(srcText), true);
check('no dangerouslySetInnerHTML', !srcText.includes('dangerouslySetInnerHTML'), true);
check('no Arabic-script Urdu in UI (footer is Roman Urdu)', !/[\u0600-\u06FF]/.test(srcText), true);
check('footer line present', srcText.includes('Aata saaf, hisaab saaf.'), true);
check('no raw JSON export helper', !/downloadJSON|Blob.*application\/json/.test(srcText), true);

console.log(`\n${pass} passed, ${fail} failed`);
console.log(fail === 0 ? 'ALL CHECKS PASSED' : `${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
