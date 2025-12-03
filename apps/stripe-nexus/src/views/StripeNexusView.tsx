import React, { useState, CSSProperties } from 'react';

// --- SVG Icons (Self-contained) ---

const StripeLogo = ({ style }: { style?: CSSProperties }) => (
    <svg width="52" height="22" viewBox="0 0 52 22" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
        <path d="M41.232 13.164c.08 0 .15-.026.209-.079.059-.052.088-.124.088-.215V3.31c0-.09-.029-.163-.088-.215-.059-.053-.129-.079-.209-.079h-3.765c-.683 0-1.274.24-1.773.72-.5.48-.749 1.068-.749 1.766v1.24h-1.336v-1.16c0-.7-.25-1.29-.749-1.774-.5-.483-1.09-.725-1.773-.725h-3.765c-.08 0-.15.026-.209.079-.059.052-.088.124-.088.215v9.56c0 .09.029.163.088.215.059.053.129.079.209.079h3.765c.683 0 1.274-.24 1.773-.72.5-.48.749-1.068.749-1.766v-1.24h1.336v1.16c0 .7.25 1.29.749 1.774.5.483 1.09.725 1.773.725h3.765z" fill="#635BFF"></path>
        <path d="M22.82 13.164h3.764c.792 0 1.472-.21 2.04-.633.567-.422.851-1.02.851-1.791 0-.47-.11-.89-.33-1.258-.22-.369-.53-.66-.93-.873.5-.205.88-.514 1.14-.927.26-.413.39-.894.39-1.442 0-.73-.28-1.31-.84-1.74-.56-.43-1.24-.64-2.04-.64h-3.98c-.08 0-.15.026-.209.079-.059.052-.088.124-.088.215v9.56c0 .09.029.163.088.215.059.053.129.079.209.079zm2.428-6.962h.58c.337 0 .614.08.83.24.216.16.324.39.324.69 0 .3-.11.54-.33.72-.22.18-.49.27-.82.27h-.583v-1.92zm0 3.843h.72c.386 0 .695.09.927.27.232.18.348.44.348.78 0 .34-.11.6-.33.78-.22.18-.52.27-.91.27h-.753v-2.1z" fill="#635BFF"></path>
        <path d="M17.496 10.124h4.19V13.11c0 .09.03.163.09.215.06.053.13.079.21.079h1.33V3.31c0-.09-.03-.163-.09-.215-.06-.053-.13-.079-.21-.079h-5.73c-.08 0-.15.026-.209.079-.059.052-.088.124-.088.215v9.56c0 .09.029.163.088.215.059.053.129.079.209.079h1.33V10.124z" fill="#635BFF"></path>
        <path d="M10.79 3.095c-.08 0-.15.026-.209.079-.059.052-.088.124-.088.215v9.56c0 .09.029.163.088.215.059.053.129.079.209.079h1.336v2.986c0 .09.03.163.09.215.06.053.13.079.21.079h1.336v-2.986c.08 0 .15-.026.209-.079.059-.052.088-.124.088-.215V3.31c0-.09-.029-.163-.088-.215-.059-.053-.129-.079-.209-.079H10.79z" fill="#635BFF"></path>
        <path d="M.209 3.095C.15 3.12.12 3.172.12 3.225L4.13 21.77c.02.09.08.15.18.17l.11.02h3.87c.68 0 1.27-.24 1.77-.72.5-.48.75-1.07.75-1.77V3.31c0-.09-.03-.163-.09-.215-.06-.053-.13-.079-.21-.079H.209zm4.02 10.07L1.49 3.9h3.87v9.265H4.23z" fill="#635BFF"></redacted>
    </svg>
);

