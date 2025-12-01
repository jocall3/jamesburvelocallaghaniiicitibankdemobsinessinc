/**
 * A collection of shared utility functions for data formatting, validation,
 * and other common tasks across the application.
 */

// --- Type Guards and Validation ---

/**
 * Type guard to check if a value is not null or undefined.
 * Useful for filtering arrays.
 * @example
 * const items = [1, null, 2, undefined].filter(isDefined); // items is [1, 2]
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Validates if a string is a properly formatted email address.
 * @param {string} email - The email string to validate.
 * @returns {boolean} - True if the email is valid, false otherwise.
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}


// --- Data Formatting ---

/**
 * Formats a Date object, timestamp, or date string into 'YYYY-MM-DD' format.
 * @param {Date | string | number} dateInput - The date to format.
 * @returns {string} - The formatted date string.
 * @throws {Error} if the dateInput is invalid.
 */
export function formatDate(dateInput: Date | string | number): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date input");
  }
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = date.getUTCDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date object, timestamp, or date string into an ISO 8601 string (UTC).
 * @param {Date | string | number} dateInput - The date to format.
 * @returns {string} - The formatted ISO string.
 * @throws {Error} if the dateInput is invalid.
 */
export function formatDateTime(dateInput: Date | string | number): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) {
      throw new Error("Invalid date input");
  }
  return date.toISOString();
}

/**
 * Formats a numeric amount from the smallest currency unit (e.g., cents)
 * into a human-readable currency string.
 * Assumes 2 decimal places by default, which is common for currencies like USD.
 * @param {number} amountInSmallestUnit - The amount in the smallest unit (e.g., 1000 for $10.00).
 * @param {string} currency - The ISO 4217 currency code (e.g., 'USD').
 * @param {string} [locale=en-US] - The locale for formatting conventions.
 * @returns {string} - The formatted currency string (e.g., '$10.00').
 */
export function formatCurrency(
  amountInSmallestUnit: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  // This is a simplification. A more robust solution would use a map of currency exponents.
  // For most common currencies (USD, EUR, etc.), the exponent is 2.
  const amount = amountInSmallestUnit / 100;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
}


// --- API Utilities ---

/**
 * Generates a UUID (v4) to be used as an idempotency key for API requests.
 * @returns {string} - A new UUID string.
 */
export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Basic fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Serializes a JavaScript object into a query string, handling nested objects
 * for the `deepObject` style used in the API specification.
 * It filters out null, undefined, and empty string values.
 * @example
 * serializeQuery({ metadata: { Type: 'Loan' }, per_page: 25 });
 * // Returns "metadata%5BType%5D=Loan&per_page=25"
 * @param {Record<string, any>} params - The object to serialize.
 * @returns {string} - The URL-encoded query string.
 */
export function serializeQuery(params: Record<string, any>): string {
  const parts: string[] = [];

  const buildParams = (prefix: string, value: any) => {
    if (value === null || value === undefined || value === '') {
      return;
    }

    if (typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      Object.entries(value).forEach(([key, nestedValue]) => {
        const newPrefix = prefix ? `${prefix}[${key}]` : key;
        buildParams(newPrefix, nestedValue);
      });
    } else {
      parts.push(`${encodeURIComponent(prefix)}=${encodeURIComponent(value.toString())}`);
    }
  };

  Object.entries(params).forEach(([key, value]) => {
    buildParams(key, value);
  });

  return parts.join('&');
}


// --- UI & General Utilities ---

/**
 * Combines multiple class names into a single string, filtering out any falsy values.
 * Useful for conditionally applying classes in UI components.
 *
 * NOTE: In a project using Tailwind CSS, you would typically use a combination of
 * the `clsx` and `tailwind-merge` libraries to handle conditional classes and resolve
 * style conflicts gracefully. This is a simplified version for general use.
 *
 * @example
 * cn('base-class', isVisible && 'visible', 'another-class');
 * // Returns "base-class visible another-class" if isVisible is true.
 *
 * @param {...(string | number | boolean | null | undefined)} inputs - The class names to combine.
 * @returns {string} The combined and space-separated class names.
 */
export function cn(...inputs: (string | number | boolean | null | undefined)[]): string {
  return inputs.filter(Boolean).join(' ');
}