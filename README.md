# Flour Chakki Ledger

A complete working web app for a neighbourhood atta chakki (flour mill):
grinding charges, wheat-in/flour-out, own flour sales, customer khata,
wheat purchases, expenses, staff attendance, reminders, reports and a
Groq chatbot — all in localStorage, no backend, no secrets in the code.

- **Live (Cloudflare):** https://flour-chakki-ledger.shahzamaniqbal-studio.workers.dev
  (workers.dev must be enabled in the Cloudflare dashboard the first time —
  see `deploy-cloudflare.py`.)
- **GitHub:** https://github.com/Shahzaman-123/flour-chakki-ledger
- **Stack:** React 19 + Vite + Tailwind CSS 4, localStorage only.
- **Prompt:** PROMPT 16 in `~/workspace/your_files/bolt-weekend-prompts/bolt-new-saas-prompts-2026-11-22.md`
  (EXPANDED v2, Dec 11, 2026 — 17 modules + all 13 SaaS lessons).

## The 17 modules

1. **Dashboard** — week overview: charges, collected, outstanding, cash in,
   flour sold, extraction trend, week profit, khata outstanding, top
   defaulters, stock now, low-extraction flags, jobs due for collection.
2. **Customers** — 18 regular customers: name, phone, CNIC (collected at
   joining, verification status shown), mohalla, khata allowed / cash-only,
   preferred flour type. Full CRUD; archiving keeps the ledger as an
   archived statement, never wipes history.
