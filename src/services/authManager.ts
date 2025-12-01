```typescript
import { AuthenticationApi, PartnerCredentials, Configuration } from "..";

const TOKEN_STORAGE_KEY = 'finicity_token_cache';
// Per Finicity docs: generate a new one if it's > 90 minutes old. Full TTL is 2 hours.
const TOKEN_STALE_THRESHOLD_MINUTES = 90;

/**
 * Interface for the cached token data.
 */
interface TokenCache {
  /** The API access token */
  token: string;
  /** The timestamp (in milliseconds) when the token was fetched */
  timestamp: number;
}

/**
 * Manages the lifecycle of the Finicity API authentication token.
 * This class ensures that a valid token is available for API requests,
 * handling storage, expiration checks, and automatic refreshing.
 *
 * It is implemented as a singleton to prevent multiple instances from
 * conflicting with each other.
 */
export class AuthManager {
  private static instance: AuthManager;
  private tokenCache: TokenCache | null = null;
  private authenticationApi: AuthenticationApi;
  private partnerCredentials: PartnerCredentials;

  // Use a promise to handle concurrent requests for a new token.
  private tokenFetchPromise: Promise<string> | null = null;

  /**
   * Private constructor to enforce the singleton pattern.
   * @param configuration The API client configuration.
   * @param partnerCredentials The credentials required to obtain a token.
   */
  private constructor(configuration: Configuration, partnerCredentials: PartnerCredentials) {
    if (!partnerCredentials.partnerId || !partnerCredentials.partnerSecret) {
        throw new Error("Partner ID and Partner Secret are required for AuthManager.");
    }
    this.authenticationApi = new AuthenticationApi(configuration);
    this.partnerCredentials = partnerCredentials;
    this.loadTokenFromStorage();
  }

  /**
   * Gets the singleton instance of the AuthManager.
   * @param configuration The API client configuration.
   * @param partnerCredentials The credentials required to obtain a token.
   * @returns The singleton instance of AuthManager.
   */
  public static getInstance(configuration: Configuration, partnerCredentials: PartnerCredentials): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager(configuration, partnerCredentials);
    }
    return AuthManager.instance;
  }

  /**
   * Retrieves a valid Finicity API token.
   * If the current token is stale or missing, it fetches a new one.
   * Handles concurrent requests to prevent multiple token fetches.
   * @returns A promise that resolves to a valid API token.
   */
  public async getToken(): Promise<string> {
    if (!this.isTokenValid()) {
      // If a token fetch is already in progress, return that promise.
      if (this.tokenFetchPromise) {
        return this.tokenFetchPromise;
      }
      // Otherwise, start a new token fetch.
      this.tokenFetchPromise = this.fetchNewToken();
      return this.tokenFetchPromise;
    }
    // Token is valid and exists in the cache.
    return this.tokenCache!.token;
  }

  /**
   * Forces the invalidation of the current token, clearing it from the cache
   * and storage. The next call to `getToken` will fetch a new one.
   */
  public invalidateToken(): void {
    this.tokenCache = null;
    this.tokenFetchPromise = null;
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch (error) {
      console.error('AuthManager: Failed to remove token from local storage.', error);
    }
  }

  /**
   * Checks if the cached token is present and not past the stale threshold.
   * @returns `true` if the token is considered valid, `false` otherwise.
   */
  private isTokenValid(): boolean {
    if (!this.tokenCache || !this.tokenCache.token) {
      return false;
    }
    const tokenAgeMinutes = (Date.now() - this.tokenCache.timestamp) / (1000 * 60);
    return tokenAgeMinutes < TOKEN_STALE_THRESHOLD_MINUTES;
  }

  /**
   * Fetches a new token from the Finicity Authentication API.
   * @returns A promise that resolves to the new token string.
   */
  private async fetchNewToken(): Promise<string> {
    try {
      const response = await this.authenticationApi.createToken(this.partnerCredentials);
      const newToken = response.data.token;
      if (!newToken) {
          throw new Error("AuthManager: 'token' field not found in authentication response.");
      }
      this.saveToken(newToken);
      return newToken;
    } catch (error) {
      console.error('AuthManager: Failed to fetch new Finicity API token.', error);
      this.invalidateToken(); // Clear invalid state on failure
      throw new Error('AuthManager: Could not authenticate with Finicity API.');
    } finally {
        // Clear the promise lock once the fetch is complete (success or fail).
        this.tokenFetchPromise = null;
    }
  }

  /**
   * Loads the token from local storage into the in-memory cache.
   */
  private loadTokenFromStorage(): void {
    try {
      const storedTokenData = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (storedTokenData) {
        const parsedData = JSON.parse(storedTokenData) as TokenCache;
        // Basic validation of stored data
        if (parsedData && typeof parsedData.token === 'string' && typeof parsedData.timestamp === 'number') {
            this.tokenCache = parsedData;
        }
      }
    } catch (error) {
      console.error('AuthManager: Failed to load token from local storage. Clearing storage.', error);
      this.invalidateToken();
    }
  }

  /**
   * Saves a new token to the in-memory cache and local storage.
   * @param token The new token string.
   */
  private saveToken(token: string): void {
    this.tokenCache = {
      token,
      timestamp: Date.now(),
    };
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(this.tokenCache));
    } catch (error) {
      console.error('AuthManager: Failed to save token to local storage.', error);
    }
  }
}
```