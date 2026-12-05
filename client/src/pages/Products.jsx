import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Empty, ErrorBox, Spinner } from '../components/UI.jsx';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState('');
  const q = params.get('q') || '', category = params.get('category') || '', sort = params.get('sort') || '-createdAt';
  const minPrice = params.get('minPrice') || '', maxPrice = params.get('maxPrice') || '', page = +(params.get('page') || 1);

  useEffect(() => { api('/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    setData(null); setError('');
    const qs = new URLSearchParams({ sort, page, limit: 9 });
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    api(`/products?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [q, category, sort, minPrice, maxPrice, page]);

  const set = (k, v) => {
    const n = new URLSearchParams(params);
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="card h-fit p-4">
        <h2 className="mb-3 font-semibold">Filters</h2>
        <label className="label" htmlFor="cat">Category</label>
        <select id="cat" className="input" value={category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All</option>
          {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div><label className="label" htmlFor="min">Min ₹</label><input id="min" type="number" min="0" className="input" value={minPrice} onChange={(e) => set('minPrice', e.target.value)} /></div>
          <div><label className="label" htmlFor="max">Max ₹</label><input id="max" type="number" min="0" className="input" value={maxPrice} onChange={(e) => set('maxPrice', e.target.value)} /></div>
        </div>
        <label className="label mt-3" htmlFor="sort">Sort by</label>
        <select id="sort" className="input" value={sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="-createdAt">Newest</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="name">Name A-Z</option>
        </select>
        <button className="btn-ghost mt-4 w-full" onClick={() => setParams({})}>Clear filters</button>
      </aside>

      <section>
        <h1 className="mb-3 text-xl font-bold">{q ? `Results for "${q}"` : 'All products'}</h1>
        <ErrorBox message={error} />
        {!data && !error && <Spinner />}
        {data && data.items.length === 0 && <Empty title="No products found" hint="Try different keywords or clear the filters." />}
        {data && data.items.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{data.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button className="btn-ghost" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
              <span className="text-sm">Page {data.page} of {Math.max(data.pages, 1)}</span>
              <button className="btn-ghost" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
