import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Empty, Spinner } from '../components/UI.jsx';

export default function Wishlist() {
  const { wishlist } = useAuth();
  const [items, setItems] = useState(null);
  useEffect(() => { api('/wishlist').then(setItems).catch(() => setItems([])); }, [wishlist]);
  if (!items) return <Spinner />;
  if (!items.length) return <Empty title="No saved products" hint="Tap the heart on a product to save it." to="/products" cta="Browse products" />;
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Wishlist</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <ProductCard key={p._id} p={{ ...p, category: undefined }} />)}</div>
    </div>
  );
}
