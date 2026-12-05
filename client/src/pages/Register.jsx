import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox } from '../components/UI.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!f.name.trim()) return setError('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address');
    if (f.password.length < 6) return setError('Password must be at least 6 characters');
    if (f.password !== f.confirm) return setError('Passwords do not match');
    setBusy(true);
    try { await register(f.name.trim(), f.email, f.password); nav('/', { replace: true }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-6" noValidate>
      <h1 className="text-xl font-bold">Create account</h1>
      <ErrorBox message={error} />
      <div><label className="label" htmlFor="name">Name</label><input id="name" className="input" value={f.name} onChange={on('name')} /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={f.email} onChange={on('email')} /></div>
      <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" value={f.password} onChange={on('password')} /></div>
      <div><label className="label" htmlFor="cf">Confirm password</label><input id="cf" type="password" className="input" value={f.confirm} onChange={on('confirm')} /></div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      <p className="text-sm">Already registered? <Link to="/login" className="font-semibold text-brand">Log in</Link></p>
    </form>
  );
}
