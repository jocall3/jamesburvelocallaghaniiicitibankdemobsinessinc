```typescript
import React from 'react';

// Define the necessary interfaces based on the OpenAPI schema
// In a real project, these would typically be in a shared types file.

type AccountType = 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings' | null;
type AccountNumberType = 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
type RoutingNumberType = 'aba' | 'au_bsb' | 'br_codigo' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'swift';
type PaymentType = 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire' | null;
type Currency = string; // Using string as per OpenAPI enum, full enum omitted for brevity

interface AccountDetail {
  id: string;
  account_number_safe: string; // The last 4 digits of the account_number.
  account_number_type: AccountNumberType;
  // Other fields like created_at, updated_at, discarded_at, live_mode, object are present but not used in this card
}

interface RoutingDetail {
  id: string;
  routing_number: string;
  routing_number_type: RoutingNumberType;
  bank_name: string;
  payment_type: PaymentType;
  // Other fields like created_at, updated_at, discarded_at, live_mode, object, bank_address are present but not used in this card
}

interface InternalAccount {
  id: string;
  name: string | null; // A nickname for the account.
  currency: Currency;
  account_type: AccountType;
  party_name: string; // The legal name of the entity which owns the account.
  live_mode: boolean;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  // Other fields from schema are not strictly needed for a summary card
}

interface InternalAccountCardProps {
  internalAccount: InternalAccount;
}

const cardStyle: React.CSSProperties = {
  border: '1px solid #e0e0e0',
  borderRadius: '8px',
  padding: '16px',
  margin: '16px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  backgroundColor: '#fff',
  fontFamily: 'Arial, sans-serif',
  maxWidth: '400px',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle: React.CSSProperties = {
  fontSize: '1.25em',
  fontWeight: 'bold',
  marginBottom: '8px',
  color: '#333',
};

const detailRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '4px 0',
  borderBottom: '1px dashed #eee',
};

const lastDetailRowStyle: React.CSSProperties = {
    ...detailRowStyle,
    borderBottom: 'none',
};

const labelStyle: React.CSSProperties = {
  fontWeight: 'normal',
  color: '#666',
};

const valueStyle: React.CSSProperties = {
  fontWeight: 'bold',
  color: '#333',
  textAlign: 'right',
};

const liveModeBadgeStyle: React.CSSProperties = {
  fontSize: '0.75em',
  fontWeight: 'bold',
  padding: '4px 8px',
  borderRadius: '4px',
  backgroundColor: '#4CAF50',
  color: 'white',
  float: 'right',
};

const testModeBadgeStyle: React.CSSProperties = {
  fontSize: '0.75em',
  fontWeight: 'bold',
  padding: '4px 8px',
  borderRadius: '4px',
  backgroundColor: '#FFA726',
  color: 'white',
  float: 'right',
};

const noDataStyle: React.CSSProperties = {
  color: '#999',
  fontStyle: 'italic',
};

const InternalAccountCard: React.FC<InternalAccountCardProps> = ({ internalAccount }) => {
  const primaryAccountDetail = internalAccount.account_details?.[0];
  const primaryRoutingDetail = internalAccount.routing_details?.[0];

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        {internalAccount.name || 'Untitled Internal Account'}
        <span style={internalAccount.live_mode ? liveModeBadgeStyle : testModeBadgeStyle}>
          {internalAccount.live_mode ? 'LIVE' : 'TEST'}
        </span>
      </div>

      <div style={detailRowStyle}>
        <span style={labelStyle}>ID:</span>
        <span style={valueStyle}>{internalAccount.id}</span>
      </div>

      <div style={detailRowStyle}>
        <span style={labelStyle}>Party Name:</span>
        <span style={valueStyle}>{internalAccount.party_name}</span>
      </div>

      <div style={detailRowStyle}>
        <span style={labelStyle}>Currency:</span>
        <span style={valueStyle}>{internalAccount.currency}</span>
      </div>

      <div style={detailRowStyle}>
        <span style={labelStyle}>Account Type:</span>
        <span style={valueStyle}>{internalAccount.account_type || <span style={noDataStyle}>N/A</span>}</span>
      </div>

      {primaryAccountDetail ? (
        <div style={detailRowStyle}>
          <span style={labelStyle}>Account No. (last 4):</span>
          <span style={valueStyle}>{primaryAccountDetail.account_number_safe} ({primaryAccountDetail.account_number_type.toUpperCase()})</span>
        </div>
      ) : (
        <div style={detailRowStyle}>
          <span style={labelStyle}>Account No. (last 4):</span>
          <span style={valueStyle}><span style={noDataStyle}>No details available</span></span>
        </div>
      )}

      {primaryRoutingDetail ? (
        <div style={lastDetailRowStyle}>
          <span style={labelStyle}>Routing No.:</span>
          <span style={valueStyle}>{primaryRoutingDetail.routing_number} ({primaryRoutingDetail.routing_number_type.toUpperCase()})</span>
        </div>
      ) : (
        <div style={lastDetailRowStyle}>
          <span style={labelStyle}>Routing No.:</span>
          <span style={valueStyle}><span style={noDataStyle}>No details available</span></span>
        </div>
      )}
    </div>
  );
};

export default InternalAccountCard;
```