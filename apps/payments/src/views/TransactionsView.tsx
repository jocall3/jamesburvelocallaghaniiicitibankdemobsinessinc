import React, { useState, useEffect, useMemo } from 'react';

// Assuming a simple data structure for transactions.
// In a real app, this would likely come from an API or a local store.
interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}

// Mock data for demonstration
const mockTransactions: Transaction[] = [
  { id: 't1', date: '2023-10-26', description: 'Groceries', amount: 55.75, type: 'debit' },
  { id: 't2', date: '2023-10-25', description: 'Salary', amount: 2500.00, type: 'credit' },
  { id: 't3', date: '2023-10-24', description: 'Restaurant', amount: 32.50, type: 'debit' },
  { id: 't4', date: '2023-10-23', description: 'Online Purchase', amount: 120.00, type: 'debit' },
  { id: 't5', date: '2023-10-22', description: 'Refund', amount: 45.00, type: 'credit' },
  { id: 't6', date: '2023-10-21', description: 'Utilities', amount: 88.20, type: 'debit' },
  { id: 't7', date: '2023-10-20', description: 'Freelance Payment', amount: 300.00, type: 'credit' },
];

const TransactionsView: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Simulate fetching data
    setTransactions(mockTransactions);
  }, []);

  const filteredTransactions = useMemo(() => {
    let result = transactions;

    if (filterType !== 'all') {
      result = result.filter(transaction => transaction.type === filterType);
    }

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(transaction =>
        transaction.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        transaction.id.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result;
  }, [transactions, filterType, searchTerm]);

  return (
    <div className="transactions-view">
      <h2>Transaction History</h2>

      <div className="controls">
        <input
          type="text"
          placeholder="Search by description or ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'all' | 'credit' | 'debit')}
          className="filter-select"
        >
          <option value="all">All Transactions</option>
          <option value="credit">Credits</option>
          <option value="debit">Debits</option>
        </select>
      </div>

      <table className="transactions-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map(transaction => (
              <tr key={transaction.id}>
                <td>{transaction.date}</td>
                <td>{transaction.description}</td>
                <td className={transaction.type}>
                  {transaction.type === 'debit' ? '-' : '+'}{transaction.amount.toFixed(2)}
                </td>
                <td>{transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No transactions found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <style jsx>{`
        .transactions-view {
          font-family: sans-serif;
          padding: 20px;
          border: 1px solid #ccc;
          border-radius: 8px;
          background-color: #f9f9f9;
          margin: 20px;
        }
        h2 {
          text-align: center;
          color: #333;
          margin-bottom: 20px;
        }
        .controls {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          gap: 10px;
        }
        .search-input,
        .filter-select {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
        }
        .search-input {
          flex-grow: 1;
        }
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        .transactions-table th,
        .transactions-table td {
          padding: 12px 15px;
          text-align: left;
          border-bottom: 1px solid #eee;
        }
        .transactions-table th {
          background-color: #f2f2f2;
          font-weight: bold;
          color: #555;
        }
        .transactions-table tbody tr:hover {
          background-color: #f5f5f5;
        }
        .transactions-table td.credit {
          color: green;
        }
        .transactions-table td.debit {
          color: red;
        }
      `}</style>
    </div>
  );
};

export default TransactionsView;