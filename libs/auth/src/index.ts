import * as React from 'react';

// --- Types ---

/**
 * Represents the structure of the authenticated user.
 */
export interface User {
  id: string;
  username: string;
  email: string;
  isAuthenticated: boolean;
}

/**
 * Defines the shape of the authentication context value.
 */
export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: any) => Promise<User>;
  logout: () => Promise<void>;
  register: (details: any) => Promise<User>;
}

// --- Constants ---

const DEFAULT_USER: User = {
  id: 'guest',
  username: 'Guest',
  email: 'guest@example.com',
  isAuthenticated: false,
};

// --- Context ---

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

// --- Hooks ---

/**
 * Hook to access the authentication context. Throws an error if used outside AuthProvider.
 * @returns {AuthContextValue} The authentication context value.
 */
export const useAuth = (): AuthContextValue => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// --- Provider Component ---

export interface AuthProviderProps {
  children: React.ReactNode;
  initialUser?: User | null;
}

/**
 * Provides the authentication state and functions to the application subtree.
 * This implementation uses mock functions for demonstration purposes, as actual
 * backend integration is outside the scope of this self-contained library file.
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children, initialUser = null }) => {
  const [user, setUser] = React.useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  // Simulate initial loading/session check
  React.useEffect(() => {
    // In a real app, this would check localStorage or a cookie for a token
    const timer = setTimeout(() => {
      if (initialUser) {
        setUser(initialUser);
      }
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [initialUser]);

  const login = React.useCallback(async (credentials: any): Promise<User> => {
    setIsLoading(true);
    console.log('Attempting login with:', credentials);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock successful login
    const mockUser: User = {
      id: 'user-' + Date.now(),
      username: credentials.username || 'MockUser',
      email: `${credentials.username}@mock.com`,
      isAuthenticated: true,
    };
    setUser(mockUser);
    setIsLoading(false);
    return mockUser;
  }, []);

  const logout = React.useCallback(async (): Promise<void> => {
    setIsLoading(true);
    console.log('Logging out...');
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 300));
    setUser(null);
    setIsLoading(false);
  }, []);

  const register = React.useCallback(async (details: any): Promise<User> => {
    setIsLoading(true);
    console.log('Attempting registration with:', details);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock successful registration
    const mockUser: User = {
      id: 'user-' + Date.now(),
      username: details.username || 'NewUser',
      email: details.email || 'new@mock.com',
      isAuthenticated: true,
    };
    setUser(mockUser);
    setIsLoading(false);
    return mockUser;
  }, []);

  const isAuthenticated = !!user && user.isAuthenticated;

  const contextValue: AuthContextValue = React.useMemo(() => ({
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    register,
  }), [user, isLoading, isAuthenticated, login, logout, register]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Utility Functions ---

/**
 * Checks if a given user object is authenticated.
 * @param {User | null | undefined} user - The user object to check.
 * @returns {boolean} True if the user is authenticated, false otherwise.
 */
export const isUserAuthenticated = (user: User | null | undefined): boolean => {
  return !!user && user.isAuthenticated;
};

/**
 * Creates a mock authenticated user object.
 * @param {Partial<User>} [overrides={}] - Optional overrides for the mock user.
 * @returns {User} A fully formed mock user object.
 */
export const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: overrides.id || `mock-id-${Math.random().toString(36).substring(2, 9)}`,
  username: overrides.username || 'TestUser',
  email: overrides.email || 'test@example.com',
  isAuthenticated: true,
  ...overrides,
});

// --- Exports ---

export type { User, AuthContextValue };
export { AuthProvider, useAuth, DEFAULT_USER };
// Exporting the context itself might be useful for advanced scenarios, though discouraged for general use.
export { AuthContext };