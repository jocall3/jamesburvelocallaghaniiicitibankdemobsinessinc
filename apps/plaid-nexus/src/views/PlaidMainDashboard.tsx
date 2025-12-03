import React, { useState, useEffect, useCallback } from 'react';

// --- Type Definitions ---
interface PlaidAccount {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit card' | 'investment' | 'loan';
  balance: number;
}

interface PlaidItem {
  id: string;
  institutionName: string;
  institutionId: string;
  status: 'good' | 'error' | 'syncing';
  lastSync: Date;
  accounts: PlaidAccount[];
}

// --- Mock Data ---
const MOCK_ITEMS: PlaidItem[] = [
  {
    id: 'item_1',
    institutionName: 'Chase',
    institutionId: 'ins_3',
    status: 'good',
    lastSync: new Date(Date.now() - 3600 * 1000 * 2), // 2 hours ago
    accounts: [
      { id: 'acc_1', name: 'Total Checking', type: 'checking', balance: 4500.25 },
      { id: 'acc_2', name: 'Freedom Unlimited', type: 'credit card', balance: -1234.56 },
    ],
  },
  {
    id: 'item_2',
    institutionName: 'Bank of America',
    institutionId: 'ins_2',
    status: 'good',
    lastSync: new Date(Date.now() - 3600 * 1000 * 24), // 1 day ago
    accounts: [
      { id: 'acc_3', name: 'Advantage Savings', type: 'savings', balance: 15200.00 },
    ],
  },
  {
    id: 'item_3',
    institutionName: 'Wells Fargo',
    institutionId: 'ins_4',
    status: 'error',
    lastSync: new Date(Date.now() - 3600 * 1000 * 24 * 5), // 5 days ago
    accounts: [
      { id: 'acc_4', name: 'Platinum Card', type: 'credit card', balance: -500.78 },
    ],
  },
  {
    id: 'item_4',
    institutionName: 'Fidelity',
    institutionId: 'ins_6',
    status: 'syncing',
    lastSync: new Date(),
    accounts: [
      { id: 'acc_5', name: 'Brokerage Account', type: 'investment', balance: 89000.00 },
      { id: 'acc_6', name: 'Roth IRA', type: 'investment', balance: 25000.00 },
    ],
  },
];

// --- Helper Functions ---
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

const timeAgo = (date: Date): string => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return `${Math.floor(interval)} years ago`;
  interval = seconds / 2592000;
  if (interval > 1) return `${Math.floor(interval)} months ago`;
  interval = seconds / 86400;
  if (interval > 1) return `${Math.floor(interval)} days ago`;
  interval = seconds / 3600;
  if (interval > 1) return `${Math.floor(interval)} hours ago`;
  interval = seconds / 60;
  if (interval > 1) return `${Math.floor(interval)} minutes ago`;
  return `${Math.floor(seconds)} seconds ago`;
};

// --- SVG Icons (as React Components for self-containment) ---
const PlusIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const InstitutionLogo: React.FC<{ institutionName: string }> = ({ institutionName }) => {
    // In a real app, this would fetch logos. Here we use a placeholder.
    // Using a simple hash to generate a color for the placeholder.
    const hash = institutionName.split('').reduce((acc, char) => char.charCodeAt(0) + ((acc << 5) - acc), 0);
    const color = `hsl(${hash % 360}, 50%, 40%)`;
    const initial = institutionName.substring(0, 1).toUpperCase();

    return (
        <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: color,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: 'bold',
            flexShrink: 0,
        }}>
            {initial}
        </div>
    );
};

const StatusIndicator: React.FC<{ status: PlaidItem['status'] }> = ({ status }) => {
    const statusStyles: React.CSSProperties = {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        textTransform: 'capitalize',
    };
    const dotStyles: React.CSSProperties = {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
    };

    switch (status) {
      case 'good':
        return <div style={statusStyles}><span style={{...dotStyles, backgroundColor: '#2ecc71'}}></span> Good</div>;
      case 'error':
        return <div style={statusStyles}><span style={{...dotStyles, backgroundColor: '#e74c3c'}}></span> Error</div>;
      case 'syncing':
        return <div style={statusStyles}><span style={{...dotStyles, backgroundColor: '#3498db', animation: 'pulse 1.5s infinite'}}></span> Syncing</div>;
      default:
        return null;
    }
};

