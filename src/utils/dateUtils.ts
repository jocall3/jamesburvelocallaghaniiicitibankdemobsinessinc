```typescript
import { format, parse, isValid, isBefore, isAfter, formatISO } from 'date-fns';

/**
 * Formats a Date object into a user-friendly date string (e.g., "MM/DD/YYYY").
 * @param date The Date object to format.
 * @returns A string representing the formatted date, or null if the input is invalid.
 */
export const formatDate = (date: Date | null | undefined): string | null => {
  if (!date || !isValid(date)) {
    return null;
  }
  return format(date, 'MM/dd/yyyy');
};

/**
 * Parses a date string in "MM/DD/YYYY" format into a Date object.
 * @param dateString The date string to parse.
 * @returns A Date object if the parsing is successful, or null if the input is invalid.
 */
export const parseDate = (dateString: string | null | undefined): Date | null => {
  if (!dateString) {
    return null;
  }
  const parsedDate = parse(dateString, 'MM/dd/yyyy', new Date());
  return isValid(parsedDate) ? parsedDate : null;
};

/**
 * Checks if a date is before another date.
 * @param date The first date to compare.
 * @param otherDate The second date to compare.
 * @returns True if the first date is before the second date, false otherwise, or null if either input is invalid.
 */
export const isDateBefore = (date: Date | null | undefined, otherDate: Date | null | undefined): boolean | null => {
  if (!date || !otherDate || !isValid(date) || !isValid(otherDate)) {
    return null;
  }
  return isBefore(date, otherDate);
};

/**
 * Checks if a date is after another date.
 * @param date The first date to compare.
 * @param otherDate The second date to compare.
 * @returns True if the first date is after the second date, false otherwise, or null if either input is invalid.
 */
export const isDateAfter = (date: Date | null | undefined, otherDate: Date | null | undefined): boolean | null => {
  if (!date || !otherDate || !isValid(date) || !isValid(otherDate)) {
    return null;
  }
  return isAfter(date, otherDate);
};

/**
 * Formats a Date object into an ISO 8601 date string (e.g., "YYYY-MM-DD").
 * @param date The Date object to format.
 * @returns A string representing the formatted date, or null if the input is invalid.
 */
export const formatISODate = (date: Date | null | undefined): string | null => {
    if (!date || !isValid(date)) {
        return null;
    }
    return formatISO(date, { representation: 'date' });
};
```