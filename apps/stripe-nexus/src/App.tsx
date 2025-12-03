import React, { useState, useEffect, CSSProperties } from 'react';

// --- TYPES ---
interface Customer {
  id: string;
  name: string;
  email: string;
  created: string;
  avatarUrl: string;
}

interface Payment {
  id:string;
  customerName: string;
  customerId: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  date: string;
}

type View = 'dashboard' | 'payments' | 'customers';

// --- MOCK DATA ---
const mockCustomers: Customer[] = [
  { id: 'cus_1', name: 'Alice Johnson', email: 'alice.j@example.com', created: '2023-10-01', avatarUrl: `https://i.pravatar.cc/40?u=cus_1` },
  { id: 'cus_2', name: 'Bob Williams', email: 'bob.w@example.com', created: '2023-10-05', avatarUrl: `https://i.pravatar.cc/40?u=cus_2` },
  { id: 'cus_3', name: 'Charlie Brown', email: 'charlie.b@example.com', created: '2023-10-12', avatarUrl: `https://i.pravatar.cc/40?u=cus_3` },
  { id: 'cus_4', name: 'Diana Miller', email: 'diana.m@example.com', created: '2023-10-15', avatarUrl: `https://i.pravatar.cc/40?u=cus_4` },
  { id: 'cus_5', name: 'Ethan Davis', email: 'ethan.d@example.com', created: '2023-10-20', avatarUrl: `https://i.pravatar.cc/40?u=cus_5` },
];

const mockPayments: Payment[] = [
  { id: 'pi_1', customerName: 'Alice Johnson', customerId: 'cus_1', amount: 99.99, currency: 'usd', status: 'succeeded', date: '2023-10-26' },
  { id: 'pi_2', customerName: 'Bob Williams', customerId: 'cus_2', amount: 45.00, currency: 'usd', status: 'succeeded', date: '2023-10-25' },
  { id: 'pi_3', customerName: 'Charlie Brown', customerId: 'cus_3', amount: 19.50, currency: 'usd', status: 'pending', date: '2023-10-25' },
  { id: 'pi_4', customerName: 'Diana Miller', customerId: 'cus_4', amount: 250.00, currency: 'usd', status: 'succeeded', date: '2023-10-24' },
  { id: 'pi_5', customerName: 'Alice Johnson', customerId: 'cus_1', amount: 15.00, currency: 'usd', status: 'failed', date: '2023-10-23' },
  { id: 'pi_6', customerName: 'Ethan Davis', customerId: 'cus_5', amount: 88.75, currency: 'usd', status: 'succeeded', date: '2023-10-22' },
];

// --- STYLES (CSS-in-JS) ---
const styles: { [key: string]: CSSProperties } = {
  appContainer: {
    display: 'flex',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f6f9fc',
    minHeight: '100vh',
    color: '#32325d',
  },
  sidebar: {
    width: '240px',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e6ebf1',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarTitle: {
    fontSize: '24px',
    fontWeight: 600,
    marginBottom: '30px',
    color: '#32325d',
  },
  sidebarLink: {
    padding: '12px 15px',
    marginBottom: '8px',
    borderRadius: '6px',
    cursor: 'pointer',
    textDecoration: 'none',
    color: '#525f7f',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
  },
  sidebarLinkActive: {
    backgroundColor: '#f6f9fc',
    color: '#6772e5',
  },
  mainContent: {
    flex: 1,
    padding: '40px',
    overflowY: 'auto',
  },
  header: {
    fontSize: '32px',
    fontWeight: 600,
    marginBottom: '30px',
  },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    padding: '25px',
    boxShadow: '0 4px 6px rgba(50, 50, 93, 0.11), 0 1px 3px rgba(0, 0, 0, 0.08)',
  },
  statCardTitle: {
    fontSize: '14px',
    color: '#8898aa',
    textTransform: 'uppercase',
    marginBottom: '10px',
    fontWeight: 600,
  },
  statCardValue: {
    fontSize: '28px',
    fontWeight: 600,
    color: '#32325d',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '12px 15px',
    borderBottom: '2px solid #e6ebf1',
    color: '#8898aa',
    fontSize: '12px',
    textTransform: 'uppercase',
    fontWeight: 600,
  },
  td: {
    padding: '15px',
    borderBottom: '1px solid #e6ebf1',
    fontSize: '14px',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize',
  },
  customerRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '15px',
    borderBottom: '1px solid #e6ebf1',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    marginRight: '15px',
    objectFit: 'cover',
  },
  customerInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  customerName: {
    fontWeight: 600,
  },
  customerEmail: {
    color: '#525f7f',
    fontSize: '13px',
  },
  loader: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#8898aa',
  },
  error: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#fa755a',
    backgroundColor: '#fff6f6',
    border: '1px solid #fa755a',
    borderRadius: '8px',
  },
};

