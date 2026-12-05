import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { ErrorBox, Spinner } from '../components/UI.jsx';

export default function Home() {
  const [items, setItems] = useState(null);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/products?limit=8'), api('/categories')])
      .then(([p, c]) => { setItems(p.items); setCats(c); })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <section className="rounded-2xl bg-ink px-6 py-12 text-white md:px-12">
        <h1 className="max-w-xl text-3xl font-bold md:text-4xl">Electronics, fashion, books and home - one cart.</h1>
        <p className="mt-3 max-w-lg text-white/80">Browse the catalogue, save favourites, and check out with a simulated payment.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/products" className="btn-accent">Shop all products</Link>
          <Link to="/register" className="btn border border-white/40 text-white hover:bg-white/10">Create account</Link>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Categories</h2>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <Link key={c._id} to={`/products?category=${c._id}`} className="rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium hover:border-brand hover:text-brand">{c.name}</Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Latest products</h2>
        <ErrorBox message={error} />
        {!items && !error ? <Spinner /> : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items?.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        )}
      </section>
    </div>
  );
}
