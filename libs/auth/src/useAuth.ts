import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Define the shape of the user object
interface User {
  id: string;
  email: string;
  name?: string;
  // Add any other user properties you need
}

// Define the shape of the authentication state and methods
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  register: (userData: { email: string; password: string; name?: string }) => Promise<void>;
}

// Create the Auth Context with an initial undefined value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper for localStorage keys
const LOCAL_STORAGE_TOKEN_KEY = 'auth_token';
const LOCAL_STORAGE_USER_KEY = 'auth_user';

/**
 * AuthProvider component to manage authentication state and provide it to its children.
 * It handles loading initial state from localStorage and persisting changes.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Effect to load initial authentication state from localStorage on component mount
  useEffect(() => {
    const loadAuthData = () => {
      try {
        const storedToken = localStorage.getItem(LOCAL_STORAGE_TOKEN_KEY);
        const storedUser = localStorage.getItem(LOCAL_STORAGE_USER_KEY);

        if (storedToken && storedUser) {
          const parsedUser: User = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
        }
      } catch (e) {
        console.error("Failed to load or parse authentication data from localStorage:", e);
        // Clear any potentially corrupted data
        localStorage.removeItem(LOCAL_STORAGE_TOKEN_KEY);
        localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthData();
  }, []);

  // Effect to persist authentication state to localStorage whenever token or user changes
  useEffect(() => {
    if (token) {
      localStorage.setItem(LOCAL_STORAGE_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_TOKEN_KEY);
    }

    if (user) {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    }
  }, [token, user]);

  /**
   * Handles user login. Simulates an API call.
   * In a real application, this would involve a `fetch` call to your backend.
   */
  const login = useCallback(async (credentials: { email: string; password: string }) => {
    setError(null);
    setIsLoading(true);
    try {
      // Simulate API call for login
      const response = await new Promise<{ token: string; user: User }>((resolve, reject) => {
        setTimeout(() => {
          if (credentials.email === 'test@example.com' && credentials.password === 'password') {
            resolve({
              token: 'mock-jwt-token-123',
              user: { id: 'user-1', email: 'test@example.com', name: 'Test User' },
            });
          } else {
            reject(new Error('Invalid credentials'));
          }
        }, 1000); // Simulate network delay
      });

      setToken(response.token);
      setUser(response.user);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setToken(null); // Ensure token is cleared on failure
      setUser(null);   // Ensure user is cleared on failure
      throw err; // Re-throw to allow calling components to handle the error
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Handles user logout. Clears authentication state.
   */
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setError(null);
    // localStorage is automatically updated by the useEffect hook
  }, []);

  /**
   * Handles user registration. Simulates an API call.
   * In a real application, this would involve a `fetch` call to your backend.
   */
  const register = useCallback(async (userData: { email: string; password: string; name?: string }) => {
    setError(null);
    setIsLoading(true);
    try {
      // Simulate API call for registration
      const response = await new Promise<{ token: string; user: User }>((resolve, reject) => {
        setTimeout(() => {
          if (userData.email && userData.password) {
            // In a real app, you'd send userData to your backend and get a real token/user
            resolve({
              token: 'mock-jwt-token-new-user',
              user: { id: `user-${Date.now()}`, email: userData.email, name: userData.name || 'New User' },
            });
          } else {
            reject(new Error('Registration data missing'));
          }
        }, 1500); // Simulate network delay
      });

      setToken(response.token);
      setUser(response.user);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      setToken(null); // Ensure token is cleared on failure
      setUser(null);   // Ensure user is cleared on failure
      throw err; // Re-throw to allow calling components to handle the error
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Derived state for convenience
  const isAuthenticated = !!token && !!user;

  // Memoize the context value to prevent unnecessary re-renders of consumers
  const contextValue = React.useMemo(() => ({
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
  }), [user, token, isAuthenticated, isLoading, error, login, logout, register]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * A custom hook for easily accessing authentication state and methods within any component.
 * Must be used within an AuthProvider.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};