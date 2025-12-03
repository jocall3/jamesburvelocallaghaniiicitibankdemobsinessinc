import React, { Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes, Outlet } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

// Contexts from shared libraries
import { AuthProvider } from '@neo-bank/auth';
import { DataProvider } from '@neo-bank/data-access';

// Layout components from shell
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Dynamically import Micro-frontends (Remotes)
const LoginApp = React.lazy(() => import('login/Module'));
const DashboardApp = React.lazy(() => import('dashboard/Module'));
const AccountsApp = React.lazy(() => import('accounts/Module'));
const TransactionsApp = React.lazy(() => import('transactions/Module'));
const SettingsApp = React.lazy(() => import('settings/Module'));

// A simple ErrorBoundary to catch rendering errors in children
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    console.error("ErrorBoundary caught an error", error);
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong. Please check the console.</h1>;
    }
    return this.props.children;
  }
}

// A loading spinner component for Suspense fallback
const Loading = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <CircularProgress />
  </Box>
);

// Main application layout with persistent sidebar and header
const AppLayout = () => (
  <div style={{ display: 'flex', height: '100vh', backgroundColor: '#121212', color: 'white' }}>
    <Sidebar />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Header />
      <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
        <Outlet />
      </main>
    </div>
  </div>
);

// Dark theme configuration
const theme = createTheme({
  palette: {
    mode: 'dark',
  },
});

// The main App component orchestrating providers, theme, and routing
function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
              <Suspense fallback={<Loading />}>
                <Routes>
                  {/* Standalone login page without the main layout */}
                  <Route path="/login" element={<LoginApp />} />

                  {/* Authenticated routes nested under the main layout */}
                  <Route element={<AppLayout />}>
                    <Route path="/" element={<DashboardApp />} />
                    <Route path="/dashboard/*" element={<DashboardApp />} />
                    <Route path="/accounts/*" element={<AccountsApp />} />
                    <Route path="/transactions/*" element={<TransactionsApp />} />
                    <Route path="/settings/*" element={<SettingsApp />} />
                    
                    {/* Fallback route for any other authenticated paths */}
                    <Route path="*" element={<DashboardApp />} />
                  </Route>
                </Routes>
              </Suspense>
            </Router>
          </ThemeProvider>
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;