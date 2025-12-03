import React, { useState } from 'react';

// Define basic inline styles to ensure the component is self-contained
// and has no external CSS dependencies.
const styles: { [key: string]: React.CSSProperties } = {
  appContainer: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
    padding: '20px',
    maxWidth: '960px',
    margin: '20px auto',
    backgroundColor: '#1a1a2e', // Dark background
    color: '#e0e0e0', // Light text
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
    border: '1px solid #0f3460', // Subtle border
  },
  header: {
    textAlign: 'center',
    color: '#e94560', // Accent color
    marginBottom: '30px',
    borderBottom: '1px solid #0f3460',
    paddingBottom: '15px',
  },
  h1: {
    fontSize: '2.5em',
    margin: '0',
    fontWeight: '700',
  },
  nav: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '30px',
  },
  navButton: {
    backgroundColor: '#0f3460',
    color: '#e0e0e0',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
    flexShrink: 0, // Prevent buttons from shrinking
  },
  navButtonHover: {
    backgroundColor: '#2e6090', // Lighter blue on hover
    transform: 'translateY(-2px)',
  },
  navButtonActive: {
    backgroundColor: '#e94560', // Accent color when active
    color: '#ffffff',
    fontWeight: 'bold',
    boxShadow: '0 2px 8px rgba(233, 69, 96, 0.4)',
  },
  contentSection: {
    backgroundColor: '#0f3460',
    padding: '30px',
    borderRadius: '10px',
    minHeight: '250px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    color: '#a0a0a0',
    lineHeight: '1.6',
  },
  contentTitle: {
    color: '#e94560',
    marginBottom: '20px',
    fontSize: '2em',
    fontWeight: '600',
  },
  contentParagraph: {
    fontSize: '1.1em',
    marginBottom: '10px',
  },
  contentEmphasis: {
    fontStyle: 'italic',
    color: '#7a7a7a',
    marginTop: '15px',
  },
  footer: {
    textAlign: 'center',
    marginTop: '40px',
    fontSize: '0.9em',
    color: '#7a7a7a',
    borderTop: '1px solid #0f3460',
    paddingTop: '20px',
  }
};

// Define the types for our navigation views
type View = 'dashboard' | 'wallet' | 'swap' | 'staking' | 'nfts' | 'market';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  // Helper function to get button style including hover/active states
  const getNavButtonStyle = (viewName: View): React.CSSProperties => {
    const isActive = currentView === viewName;
    return {
      ...styles.navButton,
      ...(isActive ? styles.navButtonActive : {}),
    };
  };

  // Helper function for hover effect
  const handleButtonHover = (e: React.MouseEvent<HTMLButtonElement>, viewName: View) => {
    if (currentView !== viewName) {
      Object.assign(e.currentTarget.style, styles.navButtonHover);
    }
  };

  // Helper function for mouse leave effect
  const handleButtonLeave = (e: React.MouseEvent<HTMLButtonElement>, viewName: View) => {
    if (currentView !== viewName) {
      Object.assign(e.currentTarget.style, styles.navButton);
    }
  };

  // Renders content based on the current active view
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <>
            <h2 style={styles.contentTitle}>Crypto & DeFi Dashboard</h2>
            <p style={styles.contentParagraph}>Welcome to your personalized Crypto & DeFi hub.</p>
            <p style={styles.contentParagraph}>View your portfolio, track market trends, and manage your assets.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for real-time data, charts, and portfolio summary)</em></p>
          </>
        );
      case 'wallet':
        return (
          <>
            <h2 style={styles.contentTitle}>Connect Wallet</h2>
            <p style={styles.contentParagraph}>Securely connect your Web3 wallet to manage your digital assets.</p>
            <p style={styles.contentParagraph}>Supports MetaMask, WalletConnect, and other popular providers.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for wallet connection logic, balance display, and transaction history)</em></p>
          </>
        );
      case 'swap':
        return (
          <>
            <h2 style={styles.contentTitle}>Token Swap</h2>
            <p style={styles.contentParagraph}>Exchange cryptocurrencies quickly and efficiently across various networks.</p>
            <p style={styles.contentParagraph}>Powered by leading decentralized exchanges.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for token selection, amount input, slippage settings, and swap execution)</em></p>
          </>
        );
      case 'staking':
        return (
          <>
            <h2 style={styles.contentTitle}>Staking & Yield Farming</h2>
            <p style={styles.contentParagraph}>Earn passive income by staking your tokens or participating in yield farming protocols.</p>
            <p style={styles.contentParagraph}>Discover high-yield opportunities with transparent APYs.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for staking pools, APY display, lock-up periods, and stake/unstake actions)</em></p>
          </>
        );
      case 'nfts':
        return (
          <>
            <h2 style={styles.contentTitle}>NFT Gallery</h2>
            <p style={styles.contentParagraph}>Explore and manage your Non-Fungible Tokens.</p>
            <p style={styles.contentParagraph}>View your collection, track rarity, and discover new drops.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for NFT display, details, filtering, and marketplace integration)</em></p>
          </>
        );
      case 'market':
        return (
          <>
            <h2 style={styles.contentTitle}>Market Data</h2>
            <p style={styles.contentParagraph}>Access real-time price data, charts, and analytics for various cryptocurrencies.</p>
            <p style={styles.contentParagraph}>Stay informed with the latest market movements and news.</p>
            <p style={styles.contentEmphasis}><em>(Placeholder for crypto price feeds, interactive charts, market cap, volume, and news)</em></p>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <h1 style={styles.h1}>Crypto & DeFi Micro-Frontend</h1>
      </header>

      <nav style={styles.nav}>
        {['dashboard', 'wallet', 'swap', 'staking', 'nfts', 'market'].map((view) => (
          <button
            key={view}
            style={getNavButtonStyle(view as View)}
            onClick={() => setCurrentView(view as View)}
            onMouseEnter={(e) => handleButtonHover(e, view as View)}
            onMouseLeave={(e) => handleButtonLeave(e, view as View)}
          >
            {view.charAt(0).toUpperCase() + view.slice(1)}
          </button>
        ))}
      </nav>

      <main style={styles.contentSection}>
        {renderContent()}
      </main>

      <footer style={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Crypto & DeFi App. All rights reserved.</p>
        <p><em>This is a self-contained micro-frontend component, designed for seamless integration.</em></p>
      </footer>
    </div>
  );
};

export default App;