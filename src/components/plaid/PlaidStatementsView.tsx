```typescript
import React, { useState, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  CircularProgress,
  Typography,
  Alert,
  Paper,
} from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';

// Type definitions based on the Plaid API response for /statements/list
interface PlaidStatement {
  statement_id: string;
  month: number;
  year: number;
}

interface PlaidAccountWithStatements {
  account_id: string;
  account_mask: string | null;
  account_name: string;
  statements: PlaidStatement[];
}

interface StatementsListApiResponse {
  accounts: PlaidAccountWithStatements[];
  item_id: string;
  request_id: string;
}

// Flattened data structure for the DataGrid rows
interface StatementRow {
  id: string; // Unique ID for the grid, using statement_id
  accountId: string;
  accountName: string;
  accountMask: string | null;
  year: number;
  month: number;
}

const PlaidStatementsView: React.FC = () => {
  const [accessToken, setAccessToken] = useState<string>('');
  const [statements, setStatements] = useState<StatementRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<Record<string, boolean>>({});

  const handleFetchStatements = useCallback(async () => {
    if (!accessToken) {
      setError('Access Token is required.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatements([]);

    try {
      const response = await fetch('/api/plaid/statements/list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ access_token: accessToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.error_message || 'Failed to fetch statements.');
      }

      const apiResponse = data as StatementsListApiResponse;
      
      // Flatten the nested statements structure for the DataGrid
      const flattenedStatements = apiResponse.accounts.flatMap(account =>
        account.statements.map(statement => ({
          id: statement.statement_id,
          accountId: account.account_id,
          accountName: account.account_name,
          accountMask: account.account_mask,
          year: statement.year,
          month: statement.month,
        }))
      );

      if (flattenedStatements.length === 0) {
        setError('No statements found for this item.');
      }

      setStatements(flattenedStatements);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const handleDownloadPdf = useCallback(async (statementId: string, year: number, month: number) => {
    setDownloading(prev => ({ ...prev, [statementId]: true }));
    setError(null);

    try {
      const response = await fetch('/api/plaid/statements/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_token: accessToken,
          statement_id: statementId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.error_message || 'Failed to download PDF.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Format month with leading zero if needed
      const formattedMonth = month.toString().padStart(2, '0');
      a.download = `statement-${year}-${formattedMonth}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during download.');
    } finally {
      setDownloading(prev => ({ ...prev, [statementId]: false }));
    }
  }, [accessToken]);

  const columns: GridColDef[] = [
    { field: 'accountName', headerName: 'Account Name', flex: 1, minWidth: 200 },
    { field: 'accountMask', headerName: 'Mask', width: 100 },
    { field: 'year', headerName: 'Year', width: 100 },
    { field: 'month', headerName: 'Month', width: 100 },
    {
      field: 'actions',
      headerName: 'Download',
      width: 180,
      sortable: false,
      renderCell: (params: GridRenderCellParams<any, StatementRow>) => {
        const statementId = params.row.id;
        const isDownloading = downloading[statementId] || false;
        
        return (
          <Button
            variant="contained"
            size="small"
            onClick={() => handleDownloadPdf(statementId, params.row.year, params.row.month)}
            disabled={isDownloading}
            startIcon={isDownloading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {isDownloading ? 'Downloading...' : 'Download PDF'}
          </Button>
        );
      },
    },
  ];

  return (
    <Paper elevation={3} sx={{ p: 3, width: '100%' }}>
      <Typography variant="h5" gutterBottom>
        Plaid Account Statements
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter an access token to retrieve a list of available statements. You can then download each statement as a PDF.
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <TextField
          label="Access Token"
          variant="outlined"
          fullWidth
          value={accessToken}
          onChange={(e) => setAccessToken(e.target.value)}
          disabled={loading}
          placeholder="access-sandbox-..."
        />
        <Button
          variant="contained"
          onClick={handleFetchStatements}
          disabled={loading || !accessToken}
          sx={{ minWidth: 180, height: 56 }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Fetch Statements'}
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {statements.length > 0 && (
        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={statements}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10, page: 0 },
              },
            }}
            pageSizeOptions={[10, 25, 50]}
            loading={loading}
            autoHeight
          />
        </Box>
      )}
    </Paper>
  );
};

export default PlaidStatementsView;
```