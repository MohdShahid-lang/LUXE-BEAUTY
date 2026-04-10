import { createContext, useContext, useEffect, useState } from 'react';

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

  const login = (authData) => {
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
        isAuthenticated: Boolean(token),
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
