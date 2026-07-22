import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('lf_user');
    return raw ? JSON.parse(raw) : null;
  });

  const persist = ({ user, token }) => {
    localStorage.setItem('lf_token', token);
    localStorage.setItem('lf_user', JSON.stringify(user));
    setUser(user);
  };

  const login = async (email, password) => persist(await authApi.login({ email, password }));
  const register = async (email, password, fullName) => persist(await authApi.register({ email, password, fullName }));
  const logout = () => {
    localStorage.removeItem('lf_token');
    localStorage.removeItem('lf_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
