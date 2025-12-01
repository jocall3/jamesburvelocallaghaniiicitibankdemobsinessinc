```typescript
import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from 'react-query';
import {
  listLedgerTransactions,
  getLedgerTransaction,
  createLedgerTransaction,
  updateLedgerTransaction,
  listLedgerTransactionVersions,
} from '../api/ledgers';
import {
  LedgerTransaction,
  LedgerTransactionCreateRequest,
  LedgerTransactionUpdateRequest,
  ListLedgerTransactionsParams,
  ListLedgerTransactionVersionsParams,
  LedgerTransactionVersion,
} from '../types/ledgers';
import { ErrorMessage } from '../types/errors';

// --- Query Keys ---
const LEDGER_TRANSACTION_QUERY_KEYS = {
  all: ['ledgerTransactions'] as const,
  lists: () => [...LEDGER_TRANSACTION_QUERY_KEYS.all, 'list'] as const,
  list: (params: ListLedgerTransactionsParams) => [...LEDGER_TRANSACTION_QUERY_KEYS.lists(), params] as const,
  detail: (id: string) => [...LEDGER_TRANSACTION_QUERY_KEYS.all, 'detail', id] as const,
  versions: () => [...LEDGER_TRANSACTION_QUERY_KEYS.all, 'versions'] as const,
  versionsList: (params: ListLedgerTransactionVersionsParams) => [...LEDGER_TRANSACTION_QUERY_KEYS.versions(), params] as const,
};

// --- Hooks for Listing/Fetching ---

export const useLedgerTransactions = (
  params: ListLedgerTransactionsParams,
  options?: Omit<UseQueryOptions<LedgerTransaction[], ErrorMessage, LedgerTransaction[], ReturnType<typeof listLedgerTransactions>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery(
    LEDGER_TRANSACTION_QUERY_KEYS.list(params),
    () => listLedgerTransactions(params),
    options
  );
};

export const useLedgerTransactionDetail = (
  id: string,
  options?: Omit<UseQueryOptions<LedgerTransaction, ErrorMessage, LedgerTransaction, ReturnType<typeof getLedgerTransaction>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery(
    LEDGER_TRANSACTION_QUERY_KEYS.detail(id),
    () => getLedgerTransaction(id),
    options
  );
};

export const useLedgerTransactionVersions = (
  transactionId: string,
  params: ListLedgerTransactionVersionsParams,
  options?: Omit<UseQueryOptions<LedgerTransactionVersion[], ErrorMessage, LedgerTransactionVersion[], ReturnType<typeof listLedgerTransactionVersions>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery(
    LEDGER_TRANSACTION_QUERY_KEYS.versionsList({ transactionId, ...params }),
    () => listLedgerTransactionVersions(transactionId, params),
    options
  );
};

// --- Hooks for Mutations ---

export type UseCreateLedgerTransactionOptions = Omit<
  UseMutationOptions<LedgerTransaction, ErrorMessage, { requestBody: LedgerTransactionCreateRequest, idempotencyKey?: string }, unknown>,
  'mutationFn'
>;

export const useCreateLedgerTransaction = (options?: UseCreateLedgerTransactionOptions) => {
  const queryClient = useQueryClient();
  return useMutation<LedgerTransaction, ErrorMessage, { requestBody: LedgerTransactionCreateRequest, idempotencyKey?: string }>(
    ({ requestBody, idempotencyKey }) => createLedgerTransaction(requestBody, idempotencyKey),
    {
      onSuccess: (data) => {
        // Invalidate list queries if necessary, though creation often requires knowing the ID for detail update
        queryClient.invalidateQueries(LEDGER_TRANSACTION_QUERY_KEYS.lists());
        // Optionally add to cache at detail level if logic dictates
        queryClient.setQueryData(LEDGER_TRANSACTION_QUERY_KEYS.detail(data.id), data);
      },
      ...options,
    }
  );
};

export type UseUpdateLedgerTransactionOptions = Omit<
  UseMutationOptions<LedgerTransaction, ErrorMessage, { id: string, requestBody: LedgerTransactionUpdateRequest }, unknown>,
  'mutationFn'
>;

export const useUpdateLedgerTransaction = (options?: UseUpdateLedgerTransactionOptions) => {
  const queryClient = useQueryClient();
  return useMutation<LedgerTransaction, ErrorMessage, { id: string, requestBody: LedgerTransactionUpdateRequest }>(
    ({ id, requestBody }) => updateLedgerTransaction(id, requestBody),
    {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries(LEDGER_TRANSACTION_QUERY_KEYS.lists());
        queryClient.setQueryData(LEDGER_TRANSACTION_QUERY_KEYS.detail(variables.id), data);
      },
      ...options,
    }
  );
};
```