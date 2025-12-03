/**
 * Represents a unique identifier for a transaction.
 */
export type TransactionId = string;

/**
 * Represents a unique identifier for an account.
 */
export type AccountId = string;

/**
 * Represents the type of a transaction.
 */
export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER = 'TRANSFER',
  FEE = 'FEE',
  INTEREST = 'INTEREST',
  PAYMENT = 'PAYMENT',
  REFUND = 'REFUND',
  OTHER = 'OTHER',
}

/**
 * Represents the status of a transaction.
 */
export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

/**
 * Represents a single financial transaction.
 */
export interface Transaction {
  /**
   * The unique identifier of the transaction.
   */
  id: TransactionId;
  /**
   * The type of the transaction.
   */
  type: TransactionType;
  /**
   * The amount of the transaction.
   */
  amount: number;
  /**
   * The currency of the transaction (e.g., "USD", "EUR").
   */
  currency: string;
  /**
   * The date and time the transaction occurred.
   */
  timestamp: Date;
  /**
   * The status of the transaction.
   */
  status: TransactionStatus;
  /**
   * A brief description of the transaction.
   */
  description?: string;
  /**
   * The ID of the account from which the transaction originated (if applicable).
   */
  fromAccountId?: AccountId;
  /**
   * The ID of the account to which the transaction was directed (if applicable).
   */
  toAccountId?: AccountId;
  /**
   * Any metadata associated with the transaction.
   */
  metadata?: Record<string, any>;
}

/**
 * Represents a financial account.
 */
export interface Account {
  /**
   * The unique identifier of the account.
   */
  id: AccountId;
  /**
   * The name of the account (e.g., "Checking Account", "Savings").
   */
  name: string;
  /**
   * The current balance of the account.
   */
  balance: number;
  /**
   * The currency of the account.
   */
  currency: string;
  /**
   * The date and time the account was created.
   */
  createdAt: Date;
  /**
   * Any metadata associated with the account.
   */
  metadata?: Record<string, any>;
}

/**
 * Represents a ledger, which is a collection of transactions for a specific account.
 */
export interface Ledger {
  /**
   * The ID of the account this ledger belongs to.
   */
  accountId: AccountId;
  /**
   * A list of transactions in chronological order.
   */
  transactions: Transaction[];
  /**
   * The current balance of the account as reflected by this ledger.
   */
  currentBalance: number;
}