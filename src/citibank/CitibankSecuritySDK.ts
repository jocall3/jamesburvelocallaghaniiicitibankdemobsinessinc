```typescript
import axios from 'axios';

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

// --- Example Usage (Illustrative) ---
/*
// Assuming you have an accessToken and a generated uuid
const securityApi = new SecurityAPI(API_BASE_URL, CLIENT_ID);

const fetchEncryptionKey = async (token: string, reqUuid: string) => {
  try {
    const keyData = await securityApi.getEncryptionKeyPreLogin(token, reqUuid);
    console.log('Encryption Key:', keyData);
    // Use keyData.modulus and keyData.exponent for encryption
  } catch (error) {
    console.error('Failed to fetch encryption key:', error);
  }
};

// Example call:
// const myAccessToken = 'YOUR_ACCESS_TOKEN'; // Obtain this through your authentication flow
// const myUuid = crypto.randomUUID(); // Generate a new UUID for each request
// fetchEncryptionKey(myAccessToken, myUuid);
*/
```