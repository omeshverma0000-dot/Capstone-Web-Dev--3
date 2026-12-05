import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../api.js';

export default function ProductCard({ p }) {
  const { user, wishlist, toggleWishlist } = useAuth();
  const notify = useToast();
  const nav = useNavigate();
  const liked = wishlist.includes(String(p._id));

  const heart = async () => {
    if (!user) return nav('/login');
    try { await toggleWishlist(p._id); } catch (e) { notify(e.message, 'error'); }
  };

  return (
    <div className="card overflow-hidden">
      <div className="relative">
        <Link to={`/products/${p._id}`}>
          <img src={p.images?.[0]} alt={p.name} className="aspect-[3/2] w-full bg-mist object-cover" loading="lazy" />
        </Link>
        <button onClick={heart} aria-label="Toggle wishlist" className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-sm shadow">
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="p-3">
        <p className="text-xs text-ink/60">{p.category?.name}</p>
        <Link to={`/products/${p._id}`} className="block font-semibold hover:text-brand">{p.name}</Link>
        <div className="mt-1 flex items-center justify-between">
          <span className="font-display font-bold">{money(p.price)}</span>
          <span className={`text-xs font-medium ${p.stock > 0 ? 'text-brand' : 'text-red-600'}`}>{p.stock > 0 ? 'In stock' : 'Out of stock'}</span>
        </div>
      </div>
    </div>
  );
}
