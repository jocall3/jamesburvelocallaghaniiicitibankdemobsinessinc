import React, { useState, useMemo } from 'react';

// --- MOCK DATA ---
// In a real application, this would come from an API.
const mockPortfolioData = {
  netWorth: 1254389.75,
  dayChange: 7812.34,
  dayChangePercent: 0.63,
  ytdReturn: 14.8,
  assetAllocation: [
    { name: 'US Equities', percentage: 45, color: '#4A90E2' },
    { name: 'International Equities', percentage: 20, color: '#50E3C2' },
    { name: 'Bonds', percentage: 15, color: '#F5A623' },
    { name: 'Real Estate', percentage: 10, color: '#BD10E0' },
    { name: 'Cash & Equivalents', percentage: 5, color: '#9013FE' },
    { name: 'Alternatives', percentage: 5, color: '#B8E986' },
  ],
  holdings: [
    { ticker: 'AAPL', name: 'Apple Inc.', shares: 150, price: 195.89, value: 29383.50, dayChange: 1.2 },
    { ticker: 'MSFT', name: 'Microsoft Corp.', shares: 75, price: 427.00, value: 32025.00, dayChange: -0.5 },
    { ticker: 'VOO', name: 'Vanguard S&P 500 ETF', shares: 200, price: 480.50, value: 96100.00, dayChange: 0.8 },
    { ticker: 'VXUS', name: 'Vanguard Total Intl Stock ETF', shares: 350, price: 62.10, value: 21735.00, dayChange: 0.3 },
    { ticker: 'BND', name: 'Vanguard Total Bond Market ETF', shares: 500, price: 73.45, value: 36725.00, dayChange: -0.1 },
    { ticker: 'VNQ', name: 'Vanguard Real Estate ETF', shares: 120, price: 85.20, value: 10224.00, dayChange: 0.5 },
  ],
  transactions: [
    { id: 't1', date: '2024-07-15', type: 'Buy', security: 'VOO', amount: 5000.00 },
    { id: 't2', date: '2024-07-10', type: 'Dividend', security: 'AAPL', amount: 144.00 },
    { id: 't3', date: '2024-07-01', type: 'Sell', security: 'TSLA', amount: -10250.00 },
    { id: 't4', date: '2024-06-28', type: 'Deposit', security: 'Cash', amount: 15000.00 },
    { id: 't5', date: '2024-06-20', type: 'Buy', security: 'VXUS', amount: 3000.00 },
  ],
};

// --- TYPE DEFINITIONS ---
// Self-contained type definitions for clarity.
type Asset = {
  name: string;
  percentage: number;
  color: string;
};

type Holding = {
  ticker: string;
  name: string;
  shares: number;
  price: number;
  value: number;
  dayChange: number;
};

type Transaction = {
  id: string;
  date: string;
  type: 'Buy' | 'Sell' | 'Dividend' | 'Deposit' | 'Withdrawal';
  security: string;
  amount: number;
};

// --- HELPER FUNCTIONS ---
const formatCurrency = (value: number, decimals = 2) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const formatPercentage = (value: number) => {
  return `${value.toFixed(2)}%`;
};

// --- STYLES ---
// All styles are self-contained in this component to avoid external CSS files.
const AppStyles = `
  :root {
    --background-color: #121212;
    --surface-color: #1E1E1E;
    --primary-text-color: #E0E0E0;
    --secondary-text-color: #A0A0A0;
    --border-color: #333333;
    --green-color: #4CAF50;
    --red-color: #F44336;
    --font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }
  .wealth-app-container {
    background-color: var(--background-color);
    color: var(--primary-text-color);
    font-family: var(--font-family);
    min-height: 100vh;
    padding: 24px;
    box-sizing: border-box;
  }
  .wealth-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }
  .wealth-header h1 {
    font-size: 2rem;
    margin: 0;
    font-weight: 600;
  }
  .wealth-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 24px;
  }
  .wealth-card {
    background-color: var(--surface-color);
    border-radius: 8px;
    border: 1px solid var(--border-color);
    padding: 20px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  .wealth-card h2 {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 1.25rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 12px;
  }
  .summary-card-content {
    font-size: 1.5rem;
  }
  .summary-net-worth {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 8px;
  }
  .summary-change {
    font-size: 1.2rem;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .positive { color: var(--green-color); }
  .negative { color: var(--red-color); }
  .pie-chart-container {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .pie-chart-legend {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .pie-chart-legend li {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    font-size: 0.9rem;
  }
  .legend-color-box {
    width: 12px;
    height: 12px;
    margin-right: 8px;
    border-radius: 2px;
  }
  .wealth-table {
    width: 100%;
    border-collapse: collapse;
  }
  .wealth-table th, .wealth-table td {
    padding: 12px 8px;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
  }
  .wealth-table th {
    font-size: 0.8rem;
    text-transform: uppercase;
    color: var(--secondary-text-color);
  }
  .wealth-table td {
    font-size: 0.95rem;
  }
  .wealth-table tr:last-child td {
    border-bottom: none;
  }
  .align-right { text-align: right; }
  .transaction-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .transaction-item {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid var(--border-color);
  }
  .transaction-item:last-child {
    border-bottom: none;
  }
  .transaction-details {
    display: flex;
    flex-direction: column;
  }
  .transaction-security {
    font-weight: 600;
  }
  .transaction-type-date {
    font-size: 0.85rem;
    color: var(--secondary-text-color);
  }
  .transaction-amount {
    font-weight: 600;
    align-self: center;
  }
`;

