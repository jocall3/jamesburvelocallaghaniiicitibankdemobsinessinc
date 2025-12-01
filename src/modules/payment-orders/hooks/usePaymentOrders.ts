```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../lib/apiClient'; // Adjust path as necessary
import { AxiosError } from 'axios';

// --- Type Definitions (based on OpenAPI Schema) ---

export type PaymentOrderType =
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

export type PaymentOrderSubtype = 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB';

export type PaymentOrderDirection = 'credit' | 'debit';

export type PaymentOrderPriority = 'high' | 'normal';

export type PaymentOrderStatus =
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

export type Currency = string; // Using string due to very large enum in OpenAPI

export interface Metadata {
  [key: string]: string;
}

export interface Accounting {
  account_id?: string; // uuid
  class_id?: string; // uuid
}

export interface AddressRequest {
  line1?: string | null;
  line2?: string | null;
  locality?: string | null;
  region?: string | null;
  postal_code?: string | null;
  country?: string | null; // ISO 3166-1 alpha-2
}

export interface AccountDetailCreateRequest {
  account_number: string;
  account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
}

export interface RoutingDetailCreateRequest {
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
}

export interface ContactDetailCreateRequest {
  contact_identifier?: string;
  contact_identifier_type?: 'email' | 'phone_number' | 'website';
}

export interface ReceivingAccountRequest {
  account_type?: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
  party_type?: 'business' | 'individual' | null;
  party_address?: AddressRequest;
  name?: string | null;
  account_details?: AccountDetailCreateRequest[];
  routing_details?: RoutingDetailCreateRequest[];
  metadata?: Metadata;
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: ContactDetailCreateRequest[];
}

export interface LineItemRequest {
  amount: number;
  metadata?: Metadata;
  description?: string | null;
  accounting_category_id?: string | null; // uuid
}

export interface LedgerTransactionCreateRequest {
  description?: string | null;
  status?: 'archived' | 'pending' | 'posted';
  metadata?: Metadata;
  effective_date: string; // date
  ledger_entries: any[]; // Assuming more specific LedgerEntryCreateRequest[]
  external_id?: string;
  ledgerable_type?: string; // enum
  ledgerable_id?: string; // uuid
}

export interface DocumentCreateRequest {
  document_type?: string;
  file: File | Blob; // For multipart/form-data
}

// Full PaymentOrder object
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
  originating_account_id: string; // uuid
  receiving_account_id: string; // uuid
  accounting: Accounting;
  accounting_category_id: string | null; // uuid, deprecated
  accounting_ledger_class_id: string | null; // uuid, deprecated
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
  expires_at: string | null; // date-time
  status: PaymentOrderStatus;
  receiving_account: any | null; // Complex type (ExternalAccount | InternalAccount), simplifying for hook
  receiving_account_type: 'internal_account' | 'external_account';
  counterparty_id: string | null; // uuid
  transaction_ids: string[]; // uuid
  ledger_transaction_id: string | null; // uuid
  current_return: any | null; // Complex type (Return), simplifying for hook
  transaction_monitoring_enabled: boolean;
  compliance_rule_metadata: Metadata | null;
  reference_numbers: any[]; // Complex type (PaymentReference[]), simplifying for hook
  vendor_failure_reason: string | null;
  decision_id: string | null; // uuid
}

// Request body for creating a Payment Order
export interface PaymentOrderCreateRequest {
  type: PaymentOrderType;
  subtype?: PaymentOrderSubtype | null;
  amount: number;
  direction: PaymentOrderDirection;
  priority?: PaymentOrderPriority;
  originating_account_id: string; // uuid
  receiving_account_id?: string; // uuid - either this or receiving_account must be present
  accounting?: Accounting;
  accounting_category_id?: string | null; // uuid, deprecated
  accounting_ledger_class_id?: string | null; // uuid, deprecated
  currency?: Currency;
  effective_date?: string; // date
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
  expires_at?: string | null; // date-time
  fallback_type?: 'ach';
  receiving_account?: ReceivingAccountRequest; // Used when creating an external account on the fly
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  documents?: DocumentCreateRequest[]; // Note: Requires `multipart/form-data` content type
}

// Request body for updating a Payment Order
export interface PaymentOrderUpdateRequest {
  type?: PaymentOrderType; // Note: Cannot be updated for all statuses
  subtype?: PaymentOrderSubtype | null;
  amount?: number;
  direction?: PaymentOrderDirection;
  priority?: PaymentOrderPriority;
  originating_account_id?: string; // uuid
  receiving_account_id?: string; // uuid
  accounting?: Accounting;
  accounting_category_id?: string | null; // uuid, deprecated
  accounting_ledger_class_id?: string | null; // uuid, deprecated
  currency?: Currency;
  effective_date?: string; // date
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: Metadata; // Setting value to null/empty string removes it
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
  expires_at?: string | null; // date-time
  status?: PaymentOrderStatus; // Can be 'cancelled', 'approved', 'needs_approval'
  counterparty_id?: string | null; // uuid
  fallback_type?: 'ach';
  receiving_account?: ReceivingAccountRequest;
  line_items?: LineItemRequest[];
}

// Query parameters for listing Payment Orders
export interface ListPaymentOrdersParams {
  after_cursor?: string;
  per_page?: number;
  type?: PaymentOrderType;
  priority?: PaymentOrderPriority;
  counterparty_id?: string; // uuid
  originating_account_id?: string; // uuid
  transaction_id?: string; // uuid
  status?: PaymentOrderStatus;
  direction?: PaymentOrderDirection;
  reference_number?: string;
  effective_date_start?: string; // date
  effective_date_end?: string; // date
  metadata?: Metadata;
}

// --- API Calls ---

const getPaymentOrders = async (params?: ListPaymentOrdersParams): Promise<PaymentOrder[]> => {
  const response = await apiClient.get('/payment_orders', { params });
  return response.data;
};

const getPaymentOrder = async (id: string): Promise<PaymentOrder> => {
  const response = await apiClient.get(`/payment_orders/${id}`);
  return response.data;
};

const createPaymentOrder = async (
  data: PaymentOrderCreateRequest,
  idempotencyKey?: string
): Promise<PaymentOrder> => {
  let headers: { [key: string]: string } = {};
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  // Check if documents array exists and has elements with 'file' property
  const hasFiles = data.documents && data.documents.some(doc => doc.file instanceof File || doc.file instanceof Blob);

  if (hasFiles) {
    const formData = new FormData();
    for (const key in data) {
      if (key === 'documents') {
        data.documents?.forEach((doc, index) => {
          if (doc.file) {
            formData.append(`documents[${index}][file]`, doc.file, (doc.file as File).name || `document_${index}`);
          }
          if (doc.document_type) {
            formData.append(`documents[${index}][document_type]`, doc.document_type);
          }
        });
      } else {
        const value = (data as any)[key]; // Use 'any' for simpler key access
        if (value !== undefined && value !== null) {
          if (typeof value === 'object' && !(value instanceof File) && !(value instanceof Blob)) {
            // Stringify complex objects like metadata, accounting, receiving_account, ledger_transaction, line_items
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, String(value));
          }
        }
      }
    }
    // Axios will automatically set Content-Type: multipart/form-data with boundary
    const response = await apiClient.post('/payment_orders', formData, { headers });
    return response.data;
  } else {
    // Default to application/json if no files are present
    headers['Content-Type'] = 'application/json';
    const response = await apiClient.post('/payment_orders', data, { headers });
    return response.data;
  }
};

const updatePaymentOrder = async (
  id: string,
  data: PaymentOrderUpdateRequest
): Promise<PaymentOrder> => {
  const response = await apiClient.patch(`/payment_orders/${id}`, data);
  return response.data;
};

// --- React Query Hooks ---

/**
 * Hook for fetching a list of Payment Orders.
 * @param params Query parameters for filtering and pagination.
 */
export function usePaymentOrdersList(params?: ListPaymentOrdersParams) {
  return useQuery<PaymentOrder[], AxiosError>({
    queryKey: ['paymentOrders', params],
    queryFn: () => getPaymentOrders(params),
  });
}

/**
 * Hook for fetching a single Payment Order by its ID.
 * @param id The ID of the Payment Order.
 * @param enabled Whether the query should be enabled. Defaults to `true` if `id` is provided.
 */
export function usePaymentOrder(id: string | undefined, enabled: boolean = !!id) {
  return useQuery<PaymentOrder, AxiosError>({
    queryKey: ['paymentOrder', id],
    queryFn: () => {
      if (!id) {
        throw new Error('Payment Order ID is required');
      }
      return getPaymentOrder(id);
    },
    enabled: enabled,
  });
}

/**
 * Hook for creating a new Payment Order.
 * Invalidates the 'paymentOrders' list query on success.
 */
export function useCreatePaymentOrder() {
  const queryClient = useQueryClient();
  return useMutation<PaymentOrder, AxiosError, { data: PaymentOrderCreateRequest; idempotencyKey?: string }>({
    mutationFn: ({ data, idempotencyKey }) => createPaymentOrder(data, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paymentOrders'] });
    },
  });
}

/**
 * Hook for updating an existing Payment Order.
 * Invalidates the 'paymentOrders' list and specific 'paymentOrder' queries on success.
 */
export function useUpdatePaymentOrder() {
  const queryClient = useQueryClient();
  return useMutation<PaymentOrder, AxiosError, { id: string; data: PaymentOrderUpdateRequest }>({
    mutationFn: ({ id, data }) => updatePaymentOrder(id, data),
    onSuccess: (updatedPaymentOrder) => {
      queryClient.invalidateQueries({ queryKey: ['paymentOrders'] });
      queryClient.invalidateQueries({ queryKey: ['paymentOrder', updatedPaymentOrder.id] });
    },
  });
}
```