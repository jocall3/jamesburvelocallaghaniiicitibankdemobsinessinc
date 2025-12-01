import axios, { AxiosInstance } from 'axios';
import {
  Ledger,
  LedgerCreateRequest,
  LedgerUpdateRequest,
  LedgerAccount,
  LedgerAccountCreateRequest,
  LedgerAccountUpdateRequest,
  LedgerAccountCategory,
  LedgerAccountCategoryCreateRequest,
  LedgerAccountCategoryUpdateRequest,
  LedgerEntry,
  LedgerTransaction,
  LedgerTransactionCreateRequest,
  LedgerTransactionUpdateRequest,
  LedgerTransactionVersion,
  LedgerAccountPayout,
  LedgerAccountPayoutCreateRequest,
  LedgerAccountPayoutUpdateRequest,
} from '../types';
import { PaginationParams, ListResponse, QueryDates, QueryLockVersion, QueryMetadata } from '../../common/types';

/**
 * Interface for filtering ledger accounts based on balances.
 * This is used for both getLedgerAccount and listLedgerAccounts endpoints.
 */
export interface LedgerAccountBalanceQuery {
  as_of_date?: string; // YYYY-MM-DD
  effective_at?: string; // date-time
}

/**
 * Interface for filtering ledger accounts based on date range.
 */
export interface LedgerAccountUpdateQuery extends QueryDates {}

/**
 * Interface for listing ledger accounts.
 */
export interface ListLedgerAccountsParams extends PaginationParams {
  metadata?: QueryMetadata;
  id?: string;
  name?: string;
  ledger_id?: string;
  balances?: LedgerAccountBalanceQuery;
  updated_at?: LedgerAccountUpdateQuery;
  ledger_account_category_id?: string;
}

/**
 * Interface for listing ledger account categories.
 */
export interface ListLedgerAccountCategoriesParams extends PaginationParams {
  metadata?: QueryMetadata;
  name?: string;
  ledger_id?: string;
  parent_ledger_account_category_id?: string;
}

/**
 * Interface for getting a single ledger account category with balances query.
 */
export interface GetLedgerAccountCategoryParams {
  balances?: LedgerAccountBalanceQuery;
}

/**
 * Interface for listing ledger entries.
 */
export interface ListLedgerEntriesParams extends PaginationParams {
  ledger_account_id?: string;
  ledger_transaction_id?: string;
  effective_date?: QueryDates;
  effective_at?: QueryDates; // Note: OpenAPI uses `time` format here, but we default to datetime objects
  updated_at?: QueryDates;
  ledger_account_lock_version?: QueryLockVersion;
  ledger_account_category_id?: string;
  show_deleted?: boolean;
  direction?: 'credit' | 'debit';
  status?: 'pending' | 'posted' | 'archived';
}

/**
 * Interface for listing ledger transactions.
 */
export interface ListLedgerTransactionsParams extends PaginationParams {
  metadata?: QueryMetadata;
  ledger_id?: string;
  ledger_account_id?: string;
  effective_at?: QueryDates; // Note: OpenAPI uses `time` format here, but we default to datetime objects
  effective_date?: QueryDates;
  posted_at?: QueryDates;
  updated_at?: QueryDates;
  status?: 'pending' | 'posted' | 'archived';
  external_id?: string;
  ledger_account_category_id?: string;
}

/**
 * Interface for listing ledger transaction versions.
 */
export interface ListLedgerTransactionVersionsParams extends PaginationParams {
  created_at?: QueryDates;
  version?: QueryLockVersion;
}

/**
 * Interface for listing ledgers.
 */
export interface ListLedgersParams extends PaginationParams {
  metadata?: QueryMetadata;
  updated_at?: QueryDates;
}

/**
 * Interface for listing ledger account payouts.
 */
export interface ListLedgerAccountPayoutsParams extends PaginationParams {
  payout_ledger_account_id?: string;
}

export class LedgerService {
  private apiClient: AxiosInstance;
  private basePath = '/api';

  constructor(apiClient: AxiosInstance) {
    this.apiClient = apiClient;
  }

