import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Empty, Spinner } from '../components/UI.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { user, wishlist, toggleWishlist, refreshCart } = useAuth();
  const notify = useToast();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [missing, setMissing] = useState(false);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [variants, setVariants] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { api(`/products/${id}`).then(setP).catch(() => setMissing(true)); }, [id]);
  if (missing) return <Empty title="Product not found" to="/products" cta="Browse products" />;
  if (!p) return <Spinner />;

  const liked = wishlist.includes(String(p._id));

  const add = async () => {
    if (!user) return nav('/login', { state: { from: `/products/${id}` } });
    setBusy(true);
    try {
      const variant = p.variants.map((v) => `${v.label}: ${variants[v.label] || v.options[0]}`).join(', ') || undefined;
      await api('/cart', { method: 'POST', body: { productId: p._id, quantity: qty, variant } });
      await refreshCart();
      notify('Added to cart');
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <img src={p.images[img]} alt={p.name} className="aspect-[3/2] w-full rounded-xl border border-line bg-white object-cover" />
        <div className="mt-2 flex gap-2">
          {p.images.map((src, i) => (
            <button key={i} onClick={() => setImg(i)} className={`overflow-hidden rounded-lg border-2 ${i === img ? 'border-brand' : 'border-transparent'}`}>
              <img src={src} alt="" className="h-14 w-20 object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm text-ink/60">{p.category?.name}</p>
        <h1 className="text-2xl font-bold">{p.name}</h1>
        <p className="mt-2 font-display text-2xl font-bold">{money(p.price)}</p>
        <p className={`mt-1 text-sm font-medium ${p.stock > 0 ? 'text-brand' : 'text-red-600'}`}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</p>
        <p className="mt-4 max-w-prose text-ink/80">{p.description}</p>

        {p.variants.map((v) => (
          <div key={v.label} className="mt-4">
            <label className="label" htmlFor={v.label}>{v.label}</label>
            <select id={v.label} className="input max-w-xs" value={variants[v.label] || v.options[0]} onChange={(e) => setVariants({ ...variants, [v.label]: e.target.value })}>
              {v.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        ))}

        <div className="mt-4 flex items-end gap-3">
          <div>
            <label className="label" htmlFor="qty">Quantity</label>
            <input id="qty" type="number" min="1" max={p.stock || 1} className="input w-24" value={qty} onChange={(e) => setQty(Math.max(1, +e.target.value))} />
          </div>
          <button className="btn-primary" disabled={p.stock < 1 || busy} onClick={add}>Add to cart</button>
          <button className="btn-ghost" onClick={async () => { if (!user) return nav('/login'); try { await toggleWishlist(p._id); } catch (e) { notify(e.message, 'error'); } }}>
            {liked ? '♥ Saved' : '♡ Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
