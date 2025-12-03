import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  useMemo,
  PropsWithChildren,
} from 'react';

// --- Type Definitions ---

/**
 * Represents the structure of a user object.
 * This can be customized to fit the specific user data model.
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  // Add other user-specific fields as needed, e.g., avatarUrl, roles
}

/**
 * Represents the permissions a user might have.
 * Using a simple string array for roles or specific permissions.
 */
export type Permissions = string[];

/**
 * The shape of the authentication state.
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  token: string | null;
  permissions: Permissions;
  isLoading: boolean;
}

/**
 * The shape of the context value, including state and action methods.
 */
export interface AuthContextType extends AuthState {
  login: (token: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

// --- Helper Functions ---

/**
 * A simple, dependency-free JWT payload parser.
 * WARNING: This does NOT validate the token signature. It only decodes the payload.
 * Signature validation should always be done on the server.
 * @param token The JWT string.
 * @returns The decoded payload object or null if parsing fails.
 */
const parseJwtPayload = (token: string): Record<string, any> | null => {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) {
      return null;
    }
    // Polyfill for URL-safe base64 decoding
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to parse JWT payload:', error);
    return null;
  }
};

// --- Context Creation ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'app.authToken';

// --- AuthProvider Component ---

/**
 * Provides authentication state and actions to its children.
 * Manages user session, token, and permissions, persisting the session
 * in localStorage.
 */
export const AuthProvider = ({ children }: PropsWithChildren<{}>) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null,
    permissions: [],
    isLoading: true, // Start with loading true to check for an existing session
  });

  /**
   * Initializes the auth state from localStorage on component mount.
   */
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
        if (storedToken) {
          const payload = parseJwtPayload(storedToken);
          // Check if the token is expired
          if (payload && payload.exp * 1000 > Date.now()) {
            setAuthState({
              isAuthenticated: true,
              user: {
                id: payload.sub || '',
                name: payload.name || '',
                email: payload.email || '',
              },
              token: storedToken,
              permissions: payload.permissions || [],
              isLoading: false,
            });
          } else {
            // Token is expired or invalid, clear it
            localStorage.removeItem(AUTH_TOKEN_KEY);
            setAuthState((prevState) => ({ ...prevState, isLoading: false }));
          }
        } else {
          // No token found
          setAuthState((prevState) => ({ ...prevState, isLoading: false }));
        }
      } catch (error) {
        console.error('Failed to initialize auth state:', error);
        // Ensure loading is false even if an error occurs
        setAuthState({
          isAuthenticated: false,
          user: null,
          token: null,
          permissions: [],
          isLoading: false,
        });
      }
    };

    initializeAuth();
  }, []);

  /**
   * Handles user login by processing a new JWT.
   * @param token The JWT received from the authentication server.
   */
  const login = useCallback(async (token: string): Promise<void> => {
    setAuthState((prevState) => ({ ...prevState, isLoading: true }));
    try {
      const payload = parseJwtPayload(token);
      if (!payload) {
        throw new Error('Invalid token provided.');
      }

      localStorage.setItem(AUTH_TOKEN_KEY, token);

      setAuthState({
        isAuthenticated: true,
        user: {
          id: payload.sub || '',
          name: payload.name || '',
          email: payload.email || '',
        },
        token: token,
        permissions: payload.permissions || [],
        isLoading: false,
      });
    } catch (error) {
      console.error('Login failed:', error);
      // Ensure state is reset on failure
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setAuthState({
        isAuthenticated: false,
        user: null,
        token: null,
        permissions: [],
        isLoading: false,
      });
      // Re-throw to allow calling components to handle the error
      throw error;
    }
  }, []);

  /**
   * Handles user logout by clearing all session data.
   */
  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null,
      permissions: [],
      isLoading: false,
    });
  }, []);

  /**
   * Checks if the current user has a specific permission.
   * @param permission The permission string to check for.
   * @returns True if the user has the permission, false otherwise.
   */
  const hasPermission = useCallback(
    (permission: string): boolean => {
      return authState.permissions.includes(permission);
    },
    [authState.permissions]
  );

  // Memoize the context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(
    () => ({
      ...authState,
      login,
      logout,
      hasPermission,
    }),
    [authState, login, logout, hasPermission]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

// --- Custom Hook ---

/**
 * A custom hook to easily access the authentication context.
 * Throws an error if used outside of an AuthProvider.
 * @returns The authentication context value.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};