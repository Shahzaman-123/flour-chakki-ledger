// Admin views: Settings, Roles & Access, Chakki Chat.
import React, { useState } from 'react';
import { fmtPKR, fmtKg, fmtDate, todayISO, buildSeed, weekJobTotals, flourTotals, khataTotals, weekPnL, customerBalance, customerById, answerOffline, askGroq } from '../lib/data.js';
import { Card, CardHead, Btn, Badge, Field, inputCls, ConfirmModal, TableWrap, Th, Td } from '../components/ui.jsx';
import { SaveBtn } from './ops.jsx';

// ---------------------------------------------------------------- Settings (owner only)
export function Settings({ s, save }) {
  const [f, setF] = useState({
    shopName: s.settings.shopName,
    owner: s.settings.owner,
    phone: s.settings.phone,
    whatsapp: s.settings.whatsapp,
    address: s.settings.address,
    grindingChargePerKg: s.settings.grindingChargePerKg,
    flourRate: s.settings.flourRate,
    fineAttaRate: s.settings.fineAttaRate,
    branRate: s.settings.branRate,
    wheatPurchaseRate: s.settings.wheatPurchaseRate,
    extractionWarning: s.settings.extractionWarning,
    dailyCapacityKg: s.settings.dailyCapacityKg,
    wheatLowKg: s.settings.wheatLowKg,
    flourLowKg: s.settings.flourLowKg,
    groqKey: s.settings.groqKey || '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmReload, setConfirmReload] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    save({
      ...s,
      settings: {
        ...s.settings,
        shopName: f.shopName, owner: f.owner, phone: f.phone, whatsapp: f.whatsapp, address: f.address,
        grindingChargePerKg: Number(f.grindingChargePerKg), flourRate: Number(f.flourRate),
        fineAttaRate: Number(f.fineAttaRate), branRate: Number(f.branRate),
        wheatPurchaseRate: Number(f.wheatPurchaseRate), extractionWarning: Number(f.extractionWarning),
        dailyCapacityKg: Number(f.dailyCapacityKg), wheatLowKg: Number(f.wheatLowKg), flourLowKg: Number(f.flourLowKg),
        groqKey: f.groqKey.trim(),
      },
    });
    setSaving(false);
    setSavedMsg('Settings saved.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Settings" sub="Owner only — rates, thresholds, contact details and the Groq API key for Chakki Chat" />
        <form className="space-y-3 p-4" onSubmit={onSave}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Shop name"><input className={inputCls} value={f.shopName} onChange={(e) => set('shopName', e.target.value)} required /></Field>
            <Field label="Owner name"><input className={inputCls} value={f.owner} onChange={(e) => set('owner', e.target.value)} required /></Field>
            <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} required /></Field>
            <Field label="WhatsApp"><input className={inputCls} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} required /></Field>
            <Field label="Address"><input className={inputCls} value={f.address} onChange={(e) => set('address', e.target.value)} required /></Field>
            <Field label="Grinding charge per kg (Rs)"><input type="number" min="0" className={inputCls} value={f.grindingChargePerKg} onChange={(e) => set('grindingChargePerKg', e.target.value)} required /></Field>
            <Field label="Chakki atta rate per kg (Rs)"><input type="number" min="0" className={inputCls} value={f.flourRate} onChange={(e) => set('flourRate', e.target.value)} required /></Field>
            <Field label="Fine atta rate per kg (Rs)"><input type="number" min="0" className={inputCls} value={f.fineAttaRate} onChange={(e) => set('fineAttaRate', e.target.value)} required /></Field>
            <Field label="Bran (choker) rate per kg (Rs)"><input type="number" min="0" className={inputCls} value={f.branRate} onChange={(e) => set('branRate', e.target.value)} required /></Field>
            <Field label="Wheat purchase rate per kg (Rs)"><input type="number" min="0" className={inputCls} value={f.wheatPurchaseRate} onChange={(e) => set('wheatPurchaseRate', e.target.value)} required /></Field>
            <Field label="Extraction warning threshold (%)"><input type="number" min="50" max="100" className={inputCls} value={f.extractionWarning} onChange={(e) => set('extractionWarning', e.target.value)} required /></Field>
            <Field label="Daily grinding capacity (kg)"><input type="number" min="0" className={inputCls} value={f.dailyCapacityKg} onChange={(e) => set('dailyCapacityKg', e.target.value)} required /></Field>
            <Field label="Wheat low-stock threshold (kg)"><input type="number" min="0" className={inputCls} value={f.wheatLowKg} onChange={(e) => set('wheatLowKg', e.target.value)} required /></Field>
            <Field label="Flour low-stock threshold (kg)"><input type="number" min="0" className={inputCls} value={f.flourLowKg} onChange={(e) => set('flourLowKg', e.target.value)} required /></Field>
            <Field label="Groq API key" hint="Stored only in this browser (localStorage). Get one free at console.groq.com. Leave empty to use the offline answers. Never paste the key anywhere else.">
              <input type="password" className={inputCls} value={f.groqKey} onChange={(e) => set('groqKey', e.target.value)} placeholder="gsk_..." autoComplete="off" />
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <SaveBtn saving={saving} label="Save Settings" />
            {savedMsg && <span className="text-sm font-semibold text-[#166534]">{savedMsg}</span>}
          </div>
        </form>
      </Card>
      <Card>
        <CardHead title="Demo data" sub="Reload restores the 5–11 Dec 2026 demo ledger. Clear removes everything — use with care." />
        <div className="flex flex-wrap gap-2 p-4">
          <Btn variant="outline" onClick={() => setConfirmReload(true)}>Reload demo data</Btn>
          <Btn variant="danger" onClick={() => setConfirmClear(true)}>Clear all data</Btn>
        </div>
        <div className="border-t border-[#fef3c7] p-4">
          <h3 className="text-sm font-bold">Backup (owner only)</h3>
          <p className="mt-1 text-xs text-[#a8a29e]">A JSON backup of the whole ledger lives here in Settings only — it is never offered as a download from Reports. Copy it if you need an off-device copy.</p>
          <textarea className={`${inputCls} mt-2 h-24 font-mono text-[11px]`} readOnly value={JSON.stringify(s)} onFocus={(e) => e.target.select()} />
        </div>
      </Card>
      {confirmReload && (
        <ConfirmModal title="Reload demo data?"
          body="This replaces ALL current data (including any edits you made) with the original 5–11 Dec 2026 demo ledger."
          confirmLabel="Yes, reload demo data"
          onConfirm={() => { save(buildSeed()); setConfirmReload(false); }}
          onClose={() => setConfirmReload(false)} />
      )}
      {confirmClear && (
        <ConfirmModal title="Clear all data?"
          body="This deletes every customer, job, sale, purchase, expense and receipt. The app will start empty. This cannot be undone — reload demo data afterwards if you need the demo back."
          confirmLabel="Yes, clear everything"
          onConfirm={() => {
            save({ settings: s.settings, customers: [], jobs: [], flourSales: [], suppliers: [], purchases: [], production: [], branSales: [], receipts: [], expenses: [], staff: [], attendance: [], reminders: [] });
            setConfirmClear(false);
          }}
          onClose={() => setConfirmClear(false)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Roles & Access
export function Roles() {
  const rows = [
    { view: 'Dashboard', owner: 'Full shop view', munshi: 'Full shop view', customer: 'Own figures only' },
    { view: 'Customers', owner: 'Full CRUD', munshi: 'Full CRUD', customer: 'Hidden' },
    { view: 'Grinding Jobs', owner: 'Full CRUD', munshi: 'Full CRUD', customer: 'Own jobs only' },
    { view: 'Flour Sales', owner: 'Full CRUD', munshi: 'Full CRUD', customer: 'Hidden' },
    { view: 'Stock', owner: 'Full view', munshi: 'Full view', customer: 'Hidden' },
    { view: 'Khata & Payments', owner: 'Full view + receipts', munshi: 'Full view + receipts', customer: 'Own khata only' },
    { view: 'Money & P&L', owner: 'Full view', munshi: 'Hidden', customer: 'Hidden' },
    { view: 'Wheat Purchases', owner: 'Full CRUD', munshi: 'Hidden (supplier rates)', customer: 'Hidden' },
    { view: 'Expenses', owner: 'Full CRUD', munshi: 'Full CRUD', customer: 'Hidden' },
    { view: 'Staff & Attendance', owner: 'Full view + self-mark', munshi: 'Full view + self-mark', customer: 'Hidden' },
    { view: 'Reminders', owner: 'Full view', munshi: 'Full view', customer: 'Hidden' },
    { view: 'Reports', owner: 'Full view + print', munshi: 'Full view + print', customer: 'Hidden' },
    { view: 'Settings', owner: 'Full control', munshi: 'Hidden', customer: 'Hidden' },
    { view: 'Roles & Access', owner: 'View', munshi: 'View', customer: 'View' },
    { view: 'Chakki Chat', owner: 'Ask anything', munshi: 'Ask anything', customer: 'Own figures only' },
  ];
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Roles & Access" sub="What each role can see and do. Switch roles from the header to check a view. Access is enforced on every route, not just by hiding the menu." />
        <TableWrap>
          <thead><tr><Th>View</Th><Th>Owner</Th><Th>Munshi</Th><Th>Customer</Th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.view}><Td><b>{r.view}</b></Td><Td>{r.owner}</Td><Td>{r.munshi}</Td><Td>{r.customer}</Td></tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Chakki Chat
export function Chat({ s, role, customerId }) {
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const contextSummary = () => {
    const t = weekJobTotals(s);
    const f = flourTotals(s);
    const k = khataTotals(s);
    const p = weekPnL(s);
    return [
      `Week 5-11 Dec 2026: ${t.count} grinding jobs, ${t.wheatIn} kg wheat in, ${t.flourOut} kg flour out, extraction ${t.extraction.toFixed(1)}%.`,
      `Grinding charges ${fmtPKR(t.charges)} (collected ${fmtPKR(t.collected)}, outstanding ${fmtPKR(t.outstanding)}).`,
      `Flour sales ${fmtPKR(f.revenue)} for ${f.kg} kg (cash ${fmtPKR(f.cash)}, khata ${fmtPKR(f.khata)}).`,
      `Customer khata outstanding ${fmtPKR(k.total)}; top ${k.top ? `${k.top.customer.name} ${fmtPKR(k.top.balance)}` : 'none'}.`,
      `Week profit ${fmtPKR(p.profit)} (revenue ${fmtPKR(p.revenue)}, flour COGS ${fmtPKR(p.cogs)}, expenses ${fmtPKR(p.expenses)}).`,
    ].join('\n');
  };

  const ask = async (e) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setError('');
    setQ('');
    setMessages((m) => [...m, { from: 'you', text: question }]);
    // Customer role: only their own figures — answer offline from a scoped
    // summary so no other customer's numbers leak into the chat.
    const scoped = role === 'customer' && customerId
      ? { ...s, jobs: s.jobs.filter((j) => j.customerId === customerId), flourSales: s.flourSales.filter((r) => r.customerId === customerId), customers: s.customers.filter((c) => c.id === customerId) }
      : s;
    try {
      const key = (s.settings.groqKey || '').trim();
      let answer;
      if (key) {
        answer = await askGroq(key, question, contextSummary());
      } else {
        answer = answerOffline(scoped, question);
      }
      setMessages((m) => [...m, { from: 'chakki', text: answer }]);
    } catch (err) {
      // No key, or Groq failed — the offline answer is always available.
      setMessages((m) => [...m, { from: 'chakki', text: answerOffline(scoped, question) }]);
      setError(`Groq is unavailable (${err.message}) — answered from the live ledger instead.`);
    }
    setBusy(false);
  };

  const suggestions = [
    'Which customer still owes khata?',
    'How much wheat did we grind this week?',
    'What is the week profit?',
    'How much cash came in this week?',
    'What is the wheat stock?',
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Chakki Chat" sub={s.settings.groqKey ? 'Groq AI answers from live ledger data (key saved in Settings).' : 'No Groq key saved — answering from the live ledger (offline). Add a key in Settings for AI answers.'} />
        <div className="space-y-3 p-4">
          {messages.length === 0 && <p className="text-sm text-[#a8a29e]">Ask about khata, grinding, profit, cash, stock, suppliers, expenses or sales — every answer uses real figures from this ledger, never invented numbers.</p>}
          {messages.map((m, i) => (
            <div key={i} className={`rounded-lg px-3 py-2 text-sm ${m.from === 'you' ? 'ml-8 bg-[#ffedd5] text-right' : 'mr-8 bg-[#f5f5f4]'}`}>
              <b className="block text-xs text-[#a8a29e]">{m.from === 'you' ? 'You' : 'Chakki Chat'}</b>
              {m.text}
            </div>
          ))}
          {busy && <p className="text-sm text-[#a8a29e]">Thinking...</p>}
          {error && <p className="rounded-lg bg-[#fef3c7] px-3 py-2 text-sm font-semibold text-[#92400e]">{error}</p>}
          <form onSubmit={ask} className="flex gap-2">
            <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about the chakki..." disabled={busy} />
            <Btn type="submit" disabled={busy || !q.trim()}>{busy ? 'Thinking...' : 'Ask'}</Btn>
          </form>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((sg) => (
              <button key={sg} type="button" onClick={() => setQ(sg)} className="rounded-full border border-[#fde9c8] bg-[#fffbeb] px-3 py-1 text-xs font-semibold text-[#78350f] hover:bg-[#ffedd5]">{sg}</button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
