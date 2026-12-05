import { useEffect, useState } from 'react';
import { api, money } from '../../api.js';
import { Spinner, StatusBadge } from '../../components/UI.jsx';

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api('/orders/admin/stats').then(setS).catch(() => setS({ orders: 0, revenue: 0, products: 0, byStatus: [] })); }, []);
  if (!s) return <Spinner />;
  const box = (label, value) => <div className="card p-4"><p className="text-sm text-ink/60">{label}</p><p className="font-display text-2xl font-bold">{value}</p></div>;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-3">{box('Total orders', s.orders)}{box('Revenue (excl. cancelled)', money(s.revenue))}{box('Products', s.products)}</div>
      <div className="card p-4">
        <h2 className="mb-2 font-semibold">Orders by status</h2>
        {s.byStatus.length === 0 && <p className="text-sm text-ink/60">No orders yet.</p>}
        <div className="flex flex-wrap gap-4">{s.byStatus.map((b) => <div key={b._id} className="flex items-center gap-2"><StatusBadge status={b._id} /><b>{b.count}</b></div>)}</div>
      </div>
    </div>
  );
}
