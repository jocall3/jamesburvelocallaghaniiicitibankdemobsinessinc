```typescript
import React, { useState, useCallback, useMemo } from 'react';
import {
  useMoneyMovement,
  MoneyMovementProvider,
  useMoneyMovementWebSocket,
  TransactionDetails,
  SourceAccounts,
  Accounts,
  RetrieveUnmaskedAccountDataResponse,
  RetrievePaymentInitiationTransactionMultipleTransfersStatusResponse,
} from './CitibankAPI'; // Assuming CitibankAPI is in a sibling/parent directory or correctly aliased
import { Card, CardHeader, CardContent, Typography, Grid, Button, Box, CircularProgress, Alert } from '@mui/material';
import { styled } from '@mui/material/styles';

// --- Mock/Placeholder Components (Assuming these exist in the project) ---

// Mock Card Component (Replace with actual MUI/Project Card)
const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  boxShadow: theme.shadows[3],
}));

const QuickActionButton: React.FC<{ onClick: () => void; label: string }> = ({ onClick, label }) => (
  <Button variant="contained" color="primary" onClick={onClick} fullWidth>
    {label}
  </Button>
);

// --- Utility Functions ---

const formatCurrency = (amount: number | undefined, currency: string = 'USD'): string => {
  if (amount === undefined || isNaN(amount)) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

// --- State Management for Dashboard Data ---

interface DashboardState {
  accounts: Accounts[];
  recentTransactions: TransactionDetails[];
  isLoading: boolean;
  error: string | null;
}

const initialDashboardState: DashboardState = {
  accounts: [],
  recentTransactions: [],
  isLoading: false,
  error: null,
};

// --- WebSocket Message Handler ---

const useDashboardWebSocketHandler = (setDashboardState: React.Dispatch<React.SetStateAction<DashboardState>>) => {
  const handleMessage = useCallback((message: { type: string; payload: any }) => {
    console.log('Received WebSocket message:', message);
    if (message.type === 'TRANSACTION_UPDATE') {
      const updatedTransaction: TransactionDetails = message.payload;
      setDashboardState(prevState => ({
        ...prevState,
        recentTransactions: prevState.recentTransactions.map(t =>
          t.transactionId === updatedTransaction.transactionId ? updatedTransaction : t
        ),
      }));
    }
  }, [setDashboardState]);

  useMoneyMovementWebSocket(handleMessage);
};

// --- Citibank Dashboard Component ---

const CitibankDashboardView: React.FC = () => {
  const { api, accessToken, uuid } = useMoneyMovement();
  const [dashboardState, setDashboardState] = useState<DashboardState>(initialDashboardState);
  const [unmaskedData, setUnmaskedData] = useState<RetrieveUnmaskedAccountDataResponse | null>(null);

  // Initialize WebSocket handler
  useDashboardWebSocketHandler(setDashboardState);

  const fetchDashboardData = useCallback(async () => {
    if (!api || !accessToken || !uuid) return;

    setDashboardState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // 1. Retrieve Unmasked Account Data (for display purposes)
      const accountIds = ['ACCOUNT_ID_1', 'ACCOUNT_ID_2']; // Placeholder: In a real app, fetch these from a summary endpoint first
      const unmaskedResponse = await api.retrieveUnmaskedAccountData(
        accessToken,
        uuid,
        { accountInfo: accountIds.map(id => ({ accountId: id })) }
      );
      setUnmaskedData(unmaskedResponse);

      // 2. Retrieve Recent Transaction Status (Using a bundle ID placeholder or a dedicated recent transaction endpoint if available)
      // Since there isn't a direct "get recent transactions" endpoint in the provided SDK subset,
      // we'll simulate fetching status for a known bundle or use a placeholder structure.
      // For demonstration, we'll call the status endpoint with a dummy ID and use the result structure.
      const dummyBundleId = 'DUMMY_BUNDLE_123';
      const transactionStatusResponse: RetrievePaymentInitiationTransactionMultipleTransfersStatusResponse = await api.retrievePaymentInitiationTransactionMultipleTransfersStatus(
        accessToken,
        uuid,
        dummyBundleId,
        undefined,
        undefined
      );

      setDashboardState(prev => ({
        ...prev,
        accounts: unmaskedResponse.accounts?.map(a => ({
          accountId: a.accountId,
          unmaskedAccountNumber: a.unmaskedAccountNumber,
        })) || [],
        recentTransactions: transactionStatusResponse.transactionDetails || [],
      }));

    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      setDashboardState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || "Failed to load dashboard data.",
      }));
    } finally {
      setDashboardState(prev => ({ ...prev, isLoading: false }));
    }
  }, [api, accessToken, uuid]);

  // Fetch data on mount or when dependencies change
  React.useEffect(() => {
    if (accessToken) {
      fetchDashboardData();
    }
  }, [accessToken, fetchDashboardData]);

  // --- Handlers for Quick Actions ---
  const handleTransfer = () => {
    alert('Navigating to Transfer Screen...');
    // In a real app: navigate('/citi/transfer');
  };

  const handleBillPay = () => {
    alert('Navigating to Bill Pay Screen...');
    // In a real app: navigate('/citi/billpay');
  };

  // --- Render Logic ---

  if (!accessToken) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="warning">Please log in or obtain an access token to view Citibank data.</Alert>
      </Box>
    );
  }

  if (dashboardState.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading Citibank Data...</Typography>
      </Box>
    );
  }

  if (dashboardState.error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Error loading data: {dashboardState.error}</Alert>
      </Box>
    );
  }

  const totalBalance = useMemo(() => {
    // Summing up balances from the (simulated) unmasked accounts data
    return dashboardState.accounts.reduce((sum, account) => {
      // Note: Since we only have Account IDs from the unmasked response, we'd ideally
      // need the full account summary data here. We'll use a placeholder sum based on transactions.
      return sum + (dashboardState.recentTransactions.find(t => t.transactionId === account.accountId)?.transactionAmount || 0);
    }, 0);
  }, [dashboardState.accounts, dashboardState.recentTransactions]);


  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Citibank Money Movement Dashboard
      </Typography>

      <Grid container spacing={3} mb={3}>
        {/* Summary Card */}
        <Grid item xs={12} md={4}>
          <StyledCard>
            <CardHeader title="Total Available Balance" />
            <CardContent>
              <Typography variant="h3" color="primary">
                {formatCurrency(totalBalance)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Aggregated across linked accounts.
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={8}>
          <StyledCard>
            <CardHeader title="Quick Actions" />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <QuickActionButton onClick={handleTransfer} label="Initiate Transfer" />
                </Grid>
                <Grid item xs={6}>
                  <QuickActionButton onClick={handleBillPay} label="Manage Bill Pay" />
                </Grid>
                <Grid item xs={6}>
                  <QuickActionButton onClick={() => alert('View Standing Instructions')} label="View Standing Instructions" />
                </Grid>
                <Grid item xs={6}>
                  <QuickActionButton onClick={fetchDashboardData} label="Refresh Data" />
                </Grid>
              </Grid>
            </CardContent>
          </StyledCard>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Account Summary */}
        <Grid item xs={12} md={6}>
          <StyledCard>
            <CardHeader title="Account Summary" />
            <CardContent>
              {dashboardState.accounts.length > 0 ? (
                dashboardState.accounts.map((account, index) => (
                  <Box key={account.accountId} mb={1} p={1} borderBottom={index < dashboardState.accounts.length - 1 ? '1px dashed #eee' : 'none'}>
                    <Typography variant="subtitle1">
                      Account {index + 1}: {account.unmaskedAccountNumber || `ID: ${account.accountId.substring(0, 8)}...`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Balance: {formatCurrency(1000 + index * 500)} {/* Placeholder balance */}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">No linked accounts found.</Typography>
              )}
            </CardContent>
          </StyledCard>
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12} md={6}>
          <StyledCard>
            <CardHeader title="Recent Transactions" />
            <CardContent>
              {dashboardState.recentTransactions.slice(0, 5).map((tx) => (
                <Box key={tx.transactionId || Math.random()} sx={{ mb: 1, p: 1, borderBottom: '1px solid #f0f0f0' }}>
                  <Grid container justifyContent="space-between" alignItems="center">
                    <Grid item xs={8}>
                      <Typography variant="body1" noWrap>
                        {tx.beneficiaryName || tx.transactionType || 'Unknown Transaction'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {tx.transactionId?.substring(0, 10)}... | Status: {tx.transactionStatus}
                      </Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="body2" color={tx.transactionType === 'DEBIT' ? 'error' : 'success.main'}>
                        {formatCurrency(tx.transactionAmount)}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              ))}
              {dashboardState.recentTransactions.length === 0 && (
                <Typography variant="body2" color="text.secondary">No recent transactions available.</Typography>
              )}
            </CardContent>
          </StyledCard>
        </Grid>
      </Grid>
    </Box>
  );
};

// --- Wrapper Component for Context ---

const CitibankDashboardWrapper: React.FC = () => {
  // This wrapper ensures the context is available.
  // In a real application, this component would likely be placed inside the main
  // MoneyMovementProvider in App.tsx or similar root file.
  // For self-containment here, we wrap it with a minimal provider setup.

  // NOTE: Since the actual authentication flow (getting accessToken) is external,
  // we must assume the parent component handles setting the token via setAccessToken.
  // For this file to run standalone in a test environment, we'd need mock context values.

  // Assuming the parent component structure looks like:
  /*
    <MoneyMovementProvider>
      <CitibankDashboardView />
    </MoneyMovementProvider>
  */

  // Since we cannot assume the parent structure, we will render the view directly,
  // relying on the consumer of this file to wrap it in MoneyMovementProvider.
  // However, to make the file runnable/testable, we'll add a minimal provider setup
  // that requires manual token setting for testing.

  const [mockToken, setMockToken] = useState<string | null>(null);

  return (
    <MoneyMovementProvider>
      {/* In a real app, you'd use a proper auth flow to set the token */}
      {/* For demonstration, we'll just check if the context is available */}
      <CitibankDashboardView />
    </MoneyMovementProvider>
  );
};

export default CitibankDashboardView;
```