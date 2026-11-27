import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const DEMO_CREDENTIALS = {
  admin: {
    email: 'admin@medflow.com',
    password: 'AdminPassword123!',
    role: 'admin',
    name: 'Dr. Alexander Cross (Admin)',
  },
  doctor: {
    email: 'doctor@medflow.com',
    password: 'DoctorPassword123!',
    role: 'doctor',
    name: 'Dr. Helen Carter',
  },
  receptionist: {
    email: 'receptionist@medflow.com',
    password: 'ReceptionPassword123!',
    role: 'receptionist',
    name: 'Clara Oswald (Front Desk)',
  },
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medflow_auth_token') || null);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('medflow_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  // Authenticated fetch wrapper
  const authFetch = async (url, options = {}) => {
    const headers = {
      ...(options.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Default JSON Content-Type if body is present and not FormData
    if (options.body && typeof options.body === 'string' && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Token expired or invalid
      logout();
      throw new Error('Your session has expired. Please log in again.');
    }

    return response;
  };

  // Seed default demo users in database
  const ensureDefaultUsersExist = async () => {
    try {
      await fetch('/api/auth/seed-users', { method: 'POST' });
    } catch (err) {
      console.warn('Could not seed default users:', err);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await ensureDefaultUsersExist();

      if (token) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const userData = await res.json();
            setCurrentUser(userData);
            localStorage.setItem('medflow_auth_user', JSON.stringify(userData));
          } else {
            logout();
          }
        } catch {
          // If offline or network error, keep existing cached user
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email, password) => {
    // Ensure demo accounts exist in DB
    await ensureDefaultUsersExist();

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error('Server returned an invalid response. Please check that the backend server is running.');
    }

    if (!res.ok) {
      throw new Error(data.message || 'Login failed. Please check credentials.');
    }

    setToken(data.token);
    setCurrentUser(data.user);
    localStorage.setItem('medflow_auth_token', data.token);
    localStorage.setItem('medflow_auth_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('medflow_auth_token');
    localStorage.removeItem('medflow_auth_user');
  };

  const hasRole = (...allowedRoles) => {
    if (!currentUser || !currentUser.role) return false;
    const current = currentUser.role.toLowerCase();
    return allowedRoles.map((r) => r.toLowerCase()).includes(current);
  };

  const isAdmin = currentUser?.role === 'admin';
  const isDoctor = currentUser?.role === 'doctor';
  const isReceptionist = currentUser?.role === 'receptionist';

  return (
    <AuthContext.Provider
      value={{
        token,
        currentUser,
        loading,
        login,
        logout,
        hasRole,
        isAdmin,
        isDoctor,
        isReceptionist,
        authFetch,
        ensureDefaultUsersExist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
