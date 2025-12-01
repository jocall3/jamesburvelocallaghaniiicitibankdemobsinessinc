```typescript
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  listExternalAccounts,
  createExternalAccount,
  getExternalAccount,
  updateExternalAccount,
  deleteExternalAccount,
  verifyExternalAccount,
  completeVerificationExternalAccount,
} from '../../../../api';
import type {
  ExternalAccount,
  ExternalAccountCreateRequest,
  ExternalAccountUpdateRequest,
  ExternalAccountVerifyRequest,
  ExternalAccountCompleteVerificationRequest,
  ErrorMessage,
} from '../../../../api/types';

/**
 * Query keys for external accounts.
 */
export const EXTERNAL_ACCOUNTS_KEYS = {
  all: ['externalAccounts'] as const,
  lists: () => [...EXTERNAL_ACCOUNTS_KEYS.all, 'list'] as const,
  list: (filters: Record<string, any>) =>
    [...EXTERNAL_ACCOUNTS_KEYS.lists(), filters] as const,
  details: () => [...EXTERNAL_ACCOUNTS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...EXTERNAL_ACCOUNTS_KEYS.details(), id] as const,
};

interface ListExternalAccountsParams {
  after_cursor?: string | null;
  per_page?: number;
  party_name?: string;
  counterparty_id?: string;
  metadata?: Record<string, string>;
}

/**
 * Fetches a paginated list of external accounts.
 * @param params - Filtering and pagination parameters.
 */
export const useExternalAccountsList = (
  params: ListExternalAccountsParams = {}
) => {
  return useQuery<ExternalAccount[], ErrorMessage>(
    EXTERNAL_ACCOUNTS_KEYS.list(params),
    () => listExternalAccounts(params),
    {
      keepPreviousData: true,
    }
  );
};

/**
 * Fetches a single external account by its ID.
 * @param id - The ID of the external account.
 */
export const useExternalAccount = (id: string | undefined) => {
  return useQuery<ExternalAccount, ErrorMessage>(
    EXTERNAL_ACCOUNTS_KEYS.detail(id!),
    () => getExternalAccount({ id: id! }),
    {
      enabled: !!id,
    }
  );
};

/**
 * Creates a new external account.
 */
export const useCreateExternalAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ExternalAccount,
    ErrorMessage,
    ExternalAccountCreateRequest
  >((data) => createExternalAccount(data), {
    onSuccess: () => {
      queryClient.invalidateQueries(EXTERNAL_ACCOUNTS_KEYS.lists());
    },
  });
};

/**
 * Updates an existing external account.
 */
export const useUpdateExternalAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ExternalAccount,
    ErrorMessage,
    { id: string; data: ExternalAccountUpdateRequest }
  >(({ id, data }) => updateExternalAccount({ id }, data), {
    onSuccess: (newData, { id }) => {
      queryClient.setQueryData(EXTERNAL_ACCOUNTS_KEYS.detail(id), newData);
      // Optimistically update the list cache
      queryClient.setQueriesData(
        EXTERNAL_ACCOUNTS_KEYS.lists(),
        (oldData: ExternalAccount[] | undefined) =>
          oldData?.map((item) => (item.id === id ? newData : item))
      );
    },
  });
};

/**
 * Deletes an external account.
 */
export const useDeleteExternalAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ErrorMessage, string>(
    (id) => deleteExternalAccount({ id }),
    {
      onSuccess: (_, id) => {
        queryClient.removeQueries(EXTERNAL_ACCOUNTS_KEYS.detail(id));
        // Optimistically remove from list cache
        queryClient.setQueriesData(
          EXTERNAL_ACCOUNTS_KEYS.lists(),
          (oldData: ExternalAccount[] | undefined) =>
            oldData?.filter((item) => item.id !== id)
        );
      },
    }
  );
};

/**
 * Initiates the verification process for an external account.
 */
export const useVerifyExternalAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ExternalAccount,
    ErrorMessage,
    { id: string; data: ExternalAccountVerifyRequest }
  >(({ id, data }) => verifyExternalAccount({ id }, data), {
    onSuccess: (newData, { id }) => {
      queryClient.setQueryData(EXTERNAL_ACCOUNTS_KEYS.detail(id), newData);
      queryClient.invalidateQueries(EXTERNAL_ACCOUNTS_KEYS.lists());
    },
  });
};

/**
 * Completes the verification of an external account using micro-deposit amounts.
 */
export const useCompleteVerificationExternalAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ExternalAccount,
    ErrorMessage,
    { id: string; data: ExternalAccountCompleteVerificationRequest }
  >(({ id, data }) => completeVerificationExternalAccount({ id }, data), {
    onSuccess: (newData, { id }) => {
      queryClient.setQueryData(EXTERNAL_ACCOUNTS_KEYS.detail(id), newData);
      queryClient.invalidateQueries(EXTERNAL_ACCOUNTS_KEYS.lists());
    },
  });
};
```