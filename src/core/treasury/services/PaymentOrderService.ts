```typescript
import {
  PaymentOrder,
  PaymentOrderCreateRequest,
  PaymentOrderAsyncCreateRequest,
  PaymentOrderUpdateRequest,
  AsyncResponse,
} from '../types';
import { ModernTreasuryClient, PaginatedList } from '../client';

/**
 * Interface for the parameters to list Payment Orders.
 * Corresponds to the query parameters of the `GET /api/payment_orders` endpoint.
 */
export interface ListPaymentOrdersParams {
  after_cursor?: string | null;
  per_page?: number;
  type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
  priority?: 'high' | 'normal';
  counterparty_id?: string;
  originating_account_id?: string;
  transaction_id?: string;
  status?: 'approved' | 'cancelled' | 'completed' | 'denied' | 'failed' | 'needs_approval' | 'pending' | 'processing' | 'returned' | 'reversed' | 'sent';
  direction?: 'credit' | 'debit';
  reference_number?: string;
  effective_date_start?: string; // Format: YYYY-MM-DD
  effective_date_end?: string; // Format: YYYY-MM-DD
  metadata?: { [key: string]: string };
}

/**
 * A high-level service for orchestrating the creation, approval, and management
 * of payment orders using the Modern Treasury API.
 */
export class PaymentOrderService {
  constructor(private readonly client: ModernTreasuryClient) {}

  /**
   * Creates a new payment order synchronously.
   * @param data The data for creating the payment order.
   * @param idempotencyKey An optional key to ensure the request is idempotent.
   * @returns A promise that resolves to the newly created payment order.
   */
  public async create(
    data: PaymentOrderCreateRequest,
    idempotencyKey?: string
  ): Promise<PaymentOrder> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    return this.client.post<PaymentOrder>('/api/payment_orders', data, { headers });
  }

  /**
   * Creates a new payment order asynchronously. The API will return a response before
   * the payment order is created.
   * @param data The data for creating the asynchronous payment order.
   * @param idempotencyKey An optional key to ensure the request is idempotent.
   * @returns A promise that resolves to an async response object with the ID of the task.
   */
  public async createAsync(
    data: PaymentOrderAsyncCreateRequest,
    idempotencyKey?: string
  ): Promise<AsyncResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    return this.client.post<AsyncResponse>('/api/payment_orders/create_async', data, { headers });
  }

  /**
   * Retrieves a single payment order by its unique identifier.
   * @param id The ID of the payment order to retrieve.
   * @returns A promise that resolves to the requested payment order.
   */
  public async get(id: string): Promise<PaymentOrder> {
    if (!id) {
      throw new Error('Payment Order ID is required for retrieval.');
    }
    return this.client.get<PaymentOrder>(`/api/payment_orders/${id}`);
  }

  /**
   * Retrieves a paginated list of payment orders, with optional filtering.
   * @param params Filtering and pagination parameters.
   * @returns A promise that resolves to a paginated list of payment orders.
   */
  public async list(params: ListPaymentOrdersParams = {}): Promise<PaginatedList<PaymentOrder>> {
    return this.client.get<PaginatedList<PaymentOrder>>('/api/payment_orders', { params });
  }

  /**
   * Updates an existing payment order. This method can be used to update any attribute,
   * including changing its status (e.g., approving, cancelling).
   * @param id The ID of the payment order to update.
   * @param data The data to update on the payment order.
   * @returns A promise that resolves to the updated payment order.
   */
  public async update(id: string, data: PaymentOrderUpdateRequest): Promise<PaymentOrder> {
    if (!id) {
      throw new Error('Payment Order ID is required for update.');
    }
    return this.client.patch<PaymentOrder>(`/api/payment_orders/${id}`, data);
  }

  /**
   * Approves a payment order that is in a `needs_approval` state.
   * @param id The ID of the payment order to approve.
   * @returns The approved payment order.
   */
  public async approve(id: string): Promise<PaymentOrder> {
    return this.update(id, { status: 'approved' });
  }

  /**
   * Cancels a payment order. This can typically be done for payment orders that
   * are `pending`, `needs_approval`, or `approved` but not yet processed.
   * @param id The ID of the payment order to cancel.
   * @returns The cancelled payment order.
   */
  public async cancel(id: string): Promise<PaymentOrder> {
    return this.update(id, { status: 'cancelled' });
  }

  /**
   * Denies a payment order that is in a `needs_approval` state.
   * @param id The ID of the payment order to deny.
   * @returns The denied payment order.
   */
  public async deny(id: string): Promise<PaymentOrder> {
    return this.update(id, { status: 'denied' });
  }

   /**
   * Redrafts a returned payment order. The payment order must have a status of `returned`.
   * This action transitions the payment order to an `approved` state to be re-processed.
   * @param id The ID of the payment order to redraft.
   * @returns The payment order, now in an `approved` state.
   */
  public async redraft(id: string): Promise<PaymentOrder> {
    return this.update(id, { status: 'approved' });
  }

  /**
   * Resets a `denied` or `approved` payment order back to `needs_approval`. This allows
   * for re-evaluation of the payment order.
   * @param id The ID of the payment order to reset.
   * @returns The payment order, now in a `needs_approval` state.
   */
  public async resetToNeedsApproval(id: string): Promise<PaymentOrder> {
      return this.update(id, { status: 'needs_approval' });
  }
}
```