```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, List, ListItem, ListItemText, CircularProgress, Alert, Button, Pagination } from '@mui/material';
import { Ledger, listLedgers } from '../../../api/moderntreasury';
import { useApi } from '../../../context/ApiContext';

interface LedgerBrowserProps {
  onSelectLedger: (ledger: Ledger) => void;
}

const PAGE_SIZE = 10;

const LedgerBrowser: React.FC<LedgerBrowserProps> = ({ onSelectLedger }) => {
  const { api } = useApi();
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [prevCursors, setPrevCursors] = useState<Array<string | null>>([null]);

  const fetchLedgers = useCallback(async (cursor: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await listLedgers(api, {
        after_cursor: cursor || undefined,
        per_page: PAGE_SIZE,
      });

      const data = response.data;
      const nextCursorHeader = response.headers['x-after-cursor'] as string || null;

      setLedgers(data);
      setNextCursor(nextCursorHeader);
    } catch (err) {
      console.error('Failed to fetch ledgers:', err);
      setError('Failed to load ledgers. Please check your API connection.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    // Initial fetch (cursor is null)
    fetchLedgers(prevCursors[currentPage - 1]);
  }, [currentPage, prevCursors, fetchLedgers]);

  const handleNextPage = () => {
    if (nextCursor) {
      setPrevCursors(prev => [...prev, prevCursors[currentPage - 1]]);
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setPrevCursors(prev => prev.slice(0, -1));
      setCurrentPage(prev => prev - 1);
    }
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    // Since we only track prev cursors, we only allow going back one page at a time.
    // Full pagination would require tracking all 'before_cursor' or fetching full list (impractical).
    if (page > currentPage) {
      handleNextPage();
    } else if (page < currentPage) {
      handlePrevPage();
    }
  };

  if (loading && ledgers.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
      <Typography variant="h6" gutterBottom>
        Available Ledgers
      </Typography>
      
      {ledgers.length === 0 ? (
        <Typography>No ledgers found.</Typography>
      ) : (
        <List dense>
          {ledgers.map((ledger) => (
            <ListItem
              key={ledger.id}
              onClick={() => onSelectLedger(ledger)}
              sx={{
                cursor: 'pointer',
                '&:hover': { backgroundColor: '#f0f0f0' },
              }}
            >
              <ListItemText
                primary={ledger.name}
                secondary={`ID: ${ledger.id}`}
              />
            </ListItem>
          ))}
        </List>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        {/* Simple Previous/Next buttons for cursor-based pagination */}
        <Button onClick={handlePrevPage} disabled={currentPage === 1} sx={{ mr: 1 }}>
          Previous
        </Button>
        <Button onClick={handleNextPage} disabled={!nextCursor}>
          Next
        </Button>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
         <Typography variant="caption">Page {currentPage}</Typography>
      </Box>
    </Box>
  );
};

export default LedgerBrowser;
```