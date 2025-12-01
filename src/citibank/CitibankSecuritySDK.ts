import axios from 'axios';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// --- Global Constants and Configuration ---
const API_BASE_URL = 'https://sandbox.apihub.citi.com/openapi/partner/v1/prelogin/security/e2eKey';
const CLIENT_ID = process.env.REACT_APP_CLIENT_ID || 'YOUR_CLIENT_ID'; // Replace with actual Client ID

// --- OpenAPI Specification to TypeScript Interfaces ---

export interface GetEncryptionKeyResponse {
  modulus: string;
  exponent: string;
  keyIdentifier: string;
}

export interface ErrorResponse {
  type: 'error' | 'warn' | 'invalid' | 'fatal';
  code: string;
  details?: string;
  location?: string;
  moreInfo?: object;
}

// --- API Client (SDK) ---
export class SecurityAPI {
  private baseURL: string;
  private client_id: string;

  constructor(baseURL: string, client_id: string) {
    this.baseURL = baseURL;
    this.client_id = client_id;
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    accessToken: string,
    uuid: string,
    body?: any,
    queryParams?: Record<string, any>,
    clientDetails?: string
  ): Promise<T> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      uuid: uuid,
      Accept: 'application/json',
      client_id: this.client_id,
      'Content-Type': 'application/json',
    };

    if (clientDetails) {
      headers['clientDetails'] = clientDetails;
    }

    const url = new URL(`${this.baseURL}${path}`);
    if (queryParams) {
      Object.keys(queryParams).forEach(key => url.searchParams.append(key, queryParams[key]));
    }

    try {
      const response = await axios({
        method,
        url: url.toString(),
        headers,
        data: body,
      });
      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        console.error(`API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        throw new Error(JSON.stringify(error.response.data));
      }
      console.error(`Network or unexpected error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieve Public Key During Pre login for Partner
   * This API is used to retrieve the public key for encryption of sensitive data
   * while Pre Login use cases like Customer On Boarding etc.
   * @param accessToken - The Authorization Token received in earlier API call.
   * @param uuid - A 128 bit random UUID generated uniquely for every request.
   * @param clientDetails - Optional client details for device, browser, and network information.
   * @returns A promise that resolves to GetEncryptionKeyResponse.
   */
  public async getEncryptionKeyPreLogin(
    accessToken: string,
    uuid: string,
    clientDetails?: string
  ): Promise<GetEncryptionKeyResponse> {
    const path = '/'; // The root path for this endpoint
    const response = await this.request<GetEncryptionKeyResponse>(
      'GET',
      path,
      accessToken,
      uuid,
      undefined, // No request body for GET
      undefined, // No query parameters for this endpoint
      clientDetails
    );
    return response;
  }
}

// --- React Context for SDK ---

interface SecuritySDKContextProps {
  securityAPI: SecurityAPI;
  getEncryptionKey: (accessToken: string, uuid: string, clientDetails?: string) => Promise<GetEncryptionKeyResponse>;
  loading: boolean;
  error: Error | null;
}

const SecuritySDKContext = createContext<SecuritySDKContextProps | undefined>(undefined);

interface SecuritySDKProviderProps {
  children: ReactNode;
  clientId?: string;
  apiBaseUrl?: string;
}

export const SecuritySDKProvider: React.FC<SecuritySDKProviderProps> = ({
  children,
  clientId = CLIENT_ID,
  apiBaseUrl = API_BASE_URL,
}) => {
  const [securityAPI, setSecurityAPI] = useState<SecurityAPI>(new SecurityAPI(apiBaseUrl, clientId));
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setSecurityAPI(new SecurityAPI(apiBaseUrl, clientId));
  }, [apiBaseUrl, clientId]);

  const getEncryptionKey = async (accessToken: string, uuid: string, clientDetails?: string): Promise<GetEncryptionKeyResponse> => {
    setLoading(true);
    setError(null);
    try {
      const keyData = await securityAPI.getEncryptionKeyPreLogin(accessToken, uuid, clientDetails);
      setLoading(false);
      return keyData;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  return (
    <SecuritySDKContext.Provider value={{ securityAPI, getEncryptionKey, loading, error }}>
      {children}
    </SecuritySDKContext.Provider>
  );
};

export const useSecuritySDK = (): SecuritySDKContextProps => {
  const context = useContext(SecuritySDKContext);
  if (!context) {
    throw new Error('useSecuritySDK must be used within a SecuritySDKProvider');
  }
  return context;
};

// --- Example Usage (Illustrative) ---
/*
// In your App.tsx or a parent component:
import { SecuritySDKProvider } from './CitibankSecuritySDK';

function App() {
  return (
    <SecuritySDKProvider clientId="YOUR_APP_CLIENT_ID">
      // Your application components
      <MyComponent />
    </SecuritySDKProvider>
  );
}

// In a child component:
import { useSecuritySDK } from './CitibankSecuritySDK';
import { useEffect, useState } from 'react';
import crypto from 'crypto-js'; // Example for UUID generation if not available natively

function MyComponent() {
  const { getEncryptionKey, loading, error } = useSecuritySDK();
  const [encryptionKey, setEncryptionKey] = useState<any>(null);

  useEffect(() => {
    const fetchKey = async () => {
      // Replace with your actual token and UUID generation logic
      const myAccessToken = 'YOUR_ACCESS_TOKEN';
      // Use crypto.randomUUID() if available in your environment, otherwise use a polyfill or library
      const myUuid = crypto.lib.WordArray.random(16).toString(); // Example using crypto-js for UUID

      if (myAccessToken && myUuid) {
        try {
          const keyData = await getEncryptionKey(myAccessToken, myUuid);
          setEncryptionKey(keyData);
          console.log('Encryption Key:', keyData);
          // Use keyData.modulus and keyData.exponent for encryption
        } catch (err) {
          console.error('Failed to fetch encryption key:', err);
        }
      }
    };

    fetchKey();
  }, [getEncryptionKey]); // Depend on getEncryptionKey from context

  if (loading) return <p>Loading encryption key...</p>;
  if (error) return <p>Error fetching key: {error.message}</p>;

  return (
    <div>
      <h1>Citibank Security SDK Example</h1>
      {encryptionKey ? (
        <div>
          <p>Modulus: {encryptionKey.modulus}</p>
          <p>Exponent: {encryptionKey.exponent}</p>
          <p>Key Identifier: {encryptionKey.keyIdentifier}</p>
        </div>
      ) : (
        <p>Encryption key not yet loaded.</p>
      )}
    </div>
  );
}

export default App;
*/