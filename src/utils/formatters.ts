import { format, parseISO } from 'date-fns';

/**
 * Formats a number into a currency string (e.g., $1,234).
 * Defaults to USD and formats to whole dollars, but can be customized.
 *
 * @param {number | null | undefined} amount - The numeric value to format.
 * @param {string} [currency='USD'] - The ISO currency code.
 * @param {Intl.NumberFormatOptions} [options={}] - Custom options to override defaults for Intl.NumberFormat.
 * @returns {string} The formatted currency string, or 'N/A' if the amount is invalid.
 */
export const formatCurrency = (
  amount: number | null | undefined,
  currency: string = 'USD',
  options: Intl.NumberFormatOptions = {}
): string => {
  if (amount === null || typeof amount === 'undefined' || isNaN(amount)) {
    return 'N/A';
  }

  // Default options inspired by project usage (whole dollars for cleaner display)
  const defaultOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  };

  return new Intl.NumberFormat('en-US', { ...defaultOptions, ...options }).format(amount);
};

/**
 * Formats a date object, ISO string, or timestamp into a human-readable string.
 *
 * @param {Date | string | null | undefined} dateInput - The date to format.
 * @param {string} [formatStr='MMM dd, yyyy'] - The desired output format string (using date-fns tokens).
 * @returns {string} The formatted date string, or 'N/A' if the date is invalid.
 */
export const formatDate = (
  dateInput: Date | string | null | undefined,
  formatStr: string = 'MMM dd, yyyy'
): string => {
  if (!dateInput) {
    return 'N/A';
  }

  try {
    const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    // Check for invalid date after parsing
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    return format(date, formatStr);
  } catch (e) {
    console.error("Error formatting date:", dateInput, e);
    return 'Invalid Date';
  }
};

/**
 * Formats a large number into a compact, readable string with metric suffixes (k, M, B, T).
 *
 * @param {number | null | undefined} num - The number to format.
 * @param {number} [precision=1] - The number of decimal places for the formatted number.
 * @returns {string} The compact number string, or 'N/A' if the number is invalid.
 */
export const formatLargeNumber = (
  num: number | null | undefined,
  precision: number = 1
): string => {
  if (num === null || typeof num === 'undefined' || isNaN(num)) {
    return 'N/A';
  }

  if (Math.abs(num) < 1000) {
    return num.toString();
  }

  const tiers = [
    { value: 1e12, symbol: "T" },
    { value: 1e9, symbol: "B" },
    { value: 1e6, symbol: "M" },
    { value: 1e3, symbol: "k" },
  ];

  const tier = tiers.find(t => Math.abs(num) >= t.value);

  if (tier) {
    const formattedNum = (num / tier.value).toFixed(precision);
    // Remove trailing .0 to keep the format clean (e.g., 5.0M -> 5M)
    return `${formattedNum.replace(/\.0$/, '')}${tier.symbol}`;
  }

  return num.toString();
};

/**
 * Formats a decimal number (e.g., 0.75) into a percentage string (e.g., '75.1%').
 *
 * @param {number | null | undefined} value - The decimal value to convert to a percentage.
 * @param {number} [precision=1] - The number of decimal places for the resulting percentage.
 * @returns {string} The formatted percentage string, or 'N/A' if the value is invalid.
 */
export const formatPercentage = (
  value: number | null | undefined,
  precision: number = 1
): string => {
  if (value === null || typeof value === 'undefined' || isNaN(value)) {
    return 'N/A';
  }

  const percentage = value * 100;
  return `${percentage.toFixed(precision)}%`;
};