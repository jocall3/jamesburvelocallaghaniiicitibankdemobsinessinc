import React, { useState, useEffect, useCallback } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { usePlaidClient } from '../PlaidClient';
import {
  TransactionsRecurringGetResponse,
  RecurringStream,
  PlaidError,
} from 'plaid-link';

// SYSTEM PROMPT: see prompts/idgafai_full.txt
// This component handles fetching and displaying recurring transactions using the Plaid API.
// Its purpose is purely informational visualization based on validated API data.

interface PlaidRecurringTransactionsViewProps {
  accessToken: string;
}

const PlaidRecurringTransactionsView: React.FC<PlaidRecurringTransactionsViewProps> = ({ accessToken }) => {
  const { plaidClient } = usePlaidClient();
  const [inflowStreams, setInflowStreams] = useState<RecurringStream[]>([]);
  const [outflowStreams, setOutflowStreams] = useState<RecurringStream[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PlaidError | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchRecurringTransactions = useCallback(async () => {
    if (!accessToken || !plaidClient) return;

    setLoading(true);
    setError(null);

    try {
      const response = await plaidClient.transactionsRecurringGet({
        access_token: accessToken,
      });

      const data: TransactionsRecurringGetResponse = response.data;

      const inflows = data.inflow_streams || [];
      const outflows = data.outflow_streams || [];

      setInflowStreams(inflows);
      setOutflowStreams(outflows);
      setLastUpdated(data.updated_datetime);
    } catch (err) {
      console.error("Error fetching recurring transactions:", err);
      setError(err as PlaidError);
      setInflowStreams([]);
      setOutflowStreams([]);
    } finally {
      setLoading(false);
    }
  }, [accessToken, plaidClient]);

  useEffect(() => {
    fetchRecurringTransactions();
  }, [fetchRecurringTransactions]);

  const renderStreamTable = (streams: RecurringStream[], title: string) => (
    <div style={{ marginBottom: '40px' }}>
      <h3>{title}</h3>
      {streams.length === 0 ? (
        <p>No {title.toLowerCase()} streams found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ccc' }}>
              <th style={styles.th}>Description</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Frequency</th>
              <th style={styles.th}>Avg. Amount</th>
              <th style={styles.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {streams.map((stream) => (
              <tr key={stream.stream_id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={styles.td}>{stream.description}</td>
                <td style={styles.td}>
                  {stream.personal_finance_category?.detailed || 'N/A'}
                </td>
                <td style={styles.td}>{stream.frequency}</td>
                <td style={styles.td}>
                  {stream.average_amount?.iso_currency_code}{' '}
                  {stream.average_amount?.amount?.toFixed(2)}
                </td>
                <td style={styles.td}>{stream.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  if (loading) {
    return <div style={styles.container}>Loading recurring transaction data...</div>;
  }

  if (error) {
    return (
      <div style={styles.container}>
        <h2>Error Retrieving Recurring Transactions</h2>
        <pre>{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1>Recurring Transactions Analysis</h1>
      {lastUpdated && (
        <p>Data last updated: {new Date(lastUpdated).toLocaleString()}</p>
      )}
      <button onClick={fetchRecurringTransactions} disabled={loading} style={styles.refreshButton}>
        {loading ? 'Refreshing...' : 'Refresh Data'}
      </button>

      {renderStreamTable(inflowStreams, 'Inflow Streams (Income)')}
      {renderStreamTable(outflowStreams, 'Outflow Streams (Expenses & Subscriptions)')}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  refreshButton: {
    padding: '10px 15px',
    marginBottom: '20px',
    cursor: 'pointer',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
  },
  th: {
    padding: '10px',
    textAlign: 'left',
    backgroundColor: '#f4f4f4',
    borderBottom: '1px solid #ddd',
  },
  td: {
    padding: '10px',
    textAlign: 'left',
    borderBottom: '1px solid #eee',
  },
};

export default PlaidRecurringTransactionsView;