```typescript
import { ExpectedPayment, ExpectedPaymentCreateRequest, ExpectedPaymentUpdateResponse, ExpectedPaymentUpdateParams } from '../models';
import { BaseService } from './baseService';

export class ExpectedPaymentService extends BaseService {
  /**
   * List Expected Payments
   * Get a list of all expected payments
   */
  async listExpectedPayments(
    query: {
      after_cursor?: string;
      per_page?: number;
      status?: 'archived' | 'reconciled' | 'unreconciled';
      internal_account_id?: string;
      direction?: 'credit' | 'debit';
      type?:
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
      counterparty_id?: string;
      metadata?: Record<string, string>;
      created_at_lower_bound?: string;
      created_at_upper_bound?: string;
    } = {}
  ): Promise<{ data: ExpectedPayment[]; next_cursor: string | null; }> {
    const url = `/expected_payments`;
    const result = await this.get<{ data: ExpectedPayment[]; next_cursor: string | null; }>(url, query);
    return result;
  }

  /**
   * Create Expected Payment
   * Create a new Expected Payment
   */
  async createExpectedPayment(
    body: ExpectedPaymentCreateRequest,
    headers: { 'Idempotency-Key'?: string } = {}
  ): Promise<ExpectedPayment> {
    const url = `/expected_payments`;
    const result = await this.post<ExpectedPayment>(url, body, { headers });
    return result;
  }

  /**
   * Get Expected Payment
   * Get details on a single expected payment
   */
  async getExpectedPayment(id: string): Promise<ExpectedPayment> {
    const url = `/expected_payments/${id}`;
    const result = await this.get<ExpectedPayment>(url);
    return result;
  }

  /**
   * Update Expected Payment
   * Update an existing Expected Payment
   */
  async updateExpectedPayment(
    id: string,
    body: ExpectedPaymentUpdateParams
  ): Promise<ExpectedPaymentUpdateResponse> {
    const url = `/expected_payments/${id}`;
    const result = await this.patch<ExpectedPaymentUpdateResponse>(url, body);
    return result;
  }

  /**
   * Delete Expected Payment
   * Delete an existing Expected Payment
   */
  async deleteExpectedPayment(id: string): Promise<void> {
    const url = `/expected_payments/${id}`;
    await this.delete<void>(url);
  }
}
```