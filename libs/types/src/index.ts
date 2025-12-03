/**
 * @file Entry point for the shared types library.
 * This file defines and re-exports fundamental types used across multiple self-contained applications.
 * The goal is to provide common interfaces and utility types without introducing external dependencies.
 */

// --- Basic Primitives & Utilities ---

/**
 * A generic identifier type, typically a string or number, used for unique identification.
 */
export type ID = string | number;

/**
 * A universally unique identifier (UUID) string, conforming to standard UUID formats.
 */
export type UUID = string;

/**
 * A timestamp represented as a number, commonly milliseconds since the Unix epoch.
 */
export type Timestamp = number;

/**
 * A date and time string formatted according to ISO 8601 (e.g., "2023-10-27T10:00:00.000Z").
 */
export type ISODateString = string;

/**
 * Represents a generic dictionary or map where keys are strings and values can be of any specified type.
 * @template T The type of the values in the dictionary. Defaults to `any`.
 */
export type Dictionary<T = any> = { [key: string]: T };

/**
 * Represents a value that might be present (`T`) or absent (`null` or `undefined`).
 * @template T The type of the value if present.
 */
export type Maybe<T> = T | null | undefined;

/**
 * Represents a function that takes no arguments and returns a value of type T.
 * Useful for lazy evaluation or deferred computation.
 * @template T The return type of the function.
 */
export type Thunk<T> = () => T;

/**
 * Represents a function that takes no arguments and performs a side effect, returning nothing.
 */
export type Action = () => void;

// --- Application-Specific Types (Examples) ---

/**
 * Basic configuration interface for an application.
 * This interface can be extended by individual applications to include specific settings.
 */
export interface AppConfig {
  /** The human-readable name of the application. */
  appName: string;
  /** The version string of the application (e.g., "1.0.0"). */
  version: string;
  /** The current operating environment of the application. */
  environment: 'development' | 'production' | 'test' | string;
  /** Optional flag to enable or disable debug mode features. */
  debugMode?: boolean;
  /** Allows for additional, app-specific configuration properties. */
  [key: string]: any;
}

/**
 * Represents common metadata about an application or a module within an application.
 */
export interface AppMetadata {
  /** A unique identifier for the application or module. */
  id: ID;
  /** The name of the application or module. */
  name: string;
  /** An optional description of the application or module. */
  description?: string;
  /** The timestamp when the application or module was created. */
  createdAt: Timestamp;
  /** The timestamp when the application or module was last updated. */
  updatedAt: Timestamp;
  /** Optional list of tags for categorization. */
  tags?: string[];
  /** Optional URL to an icon representing the application or module. */
  iconUrl?: string;
}

// --- Result Type for Robust Error Handling ---

/**
 * Represents a successful operation result, containing the expected value.
 * @template T The type of the successful value.
 */
export interface Success<T> {
  /** Indicates that the operation was successful. */
  ok: true;
  /** The value returned by the successful operation. */
  value: T;
}

/**
 * Represents a failed operation result, containing an error.
 * @template E The type of the error. Defaults to `Error`.
 */
export interface Failure<E = Error> {
  /** Indicates that the operation failed. */
  ok: false;
  /** The error object describing the failure. */
  error: E;
}

/**
 * A union type representing the outcome of an operation: either a successful result with a value `T`,
 * or a failure with an error `E`. This pattern promotes explicit error handling without exceptions.
 * @template T The type of the successful value.
 * @template E The type of the error. Defaults to `Error`.
 */
export type Result<T, E = Error> = Success<T> | Failure<E>;

// --- Common Data Structures (Examples) ---

/**
 * Represents a paginated list of items, including metadata for pagination.
 * @template T The type of the items in the list.
 */
export interface PaginatedResponse<T> {
  /** The array of items for the current page. */
  items: T[];
  /** The total number of items available across all pages. */
  totalItems: number;
  /** The current page number (1-indexed). */
  currentPage: number;
  /** The maximum number of items per page. */
  itemsPerPage: number;
  /** The total number of pages available. */
  totalPages: number;
}

/**
 * Represents a generic key-value pair.
 * @template K The type of the key.
 * @template V The type of the value.
 */
export interface KeyValuePair<K, V> {
  key: K;
  value: V;
}<ctrl63>