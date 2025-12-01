```typescript
import axios from 'axios';
import { Buffer } from 'buffer';

const organizationId = process.env.MODERN_TREASURY_ORG_ID;
const apiKey = process.env.MODERN_TREASURY_API_KEY;
const baseURL = process.env.MODERN_TREASURY_BASE_URL || 'https://app.moderntreasury.com';

if (!organizationId || !apiKey) {
  throw new Error(
    'Modern Treasury API credentials (MODERN_TREASURY_ORG_ID and MODERN_TREASURY_API_KEY) must be set in environment variables.'
  );
}

const authToken = Buffer.from(`${organizationId}:${apiKey}`).toString('base64');

const modernTreasuryClient = axios.create({
  baseURL: `${baseURL}/api`,
  headers: {
    Authorization: `Basic ${authToken}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Interceptor to handle API errors and provide better logging
modernTreasuryClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Modern Treasury API Error Response:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
        config: {
          url: error.config.url,
          method: error.config.method,
          data: error.config.data,
        }
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Modern Treasury API Error: No response received from server.', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Modern Treasury API Error: Request setup failed.', error.message);
    }
    return Promise.reject(error);
  }
);

export default modernTreasuryClient;
```