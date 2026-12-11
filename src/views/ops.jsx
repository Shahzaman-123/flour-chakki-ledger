// Operations views: Dashboard, Customers, Grinding Jobs, Flour Sales, Stock.
import React, { useMemo, useState } from 'react';
import {
  fmtPKR, fmtKg, fmtDate, todayISO, WEEK_START, WEEK_END, dayDiff,
  customerById, supplierById, staffById, jobById,
  extractionPct, jobOutstanding, isFlaggedJob, weekJobTotals, dayBookedKg,
  checkDayCapacity, flourTotals, branSalesTotal, wheatStockKg, wheatStockSacks,
  flourStockKg, branStockKg, productionWheatKg, productionFlourKg, wheatPurchasedKg,
  customerBalance, khataTotals, cashInWeek, weekPnL, addJob, addFlourSale, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, ConfirmModal, TableWrap, Th, Td } from '../components/ui.jsx';

// Small helper: a form submit button with double-submit protection.
export function SaveBtn({ saving, label = 'Save' }) {
  return <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : label}</Btn>;
}

const Stat = ({ label, value, sub, tone }) => (
  <Card className="p-4">
    <p className="text-xs font-semibold uppercase tracking-wide text-[#a8a29e]">{label}</p>
    <p className={`mt-1 text-xl font-bold ${tone === 'red' ? 'text-[#9b1c1c]' : tone === 'green' ? 'text-[#166534]' : 'text-[#78350f]'}`}>{value}</p>
    {sub && <p className="mt-0.5 text-xs text-[#a8a29e]">{sub}</p>}
  </Card>
);

export const whatsappLink = (phone, text) =>
  `https://wa.me/92${String(phone).replace(/[^0-9]/g, '').slice(1)}?text=${encodeURIComponent(text)}`;

