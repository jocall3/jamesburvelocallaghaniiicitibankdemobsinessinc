import React, { useState, CSSProperties } from 'react';

// --- TYPE DEFINITIONS ---
type AccountType = 'Checking' | 'Savings' | 'Credit Card';

interface Account {
  id: string;
  name: string;
  type: AccountType;
  accountNumber: string;
  balance: number;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
}

interface User {
  name: string;
  lastLogin: string;
}

type View = 'ACCOUNTS' | 'TRANSFERS' | 'BILL_PAY' | 'PROFILE';

// --- MOCK DATA ---
const mockUser: User = {
  name: 'Jane Doe',
  lastLogin: new Date().toLocaleString(),
};

const mockAccounts: Account[] = [
  { id: '1', name: 'Citibank Checking', type: 'Checking', accountNumber: '...1234', balance: 15230.55 },
  { id: '2', name: 'Citibank Savings', type: 'Savings', accountNumber: '...5678', balance: 89450.12 },
  { id: '3', name: 'Citi® / AAdvantage® Card', type: 'Credit Card', accountNumber: '...9012', balance: -2345.67 },
];

const mockTransactions: Transaction[] = [
    { id: 't1', date: '2023-10-26', description: 'Online Purchase - Amazon', amount: -125.50, type: 'debit' },
    { id: 't2', date: '2023-10-25', description: 'Direct Deposit - ACME Corp', amount: 2500.00, type: 'credit' },
    { id: 't3', date: '2023-10-24', description: 'Starbucks', amount: -5.75, type: 'debit' },
    { id: 't4', date: '2023-10-22', description: 'Zelle Transfer from John Smith', amount: 150.00, type: 'credit' },
];

// --- STYLES ---
const styles: { [key: string]: CSSProperties } = {
  appContainer: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f4f5f7',
    minHeight: '100vh',
    color: '#333',
  },
  header: {
    backgroundColor: '#004a9e',
    color: 'white',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  logo: {
    fontSize: '1.8rem',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
  },
  logoIcon: {
    color: '#ff5f00',
    marginRight: '10px',
  },
  userInfo: {
    textAlign: 'right',
  },
  mainContent: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  navigation: {
    display: 'flex',
    borderBottom: '2px solid #ddd',
    marginBottom: '2rem',
  },
  navButton: {
    padding: '1rem 1.5rem',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '500',
    color: '#555',
    position: 'relative',
    outline: 'none',
  },
  navButtonActive: {
    color: '#004a9e',
    fontWeight: 'bold',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: '-2px',
    left: 0,
    right: 0,
    height: '2px',
    backgroundColor: '#004a9e',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.05)',
    marginBottom: '1.5rem',
  },
  cardTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    marginBottom: '1rem',
    color: '#004a9e',
    borderBottom: '1px solid #eee',
    paddingBottom: '0.5rem',
  },
  accountList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  accountItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 0',
    borderBottom: '1px solid #f0f0f0',
  },
  accountItemLast: {
    borderBottom: 'none',
  },
  accountDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  accountName: {
    fontWeight: '500',
    fontSize: '1.1rem',
  },
  accountNumber: {
    color: '#777',
    fontSize: '0.9rem',
  },
  accountBalance: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    textAlign: 'right',
  },
  balanceNegative: {
    color: '#d9534f',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: '500',
    color: '#555',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  select: {
    padding: '0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    backgroundColor: 'white',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: '#004a9e',
    color: 'white',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    alignSelf: 'flex-start',
  },
  footer: {
    textAlign: 'center',
    padding: '2rem',
    marginTop: '2rem',
    color: '#888',
    fontSize: '0.9rem',
    borderTop: '1px solid #eee',
  },
  transactionList: {
    listStyle: 'none',
    padding: 0,
    margin: '1rem 0 0 0',
  },
  transactionItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
    borderBottom: '1px solid #f0f0f0',
  },
  transactionDescription: {
    flex: 1,
  },
  transactionAmountCredit: {
    color: '#28a745',
    fontWeight: '500',
    minWidth: '100px',
    textAlign: 'right',
  },
  transactionAmountDebit: {
    color: '#333',
    minWidth: '100px',
    textAlign: 'right',
  },
};

// --- HELPER FUNCTIONS ---
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// --- UI COMPONENTS ---

const Header: React.FC<{ user: User }> = ({ user }) => (
  <header style={styles.header}>
    <div style={styles.logo}>
      <span style={styles.logoIcon}>Citi</span> Nexus
    </div>
    <div style={styles.userInfo}>
      <div>Welcome, {user.name}</div>
      <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Last login: {user.lastLogin}</div>
    </div>
  </header>
);

const Navigation: React.FC<{ activeView: View; setActiveView: (view: View) => void }> = ({ activeView, setActiveView }) => {
  const navItems: View[] = ['ACCOUNTS', 'TRANSFERS', 'BILL_PAY', 'PROFILE'];
  return (
    <nav style={styles.navigation}>
      {navItems.map((item) => (
        <button
          key={item}
          onClick={() => setActiveView(item)}
          style={
            activeView === item
              ? { ...styles.navButton, ...styles.navButtonActive }
              : styles.navButton
          }
        >
          {item.replace('_', ' ')}
          {activeView === item && <div style={styles.activeIndicator}></div>}
        </button>
      ))}
    </nav>
  );
};

