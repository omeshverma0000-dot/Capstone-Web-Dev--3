import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Empty, ErrorBox, Spinner } from '../components/UI.jsx';

const blank = { fullName: '', phone: '', line1: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const { refreshCart } = useAuth();
  const notify = useToast();
  const nav = useNavigate();
  const [cart, setCart] = useState(null);
  const [addrs, setAddrs] = useState([]);
  const [sel, setSel] = useState('');
  const [form, setForm] = useState(blank);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api('/cart'), api('/auth/me')]).then(([c, me]) => {
      setCart(c); setAddrs(me.addresses);
      if (me.addresses[0]) setSel(me.addresses[0]._id); else setShowForm(true);
    }).catch((e) => setError(e.message));
  }, []);

  const addAddress = async (e) => {
    e.preventDefault(); setError('');
    if (!form.fullName || !form.line1 || !form.city) return setError('Name, address and city are required');
    if (form.pincode.length < 5) return setError('Enter a valid pincode');
    try {
      const list = await api('/auth/addresses', { method: 'POST', body: form });
      setAddrs(list); setSel(list[list.length - 1]._id); setForm(blank); setShowForm(false);
    } catch (err) { setError(err.message); }
  };

  const pay = async (paymentSuccess) => {
    setError('');
    if (!sel) return setError('Select a delivery address');
    setBusy(true);
    try {
      const order = await api('/orders/checkout', { method: 'POST', body: { addressId: sel, paymentSuccess } });
      await refreshCart();
      notify('Order placed');
      nav(`/orders/${order._id}`, { state: { placed: true } });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (!cart) return error ? <ErrorBox message={error} /> : <Spinner />;
  const items = cart.items.filter((i) => i.product);
  if (!items.length) return <Empty title="Your cart is empty" to="/products" cta="Browse products" />;
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = subtotal > 999 ? 0 : 49, tax = +(subtotal * 0.05).toFixed(2);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Checkout</h1>
        <ErrorBox message={error} />
        <section className="card p-4">
          <h2 className="mb-2 font-semibold">Delivery address</h2>
          {addrs.map((a) => (
            <label key={a._id} className="mb-2 flex cursor-pointer gap-2 rounded-lg border border-line p-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
              <input type="radio" name="addr" checked={sel === a._id} onChange={() => setSel(a._id)} />
              <span><b>{a.fullName}</b> ({a.phone})<br />{a.line1}, {a.city}, {a.state} {a.pincode}</span>
            </label>
          ))}
          {!showForm && <button className="btn-ghost mt-1" onClick={() => setShowForm(true)}>Add new address</button>}
          {showForm && (
            <form onSubmit={addAddress} className="mt-2 grid gap-2 sm:grid-cols-2">
              {[['fullName', 'Full name'], ['phone', 'Phone'], ['line1', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']].map(([k, l]) => (
                <div key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}>
                  <label className="label" htmlFor={k}>{l}</label>
                  <input id={k} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                </div>
              ))}
              <div className="flex gap-2 sm:col-span-2">
                <button className="btn-primary">Save address</button>
                {addrs.length > 0 && <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>}
              </div>
            </form>
          )}
        </section>
        <section className="card p-4">
          <h2 className="font-semibold">Payment (simulated)</h2>
          <p className="mt-1 text-sm text-ink/70">This is a test payment. No card details are collected or stored.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-accent" disabled={busy} onClick={() => pay(true)}>{busy ? 'Processing...' : `Pay ${money(subtotal + shipping + tax)} (test success)`}</button>
            <button className="btn-ghost" disabled={busy} onClick={() => pay(false)}>Simulate failed payment</button>
          </div>
        </section>
      </div>
      <aside className="card h-fit p-4 text-sm">
        <h2 className="mb-2 font-semibold">Order summary</h2>
        {items.map((i) => <div key={i._id} className="flex justify-between py-0.5"><span>{i.product.name} x {i.quantity}</span><span>{money(i.product.price * i.quantity)}</span></div>)}
        <hr className="my-2 border-line" />
        <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
        <div className="flex justify-between"><span>Tax (5%)</span><span>{money(tax)}</span></div>
        <div className="mt-2 flex justify-between font-display text-base font-bold"><span>Total</span><span>{money(subtotal + shipping + tax)}</span></div>
        <Link to="/cart" className="mt-3 block text-brand">Edit cart</Link>
      </aside>
    </div>
  );
}
