```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardHeader,
    Box,
    Chip,
    Button,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Divider,
    List,
    ListItem,
    ListItemText,
    Tooltip,
    IconButton,
    Stack
} from '@mui/material';
import {
    CheckCircleOutline,
    ErrorOutline,
    HourglassEmpty,
    Cached,
    Block,
    Cancel,
    Send,
    Approval,
    DoneAll,
    ArrowForward,
    AccountBalance,
    ReceiptLong,
    Code,
    HelpOutline,
    History
} from '@mui/icons-material';

// --- MOCK DATA & API --- //
// Based on the OpenAPI specification for a PaymentOrder

/**
 * @typedef {object} PaymentOrder
 * @property {string} id
 * @property {'payment_order'} object
 * @property {boolean} live_mode
 * @property {string} created_at
 * @property {string} updated_at
 * @property {'ach' | 'eft' | 'wire' | 'check' | 'rtp'} type
 * @property {string | null} subtype
 * @property {number} amount
 * @property {'credit' | 'debit'} direction
 * @property {'normal' | 'high'} priority
 * @property {string} originating_account_id
 * @property {string} receiving_account_id
 * @property {string} currency
 * @property {string} effective_date
 * @property {string | null} description
 * @property {string | null} statement_descriptor
 * @property {string | null} remittance_information
 * @property {{[key: string]: string}} metadata
 * @property {'approved' | 'cancelled' | 'completed' | 'denied' | 'failed' | 'needs_approval' | 'pending' | 'processing' | 'returned' | 'reversed' | 'sent'} status
 * @property {string | null} counterparty_id
 * @property {string[]} transaction_ids
 * @property {object | null} current_return
 * @property {string | null} vendor_failure_reason
 * @property {object} originating_account_details
 * @property {object} receiving_account_details
 * @property {object[]} history
 */

const mockPaymentOrderData = {
    id: 'po_123456789xyz',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-10-26T10:00:00Z',
    updated_at: '2023-10-26T12:05:00Z',
    type: 'ach',
    subtype: 'CCD',
    amount: 12550,
    direction: 'credit',
    priority: 'normal',
    originating_account_id: 'ia_abc123',
    receiving_account_id: 'ea_def456',
    currency: 'USD',
    effective_date: '2023-10-27',
    description: 'Quarterly services payment for Project Phoenix.',
    statement_descriptor: 'PHOENIX_Q4',
    remittance_information: 'Invoice #INV-2023-10-554',
    metadata: {
        'project_id': 'phoenix-q4-2023',
        'internal_ref': 'dept-7-payout',
        'approved_by': 'jane.doe@example.com'
    },
    status: 'sent',
    counterparty_id: 'cp_zyx987',
    transaction_ids: ['txn_fedcba987654'],
    current_return: null,
    vendor_failure_reason: null,
    originating_account_details: {
        id: 'ia_abc123',
        name: 'Primary Operating Account',
        party_name: 'Example Corp Inc.',
        account_details: [{ account_number_safe: '...1111' }],
        routing_details: [{ routing_number: '123456789' }],
        connection: { vendor_name: 'First Example Bank' },
    },
    receiving_account_details: {
        id: 'ea_def456',
        party_name: 'Vendor Services LLC',
        account_details: [{ account_number_safe: '...2222' }],
        routing_details: [{ routing_number: '987654321' }],
    },
    history: [
        { status: 'created', timestamp: '2023-10-26T10:00:00Z', user: 'api@example.com' },
        { status: 'needs_approval', timestamp: '2023-10-26T10:00:05Z', system: true },
        { status: 'approved', timestamp: '2023-10-26T11:30:15Z', user: 'jane.doe@example.com' },
        { status: 'processing', timestamp: '2023-10-26T11:45:00Z', system: true },
        { status: 'sent', timestamp: '2023-10-26T12:05:00Z', system: true },
    ]
};

const getPaymentOrderById = async (id: string): Promise<PaymentOrder> => {
    console.log(`Fetching payment order with id: ${id}`);
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay

    if (id === 'not-found-id') {
        throw new Error('Payment Order not found.');
    }

    // Return a copy to prevent mutation issues
    return JSON.parse(JSON.stringify(mockPaymentOrderData));
};

// --- HELPER & UI COMPONENTS --- //

const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
    }).format(amount / 100);
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
    });
};

const STATUS_CONFIG: { [key: string]: { label: string; color: string; icon: React.ReactNode } } = {
    needs_approval: { label: 'Needs Approval', color: 'warning', icon: <Approval /> },
    approved: { label: 'Approved', color: 'info', icon: <CheckCircleOutline /> },
    pending: { label: 'Pending', color: 'warning', icon: <HourglassEmpty /> },
    processing: { label: 'Processing', color: 'info', icon: <Cached /> },
    sent: { label: 'Sent', color: 'primary', icon: <Send /> },
    completed: { label: 'Completed', color: 'success', icon: <DoneAll /> },
    cancelled: { label: 'Cancelled', color: 'default', icon: <Cancel /> },
    denied: { label: 'Denied', color: 'error', icon: <Block /> },
    failed: { label: 'Failed', color: 'error', icon: <ErrorOutline /> },
    returned: { label: 'Returned', color: 'error', icon: <ErrorOutline /> },
    reversed: { label: 'Reversed', color: 'error', icon: <ErrorOutline /> },
};

const StatusChip = ({ status }: { status: string }) => {
    const config = STATUS_CONFIG[status] || { label: status, color: 'default', icon: <HelpOutline /> };
    return <Chip icon={config.icon} label={config.label} color={config.color} />;
};

const DetailItem = ({ label, value, children }: { label: string; value?: string | number | null; children?: React.ReactNode }) => (
    <Grid item xs={12} sm={6}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
            {label}
        </Typography>
        {children || (
            <Typography variant="body1" sx={{ wordWrap: 'break-word' }}>
                {value ?? <Typography component="span" fontStyle="italic">Not available</Typography>}
            </Typography>
        )}
    </Grid>
);

const AccountCard = ({ title, accountId, details, to }: { title: string; accountId: string; details?: any; to: string }) => (
    <Card variant="outlined" sx={{ height: '100%' }}>
        <CardHeader title={title} />
        <CardContent>
            {details ? (
                <>
                    <Typography variant="h6">{details.party_name}</Typography>
                    <Typography color="text.secondary" gutterBottom>
                        {details.connection?.vendor_name}
                    </Typography>
                    <Typography variant="body2">
                        Account: {details.account_details?.[0]?.account_number_safe}
                    </Typography>
                     <Typography variant="body2">
                        Routing: {details.routing_details?.[0]?.routing_number}
                    </Typography>
                    <Box mt={2}>
                        <Button component={RouterLink} to={to} endIcon={<ArrowForward />}>
                            View Account
                        </Button>
                    </Box>
                </>
            ) : (
                <Typography color="text.secondary">Account details not available.</Typography>
            )}
        </CardContent>
    </Card>
);

// --- MAIN VIEW COMPONENT --- //

export function PaymentOrderDetailsView() {
    const { id } = useParams<{ id: string }>();
    const [paymentOrder, setPaymentOrder] = useState<PaymentOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPaymentOrder = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getPaymentOrderById(id);
            setPaymentOrder(data);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchPaymentOrder();
    }, [fetchPaymentOrder]);

    if (loading) {
        return <Box display="flex" justifyContent="center" alignItems="center" height="80vh"><CircularProgress /></Box>;
    }

    if (error) {
        return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;
    }

    if (!paymentOrder) {
        return <Alert severity="info" sx={{ m: 4 }}>No payment order data to display.</Alert>;
    }

    const canBeCancelled = ['needs_approval', 'approved', 'pending', 'processing'].includes(paymentOrder.status);
    const needsAction = paymentOrder.status === 'needs_approval';

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3} flexWrap="wrap" gap={2}>
                <Box>
                    <Typography variant="h4" gutterBottom>
                        Payment Order
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        ID: {paymentOrder.id}
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    {needsAction && <Button variant="contained" color="success">Approve</Button>}
                    {needsAction && <Button variant="outlined" color="error">Deny</Button>}
                    {canBeCancelled && <Button variant="outlined" color="warning">Cancel Payment</Button>}
                </Stack>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card>
                         <CardHeader
                            title="Summary"
                            action={<StatusChip status={paymentOrder.status} />}
                        />
                        <CardContent>
                            <Grid container spacing={2}>
                                <DetailItem label="Amount">
                                    <Typography variant="h5" component="span" fontWeight="bold">
                                        {formatCurrency(paymentOrder.amount, paymentOrder.currency)}
                                    </Typography>
                                </DetailItem>
                                <DetailItem label="Direction">
                                    <Chip 
                                        label={paymentOrder.direction} 
                                        color={paymentOrder.direction === 'credit' ? 'primary' : 'secondary'}
                                        size="small"
                                        sx={{ textTransform: 'capitalize' }}
                                    />
                                </DetailItem>
                                <DetailItem label="Type" value={`${paymentOrder.type.toUpperCase()}${paymentOrder.subtype ? ` (${paymentOrder.subtype})` : ''}`} />
                                <DetailItem label="Priority" value={paymentOrder.priority} />
                                <DetailItem label="Effective Date" value={paymentOrder.effective_date} />
                                <DetailItem label="Created At" value={formatDate(paymentOrder.created_at)} />
                                <DetailItem label="Description" value={paymentOrder.description} />
                                <DetailItem label="Statement Descriptor" value={paymentOrder.statement_descriptor} />
                                <DetailItem label="Remittance Information" value={paymentOrder.remittance_information} />
                            </Grid>
                        </CardContent>
                    </Card>

                    <Card sx={{ mt: 3 }}>
                        <CardHeader title="History" />
                        <CardContent>
                           <List dense>
                                {paymentOrder.history.slice().reverse().map((event, index) => (
                                    <ListItem key={index}>
                                        <ListItemText
                                            primary={<StatusChip status={event.status} />}
                                            secondary={`${formatDate(event.timestamp)} by ${event.user || 'System'}`}
                                        />
                                    </ListItem>
                                ))}
                           </List>
                        </CardContent>
                    </Card>

                </Grid>

                <Grid item xs={12} md={4}>
                    <Stack spacing={3}>
                        <AccountCard
                            title="Originating Account"
                            accountId={paymentOrder.originating_account_id}
                            details={paymentOrder.originating_account_details}
                            to={`/internal-accounts/${paymentOrder.originating_account_id}`}
                        />
                        <AccountCard
                            title="Receiving Account"
                            accountId={paymentOrder.receiving_account_id}
                            details={paymentOrder.receiving_account_details}
                            to={`/external-accounts/${paymentOrder.receiving_account_id}`}
                        />
                    </Stack>
                </Grid>

                {paymentOrder.transaction_ids?.length > 0 && (
                    <Grid item xs={12}>
                        <Card>
                            <CardHeader title="Associated Transactions" icon={<ReceiptLong />}/>
                            <TableContainer component={Paper} variant="outlined">
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Transaction ID</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell align="right">Amount</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {paymentOrder.transaction_ids.map((txnId) => (
                                            <TableRow key={txnId} hover>
                                                <TableCell>
                                                    <Button component={RouterLink} to={`/transactions/${txnId}`}>{txnId}</Button>
                                                </TableCell>
                                                <TableCell><Chip label="Posted" color="success" size="small"/></TableCell>
                                                <TableCell align="right">{formatCurrency(paymentOrder.amount, paymentOrder.currency)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    </Grid>
                )}

                {Object.keys(paymentOrder.metadata).length > 0 && (
                     <Grid item xs={12}>
                        <Card>
                            <CardHeader title="Metadata" icon={<Code />}/>
                            <CardContent>
                                <Paper variant="outlined">
                                    <List dense>
                                        {Object.entries(paymentOrder.metadata).map(([key, value]) => (
                                            <ListItem key={key} divider>
                                                <ListItemText primary={key} secondary={value} />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            </CardContent>
                        </Card>
                    </Grid>
                )}

                {paymentOrder.current_return && (
                     <Grid item xs={12}>
                        <Alert severity="warning" icon={<ErrorOutline />}>
                            <Typography fontWeight="bold">This payment was returned.</Typography>
                            <Typography variant="body2">Reason: {paymentOrder.current_return.reason}</Typography>
                            <Button size="small" sx={{mt: 1}} component={RouterLink} to={`/returns/${paymentOrder.current_return.id}`}>View Return Details</Button>
                        </Alert>
                    </Grid>
                )}
            </Grid>
        </Container>
    );
}

export default PaymentOrderDetailsView;
```