const AccountSummary: React.FC<{ accounts: Account[] }> = ({ accounts }) => (
  <div style={styles.card}>
    <h2 style={styles.cardTitle}>Account Summary</h2>
    <ul style={styles.accountList}>
      {accounts.map((account, index) => (
        <li key={account.id} style={index === accounts.length - 1 ? {...styles.accountItem, ...styles.accountItemLast} : styles.accountItem}>
          <div style={styles.accountDetails}>
            <span style={styles.accountName}>{account.name} ({account.type})</span>
            <span style={styles.accountNumber}>{account.accountNumber}</span>
          </div>
          <div style={{...styles.accountBalance, ...(account.balance < 0 ? styles.balanceNegative : {})}}>
            {formatCurrency(account.balance)}
          </div>
        </li>
      ))}
    </ul>
  </div>
);

const RecentTransactions: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => (
    <div style={styles.card}>
        <h2 style={styles.cardTitle}>Recent Activity</h2>
        <ul style={styles.transactionList}>
            {transactions.map(tx => (
                <li key={tx.id} style={styles.transactionItem}>
                    <div>
                        <div style={styles.transactionDescription}>{tx.description}</div>
                        <div style={{color: '#777', fontSize: '0.8rem'}}>{tx.date}</div>
                    </div>
                    <div style={tx.type === 'credit' ? styles.transactionAmountCredit : styles.transactionAmountDebit}>
                        {tx.type === 'credit' ? '+' : ''}{formatCurrency(tx.amount)}
                    </div>
                </li>
            ))}
        </ul>
    </div>
);

const TransferFunds: React.FC<{ accounts: Account[] }> = ({ accounts }) => {
  const [fromAccount, setFromAccount] = useState(accounts[0]?.id || '');
  const [toAccount, setToAccount] = useState(accounts[1]?.id || '');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAccount || !toAccount || !amount || parseFloat(amount) <= 0) {
        setMessage('Please fill all fields correctly.');
        return;
    }
    if (fromAccount === toAccount) {
        setMessage('Cannot transfer to the same account.');
        return;
    }
    setMessage(`Successfully scheduled transfer of ${formatCurrency(parseFloat(amount))} from ${fromAccount} to ${toAccount}.`);
    setAmount('');
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Transfer Funds</h2>
      <form style={styles.form} onSubmit={handleSubmit}>
        <div style={styles.formGroup}>
          <label htmlFor="fromAccount" style={styles.label}>From</label>
          <select id="fromAccount" value={fromAccount} onChange={e => setFromAccount(e.target.value)} style={styles.select}>
            {accounts.filter(a => a.type !== 'Credit Card').map(a => <option key={a.id} value={a.id}>{a.name} - {formatCurrency(a.balance)}</option>)}
          </select>
        </div>
        <div style={styles.formGroup}>
          <label htmlFor="toAccount" style={styles.label}>To</label>
          <select id="toAccount" value={toAccount} onChange={e => setToAccount(e.target.value)} style={styles.select}>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div style={styles.formGroup}>
          <label htmlFor="amount" style={styles.label}>Amount</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0.00"
            style={styles.input}
          />
        </div>
        <button type="submit" style={styles.button}>Review & Transfer</button>
        {message && <p style={{marginTop: '1rem', color: '#004a9e'}}>{message}</p>}
      </form>
    </div>
  );
};

const BillPay: React.FC = () => (
  <div style={styles.card}>
    <h2 style={styles.cardTitle}>Bill Pay</h2>
    <p>This feature is coming soon.</p>
    <p>Here you will be able to manage your payees and schedule payments.</p>
  </div>
);

const ProfileSettings: React.FC<{ user: User }> = ({ user }) => (
    <div style={styles.card}>
        <h2 style={styles.cardTitle}>Profile & Settings</h2>
        <div style={styles.form}>
            <div style={styles.formGroup}>
                <label style={styles.label}>Full Name</label>
                <input style={styles.input} type="text" value={user.name} readOnly />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Email Address</label>
                <input style={styles.input} type="email" value="jane.doe@example.com" readOnly />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Phone Number</label>
                <input style={styles.input} type="tel" value="(555) 123-4567" readOnly />
            </div>
            <button style={styles.button}>Update Information</button>
        </div>
    </div>
);

const Footer: React.FC = () => (
  <footer style={styles.footer}>
    <p>&copy; {new Date().getFullYear()} Citibank, N.A. Member FDIC.</p>
    <p>This is a demonstration application and not a real banking service.</p>
  </footer>
);

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('ACCOUNTS');

  const renderContent = () => {
    switch (activeView) {
      case 'ACCOUNTS':
        return (
            <>
                <AccountSummary accounts={mockAccounts} />
                <RecentTransactions transactions={mockTransactions} />
            </>
        );
      case 'TRANSFERS':
        return <TransferFunds accounts={mockAccounts} />;
      case 'BILL_PAY':
        return <BillPay />;
      case 'PROFILE':
        return <ProfileSettings user={mockUser} />;
      default:
        return <AccountSummary accounts={mockAccounts} />;
    }
  };

  return (
    <div style={styles.appContainer}>
      <Header user={mockUser} />
      <main style={styles.mainContent}>
        <Navigation activeView={activeView} setActiveView={setActiveView} />
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;