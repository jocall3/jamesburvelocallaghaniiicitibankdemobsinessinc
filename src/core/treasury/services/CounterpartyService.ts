import { BaseService } from '../../BaseService';
import { Counterparty, CounterpartyCollectAccountRequest, CounterpartyCollectAccountResponse, CounterpartyCreateRequest, CounterpartyUpdateRequest } from '../types/Counterparty';
import { PagedResponse } from '../types/Paging';

/**
 * A service dedicated to creating, updating, and managing counterparty information.
 */
export class CounterpartyService extends BaseService {
  /**
   * List all Counterparties.
   *
   * @param params - Optional query parameters for filtering and pagination.
   * @returns A promise that resolves to a PagedResponse of Counterparty objects.
   */
  public async list(params?: {
    after_cursor?: string;
    per_page?: number;
    name?: string;
    email?: string;
    metadata?: { [key: string]: string };
    created_at_lower_bound?: string;
    created_at_upper_bound?: string;
  }): Promise<PagedResponse<Counterparty>> {
    const response = await this.client.get<Counterparty[]>('/api/counterparties', { params });
    const perPage = response.headers['x-per-page'];
    const afterCursor = response.headers['x-after-cursor'];

    return {
      data: response.data,
      per_page: perPage ? parseInt(perPage) : undefined,
      after_cursor: afterCursor || undefined,
    };
  }

  /**
   * Create a new Counterparty.
   *
   * @param data - The data required to create a new counterparty.
   * @param idempotencyKey - An optional unique key for idempotency.
   * @returns A promise that resolves to the created Counterparty object.
   */
  public async create(data: CounterpartyCreateRequest, idempotencyKey?: string): Promise<Counterparty> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const response = await this.client.post<Counterparty>('/api/counterparties', data, { headers });
    return response.data;
  }

  /**
   * Get details on a single Counterparty.
   *
   * @param id - The ID of the existing counterparty.
   * @returns A promise that resolves to the Counterparty object.
   */
  public async retrieve(id: string): Promise<Counterparty> {
    const response = await this.client.get<Counterparty>(`/api/counterparties/${id}`);
    return response.data;
  }

  /**
   * Update a given Counterparty with new information.
   *
   * @param id - The ID of the existing counterparty.
   * @param data - The data to update the counterparty with.
   * @returns A promise that resolves to the updated Counterparty object.
   */
  public async update(id: string, data: CounterpartyUpdateRequest): Promise<Counterparty> {
    const response = await this.client.patch<Counterparty>(`/api/counterparties/${id}`, data);
    return response.data;
  }

  /**
   * Delete a given Counterparty.
   *
   * @param id - The ID of the existing counterparty.
   * @returns A promise that resolves when the deletion is successful (204 No Content).
   */
  public async delete(id: string): Promise<void> {
    await this.client.delete(`/api/counterparties/${id}`);
  }

  /**
   * Send an email requesting account details from the counterparty.
   *
   * @param id - The ID of the counterparty.
   * @param data - The payload defining the email and form fields.
   * @param idempotencyKey - An optional unique key for idempotency.
   * @returns A promise that resolves to the response containing the form link.
   */
  public async collectAccountDetails(
    id: string,
    data: CounterpartyCollectAccountRequest,
    idempotencyKey?: string
  ): Promise<CounterpartyCollectAccountResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const response = await this.client.post<CounterpartyCollectAccountResponse>(
      `/api/counterparties/${id}/collect_account`,
      data,
      { headers }
    );
    return response.data;
  }
}
