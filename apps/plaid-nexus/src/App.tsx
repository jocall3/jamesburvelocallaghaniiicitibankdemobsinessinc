import React, { useState, useEffect, useCallback } from 'react';
import { usePlaidLink, PlaidLinkOptions, PlaidLinkOnSuccess } from 'react-plaid-link';

// --- Mock API Layer ---
// In a real application, these functions would make network requests to your backend.
// This mock layer simulates that behavior with a delay to mimic network latency.
const MOCK_API_DELAY = 800;

const mockApi = {
  createLinkToken: async (): Promise<{ link_token: string }> => {
    console.log("MOCK API: Creating link token...");
    await new Promise(resolve => setTimeout(resolve, MOCK_API_DELAY));
    // This is a dummy token. In a real app, your server generates this via the Plaid API.
    const link_token = 'link-sandbox-mock-token-' + Date.now();
    console.log("MOCK API: Link token created:", link_token);
    return { link_token };
  },

  setAccessToken: async (public_token: string): Promise<{ access_token: string }> => {
    console.log("MOCK API: Exchanging public token for access token...", { public_token });
    await new Promise(resolve => setTimeout(resolve, MOCK_API_DELAY));
    // This is a dummy token. In a real app, your server exchanges the public_token
    // and securely stores the access_token.
    const access_token = 'access-sandbox-mock-token-' + Date.now();
    console.log("MOCK API: Access token created:", access_token);
    return { access_token };
  },

  getAccounts: async (access_token: string): Promise<{ accounts: any[] }> => {
    console.log("MOCK API: Fetching accounts with access token...", { access_token });
    await new Promise(resolve => setTimeout(resolve, MOCK_API_DELAY));
    const accounts = [
      { account_id: 'acc_id_1', name: 'Plaid Checking 4321', subtype: 'checking', balances: { current: 2500.75, available: 2450.00, iso_currency_code: 'USD' } },
      { account_id: 'acc_id_2', name: 'Plaid Savings 9876', subtype: 'savings', balances: { current: 10000.00, available: 10000.00, iso_currency_code: 'USD' } },
      { account_id: 'acc_id_3', name: 'Plaid Visa Card 1111', subtype: 'credit card', balances: { current: 450.21, available: 5549.79, iso_currency_code: 'USD' } },
    ];
    console.log("MOCK API: Accounts fetched:", accounts);
    return { accounts };
  },

  getTransactions: async (access_token: string): Promise<{ transactions: any[] }> => {
    console.log("MOCK API: Fetching transactions with access token...", { access_token });
    await new Promise(resolve => setTimeout(resolve, MOCK_API_DELAY));
    const transactions = [
      { transaction_id: 'txn_id_1', account_id: 'acc_id_1', name: 'Krogers', amount: 72.11, date: '2023-10-26', category: ['Food and Drink', 'Groceries'] },
      { transaction_id: 'txn_id_2', account_id: 'acc_id_1', name: 'Netflix', amount: 15.99, date: '2023-10-25', category: ['Shopping', 'Digital Purchases'] },
      { transaction_id: 'txn_id_3', account_id: 'acc_id_3', name: 'Shell Gas', amount: 55.00, date: '2023-10-24', category: ['Travel', 'Gas'] },
      { transaction_id: 'txn_id_4', account_id: 'acc_id_2', name: 'Interest Earned', amount: -5.12, date: '2023-10-22', category: ['Transfer', 'Deposit'] },
      { transaction_id: 'txn_id_5', account_id: 'acc_id_1', name: 'Starbucks', amount: 8.54, date: '2023-10-21', category: ['Food and Drink', 'Coffee Shop'] },
    ];
    console.log("MOCK API: Transactions fetched:", transactions);
    return { transactions };
  }
};

// --- Type Definitions ---
interface Account {
  account_id: string;
  name: string;
  subtype: string;
  balances: {
    current: number;
    available: number | null;
    iso_currency_code: string;
  };
}

interface Transaction {
  transaction_id: string;
  account_id: string;
  name: string;
  amount: number;
  date: string;
  category: string[];
}

