// Flour Chakki Ledger — app shell: sidebar nav, role switcher, view routing.
// Roles: Owner (everything) / Munshi (no Money & P&L, no Wheat Purchases,
// no Settings) / Customer (own jobs, own khata, own balance only, via
// customer picker). Access is enforced per route here AND in the views.
import React, { useState } from 'react';
import { loadStore, saveStore, fmtPKR, fmtKg, todayISO, canView, weekJobTotals, flourTotals, khataTotals, wheatStockKg, flourStockKg, customerById } from './lib/data.js';
import { Dashboard, Customers, Jobs, FlourSales, Stock } from './views/ops.jsx';
import { Khata, PnL, Purchases, Expenses, Staff, Reminders, Reports } from './views/money.jsx';
import { Settings, Roles, Chat } from './views/admin.jsx';

const NAV = [
  { section: 'Operations' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'customers', label: 'Customers' },
  { id: 'jobs', label: 'Grinding Jobs' },
  { id: 'flour', label: 'Flour Sales' },
  { id: 'stock', label: 'Stock' },
  { id: 'khata', label: 'Khata & Payments' },
  { section: 'Money' },
  { id: 'pnl', label: 'Money & P&L' },
  { id: 'purchases', label: 'Wheat Purchases' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'staff', label: 'Staff & Attendance' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'reports', label: 'Reports' },
  { section: 'Admin' },
  { id: 'settings', label: 'Settings' },
  { id: 'roles', label: 'Roles & Access' },
  { id: 'chat', label: 'Chakki Chat' },
];

export default function App() {
  const [store, setStore] = useState(() => loadStore());
  const [view, setView] = useState('dashboard');
  const [role, setRole] = useState('owner');
  const [customerId, setCustomerId] = useState(store.customers[0]?.id || '');

  const save = (next) => { saveStore(next); setStore({ ...next }); };

  const visibleNav = NAV.filter((n) => !n.id || canView(role, n.id));
  const activeView = canView(role, view) ? view : 'dashboard';

  const renderView = () => {
    const props = { s: store, save, role, customerId, go: setView };
    switch (activeView) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'customers': return <Customers {...props} />;
      case 'jobs': return <Jobs {...props} />;
      case 'flour': return <FlourSales {...props} />;
      case 'stock': return <Stock {...props} />;
      case 'khata': return <Khata {...props} />;
      case 'pnl': return <PnL {...props} />;
      case 'purchases': return <Purchases {...props} />;
      case 'expenses': return <Expenses {...props} />;
      case 'staff': return <Staff {...props} />;
      case 'reminders': return <Reminders {...props} />;
      case 'reports': return <Reports {...props} />;
      case 'settings': return <Settings {...props} />;
      case 'roles': return <Roles {...props} />;
      case 'chat': return <Chat {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  const t = weekJobTotals(store);
  const f = flourTotals(store);
  const k = khataTotals(store);
  const flagged = t.flagged.length;

  return (
    <div className="no-print flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-[#78350f] bg-[#78350f] text-white lg:min-h-screen lg:w-60 lg:border-b-0">
        <div className="px-4 py-4">
          <h1 className="text-lg font-bold leading-tight">Flour Chakki Ledger</h1>
          <p className="text-xs text-[#fde68a]">{store.settings.shopName}</p>
          <p className="mt-1 text-[11px] text-[#fcd34d]">Grinding charges · flour sales · khata · P&amp;L</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible">
          {visibleNav.map((n) =>
            n.section ? (
              <p key={n.section} className="hidden px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#fcd34d] lg:block">{n.section}</p>
            ) : (
              <button key={n.id} onClick={() => setView(n.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-left text-sm font-semibold ${activeView === n.id ? 'bg-[#92400e] text-white' : 'text-[#fef3c7] hover:bg-[#92400e]/60'}`}>
                {n.label}
              </button>
            )
          )}
        </nav>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#fde9c8] bg-white px-4 py-3">
          <p className="text-sm text-[#78716c]">
            Week 5–11 Dec 2026 · <b className="text-[#292524]">{store.customers.filter((c) => !c.archived).length} customers</b> · {t.count} jobs
            {flagged > 0 && <span> · <b className="text-[#9b1c1c]">{flagged} low-extraction job{flagged > 1 ? 's' : ''}</b></span>}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[#78716c]">Role:</span>
            <select className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 font-semibold" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="owner">Owner</option>
              <option value="munshi">Munshi</option>
              <option value="customer">Customer</option>
            </select>
            {role === 'customer' && (
              <>
                <span className="font-semibold text-[#78716c]">Customer:</span>
                <select className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 font-semibold" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  {store.customers.filter((c) => !c.archived).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </>
            )}
          </div>
        </header>
        <div className="mx-auto max-w-6xl p-4">{renderView()}</div>
        <footer className="pb-6 pt-2 text-center text-xs text-[#a8a29e]">Aata saaf, hisaab saaf.</footer>
      </main>
    </div>
  );
}
