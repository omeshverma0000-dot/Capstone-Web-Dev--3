import { NavLink, Outlet } from 'react-router-dom';

const link = ({ isActive }) => `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand text-white' : 'hover:bg-mist'}`;

export default function AdminLayout() {
  return (
    <div className="grid gap-6 md:grid-cols-[180px_1fr]">
      <aside className="card h-fit p-2">
        <NavLink to="/admin" end className={link}>Dashboard</NavLink>
        <NavLink to="/admin/products" className={link}>Products</NavLink>
        <NavLink to="/admin/orders" className={link}>Orders</NavLink>
      </aside>
      <section className="min-w-0"><Outlet /></section>
    </div>
  );
}