// --- Main Component ---
const PlaidMainDashboard: React.FC = () => {
  const [items, setItems] = useState<PlaidItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching data from an API
    setIsLoading(true);
    const timer = setTimeout(() => {
      setItems(MOCK_ITEMS);
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleAddNewItem = useCallback(() => {
    // In a real app, this would trigger the Plaid Link flow.
    alert("This would open Plaid Link to connect a new financial institution.");
  }, []);

  const totalInstitutions = items.length;
  const totalAccounts = items.reduce((sum, item) => sum + item.accounts.length, 0);
  const healthyItems = items.filter(item => item.status === 'good').length;
  const dataHealthScore = totalInstitutions > 0 ? Math.round((healthyItems / totalInstitutions) * 100) : 100;

  const getHealthColor = (score: number) => {
    if (score > 80) return '#2ecc71'; // green
    if (score > 50) return '#f1c40f'; // yellow
    return '#e74c3c'; // red
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        .plaid-dashboard-container {
          font-family: 'Inter', sans-serif;
          background-color: #121212;
          color: #e0e0e0;
          min-height: 100vh;
          padding: 2rem;
        }
        .plaid-dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .plaid-dashboard-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }
        .add-account-btn {
          background-color: #0070f3;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .add-account-btn:hover {
          background-color: #005bb5;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }
        .summary-card {
          background-color: #1e1e1e;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #333;
        }
        .summary-card-title {
          font-size: 0.9rem;
          color: #a0a0a0;
          margin-bottom: 0.5rem;
        }
        .summary-card-value {
          font-size: 2rem;
          font-weight: 600;
          color: #ffffff;
        }
        .summary-card-value.health-score {
            display: flex;
            align-items: baseline;
            gap: 0.5rem;
        }
        .item-list-header {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 1.5rem;
            color: #ffffff;
            border-bottom: 1px solid #333;
            padding-bottom: 1rem;
        }
        .item-card {
            background-color: #1e1e1e;
            border-radius: 12px;
            padding: 1.5rem;
            margin-bottom: 1rem;
            border: 1px solid #333;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        .item-card:hover {
            border-color: #444;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        .item-card-main {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        .item-card-info {
            flex-grow: 1;
        }
        .item-card-info h3 {
            margin: 0 0 0.25rem 0;
            font-size: 1.25rem;
            color: #ffffff;
        }
        .item-card-info p {
            margin: 0;
            font-size: 0.9rem;
            color: #a0a0a0;
        }
        .item-card-accounts {
            border-top: 1px solid #333;
            padding-top: 1rem;
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
        }
        .account-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.9rem;
        }
        .account-name {
            color: #e0e0e0;
            text-transform: capitalize;
        }
        .account-balance {
            font-weight: 500;
            font-family: monospace;
        }
        .loading-spinner {
            border: 4px solid #333;
            border-top: 4px solid #0070f3;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 4rem auto;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.4; }
            100% { opacity: 1; }
        }
      `}</style>
      <div className="plaid-dashboard-container">
        <header className="plaid-dashboard-header">
          <h1>Plaid Nexus Dashboard</h1>
          <button className="add-account-btn" onClick={handleAddNewItem}>
            <PlusIcon />
            Add New Connection
          </button>
        </header>

        <main>
          <section className="summary-grid">
            <div className="summary-card">
              <div className="summary-card-title">Connected Institutions</div>
              <div className="summary-card-value">{totalInstitutions}</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-title">Accounts Synced</div>
              <div className="summary-card-value">{totalAccounts}</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-title">Data Health</div>
              <div className="summary-card-value health-score" style={{ color: getHealthColor(dataHealthScore) }}>
                {dataHealthScore}<span style={{fontSize: '1.2rem', color: '#a0a0a0'}}>%</span>
              </div>
            </div>
          </section>

          <section>
            <h2 className="item-list-header">Your Connections</h2>
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <div>
                {items.map((item) => (
                  <div key={item.id} className="item-card">
                    <div className="item-card-main">
                      <InstitutionLogo institutionName={item.institutionName} />
                      <div className="item-card-info">
                        <h3>{item.institutionName}</h3>
                        <p>Last synced: {timeAgo(item.lastSync)}</p>
                      </div>
                      <StatusIndicator status={item.status} />
                    </div>
                    {item.accounts.length > 0 && (
                        <div className="item-card-accounts">
                            {item.accounts.map(account => (
                                <div key={account.id} className="account-row">
                                    <span className="account-name">{account.name} ({account.type})</span>
                                    <span className="account-balance" style={{color: account.balance >= 0 ? '#2ecc71' : '#e0e0e0'}}>
                                        {formatCurrency(account.balance)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
};

export default PlaidMainDashboard;