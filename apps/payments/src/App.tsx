import React, { useState, FC, CSSProperties } from 'react';

// --- TYPES ---
type View = 'dashboard' | 'transactions' | 'invoices' | 'settings';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

interface Invoice {
  id: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  amount: number;
  status: 'Paid' | 'Due' | 'Overdue';
}

// --- MOCK DATA ---
const mockTransactions: Transaction[] = [
  { id: 'txn_1', date: '2023-10-26', description: 'Monthly Subscription', amount: 29.99, currency: 'USD', status: 'Completed' },
  { id: 'txn_2', date: '2023-10-25', description: 'One-time Purchase', amount: 199.50, currency: 'USD', status: 'Completed' },
  { id: 'txn_3', date: '2023-10-24', description: 'Platform Payout', amount: -1250.00, currency: 'USD', status: 'Completed' },
  { id: 'txn_4', date: '2023-10-23', description: 'Refund for Order #123', amount: -45.00, currency: 'USD', status: 'Pending' },
  { id: 'txn_5', date: '2023-10-22', description: 'Stripe Fee', amount: -2.75, currency: 'USD', status: 'Completed' },
  { id: 'txn_6', date: '2023-10-21', description: 'Failed Charge', amount: 75.00, currency: 'USD', status: 'Failed' },
];

const mockInvoices: Invoice[] = [
  { id: 'inv_001', issueDate: '2023-10-15', dueDate: '2023-11-14', clientName: 'Innovate Corp', amount: 5000, status: 'Due' },
  { id: 'inv_002', issueDate: '2023-09-20', dueDate: '2023-10-20', clientName: 'Tech Solutions Ltd.', amount: 2500, status: 'Paid' },
  { id: 'inv_003', issueDate: '2023-09-01', dueDate: '2023-10-01', clientName: 'Global Web Services', amount: 10000, status: 'Overdue' },
  { id: 'inv_004', issueDate: '2023-10-25', dueDate: '2023-11-24', clientName: 'Creative Minds Inc.', amount: 1200, status: 'Due' },
];

// --- STYLES ---
const styles: { [key: string]: CSSProperties } = {
  appContainer: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f0f2f5',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    color: '#333',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: '0 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e8e8e8',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 600,
    color: '#1a1a1a',
  },
  nav: {
    display: 'flex',
    gap: '10px',
  },
  navButton: {
    padding: '20px 15px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    color: '#555',
    position: 'relative',
    transition: 'color 0.3s',
  },
  navButtonActive: {
    color: '#007bff',
    fontWeight: 600,
  },
  mainContent: {
    flex: 1,
    padding: '40px',
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    marginBottom: '24px',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: 600,
    marginBottom: '20px',
    borderBottom: '1px solid #f0f0f0',
    paddingBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '12px 16px',
    borderBottom: '2px solid #e8e8e8',
    backgroundColor: '#fafafa',
    fontWeight: 600,
  },
  td: {
    textAlign: 'left',
    padding: '12px 16px',
    borderBottom: '1px solid #e8e8e8',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#fff',
  },
  footer: {
    textAlign: 'center',
    padding: '20px',
    color: '#888',
    fontSize: '14px',
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  summaryLabel: {
    fontSize: '14px',
    color: '#888',
    marginBottom: '8px',
  },
  summaryValue: {
    fontSize: '28px',
    fontWeight: 600,
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    padding: '10px',
    fontSize: '16px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    boxSizing: 'border-box',
  },
  button: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '12px 20px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 600,
  },
};

// --- HELPER FUNCTIONS ---
const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const getStatusStyle = (status: string): CSSProperties => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'paid':
      return { backgroundColor: '#28a745' };
    case 'pending':
    case 'due':
      return { backgroundColor: '#ffc107', color: '#333' };
    case 'failed':
    case 'overdue':
      return { backgroundColor: '#dc3545' };
    default:
      return { backgroundColor: '#6c757d' };
  }
};

// --- UI COMPONENTS ---

const Header: FC<{ activeView: View; setActiveView: (view: View) => void }> = ({ activeView, setActiveView }) => {
  const navItems: { key: View; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'transactions', label: 'Transactions' },
    { key: 'invoices', label: 'Invoices' },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <header style={styles.header}>
      <div style={styles.logo}>Payments Hub</div>
      <nav style={styles.nav}>
        {navItems.map(item => (
          <button
            key={item.key}
            onClick={() => setActiveView(item.key)}
            style={{
              ...styles.navButton,
              ...(activeView === item.key ? styles.navButtonActive : {}),
            }}
          >
            {item.label}
            {activeView === item.key && (
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '3px',
                backgroundColor: '#007bff',
              }} />
            )}
          </button>
        ))}
      </nav>
    </header>
  );
};

