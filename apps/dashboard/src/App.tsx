import React, { useState, useEffect, useCallback } from 'react';

// --- Page Components ---
// In a larger app, these would be in separate files. For a self-contained
// component, they are defined here.

const OverviewPage = () => (
    <div>
        <h2>Dashboard Overview</h2>
        <p>Welcome to your dashboard. Here's a summary of your activity.</p>
        <div className="card-container">
            <div className="card">
                <h3>Users Online</h3>
                <p className="metric">1,234</p>
            </div>
            <div className="card">
                <h3>Sales Today</h3>
                <p className="metric">$5,678</p>
            </div>
            <div className="card">
                <h3>New Signups</h3>
                <p className="metric">99</p>
            </div>
        </div>
    </div>
);

const AnalyticsPage = () => (
    <div>
        <h2>Analytics</h2>
        <p>Detailed analytics and reports will be displayed here.</p>
        <div className="chart-placeholder">
            <p>Chart Goes Here</p>
        </div>
    </div>
);

const SettingsPage = () => (
    <div>
        <h2>Settings</h2>
        <p>Manage your account and application settings.</p>
        <form>
            <div className="form-group">
                <label htmlFor="username">Username</label>
                <input type="text" id="username" defaultValue="admin" />
            </div>
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input type="email" id="email" defaultValue="admin@example.com" />
            </div>
            <div className="form-group">
                <label>
                    <input type="checkbox" defaultChecked /> Enable Notifications
                </label>
            </div>
            <button type="submit" onClick={(e) => e.preventDefault()}>Save Settings</button>
        </form>
    </div>
);

const NotFoundPage = () => (
    <div>
        <h2>404 - Page Not Found</h2>
        <p>The page you are looking for does not exist within the dashboard.</p>
    </div>
);

// --- Custom Router Logic ---
// A simple router to manage navigation without external dependencies,
// designed for a micro-frontend environment.

const useSimpleRouter = (basePath: string) => {
    const getPath = () => window.location.pathname;
    const [path, setPath] = useState(getPath());

    const handleLocationChange = useCallback(() => {
        setPath(getPath());
    }, []);

    useEffect(() => {
        // Listen for browser back/forward button clicks
        window.addEventListener('popstate', handleLocationChange);
        // A custom event to trigger updates when using pushState
        window.addEventListener('pushstate', handleLocationChange);

        return () => {
            window.removeEventListener('popstate', handleLocationChange);
            window.removeEventListener('pushstate', handleLocationChange);
        };
    }, [handleLocationChange]);

    const navigate = (to: string) => {
        if (to === getPath()) return;
        window.history.pushState({}, '', to);
        window.dispatchEvent(new Event('pushstate'));
    };

    // Determine the active route within this micro-frontend
    const internalPath = path.startsWith(basePath)
        ? path.substring(basePath.length) || '/'
        : '/__mfe_external__'; // Special path if URL is outside our scope

    return { internalPath, navigate };
};


// --- Navigation Link Component ---
// A custom Link component to work with our simple router.

interface LinkProps {
    to: string;
    children: React.ReactNode;
    navigate: (to: string) => void;
    isActive: boolean;
}

const Link: React.FC<LinkProps> = ({ to, children, navigate, isActive }) => {
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        navigate(to);
    };

    return (
        <a
            href={to}
            onClick={handleClick}
            className={isActive ? 'active' : ''}
        >
            {children}
        </a>
    );
};


// --- Main App Component ---

const App = () => {
    // The base path for this micro-frontend.
    const basePath = '/dashboard';
    const { internalPath, navigate } = useSimpleRouter(basePath);

    const renderContent = () => {
        switch (internalPath) {
            case '/':
                return <OverviewPage />;
            case '/analytics':
                return <AnalyticsPage />;
            case '/settings':
                return <SettingsPage />;
            case '/__mfe_external__':
                // This case occurs if the URL changes to something outside this app's
                // basePath. A micro-frontend orchestrator would typically unmount
                // this app. We render nothing to avoid showing a 404 for another app's route.
                return null;
            default:
                return <NotFoundPage />;
        }
    };

    return (
        <>
            <style>{`
                :root {
                    --primary-color: #007bff;
                    --secondary-color: #f8f9fa;
                    --border-color: #dee2e6;
                    --text-color: #212529;
                    --text-light: #6c757d;
                    --card-bg: #ffffff;
                    --shadow: 0 2px 4px rgba(0,0,0,0.075);
                }
                body {
                    margin: 0;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                    background-color: var(--secondary-color);
                    color: var(--text-color);
                }
                .dashboard-layout {
                    display: flex;
                    min-height: 100vh;
                }
                .sidebar {
                    width: 220px;
                    background-color: var(--card-bg);
                    border-right: 1px solid var(--border-color);
                    padding: 20px;
                    flex-shrink: 0;
                }
                .sidebar h1 {
                    font-size: 1.5rem;
                    margin: 0 0 20px 0;
                    color: var(--primary-color);
                }
                .sidebar nav ul {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }
                .sidebar nav li {
                    margin-bottom: 15px;
                }
                .sidebar nav a {
                    font-size: 1rem;
                    color: var(--text-color);
                    text-decoration: none;
                    transition: color 0.2s;
                }
                .sidebar nav a:hover {
                    color: var(--primary-color);
                }
                .sidebar nav a.active {
                    font-weight: bold;
                    color: var(--primary-color);
                }
                .main-content {
                    flex-grow: 1;
                    padding: 30px;
                    overflow-y: auto;
                }
                .card-container {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 20px;
                    margin-top: 20px;
                }
                .card {
                    background-color: var(--card-bg);
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: var(--shadow);
                }
                .card h3 {
                    margin: 0 0 10px 0;
                    font-size: 1rem;
                    color: var(--text-light);
                }
                .card .metric {
                    font-size: 2rem;
                    font-weight: bold;
                    margin: 0;
                }
                .chart-placeholder {
                    background-color: var(--card-bg);
                    border: 1px dashed var(--border-color);
                    height: 300px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--text-light);
                    border-radius: 8px;
                    margin-top: 20px;
                }
                .form-group {
                    margin-bottom: 15px;
                }
                .form-group label {
                    display: block;
                    margin-bottom: 5px;
                }
                .form-group input[type="text"],
                .form-group input[type="email"] {
                    width: 100%;
                    max-width: 400px;
                    padding: 8px;
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                }
                button {
                    background-color: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 15px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 1rem;
                }
                button:hover {
                    opacity: 0.9;
                }
            `}</style>
            <div className="dashboard-layout">
                <aside className="sidebar">
                    <h1>Dashboard</h1>
                    <nav>
                        <ul>
                            <li>
                                <Link to={`${basePath}/`} navigate={navigate} isActive={internalPath === '/'}>
                                    Overview
                                </Link>
                            </li>
                            <li>
                                <Link to={`${basePath}/analytics`} navigate={navigate} isActive={internalPath === '/analytics'}>
                                    Analytics
                                </Link>
                            </li>
                            <li>
                                <Link to={`${basePath}/settings`} navigate={navigate} isActive={internalPath === '/settings'}>
                                    Settings
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </aside>
                <main className="main-content">
                    {renderContent()}
                </main>
            </div>
        </>
    );
};

export default App;