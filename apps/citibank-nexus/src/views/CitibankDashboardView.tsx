import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HistoryIcon from '@mui/icons-material/History';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// --- Mock Data Structures (Simulating API Responses) ---

interface Account {
  id: string;
  name: string;
  type: 'Checking' | 'Savings' | 'Credit Card' | 'Investment';
  balance: number;
  currency: string;
  status: 'Active' | 'Inactive' | 'Pending';
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'Debit' | 'Credit';
  accountId: string;
}

interface DashboardData {
  accounts: Account[];
  recentTransactions: Transaction[];
  lastSync: string;
  syncStatus: 'Success' | 'Failure' | 'InProgress';
}

// --- Mock API Functions (Self-Contained Data Fetching) ---

const mockFetchDashboardData = (): Promise<DashboardData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockAccounts: Account[] = [
        { id: 'A1001', name: 'Primary Checking', type: 'Checking', balance: 12543.55, currency: 'USD', status: 'Active' },
        { id: 'A1002', name: 'High-Yield Savings', type: 'Savings', balance: 55000.00, currency: 'USD', status: 'Active' },
        { id: 'C2001', name: 'Citi Double Cash', type: 'Credit Card', balance: -1250.75, currency: 'USD', status: 'Active' },
      ];

      const mockTransactions: Transaction[] = [
        { id: 'T001', date: '2024-07-25', description: 'Amazon Purchase', amount: 150.20, type: 'Debit', accountId: 'C2001' },
        { id: 'T002', date: '2024-07-24', description: 'Salary Deposit', amount: 4500.00, type: 'Credit', accountId: 'A1001' },
        { id: 'T003', date: '2024-07-23', description: 'Rent Payment', amount: 2200.00, type: 'Debit', accountId: 'A1001' },
        { id: 'T004', date: '2024-07-22', description: 'Transfer to Savings', amount: 1000.00, type: 'Debit', accountId: 'A1001' },
      ];

      resolve({
        accounts: mockAccounts,
        recentTransactions: mockTransactions,
        lastSync: new Date().toLocaleString(),
        syncStatus: 'Success',
      });
    }, 1500); // Simulate network delay
  });
};

// --- Components ---

const AccountSummaryCard: React.FC<{ account: Account }> = ({ account }) => {
  const getIcon = (type: Account['type']) => {
    switch (type) {
      case 'Checking':
      case 'Savings':
        return <AccountBalanceIcon color="primary" />;
      case 'Credit Card':
        return <CreditCardIcon color="secondary" />;
      case 'Investment':
        return <AttachMoneyIcon color="success" />;
      default:
        return <AccountBalanceIcon />;
    }
  };

  const balanceColor = account.balance < 0 ? 'error.main' : 'success.main';

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={1}>
          {getIcon(account.type)}
          <Typography variant="h6" component="div" sx={{ ml: 1 }}>
            {account.name}
          </Typography>
        </Box>
        <Typography color="text.secondary" gutterBottom>
          {account.type} ({account.id.slice(-4)})
        </Typography>
        <Typography variant="h4" sx={{ color: balanceColor, mt: 2 }}>
          {new Intl.NumberFormat('en-US', { style: 'currency', currency: account.currency }).format(account.balance)}
        </Typography>
        <Chip
          label={account.status}
          size="small"
          color={account.status === 'Active' ? 'success' : 'warning'}
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
};

const RecentTransactionsList: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Recent Activity
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <List disablePadding>
          {transactions.map((tx) => (
            <ListItem key={tx.id} disablePadding sx={{ py: 1 }}>
              <ListItemIcon>
                <HistoryIcon color={tx.type === 'Debit' ? 'error' : 'success'} />
              </ListItemIcon>
              <ListItemText
                primary={tx.description}
                secondary={tx.date}
              />
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 'bold',
                  color: tx.type === 'Debit' ? 'error.main' : 'success.main',
                }}
              >
                {tx.type === 'Debit' ? '-' : '+'}
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(tx.amount))}
              </Typography>
            </ListItem>
          ))}
        </List>
        {transactions.length === 0 && (
          <Typography color="text.secondary" align="center" sx={{ py: 2 }}>
            No recent transactions found.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

// --- Main View Component ---

const CitibankDashboardView: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dashboardData = await mockFetchDashboardData();
      setData(dashboardData);
    } catch (err) {
      console.error('Failed to fetch Citibank data:', err);
      setError('Could not connect to Citibank Nexus service. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    fetchData();
  };

  if (loading && !data) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading Citibank Dashboard...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Citibank Nexus Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {data && (
        <>
          {/* Sync Status Bar */}
          <Box mb={4} p={2} sx={{ backgroundColor: 'background.paper', borderRadius: 1, border: '1px solid #e0e0e0' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Last Sync: {data.lastSync}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} textAlign={{ xs: 'left', sm: 'right' }}>
                <Chip
                  icon={data.syncStatus === 'Success' ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
                  label={`Status: ${data.syncStatus}`}
                  color={data.syncStatus === 'Success' ? 'success' : 'error'}
                  variant="outlined"
                />
              </Grid>
            </Grid>
          </Box>

          {/* Account Summaries */}
          <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
            Account Balances
          </Typography>
          <Grid container spacing={3} mb={4}>
            {data.accounts.map((account) => (
              <Grid item xs={12} md={4} key={account.id}>
                <AccountSummaryCard account={account} />
              </Grid>
            ))}
          </Grid>

          {/* Recent Transactions */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <RecentTransactionsList transactions={data.recentTransactions} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
                  Transfer Funds
                </Button>
                <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
                  Pay Bills
                </Button>
                <Button fullWidth variant="outlined">
                  View Statements
                </Button>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
};

export default CitibankDashboardView;