  // --- Ledgers ---

  /**
   * List ledgers
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledgers.
   */
  public async listLedgers(params: ListLedgersParams = {}): Promise<ListResponse<Ledger>> {
    const response = await this.apiClient.get<Ledger[]>(`${this.basePath}/ledgers`, { params });
    // Assuming ListResponse format inferred from headers
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Create a ledger
   * @param data Request body for creating a ledger.
   * @returns The created ledger.
   */
  public async createLedger(data: LedgerCreateRequest): Promise<Ledger> {
    const response = await this.apiClient.post<Ledger>(`${this.basePath}/ledgers`, data);
    return response.data;
  }

  /**
   * Get ledger details
   * @param id The ID of the ledger.
   * @returns The requested ledger details.
   */
  public async getLedger(id: string): Promise<Ledger> {
    const response = await this.apiClient.get<Ledger>(`${this.basePath}/ledgers/${id}`);
    return response.data;
  }

  /**
   * Update the details of a ledger
   * @param id The ID of the ledger.
   * @param data Request body for updating a ledger.
   * @returns The updated ledger.
   */
  public async updateLedger(id: string, data: LedgerUpdateRequest): Promise<Ledger> {
    const response = await this.apiClient.patch<Ledger>(`${this.basePath}/ledgers/${id}`, data);
    return response.data;
  }

  /**
   * Delete a ledger
   * @param id The ID of the ledger.
   * @returns The deleted ledger.
   */
  public async deleteLedger(id: string): Promise<Ledger> {
    const response = await this.apiClient.delete<Ledger>(`${this.basePath}/ledgers/${id}`);
    return response.data;
  }

  // --- Ledger Accounts ---

  /**
   * List ledger accounts
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger accounts.
   */
  public async listLedgerAccounts(params: ListLedgerAccountsParams = {}): Promise<ListResponse<LedgerAccount>> {
    const response = await this.apiClient.get<LedgerAccount[]>(`${this.basePath}/ledger_accounts`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Create a ledger account
   * @param data Request body for creating a ledger account.
   * @returns The created ledger account.
   */
  public async createLedgerAccount(data: LedgerAccountCreateRequest): Promise<LedgerAccount> {
    const response = await this.apiClient.post<LedgerAccount>(`${this.basePath}/ledger_accounts`, data);
    return response.data;
  }

  /**
   * Get ledger account details
   * @param id The ID of the ledger account.
   * @param params Optional balance query parameters.
   * @returns The requested ledger account details.
   */
  public async getLedgerAccount(id: string, params: { balances?: LedgerAccountBalanceQuery } = {}): Promise<LedgerAccount> {
    const response = await this.apiClient.get<LedgerAccount>(`${this.basePath}/ledger_accounts/${id}`, { params });
    return response.data;
  }

  /**
   * Update the details of a ledger account
   * @param id The ID of the ledger account.
   * @param data Request body for updating a ledger account.
   * @returns The updated ledger account.
   */
  public async updateLedgerAccount(id: string, data: LedgerAccountUpdateRequest): Promise<LedgerAccount> {
    const response = await this.apiClient.patch<LedgerAccount>(`${this.basePath}/ledger_accounts/${id}`, data);
    return response.data;
  }

  /**
   * Delete a ledger account
   * @param id The ID of the ledger account.
   * @returns The deleted ledger account.
   */
  public async deleteLedgerAccount(id: string): Promise<LedgerAccount> {
    const response = await this.apiClient.delete<LedgerAccount>(`${this.basePath}/ledger_accounts/${id}`);
    return response.data;
  }

  // --- Ledger Account Categories ---

  /**
   * List ledger account categories
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger account categories.
   */
  public async listLedgerAccountCategories(
    params: ListLedgerAccountCategoriesParams = {}
  ): Promise<ListResponse<LedgerAccountCategory>> {
    const response = await this.apiClient.get<LedgerAccountCategory[]>(`${this.basePath}/ledger_account_categories`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Create a ledger account category
   * @param data Request body for creating a ledger account category.
   * @returns The created ledger account category.
   */
  public async createLedgerAccountCategory(data: LedgerAccountCategoryCreateRequest): Promise<LedgerAccountCategory> {
    const response = await this.apiClient.post<LedgerAccountCategory>(`${this.basePath}/ledger_account_categories`, data);
    return response.data;
  }

  /**
   * Get ledger account category details
   * @param id The ID of the ledger account category.
   * @param params Optional balance query parameters.
   * @returns The requested ledger account category details.
   */
  public async getLedgerAccountCategory(
    id: string,
    params: GetLedgerAccountCategoryParams = {}
  ): Promise<LedgerAccountCategory> {
    const response = await this.apiClient.get<LedgerAccountCategory>(`${this.basePath}/ledger_account_categories/${id}`, { params });
    return response.data;
  }

  /**
   * Update the details of a ledger account category
   * @param id The ID of the ledger account category.
   * @param data Request body for updating a ledger account category.
   * @returns The updated ledger account category.
   */
  public async updateLedgerAccountCategory(id: string, data: LedgerAccountCategoryUpdateRequest): Promise<LedgerAccountCategory> {
    const response = await this.apiClient.patch<LedgerAccountCategory>(`${this.basePath}/ledger_account_categories/${id}`, data);
    return response.data;
  }

  /**
   * Delete a ledger account category
   * @param id The ID of the ledger account category.
   * @returns The deleted ledger account category.
   */
  public async deleteLedgerAccountCategory(id: string): Promise<LedgerAccountCategory> {
    const response = await this.apiClient.delete<LedgerAccountCategory>(`${this.basePath}/ledger_account_categories/${id}`);
    return response.data;
  }

  /**
   * Add a ledger account to a ledger account category
   * @param id The ID of the ledger account category.
   * @param ledgerAccountId The ID of the ledger account to add.
   */
  public async addLedgerAccountToCategory(id: string, ledgerAccountId: string): Promise<void> {
    await this.apiClient.put(`${this.basePath}/ledger_account_categories/${id}/ledger_accounts/${ledgerAccountId}`);
  }

  /**
   * Delete a ledger account from a ledger account category
   * @param id The ID of the ledger account category.
   * @param ledgerAccountId The ID of the ledger account to delete.
   */
  public async deleteLedgerAccountFromCategory(id: string, ledgerAccountId: string): Promise<void> {
    await this.apiClient.delete(`${this.basePath}/ledger_account_categories/${id}/ledger_accounts/${ledgerAccountId}`);
  }

  /**
   * Add a sub ledger account category to a parent category
   * @param id The ID of the parent ledger account category.
   * @param subCategoryId The ID of the sub-category to add.
   */
  public async addCategoryToCategory(id: string, subCategoryId: string): Promise<void> {
    await this.apiClient.put(`${this.basePath}/ledger_account_categories/${id}/ledger_account_categories/${subCategoryId}`);
  }

  /**
   * Delete a sub ledger account category from a parent category
   * @param id The ID of the parent ledger account category.
   * @param subCategoryId The ID of the sub-category to delete.
   */
  public async deleteCategoryFromCategory(id: string, subCategoryId: string): Promise<void> {
    await this.apiClient.delete(`${this.basePath}/ledger_account_categories/${id}/ledger_account_categories/${subCategoryId}`);
  }

  // --- Ledger Entries ---

  /**
   * List ledger entries
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger entries.
   */
  public async listLedgerEntries(params: ListLedgerEntriesParams = {}): Promise<ListResponse<LedgerEntry>> {
    const response = await this.apiClient.get<LedgerEntry[]>(`${this.basePath}/ledger_entries`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Get ledger entry details
   * @param id The ID of the ledger entry.
   * @returns The requested ledger entry details.
   */
  public async getLedgerEntry(id: string): Promise<LedgerEntry> {
    const response = await this.apiClient.get<LedgerEntry>(`${this.basePath}/ledger_entries/${id}`);
    return response.data;
  }

  // --- Ledger Transactions ---

  /**
   * List ledger transactions
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger transactions.
   */
  public async listLedgerTransactions(params: ListLedgerTransactionsParams = {}): Promise<ListResponse<LedgerTransaction>> {
    const response = await this.apiClient.get<LedgerTransaction[]>(`${this.basePath}/ledger_transactions`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Create a ledger transaction
   * @param data Request body for creating a ledger transaction.
   * @param idempotencyKey Optional unique key to prevent duplicate submissions.
   * @returns The created ledger transaction.
   */
  public async createLedgerTransaction(data: LedgerTransactionCreateRequest, idempotencyKey?: string): Promise<LedgerTransaction> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const response = await this.apiClient.post<LedgerTransaction>(`${this.basePath}/ledger_transactions`, data, { headers });
    return response.data;
  }

  /**
   * Get ledger transaction details
   * @param id The ID of the ledger transaction.
   * @returns The requested ledger transaction details.
   */
  public async getLedgerTransaction(id: string): Promise<LedgerTransaction> {
    const response = await this.apiClient.get<LedgerTransaction>(`${this.basePath}/ledger_transactions/${id}`);
    return response.data;
  }

  /**
   * Update the details of a ledger transaction
   * @param id The ID of the ledger transaction.
   * @param data Request body for updating a ledger transaction.
   * @returns The updated ledger transaction.
   */
  public async updateLedgerTransaction(id: string, data: LedgerTransactionUpdateRequest): Promise<LedgerTransaction> {
    const response = await this.apiClient.patch<LedgerTransaction>(`${this.basePath}/ledger_transactions/${id}`, data);
    return response.data;
  }

  /**
   * List ledger transaction versions
   * @param id The ID of the ledger transaction.
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger transaction versions.
   */
  public async listLedgerTransactionVersions(id: string, params: ListLedgerTransactionVersionsParams = {}): Promise<ListResponse<LedgerTransactionVersion>> {
    const response = await this.apiClient.get<LedgerTransactionVersion[]>(`${this.basePath}/ledger_transactions/${id}/versions`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  // --- Ledger Account Payouts ---

  /**
   * Create a ledger account payout
   * @param data Request body for creating a ledger account payout.
   * @param idempotencyKey Optional unique key to prevent duplicate submissions.
   * @returns The created ledger account payout.
   */
  public async createLedgerAccountPayout(data: LedgerAccountPayoutCreateRequest, idempotencyKey?: string): Promise<LedgerAccountPayout> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const response = await this.apiClient.post<LedgerAccountPayout>(`${this.basePath}/ledger_account_payouts`, data, { headers });
    return response.data;
  }

  /**
   * List ledger account payouts
   * @param params Query parameters for filtering and pagination.
   * @returns A list of ledger account payouts.
   */
  public async listLedgerAccountPayouts(params: ListLedgerAccountPayoutsParams = {}): Promise<ListResponse<LedgerAccountPayout>> {
    const response = await this.apiClient.get<LedgerAccountPayout[]>(`${this.basePath}/ledger_account_payouts`, { params });
    return {
      data: response.data,
      metadata: {
        after_cursor: response.headers['x-after-cursor'],
        per_page: response.headers['x-per-page'] ? parseInt(response.headers['x-per-page']) : undefined,
      },
    };
  }

  /**
   * Get ledger account payout details
   * @param id The ID of the ledger account payout.
   * @returns The requested ledger account payout details.
   */
  public async getLedgerAccountPayout(id: string): Promise<LedgerAccountPayout> {
    const response = await this.apiClient.get<LedgerAccountPayout>(`${this.basePath}/ledger_account_payouts/${id}`);
    return response.data;
  }

  /**
   * Update the details of a ledger account payout
   * @param id The ID of the ledger account payout.
   * @param data Request body for updating a ledger account payout.
   * @returns The updated ledger account payout.
   */
  public async updateLedgerAccountPayout(id: string, data: LedgerAccountPayoutUpdateRequest): Promise<LedgerAccountPayout> {
    const response = await this.apiClient.patch<LedgerAccountPayout>(`${this.basePath}/ledger_account_payouts/${id}`, data);
    return response.data;
  }
}