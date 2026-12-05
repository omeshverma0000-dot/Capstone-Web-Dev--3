import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorBox } from '../components/UI.jsx';

const blank = { fullName: '', phone: '', line1: '', city: '', state: '', pincode: '' };

export default function Profile() {
  const { user } = useAuth();
  const notify = useToast();
  const [addrs, setAddrs] = useState([]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  useEffect(() => { api('/auth/me').then((d) => setAddrs(d.addresses)); }, []);

  const add = async (e) => {
    e.preventDefault(); setError('');
    if (!form.fullName || !form.line1 || !form.city) return setError('Name, address and city are required');
    if (form.pincode.length < 5) return setError('Enter a valid pincode');
    try { setAddrs(await api('/auth/addresses', { method: 'POST', body: form })); setForm(blank); notify('Address saved'); } catch (err) { setError(err.message); }
  };
  const del = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try { setAddrs(await api(`/auth/addresses/${id}`, { method: 'DELETE' })); notify('Address deleted'); } catch (e) { notify(e.message, 'error'); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">Profile</h1>
      <div className="card p-4 text-sm"><b>{user.name}</b><br />{user.email}<br /><span className="text-ink/60">Role: {user.role}</span></div>
      <h2 className="font-semibold">Saved addresses</h2>
      {addrs.length === 0 && <p className="text-sm text-ink/60">No addresses saved yet.</p>}
      {addrs.map((a) => (
        <div key={a._id} className="card flex items-start justify-between p-3 text-sm">
          <span><b>{a.fullName}</b> ({a.phone})<br />{a.line1}, {a.city}, {a.state} {a.pincode}</span>
          <button className="text-red-600 hover:underline" onClick={() => del(a._id)}>Delete</button>
        </div>
      ))}
      <form onSubmit={add} className="card grid gap-2 p-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><ErrorBox message={error} /></div>
        {[['fullName', 'Full name'], ['phone', 'Phone'], ['line1', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']].map(([k, l]) => (
          <div key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}>
            <label className="label" htmlFor={k}>{l}</label>
            <input id={k} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </div>
        ))}
        <button className="btn-primary sm:col-span-2">Add address</button>
      </form>
    </div>
  );
}
