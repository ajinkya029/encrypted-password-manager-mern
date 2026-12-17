import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('vault_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api('/auth/me', { token }).then(({ user }) => setUser(user)).catch(() => {
      sessionStorage.removeItem('vault_token'); setToken(null);
    }).finally(() => setLoading(false));
  }, [token]);
  const authenticate = (data) => {
    sessionStorage.setItem('vault_token', data.token);
    setToken(data.token); setUser(data.user);
  };
  const logout = () => {
    sessionStorage.removeItem('vault_token'); setToken(null); setUser(null);
  };
  return <AuthContext.Provider value={{ token, user, loading, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
