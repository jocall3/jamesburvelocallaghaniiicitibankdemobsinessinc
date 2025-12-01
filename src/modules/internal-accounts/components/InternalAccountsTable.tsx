```typescript
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';

// --- Type definitions based on the OpenAPI spec ---

interface Address {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  line1: string | null;
  line2: string | null;
  locality: string | null;
  region: string | null;
  postal_code: string | null;
  country: string | null;
}

interface Connection {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  vendor_id: string;
  vendor_customer_id: string | null;
  vendor_name: string;
}

interface AccountDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_number: string;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe: string;
}

interface RoutingDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  routing_number: string;
  routing_number_type:
    | 'aba'
    | 'au_bsb'
    | 'br_codigo'
    | 'ca_cpa'
    | 'cnaps'
    | 'gb_sort_code'
    | 'in_ifsc'
    | 'my_branch_code'
    | 'swift';
  payment_type:
    | 'ach'
    | 'au_becs'
    | 'bacs'
    | 'book'
    | 'card'
    | 'check'
    | 'cross_border'
    | 'eft'
    | 'interac'
    | 'masav'
    | 'neft'
    | 'provxchange'
    | 'rtp'
    | 'sen'
    | 'sepa'
    | 'signet'
    | 'wire'
    | null;
  bank_name: string;
  bank_address: Address;
}

export interface InternalAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  account_type:
    | 'cash'
    | 'checking'
    | 'loan'
    | 'non_resident'
    | 'other'
    | 'overdraft'
    | 'savings'
    | null;
  party_name: string;
  party_type: 'business' | 'individual' | null;
  party_address: Address;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  connection: Connection;
  currency: string;
  metadata: { [key: string]: string };
  parent_account_id: string | null;
  counterparty_id: string | null;
}

interface InternalAccountsTableProps {
  accounts: InternalAccount[];
}

const InternalAccountsTable: React.FC<InternalAccountsTableProps> = ({ accounts }) => {
  if (!accounts || accounts.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography>No internal accounts to display.</Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="internal accounts table">
        <TableHead>
          <TableRow sx={{ '& th': { fontWeight: 'bold' } }}>
            <TableCell>Account Name</TableCell>
            <TableCell>Party Name</TableCell>
            <TableCell>Account Number (Safe)</TableCell>
            <TableCell>Currency</TableCell>
            <TableCell>Bank</TableCell>
            <TableCell>Created At</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {accounts.map((account) => (
            <TableRow
              key={account.id}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {account.name || '---'}
              </TableCell>
              <TableCell>{account.party_name}</TableCell>
              <TableCell>
                {account.account_details?.length > 0
                  ? `**** ${account.account_details[0].account_number_safe}`
                  : 'N/A'}
              </TableCell>
              <TableCell>{account.currency}</TableCell>
              <TableCell>{account.connection.vendor_name}</TableCell>
              <TableCell>
                {new Date(account.created_at).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default InternalAccountsTable;
```