```typescript
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMoneyMovement } from './MoneyMovementContext';
import axios from 'axios';

// --- API Client and Interfaces based on the provided Swagger for Accounts API ---
// NOTE: In a real project, this would be in its own generated SDK file.
// It's included here to make the component self-contained and functional.

const ACCOUNTS_API_BASE_URL = 'https://sandbox.apihub.citi.com/gcb//api';

// --- Interfaces from Accounts Swagger ---

export interface AccountGroupDetails {
  accountGroup?: 'CHECKING' | 'SAVINGS' | 'CREDITCARD' | 'LOAN' | 'LINEOFCREDIT' | 'BROKERAGE' | 'RETIREMENT';
  checkingAccountsDetails?: CheckingAccountDetailsList[];
  savingsAccountsDetails?: SavingsAccountDetailsList[];
  creditCardAccountsDetails?: CreditCardAccountDetailsList[];
  // Add other account types if needed
}

export interface AccountsGroupDetailsList {
  accountGroupDetails?: AccountGroupDetails[];
}

interface BaseAccountDetails {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'CLOSED';
}

export interface CheckingAccountDetailsList extends BaseAccountDetails {}
export interface SavingsAccountDetailsList extends BaseAccountDetails {}
export interface CreditCardAccountDetailsList extends BaseAccountDetails {}


interface BaseTransaction {
  transactionAmount: number;
  transactionDate: string; // YYYY-MM-DD
  accountId: string;
  currencyCode: string;
  transactionId?: string;
  transactionStatus?: 'PENDING' | 'POSTED' | 'BILLED' | 'UNBILLED' | 'UNPROCESSED_PAYMENTS';
  transactionDescription?: string;
  debitCreditMemo?: 'DEBIT' | 'CREDIT';
}

export interface CheckingAccountTransaction extends BaseTransaction {
  transactionType?: 'DEPOSIT' | 'PAYMENT' | 'TRANSFER' | 'WITHDRAWAL' | 'FEES' | 'OTHER';
}

export interface SavingsAccountTransaction extends BaseTransaction {
    transactionType?: 'DEPOSIT' | 'PAYMENT' | 'TRANSFER' | 'WITHDRAWAL' | 'FEES' | 'OTHER';
}

export interface CreditCardAccountTransaction extends BaseTransaction {
  transactionType?: 'PAYMENT' | 'PURCHASE' | 'CASH_ADVANCES' | 'FEES' | 'INTEREST_CHARGES' | 'ADJUSTMENT' | 'CREDIT';
  merchantDescription?: string;
}

export interface GetAccountTransactionsResp {
  checkingAccountTransactions?: CheckingAccountTransaction[];
  savingsAccountTransactions?: SavingsAccountTransaction[];
  creditCardAccountTransactions?: CreditCardAccountTransaction[];
  // Add other transaction types if needed
}

// A simplified, unified type for use within the component
type Transaction = CheckingAccountTransaction | SavingsAccountTransaction | CreditCardAccountTransaction;

type Account = {
  accountId: string;
  displayAccountNumber: string;
  productName: string;
  accountGroup: string;
};

// --- API Client Class for Accounts API ---
class AccountsAPI {
  private baseURL: string;
  private client_id: string;

  constructor(baseURL: string, client_id: string) {
    this.baseURL = baseURL;
    this.client_id = client_id;
  }

  private async request<T>(
    method: 'GET' | 'POST',
    path: string,
    accessToken: string,
    uuid: string,
    body?: any,
    queryParams?: Record<string, any>
  ): Promise<T> {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      uuid: uuid,
      Accept: 'application/json',
      client_id: this.client_id,
    };

    const url = new URL(`${this.baseURL}${path}`);
    if (queryParams) {
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] !== undefined) {
          url.searchParams.append(key, queryParams[key]);
        }
      });
    }

    try {
      const response = await axios({
        method,
        url: url.toString(),
        headers,
        data: body,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        console.error(`API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        throw new Error(JSON.stringify(error.response.data.errors?.[0]?.details || 'An unknown API error occurred.'));
      }
      console.error(`Network or unexpected error: ${error.message}`);
      throw error;
    }
  }

  public async retrieveAllAccountDetails(accessToken: string, uuid: string): Promise<AccountsGroupDetailsList> {
    const path = '/v2/accounts/details';
    return this.request<AccountsGroupDetailsList>('GET', path, accessToken, uuid);
  }

  public async getAccountTransactions(
    accessToken: string,
    uuid: string,
    accountId: string,
    transactionFromDate: string,
    transactionToDate?: string
  ): Promise<GetAccountTransactionsResp> {
    const path = `/v2/accounts/${accountId}/transactions`;
    const queryParams = { transactionFromDate, transactionToDate };
    return this.request<GetAccountTransactionsResp>('GET', path, accessToken, uuid, undefined, queryParams);
  }
}

