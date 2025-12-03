/**
 * @file apiClient.ts
 * @description A configured Fetch instance for making API calls.
 * This client is designed to be self-contained with no external dependencies,
 * aligning with the project's goal of creating dependency-free applications.
 * It includes interceptor-like functionality for adding authentication tokens
 * and for standardized error handling.
 */

/**
 * The base URL for all API requests.
 * It's recommended to set this via an environment variable.
 * For example, in a Next.js project, this would be `process.env.NEXT_PUBLIC_API_BASE_URL`.
 * Falls back to a local development server URL if not set.
 */
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001/api';

/**
 * A key used to store the authentication token in localStorage.
 */
const AUTH_TOKEN_KEY = 'authToken';

/**
 * A custom error class for handling API-specific errors.
 * This allows consumers of the API client to easily catch and handle
 * errors from API calls, with access to the status code and response body.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;

    // This is for V8 environments (like Node.js and Chrome)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

/**
 * Retrieves the authentication token from localStorage.
 * In a more complex application, this could be replaced with a function
 * that gets the token from a state management library or a secure cookie.
 * @returns The auth token string or null if not found.
 */
const getAuthToken = (): string | null => {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    // This can happen in environments where localStorage is not available (e.g., server-side rendering without a polyfill)
    console.warn('Could not access localStorage to get auth token.');
    return null;
  }
};

/**
 * The core API client function that wraps the native `fetch` API.
 * It adds default headers, authentication, and standardized error handling.
 *
 * @template T The expected type of the successful response data.
 * @param {string} endpoint The API endpoint to call (e.g., '/users').
 * @param {RequestInit} [options={}] The options for the fetch request (e.g., method, body).
 * @returns {Promise<T>} A promise that resolves with the parsed JSON response.
 * @throws {ApiError} Throws an ApiError for HTTP error responses (e.g., 4xx, 5xx).
 * @throws {Error} Throws a generic Error for network failures or other unexpected issues.
 */
async function apiClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const fullUrl = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  let response: Response;
  try {
    response = await fetch(fullUrl, config);
  } catch (error) {
    // Network error or other fetch-related issue
    console.error('API Client: Network error', error);
    throw new Error('Network error. Please check your connection.');
  }

  if (!response.ok) {
    // Handle 401 Unauthorized - this is where token refresh logic or a redirect to login would go.
    if (response.status === 401) {
      // Example: clear session and redirect
      // window.localStorage.removeItem(AUTH_TOKEN_KEY);
      // window.location.href = '/login';
      console.error('API Client: Unauthorized access. Token may be invalid or expired.');
    }

    let errorBody: unknown = null;
    try {
      // Try to parse the error response body
      errorBody = await response.json();
    } catch (e) {
      // The body was not JSON or was empty
      errorBody = await response.text();
    }

    throw new ApiError(
      `Request failed with status ${response.status}`,
      response.status,
      errorBody
    );
  }

  // Handle successful responses with no content
  if (response.status === 204 || response.headers.get('Content-Length') === '0') {
    return undefined as T;
  }

  // Parse and return the successful JSON response
  try {
    return await response.json();
  } catch (error) {
    console.error('API Client: Failed to parse JSON response', error);
    throw new Error('Invalid JSON response from server.');
  }
}

/**
 * A collection of convenience methods for common HTTP verbs.
 * This provides a developer-friendly, Axios-like interface over the core `apiClient`.
 */
export const api = {
  /**
   * Performs a GET request.
   * @template T The expected response type.
   * @param {string} endpoint The API endpoint.
   * @param {RequestInit} [options] Optional fetch options.
   * @returns {Promise<T>}
   */
  get: <T>(endpoint: string, options?: RequestInit): Promise<T> =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  /**
   * Performs a POST request.
   * @template T The expected response type.
   * @param {string} endpoint The API endpoint.
   * @param {unknown} body The request body, which will be JSON-stringified.
   * @param {RequestInit} [options] Optional fetch options.
   * @returns {Promise<T>}
   */
  post: <T>(endpoint: string, body: unknown, options?: RequestInit): Promise<T> =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  /**
   * Performs a PUT request.
   * @template T The expected response type.
   * @param {string} endpoint The API endpoint.
   * @param {unknown} body The request body, which will be JSON-stringified.
   * @param {RequestInit} [options] Optional fetch options.
   * @returns {Promise<T>}
   */
  put: <T>(endpoint: string, body: unknown, options?: RequestInit): Promise<T> =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  /**
   * Performs a PATCH request.
   * @template T The expected response type.
   * @param {string} endpoint The API endpoint.
   * @param {unknown} body The request body, which will be JSON-stringified.
   * @param {RequestInit} [options] Optional fetch options.
   * @returns {Promise<T>}
   */
  patch: <T>(endpoint: string, body: unknown, options?: RequestInit): Promise<T> =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  /**
   * Performs a DELETE request.
   * @template T The expected response type.
   * @param {string} endpoint The API endpoint.
   * @param {RequestInit} [options] Optional fetch options.
   * @returns {Promise<T>}
   */
  delete: <T>(endpoint: string, options?: RequestInit): Promise<T> =>
    apiClient<T>(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Utility functions for interacting with the auth token.
 */
export const auth = {
  /**
   * Sets the authentication token in localStorage.
   * @param {string} token The token to save.
   */
  setToken: (token: string): void => {
    try {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch (error) {
      console.warn('Could not access localStorage to set auth token.');
    }
  },

  /**
   * Clears the authentication token from localStorage.
   */
  clearToken: (): void => {
    try {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (error) {
      console.warn('Could not access localStorage to clear auth token.');
    }
  },

  /**
   * Retrieves the current authentication token.
   * @returns {string | null} The token or null if not found.
   */
  getToken: getAuthToken,
};