// --- Main Application Component ---
const App = () => {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<string>('Initializing...');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState({
    link: true,
    data: false,
  });

  const handleSetError = (err: any) => {
    console.error(err);
    const message = err instanceof Error ? err.message : JSON.stringify(err);
    setError(`An error occurred: ${message}`);
  };

  const createLinkToken = useCallback(async () => {
    try {
      setStatus('Requesting link token from server...');
      setIsLoading(prev => ({ ...prev, link: true }));
      const { link_token } = await mockApi.createLinkToken();
      setLinkToken(link_token);
      setStatus('Ready to connect bank account.');
    } catch (err) {
      handleSetError(err);
      setStatus('Could not initialize Plaid Link.');
    } finally {
      setIsLoading(prev => ({ ...prev, link: false }));
    }
  }, []);

  const onSuccess = useCallback<PlaidLinkOnSuccess>(async (public_token) => {
    try {
      setStatus('Link successful! Exchanging public token...');
      setIsLoading(prev => ({ ...prev, data: true }));
      const { access_token } = await mockApi.setAccessToken(public_token);
      setAccessToken(access_token);
      setStatus('Access token received. Fetching data...');
    } catch (err) {
      handleSetError(err);
      setStatus('Could not exchange public token.');
      setIsLoading(prev => ({ ...prev, data: false }));
    }
  }, []);

  const config: PlaidLinkOptions = {
    token: linkToken,
    onSuccess,
    onExit: (err, metadata) => {
      if (err) {
        handleSetError(err);
      }
      console.log('Plaid Link exited.', metadata);
      setStatus('Plaid Link flow was closed.');
    },
  };

  const { open, ready } = usePlaidLink(config);

  useEffect(() => {
    createLinkToken();
  }, [createLinkToken]);

  useEffect(() => {
    const fetchData = async () => {
      if (accessToken) {
        try {
          setIsLoading(prev => ({ ...prev, data: true }));
          setStatus('Fetching accounts...');
          const { accounts } = await mockApi.getAccounts(accessToken);
          setAccounts(accounts);

          setStatus('Fetching transactions...');
          const { transactions } = await mockApi.getTransactions(accessToken);
          setTransactions(transactions);

          setStatus('Data successfully fetched!');
        } catch (err) {
          handleSetError(err);
          setStatus('Failed to fetch data.');
        } finally {
          setIsLoading(prev => ({ ...prev, data: false }));
        }
      }
    };
    fetchData();
  }, [accessToken]);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <>
      <style>{`
        :root {
          --plaid-primary: #0049ff;
          --plaid-secondary: #00d1b2;
          --plaid-dark: #222;
          --plaid-light: #f7f7f7;
          --plaid-grey: #666;
          --plaid-border: #ddd;
          --plaid-error: #ff3860;
        }
        body {
          margin: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: var(--plaid-light);
          color: var(--plaid-dark);
        }
      `}</style>
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Plaid Nexus</h1>
          <p style={styles.subtitle}>A self-contained Plaid integration module</p>
        </header>

        <main style={styles.main}>
          <div style={styles.statusBox}>
            <p><strong>Status:</strong> {status}</p>
          </div>

          {!accessToken && (
            <button onClick={() => open()} disabled={!ready || isLoading.link} style={styles.button}>
              {isLoading.link ? 'Initializing...' : 'Connect a Bank Account'}
            </button>
          )}

          {error && <div style={styles.errorBox}>{error}</div>}

          {isLoading.data && <div style={styles.loader}></div>}

          {accounts.length > 0 && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Accounts</h2>
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Account</th>
                      <th style={styles.th}>Type</th>
                      <th style={styles.th}>Current Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map(acc => (
                      <tr key={acc.account_id}>
                        <td style={styles.td}>{acc.name}</td>
                        <td style={styles.td}>{acc.subtype}</td>
                        <td style={styles.td}>{formatCurrency(acc.balances.current, acc.balances.iso_currency_code)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {transactions.length > 0 && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Recent Transactions</h2>
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}>Description</th>
                      <th style={styles.th}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(txn => (
                      <tr key={txn.transaction_id}>
                        <td style={styles.td}>{txn.date}</td>
                        <td style={styles.td}>{txn.name}</td>
                        <td style={{...styles.td, color: txn.amount > 0 ? 'var(--plaid-error)' : 'var(--plaid-secondary)'}}>
                          {formatCurrency(txn.amount, 'USD')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );
};

// --- Styles ---
// Using CSS-in-JS for self-containment, avoiding extra files or dependencies.
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    borderBottom: '2px solid var(--plaid-primary)',
    paddingBottom: '20px',
  },
  title: {
    fontSize: '2.5rem',
    color: 'var(--plaid-primary)',
    margin: '0',
  },
  subtitle: {
    fontSize: '1rem',
    color: 'var(--plaid-grey)',
    margin: '5px 0 0',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },
  statusBox: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#eef4ff',
    border: '1px solid #b8d4ff',
    borderRadius: '8px',
    textAlign: 'center',
    color: 'var(--plaid-primary)',
    boxSizing: 'border-box',
  },
  errorBox: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#fff5f7',
    border: '1px solid var(--plaid-error)',
    borderRadius: '8px',
    textAlign: 'center',
    color: 'var(--plaid-error)',
    boxSizing: 'border-box',
  },
  button: {
    backgroundColor: 'var(--plaid-primary)',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    fontSize: '1rem',
    fontWeight: 'bold',
    borderRadius: '50px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.1s ease',
  },
  section: {
    width: '100%',
    marginTop: '20px',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: 'var(--plaid-dark)',
    marginBottom: '15px',
    borderBottom: '1px solid var(--plaid-border)',
    paddingBottom: '10px',
  },
  tableContainer: {
    overflowX: 'auto',
    border: '1px solid var(--plaid-border)',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    backgroundColor: 'var(--plaid-light)',
    padding: '12px 15px',
    textAlign: 'left',
    fontWeight: '600',
    borderBottom: '1px solid var(--plaid-border)',
  },
  td: {
    padding: '12px 15px',
    borderBottom: '1px solid var(--plaid-border)',
  },
  loader: {
    border: '4px solid var(--plaid-light)',
    borderTop: '4px solid var(--plaid-primary)',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    margin: '20px auto',
  },
  '@keyframes spin': {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' },
  },
};

// Add keyframes for the loader animation
const keyframesStyle = document.createElement('style');
keyframesStyle.innerHTML = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  button:disabled {
    background-color: var(--plaid-grey);
    cursor: not-allowed;
  }
  button:not(:disabled):hover {
    background-color: #0036cc;
  }
  button:not(:disabled):active {
    transform: scale(0.98);
  }
  table tr:last-child td {
    border-bottom: none;
  }
`;
document.head.appendChild(keyframesStyle);

export default App;