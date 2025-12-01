```typescript
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { theme } from './theme';
import Home from './components/Home';
import OpenBanking from './components/OpenBanking';
import Connect from './components/Connect';
import Accounts from './components/Accounts';
import Transactions from './components/Transactions';
import Institutions from './components/Institutions';
import Reports from './components/Reports';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/open-banking" element={<OpenBanking />} />
            <Route path="/connect" element={<Connect />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/institutions" element={<Institutions />} />
            <Route path="/reports" element={<Reports />} />
            {/* Add more routes here as needed */}
            <Route path="*" element={<Home />} /> {/* Fallback route */}
          </Routes>
        </Router>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
```