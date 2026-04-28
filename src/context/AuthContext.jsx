import { createContext, useContext, useEffect, useState } from 'react';

import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

const getStoredAdmin = () => {
  try {
    const rawAdmin = localStorage.getItem('adminUser');
    return rawAdmin ? JSON.parse(rawAdmin) : null;
  } catch (err) {
    return null;
  }
};

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'));
  const [user, setUser] = useState(() => getStoredAdmin());
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(localStorage.getItem('adminToken')));
  const isAuthenticated = Boolean(token && user?.role === 'admin' && !checkingAuth);

  useEffect(() => {
    if (token) {
      localStorage.setItem('adminToken', token);
    } else {
      localStorage.removeItem('adminToken');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('adminUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('adminUser');
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      setToken(null);
      setUser(null);
    }
  }, [token, user]);

  useEffect(() => {
    let isCurrent = true;

    const verifyAdminSession = async () => {
      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        setCheckingAuth(true);
        const data = await apiRequest('/auth/me', { token });

        if (!isCurrent) return;

        if (data.role !== 'admin') {
          setToken(null);
          setUser(null);
          return;
        }

        setUser({
          id: data.id,
          name: data.name,
          role: data.role
        });
      } catch (err) {
        if (isCurrent) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isCurrent) {
          setCheckingAuth(false);
        }
      }
    };

    verifyAdminSession();

    return () => {
      isCurrent = false;
    };
  }, [token]);

  const login = (authData) => {
    if (authData.role !== 'admin') {
      setToken(null);
      setUser(null);
      return;
    }

    setToken(authData.token);
    setUser({
      id: authData.id,
      name: authData.name,
      role: authData.role
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        checkingAuth,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export { AuthProvider, useAuth };