const DashboardIcon = ({ style }: { style?: CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
);

const BillingIcon = ({ style }: { style?: CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
);

const ReportingIcon = ({ style }: { style?: CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
);

const DeveloperIcon = ({ style }: { style?: CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
);

const SettingsIcon = ({ style }: { style?: CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
);

// --- Type Definitions ---
type View = 'dashboard' | 'billing' | 'reporting' | 'developers' | 'settings';

// --- Placeholder View Components ---

const DashboardHome = () => (
    <div>
        <h1 style={styles.contentHeader}>Dashboard Overview</h1>
        <p style={styles.contentSubHeader}>Welcome back! Here's a summary of your account activity.</p>
        <div style={styles.cardGrid}>
            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Total Volume</h3>
                <p style={styles.cardValue}>$1,234,567.89</p>
                <p style={styles.cardChangePositive}>+5.2% vs last month</p>
            </div>
            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Net Revenue</h3>
                <p style={styles.cardValue}>$987,654.32</p>
                <p style={styles.cardChangePositive}>+4.8% vs last month</p>
            </div>
            <div style={styles.card}>
                <h3 style={styles.cardTitle}>New Customers</h3>
                <p style={styles.cardValue}>1,420</p>
                <p style={styles.cardChangeNegative}>-1.1% vs last month</p>
            </div>
             <div style={styles.card}>
                <h3 style={styles.cardTitle}>Active Subscriptions</h3>
                <p style={styles.cardValue}>8,765</p>
                <p style={styles.cardChangePositive}>+120 this month</p>
            </div>
        </div>
    </div>
);

const BillingPortal = () => (
    <div>
        <h1 style={styles.contentHeader}>Billing Management</h1>
        <p style={styles.contentSubHeader}>Manage subscriptions, invoices, and customer billing details.</p>
        <div style={styles.placeholderContent}>
            <p>Billing portal features will be displayed here.</p>
            <p>This includes creating and managing products, pricing plans, and handling customer subscriptions.</p>
        </div>
    </div>
);

const ReportingDashboard = () => (
    <div>
        <h1 style={styles.contentHeader}>Financial Reporting</h1>
        <p style={styles.contentSubHeader}>Analyze your revenue, churn, and other key metrics.</p>
        <div style={styles.placeholderContent}>
            <p>Interactive charts and data tables for financial analysis will be rendered here.</p>
            <p>Users can filter by date range, product, or customer segment.</p>
        </div>
    </div>
);

const DeveloperTools = () => (
    <div>
        <h1 style={styles.contentHeader}>Developer Tools</h1>
        <p style={styles.contentSubHeader}>Access API keys, webhooks, and developer logs.</p>
        <div style={styles.placeholderContent}>
            <p>API Keys:</p>
            <pre style={styles.codeBlock}>pk_test_************************</pre>
            <pre style={styles.codeBlock}>sk_test_************************</pre>
            <p style={{marginTop: '20px'}}>Webhook Endpoints:</p>
            <pre style={styles.codeBlock}>https://api.yourapp.com/stripe-webhooks</pre>
        </div>
    </div>
);

const SettingsPage = () => (
    <div>
        <h1 style={styles.contentHeader}>Settings</h1>
        <p style={styles.contentSubHeader}>Configure your Stripe Nexus integration and account preferences.</p>
        <div style={styles.placeholderContent}>
            <p>Account settings, notification preferences, and team management options will be available here.</p>
        </div>
    </div>
);

// --- Main View Component ---

const StripeNexusView: React.FC = () => {
    const [activeView, setActiveView] = useState<View>('dashboard');

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardHome />;
            case 'billing':
                return <BillingPortal />;
            case 'reporting':
                return <ReportingDashboard />;
            case 'developers':
                return <DeveloperTools />;
            case 'settings':
                return <SettingsPage />;
            default:
                return <DashboardHome />;
        }
    };

    const NavItem = ({ view, icon, label }: { view: View; icon: React.ReactNode; label: string }) => (
        <button
            style={activeView === view ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => setActiveView(view)}
        >
            {icon}
            <span style={styles.navItemLabel}>{label}</span>
        </button>
    );

    return (
        <div style={styles.container}>
            <nav style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <StripeLogo />
                    <span style={styles.sidebarTitle}>Nexus</span>
                </div>
                <div style={styles.navGroup}>
                    <NavItem view="dashboard" icon={<DashboardIcon />} label="Dashboard" />
                    <NavItem view="billing" icon={<BillingIcon />} label="Billing" />
                    <NavItem view="reporting" icon={<ReportingIcon />} label="Reporting" />
                </div>
                <div style={styles.navGroup}>
                     <h4 style={styles.navGroupTitle}>DEVELOPER</h4>
                    <NavItem view="developers" icon={<DeveloperIcon />} label="Developers" />
                </div>
                 <div style={styles.sidebarFooter}>
                    <NavItem view="settings" icon={<SettingsIcon />} label="Settings" />
                </div>
            </nav>
            <main style={styles.mainContent}>
                {renderContent()}
            </main>
        </div>
    );
};

// --- Styles (Self-contained) ---

const styles: { [key: string]: CSSProperties } = {
    container: {
        display: 'flex',
        height: '100vh',
        width: '100vw',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        backgroundColor: '#F8F9FA',
        color: '#212529',
    },
    sidebar: {
        width: '240px',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #DEE2E6',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 12px',
    },
    sidebarHeader: {
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px 24px 12px',
    },
    sidebarTitle: {
        fontSize: '20px',
        fontWeight: 600,
        marginLeft: '10px',
        color: '#495057',
    },
    navGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        marginBottom: '24px',
    },
    navGroupTitle: {
        fontSize: '11px',
        fontWeight: 600,
        color: '#868E96',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        margin: '0 0 8px 12px',
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '10px 12px',
        borderRadius: '6px',
        textDecoration: 'none',
        color: '#495057',
        backgroundColor: 'transparent',
        border: 'none',
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease, color 0.2s ease',
    },
    navItemActive: {
        backgroundColor: '#F1F3F5',
        color: '#000',
        fontWeight: 600,
    },
    navItemLabel: {
        marginLeft: '12px',
        fontSize: '14px',
    },
    sidebarFooter: {
        marginTop: 'auto',
    },
    mainContent: {
        flex: 1,
        padding: '40px',
        overflowY: 'auto',
    },
    contentHeader: {
        fontSize: '28px',
        fontWeight: 700,
        margin: '0 0 8px 0',
        color: '#343A40',
    },
    contentSubHeader: {
        fontSize: '16px',
        color: '#6C757D',
        margin: '0 0 32px 0',
    },
    cardGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '24px',
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: '24px',
        borderRadius: '8px',
        border: '1px solid #E9ECEF',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
    },
    cardTitle: {
        fontSize: '14px',
        fontWeight: 500,
        color: '#6C757D',
        margin: '0 0 8px 0',
    },
    cardValue: {
        fontSize: '28px',
        fontWeight: 600,
        color: '#212529',
        margin: '0 0 8px 0',
    },
    cardChangePositive: {
        fontSize: '13px',
        color: '#28A745',
        margin: 0,
    },
    cardChangeNegative: {
        fontSize: '13px',
        color: '#DC3545',
        margin: 0,
    },
    placeholderContent: {
        backgroundColor: '#FFFFFF',
        padding: '32px',
        borderRadius: '8px',
        border: '1px solid #E9ECEF',
        minHeight: '300px',
        color: '#495057',
        lineHeight: 1.6,
    },
    codeBlock: {
        backgroundColor: '#F1F3F5',
        padding: '12px',
        borderRadius: '4px',
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#343A40',
        border: '1px solid #DEE2E6',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-all',
    },
};

export default StripeNexusView;