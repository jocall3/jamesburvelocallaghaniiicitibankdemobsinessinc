```typescript
import axios from 'axios';

if (!process.env.FINICITY_PARTNER_ID) {
  throw new Error('FINICITY_PARTNER_ID environment variable is not set.');
}
if (!process.env.FINICITY_PARTNER_SECRET) {
  throw new Error('FINICITY_PARTNER_SECRET environment variable is not set.');
}
if (!process.env.FINICITY_APP_KEY) {
  throw new Error('FINICITY_APP_KEY environment variable is not set.');
}

const BASE_URL = 'https://api.finicity.com';
const FINICITY_PARTNER_ID = process.env.FINICITY_PARTNER_ID;
const FINICITY_PARTNER_SECRET = process.env.FINICITY_PARTNER_SECRET;
const FINICITY_APP_KEY = process.env.FINICITY_APP_KEY;

let tokenCache: {
  token: string | null;
  expiresAt: number;
} = {
  token: null,
  expiresAt: 0,
};

const fetchNewToken = async (): Promise<{ token: string; expiresAt: number }> => {
  try {
    const authClient = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Finicity-App-Key': FINICITY_APP_KEY,
      },
    });

    const response = await authClient.post<{ token: string }>(
      '/aggregation/v2/partners/authentication',
      {
        partnerId: FINICITY_PARTNER_ID,
        partnerSecret: FINICITY_PARTNER_SECRET,
      }
    );

    const newToken = response.data.token;
    // Token is valid for 2 hours (7200s). Refresh if older than 90 mins (5400s) for safety.
    const expiresAt = Date.now() + 5400 * 1000;

    return { token: newToken, expiresAt };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(
        'Error fetching Finicity auth token:',
        error.response?.data || error.message
      );
    } else {
      console.error(
        'An unexpected error occurred during Finicity authentication:',
        error
      );
    }
    throw new Error('Could not authenticate with the Finicity API.');
  }
};

const getAuthToken = async (): Promise<string> => {
  const now = Date.now();
  if (!tokenCache.token || tokenCache.expiresAt < now) {
    const { token, expiresAt } = await fetchNewToken();
    tokenCache = { token, expiresAt };
  }
  return tokenCache.token as string;
};

const finicityClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Finicity-App-Key': FINICITY_APP_KEY,
  },
});

finicityClient.interceptors.request.use(
  async (config) => {
    // Do not add the Finicity-App-Token for the authentication request itself
    if (config.url === '/aggregation/v2/partners/authentication') {
      return config;
    }

    const token = await getAuthToken();
    if (token) {
      config.headers['Finicity-App-Token'] = token;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default finicityClient;
```