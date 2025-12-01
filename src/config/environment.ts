```typescript
import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file.
// This is primarily for development. In production, variables should be
// set directly in the environment.
dotenv.config();

/**
 * Defines the schema for the application's environment variables using Zod.
 * This provides validation, type safety, and default values.
 */
const environmentSchema = z.object({
  /**
   * The environment the application is running in.
   * @default 'development'
   */
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  /**
   * The port number the server will listen on.
   * @default 3000
   */
  PORT: z.coerce.number().int().positive().default(3000),

  /**
   * The level of logging to output.
   * @default 'info'
   */
  LOG_LEVEL: z
    .enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'])
    .default('info'),

  /**
   * The base URL for the Finicity API.
   * @default 'https://api.finicity.com'
   */
  FINICITY_API_BASE_URL: z
    .string()
    .url('FINICITY_API_BASE_URL must be a valid URL.')
    .default('https://api.finicity.com'),

  /**
   * The Partner ID provided by Finicity.
   * This is required for authentication.
   */
  FINICITY_PARTNER_ID: z
    .string()
    .min(1, { message: 'FINICITY_PARTNER_ID is a required environment variable.' }),

  /**
   * The Partner Secret provided by Finicity.
   * This is required for generating an access token.
   */
  FINICITY_PARTNER_SECRET: z.string().min(1, {
    message: 'FINICITY_PARTNER_SECRET is a required environment variable.',
  }),

  /**
   * The Application Key provided by Finicity.
   * This is required for all API calls.
   */
  FINICITY_APP_KEY: z
    .string()
    .min(1, { message: 'FINICITY_APP_KEY is a required environment variable.' }),
});

/**
 * A type representing the inferred shape of our environment schema.
 */
export type Environment = z.infer<typeof environmentSchema>;

// Parse and validate the environment variables from `process.env`.
const parsedEnvironment = environmentSchema.safeParse(process.env);

// If validation fails, log the specific errors and exit the process.
// This prevents the application from running with an invalid configuration.
if (!parsedEnvironment.success) {
  console.error(
    'â Invalid environment variables:',
    parsedEnvironment.error.flatten().fieldErrors,
  );
  process.exit(1);
}

/**
 * A frozen, type-safe, and validated object containing the application's configuration.
 * It should be imported by any module that needs to access environment variables.
 */
export const environment: Environment = Object.freeze(parsedEnvironment.data);
```