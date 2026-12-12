import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStorage } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // the session is cleared locally even if the server is unreachable
    }
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    if (!tokenStorage.get()) return;
    api('/auth/me')
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', clearSession);
    return () => window.removeEventListener('auth:expired', clearSession);
  }, [clearSession]);

  const handleAuth = useCallback(({ token, user: u }) => {
    tokenStorage.set(token);
    setUser(u);
    return u;
  }, []);

  const login = async (email, password) =>
    handleAuth(await api('/auth/login', { method: 'POST', body: { email, password } }));

  const register = async (data) =>
    handleAuth(await api('/auth/register', { method: 'POST', body: data }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, handleAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
