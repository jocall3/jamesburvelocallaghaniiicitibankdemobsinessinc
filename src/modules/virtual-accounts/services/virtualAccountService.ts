```typescript
import {
  CreateVirtualAccountRequest,
  VirtualAccount,
  UpdateVirtualAccountRequest,
} from '../types';
import { httpClient } from '../../../config/httpClient';
import { AsyncResponse } from '../../../types';

export const listVirtualAccounts = async (
  afterCursor?: string,
  perPage?: number,
  internalAccountId?: string,
  counterpartyId?: string,
  metadata?: Record<string, string>,
): Promise<{ data: VirtualAccount[]; nextCursor: string | null }> => {
  try {
    const params: Record<string, string | number | undefined> = {
      ...(afterCursor ? { after_cursor: afterCursor } : {}),
      ...(perPage ? { per_page: perPage } : {}),
      ...(internalAccountId ? { internal_account_id: internalAccountId } : {}),
      ...(counterpartyId ? { counterparty_id: counterpartyId } : {}),
      ...(metadata ? { metadata: JSON.stringify(metadata) } : {}),
    };

    const response = await httpClient.get<{
      data: VirtualAccount[];
      'X-After-Cursor': string | null;
      'X-Per-Page': number | null;
    }>('/api/virtual_accounts', {
      params,
    });

    return {
      data: response.data,
      nextCursor: response.headers['x-after-cursor'] || null,
    };
  } catch (error: any) {
    throw error;
  }
};

export const createVirtualAccount = async (
  data: CreateVirtualAccountRequest,
  idempotencyKey?: string,
): Promise<VirtualAccount> => {
  try {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const response = await httpClient.post<VirtualAccount>('/api/virtual_accounts', data, {
      headers,
    });
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const getVirtualAccount = async (id: string): Promise<VirtualAccount> => {
  try {
    const response = await httpClient.get<VirtualAccount>(`/api/virtual_accounts/${id}`);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const updateVirtualAccount = async (
  id: string,
  data: UpdateVirtualAccountRequest,
): Promise<VirtualAccount> => {
  try {
    const response = await httpClient.patch<VirtualAccount>(`/api/virtual_accounts/${id}`, data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const deleteVirtualAccount = async (id: string): Promise<void> => {
  try {
    await httpClient.delete(`/api/virtual_accounts/${id}`);
  } catch (error: any) {
    throw error;
  }
};
```