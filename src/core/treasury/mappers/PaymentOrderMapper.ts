/* eslint-disable @typescript-eslint/no-explicit-any */

// --- API Request Models (based on OpenAPI spec) ---

/**
 * Represents an address for the API request.
 */
export interface AddressRequest {
  line1?: string | null;
  line2?: string | null;
  locality?: string | null;
  region?: string | null;
  postal_code?: string | null;
  country?: string | null;
}

/**
 * Represents contact details for the API request.
 */
export interface ContactDetailCreateRequest {
  contact_identifier?: string;
  contact_identifier_type?: 'email' | 'phone_number' | 'website';
}

/**
 * Represents account details for creating a counterparty.
 */
export interface CounterpartyCreateRequestAccountDetails {
  account_number: string;
  account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
}

/**
 * Represents routing details for creating a counterparty.
 */
export interface CounterpartyCreateRequestRoutingDetails {
  routing_number: string;
  routing_number_type: 'aba' | 'swift' | 'au_bsb' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'br_codigo';
  payment_type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'eft' | 'cross_border' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
}

/**
 * Represents the receiving account details within a payment order creation request.
 */
export interface PaymentOrderCreateRequestReceivingAccount {
  account_type?: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
  party_type?: 'business' | 'individual' | null;
  party_address?: AddressRequest;
  name?: string | null;
  account_details?: CounterpartyCreateRequestAccountDetails[];
  routing_details?: CounterpartyCreateRequestRoutingDetails[];
  metadata?: { [key: string]: string; };
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: ContactDetailCreateRequest[];
}

/**
 * Represents a line item in an API request.
 */
export interface LineItemRequest {
  amount: number;
  metadata?: { [key: string]: string; };
  description?: string | null;
  accounting_category_id?: string | null;
}

/**
 * Represents a ledger entry in a creation request.
 */
export interface LedgerEntryCreateRequest {
  amount: number;
  direction: 'credit' | 'debit';
  ledger_account_id: string;
  lock_version?: number | null;
  pending_balance_amount?: { [key: string]: number; } | null;
  posted_balance_amount?: { [key: string]: number; } | null;
  available_balance_amount?: { [key: string]: number; } | null;
  show_resulting_ledger_account_balances?: boolean | null;
}

/**
 * Represents a ledger transaction in a creation request.
 */
export interface LedgerTransactionCreateRequest {
  effective_date: string;
  ledger_entries: LedgerEntryCreateRequest[];
  description?: string | null;
  status?: 'archived' | 'pending' | 'posted';
  metadata?: { [key: string]: string; };
  external_id?: string;
  ledgerable_type?: 'counterparty' | 'expected_payment' | 'incoming_payment_detail' | 'internal_account' | 'line_item' | 'paper_item' | 'payment_order' | 'payment_order_attempt' | 'return' | 'reversal';
  ledgerable_id?: string;
}

/**
 * Represents a document in a creation request.
 */
export interface DocumentCreateRequest {
  document_type?: string;
  file: any;
}

/**
 * Represents the complete request body for creating a payment order.
 */
export interface PaymentOrderCreateRequest {
  type: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
  amount: number;
  direction: 'credit' | 'debit';
  originating_account_id: string;
  subtype?: 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB' | null;
  priority?: 'high' | 'normal';
  receiving_account_id?: string;
  receiving_account?: PaymentOrderCreateRequestReceivingAccount;
  accounting?: {
      account_id?: string | null;
      class_id?: string | null;
  };
  currency?: any;
  effective_date?: string;
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: { [key: string]: string; };
  charge_bearer?: 'shared' | 'sender' | 'receiver' | null;
  foreign_exchange_indicator?: 'fixed_to_variable' | 'variable_to_fixed' | null;
  foreign_exchange_contract?: string | null;
  nsf_protected?: boolean;
  originating_party_name?: string | null;
  ultimate_originating_party_name?: string | null;
  ultimate_originating_party_identifier?: string | null;
  ultimate_receiving_party_name?: string | null;
  ultimate_receiving_party_identifier?: string | null;
  send_remittance_advice?: boolean | null;
  expires_at?: string | null;
  fallback_type?: 'ach';
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  documents?: DocumentCreateRequest[];
}

/**
 * Represents the complete request body for updating a payment order.
 */
export interface PaymentOrderUpdateRequest {
  type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
  subtype?: 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB' | null;
  amount?: number;
  direction?: 'credit' | 'debit';
  priority?: 'high' | 'normal';
  originating_account_id?: string;
  receiving_account_id?: string;
  accounting?: {
      account_id?: string | null;
      class_id?: string | null;
  };
  currency?: any;
  effective_date?: string;
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: { [key: string]: string; };
  charge_bearer?: 'shared' | 'sender' | 'receiver' | null;
  foreign_exchange_indicator?: 'fixed_to_variable' | 'variable_to_fixed' | null;
  foreign_exchange_contract?: string | null;
  nsf_protected?: boolean;
  originating_party_name?: string | null;
  ultimate_originating_party_name?: string | null;
  ultimate_originating_party_identifier?: string | null;
  ultimate_receiving_party_name?: string | null;
  ultimate_receiving_party_identifier?: string | null;
  send_remittance_advice?: boolean | null;
  expires_at?: string | null;
  status?: 'approved' | 'cancelled' | 'denied' | 'needs_approval';
  counterparty_id?: string | null;
  fallback_type?: 'ach';
  receiving_account?: PaymentOrderCreateRequestReceivingAccount;
  line_items?: LineItemRequest[];
}


// --- Internal Application Data Models ---

export type InternalPaymentOrderCreateData = Omit<PaymentOrderCreateRequest, 'effective_date'> & {
  effective_date?: Date;
};

export type InternalPaymentOrderUpdateData = Omit<PaymentOrderUpdateRequest, 'effective_date'> & {
  effective_date?: Date;
};


// --- Mapper Class ---

export class PaymentOrderMapper {
  /**
   * Maps internal payment order creation data to the API request format.
   * @param data The internal data model for creating a payment order.
   * @returns The formatted payment order creation request object.
   */
  public static toCreateRequest(
    data: InternalPaymentOrderCreateData
  ): PaymentOrderCreateRequest {
    const request: PaymentOrderCreateRequest = {
      ...data,
      effective_date: data.effective_date
        ? data.effective_date.toISOString().split('T')[0]
        : undefined,
    };
    return request;
  }

  /**
   * Maps internal payment order update data to the API request format.
   * @param data The internal data model for updating a payment order.
   * @returns The formatted payment order update request object.
   */
  public static toUpdateRequest(
    data: InternalPaymentOrderUpdateData
  ): PaymentOrderUpdateRequest {
    const request: PaymentOrderUpdateRequest = {
      ...data,
      effective_date: data.effective_date
        ? data.effective_date.toISOString().split('T')[0]
        : undefined,
    };
    return request;
  }
}