// --- Component ---

const CitibankTransactionsView: React.FC = () => {
  const { accessToken, uuid, api: moneyMovementApi } = useMoneyMovement();
  const accountsApi = useMemo(() => new AccountsAPI(ACCOUNTS_API_BASE_URL, moneyMovementApi?.['client_id'] || ''), [moneyMovementApi]);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const today = new Date().toISOString().split('T')[0];
  const oneMonthAgo = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState<string>(oneMonthAgo);
  const [endDate, setEndDate] = useState<string>(today);

  const [loadingAccounts, setLoadingAccounts] = useState<boolean>(true);
  const [loadingTransactions, setLoadingTransactions] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction; direction: 'ascending' | 'descending' } | null>({ key: 'transactionDate', direction: 'descending' });

  useEffect(() => {
    const fetchAccounts = async () => {
      if (!accessToken || !uuid) {
        setError("Authentication details are missing.");
        setLoadingAccounts(false);
        return;
      }
      try {
        setError(null);
        setLoadingAccounts(true);
        const response = await accountsApi.retrieveAllAccountDetails(accessToken, uuid);
        const flattenedAccounts: Account[] = [];
        response.accountGroupDetails?.forEach(group => {
          const addAccounts = (accs: BaseAccountDetails[] | undefined) => {
            accs?.forEach(acc => {
              flattenedAccounts.push({
                accountId: acc.accountId,
                displayAccountNumber: acc.displayAccountNumber,
                productName: acc.productName,
                accountGroup: group.accountGroup || 'Unknown',
              });
            });
          };
          addAccounts(group.checkingAccountsDetails);
          addAccounts(group.savingsAccountsDetails);
          addAccounts(group.creditCardAccountsDetails);
        });
        setAccounts(flattenedAccounts);
        if (flattenedAccounts.length > 0) {
          setSelectedAccountId(flattenedAccounts[0].accountId);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch accounts.');
      } finally {
        setLoadingAccounts(false);
      }
    };

    fetchAccounts();
  }, [accountsApi, accessToken, uuid]);

  const handleFetchTransactions = useCallback(async () => {
    if (!selectedAccountId || !startDate || !endDate) {
      setError("Please select an account and a valid date range.");
      return;
    }
    if (!accessToken || !uuid) {
        setError("Authentication details are missing.");
        return;
    }
    try {
      setError(null);
      setLoadingTransactions(true);
      setTransactions([]);
      setCurrentPage(1);
      const response = await accountsApi.getAccountTransactions(accessToken, uuid, selectedAccountId, startDate, endDate);
      const allTransactions = [
        ...(response.checkingAccountTransactions || []),
        ...(response.savingsAccountTransactions || []),
        ...(response.creditCardAccountTransactions || []),
      ];
      setTransactions(allTransactions);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transactions.');
      setTransactions([]);
    } finally {
      setLoadingTransactions(false);
    }
  }, [accountsApi, accessToken, uuid, selectedAccountId, startDate, endDate]);

  const sortedTransactions = useMemo(() => {
    let sortableItems = [...transactions];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [transactions, sortConfig]);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedTransactions, currentPage, itemsPerPage]);

  const requestSort = (key: keyof Transaction) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key: keyof Transaction) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' â–²' : ' â–¼';
  };

  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);

  const renderControls = () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
      <div>
        <label htmlFor="account-select" style={{ display: 'block', marginBottom: '0.25rem' }}>Account:</label>
        <select
          id="account-select"
          value={selectedAccountId}
          onChange={(e) => setSelectedAccountId(e.target.value)}
          disabled={loadingAccounts}
          style={{ padding: '0.5rem', minWidth: '250px' }}
        >
          {accounts.map(acc => (
            <option key={acc.accountId} value={acc.accountId}>
              {acc.productName} (...{acc.displayAccountNumber.slice(-4)})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="start-date" style={{ display: 'block', marginBottom: '0.25rem' }}>From:</label>
        <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ padding: '0.5rem' }} />
      </div>
      <div>
        <label htmlFor="end-date" style={{ display: 'block', marginBottom: '0.25rem' }}>To:</label>
        <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ padding: '0.5rem' }} />
      </div>
      <button onClick={handleFetchTransactions} disabled={loadingTransactions || !selectedAccountId} style={{ padding: '0.5rem 1rem', marginTop: '1.5rem' }}>
        {loadingTransactions ? 'Fetching...' : 'Fetch Transactions'}
      </button>
    </div>
  );

  const renderTable = () => (
    <>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #333', textAlign: 'left' }}>
            <th onClick={() => requestSort('transactionDate')} style={{ cursor: 'pointer', padding: '0.5rem' }}>Date{getSortIndicator('transactionDate')}</th>
            <th style={{ padding: '0.5rem' }}>Description</th>
            <th onClick={() => requestSort('transactionAmount')} style={{ cursor: 'pointer', padding: '0.5rem', textAlign: 'right' }}>Amount{getSortIndicator('transactionAmount')}</th>
            <th onClick={() => requestSort('transactionType')} style={{ cursor: 'pointer', padding: '0.5rem' }}>Type{getSortIndicator('transactionType')}</th>
            <th onClick={() => requestSort('transactionStatus')} style={{ cursor: 'pointer', padding: '0.5rem' }}>Status{getSortIndicator('transactionStatus')}</th>
          </tr>
        </thead>
        <tbody>
          {paginatedTransactions.map((tx, index) => {
            const amount = tx.debitCreditMemo === 'DEBIT' ? -Math.abs(tx.transactionAmount) : Math.abs(tx.transactionAmount);
            return (
              <tr key={tx.transactionId || index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '0.5rem' }}>{tx.transactionDate}</td>
                <td style={{ padding: '0.5rem' }}>{tx.transactionDescription || (tx as CreditCardAccountTransaction).merchantDescription || 'N/A'}</td>
                <td style={{ padding: '0.5rem', textAlign: 'right', color: amount < 0 ? 'red' : 'green' }}>
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: tx.currencyCode }).format(amount)}
                </td>
                <td style={{ padding: '0.5rem' }}>{tx.transactionType || 'N/A'}</td>
                <td style={{ padding: '0.5rem' }}>{tx.transactionStatus || 'N/A'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {transactions.length === 0 && !loadingTransactions && <p style={{ textAlign: 'center', marginTop: '2rem' }}>No transactions found for the selected criteria.</p>}
    </>
  );

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
      <div>
        <label>Items per page: </label>
        <select value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
        </select>
      </div>
      <span>Page {currentPage} of {totalPages}</span>
      <div>
        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} style={{ marginLeft: '0.5rem' }}>Next</button>
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '1rem' }}>
      <h1>Account Transactions</h1>
      {loadingAccounts ? <p>Loading accounts...</p> : renderControls()}
      {error && <p style={{ color: 'red', border: '1px solid red', padding: '0.5rem', borderRadius: '4px' }}>Error: {error}</p>}
      
      {loadingTransactions ? <p>Loading transactions...</p> : renderTable()}
      
      {transactions.length > 0 && renderPagination()}
    </div>
  );
};

export default CitibankTransactionsView;
```