import React from 'react';

const App: React.FC = () => {
  // Dummy data for demonstration purposes. In a real application, this would come from an API.
  const financialData = {
    companyName: "Global Innovations Inc.",
    revenue: 1200000000, // $1.2 Billion
    netIncome: 150000000, // $150 Million
    totalAssets: 800000000, // $800 Million
    totalLiabilities: 300000000, // $300 Million
    shareholderEquity: 500000000, // $500 Million
    marketCap: 2500000000, // $2.5 Billion
    peRatio: 16.67,
    debtToEquity: 0.6,
    roe: 0.30, // Return on Equity (Net Income / Shareholder Equity)
    currentRatio: 2.5, // Current Assets / Current Liabilities
  };

  // Helper function to format currency
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

  // Helper function to format percentages
  const formatPercentage = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

  // Inline styles for a self-contained component without external CSS files or libraries
  const appContainerStyle: React.CSSProperties = {
    fontFamily: "'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
    backgroundColor: '#f4f7f6',
    minHeight: '100vh',
    padding: '20px',
    color: '#333',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    color: '#2c3e50',
    marginBottom: '20px',
    fontSize: '2.5em',
    fontWeight: '600',
  };

  const subHeaderStyle: React.CSSProperties = {
    textAlign: 'center',
    fontSize: '1.1em',
    color: '#666',
    maxWidth: '800px',
    margin: '0 auto 40px auto',
    lineHeight: '1.6',
  };

  const cardsContainerStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    gap: '20px', // Gap between cards
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '25px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    flex: '1 1 calc(33% - 40px)', // For a 3-column layout, accounting for gap
    minWidth: '280px',
    maxWidth: 'calc(33% - 40px)',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '1.5em',
    color: '#333',
    marginBottom: '20px',
    borderBottom: '2px solid #eee',
    paddingBottom: '10px',
    fontWeight: '600',
  };

  const dataItemStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '12px',
    fontSize: '1em',
    padding: '5px 0',
    borderBottom: '1px dashed #f0f0f0',
  };

  const dataLabelStyle: React.CSSProperties = {
    fontWeight: 'bold',
    color: '#555',
  };

  const dataValueStyle: React.CSSProperties = {
    color: '#333',
    fontWeight: '500',
  };

  const listItemStyle: React.CSSProperties = {
    marginBottom: '10px',
    fontSize: '0.95em',
    color: '#444',
    lineHeight: '1.5',
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1em',
    marginTop: 'auto', // Pushes button to the bottom of the card
    width: '100%',
    boxSizing: 'border-box',
    transition: 'background-color 0.2s ease, transform 0.1s ease',
    alignSelf: 'flex-end',
  };

  const buttonHoverStyle: React.CSSProperties = {
    backgroundColor: '#0056b3',
    transform: 'translateY(-1px)',
  };

  const footerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginTop: '50px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
    color: '#888',
    fontSize: '0.9em',
    width: '100%',
    maxWidth: '1200px',
  };

  return (
    <div style={appContainerStyle}>
      <h1 style={headerStyle}>
        Corporate Finance Dashboard
      </h1>

      <p style={subHeaderStyle}>
        Welcome to the Corporate Finance micro-frontend for {financialData.companyName}.
        This dashboard provides a high-level overview of key financial metrics and tools for analysis.
      </p>

      <div style={cardsContainerStyle}>
        {/* Financial Overview Card */}
        <div style={cardStyle}>
          <h2 style={sectionTitleStyle}>Financial Overview</h2>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Revenue:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.revenue)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Net Income:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.netIncome)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Total Assets:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.totalAssets)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Total Liabilities:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.totalLiabilities)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Shareholder Equity:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.shareholderEquity)}</span>
          </div>
        </div>

        {/* Key Ratios Card */}
        <div style={cardStyle}>
          <h2 style={sectionTitleStyle}>Key Ratios</h2>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>P/E Ratio:</span>
            <span style={dataValueStyle}>{financialData.peRatio.toFixed(2)}x</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Debt-to-Equity:</span>
            <span style={dataValueStyle}>{financialData.debtToEquity.toFixed(2)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Market Capitalization:</span>
            <span style={dataValueStyle}>{formatCurrency(financialData.marketCap)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Return on Equity (ROE):</span>
            <span style={dataValueStyle}>{formatPercentage(financialData.roe)}</span>
          </div>
          <div style={dataItemStyle}>
            <span style={dataLabelStyle}>Current Ratio:</span>
            <span style={dataValueStyle}>{financialData.currentRatio.toFixed(2)}</span>
          </div>
        </div>

        {/* Valuation & Capital Budgeting Card */}
        <div style={cardStyle}>
          <h2 style={sectionTitleStyle}>Tools & Concepts</h2>
          <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: 0 }}>
            <li style={listItemStyle}>
              <strong>Discounted Cash Flow (DCF):</strong> Valuation method using future cash flows.
            </li>
            <li style={listItemStyle}>
              <strong>Net Present Value (NPV):</strong> Profitability of a projected investment.
            </li>
            <li style={listItemStyle}>
              <strong>Internal Rate of Return (IRR):</strong> Discount rate making NPV zero.
            </li>
            <li style={listItemStyle}>
              <strong>Capital Asset Pricing Model (CAPM):</strong> Calculates expected return on an asset.
            </li>
            <li style={listItemStyle}>
              <strong>Weighted Average Cost of Capital (WACC):</strong> Average rate of return a company expects to pay.
            </li>
          </ul>
          <button
            style={buttonStyle}
            onMouseOver={(e) => Object.assign(e.currentTarget.style, buttonHoverStyle)}
            onMouseOut={(e) => Object.assign(e.currentTarget.style, buttonStyle)}
            onClick={() => alert('Advanced tools are under development!')}
          >
            Explore Advanced Tools
          </button>
        </div>
      </div>

      <footer style={footerStyle}>
        &copy; {new Date().getFullYear()} Corporate Finance App. All rights reserved.
      </footer>
    </div>
  );
};

export default App;