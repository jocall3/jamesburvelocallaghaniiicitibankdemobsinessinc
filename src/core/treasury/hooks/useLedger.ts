```typescript
import { useState, useEffect } from 'react';
import { TreasuryClient } from '@treasury/client'; // Assuming TreasuryClient is exported from here

interface LedgerAccountBalance {
  amount: number;
  currency: string;
  currency_exponent: number;
}

interface LedgerAccount {
  id: string;
  name: string;
  description: string | null;
  normal_balance: 'credit' | 'debit';
  balances: {
    available_balance: LedgerAccountBalance;
    pending_balance: LedgerAccountBalance;
    posted_balance: LedgerAccountBalance;
  };
}

interface LedgerTransaction {
  id: string;
  description: string | null;
  status: 'pending' | 'posted' | 'archived';
  effective_date: string; // 'YYYY-MM-DD'
  effective_at: string; // ISO8601 format
}

interface UseLedgerProps {
  client: TreasuryClient;
}

interface UseLedgerReturn {
  ledgerAccounts: LedgerAccount[];
  loadingLedgerAccounts: boolean;
  errorLedgerAccounts: Error | null;
  fetchLedgerAccounts: () => void;
  transactions: LedgerTransaction[];
  loadingTransactions: boolean;
  errorTransactions: Error | null;
  fetchTransactions: (ledgerAccountId?: string) => void;
  balances: LedgerAccount['balances'] | null;
  loadingBalances: boolean;
  errorBalances: Error | null;
  fetchBalances: (ledgerAccountId: string, date: string) => void;
}

const useLedger = ({ client }: UseLedgerProps): UseLedgerReturn => {
  const [ledgerAccounts, setLedgerAccounts] = useState<LedgerAccount[]>([]);
  const [loadingLedgerAccounts, setLoadingLedgerAccounts] = useState(false);
  const [errorLedgerAccounts, setErrorLedgerAccounts] = useState<Error | null>(null);

  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [errorTransactions, setErrorTransactions] = useState<Error | null>(null);

  const [balances, setBalances] = useState<LedgerAccount['balances'] | null>(null);
  const [loadingBalances, setLoadingBalances] = useState(false);
  const [errorBalances, setErrorBalances] = useState<Error | null>(null);

  const fetchLedgerAccounts = async () => {
    setLoadingLedgerAccounts(true);
    setErrorLedgerAccounts(null);
    try {
      const response = await client.listLedgerAccounts(); // Assuming this method exists
      setLedgerAccounts(response.data);
    } catch (error: any) {
      setErrorLedgerAccounts(error);
    } finally {
      setLoadingLedgerAccounts(false);
    }
  };

  const fetchTransactions = async (ledgerAccountId?: string) => {
    setLoadingTransactions(true);
    setErrorTransactions(null);
    try {
      const response = await client.listLedgerTransactions({ // Assuming this method exists
        ledger_account_id: ledgerAccountId,
      });
      setTransactions(response.data);
    } catch (error: any) {
      setErrorTransactions(error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const fetchBalances = async (ledgerAccountId: string, date: string) => {
    setLoadingBalances(true);
    setErrorBalances(null);
    try {
      const response = await client.getLedgerAccount(ledgerAccountId, { // Assuming this method exists and supports fetching balances
        balances: { as_of_date: date },
      });
      setBalances(response.balances);
    } catch (error: any) {
      setErrorBalances(error);
    } finally {
      setLoadingBalances(false);
    }
  };

  useEffect(() => {
    // Initial fetch of ledger accounts can be done here if desired
    // fetchLedgerAccounts();
  }, [client]);

  return {
    ledgerAccounts,
    loadingLedgerAccounts,
    errorLedgerAccounts,
    fetchLedgerAccounts,
    transactions,
    loadingTransactions,
    errorTransactions,
    fetchTransactions,
    balances,
    loadingBalances,
    errorBalances,
    fetchBalances,
  };
};

export default useLedger;
```