// --- HELPER FUNCTIONS ---
const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
};

const getStatusStyle = (status: Payment['status']): CSSProperties => {
  switch (status) {
    case 'succeeded':
      return { backgroundColor: '#d7f9ef', color: '#2b644f' };
    case 'pending':
      return { backgroundColor: '#fff3cd', color: '#664d03' };
    case 'failed':
      return { backgroundColor: '#f8d7da', color: '#58151c' };
    default:
      return {};
  }
};

// --- UI COMPONENTS ---

const StatCard: React.FC<{ title: string; value: string | number }> = ({ title, value }) => (
  <div style={styles.card}>
    <h3 style={styles.statCardTitle}>{title}</h3>
    <p style={styles.statCardValue}>{value}</p>
  </div>
);

const DashboardView: React.FC<{ payments: Payment[]; customers: Customer[] }> = ({ payments, customers }) => {
  const totalVolume = payments
    .filter(p => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0);
  
  const successfulPayments = payments.filter(p => p.status === 'succeeded').length;

  return (
    <div>
      <h2 style={styles.header}>Dashboard</h2>
      <div style={styles.statGrid}>
        <StatCard title="Total Volume" value={formatCurrency(totalVolume, 'usd')} />
        <StatCard title="Successful Payments" value={successfulPayments} />
        <StatCard title="New Customers" value={customers.length} />
        <StatCard title="Failed Payments" value={payments.filter(p => p.status === 'failed').length} />
      </div>
    </div>
  );
};

const PaymentsView: React.FC<{ payments: Payment[] }> = ({ payments }) => (
  <div>
    <h2 style={styles.header}>Payments</h2>
    <div style={styles.card}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Customer</th>
            <th style={styles.th}>Amount</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(payment => (
            <tr key={payment.id}>
              <td style={styles.td}>{payment.customerName}</td>
              <td style={styles.td}>{formatCurrency(payment.amount, payment.currency)}</td>
              <td style={styles.td}>
                <span style={{ ...styles.statusBadge, ...getStatusStyle(payment.status) }}>
                  {payment.status}
                </span>
              </td>
              <td style={styles.td}>{payment.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CustomersView: React.FC<{ customers: Customer[] }> = ({ customers }) => (
  <div>
    <h2 style={styles.header}>Customers</h2>
    <div style={styles.card}>
      {customers.map(customer => (
        <div key={customer.id} style={styles.customerRow}>
          <img src={customer.avatarUrl} alt={customer.name} style={styles.avatar} />
          <div style={styles.customerInfo}>
            <span style={styles.customerName}>{customer.name}</span>
            <span style={styles.customerEmail}>{customer.email}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Sidebar: React.FC<{ currentView: View; setView: (view: View) => void }> = ({ currentView, setView }) => {
  const NavLink: React.FC<{ view: View; label: string; icon: string }> = ({ view, label, icon }) => (
    <a
      href={`#${view}`}
      onClick={(e) => {
        e.preventDefault();
        setView(view);
      }}
      style={{
        ...styles.sidebarLink,
        ...(currentView === view ? styles.sidebarLinkActive : {}),
      }}
    >
      <span style={{ marginRight: '10px', fontSize: '20px' }}>{icon}</span>
      {label}
    </a>
  );

  return (
    <nav style={styles.sidebar}>
      <h1 style={styles.sidebarTitle}>Stripe Nexus</h1>
      <NavLink view="dashboard" label="Dashboard" icon="📊" />
      <NavLink view="payments" label="Payments" icon="💳" />
      <NavLink view="customers" label="Customers" icon="👥" />
    </nav>
  );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate an API call
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      try {
        // In a real app, you'd fetch this data from an API
        setPayments(mockPayments);
        setCustomers(mockCustomers);
      } catch (err) {
        setError('Failed to fetch data. Please try again later.');
      } finally {
        setLoading(false);
      }
    }, 1000); // Simulate 1-second network delay

    return () => clearTimeout(timer);
  }, []);

  const renderContent = () => {
    if (loading) {
      return <div style={styles.loader}>Loading Stripe data...</div>;
    }
    if (error) {
      return <div style={styles.error}>{error}</div>;
    }
    switch (view) {
      case 'dashboard':
        return <DashboardView payments={payments} customers={customers} />;
      case 'payments':
        return <PaymentsView payments={payments} />;
      case 'customers':
        return <CustomersView customers={customers} />;
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div style={styles.appContainer}>
      <Sidebar currentView={view} setView={setView} />
      <main style={styles.mainContent}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;