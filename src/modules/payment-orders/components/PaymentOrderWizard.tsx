import React, { useState, useEffect, useCallback, useMemo } from 'react';

// --- Mock API Interfaces and Data (Replace with actual API calls in a real project) ---
// These interfaces are simplified from the full OpenAPI specification for demonstration purposes.

interface InternalAccount {
  id: string;
  name: string;
  currency: string;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
}

interface AccountDetail {
  account_number: string;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe?: string; // For existing accounts
}

interface RoutingDetail {
  routing_number: string;
  routing_number_type: 'aba' | 'au_bsb' | 'br_codigo' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'swift';
  payment_type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
}

interface ExternalAccount {
  id: string;
  name?: string;
  party_name: string;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  counterparty_id?: string;
}

interface Counterparty {
  id: string;
  name?: string;
  email?: string;
  accounts: ExternalAccount[];
}

interface AddressRequest {
  line1?: string;
  line2?: string;
  locality?: string;
  region?: string;
  postal_code?: string;
  country?: string;
}

interface ContactDetailCreateRequest {
  contact_identifier: string;
  contact_identifier_type: 'email' | 'phone_number' | 'website';
}

interface LineItemRequest {
  amount: number;
  description?: string;
  metadata?: Record<string, string>;
  accounting_category_id?: string; // uuid
}

interface LedgerEntryCreateRequest {
  amount: number;
  direction: 'credit' | 'debit';
  ledger_account_id: string;
  lock_version?: number;
}

interface LedgerTransactionCreateRequest {
  description?: string;
  status?: 'archived' | 'pending' | 'posted';
  metadata?: Record<string, string>;
  effective_date: string; // YYYY-MM-DD
  ledger_entries: LedgerEntryCreateRequest[];
  external_id?: string;
}

// Full PaymentOrderCreateRequest type based on OpenAPI spec
interface PaymentOrderCreateRequest {
  type: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
  subtype?: 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB';
  amount: number; // in smallest unit
  direction: 'credit' | 'debit';
  priority?: 'high' | 'normal';
  originating_account_id: string; // uuid
  receiving_account_id?: string; // uuid
  receiving_account?: { // Used for creating an external account inline without linking to an existing counterparty ID initially
    account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
    party_type?: 'business' | 'individual';
    party_address?: AddressRequest;
    name?: string;
    account_details?: {
      account_number: string;
      account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
    }[];
    routing_details?: {
      routing_number: string;
      routing_number_type: 'aba' | 'swift' | 'au_bsb' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'br_codigo';
      payment_type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'eft' | 'cross_border' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
    }[];
    metadata?: Record<string, string>;
    party_name?: string;
    party_identifier?: string;
    plaid_processor_token?: string;
    contact_details?: ContactDetailCreateRequest[];
  };
  currency?: string; // ISO 4217 code
  effective_date: string; // YYYY-MM-DD
  description?: string;
  statement_descriptor?: string;
  remittance_information?: string;
  purpose?: string;
  metadata?: Record<string, string>;
  charge_bearer?: 'shared' | 'sender' | 'receiver';
  foreign_exchange_indicator?: 'fixed_to_variable' | 'variable_to_fixed';
  foreign_exchange_contract?: string;
  nsf_protected?: boolean;
  originating_party_name?: string;
  ultimate_originating_party_name?: string;
  ultimate_originating_party_identifier?: string;
  ultimate_receiving_party_name?: string;
  ultimate_receiving_party_identifier?: string;
  send_remittance_advice?: boolean;
  expires_at?: string; // date-time
  fallback_type?: 'ach';
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  // documents?: DocumentCreateRequest[]; // Handled differently due to multipart/form-data
}

// Minimal mock data for demonstration
const mockInternalAccounts: InternalAccount[] = [
  { id: 'int_acc_1', name: 'Main Checking USD', currency: 'USD', account_type: 'checking' },
  { id: 'int_acc_2', name: 'Savings CAD', currency: 'CAD', account_type: 'savings' },
];

const mockCounterparties: Counterparty[] = [
  {
    id: 'cp_1',
    name: 'Acme Corp',
    email: 'acme@example.com',
    accounts: [
      {
        id: 'ext_acc_1_cp1',
        party_name: 'Acme Corp Inc.',
        account_type: 'checking',
        account_details: [{ account_number: '1234567890', account_number_type: 'other', account_number_safe: '67890' }],
        routing_details: [{ routing_number