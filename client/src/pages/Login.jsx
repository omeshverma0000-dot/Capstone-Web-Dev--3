import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox } from '../components/UI.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address');
    if (!f.password) return setError('Enter your password');
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      nav(state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-6" noValidate>
      <h1 className="text-xl font-bold">Log in</h1>
      <ErrorBox message={error} />
      <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p className="text-sm">New here? <Link to="/register" className="font-semibold text-brand">Create an account</Link></p>
      <p className="rounded-lg bg-mist p-2 text-xs text-ink/70">Demo: customer@shop.com / customer123 &nbsp;|&nbsp; admin@shop.com / admin123</p>
    </form>
  );
}
