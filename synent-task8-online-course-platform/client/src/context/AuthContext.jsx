
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing login session
  useEffect(() => {
    const token = localStorage.getItem('nexa_token');

    if (!token) {
      setLoading(false);
      return;
    }

    let mounted = true;

    api('/auth/me')
      .then((data) => {
        if (mounted) {
          setUser(data.user);
        }
      })
      .catch(() => {
        localStorage.removeItem('nexa_token');

        if (mounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });

    localStorage.setItem('nexa_token', data.token);
    setUser(data.user);

    return data.user;
  };

  const googleLogin = async (credential) => {
    const data = await api('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential })
    });

    localStorage.setItem('nexa_token', data.token);
    setUser(data.user);

    return data.user;
  };

  // Register
  const register = async (details) => {
    return await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details)
    });
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('nexa_token');
    setUser(null);
  };

  const contextValue = {
    user,
    loading,
    login,
    googleLogin,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Access authentication context
export function useAuth() {
  return useContext(AuthContext);
}
