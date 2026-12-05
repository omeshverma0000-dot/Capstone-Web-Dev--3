import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api.js';
import { Empty, Spinner, StatusBadge } from '../components/UI.jsx';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api('/orders/mine').then(setOrders).catch(() => setOrders([])); }, []);
  if (!orders) return <Spinner />;
  if (!orders.length) return <Empty title="No orders yet" hint="Your orders will show up here." to="/products" cta="Start shopping" />;
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">My orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="card flex flex-wrap items-center justify-between gap-2 p-4 hover:border-brand">
            <div>
              <p className="font-semibold">Order #{o._id.slice(-6).toUpperCase()}</p>
              <p className="text-xs text-ink/60">{new Date(o.createdAt).toLocaleDateString()} - {o.items.length} item(s)</p>
            </div>
            <StatusBadge status={o.orderStatus} />
            <p className="font-display font-bold">{money(o.totals.total)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
