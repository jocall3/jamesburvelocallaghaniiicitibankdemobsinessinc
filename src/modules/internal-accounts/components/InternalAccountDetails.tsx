```typescript
import React from 'react';

// NOTE: These types would typically be in a shared types directory,
// but are included here for completeness of the file.

interface Address {
  line1: string | null;
  line2: string | null;
  locality: string | null;
  region: string | null;
  postal_code: string | null;
  country: string | null;
}

interface AccountDetail {
  id: string;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe: string;
}

interface RoutingDetail {
  id: string;
  routing_number: string;
  routing_number_type: 'aba' | 'au_bsb' | 'br_codigo' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'swift';
  payment_type: string | null;
  bank_name: string;
}

interface Connection {
  vendor_name: string;
  vendor_id: string;
}

export interface InternalAccount {
  id: string;
  name: string | null;
  party_name: string;
  party_type: 'business' | 'individual' | null;
  party_address: Address | null;
  currency: string;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings' | null;
  created_at: string;
  updated_at: string;
  live_mode: boolean;
  connection: Connection;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: { [key: string]: string };
  parent_account_id: string | null;
  counterparty_id: string | null;
}

interface InternalAccountDetailsProps {
  internalAccount: InternalAccount;
}

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
      {value ?? <span className="text-gray-400">Not provided</span>}
    </dd>
  </div>
);

const AddressDisplay: React.FC<{ address: Address | null }> = ({ address }) => {
  if (!address) {
    return null;
  }
  const parts = [
    address.line1,
    address.line2,
    `${address.locality || ''} ${address.region || ''} ${address.postal_code || ''}`.trim(),
    address.country,
  ].filter(Boolean);

  if (parts.length === 0) {
    return <span className="text-gray-400">No address details</span>;
  }

  return (
    <div>
      {parts.map((part, index) => (
        <div key={index}>{part}</div>
      ))}
    </div>
  );
};

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <div className="px-4 py-4 sm:px-6">
        <h3 className="text-base font-semibold leading-6 text-gray-900">{title}</h3>
    </div>
);


export const InternalAccountDetails: React.FC<InternalAccountDetailsProps> = ({ internalAccount }) => {
  if (!internalAccount) {
    return (
      <div className="p-4 text-center text-gray-500">
        Select an internal account to see its details.
      </div>
    );
  }

  const {
    id,
    name,
    party_name,
    party_type,
    party_address,
    currency,
    account_type,
    created_at,
    updated_at,
    live_mode,
    connection,
    account_details,
    routing_details,
    metadata,
    parent_account_id,
    counterparty_id,
  } = internalAccount;

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
            <h2 className="text-lg leading-6 font-medium text-gray-900">
                {name || 'Internal Account'}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
                ID: {id}
            </p>
        </div>
        <div className="border-t border-gray-200">
            <dl>
                {/* General Information */}
                <div className="bg-white">
                    <SectionHeader title="Account Information" />
                    <div className="border-t border-gray-200">
                        <DetailItem label="Legal Name" value={party_name} />
                        <DetailItem label="Currency" value={currency} />
                        <DetailItem label="Account Type" value={account_type} />
                        <DetailItem label="Live Mode" value={live_mode ? 'Yes' : 'No'} />
                        <DetailItem label="Created" value={new Date(created_at).toLocaleString()} />
                        <DetailItem label="Updated" value={new Date(updated_at).toLocaleString()} />
                    </div>
                </div>

                {/* Party Information */}
                <div className="bg-gray-50">
                    <SectionHeader title="Party Information" />
                    <div className="border-t border-gray-200">
                        <DetailItem label="Party Type" value={party_type} />
                        <DetailItem label="Party Address" value={<AddressDisplay address={party_address} />} />
                        <DetailItem label="Associated Counterparty" value={counterparty_id} />
                    </div>
                </div>

                {/* Connection Information */}
                <div className="bg-white">
                    <SectionHeader title="Connection" />
                     <div className="border-t border-gray-200">
                        <DetailItem label="Bank Name" value={connection.vendor_name} />
                        <DetailItem label="Bank ID" value={connection.vendor_id} />
                        <DetailItem label="Parent Account" value={parent_account_id} />
                    </div>
                </div>
                
                {/* Account & Routing Details */}
                <div className="bg-gray-50">
                    <SectionHeader title="Account & Routing Details" />
                    <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                        <h4 className="text-sm font-medium text-gray-600 mb-2">Account Numbers</h4>
                        {account_details.length > 0 ? (
                            <ul className="border border-gray-200 rounded-md divide-y divide-gray-200 bg-white">
                                {account_details.map(detail => (
                                    <li key={detail.id} className="pl-3 pr-4 py-3 text-sm">
                                        {detail.account_number_type.toUpperCase()}: ...{detail.account_number_safe}
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-sm text-gray-500">None</p>}

                        <h4 className="text-sm font-medium text-gray-600 mt-4 mb-2">Routing Numbers</h4>
                        {routing_details.length > 0 ? (
                            <ul className="border border-gray-200 rounded-md divide-y divide-gray-200 bg-white">
                                {routing_details.map(detail => (
                                    <li key={detail.id} className="pl-3 pr-4 py-3 text-sm">
                                        <div className="font-medium">{detail.routing_number_type.toUpperCase()}: {detail.routing_number}</div>
                                        <div className="text-gray-600">Bank: {detail.bank_name}</div>
                                        {detail.payment_type && <div className="text-gray-500">Type: {detail.payment_type}</div>}
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-sm text-gray-500">None</p>}
                    </div>
                </div>

                {/* Metadata */}
                <div className="bg-white">
                    <SectionHeader title="Metadata" />
                     <div className="border-t border-gray-200">
                        {Object.keys(metadata).length > 0 ? (
                            Object.entries(metadata).map(([key, value]) => (
                                <DetailItem key={key} label={key} value={value} />
                            ))
                        ) : (
                            <div className="px-4 py-5 sm:px-6 text-sm text-gray-500">
                                No metadata.
                            </div>
                        )}
                    </div>
                </div>
            </dl>
        </div>
    </div>
  );
};

export default InternalAccountDetails;
```