// ---------------------------------------------------------------- Dashboard
export function Dashboard({ s, go, role, customerId }) {
  const t = weekJobTotals(s);
  const f = flourTotals(s);
  const k = khataTotals(s);
  const p = weekPnL(s);
  const today = todayISO();
  const todayJobs = s.jobs.filter((j) => j.date === today);
  const todayDue = todayJobs.filter((j) => j.status !== 'Collected');
  const lowWheat = wheatStockKg(s) < s.settings.wheatLowKg;
  const lowFlour = flourStockKg(s) < s.settings.flourLowKg;

  // Customer role: only their own card.
  if (role === 'customer' && customerId) {
    const c = customerById(s, customerId);
    const myJobs = s.jobs.filter((j) => j.customerId === customerId);
    const myOut = myJobs.reduce((a, j) => a + jobOutstanding(j), 0);
    const myFlour = s.flourSales.filter((r) => r.customerId === customerId && r.payment === 'Khata');
    const balance = customerBalance(s, customerId);
    return (
      <div className="space-y-4">
        <Card className="p-5">
          <h2 className="text-lg font-bold">Welcome, {c?.name}</h2>
          <p className="text-sm text-[#78716c]">{c?.mohalla} · {c?.phone} · Preferred flour: {c?.flourType} · {c?.khataAllowed ? 'Khata allowed' : 'Cash only'}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Your jobs this week" value={String(myJobs.length)} sub={`${fmtKg(myJobs.reduce((a, j) => a + j.wheatKg, 0))} wheat ground`} />
            <Stat label="Your grinding charges" value={fmtPKR(myJobs.reduce((a, j) => a + j.charge, 0))} />
            <Stat label="You still owe" value={fmtPKR(balance)} tone="red" sub={`Grinding ${fmtPKR(myOut)} · flour khata ${fmtPKR(myFlour.reduce((a, r) => a + (r.amount - r.paid), 0))}`} />
            <Stat label="Flour ready to collect" value={String(myJobs.filter((j) => j.status === 'Ground').length)} sub="Jobs ground, not yet collected" />
          </div>
          <p className="mt-3 text-sm text-[#78716c]">Pay your khata on time to keep grinding without interruption.</p>
        </Card>
      </div>
    );
  }

  const stats = [
    { label: 'Grinding charges (week)', value: fmtPKR(t.charges), sub: `${t.count} jobs · ${fmtKg(t.wheatIn)} wheat in` },
    { label: 'Charges collected', value: fmtPKR(t.collected), sub: `${((t.collected / Math.max(t.charges, 1)) * 100).toFixed(0)}% of charges` },
    { label: 'Charges outstanding', value: fmtPKR(t.outstanding), sub: `${k.rows.length} customers owe khata`, tone: 'red' },
    { label: 'Cash in this week', value: fmtPKR(cashInWeek(s)), sub: `Charges ${fmtPKR(t.collected)} + flour cash ${fmtPKR(f.cash)}`, tone: 'green' },
    { label: 'Flour sold', value: fmtPKR(f.revenue), sub: `${fmtKg(f.kg)} · cash ${fmtPKR(f.cash)} / khata ${fmtPKR(f.khata)}` },
    { label: 'Extraction', value: `${t.extraction.toFixed(1)}%`, sub: `${fmtKg(t.flourOut)} flour out of ${fmtKg(t.wheatIn)} wheat`, tone: t.flagged.length ? 'red' : 'green' },
    { label: 'Week profit', value: fmtPKR(p.profit), sub: `Revenue ${fmtPKR(p.revenue)} − COGS ${fmtPKR(p.cogs)} − expenses ${fmtPKR(p.expenses)}`, tone: 'green' },
    { label: 'Khata outstanding', value: fmtPKR(k.total), sub: k.top ? `Top: ${k.top.customer.name} ${fmtPKR(k.top.balance)}` : 'Nobody owes', tone: 'red' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => <Stat key={st.label} {...st} />)}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Today — Fri 11 Dec 2026" sub="Jobs ground today, awaiting collection" right={<Btn variant="ghost" onClick={() => go('jobs')}>Grinding Jobs</Btn>} />
          <div className="p-4 text-sm">
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Jobs today</span><b>{todayJobs.length}</b></p>
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Wheat ground today</span><b>{fmtKg(todayJobs.reduce((a, j) => a + j.wheatKg, 0))}</b></p>
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Flour out today</span><b>{fmtKg(todayJobs.reduce((a, j) => a + j.flourKg, 0))}</b></p>
            <p className="flex justify-between py-2"><span>Ready for collection</span><b className="text-[#92400e]">{todayDue.length} jobs</b></p>
            {todayDue.length > 0 && <p className="pt-1 text-xs text-[#a8a29e]">{todayDue.map((j) => customerById(s, j.customerId)?.name).join(', ')} — flour is ground and waiting.</p>}
          </div>
        </Card>
        <Card>
          <CardHead title="Top defaulters" sub="Customer khata outstanding, this week" right={<Btn variant="ghost" onClick={() => go('reminders')}>Remind them</Btn>} />
          <div className="p-4 text-sm">
            {k.rows.slice(0, 6).map((x) => (
              <p key={x.customer.id} className="flex flex-wrap justify-between gap-2 border-b border-[#fef3c7] py-2">
                <span><b>{x.customer.name}</b> <span className="text-[#a8a29e]">({x.customer.phone})</span></span>
                <span className="font-bold text-[#9b1c1c]">{fmtPKR(x.balance)}</span>
              </p>
            ))}
            {k.rows.length === 0 && <p className="text-[#a8a29e]">No outstanding khata.</p>}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Stock now" sub="Wheat, flour and bran in the shop" right={<Btn variant="ghost" onClick={() => go('stock')}>Stock</Btn>} />
          <div className="p-4 text-sm">
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Wheat stock</span><b>{fmtKg(wheatStockKg(s))} ({wheatStockSacks(s)} sacks)</b></p>
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Flour stock</span><b>{fmtKg(flourStockKg(s))}</b></p>
            <p className="flex justify-between py-2"><span>Bran (choker) stock</span><b>{fmtKg(branStockKg(s))}</b></p>
            {lowWheat && <p className="pt-1 text-xs font-semibold text-[#9b1c1c]">Wheat is below the {fmtKg(s.settings.wheatLowKg)} low-stock threshold — order more wheat.</p>}
            {lowFlour && <p className="pt-1 text-xs font-semibold text-[#9b1c1c]">Flour is below the {fmtKg(s.settings.flourLowKg)} low-stock threshold — grind the next own batch.</p>}
          </div>
        </Card>
        <Card>
          <CardHead title="Low-extraction flags" sub={`Jobs below the ${s.settings.extractionWarning}% extraction floor`} right={<Btn variant="ghost" onClick={() => go('jobs')}>Jobs</Btn>} />
          <div className="p-4 text-sm">
            {t.flagged.length === 0 && <p className="text-[#a8a29e]">No job fell below the extraction floor this week.</p>}
            {t.flagged.map((j) => (
              <p key={j.id} className="border-b border-[#fef3c7] py-2">
                <b>{customerById(s, j.customerId)?.name}</b> — {fmtKg(j.wheatKg)} wheat → {fmtKg(j.flourKg)} flour ({extractionPct(j).toFixed(1)}%) on {fmtDate(j.date)}. <span className="text-[#9b1c1c]">Damp wheat — check the lot before the next grind.</span>
              </p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Customers
export function Customers({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [f, setF] = useState({ name: '', phone: '', cnic: '', mohalla: '', khataAllowed: true, flourType: 'Chakki Atta' });
  const [saving, setSaving] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setF({ name: '', phone: '', cnic: '', mohalla: '', khataAllowed: true, flourType: 'Chakki Atta' });
    setShowForm(true);
  };
  const openEdit = (c) => {
    setEditing(c);
    setF({ name: c.name, phone: c.phone, cnic: c.cnic || '', mohalla: c.mohalla || '', khataAllowed: c.khataAllowed, flourType: c.flourType || 'Chakki Atta' });
    setShowForm(true);
  };
  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const name = f.name.trim();
    if (!name || !f.phone.trim()) { setSaving(false); return; }
    if (editing) {
      save({ ...s, customers: s.customers.map((c) => c.id === editing.id ? { ...c, name, phone: f.phone.trim(), cnic: f.cnic.trim(), mohalla: f.mohalla.trim(), khataAllowed: f.khataAllowed, flourType: f.flourType } : c) });
    } else {
      save({ ...s, customers: [...s.customers, { id: uid('c'), name, phone: f.phone.trim(), cnic: f.cnic.trim(), mohalla: f.mohalla.trim(), khataAllowed: f.khataAllowed, flourType: f.flourType, priorBalance: 0, archived: false }] });
    }
    setSaving(false);
    setShowForm(false);
  };

  const active = s.customers.filter((c) => !c.archived);
  const archived = s.customers.filter((c) => c.archived);
  const list = showArchived ? archived : active;

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Customers" sub="18 regular customers — CNIC collected at joining, khata status per customer"
          right={<div className="flex gap-2"><Btn variant="outline" onClick={() => setShowArchived(!showArchived)}>{showArchived ? 'Show active' : `Archived (${archived.length})`}</Btn><Btn onClick={openAdd}>+ New Customer</Btn></div>} />
        <TableWrap>
          <thead><tr><Th>Customer</Th><Th>Phone</Th><Th>Mohalla</Th><Th>CNIC</Th><Th>Khata</Th><Th>Balance</Th><Th></Th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <Td><b>{c.name}</b><br /><span className="text-xs text-[#a8a29e]">Prefers {c.flourType}</span></Td>
                <Td>{c.phone}</Td>
                <Td>{c.mohalla}</Td>
                <Td>{c.cnic || '-'}<br />{c.cnic ? <Badge tone="green">CNIC on file</Badge> : <Badge tone="amber">CNIC pending</Badge>}</Td>
                <Td>{c.khataAllowed ? <Badge tone="green">Khata allowed</Badge> : <Badge tone="amber">Cash only</Badge>}</Td>
                <Td><b className={customerBalance(s, c.id) > 0 ? 'text-[#9b1c1c]' : ''}>{fmtPKR(customerBalance(s, c.id))}</b></Td>
                <Td>
                  {!c.archived && <Btn variant="ghost" onClick={() => openEdit(c)}>Edit</Btn>}
                  {!c.archived && <Btn variant="ghost" onClick={() => setConfirm(c)}>Archive</Btn>}
                  {c.archived && <Btn variant="ghost" onClick={() => save({ ...s, customers: s.customers.map((x) => x.id === c.id ? { ...x, archived: false } : x) })}>Restore</Btn>}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        {list.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No customers in this list.</p>}
      </Card>
      {showForm && (
        <Modal title={editing ? `Edit ${editing.name}` : 'New Customer'} onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} required /></Field>
              <Field label="CNIC"><input className={inputCls} value={f.cnic} onChange={(e) => set('cnic', e.target.value)} placeholder="36302-XXXXXXX-X" /></Field>
              <Field label="Mohalla / address"><input className={inputCls} value={f.mohalla} onChange={(e) => set('mohalla', e.target.value)} /></Field>
              <Field label="Preferred flour type">
                <select className={inputCls} value={f.flourType} onChange={(e) => set('flourType', e.target.value)}>
                  <option>Chakki Atta</option><option>Fine Atta</option>
                </select>
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={f.khataAllowed} onChange={(e) => set('khataAllowed', e.target.checked)} /> Khata allowed for this customer</label>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label={editing ? 'Save changes' : 'Add customer'} /></div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal title={`Archive ${confirm.name}?`}
          body="The customer is archived, not deleted — their jobs, flour purchases and khata history stay in the ledger as an archived statement."
          confirmLabel="Yes, archive"
          onConfirm={() => { save({ ...s, customers: s.customers.map((x) => x.id === confirm.id ? { ...x, archived: true } : x) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Grinding Jobs
function JobForm({ s, save, editing, onClose }) {
  const [f, setF] = useState(editing ? {
    customerId: editing.customerId, date: editing.date, wheatKg: editing.wheatKg,
    flourKg: editing.flourKg, paid: editing.paid, status: editing.status, note: editing.note || '',
  } : {
    customerId: s.customers.filter((c) => !c.archived)[0]?.id || '', date: todayISO(),
    wheatKg: 100, flourKg: 95, paid: '', status: 'Received', note: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const charge = (Number(f.wheatKg) || 0) * s.settings.grindingChargePerKg;
  const extraction = (Number(f.wheatKg) || 0) > 0 ? ((Number(f.flourKg) || 0) / Number(f.wheatKg)) * 100 : 0;

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const wheat = Number(f.wheatKg);
    const flour = Number(f.flourKg);
    if (editing) {
      // Re-check capacity for the new date, excluding this job's old wheat.
      const bookedElsewhere = dayBookedKg(s, f.date) - (editing.date === f.date ? editing.wheatKg : 0);
      if (bookedElsewhere + wheat > s.settings.dailyCapacityKg) {
        setError(`Over capacity: ${bookedElsewhere} kg already booked on ${f.date} (capacity ${s.settings.dailyCapacityKg} kg/day).`);
        setSaving(false);
        return;
      }
      if (!(wheat > 0) || !(flour > 0) || flour > wheat) { setError('Flour out must be positive and not more than wheat in.'); setSaving(false); return; }
      const paid = f.paid === '' ? 0 : Math.max(0, Math.min(Number(f.paid) || 0, wheat * s.settings.grindingChargePerKg));
      save({ ...s, jobs: s.jobs.map((j) => j.id === editing.id ? { ...j, customerId: f.customerId, date: f.date, wheatKg: wheat, flourKg: flour, branKg: Math.round((wheat - flour) * 100) / 100, charge: wheat * s.settings.grindingChargePerKg, paid, status: f.status, note: f.note } : j) });
      setSaving(false);
      onClose();
      return;
    }
    const res = addJob(s, {
      customerId: f.customerId, date: f.date, wheatKg: wheat, flourKg: flour,
      paid: f.paid === '' ? 0 : Number(f.paid), status: f.status, note: f.note,
    }, uid('job-'));
    if (!res.added) { setError(res.error || 'Could not save the job.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    onClose();
  };

  return (
    <Modal title={editing ? 'Edit Grinding Job' : 'New Grinding Job'} onClose={onClose} wide>
      <form className="space-y-3" onSubmit={onSave}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Customer">
            <select className={inputCls} value={f.customerId} onChange={(e) => set('customerId', e.target.value)} required>
              {s.customers.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
          <Field label="Wheat in (kg)" hint={`Booked that day: ${dayBookedKg(s, f.date)} kg of ${s.settings.dailyCapacityKg} kg capacity`}>
            <input type="number" min="1" step="0.1" className={inputCls} value={f.wheatKg} onChange={(e) => set('wheatKg', e.target.value)} required />
          </Field>
          <Field label="Flour out (kg)" hint={extraction > 0 ? `Extraction ${extraction.toFixed(1)}%${extraction < s.settings.extractionWarning ? ' — below the 90% floor, flagged' : ''}` : ''}>
            <input type="number" min="0.1" step="0.1" className={inputCls} value={f.flourKg} onChange={(e) => set('flourKg', e.target.value)} required />
          </Field>
          <Field label="Paid now (Rs)" hint={`Charge is ${fmtPKR(charge)} at Rs ${s.settings.grindingChargePerKg}/kg. Leave empty for khata (Rs 0 paid).`}>
            <input type="number" min="0" className={inputCls} value={f.paid} onChange={(e) => set('paid', e.target.value)} placeholder="0" />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value)}>
              <option>Received</option><option>Ground</option><option>Collected</option>
            </select>
          </Field>
        </div>
        <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. damp wheat, customer asked for fine grind" /></Field>
        {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
        <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={onClose}>Cancel</Btn><SaveBtn saving={saving} label={editing ? 'Save changes' : 'Add job'} /></div>
      </form>
    </Modal>
  );
}

export function Jobs({ s, save, role, customerId }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [filter, setFilter] = useState('all');
  const t = weekJobTotals(s);

  let jobs = [...s.jobs].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (role === 'customer' && customerId) jobs = jobs.filter((j) => j.customerId === customerId);
  if (filter === 'flagged') jobs = jobs.filter((j) => isFlaggedJob(s, j));
  if (filter === 'due') jobs = jobs.filter((j) => j.status !== 'Collected');
  if (filter === 'unpaid') jobs = jobs.filter((j) => jobOutstanding(j) > 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Grinding Jobs" sub={`48 jobs this week · ${fmtKg(t.wheatIn)} wheat in · ${fmtKg(t.flourOut)} flour out · ${t.extraction.toFixed(1)}% extraction`}
          right={role !== 'customer' && <Btn onClick={() => { setEditing(null); setShowForm(true); }}>+ New Grinding Job</Btn>} />
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {['all', 'flagged', 'due', 'unpaid'].map((k) => (
            <Btn key={k} variant={filter === k ? 'primary' : 'outline'} onClick={() => setFilter(k)}>
              {k === 'all' ? 'All jobs' : k === 'flagged' ? `Low extraction (${t.flagged.length})` : k === 'due' ? 'Due for collection' : 'Unpaid'}
            </Btn>
          ))}
        </div>
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Customer</Th><Th>Wheat in</Th><Th>Flour out</Th><Th>Extraction</Th><Th>Charge</Th><Th>Paid</Th><Th>Status</Th><Th></Th></tr></thead>
          <tbody>
            {jobs.map((j) => {
              const ext = extractionPct(j);
              const flagged = isFlaggedJob(s, j);
              return (
                <tr key={j.id}>
                  <Td>{fmtDate(j.date)}</Td>
                  <Td><b>{customerById(s, j.customerId)?.name || '-'}</b></Td>
                  <Td>{fmtKg(j.wheatKg)}</Td>
                  <Td>{fmtKg(j.flourKg)}<br /><span className="text-xs text-[#a8a29e]">Bran {fmtKg(j.branKg)}</span></Td>
                  <Td><b className={flagged ? 'text-[#9b1c1c]' : ''}>{ext.toFixed(1)}%</b>{flagged && <><br /><Badge tone="red">Low extraction</Badge></>}</Td>
                  <Td>{fmtPKR(j.charge)}</Td>
                  <Td>{fmtPKR(j.paid)}{jobOutstanding(j) > 0 && <><br /><span className="text-xs font-semibold text-[#9b1c1c]">Owes {fmtPKR(jobOutstanding(j))}</span></>}</Td>
                  <Td><Badge tone={statusTone(j.status)}>{j.status}</Badge>{j.note && <><br /><span className="text-xs text-[#a8a29e]">{j.note}</span></>}</Td>
                  <Td>
                    {role !== 'customer' && <Btn variant="ghost" onClick={() => { setEditing(j); setShowForm(true); }}>Edit</Btn>}
                    {role !== 'customer' && j.status !== 'Collected' && <Btn variant="ghost" onClick={() => save({ ...s, jobs: s.jobs.map((x) => x.id === j.id ? { ...x, status: 'Collected' } : x) })}>Mark collected</Btn>}
                    {role !== 'customer' && <Btn variant="ghost" onClick={() => setConfirm(j)}>Delete</Btn>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        {jobs.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No jobs match this filter.</p>}
      </Card>
      {showForm && <JobForm s={s} save={save} editing={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
      {confirm && (
        <ConfirmModal title="Delete this job?"
          body={`Delete the ${fmtKg(confirm.wheatKg)} wheat job for ${customerById(s, confirm.customerId)?.name} on ${fmtDate(confirm.date)}? The charge of ${fmtPKR(confirm.charge)} is removed from the ledger.`}
          confirmLabel="Yes, delete job"
          onConfirm={() => { save({ ...s, jobs: s.jobs.filter((x) => x.id !== confirm.id) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Flour Sales
export function FlourSales({ s, save, role }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ date: todayISO(), kg: 10, type: 'Chakki Atta', payment: 'Cash', method: 'Cash', customerId: s.customers.filter((c) => !c.archived)[0]?.id || '', buyerName: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const ft = flourTotals(s);
  const rate = f.type === 'Fine Atta' ? s.settings.fineAttaRate : s.settings.flourRate;

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const res = addFlourSale(s, { ...f, rate });
    if (!res.added) { setError(res.error || 'Could not save the sale.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    setShowForm(false);
  };

  const rows = [...s.flourSales].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Flour Sales" sub={`${fmtKg(ft.kg)} sold this week · ${fmtPKR(ft.revenue)} (cash ${fmtPKR(ft.cash)} / khata ${fmtPKR(ft.khata)}) · stock ${fmtKg(flourStockKg(s))}`}
          right={role !== 'customer' && <Btn onClick={() => setShowForm(true)}>+ New Flour Sale</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Buyer</Th><Th>Type</Th><Th>Weight</Th><Th>Rate</Th><Th>Amount</Th><Th>Payment</Th><Th></Th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>{fmtDate(r.date)}</Td>
                <Td><b>{r.buyerName}</b>{r.customerId && <><br /><span className="text-xs text-[#a8a29e]">Khata customer</span></>}</Td>
                <Td>{r.type}</Td>
                <Td>{fmtKg(r.kg)}</Td>
                <Td>{fmtPKR(r.rate)}/kg</Td>
                <Td><b>{fmtPKR(r.amount)}</b></Td>
                <Td><Badge tone={r.payment === 'Cash' ? 'green' : 'amber'}>{r.payment === 'Cash' ? `${r.method}` : 'Khata'}</Badge>{r.payment === 'Khata' && r.paid < r.amount && <><br /><span className="text-xs font-semibold text-[#9b1c1c]">Owes {fmtPKR(r.amount - r.paid)}</span></>}</Td>
                <Td>{role !== 'customer' && r.payment === 'Khata' && r.paid < r.amount && <Btn variant="ghost" onClick={() => save({ ...s, flourSales: s.flourSales.map((x) => x.id === r.id ? { ...x, paid: x.amount } : x) })}>Mark paid</Btn>}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="New Flour Sale" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Flour type">
                <select className={inputCls} value={f.type} onChange={(e) => set('type', e.target.value)}>
                  <option>Chakki Atta</option><option>Fine Atta</option>
                </select>
              </Field>
              <Field label="Weight (kg)" hint={`Flour in stock: ${fmtKg(flourStockKg(s))}. A sale beyond stock is blocked.`}>
                <input type="number" min="0.1" step="0.1" className={inputCls} value={f.kg} onChange={(e) => set('kg', e.target.value)} required />
              </Field>
              <Field label="Payment">
                <select className={inputCls} value={f.payment} onChange={(e) => set('payment', e.target.value)}>
                  <option value="Cash">Cash (received now)</option>
                  <option value="Khata">Khata (customer owes)</option>
                </select>
              </Field>
              {f.payment === 'Cash' && (
                <Field label="Received via">
                  <select className={inputCls} value={f.method} onChange={(e) => set('method', e.target.value)}>
                    <option>Cash</option><option>Bank</option><option>JazzCash</option>
                  </select>
                </Field>
              )}
              {f.payment === 'Khata' && (
                <Field label="Khata customer">
                  <select className={inputCls} value={f.customerId} onChange={(e) => set('customerId', e.target.value)}>
                    {s.customers.filter((c) => !c.archived && c.khataAllowed).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
              )}
              {f.payment === 'Cash' && <Field label="Buyer name"><input className={inputCls} value={f.buyerName} onChange={(e) => set('buyerName', e.target.value)} placeholder="Walk-in" /></Field>}
            </div>
            <p className="text-sm text-[#78716c]">Amount: <b>{fmtPKR((Number(f.kg) || 0) * rate)}</b> at {fmtPKR(rate)}/kg.</p>
            {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record sale" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Stock
export function Stock({ s, save }) {
  const [showBatch, setShowBatch] = useState(false);
  const [bf, setBf] = useState({ date: todayISO(), wheatKg: 200, flourKg: 190, note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setBf((p) => ({ ...p, [k]: v }));
  const wheatKg = wheatStockKg(s);
  const flourKg = flourStockKg(s);
  const branKg = branStockKg(s);

  const onBatch = (e) => {
    e.preventDefault();
    if (saving) return;
    const wheat = Number(bf.wheatKg);
    const flour = Number(bf.flourKg);
    if (!(wheat > 0) || !(flour > 0) || flour > wheat) { setError('Flour out must be positive and not more than wheat in.'); return; }
    if (wheat > wheatKg) { setError(`Not enough wheat in stock: only ${fmtKg(wheatKg)} available.`); return; }
    setSaving(true);
    save({ ...s, production: [...s.production, { id: uid('bat-'), date: bf.date, wheatKg: wheat, flourKg: flour, branKg: Math.round((wheat - flour) * 100) / 100, note: bf.note }] });
    setSaving(false);
    setShowBatch(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Wheat stock" value={`${fmtKg(wheatKg)}`} sub={`${wheatStockSacks(s)} sacks of ${s.settings.sackKg} kg · opening ${s.settings.openingWheatSacks} sacks + purchased ${fmtKg(wheatPurchasedKg(s))} − ground ${fmtKg(productionWheatKg(s))}`} tone={wheatKg < s.settings.wheatLowKg ? 'red' : undefined} />
        <Stat label="Flour stock" value={fmtKg(flourKg)} sub={`Produced ${fmtKg(productionFlourKg(s))} − sold ${fmtKg(flourTotals(s).kg)}`} tone={flourKg < s.settings.flourLowKg ? 'red' : undefined} />
        <Stat label="Bran (choker) stock" value={fmtKg(branKg)} sub={`From jobs + own batches, minus ${fmtKg(s.branSales.reduce((a, b) => a + b.kg, 0))} sold`} />
      </div>
      <Card>
        <CardHead title="Own flour production" sub="Wheat ground for the shop's own flour sales — customer wheat never enters shop stock"
          right={<Btn onClick={() => setShowBatch(true)}>+ New Production Batch</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Wheat in</Th><Th>Flour out</Th><Th>Bran</Th><Th>Extraction</Th><Th>Note</Th></tr></thead>
          <tbody>
            {[...s.production].sort((a, b) => b.date.localeCompare(a.date)).map((b) => (
              <tr key={b.id}>
                <Td>{fmtDate(b.date)}</Td>
                <Td>{fmtKg(b.wheatKg)}</Td>
                <Td>{fmtKg(b.flourKg)}</Td>
                <Td>{fmtKg(b.branKg)}</Td>
                <Td>{((b.flourKg / b.wheatKg) * 100).toFixed(1)}%</Td>
                <Td>{b.note}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Bran sales" sub="Bran (choker) sold to feed buyers — 50 kg @ Rs 40 = Rs 2,000 this week" />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Buyer</Th><Th>Weight</Th><Th>Rate</Th><Th>Amount</Th><Th>Payment</Th></tr></thead>
          <tbody>
            {s.branSales.map((b) => (
              <tr key={b.id}>
                <Td>{fmtDate(b.date)}</Td>
                <Td><b>{b.buyerName}</b></Td>
                <Td>{fmtKg(b.kg)}</Td>
                <Td>{fmtPKR(b.rate)}/kg</Td>
                <Td><b>{fmtPKR(b.amount)}</b></Td>
                <Td><Badge tone="amber">{b.payment}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Packaging" sub="Bags used for flour sales — tracked separately from flour weight" />
        <div className="p-4 text-sm">
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>1 kg bags</span><b>Used this week: 120</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>5 kg bags</span><b>Used this week: 96</b></p>
          <p className="flex justify-between py-2"><span>10 kg bags</span><b>Used this week: 22</b></p>
          <p className="pt-1 text-xs text-[#a8a29e]">Packaging cost is recorded under Expenses → Misc.</p>
        </div>
      </Card>
      {showBatch && (
        <Modal title="New Production Batch" onClose={() => setShowBatch(false)}>
          <form className="space-y-3" onSubmit={onBatch}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input type="date" className={inputCls} value={bf.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Wheat in (kg)" hint={`Wheat in stock: ${fmtKg(wheatKg)}`}><input type="number" min="1" step="0.1" className={inputCls} value={bf.wheatKg} onChange={(e) => set('wheatKg', e.target.value)} required /></Field>
              <Field label="Flour out (kg)"><input type="number" min="0.1" step="0.1" className={inputCls} value={bf.flourKg} onChange={(e) => set('flourKg', e.target.value)} required /></Field>
              <Field label="Note"><input className={inputCls} value={bf.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. chakki atta batch" /></Field>
            </div>
            {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowBatch(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record batch" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
