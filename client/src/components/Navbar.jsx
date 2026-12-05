import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, cartCount, logout } = useAuth();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const link = ({ isActive }) => `text-sm font-medium ${isActive ? 'text-brand' : 'hover:text-brand'}`;

  const search = (e) => {
    e.preventDefault();
    nav(`/products?q=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="font-display text-xl font-bold text-brand">ShopSphere</Link>
        <form onSubmit={search} className="hidden flex-1 md:block">
          <input className="input max-w-md" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        </form>
        <button className="ml-auto md:hidden btn-ghost" onClick={() => setOpen(!open)} aria-label="Menu">Menu</button>
        <nav className="hidden items-center gap-5 md:flex">
          <NavLink to="/products" className={link}>Shop</NavLink>
          {user && <NavLink to="/wishlist" className={link}>Wishlist</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
          {user && <NavLink to="/orders" className={link}>Orders</NavLink>}
          <NavLink to="/cart" className={link}>Cart{cartCount > 0 && <span className="ml-1 rounded-full bg-saffron px-1.5 text-xs font-bold">{cartCount}</span>}</NavLink>
          {user ? (
            <>
              <NavLink to="/profile" className={link}>{user.name.split(' ')[0]}</NavLink>
              <button className="btn-ghost" onClick={() => { logout(); nav('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>Log in</NavLink>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </nav>
      </div>
      {open && (
        <div className="border-t border-line bg-white px-4 py-3 md:hidden">
          <form onSubmit={search} className="mb-3"><input className="input" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} /></form>
          <div className="flex flex-col gap-3" onClick={() => setOpen(false)}>
            <Link to="/products">Shop</Link>
            <Link to="/cart">Cart ({cartCount})</Link>
            {user && <Link to="/wishlist">Wishlist</Link>}
            {user && <Link to="/orders">Orders</Link>}
            {user && <Link to="/profile">Profile</Link>}
            {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
            {user ? <button className="text-left" onClick={() => { logout(); nav('/'); }}>Log out</button> : <><Link to="/login">Log in</Link><Link to="/register">Sign up</Link></>}
          </div>
        </div>
      )}
    </header>
  );
}
