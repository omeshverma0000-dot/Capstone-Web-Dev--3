import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Empty, Spinner, StatusBadge } from '../components/UI.jsx';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const notify = useToast();
  const [o, setO] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api(`/orders/${id}`).then(setO).catch(() => setMissing(true)); }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try { setO(await api(`/orders/${id}/cancel`, { method: 'PUT' })); notify('Order cancelled'); } catch (e) { notify(e.message, 'error'); }
  };

  if (missing) return <Empty title="Order not found" to="/orders" cta="My orders" />;
  if (!o) return <Spinner />;
  const step = STEPS.indexOf(o.orderStatus);
  const a = o.addressSnapshot;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {state?.placed && <div className="rounded-lg bg-brand-soft p-4 font-medium text-brand-dark">Order confirmed. Payment status: {o.paymentStatus}.</div>}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Order #{o._id.slice(-6).toUpperCase()}</h1>
        <StatusBadge status={o.orderStatus} />
      </div>
      {o.orderStatus !== 'Cancelled' && (
        <ol className="card flex justify-between p-4 text-xs">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex-1 text-center ${i <= step ? 'font-bold text-brand' : 'text-ink/40'}`}>
              <div className={`mx-auto mb-1 h-3 w-3 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />{s}
            </li>
          ))}
        </ol>
      )}
      <div className="card p-4 text-sm">
        {o.items.map((i, k) => <div key={k} className="flex justify-between py-0.5"><span>{i.name} x {i.quantity}{i.variant && ` (${i.variant})`}</span><span>{money(i.price * i.quantity)}</span></div>)}
        <hr className="my-2 border-line" />
        <div className="flex justify-between"><span>Shipping</span><span>{money(o.totals.shipping)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>{money(o.totals.tax)}</span></div>
        <div className="flex justify-between font-bold"><span>Total</span><span>{money(o.totals.total)}</span></div>
      </div>
      <div className="card p-4 text-sm"><b>Deliver to</b><br />{a.fullName}, {a.phone}<br />{a.line1}, {a.city}, {a.state} {a.pincode}</div>
      {['Placed', 'Confirmed'].includes(o.orderStatus) && <button className="btn-danger" onClick={cancel}>Cancel order</button>}
    </div>
  );
}
