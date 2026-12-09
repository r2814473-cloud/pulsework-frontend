import { useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import { authService } from '../services/authService';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    authService
      .getCurrentUser()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch((requestError) => {
        if (requestError.status !== 401) {
          setError(requestError.message);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      clearError: () => setError(''),
      login: async (credentials) => {
        const result = await authService.login(credentials);
        setUser(result.user);
        return result;
      },
      signup: async (details) => {
        const result = await authService.signup(details);
        setUser(result.user);
        return result;
      },
      logout: async () => {
        await authService.logout();
        setUser(null);
      },
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
