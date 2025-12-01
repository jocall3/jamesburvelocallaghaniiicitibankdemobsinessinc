```typescript
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  PropsWithChildren,
  useCallback,
  useMemo,
} from 'react';

/**
 * Interface for the Finicity authentication context.
 */
interface FinicityAuthContextType {
  /** The Finicity authentication token. Null if not authenticated. */
  token: string | null;
  /** Boolean indicating if the user is authenticated. */
  isAuthenticated: boolean;
  /** Boolean indicating if an authentication request is in progress. */
  isLoading: boolean;
  /** Any error that occurred during the authentication process. */
  error: Error | null;
  /** Function to initiate the login process and fetch a token. */
  login: () => Promise<void>;
  /** Function to log out and clear the token. */
  logout: () => void;
}

const FinicityAuthContext = createContext<FinicityAuthContextType | undefined>(
  undefined
);

const TOKEN_STORAGE_KEY = 'finicity_auth_token';
const EXPIRATION_STORAGE_KEY = 'finicity_auth_expiration';

// Credentials should be stored in environment variables (e.g., .env.local)
const FINICITY_PARTNER_ID = process.env.REACT_APP_FINICITY_PARTNER_ID;
const FINICITY_PARTNER_SECRET = process.env.REACT_APP_FINICITY_PARTNER_SECRET;
const FINICITY_APP_KEY = process.env.REACT_APP_FINICITY_APP_KEY;
const FINICITY_API_URL =
  process.env.REACT_APP_FINICITY_API_URL || 'https://api.finicity.com';

/**
 * Provides Finicity authentication state to its children components.
 * Manages fetching, storing, and refreshing the authentication token.
 */
export const FinicityAuthProvider = ({ children }: PropsWithChildren<{}>) => {
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Clears the authentication state and removes the token from storage.
   */
  const logout = useCallback(() => {
    setToken(null);
    setIsAuthenticated(false);
    setError(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(EXPIRATION_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear Finicity auth from storage:', e);
    }
  }, []);

  /**
   * Fetches a new authentication token from the Finicity API.
   */
  const login = useCallback(async () => {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    if (!FINICITY_PARTNER_ID || !FINICITY_PARTNER_SECRET || !FINICITY_APP_KEY) {
      const configError = new Error(
        'Finicity client credentials are not configured in environment variables.'
      );
      setError(configError);
      setIsLoading(false);
      setIsAuthenticated(false);
      setToken(null);
      return;
    }

    try {
      const response = await fetch(
        `${FINICITY_API_URL}/aggregation/v2/partners/authentication`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'Finicity-App-Key': FINICITY_APP_KEY,
          },
          body: JSON.stringify({
            partnerId: FINICITY_PARTNER_ID,
            partnerSecret: FINICITY_PARTNER_SECRET,
          }),
        }
      );

      const responseBody = await response.json();

      if (!response.ok) {
        throw new Error(
          responseBody.message || `API Authentication Error: ${response.status}`
        );
      }

      const { token: newToken } = responseBody as { token: string };

      if (!newToken) {
        throw new Error('Authentication successful but no token was returned.');
      }

      // Token is valid for 2 hours (120 mins). Best practice is to get a new one if it's > 90 mins old.
      // We will set expiration for 110 minutes for a safe buffer.
      const expirationTime = Date.now() + 110 * 60 * 1000;

      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      localStorage.setItem(EXPIRATION_STORAGE_KEY, expirationTime.toString());

      setToken(newToken);
      setIsAuthenticated(true);
    } catch (e: unknown) {
      const caughtError =
        e instanceof Error
          ? e
          : new Error('An unknown error occurred during login.');
      setError(caughtError);
      logout(); // Clear any stale data on failure
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, logout]);

  /**
   * On initial load, check local storage for a valid, non-expired token.
   */
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    try {
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      const storedExpiration = localStorage.getItem(EXPIRATION_STORAGE_KEY);

      if (storedToken && storedExpiration) {
        const expirationTime = parseInt(storedExpiration, 10);
        if (Date.now() < expirationTime) {
          if (isMounted) {
            setToken(storedToken);
            setIsAuthenticated(true);
          }
        } else {
          logout(); // Token expired
        }
      } else {
        if (isMounted) {
          setIsAuthenticated(false);
        }
      }
    } catch (e) {
      console.error('Error reading Finicity auth token from storage:', e);
      if (isMounted) {
        setError(e instanceof Error ? e : new Error('Storage read error'));
      }
      logout();
    } finally {
      if (isMounted) {
        setIsLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [logout]);

  const contextValue = useMemo(
    () => ({
      token,
      isAuthenticated,
      isLoading,
      error,
      login,
      logout,
    }),
    [token, isAuthenticated, isLoading, error, login, logout]
  );

  return (
    <FinicityAuthContext.Provider value={contextValue}>
      {children}
    </FinicityAuthContext.Provider>
  );
};

/**
 * A custom React hook to access the Finicity authentication context.
 * Provides token, authentication status, and login/logout functions.
 * @returns {FinicityAuthContextType} The authentication context.
 * @throws {Error} If used outside of a `FinicityAuthProvider`.
 */
export const useFinicityAuth = (): FinicityAuthContextType => {
  const context = useContext(FinicityAuthContext);
  if (context === undefined) {
    throw new Error('useFinicityAuth must be used within a FinicityAuthProvider');
  }
  return context;
};
```