// --- SUB-COMPONENTS ---

const Header: React.FC = () => (
  <header className="wealth-header">
    <h1>Wealth Management</h1>
    {/* Placeholder for user profile/actions */}
    <div>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--primary-text-color)" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.33 4 18V20H20V18C20 15.33 14.67 14 12 14Z" />
      </svg>
    </div>
  </header>
);

const PortfolioSummary: React.FC<{ data: typeof mockPortfolioData }> = ({ data }) => (
  <div className="wealth-card">
    <h2>Portfolio Summary</h2>
    <div className="summary-card-content">
      <div style={{ color: 'var(--secondary-text-color)', fontSize: '1rem' }}>Total Net Worth</div>
      <div className="summary-net-worth">{formatCurrency(data.netWorth)}</div>
      <div className={`summary-change ${data.dayChange >= 0 ? 'positive' : 'negative'}`}>
        <span>{data.dayChange >= 0 ? '▲' : '▼'} {formatCurrency(Math.abs(data.dayChange))} ({formatPercentage(data.dayChangePercent)}) Today</span>
      </div>
    </div>
  </div>
);

const AssetAllocationChart: React.FC<{ assets: Asset[] }> = ({ assets }) => {
  const size = 150;
  const radius = size / 2 - 10;
  const center = size / 2;

  const slices = useMemo(() => {
    let cumulativePercent = 0;
    return assets.map(asset => {
      const startAngle = (cumulativePercent / 100) * 360;
      const endAngle = ((cumulativePercent + asset.percentage) / 100) * 360;
      cumulativePercent += asset.percentage;

      const startX = center + radius * Math.cos((startAngle - 90) * Math.PI / 180);
      const startY = center + radius * Math.sin((startAngle - 90) * Math.PI / 180);
      const endX = center + radius * Math.cos((endAngle - 90) * Math.PI / 180);
      const endY = center + radius * Math.sin((endAngle - 90) * Math.PI / 180);
      const largeArcFlag = asset.percentage > 50 ? 1 : 0;

      const pathData = [
        `M ${center},${center}`,
        `L ${startX},${startY}`,
        `A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY}`,
        'Z'
      ].join(' ');

      return { path: pathData, color: asset.color };
    });
  }, [assets, radius, center]);

  return (
    <div className="wealth-card">
      <h2>Asset Allocation</h2>
      <div className="pie-chart-container">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {slices.map((slice, index) => (
            <path key={index} d={slice.path} fill={slice.color} />
          ))}
        </svg>
        <ul className="pie-chart-legend">
          {assets.map(asset => (
            <li key={asset.name}>
              <span className="legend-color-box" style={{ backgroundColor: asset.color }}></span>
              {asset.name} ({asset.percentage}%)
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const HoldingsTable: React.FC<{ holdings: Holding[] }> = ({ holdings }) => (
  <div className="wealth-card" style={{ gridColumn: 'span 2' }}>
    <h2>Portfolio Holdings</h2>
    <table className="wealth-table">
      <thead>
        <tr>
          <th>Ticker</th>
          <th>Name</th>
          <th className="align-right">Price</th>
          <th className="align-right">Market Value</th>
          <th className="align-right">Day %</th>
        </tr>
      </thead>
      <tbody>
        {holdings.map(h => (
          <tr key={h.ticker}>
            <td>{h.ticker}</td>
            <td>{h.name}</td>
            <td className="align-right">{formatCurrency(h.price)}</td>
            <td className="align-right">{formatCurrency(h.value)}</td>
            <td className={`align-right ${h.dayChange >= 0 ? 'positive' : 'negative'}`}>
              {formatPercentage(h.dayChange)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const RecentTransactions: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => (
  <div className="wealth-card">
    <h2>Recent Transactions</h2>
    <ul className="transaction-list">
      {transactions.map(t => (
        <li key={t.id} className="transaction-item">
          <div className="transaction-details">
            <span className="transaction-security">{t.security}</span>
            <span className="transaction-type-date">{t.type} &bull; {t.date}</span>
          </div>
          <span className={`transaction-amount ${t.amount >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(t.amount)}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  // In a real app, you'd fetch this data. Here we use the mock data.
  const [portfolio] = useState(mockPortfolioData);

  return (
    <>
      <style>{AppStyles}</style>
      <div className="wealth-app-container">
        <Header />
        <main>
          <div className="wealth-grid">
            <PortfolioSummary data={portfolio} />
            <AssetAllocationChart assets={portfolio.assetAllocation} />
            <HoldingsTable holdings={portfolio.holdings} />
            <RecentTransactions transactions={portfolio.transactions} />
          </div>
        </main>
      </div>
    </>
  );
};

export default App;