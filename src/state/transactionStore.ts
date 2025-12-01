```typescript
import { create } from 'zustand';

// --- Type Definitions based on OpenAPI Specification ---

/**
 * A date in Unix epoch time (in seconds).
 */
type UnixDate = number;

/**
 * A customer ID.
 */
type CustomerId = string;

/**
 * An account ID.
 */
type AccountId = string;

/**
 * An account ID represented as a number.
 */
type NumericAccountId = number;

/**
 * A customer ID represented as a number.
 */
type NumericCustomerId = number;

/**
 * The full name of the account owner.
 */
type AccountOwnerName = string;

/**
 * A street address.
 */
type Address = string;

/**
 * City.
 */
type City = string;

/**
 * State.
 */
type State = string;

/**
 * A ZIP code.
 */
type ZipCode = string;

/**
 * The last 4 digits of the ACH account number.
 */
type AccountNumberLast4 = string;

/**
 * The status of an account.
 */
type AggregationStatus = 'pending' | 'active';

/**
 * The status of the most recent aggregation attempt (0 for success).
 */
type AggregationStatusCode = number;

/**
 * A currency code.
 */
type Currency = string;

/**
 * Owner of a customer account.
 */
interface AccountOwner {
  ownerName: AccountOwnerName;
  ownerAddress: Address; // This is a string in the OpenAPI example, not an object.
  asOfDate?: UnixDate;
}

/**
 * The various transaction categories.
 */
type Categories = string; // Too many to list, use string for simplicity.

/**
 * Categorization Record.
 */
interface Categorization {
  normalizedPayeeName: string;
  category: Categories;
  city?: City;
  state?: State;
  postalCode?: ZipCode;
  country?: string; // Country code is Iso3166-1 Alpha-2 code and Alpha 3 standard (max length 3).
  bestRepresentation?: string;
}

/**
 * Keywords in the description and memo fields were used to translate investment transactions into these types.
 */
type InvestmentTransactionTypes = string; // Too many to list.

/**
 * The security type.
 */
type SecurityIdType = string; // "CUSIP", "ISIN", etc.

/**
 * A transaction ID.
 */
type TransactionId = number; // format: int64

/**
 * A single transaction detail.
 */
export interface Transaction {
  id: TransactionId;
  amount: number;
  accountId: NumericAccountId;
  customerId: NumericCustomerId;
  status: 'active' | 'pending' | 'shadow';
  description: string;
  memo?: string;
  type?: string; // TransactionType
  transactionDate?: UnixDate;
  postedDate?: UnixDate;
  createdDate?: UnixDate;
  firstEffectiveDate?: UnixDate;
  effectiveDate?: UnixDate;
  optionExpireDate?: UnixDate;
  checkNum?: number;
  escrowAmount?: number;
  feeAmount?: number;
  suspenseAmount?: number;
  interestAmount?: number;
  principalAmount?: number;
  optionStrikePrice?: number;
  unitQuantity?: number;
  unitPrice?: number;
  categorization?: Categorization;
  runningBalanceAmount?: number;
  subaccountSecurityType?: string;
  commissionAmount?: number;
  ticker?: string;
  investmentTransactionType?: InvestmentTransactionTypes;
  taxesAmount?: number;
  currencySymbol?: string;
  incomeType?: string;
  splitDenominator?: number;
  splitNumerator?: number;
  sharesPerContract?: number;
  subAccountFund?: string;
  securityId?: string;
  securityIdType?: SecurityIdType;
}

/**
 * Response structure for fetching transactions.
 */
interface TransactionsResponse {
  found: number; // Total number of results matching search criteria
  displaying: number; // The number of results returned in the current page
  moreAvailable: boolean; // If there are more results available
  fromDate: UnixDate;
  toDate: UnixDate;
  sort: 'asc' | 'desc';
  transactions: Transaction[];
}

/**
 * Interface for the transaction store state.
 */
export interface TransactionState {
  transactions: Transaction[];
  currentPage: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  moreAvailable: boolean;
  fromDate: UnixDate | null;
  toDate: UnixDate | null;
  sortOrder: 'asc' | 'desc';
  includePending: boolean;
  customerId: CustomerId | null;
  accountId: AccountId | null; // Optional, for account-specific transactions
  isLoading: boolean;
  error: string | null;

  // Actions
  setTransactions: (data: TransactionsResponse) => void;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setFilters: (filters: Partial<Omit<TransactionState, 'transactions' | 'currentPage' | 'pageSize' | 'totalRecords' | 'totalPages' | 'moreAvailable' | 'isLoading' | 'error' | keyof TransactionActions>>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetState: () => void;
}

/**
 * Actions available in the transaction store.
 */
interface TransactionActions {
  setTransactions: (data: TransactionsResponse) => void;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setFilters: (filters: Partial<Omit<TransactionState, 'transactions' | 'currentPage' | 'pageSize' | 'totalRecords' | 'totalPages' | 'moreAvailable' | 'isLoading' | 'error' | keyof TransactionActions>>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetState: () => void;
}


// --- Zustand Store Implementation ---

const calculateTotalPages = (totalRecords: number, pageSize: number): number => {
  if (totalRecords === 0 || pageSize === 0) return 0;
  return Math.ceil(totalRecords / pageSize);
};

const initialState: Omit<TransactionState, keyof TransactionActions> = {
  transactions: [],
  currentPage: 1,
  pageSize: 25, // Default from OpenAPI spec for limit parameter
  totalRecords: 0,
  totalPages: 0,
  moreAvailable: false,
  fromDate: null,
  toDate: null,
  sortOrder: 'desc', // Default from OpenAPI spec
  includePending: false, // Default from OpenAPI spec
  customerId: null,
  accountId: null,
  isLoading: false,
  error: null,
};

export const useTransactionStore = create<TransactionState & TransactionActions>((set, get) => ({
  ...initialState,

  setTransactions: (data: TransactionsResponse) => {
    const { transactions, found, displaying, moreAvailable } = data;
    const { pageSize } = get();
    set({
      transactions,
      totalRecords: found,
      displaying,
      moreAvailable,
      totalPages: calculateTotalPages(found, pageSize),
      isLoading: false,
      error: null,
    });
  },

  setCurrentPage: (page: number) => {
    set((state) => {
      const newPage = Math.max(1, page);
      const newTotalPages = calculateTotalPages(state.totalRecords, state.pageSize);
      return {
        currentPage: Math.min(newPage, newTotalPages > 0 ? newTotalPages : 1),
      };
    });
  },

  setPageSize: (size: number) => {
    set((state) => {
      const newPageSize = Math.max(1, size);
      const newTotalPages = calculateTotalPages(state.totalRecords, newPageSize);
      return {
        pageSize: newPageSize,
        totalPages: newTotalPages,
        currentPage: Math.min(state.currentPage, newTotalPages > 0 ? newTotalPages : 1),
      };
    });
  },

  setFilters: (filters) => {
    set(filters);
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  resetState: () => {
    set(initialState);
  },
}));
```