3. **Grinding Jobs** — customer, wheat in (kg), flour out (kg), extraction %
   auto-computed (flour ÷ wheat), bran recovered, charge Rs 8/kg, date,
   status (Received → Ground → Collected). Full CRUD, double-submit
   protection (idempotency key — a double-click never creates a duplicate
   job), capacity check (800 kg/day — over-booking is rejected with the
   day's booked total named), low-extraction flag below 90%.
4. **Own Flour Sales** — flour sold by kg at Rs 125/kg (chakki atta) /
   Rs 140/kg (fine atta), walk-in vs khata customer, cash / bank / JazzCash.
   Stock reduces automatically; a sale beyond available flour stock is
   blocked with a clear message.
5. **Wheat Stock** — sacks in stock (40 kg standard), opening 12 sacks +
   purchases − own-production consumption. Customer-supplied wheat never
   enters shop stock. Low-stock alert at 800 kg.
6. **Flour & Bran Stock** — atta stock (produced − sold), bran stock (job
   bran + production bran − sold), packaging (1/5/10 kg bags) tracked.
   Low-stock alert at 100 kg flour.
7. **Customer Khata & Payments** — per-customer grinding charges + flour
   purchases, payments (cash / bank / JazzCash), running balance, monthly
   statement, one-tap WhatsApp reminder text. Every payment issues a clean
   printable receipt (print CSS hides nav/sidebar — only the receipt
   prints, 1 page, PKR formatting). Receipts above the balance are rejected.
8. **Money & P&L** — per-week totals: grinding charges + flour sales + bran
   sales vs wheat COGS + expenses; profit per week and per kg of flour sold.
   Money reconciles: charges = collected + outstanding; flour produced =
   sold + in stock.
9. **Wheat Purchases & Suppliers** — wheat bought from mandi/growers per
   supplier, rate per kg, sack count, moisture note; supplier payables
   tracked separately from customer receivables.
10. **Expenses** — electricity, stone dressing / belt / machine maintenance,
    labour, shop rent, packaging, transport, misc — logged per week,
    included in P&L.
11. **Staff & Attendance** — karigar / helper / munshi roster with daily
    attendance the staff mark THEMSELVES (self-marking, visible at the top
    of the Staff page) and the owner can also mark. Weekly present counts.
12. **Reminders** — WhatsApp text templates for khata due, job ready for
    collection, wheat/flour stock low, supplier payment due — one-tap copy
    or send, with real amounts, weights and dates filled in.
13. **Reports & Exports** — daily grind register, weekly P&L, customer
    statements, flour stock register, supplier statement — polished HTML
    tables, printable with clean print CSS and PKR formatting. Never a raw
    JSON download (the JSON backup is owner-only, hidden in Settings,
    clearly labelled "Backup").
14. **Settings** — grinding charge, flour/bran/wheat rates, extraction
    warning threshold (90%), daily capacity, low-stock thresholds, shop
    name + phone for statements, WhatsApp number, Groq API key field.
    Owner-only.
15. **Roles** — Owner (everything) vs Munshi (records jobs and sales, sees
    customer balances; NO P&L, NO supplier rates, NO settings) vs Customer
    view (own jobs, own khata, own balance only). Enforced on every route,
    not just by hiding the menu — see `canView()` in `src/lib/data.js`.
16. **Groq chatbot ("Chakki Chat")** — answers from LIVE ledger data
    (e.g. "which customer still owes khata?"). Groq key lives only in
    Settings (localStorage, never in code). With no key, the offline
    answer engine replies from the same live figures.
17. **Demo data** — "Reload demo data" in Settings restores the 5–11 Dec
    2026 week below.

## Demo data — verification targets (all reconcile)

Week Sat 5 – Fri 11 Dec 2026, Shahzaman Flour Chakki, Multan.

| Figure | Value |
|---|---|
| Grinding jobs | 48 jobs: wheat in 4,000 kg, flour out 3,800 kg, extraction 95.0% |
| Flagged job | Damp wheat 60 kg → 51 kg flour, 85.0% (below the 90% floor) |
| Grinding charges | Rs 32,000 = collected Rs 25,600 + outstanding Rs 6,400 (Rs 8/kg) |
| Own production | 1,000 kg wheat → 950 kg flour (2 batches) |
| Flour sold | 880 kg @ Rs 125 = Rs 110,000 (cash Rs 87,200 / khata Rs 22,800) |
| Bran sold | 50 kg @ Rs 40 = Rs 2,000 (feed buyer, on khata) |
| Wheat purchases | Rs 110,400 (1,200 kg @ Rs 92; paid Rs 82,800 / outstanding Rs 27,600) |
| Wheat stock | 680 kg (17 sacks): opening 480 + purchased 1,200 − ground 1,000 |
| Flour stock | 70 kg (950 produced − 880 sold) |
| Bran stock | 200 kg (200 job bran + 50 production − 50 sold) |
| Customer khata outstanding | Rs 29,200 — top: Haji Allah Ditta Rs 8,500 |
| Cash in this week | Rs 112,800 (charges collected 25,600 + flour cash 87,200) |
| Expenses | Rs 42,000 (electricity 9,800 + maintenance 4,500 + labour 15,000 + rent 10,000 + misc 2,700) |
| Week profit | Rs 16,800 (revenue 144,000 − flour COGS 85,200 − expenses 42,000) |
| Customers / suppliers | 18 regular customers, 2 suppliers, mixed paid/pending khata |

Notes on the arithmetic (so nobody has to reverse-engineer them):

- **Flour kg are fractional.** Flour is weighed on the shop scale, so
  customers pay a round rupee amount and take the matching fractional
  weight (e.g. Rs 3,600 buys 28.8 kg at Rs 125/kg). Flour-sale rows carry
  kg to 1 decimal place; amount = kg × rate exactly. Cash flour 697.6 kg
  + khata flour 182.4 kg = 880.0 kg.
- **Flour COGS is rounded to the nearest Rs 100** (the shop rounds money
  to hundreds, like every other figure here): 880 kg × Rs 92 ÷ 0.95 =
  Rs 85,221 → Rs 85,200. The P&L labels this rounding.
- **Prior-week balances:** three customers carried a balance from last
  week and paid it in full on 3–4 Dec (receipts in the ledger). Their
  prior balance and receipt cancel out, so this week's khata outstanding
  is purely this week's jobs + flour khata. Those receipts never enter
  "cash in this week" (they are dated before the week).
- **Bran sale is on khata** to a feed buyer, so it is not part of "cash in
  this week" — it appears in revenue and in the bran buyer ledger.

## Verify

```bash
node scripts/verify.mjs   # 151 checks — seed shape, every target above,
                          # CRUD round-trip, double-submit guard, capacity
                          # conflict, sale-beyond-stock block, receipt math,
                          # role gating, Groq request shape, source hygiene
npm run build             # vite production build into dist/
```

Render check (Dec 11, 2026): served `dist/` locally and screenshotted the
Dashboard, Grinding Jobs and Money & P&L views in headless Chromium —
headline figures (32,000 / 112,800 / 29,200 / 16,800) and all 15 sidebar
modules render, zero console errors. Screenshots in `verification/`.

## Deploy

```bash
python3 deploy-cloudflare.py   # uploads dist/ to Cloudflare Workers
python3 push-github.py          # pushes the snapshot to Shahzaman-123/flour-chakki-ledger
```

The Cloudflare API token is never read here: it lives in the registered
connection `custom.cloudflare` and is applied as a surrogate by
`dynamic_credentials.py`. The workers.dev subdomain PATCH rejects API-token
auth (405/10405) — enable workers.dev in the Cloudflare dashboard the first
time (Workers & Pages → flour-chakki-ledger → Settings → Domains).

## Design

Clean professional style, warm wheat-cream + earthy brown accent. English-only
UI (one small light-grey Roman Urdu footer line: "Aata saaf, hisaab saaf.").
No emojis in the UI. Mobile-responsive. localStorage only — no backend.
