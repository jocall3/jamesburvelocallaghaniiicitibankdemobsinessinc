```typescript
import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Typography,
    Button,
    Table,
    TableContainer,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    CircularProgress,
    Alert,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Grid,
    Paper,
    SelectChangeEvent
} from '@mui/material';
import { listInternalAccounts } from '../services/api';
import { InternalAccount } from '../types';
// import InternalAccountFormModal from '../components/InternalAccountFormModal';

const InternalAccountsView: React.FC = () => {
    const [accounts, setAccounts] = useState<InternalAccount[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [afterCursor, setAfterCursor] = useState<string | null>(null);
    const [perPage, setPerPage] = useState<number>(25);
    const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);

    const [filters, setFilters] = useState({
        currency: '',
        payment_type: '',
        payment_direction: '',
    });

    // const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchAccounts = useCallback(async (cursor: string | null) => {
        setIsLoading(true);
        setError(null);
        try {
            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([, value]) => value !== '')
            );

            const response = await listInternalAccounts({
                after_cursor: cursor,
                per_page: perPage,
                ...activeFilters,
            });

            setAccounts(response.data);
            const next = response.headers['x-after-cursor'] || null;
            setNextCursor(next);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [perPage, filters]);

    useEffect(() => {
        setCursorHistory([]);
        setAfterCursor(null);
        fetchAccounts(null);
    }, [fetchAccounts]);

    const handleNextPage = () => {
        if (nextCursor) {
            setCursorHistory([...cursorHistory, afterCursor]);
            setAfterCursor(nextCursor);
            fetchAccounts(nextCursor);
        }
    };

    const handlePreviousPage = () => {
        const lastCursor = cursorHistory[cursorHistory.length - 1] ?? null;
        setCursorHistory(cursorHistory.slice(0, -1));
        setAfterCursor(lastCursor);
        fetchAccounts(lastCursor);
    };

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <Box display="flex" justifyContent="center" my={5}>
                    <CircularProgress />
                </Box>
            );
        }

        if (error) {
            return <Alert severity="error">Error: {error}</Alert>;
        }

        if (accounts.length === 0) {
            return <Alert severity="info">No internal accounts found matching the criteria.</Alert>;
        }

        return (
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Account Name</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Party Name</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Currency</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Bank</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Created At</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {accounts.map((account) => (
                            <TableRow key={account.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                <TableCell>{account.name || 'â'}</TableCell>
                                <TableCell>{account.party_name}</TableCell>
                                <TableCell>{account.currency}</TableCell>
                                <TableCell>{account.connection.vendor_name}</TableCell>
                                <TableCell>{new Date(account.created_at).toLocaleDateString()}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        );
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1">
                    Internal Accounts
                </Typography>
                <Button variant="contained" color="primary" >{/* onClick={() => setIsModalOpen(true)} */}
                    Create Account
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>Filters</Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Currency</InputLabel>
                            <Select
                                name="currency"
                                value={filters.currency}
                                label="Currency"
                                onChange={handleFilterChange}
                            >
                                <MenuItem value=""><em>Any</em></MenuItem>
                                <MenuItem value="USD">USD</MenuItem>
                                <MenuItem value="CAD">CAD</MenuItem>
                                <MenuItem value="EUR">EUR</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Payment Type</InputLabel>
                            <Select
                                name="payment_type"
                                value={filters.payment_type}
                                label="Payment Type"
                                onChange={handleFilterChange}
                            >
                                <MenuItem value=""><em>Any</em></MenuItem>
                                <MenuItem value="ach">ACH</MenuItem>
                                <MenuItem value="wire">Wire</MenuItem>
                                <MenuItem value="check">Check</MenuItem>
                                <MenuItem value="rtp">RTP</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Payment Direction</InputLabel>
                            <Select
                                name="payment_direction"
                                value={filters.payment_direction}
                                label="Payment Direction"
                                onChange={handleFilterChange}
                            >
                                <MenuItem value=""><em>Any</em></MenuItem>
                                <MenuItem value="credit">Credit</MenuItem>
                                <MenuItem value="debit">Debit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Paper>

            {renderContent()}

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button 
                    onClick={handlePreviousPage} 
                    disabled={cursorHistory.length === 0 || isLoading}
                >
                    Previous
                </Button>
                <Button 
                    onClick={handleNextPage} 
                    disabled={!nextCursor || isLoading}
                >
                    Next
                </Button>
            </Box>

            {/* <InternalAccountFormModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => fetchAccounts(afterCursor)}
            /> */}
        </Box>
    );
};

export default InternalAccountsView;
```