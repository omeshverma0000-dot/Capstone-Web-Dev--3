import { useEffect, useState } from 'react';
import { api, money } from '../../api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Empty, Spinner } from '../../components/UI.jsx';

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const notify = useToast();
  const [orders, setOrders] = useState(null);
  useEffect(() => { api('/orders/admin/all').then(setOrders).catch(() => setOrders([])); }, []);

  const change = async (id, status) => {
    try {
      const u = await api(`/orders/${id}/status`, { method: 'PUT', body: { status } });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, orderStatus: u.orderStatus } : o)));
      notify('Status updated');
    } catch (e) { notify(e.message, 'error'); }
  };

  if (!orders) return <Spinner />;
  if (!orders.length) return <Empty title="No orders yet" />;
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Orders</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-mist"><tr><th className="p-3">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-b border-line last:border-0">
                <td className="p-3 font-medium">#{o._id.slice(-6).toUpperCase()}</td>
                <td>{o.user?.name}<br /><span className="text-xs text-ink/60">{o.user?.email}</span></td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>{money(o.totals.total)}</td>
                <td>{o.paymentStatus}</td>
                <td>
                  <select className="input w-32" value={o.orderStatus} onChange={(e) => change(o._id, e.target.value)} aria-label="Order status">
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
