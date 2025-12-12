import { createContext, useContext, useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { AuthTokens, AuthUser, getMe, loginUser, logoutUser, refreshToken, registerUser } from '@/lib/api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, passwordConfirm: string, role: 'artisan' | 'customer') => Promise<void>;
  logout: () => Promise<void>;
  getUser: () => Promise<void>;
  isAdmin: () => boolean;
  isArtisan: () => boolean;
  isCustomer: () => boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  getUser: async () => {},
  isAdmin: () => false,
  isArtisan: () => false,
  isCustomer: () => false,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [refresh, setRefresh] = useState<string | null>(localStorage.getItem('refresh'));
  const [loading, setLoading] = useState(true);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Debug user state changes
  useEffect(() => {
    console.log('AuthContext - User state changed:', user);
  }, [user]);

  // Automatic token refresh
  const startTokenRefresh = () => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
    
    // Refresh token every 50 minutes (tokens expire in 60 minutes)
    refreshIntervalRef.current = setInterval(async () => {
      if (refresh) {
        try {
          const newTokens = await refreshToken(refresh);
          localStorage.setItem('token', newTokens.access);
          localStorage.setItem('refresh', newTokens.refresh);
          setToken(newTokens.access);
          setRefresh(newTokens.refresh);
        } catch (error) {
          console.error('Token refresh failed:', error);
          await handleLogout();
        }
      }
    }, 50 * 60 * 1000); // 50 minutes
  };

  const stopTokenRefresh = () => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }
  };

  useEffect(() => {
    const initialize = async () => {
      if (token) {
        try {
          await getUser();
          startTokenRefresh();
        } catch {
          if (refresh) {
            try {
              const r = await refreshToken(refresh);
              localStorage.setItem('token', r.access);
              localStorage.setItem('refresh', r.refresh);
              setToken(r.access);
              setRefresh(r.refresh);
              await getUser();
              startTokenRefresh();
            } catch {
              await handleLogout();
            }
          } else {
            await handleLogout();
          }
        }
      }
      setLoading(false);
    };
    initialize();

    // Cleanup on unmount
    return () => {
      stopTokenRefresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getUser = useCallback(async () => {
    const currentToken = localStorage.getItem('token');
    if (!currentToken) return;
    const me = await getMe();
    setUser(me);
  }, []);

  const handleLogin = useCallback(async (username: string, password: string) => {
    const tokens: AuthTokens = await loginUser({ username, password });
    localStorage.setItem('token', tokens.access);
    localStorage.setItem('refresh', tokens.refresh);
    setToken(tokens.access);
    setRefresh(tokens.refresh);
    
    // Get user data immediately after setting token
    await getUser();
    startTokenRefresh();
  }, [getUser]);

  const handleRegister = useCallback(async (username: string, email: string, password: string, passwordConfirm: string, role: 'artisan' | 'customer') => {
    await registerUser({ username, email, password, password_confirm: passwordConfirm, role });
    // Don't auto-login after registration since account needs email verification
  }, []);

  const handleLogout = useCallback(async () => {
    stopTokenRefresh();
    try {
      if (refresh) {
        await logoutUser(refresh);
      }
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    setUser(null);
    setToken(null);
    setRefresh(null);
  }, [refresh]);

  // Role helper functions
  const isAdmin = useCallback(() => {
    return user?.role === 'admin';
  }, [user]);

  const isArtisan = useCallback(() => {
    return user?.role === 'artisan';
  }, [user]);

  const isCustomer = useCallback(() => {
    return user?.role === 'customer';
  }, [user]);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    getUser,
    isAdmin,
    isArtisan,
    isCustomer,
  }), [user, token, loading, handleLogin, handleRegister, handleLogout, getUser, isAdmin, isArtisan, isCustomer]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);



