import { useCallback, useEffect, useState } from 'react';
import { api, money } from '../../api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorBox, Spinner } from '../../components/UI.jsx';

const blank = { name: '', description: '', price: '', stock: '', category: '', images: '' };

export default function AdminProducts() {
  const notify = useToast();
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null = closed
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [newCat, setNewCat] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page, limit: 8 });
    if (q) qs.set('q', q);
    api(`/products?${qs}`).then(setData).catch((e) => notify(e.message, 'error'));
  }, [page, q, notify]);
  const loadCats = () => api('/categories').then(setCats);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCats(); }, []);

  const open = (p) => {
    setError('');
    setEditId(p?._id || null);
    setForm(p ? { name: p.name, description: p.description, price: p.price, stock: p.stock, category: p.category?._id || '', images: (p.images || []).join(', ') } : { ...blank, category: cats[0]?._id || '' });
  };

  const save = async (e) => {
    e.preventDefault(); setError('');
    if (!form.name.trim()) return setError('Product name is required');
    if (form.price === '' || +form.price < 0) return setError('Enter a valid price');
    if (form.stock === '' || +form.stock < 0) return setError('Enter a valid stock quantity');
    if (!form.category) return setError('Choose a category');
    const body = { ...form, price: +form.price, stock: +form.stock, images: form.images.split(',').map((s) => s.trim()).filter(Boolean) };
    try {
      await api(editId ? `/products/${editId}` : '/products', { method: editId ? 'PUT' : 'POST', body });
      notify(editId ? 'Product updated' : 'Product created');
      setForm(null); load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await api(`/products/${p._id}`, { method: 'DELETE' }); notify('Product deleted'); load(); } catch (e) { notify(e.message, 'error'); }
  };

  const addCat = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    try { await api('/categories', { method: 'POST', body: { name: newCat.trim() } }); setNewCat(''); loadCats(); notify('Category added'); } catch (err) { notify(err.message, 'error'); }
  };
  const delCat = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await api(`/categories/${c._id}`, { method: 'DELETE' }); loadCats(); notify('Category deleted'); } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Products</h1>
        <div className="flex gap-2">
          <input className="input w-48" placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search products" />
          <button className="btn-primary" onClick={() => open(null)} disabled={!cats.length}>Add product</button>
        </div>
      </div>
      {!cats.length && <p className="text-sm text-ink/70">Add a category first, then you can add products.</p>}

      {form && (
        <form onSubmit={save} className="card grid gap-3 p-4 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">{editId ? 'Edit product' : 'New product'}</h2>
          <div className="sm:col-span-2"><ErrorBox message={error} /></div>
          <div><label className="label" htmlFor="pn">Name</label><input id="pn" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="pc">Category</label>
            <select id="pc" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select></div>
          <div><label className="label" htmlFor="pp">Price (₹)</label><input id="pp" type="number" min="0" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div><label className="label" htmlFor="ps">Stock</label><input id="ps" type="number" min="0" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="pi">Image URLs (comma separated)</label><input id="pi" className="input" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="pd">Description</label><textarea id="pd" rows="3" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-2 sm:col-span-2"><button className="btn-primary">Save product</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}

      {!data ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-mist"><tr><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p._id} className="border-b border-line last:border-0">
                  <td className="p-3 font-medium">{p.name}</td><td>{p.category?.name}</td><td>{money(p.price)}</td><td>{p.stock}</td>
                  <td className="space-x-3 pr-3 text-right"><button className="text-brand hover:underline" onClick={() => open(p)}>Edit</button><button className="text-red-600 hover:underline" onClick={() => remove(p)}>Delete</button></td>
                </tr>
              ))}
              {data.items.length === 0 && <tr><td className="p-4 text-ink/60" colSpan="5">No products found.</td></tr>}
            </tbody>
          </table>
          <div className="flex items-center justify-center gap-3 border-t border-line p-3">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="text-sm">Page {data.page} of {Math.max(data.pages, 1)}</span>
            <button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      )}

      <div className="card p-4">
        <h2 className="mb-2 font-semibold">Categories</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {cats.map((c) => <span key={c._id} className="rounded-full border border-line px-3 py-1 text-sm">{c.name} <button className="ml-1 text-red-600" onClick={() => delCat(c)} aria-label={`Delete ${c.name}`}>×</button></span>)}
        </div>
        <form onSubmit={addCat} className="flex gap-2"><input className="input max-w-xs" placeholder="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} /><button className="btn-ghost">Add category</button></form>
      </div>
    </div>
  );
}
