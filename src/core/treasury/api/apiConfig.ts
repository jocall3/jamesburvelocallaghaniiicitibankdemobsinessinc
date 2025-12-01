```typescript
import { Buffer } from 'buffer';

/**
 * Configuration for the Modern Treasury API client.
 */
export interface ApiConfig {
  /**
   * The base URL for the Modern Treasury API.
   * @default 'https://app.moderntreasury.com'
   */
  readonly baseUrl: string;

  /**
   * Your Modern Treasury Organization ID.
   * Reads from the `MODERN_TREASURY_ORGANIZATION_ID` environment variable if not provided.
   */
  readonly organizationId: string;

  /**
   * Your Modern Treasury API Key.
   * Reads from the `MODERN_TREASURY_API_KEY` environment variable if not provided.
   */
  readonly apiKey: string;

  /**
   * Your Modern Treasury Webhook Key for verifying webhook signatures.
   * Reads from the `MODERN_TREASURY_WEBHOOK_KEY` environment variable if not provided.
   */
  readonly webhookKey?: string;
}

/**
 * Default base URL for the API.
 */
const DEFAULT_BASE_URL = 'https://app.moderntreasury.com';

/**
 * Factory function to create an API configuration object.
 * It ensures that all necessary credentials are provided either directly
 * or through environment variables.
 *
 * @param options - Partial configuration to override defaults and environment variables.
 * @returns A validated and complete API configuration object.
 * @throws {Error} if organizationId or apiKey are missing.
 */
export function createApiConfig(options: Partial<ApiConfig> = {}): ApiConfig {
  const organizationId =
    options.organizationId ?? process.env.MODERN_TREASURY_ORGANIZATION_ID;
  const apiKey = options.apiKey ?? process.env.MODERN_TREASURY_API_KEY;

  if (!organizationId) {
    throw new Error(
      'Modern Treasury Organization ID is required. Pass it to the client or set the MODERN_TREASURY_ORGANIZATION_ID environment variable.'
    );
  }

  if (!apiKey) {
    throw new Error(
      'Modern Treasury API Key is required. Pass it to the client or set the MODERN_TREASURY_API_KEY environment variable.'
    );
  }

  return Object.freeze({
    baseUrl:
      options.baseUrl ??
      process.env.MODERN_TREASURY_BASE_URL ??
      DEFAULT_BASE_URL,
    organizationId,
    apiKey,
    webhookKey: options.webhookKey ?? process.env.MODERN_TREASURY_WEBHOOK_KEY,
  });
}

/**
 * Generates the necessary headers for authenticating with the Modern Treasury API.
 *
 * @param config - A configuration object containing the organizationId and apiKey.
 * @returns A record of HTTP headers for API requests.
 */
export function getAuthHeaders(
  config: Pick<ApiConfig, 'organizationId' | 'apiKey'>
): Record<string, string> {
  const credentials = `${config.organizationId}:${config.apiKey}`;
  const encodedCredentials = Buffer.from(credentials).toString('base64');

  return {
    Authorization: `Basic ${encodedCredentials}`,
  };
}
```