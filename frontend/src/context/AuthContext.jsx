import { createContext, useContext, useMemo, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("hms_token"));
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async (sessionToken) => {
      try {
          const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
          const response = await fetch(`${apiUrl}/api/auth/me`, {
              headers: {
                  'Authorization': `Bearer ${sessionToken}`
              }
          });
          const data = await response.json();
          
          if (data.status === 'success') {
              setUser(data.data);
              setToken(sessionToken);
          } else {
              // Token invalid
              localStorage.removeItem("hms_token");
              setToken(null);
              setUser(null);
          }
      } catch (err) {
          console.error("Failed to fetch CareAxis profile:", err);
          localStorage.removeItem("hms_token");
          setToken(null);
      } finally {
          setLoading(false);
      }
  }, []);

  useEffect(() => {
    if (token) {
        fetchUserProfile(token);
    } else {
        setLoading(false);
    }
  }, [token, fetchUserProfile]);

  const login = useCallback(async (email, password) => {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.status === 'success') {
        localStorage.setItem("hms_token", data.token);
        setToken(data.token);
        setUser(data.data);
        return data;
    } else {
        throw new Error(data.message || "Login failed");
    }
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem("hms_token");
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: !!user,
      loading,
      login,
      logout,
    }),
    [user, token, loading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

