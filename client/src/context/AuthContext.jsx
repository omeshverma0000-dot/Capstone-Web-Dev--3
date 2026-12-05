import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  const refreshCart = useCallback(async () => {
    try {
      const c = await api('/cart');
      setCartCount(c.items.reduce((s, i) => s + i.quantity, 0));
    } catch { setCartCount(0); }
  }, []);

  const loadMe = useCallback(async () => {
    try {
      const d = await api('/auth/me');
      setUser(d.user);
      setWishlist((d.wishlist || []).map(String));
      refreshCart();
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally { setLoading(false); }
  }, [refreshCart]);

  useEffect(() => { if (localStorage.getItem('token')) loadMe(); }, [loadMe]);

  const authenticate = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    localStorage.setItem('token', d.token);
    await loadMe();
    return d.user;
  };
  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (name, email, password) => authenticate('/auth/register', { name, email, password });
  const logout = () => { localStorage.removeItem('token'); setUser(null); setWishlist([]); setCartCount(0); };

  const toggleWishlist = async (productId) => {
    const d = await api(`/wishlist/${productId}`, { method: 'POST' });
    setWishlist(d.wishlist.map(String));
  };

  return (
    <AuthCtx.Provider value={{ user, loading, wishlist, cartCount, login, register, logout, toggleWishlist, refreshCart }}>
      {children}
    </AuthCtx.Provider>
  );
}
