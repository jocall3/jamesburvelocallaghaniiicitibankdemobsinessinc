```typescript
import { ApiClient } from '../../../common/apiClient';
import {
  PaginatedResponse,
  PaginationParams,
  Metadata,
} from '../../../common/types';
import {
  ExternalAccount,
  ExternalAccountCreateRequest,
  ExternalAccountUpdateRequest,
  ExternalAccountVerifyRequest,
  ExternalAccountCompleteVerificationRequest,
} from '../types';

/**
 * Parameters for listing external accounts.
 */
export type ListExternalAccountsParams = PaginationParams & {
  party_name?: string;
  counterparty_id?: string;
  metadata?: Metadata;
};

/**
 * A service class for interacting with the External Account endpoints of the Modern Treasury API.
 */
export class ExternalAccountService {
  constructor(private apiClient: ApiClient) {}

  /**
   * Get a paginated list of all external accounts.
   * @param params - Optional parameters to filter the list of external accounts.
   * @returns A promise that resolves to a paginated response of external accounts.
   */
  public async list(
    params?: ListExternalAccountsParams
  ): Promise<PaginatedResponse<ExternalAccount>> {
    const response = await this.apiClient.get<ExternalAccount[]>(
      '/api/external_accounts',
      { params }
    );
    return this.apiClient.handlePagination<ExternalAccount>(response);
  }

  /**
   * Create a new external account.
   * @param data - The data for the new external account.
   * @returns A promise that resolves to the newly created external account.
   */
  public async create(
    data: ExternalAccountCreateRequest
  ): Promise<ExternalAccount> {
    const response = await this.apiClient.post<ExternalAccount>(
      '/api/external_accounts',
      data
    );
    return response.data;
  }

  /**
   * Get details on a single external account.
   * @param id - The ID of the external account.
   * @returns A promise that resolves to the external account.
   */
  public async retrieve(id: string): Promise<ExternalAccount> {
    const response = await this.apiClient.get<ExternalAccount>(
      `/api/external_accounts/${id}`
    );
    return response.data;
  }

  /**
   * Updates a given external account with new information.
   * @param id - The ID of the external account to update.
   * @param data - The data to update the external account with.
   * @returns A promise that resolves to the updated external account.
   */
  public async update(
    id: string,
    data: ExternalAccountUpdateRequest
  ): Promise<ExternalAccount> {
    const response = await this.apiClient.patch<ExternalAccount>(
      `/api/external_accounts/${id}`,
      data
    );
    return response.data;
  }

  /**
   * Deletes a given external account.
   * @param id - The ID of the external account to delete.
   * @returns A promise that resolves when the external account is deleted.
   */
  public async delete(id: string): Promise<void> {
    await this.apiClient.delete(`/api/external_accounts/${id}`);
  }

  /**
   * Verify an external account.
   * @param id - The ID of the external account to verify.
   * @param data - The verification details.
   * @returns A promise that resolves to the external account with an updated verification status.
   */
  public async verify(
    id: string,
    data: ExternalAccountVerifyRequest
  ): Promise<ExternalAccount> {
    const response = await this.apiClient.post<ExternalAccount>(
      `/api/external_accounts/${id}/verify`,
      data
    );
    return response.data;
  }

  /**
   * Complete the verification of an external account.
   * @param id - The ID of the external account to complete verification for.
   * @param data - The details to complete the verification.
   * @returns A promise that resolves to the external account with an updated verification status.
   */
  public async completeVerification(
    id: string,
    data: ExternalAccountCompleteVerificationRequest
  ): Promise<ExternalAccount> {
    const response = await this.apiClient.post<ExternalAccount>(
      `/api/external_accounts/${id}/complete_verification`,
      data
    );
    return response.data;
  }
}
```