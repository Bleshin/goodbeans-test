import { createContext, useContext, useState, useCallback } from 'react';

const API_URL = 'http://localhost:5000/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const stored = localStorage.getItem('session');
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => null);
      throw new Error(error?.message ?? 'Credenciales invalidas.');
    }

    const data = await res.json();
    localStorage.setItem('session', JSON.stringify(data));
    setSession(data);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('session');
    setSession(null);
  }, []);

  //cierra sesion automáticamente si el token expira
  const apiFetch = useCallback(
    async (path, options = {}) => {
      const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(session && { Authorization: `Bearer ${session.token}` }),
          ...options.headers,
        },
      });

      if (res.status === 401) {
        logout();
        throw new Error('Sesion expirada. Inicia sesion nuevamente.');
      }

      return res;
    },
    [session, logout]
  );

  return (
    <AuthContext.Provider value={{ session, login, logout, apiFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return context;
}
