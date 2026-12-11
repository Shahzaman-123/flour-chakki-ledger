// Money views: Khata & Payments, Money & P&L, Wheat Purchases, Expenses,
// Staff & Attendance, Reminders, Reports.
import React, { useState } from 'react';
import {
  fmtPKR, fmtKg, fmtDate, todayISO, WEEK_START, WEEK_END,
  customerById, supplierById, staffById,
  extractionPct, jobOutstanding, weekJobTotals, flourTotals, branSalesTotal,
  wheatPurchasedKg, wheatPurchasesTotal, wheatPurchasesPaid, wheatPurchasesOutstanding,
  wheatStockKg, flourStockKg, branStockKg, productionFlourKg, productionWheatKg,
  customerBalance, khataTotals, cashInWeek, expensesTotal, expensesByCategory,
  flourCogs, weekPnL, supplierTotals, recordReceipt, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, ConfirmModal, TableWrap, Th, Td, PrintArea } from '../components/ui.jsx';
import { SaveBtn, whatsappLink } from './ops.jsx';

// ---------------------------------------------------------------- Khata & Payments
export function Khata({ s, save, role, customerId, go }) {
  const [showReceipt, setShowReceipt] = useState(false);
  const [printReceipt, setPrintReceipt] = useState(null);
  const [rf, setRf] = useState({ customerId: s.customers[0]?.id || '', amount: '', method: 'Cash', date: todayISO() });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const set = (k, v) => setRf((p) => ({ ...p, [k]: v }));
  const k = khataTotals(s);

  let rows = k.rows;
  if (role === 'customer' && customerId) rows = rows.filter((x) => x.customer.id === customerId);

  const onReceipt = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const res = recordReceipt(s, { customerId: rf.customerId, amount: Number(rf.amount), method: rf.method, date: rf.date });
    if (!res.added) { setError(res.error || 'Could not record the receipt.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    setShowReceipt(false);
    setPrintReceipt(res.receipt);
  };

  const sel = selected ? customerById(s, selected) : null;
  const selJobs = sel ? s.jobs.filter((j) => j.customerId === sel.id) : [];
  const selFlour = sel ? s.flourSales.filter((r) => r.customerId === sel.id && r.payment === 'Khata') : [];
  const selReceipts = sel ? s.receipts.filter((r) => r.customerId === sel.id) : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Customer Khata" sub={`Outstanding ${fmtPKR(k.total)} across ${k.rows.length} customers · oldest balance first, running balance always visible`}
          right={role !== 'customer' && <Btn onClick={() => setShowReceipt(true)}>+ Record Payment</Btn>} />
        <TableWrap>
          <thead><tr><Th>Customer</Th><Th>Grinding owed</Th><Th>Flour khata</Th><Th>Prior balance</Th><Th>Total outstanding</Th><Th></Th></tr></thead>
          <tbody>
            {rows.map((x) => {
              const jobOut = s.jobs.filter((j) => j.customerId === x.customer.id).reduce((a, j) => a + jobOutstanding(j), 0);
              const flourKhata = s.flourSales.filter((r) => r.customerId === x.customer.id && r.payment === 'Khata').reduce((a, r) => a + (r.amount - r.paid), 0);
              const prior = (x.customer.priorBalance || 0) - s.receipts.filter((r) => r.customerId === x.customer.id).reduce((a, r) => a + r.amount, 0);
              const wa = `Assalam-o-Alaikum ${x.customer.name}, your khata at ${s.settings.shopName} is ${fmtPKR(x.balance)} (grinding ${fmtPKR(jobOut)} + flour ${fmtPKR(flourKhata)}). Kindly pay at your convenience. — ${s.settings.owner}`;
              return (
                <tr key={x.customer.id}>
                  <Td><b>{x.customer.name}</b><br /><span className="text-xs text-[#a8a29e]">{x.customer.phone} · {x.customer.mohalla}</span></Td>
                  <Td>{fmtPKR(jobOut)}</Td>
                  <Td>{fmtPKR(flourKhata)}</Td>
                  <Td>{fmtPKR(prior)}</Td>
                  <Td><b className="text-[#9b1c1c]">{fmtPKR(x.balance)}</b></Td>
                  <Td>
                    <Btn variant="ghost" onClick={() => setSelected(x.customer.id)}>Statement</Btn>
                    <a href={whatsappLink(x.customer.phone, wa)} target="_blank" rel="noreferrer"><Btn variant="ghost">WhatsApp</Btn></a>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        {rows.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No outstanding khata.</p>}
      </Card>

      <Card>
        <CardHead title="Payment receipts" sub="Every khata payment issues a clean printable receipt" />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Customer</Th><Th>Amount</Th><Th>Method</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.receipts].sort((a, b) => b.date.localeCompare(a.date)).map((r) => (
              <tr key={r.id}>
                <Td>{fmtDate(r.date)}</Td>
                <Td><b>{customerById(s, r.customerId)?.name || '-'}</b></Td>
                <Td><b>{fmtPKR(r.amount)}</b></Td>
                <Td>{r.method}</Td>
                <Td>{r.note}</Td>
                <Td><Btn variant="ghost" onClick={() => setPrintReceipt(r)}>Print receipt</Btn></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>

      {selected && sel && (
        <Modal title={`Statement — ${sel.name}`} onClose={() => setSelected(null)} wide>
          <div className="space-y-3 text-sm">
            <p><b>Phone:</b> {sel.phone} · <b>Mohalla:</b> {sel.mohalla} · <b>CNIC:</b> {sel.cnic || '-'}</p>
            <p><b>Outstanding balance: {fmtPKR(customerBalance(s, sel.id))}</b> (prior {fmtPKR((sel.priorBalance || 0) - selReceipts.reduce((a, r) => a + r.amount, 0))} + grinding {fmtPKR(selJobs.reduce((a, j) => a + jobOutstanding(j), 0))} + flour khata {fmtPKR(selFlour.reduce((a, r) => a + (r.amount - r.paid), 0))})</p>
            <h4 className="font-bold">Grinding jobs</h4>
            {selJobs.length === 0 && <p className="text-[#a8a29e]">No jobs this week.</p>}
            {selJobs.map((j) => (
              <p key={j.id} className="flex justify-between border-b border-[#fef3c7] py-1"><span>{fmtDate(j.date)} — {fmtKg(j.wheatKg)} wheat → {fmtKg(j.flourKg)} flour ({extractionPct(j).toFixed(1)}%)</span><span>Charge {fmtPKR(j.charge)} · paid {fmtPKR(j.paid)} · owes <b className="text-[#9b1c1c]">{fmtPKR(jobOutstanding(j))}</b></span></p>
            ))}
            <h4 className="font-bold">Flour on khata</h4>
            {selFlour.length === 0 && <p className="text-[#a8a29e]">No flour on khata.</p>}
            {selFlour.map((r) => (
              <p key={r.id} className="flex justify-between border-b border-[#fef3c7] py-1"><span>{fmtDate(r.date)} — {fmtKg(r.kg)} {r.type}</span><span>{fmtPKR(r.amount)}</span></p>
            ))}
            <h4 className="font-bold">Payments received</h4>
            {selReceipts.length === 0 && <p className="text-[#a8a29e]">No payments recorded.</p>}
            {selReceipts.map((r) => (
              <p key={r.id} className="flex justify-between border-b border-[#fef3c7] py-1"><span>{fmtDate(r.date)} — {r.method}</span><span className="text-[#166534]">{fmtPKR(r.amount)}</span></p>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="outline" onClick={() => window.print()}>Print statement</Btn>
              <Btn variant="ghost" onClick={() => setSelected(null)}>Close</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showReceipt && (
        <Modal title="Record Khata Payment" onClose={() => setShowReceipt(false)}>
          <form className="space-y-3" onSubmit={onReceipt}>
            <Field label="Customer">
              <select className={inputCls} value={rf.customerId} onChange={(e) => set('customerId', e.target.value)}>
                {s.customers.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name} — owes {fmtPKR(customerBalance(s, c.id))}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount (Rs)"><input type="number" min="1" className={inputCls} value={rf.amount} onChange={(e) => set('amount', e.target.value)} required /></Field>
              <Field label="Method">
                <select className={inputCls} value={rf.method} onChange={(e) => set('method', e.target.value)}>
                  <option>Cash</option><option>Bank</option><option>JazzCash</option>
                </select>
              </Field>
              <Field label="Date"><input type="date" className={inputCls} value={rf.date} onChange={(e) => set('date', e.target.value)} required /></Field>
            </div>
            {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowReceipt(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record payment" /></div>
          </form>
        </Modal>
      )}

      {printReceipt && (
        <Modal title="Payment Receipt" onClose={() => setPrintReceipt(null)}>
          <PrintArea>
            <div className="p-4 text-sm">
              <h2 className="text-lg font-bold">{s.settings.shopName}</h2>
              <p className="text-xs text-[#78716c]">{s.settings.address} · {s.settings.phone}</p>
              <hr className="my-3" />
              <p><b>Receipt:</b> {printReceipt.id}</p>
              <p><b>Date:</b> {fmtDate(printReceipt.date)}</p>
              <p><b>Received from:</b> {customerById(s, printReceipt.customerId)?.name}</p>
              <p><b>Amount:</b> {fmtPKR(printReceipt.amount)} ({printReceipt.method})</p>
              <p><b>Balance after payment:</b> {fmtPKR(customerBalance(s, printReceipt.customerId))}</p>
              <p className="mt-3 text-xs text-[#78716c]">{printReceipt.note || 'Khata payment received. Thank you.'}</p>
            </div>
          </PrintArea>
          <div className="no-print mt-3 flex justify-end gap-2">
            <Btn variant="outline" onClick={() => window.print()}>Print</Btn>
            <Btn variant="ghost" onClick={() => setPrintReceipt(null)}>Close</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Money & P&L
export function PnL({ s }) {
  const p = weekPnL(s);
  const f = flourTotals(s);
  const t = weekJobTotals(s);
  const byCat = expensesByCategory(s);
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Money & P&L — Week 5–11 Dec 2026" sub="Revenue − flour COGS − expenses = week profit. Money reconciles: charges = collected + outstanding; flour produced = sold + in stock." />
        <div className="p-4 text-sm">
          <h3 className="pb-2 font-bold">Revenue — {fmtPKR(p.revenue)}</h3>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Grinding charges ({t.count} jobs, {fmtKg(t.wheatIn)} wheat)</span><b>{fmtPKR(p.charges)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Flour sales ({fmtKg(f.kg)} sold)</span><b>{fmtPKR(p.flourSales)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Bran sales (50 kg @ Rs 40)</span><b>{fmtPKR(p.branSales)}</b></p>
          <h3 className="pb-2 pt-4 font-bold">Costs</h3>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Flour COGS (wheat cost of flour sold, rounded to nearest Rs 100)</span><b className="text-[#9b1c1c]">− {fmtPKR(p.cogs)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Expenses</span><b className="text-[#9b1c1c]">− {fmtPKR(p.expenses)}</b></p>
          {Object.entries(byCat).map(([c, v]) => (
            <p key={c} className="flex justify-between py-1 pl-4 text-[#78716c]"><span>{c}</span><span>{fmtPKR(v)}</span></p>
          ))}
          <p className="flex justify-between border-t-2 border-[#92400e] py-3 text-base"><span><b>Week profit</b></span><b className="text-[#166534]">{fmtPKR(p.profit)}</b></p>
          <p className="flex justify-between py-1"><span>Profit per kg of flour sold</span><b>{fmtPKR(p.profit / Math.max(f.kg, 1))}</b></p>
          <p className="flex justify-between py-1"><span>Cash in this week</span><b>{fmtPKR(cashInWeek(s))}</b></p>
          <p className="flex justify-between py-1"><span>Charges reconciliation</span><span>Collected {fmtPKR(t.collected)} + outstanding {fmtPKR(t.outstanding)} = {fmtPKR(t.charges)}</span></p>
          <p className="flex justify-between py-1"><span>Flour reconciliation</span><span>Sold {fmtKg(f.kg)} + in stock {fmtKg(flourStockKg(s))} = {fmtKg(productionFlourKg(s))} produced</span></p>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Wheat Purchases
export function Purchases({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ supplierId: s.suppliers[0]?.id || '', date: todayISO(), kg: 400, rate: s.settings.wheatPurchaseRate, paid: 0, moisture: '', note: '' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const kg = Number(f.kg);
    const rate = Number(f.rate);
    save({ ...s, purchases: [...s.purchases, { id: uid('pur-'), supplierId: f.supplierId, date: f.date, kg, rate, sacks: kg / s.settings.sackKg, paid: Math.max(0, Math.min(Number(f.paid) || 0, kg * rate)), moisture: f.moisture, note: f.note }] });
    setSaving(false);
    setShowForm(false);
  };
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Suppliers" sub="Wheat bought from mandi traders and growers — payables tracked separately from customer receivables"
          right={<Btn onClick={() => setShowForm(true)}>+ New Wheat Purchase</Btn>} />
        <TableWrap>
          <thead><tr><Th>Supplier</Th><Th>Type</Th><Th>Phone</Th><Th>Wheat bought</Th><Th>Total</Th><Th>Paid</Th><Th>Outstanding</Th></tr></thead>
          <tbody>
            {s.suppliers.map((sup) => {
              const st = supplierTotals(s, sup.id);
              return (
                <tr key={sup.id}>
                  <Td><b>{sup.name}</b><br /><span className="text-xs text-[#a8a29e]">{sup.note}</span></Td>
                  <Td>{sup.type}</Td>
                  <Td>{sup.phone}</Td>
                  <Td>{fmtKg(st.kg)}</Td>
                  <Td>{fmtPKR(st.total)}</Td>
                  <Td>{fmtPKR(st.paid)}</Td>
                  <Td><b className={st.outstanding > 0 ? 'text-[#9b1c1c]' : ''}>{fmtPKR(st.outstanding)}</b></Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Wheat purchases" sub={`${fmtKg(wheatPurchasedKg(s))} bought · ${fmtPKR(wheatPurchasesTotal(s))} (paid ${fmtPKR(wheatPurchasesPaid(s))} / outstanding ${fmtPKR(wheatPurchasesOutstanding(s))})`} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Supplier</Th><Th>Weight</Th><Th>Rate</Th><Th>Amount</Th><Th>Paid</Th><Th>Moisture</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.purchases].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
              <tr key={p.id}>
                <Td>{fmtDate(p.date)}</Td>
                <Td><b>{supplierById(s, p.supplierId)?.name || '-'}</b></Td>
                <Td>{fmtKg(p.kg)} ({p.sacks} sacks)</Td>
                <Td>{fmtPKR(p.rate)}/kg</Td>
                <Td><b>{fmtPKR(p.amount)}</b></Td>
                <Td>{fmtPKR(p.paid)}{p.amount - p.paid > 0 && <><br /><span className="text-xs font-semibold text-[#9b1c1c]">Owes {fmtPKR(p.amount - p.paid)}</span></>}</Td>
                <Td>{p.moisture}</Td>
                <Td>{p.amount - p.paid > 0 && <Btn variant="ghost" onClick={() => save({ ...s, purchases: s.purchases.map((x) => x.id === p.id ? { ...x, paid: x.amount } : x) })}>Mark paid</Btn>}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="New Wheat Purchase" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Supplier">
                <select className={inputCls} value={f.supplierId} onChange={(e) => set('supplierId', e.target.value)}>
                  {s.suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </Field>
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Weight (kg)"><input type="number" min="1" step="0.1" className={inputCls} value={f.kg} onChange={(e) => set('kg', e.target.value)} required /></Field>
              <Field label="Rate per kg (Rs)"><input type="number" min="1" className={inputCls} value={f.rate} onChange={(e) => set('rate', e.target.value)} required /></Field>
              <Field label="Paid now (Rs)"><input type="number" min="0" className={inputCls} value={f.paid} onChange={(e) => set('paid', e.target.value)} /></Field>
              <Field label="Moisture note"><input className={inputCls} value={f.moisture} onChange={(e) => set('moisture', e.target.value)} placeholder="e.g. Dry, 11% moisture" /></Field>
            </div>
            <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
            <p className="text-sm text-[#78716c]">Total: <b>{fmtPKR((Number(f.kg) || 0) * (Number(f.rate) || 0))}</b> ({(Number(f.kg) || 0) / s.settings.sackKg} sacks).</p>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record purchase" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Expenses
export function Expenses({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ date: todayISO(), category: 'Electricity', amount: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const byCat = expensesByCategory(s);
  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    save({ ...s, expenses: [...s.expenses, { id: uid('ex-'), date: f.date, category: f.category, amount: Number(f.amount), note: f.note }] });
    setSaving(false);
    setShowForm(false);
  };
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Expenses" sub={`Total ${fmtPKR(expensesTotal(s))} this week — included in P&L`}
          right={<Btn onClick={() => setShowForm(true)}>+ New Expense</Btn>} />
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {Object.entries(byCat).map(([c, v]) => <Badge key={c} tone="brown">{c}: {fmtPKR(v)}</Badge>)}
        </div>
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Category</Th><Th>Amount</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
              <tr key={e.id}>
                <Td>{fmtDate(e.date)}</Td>
                <Td><Badge tone="brown">{e.category}</Badge></Td>
                <Td><b>{fmtPKR(e.amount)}</b></Td>
                <Td>{e.note}</Td>
                <Td><Btn variant="ghost" onClick={() => setConfirm(e)}>Delete</Btn></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="New Expense" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Category">
                <select className={inputCls} value={f.category} onChange={(e) => set('category', e.target.value)}>
                  <option>Electricity</option><option>Maintenance</option><option>Labour</option><option>Rent</option><option>Misc</option>
                </select>
              </Field>
              <Field label="Amount (Rs)"><input type="number" min="1" className={inputCls} value={f.amount} onChange={(e) => set('amount', e.target.value)} required /></Field>
              <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
            </div>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record expense" /></div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal title="Delete this expense?"
          body={`Delete the ${confirm.category} expense of ${fmtPKR(confirm.amount)} on ${fmtDate(confirm.date)}?`}
          confirmLabel="Yes, delete"
          onConfirm={() => { save({ ...s, expenses: s.expenses.filter((x) => x.id !== confirm.id) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Staff & Attendance
export function Staff({ s, save }) {
  const today = todayISO();
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ name: '', role: 'Helper', phone: '', wagePerDay: 0 });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const mark = (staffId, status, markedBy) => {
    const existing = s.attendance.find((a) => a.staffId === staffId && a.date === today);
    if (existing) {
      save({ ...s, attendance: s.attendance.map((a) => a.id === existing.id ? { ...a, status, markedBy } : a) });
    } else {
      save({ ...s, attendance: [...s.attendance, { id: uid('at-'), staffId, date: today, status, markedBy }] });
    }
  };

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    save({ ...s, staff: [...s.staff, { id: uid('st-'), name: f.name.trim(), role: f.role, phone: f.phone.trim(), wagePerDay: Number(f.wagePerDay) || 0 }] });
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title={`Attendance — today, ${fmtDate(today)}`} sub="Staff mark their own attendance here (self-marking). The owner can also mark it." />
        <div className="space-y-2 p-4">
          {s.staff.map((st) => {
            const row = s.attendance.find((a) => a.staffId === st.id && a.date === today);
            const present = s.attendance.filter((a) => a.staffId === st.id && a.status === 'Present').length;
            const total = s.attendance.filter((a) => a.staffId === st.id).length;
            return (
              <div key={st.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#fde9c8] px-3 py-2">
                <span className="text-sm"><b>{st.name}</b> · {st.role} · this week {present}/{total} present</span>
                <span className="flex items-center gap-2">
                  <Badge tone={row?.status === 'Present' ? 'green' : row?.status === 'Absent' ? 'red' : 'grey'}>{row ? `${row.status} (${row.markedBy === 'self' ? 'self-marked' : 'marked by owner'})` : 'Not marked yet'}</Badge>
                  <Btn variant="outline" onClick={() => mark(st.id, 'Present', 'self')}>I am present</Btn>
                  <Btn variant="ghost" onClick={() => mark(st.id, 'Absent', 'owner')}>Mark absent</Btn>
                </span>
              </div>
            );
          })}
        </div>
      </Card>
      <Card>
        <CardHead title="Staff roster" sub="Karigar, helper and munshi — daily wage shown for pay sheets"
          right={<Btn onClick={() => setShowForm(true)}>+ Add Staff</Btn>} />
        <TableWrap>
          <thead><tr><Th>Name</Th><Th>Role</Th><Th>Phone</Th><Th>Daily wage</Th><Th>Present this week</Th></tr></thead>
          <tbody>
            {s.staff.map((st) => {
              const present = s.attendance.filter((a) => a.staffId === st.id && a.status === 'Present').length;
              const total = s.attendance.filter((a) => a.staffId === st.id).length;
              return (
                <tr key={st.id}>
                  <Td><b>{st.name}</b></Td>
                  <Td>{st.role}</Td>
                  <Td>{st.phone}</Td>
                  <Td>{st.wagePerDay > 0 ? fmtPKR(st.wagePerDay) : '—'}</Td>
                  <Td>{present}/{total} days</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="Add Staff" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role">
                <select className={inputCls} value={f.role} onChange={(e) => set('role', e.target.value)}>
                  <option>Karigar</option><option>Helper</option><option>Munshi</option>
                </select>
              </Field>
              <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
              <Field label="Daily wage (Rs)"><input type="number" min="0" className={inputCls} value={f.wagePerDay} onChange={(e) => set('wagePerDay', e.target.value)} /></Field>
            </div>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Add staff" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Reminders
export function Reminders({ s, save }) {
  const toggle = (id) => save({ ...s, reminders: s.reminders.map((r) => r.id === id ? { ...r, done: !r.done } : r) });
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Reminders" sub="WhatsApp text templates with real amounts and dates — one tap to copy and send" />
        <div className="space-y-3 p-4">
          {s.reminders.map((r) => {
            const c = r.customerId ? customerById(s, r.customerId) : null;
            return (
              <div key={r.id} className={`rounded-lg border px-3 py-2 ${r.done ? 'border-[#dcfce7] bg-[#f0fdf4] opacity-60' : 'border-[#fde9c8]'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm"><Badge tone={r.done ? 'green' : 'amber'}>{r.type}</Badge> <b className="ml-1">{c ? c.name : 'Shop'}</b></span>
                  <span className="flex gap-2">
                    {c && <a href={whatsappLink(c.phone, r.text)} target="_blank" rel="noreferrer"><Btn variant="outline">Send on WhatsApp</Btn></a>}
                    <Btn variant="ghost" onClick={() => navigator.clipboard?.writeText(r.text)}>Copy text</Btn>
                    <Btn variant="ghost" onClick={() => toggle(r.id)}>{r.done ? 'Reopen' : 'Mark done'}</Btn>
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#78716c]">{r.text}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Reports
export function Reports({ s }) {
  const [report, setReport] = useState('grind');
  const t = weekJobTotals(s);
  const f = flourTotals(s);
  const p = weekPnL(s);
  const k = khataTotals(s);

  const reportBody = () => {
    if (report === 'grind') {
      return (
        <>
          <h2 className="text-lg font-bold">Daily Grind Register — Week 5–11 Dec 2026</h2>
          <p className="text-xs text-[#78716c]">{s.settings.shopName} · {t.count} jobs · {fmtKg(t.wheatIn)} wheat in · {fmtKg(t.flourOut)} flour out · {t.extraction.toFixed(1)}% extraction · charges {fmtPKR(t.charges)}</p>
          <table className="mt-3 w-full text-sm"><thead><tr><th className="border-b px-2 py-1 text-left">Date</th><th className="border-b px-2 py-1 text-left">Customer</th><th className="border-b px-2 py-1 text-left">Wheat</th><th className="border-b px-2 py-1 text-left">Flour</th><th className="border-b px-2 py-1 text-left">Extr.</th><th className="border-b px-2 py-1 text-left">Charge</th><th className="border-b px-2 py-1 text-left">Paid</th><th className="border-b px-2 py-1 text-left">Status</th></tr></thead>
          <tbody>{[...s.jobs].sort((a, b) => a.date.localeCompare(b.date)).map((j) => (
            <tr key={j.id}><td className="border-b px-2 py-1">{fmtDate(j.date)}</td><td className="border-b px-2 py-1">{customerById(s, j.customerId)?.name}</td><td className="border-b px-2 py-1">{fmtKg(j.wheatKg)}</td><td className="border-b px-2 py-1">{fmtKg(j.flourKg)}</td><td className="border-b px-2 py-1">{extractionPct(j).toFixed(1)}%</td><td className="border-b px-2 py-1">{fmtPKR(j.charge)}</td><td className="border-b px-2 py-1">{fmtPKR(j.paid)}</td><td className="border-b px-2 py-1">{j.status}</td></tr>
          ))}</tbody></table>
        </>
      );
    }
    if (report === 'pnl') {
      return (
        <>
          <h2 className="text-lg font-bold">Weekly P&amp;L — 5–11 Dec 2026</h2>
          <p className="text-xs text-[#78716c]">{s.settings.shopName}</p>
          <table className="mt-3 w-full text-sm"><tbody>
            <tr><td className="border-b px-2 py-1">Grinding charges</td><td className="border-b px-2 py-1 text-right">{fmtPKR(p.charges)}</td></tr>
            <tr><td className="border-b px-2 py-1">Flour sales</td><td className="border-b px-2 py-1 text-right">{fmtPKR(p.flourSales)}</td></tr>
            <tr><td className="border-b px-2 py-1">Bran sales</td><td className="border-b px-2 py-1 text-right">{fmtPKR(p.branSales)}</td></tr>
            <tr><td className="border-b px-2 py-1"><b>Revenue</b></td><td className="border-b px-2 py-1 text-right"><b>{fmtPKR(p.revenue)}</b></td></tr>
            <tr><td className="border-b px-2 py-1">Flour COGS</td><td className="border-b px-2 py-1 text-right">− {fmtPKR(p.cogs)}</td></tr>
            <tr><td className="border-b px-2 py-1">Expenses</td><td className="border-b px-2 py-1 text-right">− {fmtPKR(p.expenses)}</td></tr>
            <tr><td className="border-b px-2 py-1"><b>Week profit</b></td><td className="border-b px-2 py-1 text-right"><b>{fmtPKR(p.profit)}</b></td></tr>
          </tbody></table>
        </>
      );
    }
    if (report === 'khata') {
      return (
        <>
          <h2 className="text-lg font-bold">Customer Khata Statements — Week 5–11 Dec 2026</h2>
          <p className="text-xs text-[#78716c]">{s.settings.shopName} · total outstanding {fmtPKR(k.total)}</p>
          <table className="mt-3 w-full text-sm"><thead><tr><th className="border-b px-2 py-1 text-left">Customer</th><th className="border-b px-2 py-1 text-left">Phone</th><th className="border-b px-2 py-1 text-left">Grinding owed</th><th className="border-b px-2 py-1 text-left">Flour khata</th><th className="border-b px-2 py-1 text-left">Total</th></tr></thead>
          <tbody>{k.rows.map((x) => {
            const jobOut = s.jobs.filter((j) => j.customerId === x.customer.id).reduce((a, j) => a + jobOutstanding(j), 0);
            const flourKhata = s.flourSales.filter((r) => r.customerId === x.customer.id && r.payment === 'Khata').reduce((a, r) => a + (r.amount - r.paid), 0);
            return <tr key={x.customer.id}><td className="border-b px-2 py-1">{x.customer.name}</td><td className="border-b px-2 py-1">{x.customer.phone}</td><td className="border-b px-2 py-1">{fmtPKR(jobOut)}</td><td className="border-b px-2 py-1">{fmtPKR(flourKhata)}</td><td className="border-b px-2 py-1"><b>{fmtPKR(x.balance)}</b></td></tr>;
          })}</tbody></table>
        </>
      );
    }
    if (report === 'stock') {
      return (
        <>
          <h2 className="text-lg font-bold">Flour Stock Register — 11 Dec 2026</h2>
          <p className="text-xs text-[#78716c]">{s.settings.shopName}</p>
          <table className="mt-3 w-full text-sm"><tbody>
            <tr><td className="border-b px-2 py-1">Opening wheat stock (12 sacks)</td><td className="border-b px-2 py-1 text-right">{fmtKg(480)}</td></tr>
            <tr><td className="border-b px-2 py-1">Wheat purchased</td><td className="border-b px-2 py-1 text-right">{fmtKg(wheatPurchasedKg(s))}</td></tr>
            <tr><td className="border-b px-2 py-1">Wheat ground for own flour</td><td className="border-b px-2 py-1 text-right">− {fmtKg(productionWheatKg(s))}</td></tr>
            <tr><td className="border-b px-2 py-1"><b>Wheat stock remaining</b></td><td className="border-b px-2 py-1 text-right"><b>{fmtKg(wheatStockKg(s))}</b></td></tr>
            <tr><td className="border-b px-2 py-1">Flour produced (own batches)</td><td className="border-b px-2 py-1 text-right">{fmtKg(productionFlourKg(s))}</td></tr>
            <tr><td className="border-b px-2 py-1">Flour sold</td><td className="border-b px-2 py-1 text-right">− {fmtKg(f.kg)}</td></tr>
            <tr><td className="border-b px-2 py-1"><b>Flour stock remaining</b></td><td className="border-b px-2 py-1 text-right"><b>{fmtKg(flourStockKg(s))}</b></td></tr>
            <tr><td className="border-b px-2 py-1"><b>Bran stock remaining</b></td><td className="border-b px-2 py-1 text-right"><b>{fmtKg(branStockKg(s))}</b></td></tr>
          </tbody></table>
        </>
      );
    }
    // supplier statement
    return (
      <>
        <h2 className="text-lg font-bold">Supplier Statement — Week 5–11 Dec 2026</h2>
        <p className="text-xs text-[#78716c]">{s.settings.shopName} · purchases {fmtPKR(wheatPurchasesTotal(s))} · paid {fmtPKR(wheatPurchasesPaid(s))} · outstanding {fmtPKR(wheatPurchasesOutstanding(s))}</p>
        <table className="mt-3 w-full text-sm"><thead><tr><th className="border-b px-2 py-1 text-left">Date</th><th className="border-b px-2 py-1 text-left">Supplier</th><th className="border-b px-2 py-1 text-left">Weight</th><th className="border-b px-2 py-1 text-left">Amount</th><th className="border-b px-2 py-1 text-left">Paid</th><th className="border-b px-2 py-1 text-left">Outstanding</th></tr></thead>
        <tbody>{[...s.purchases].sort((a, b) => a.date.localeCompare(b.date)).map((p) => (
          <tr key={p.id}><td className="border-b px-2 py-1">{fmtDate(p.date)}</td><td className="border-b px-2 py-1">{supplierById(s, p.supplierId)?.name}</td><td className="border-b px-2 py-1">{fmtKg(p.kg)}</td><td className="border-b px-2 py-1">{fmtPKR(p.amount)}</td><td className="border-b px-2 py-1">{fmtPKR(p.paid)}</td><td className="border-b px-2 py-1">{fmtPKR(p.amount - p.paid)}</td></tr>
        ))}</tbody></table>
      </>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Reports & Exports" sub="Polished printable tables — pick a report, then print. No raw JSON downloads."
          right={<Btn variant="outline" onClick={() => window.print()}>Print report</Btn>} />
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {[
            ['grind', 'Daily Grind Register'],
            ['pnl', 'Weekly P&L'],
            ['khata', 'Customer Statements'],
            ['stock', 'Flour Stock Register'],
            ['supplier', 'Supplier Statement'],
          ].map(([id, label]) => (
            <Btn key={id} variant={report === id ? 'primary' : 'outline'} onClick={() => setReport(id)}>{label}</Btn>
          ))}
        </div>
        <div className="p-4">
          <PrintArea>{reportBody()}</PrintArea>
        </div>
      </Card>
    </div>
  );
}
