import React, { createContext, useContext, useMemo, FC, ReactNode } from 'react';
import { ApiClient, ApiClientConfig } from '../apiClient';

// Define the type for the context value. It can be an ApiClient instance or null if not provided.
type ApiClientContextType = ApiClient | null;

// Create the context with a default null value.
const ApiClientContext = createContext<ApiClientContextType>(null);

/**
 * Props for the ApiClientProvider component.
 * @interface ApiClientProviderProps
 * @property {ReactNode} children - The child components that will have access to the ApiClient instance.
 * @property {ApiClientConfig} config - The configuration object required to instantiate the ApiClient.
 */
interface ApiClientProviderProps {
  children: ReactNode;
  config: ApiClientConfig;
}

/**
 * A React Provider component that creates a singleton instance of the ApiClient
 * and makes it available to all descendant components via the useApiClient hook.
 *
 * @param {ApiClientProviderProps} props - The props for the component.
 * @returns {JSX.Element} The provider component wrapping its children.
 */
export const ApiClientProvider: FC<ApiClientProviderProps> = ({ children, config }) => {
  // Memoize the ApiClient instance so it's only created when the configuration changes.
  // This ensures a stable, singleton-like instance throughout the component tree.
  const apiClient = useMemo(() => {
    // Ensure essential configuration is present before creating the client.
    if (!config.organizationId || !config.apiKey) {
      console.error("ApiClientProvider: organizationId and apiKey must be provided in the config.");
      // Return null or a non-functional client if config is invalid.
      // Returning null will cause the useApiClient hook to throw an error, which is desired.
      return null;
    }
    return new ApiClient(config);
  }, [config]);

  return (
    <ApiClientContext.Provider value={apiClient}>
      {children}
    </ApiClientContext.Provider>
  );
};

/**
 * A custom React hook that provides access to the ApiClient instance.
 * This hook must be used within a component tree wrapped by an ApiClientProvider.
 *
 * @throws {Error} If the hook is used outside of an ApiClientProvider.
 * @returns {ApiClient} The singleton ApiClient instance.
 */
export const useApiClient = (): ApiClient => {
  const context = useContext(ApiClientContext);

  // If the context is null, it means the hook is being used outside of its provider.
  // This is a developer error, so we throw an error to make it obvious.
  if (context === null) {
    throw new Error('useApiClient must be used within an ApiClientProvider');
  }

  return context;
};