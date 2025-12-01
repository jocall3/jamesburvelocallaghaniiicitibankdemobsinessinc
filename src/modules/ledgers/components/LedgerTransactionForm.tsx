```typescript
import React, { useState, useCallback } from 'react';
import {
  TextField,
  Button,
  Grid,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Box,
  Typography,
  IconButton,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';

// Assuming necessary types are imported or defined elsewhere
// e.g., LedgerTransactionCreateRequest, LedgerEntryCreateRequest, Currency
type LedgerEntryCreateRequest = {
  amount: number;
  direction: 'credit' | 'debit';
  ledger_account_id: string;
  lock_version?: number | null;
  pending_balance_amount?: Record<string, number> | null;
  posted_balance_amount?: Record<string, number> | null;
  available_balance_amount?: Record<string, number> | null;
  show_resulting_ledger_account_balances?: boolean | null;
};

type LedgerTransactionCreateRequest = {
  description?: string | null;
  status: 'archived' | 'pending' | 'posted';
  metadata?: Record<string, string> | null;
  effective_date: string; // YYYY-MM-DD format
  ledger_entries: LedgerEntryCreateRequest[];
  external_id?: string;
  ledgerable_type?:
    | 'counterparty'
    | 'expected_payment'
    | 'incoming_payment_detail'
    | 'internal_account'
    | 'line_item'
    | 'paper_item'
    | 'payment_order'
    | 'payment_order_attempt'
    | 'return'
    | 'reversal'
    | null;
  ledgerable_id?: string | null; // UUID
};

// Mock ledger account options for demonstration
const MOCK_LEDGER_ACCOUNTS = [
  { id: 'ledger-account-1', name: 'Cash - USD', currency: 'USD' },
  { id: 'ledger-account-2', name: 'A/R - Customer X', currency: 'USD' },
  { id: 'ledger-account-3', name: 'Revenue - Sales', currency: 'USD' },
];

const initialEntry: LedgerEntryCreateRequest = {
  amount: 0,
  direction: 'credit',
  ledger_account_id: MOCK_LEDGER_ACCOUNTS[0]?.id || '',
};

const initialTransaction: LedgerTransactionCreateRequest = {
  description: '',
  status: 'pending',
  effective_date: new Date().toISOString().split('T')[0], // Today's date
  ledger_entries: [initialEntry],
  metadata: {},
};

const LedgerTransactionForm: React.FC = () => {
  const [transactionData, setTransactionData] = useState<LedgerTransactionCreateRequest>(
    initialTransaction
  );

  const updateTransactionField = useCallback(
    (field: keyof LedgerTransactionCreateRequest, value: any) => {
      setTransactionData((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );

  const updateEntry = useCallback(
    (index: number, field: keyof LedgerEntryCreateRequest, value: any) => {
      setTransactionData((prev) => {
        const newEntries = [...prev.ledger_entries];
        (newEntries[index] as any)[field] = value;
        return { ...prev, ledger_entries: newEntries };
      });
    },
    []
  );

  const addEntry = useCallback(() => {
    setTransactionData((prev) => ({
      ...prev,
      ledger_entries: [
        ...prev.ledger_entries,
        {
          ...initialEntry,
          ledger_account_id: MOCK_LEDGER_ACCOUNTS[0]?.id || '',
        },
      ],
    }));
  }, []);

  const removeEntry = useCallback((index: number) => {
    setTransactionData((prev) => ({
      ...prev,
      ledger_entries: prev.ledger_entries.filter((_, i) => i !== index),
    }));
  }, []);

  const handleMetadataChange = useCallback(
    (key: string, value: string | null, entryIndex?: number) => {
      setTransactionData((prev) => {
        let newMetadata: Record<string, string> = {};
        let newEntries = [...prev.ledger_entries];

        if (entryIndex !== undefined) {
          // Updating entry-level metadata (hypothetical, as schema shows top-level metadata)
          // If metadata was on entries, logic would go here.
          // For now, we assume metadata is only on the transaction object as per the schema.
          return prev;
        } else {
          // Updating top-level transaction metadata
          newMetadata = { ...prev.metadata };
          if (value === '' || value === null) {
            delete newMetadata[key];
          } else {
            newMetadata[key] = value;
          }
          return { ...prev, metadata: newMetadata };
        }
      });
    },
    []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting Ledger Transaction:', transactionData);
    // API call logic here using transactionData
  };

  const handleMetadataInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const [key, indexStr] = name.split('_');

    if (indexStr === undefined) {
      // Top-level metadata
      handleMetadataChange(key, value);
    } else {
      // Entry-specific metadata (if we supported it, which the schema doesn't explicitly show for entries)
      // We will stick to the schema where metadata is on the main transaction object.
    }
  };

  // Helper for managing top-level metadata inputs dynamically
  const dynamicMetadataKeys = Object.keys(transactionData.metadata || {});

  return (
    <Box sx={{ p: 3, maxWidth: 900, margin: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        Create Ledger Transaction
      </Typography>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Transaction Details */}
          <Grid item xs={12}>
            <Typography variant="h6">Transaction Details</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Description"
              fullWidth
              value={transactionData.description || ''}
              onChange={(e) => updateTransactionField('description', e.target.value)}
              multiline
              rows={2}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                value={transactionData.status}
                label="Status"
                onChange={(e) => updateTransactionField('status', e.target.value as LedgerTransactionCreateRequest['status'])}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="posted">Posted</MenuItem>
                <MenuItem value="archived">Archived</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Effective Date"
              type="date"
              fullWidth
              value={transactionData.effective_date}
              onChange={(e) => updateTransactionField('effective_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="External ID (Optional)"
              fullWidth
              value={transactionData.external_id || ''}
              onChange={(e) => updateTransactionField('external_id', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel id="ledgerable-type-label">Ledgerable Type (Optional)</InputLabel>
              <Select
                labelId="ledgerable-type-label"
                value={transactionData.ledgerable_type || ''}
                label="Ledgerable Type"
                onChange={(e) => updateTransactionField('ledgerable_type', e.target.value || null)}
              >
                <MenuItem value="">None</MenuItem>
                {['counterparty', 'expected_payment', 'incoming_payment_detail', 'internal_account', 'line_item', 'paper_item', 'payment_order', 'payment_order_attempt', 'return', 'reversal'].map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Ledgerable ID (Optional)"
              fullWidth
              value={transactionData.ledgerable_id || ''}
              onChange={(e) => updateTransactionField('ledgerable_id', e.target.value || null)}
            />
          </Grid>

          {/* Metadata Fields */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mt: 2 }}>Metadata</Typography>
            <Grid container spacing={2}>
              {dynamicMetadataKeys.map((key) => (
                <Grid item xs={12} sm={6} key={key}>
                  <TextField
                    label={`Metadata Key: ${key}`}
                    name={`${key}`}
                    fullWidth
                    value={transactionData.metadata?.[key] || ''}
                    onChange={handleMetadataInputChange}
                    InputProps={{
                      endAdornment: (
                        <IconButton
                          edge="end"
                          onClick={() => handleMetadataChange(key, null)}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      ),
                    }}
                  />
                </Grid>
              ))}
              <Grid item xs={12} sm={6}>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleMetadataChange(`new_key_${Date.now()}`, '')}
                >
                  Add Metadata Field
                </Button>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Ledger Entries ({transactionData.ledger_entries.length})
              <IconButton color="primary" onClick={addEntry} sx={{ ml: 1 }}>
                <AddIcon />
              </IconButton>
            </Typography>
          </Grid>

          {/* Ledger Entries */}
          {transactionData.ledger_entries.map((entry, index) => (
            <Grid item xs={12} key={index} sx={{ border: '1px solid #eee', p: 2, borderRadius: 1 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle1">Entry {index + 1}</Typography>
                <IconButton
                  edge="end"
                  onClick={() => removeEntry(index)}
                  disabled={transactionData.ledger_entries.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Amount"
                    type="number"
                    fullWidth
                    value={entry.amount}
                    onChange={(e) => updateEntry(index, 'amount', parseFloat(e.target.value) || 0)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel id={`direction-label-${index}`}>Direction</InputLabel>
                    <Select
                      labelId={`direction-label-${index}`}
                      value={entry.direction}
                      label="Direction"
                      onChange={(e) => updateEntry(index, 'direction', e.target.value as 'credit' | 'debit')}
                      required
                    >
                      <MenuItem value="credit">Credit</MenuItem>
                      <MenuItem value="debit">Debit</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel id={`account-label-${index}`}>Ledger Account</InputLabel>
                    <Select
                      labelId={`account-label-${index}`}
                      value={entry.ledger_account_id}
                      label="Ledger Account"
                      onChange={(e) => updateEntry(index, 'ledger_account_id', e.target.value)}
                      required
                    >
                      {MOCK_LEDGER_ACCOUNTS.map((account) => (
                        <MenuItem key={account.id} value={account.id}>
                          {account.name} ({account.currency})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Lock Version (Optional)"
                    type="number"
                    fullWidth
                    value={entry.lock_version || ''}
                    onChange={(e) => updateEntry(index, 'lock_version', e.target.value === '' ? null : parseInt(e.target.value, 10))}
                  />
                </Grid>
              </Grid>
            </Grid>
          ))}

          <Grid item xs={12} sx={{ mt: 2 }}>
            <Button type="submit" variant="contained" color="primary" fullWidth size="large">
              Create Ledger Transaction
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default LedgerTransactionForm;
```