const Dashboard: FC = () => {
  const totalVolume = mockTransactions
    .filter(t => t.status === 'Completed' && t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingTransactions = mockTransactions.filter(t => t.status === 'Pending').length;
  const overdueInvoices = mockInvoices.filter(i => i.status === 'Overdue').length;

  return (
    <div>
      <h1 style={{ fontSize: '28px', fontWeight: 600, marginBottom: '24px' }}>Dashboard</h1>
      <div style={styles.dashboardGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Total Volume (Completed)</div>
          <div style={styles.summaryValue}>{formatCurrency(totalVolume, 'USD')}</div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Pending Transactions</div>
          <div style={styles.summaryValue}>{pendingTransactions}</div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Overdue Invoices</div>
          <div style={styles.summaryValue}>{overdueInvoices}</div>
        </div>
      </div>
    </div>
  );
};

const TransactionsList: FC = () => (
  <div style={styles.card}>
    <h2 style={styles.cardTitle}>Recent Transactions</h2>
    <table style={styles.table}>
      <thead>
        <tr>
          <th style={styles.th}>Date</th>
          <th style={styles.th}>Description</th>
          <th style={styles.th}>Status</th>
          <th style={{...styles.th, textAlign: 'right'}}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {mockTransactions.map(tx => (
          <tr key={tx.id}>
            <td style={styles.td}>{tx.date}</td>
            <td style={styles.td}>{tx.description}</td>
            <td style={styles.td}>
              <span style={{ ...styles.statusBadge, ...getStatusStyle(tx.status) }}>
                {tx.status}
              </span>
            </td>
            <td style={{...styles.td, textAlign: 'right', color: tx.amount < 0 ? '#dc3545' : '#28a745' }}>
              {formatCurrency(tx.amount, tx.currency)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const InvoicesList: FC = () => (
  <div style={styles.card}>
    <h2 style={styles.cardTitle}>Invoices</h2>
    <table style={styles.table}>
      <thead>
        <tr>
          <th style={styles.th}>Invoice ID</th>
          <th style={styles.th}>Client</th>
          <th style={styles.th}>Due Date</th>
          <th style={styles.th}>Status</th>
          <th style={{...styles.th, textAlign: 'right'}}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {mockInvoices.map(inv => (
          <tr key={inv.id}>
            <td style={styles.td}>{inv.id}</td>
            <td style={styles.td}>{inv.clientName}</td>
            <td style={styles.td}>{inv.dueDate}</td>
            <td style={styles.td}>
              <span style={{ ...styles.statusBadge, ...getStatusStyle(inv.status) }}>
                {inv.status}
              </span>
            </td>
            <td style={{...styles.td, textAlign: 'right'}}>
              {formatCurrency(inv.amount, 'USD')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Settings: FC = () => (
  <div style={styles.card}>
    <h2 style={styles.cardTitle}>Payment Settings</h2>
    <form onSubmit={(e) => e.preventDefault()}>
      <div style={styles.formGroup}>
        <label style={styles.label} htmlFor="businessName">Business Name</label>
        <input style={styles.input} type="text" id="businessName" defaultValue="My Awesome Business" />
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label} htmlFor="payoutAccount">Payout Bank Account</label>
        <input style={styles.input} type="text" id="payoutAccount" defaultValue="**** **** **** 1234" />
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label} htmlFor="contactEmail">Contact Email</label>
        <input style={styles.input} type="email" id="contactEmail" defaultValue="contact@business.com" />
      </div>
      <button style={styles.button} type="submit">Save Settings</button>
    </form>
  </div>
);

const Footer: FC = () => (
  <footer style={styles.footer}>
    &copy; {new Date().getFullYear()} Payments Hub. All rights reserved.
  </footer>
);

// --- MAIN APP COMPONENT ---

const App: FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'transactions':
        return <TransactionsList />;
      case 'invoices':
        return <InvoicesList />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={styles.appContainer}>
      <Header activeView={activeView} setActiveView={setActiveView} />
      <main style={styles.mainContent}>
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;