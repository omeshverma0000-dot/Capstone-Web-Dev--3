import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Empty, Spinner } from '../components/UI.jsx';

export default function Cart() {
  const { refreshCart } = useAuth();
  const notify = useToast();
  const [cart, setCart] = useState(null);

  const apply = (c) => { setCart(c); refreshCart(); };
  useEffect(() => { api('/cart').then(setCart).catch((e) => notify(e.message, 'error')); }, []);

  const setQty = async (item, quantity) => {
    if (quantity < 1) return;
    try { apply(await api(`/cart/${item._id}`, { method: 'PUT', body: { quantity } })); } catch (e) { notify(e.message, 'error'); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Remove ${item.product.name} from cart?`)) return;
    try { apply(await api(`/cart/${item._id}`, { method: 'DELETE' })); notify('Item removed'); } catch (e) { notify(e.message, 'error'); }
  };

  if (!cart) return <Spinner />;
  const items = cart.items.filter((i) => i.product);
  if (!items.length) return <Empty title="Your cart is empty" hint="Add something you like." to="/products" cta="Browse products" />;
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_300px]">
      <div className="space-y-3">
        <h1 className="text-xl font-bold">Cart</h1>
        {items.map((i) => (
          <div key={i._id} className="card flex gap-3 p-3">
            <img src={i.product.images?.[0]} alt={i.product.name} className="h-20 w-28 rounded-lg object-cover" />
            <div className="flex-1">
              <Link to={`/products/${i.product._id}`} className="font-semibold hover:text-brand">{i.product.name}</Link>
              {i.variant && <p className="text-xs text-ink/60">{i.variant}</p>}
              <p className="text-sm">{money(i.product.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <button className="btn-ghost px-3" onClick={() => setQty(i, i.quantity - 1)} aria-label="Decrease">-</button>
                <span className="w-6 text-center text-sm">{i.quantity}</span>
                <button className="btn-ghost px-3" onClick={() => setQty(i, i.quantity + 1)} aria-label="Increase">+</button>
                <button className="ml-3 text-sm text-red-600 hover:underline" onClick={() => remove(i)}>Remove</button>
              </div>
            </div>
            <p className="font-display font-bold">{money(i.product.price * i.quantity)}</p>
          </div>
        ))}
      </div>
      <aside className="card h-fit p-4">
        <h2 className="font-semibold">Summary</h2>
        <div className="mt-3 flex justify-between text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <p className="mt-1 text-xs text-ink/60">Shipping and tax are added at checkout.</p>
        <Link to="/checkout" className="btn-primary mt-4 w-full">Proceed to checkout</Link>
      </aside>
    </div>
  );
}
