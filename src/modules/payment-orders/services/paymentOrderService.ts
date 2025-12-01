```typescript
import { ModernTreasuryClient } from '../../../core/ModernTreasuryClient';
import {
  Currency,
  Metadata,
  Accounting,
  Address,
  AddressRequest,
  AccountDetail,
  RoutingDetail,
  Connection,
  ContactDetail,
  PaymentReference,
  Return,
  LedgerEntryCreateRequest,
  LedgerTransactionCreateRequest,
  LineItemRequest,
  AsyncResponse,
  ErrorResponse,
} from '../../../types/modernTreasury'; // Assuming types are in a central file

// --- Specific Types for Payment Orders ---

/**
 * Valid payment order types.
 */
type PaymentOrderType =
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
  | 'wire';

/**
 * Valid payment order subtypes (for ACH).
 */
type PaymentOrderSubtype = 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB';

/**
 * Direction of money flow for a payment order.
 */
type PaymentOrderDirection = 'credit' | 'debit';

/**
 * Priority of a payment order.
 */
type PaymentOrderPriority = 'high' | 'normal';

/**
 * Current status of a payment order.
 */
type PaymentOrderStatus =
  | 'approved'
  | 'cancelled'
  | 'completed'
  | 'denied'
  | 'failed'
  | 'needs_approval'
  | 'pending'
  | 'processing'
  | 'returned'
  | 'reversed'
  | 'sent';

/**
 * Base interface for an account (internal or external) for shared properties.
 */
interface BaseAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_type:
    | 'cash'
    | 'checking'
    | 'loan'
    | 'non_resident'
    | 'other'
    | 'overdraft'
    | 'savings';
  party_type: 'business' | 'individual' | null;
  party_address: Address;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: Metadata;
  party_name: string;
  contact_details: ContactDetail[];
  verification_status: 'pending_verification' | 'unverified' | 'verified';
}

/**
 * Represents an external account in Modern Treasury.
 */
interface ExternalAccount extends BaseAccount {
  counterparty_id: string | null;
}

/**
 * Represents an internal account in Modern Treasury.
 */
interface InternalAccount extends BaseAccount {
  connection: Connection;
  currency: Currency;
  parent_account_id: string | null;
  counterparty_id: string | null;
}

/**
 * Represents a full Payment Order object.
 */
export interface PaymentOrder {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  type: PaymentOrderType;
  subtype: PaymentOrderSubtype | null;
  amount: number;
  direction: PaymentOrderDirection;
  priority: PaymentOrderPriority;
  originating_account_id: string;
  receiving_account_id: string;
  accounting: Accounting;
  accounting_category_id: string | null;
  accounting_ledger_class_id: string | null;
  currency: Currency;
  effective_date: string; // date
  description: string | null;
  statement_descriptor: string | null;
  remittance_information: string | null;
  purpose: string | null;
  metadata: Metadata;
  charge_bearer: 'shared' | 'sender' | 'receiver' | null;
  foreign_exchange_indicator: 'fixed_to_variable' | 'variable_to_fixed' | null;
  foreign_exchange_contract: string | null;
  nsf_protected: boolean;
  originating_party_name: string | null;
  ultimate_originating_party_name: string | null;
  ultimate_originating_party_identifier: string | null;
  ultimate_receiving_party_name: string | null;
  ultimate_receiving_party_identifier: string | null;
  send_remittance_advice: boolean | null;
  expires_at: string | null; // datetime
  status: PaymentOrderStatus;
  receiving_account: ExternalAccount | InternalAccount | null;
  receiving_account_type: 'internal_account' | 'external_account';
  counterparty_id: string | null;
  transaction_ids: string[];
  ledger_transaction_id: string | null;
  current_return: Return | null;
  transaction_monitoring_enabled: boolean;
  compliance_rule_metadata: Record<string, any> | null;
  reference_numbers: PaymentReference[];
  vendor_failure_reason: string | null;
  decision_id: string | null;
}

/**
 * Request body for creating an account within a Payment Order.
 */
interface ReceivingAccountCreateRequest {
  account_type:
    | 'cash'
    | 'checking'
    | 'loan'
    | 'non_resident'
    | 'other'
    | 'overdraft'
    | 'savings';
  party_type?: 'business' | 'individual' | null;
  party_address?: AddressRequest;
  name?: string | null;
  account_details: {
    account_number: string;
    account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
  }[];
  routing_details: {
    routing_number: string;
    routing_number_type:
      | 'aba'
      | 'swift'
      | 'au_bsb'
      | 'ca_cpa'
      | 'cnaps'
      | 'gb_sort_code'
      | 'in_ifsc'
      | 'my_branch_code'
      | 'br_codigo';
    payment_type?: PaymentOrderType;
  }[];
  metadata?: Metadata;
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: {
    contact_identifier: string;
    contact_identifier_type: 'email' | 'phone_number' | 'website';
  }[];
}

/**
 * Request body for creating a Payment Order.
 * Note: If `documents` are provided, the request Content-Type must be `multipart/form-data`.
 */
export interface PaymentOrderCreateRequest {
  type: PaymentOrderType;
  subtype?: PaymentOrderSubtype | null;
  amount: number;
  direction: PaymentOrderDirection;
  priority?: PaymentOrderPriority;
  originating_account_id: string;
  receiving_account_id?: string; // Either receiving_account_id or receiving_account must be present
  accounting?: Accounting;
  accounting_category_id?: string | null;
  accounting_ledger_class_id?: string | null;
  currency?: Currency;
  effective_date?: string; // yyyy-mm-dd
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: Metadata;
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
  expires_at?: string | null; // ISO 8601 datetime
  fallback_type?: 'ach';
  receiving_account?: ReceivingAccountCreateRequest;
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  documents?: {
    document_type?: string;
    file: File; // For multipart/form-data
  }[];
}

/**
 * Request body for creating a Payment Order asynchronously.
 * This omits the `documents` field as async typically doesn't handle multipart.
 */
export type PaymentOrderAsyncCreateRequest = Omit<PaymentOrderCreateRequest, 'documents'>;

/**
 * Request body for updating a Payment Order.
 */
export interface PaymentOrderUpdateRequest {
  type?: PaymentOrderType;
  subtype?: PaymentOrderSubtype | null;
  amount?: number;
  direction?: PaymentOrderDirection;
  priority?: PaymentOrderPriority;
  originating_account_id?: string;
  receiving_account_id?: string;
  accounting?: Accounting;
  accounting_category_id?: string | null;
  accounting_ledger_class_id?: string | null;
  currency?: Currency;
  effective_date?: string; // yyyy-mm-dd
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: Metadata;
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
  expires_at?: string | null; // ISO 8601 datetime
  status?: PaymentOrderStatus;
  counterparty_id?: string | null;
  fallback_type?: 'ach';
  receiving_account?: ReceivingAccountCreateRequest;
  line_items?: LineItemRequest[];
}

/**
 * Query parameters for listing Payment Orders.
 */
export interface ListPaymentOrdersQueryParams {
  after_cursor?: string | null;
  per_page?: number;
  type?: PaymentOrderType;
  priority?: PaymentOrderPriority;
  counterparty_id?: string;
  originating_account_id?: string;
  transaction_id?: string;
  status?: PaymentOrderStatus;
  direction?: PaymentOrderDirection;
  reference_number?: string;
  effective_date_start?: string; // yyyy-mm-dd
  effective_date_end?: string; // yyyy-mm-dd
  metadata?: Metadata;
}

/**
 * Service layer for managing Payment Orders.
 */
export class PaymentOrderService {
  private client: ModernTreasuryClient;

  constructor(client: ModernTreasuryClient) {
    this.client = client;
  }

  /**
   * Creates a new payment order asynchronously.
   * @param {PaymentOrderAsyncCreateRequest} requestBody - The request body for creating the payment order.
   * @param {string} [idempotencyKey] - This key should be unique, preferably an UUID.
   * @returns {Promise<AsyncResponse>} A promise that resolves to an AsyncResponse object.
   */
  async createAsyncPaymentOrder(
    requestBody: PaymentOrderAsyncCreateRequest,
    idempotencyKey?: string,
  ): Promise<AsyncResponse> {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    return this.client.request<AsyncResponse>('POST', '/api/payment_orders/create_async', {
      body: requestBody,
      headers,
    });
  }

  /**
   * Get a list of all payment orders.
   * @param {ListPaymentOrdersQueryParams} [queryParams] - Query parameters for filtering the list.
   * @returns {Promise<PaymentOrder[]>} A promise that resolves to an array of PaymentOrder objects.
   */
  async listPaymentOrders(queryParams?: ListPaymentOrdersQueryParams): Promise<PaymentOrder[]> {
    return this.client.request<PaymentOrder[]>('GET', '/api/payment_orders', {
      query: queryParams,
    });
  }

  /**
   * Create a new Payment Order.
   * @param {PaymentOrderCreateRequest} requestBody - The request body for creating the payment order.
   * @param {string} [idempotencyKey] - This key should be unique, preferably an UUID.
   * @returns {Promise<PaymentOrder>} A promise that resolves to the created PaymentOrder object.
   */
  async createPaymentOrder(
    requestBody: PaymentOrderCreateRequest,
    idempotencyKey?: string,
  ): Promise<PaymentOrder> {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    if (requestBody.documents && requestBody.documents.length > 0) {
      // Handle multipart/form-data
      const formData = new FormData();

      // Append all non-file fields as JSON string
      const jsonBody: Omit<PaymentOrderCreateRequest, 'documents'> = { ...requestBody };
      delete jsonBody.documents;
      formData.append('data', JSON.stringify(jsonBody), { type: 'application/json' });

      // Append document files
      requestBody.documents.forEach((doc, index) => {
        formData.append(`documents[${index}][file]`, doc.file);
        if (doc.document_type) {
          formData.append(`documents[${index}][document_type]`, doc.document_type);
        }
      });

      // Headers for multipart are typically set by the browser/fetch API automatically
      // when a FormData object is provided, including the boundary.
      // Explicitly setting Content-Type to 'multipart/form-data' can sometimes
      // interfere if not done correctly with the boundary.
      // The ModernTreasuryClient's formData option handles this.
      return this.client.request<PaymentOrder>('POST', '/api/payment_orders', {
        formData: formData,
        headers: {
          ...headers,
          // 'Content-Type': 'multipart/form-data' // Handled by fetch with FormData
        },
      });
    } else {
      // Handle application/json
      return this.client.request<PaymentOrder>('POST', '/api/payment_orders', {
        body: requestBody,
        headers,
      });
    }
  }

  /**
   * Get details on a single payment order.
   * @param {string} id - The ID of the payment order.
   * @returns {Promise<PaymentOrder>} A promise that resolves to the PaymentOrder object.
   */
  async getPaymentOrder(id: string): Promise<PaymentOrder> {
    return this.client.request<PaymentOrder>('GET', `/api/payment_orders/${id}`);
  }

  /**
   * Update a payment order.
   * @param {string} id - The ID of the payment order to update.
   * @param {PaymentOrderUpdateRequest} requestBody - The request body with updated payment order information.
   * @returns {Promise<PaymentOrder>} A promise that resolves to the updated PaymentOrder object.
   */
  async updatePaymentOrder(id: string, requestBody: PaymentOrderUpdateRequest): Promise<PaymentOrder> {
    return this.client.request<PaymentOrder>('PATCH', `/api/payment_orders/${id}`, {
      body: requestBody,
    });
  }
}
```