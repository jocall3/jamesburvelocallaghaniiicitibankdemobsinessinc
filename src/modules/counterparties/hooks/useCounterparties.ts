```typescript
import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import apiClient from '../../api/apiClient'; // Assuming a pre-configured API client
import {
  Counterparty,
  CounterpartyCreateRequest,
  CounterpartyUpdateRequest,
  ListCounterpartiesParams,
} from '../types'; // Assuming types are defined in a sibling folder

// --- Query Keys ---
const COUNTERPARTIES_QUERY_KEY_PREFIX = 'counterparties';

const getCounterpartiesListQueryKey = (params?: ListCounterpartiesParams) => [
  COUNTERPARTIES_QUERY_KEY_PREFIX,
  'list',
  params,
];
const getCounterpartyDetailQueryKey = (id: string) => [
  COUNTERPARTIES_QUERY_KEY_PREFIX,
  'detail',
  id,
];

// --- API Service Functions ---

/**
 * Fetches a paginated list of all counterparties.
 * Corresponds to: GET /api/counterparties
 * @param params - Optional query parameters for filtering and pagination.
 */
const getCounterparties = async (
  params?: ListCounterpartiesParams
): Promise<Counterparty[]> => {
  const { data } = await apiClient.get<Counterparty[]>('/api/counterparties', {
    params,
  });
  return data;
};

/**
 * Fetches details on a single counterparty.
 * Corresponds to: GET /api/counterparties/{id}
 * @param id - The ID of the counterparty.
 */
const getCounterparty = async (id: string): Promise<Counterparty> => {
  const { data } = await apiClient.get<Counterparty>(`/api/counterparties/${id}`);
  return data;
};

/**
 * Creates a new counterparty.
 * Corresponds to: POST /api/counterparties
 * @param payload - The data for the new counterparty.
 */
const createCounterparty = async (
  payload: CounterpartyCreateRequest
): Promise<Counterparty> => {
  const { data } = await apiClient.post<Counterparty>(
    '/api/counterparties',
    payload
  );
  return data;
};

/**
 * Updates a given counterparty with new information.
 * Corresponds to: PATCH /api/counterparties/{id}
 * @param id - The ID of the counterparty to update.
 * @param payload - The update data.
 */
const updateCounterparty = async ({
  id,
  ...payload
}: { id: string } & CounterpartyUpdateRequest): Promise<Counterparty> => {
  const { data } = await apiClient.patch<Counterparty>(
    `/api/counterparties/${id}`,
    payload
  );
  return data;
};

/**
 * Deletes a given counterparty.
 * Corresponds to: DELETE /api/counterparties/{id}
 * @param id - The ID of the counterparty to delete.
 */
const deleteCounterparty = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/counterparties/${id}`);
};

// --- React Query Hooks ---

/**
 * Hook to fetch a list of counterparties.
 * @param params - Query parameters for filtering and pagination.
 */
export const useCounterparties = (
  params?: ListCounterpartiesParams
): UseQueryResult<Counterparty[], Error> => {
  return useQuery({
    queryKey: getCounterpartiesListQueryKey(params),
    queryFn: () => getCounterparties(params),
  });
};

/**
 * Hook to fetch details for a single counterparty.
 * @param id - The ID of the counterparty. Disabled if undefined.
 */
export const useCounterparty = (
  id: string | undefined
): UseQueryResult<Counterparty, Error> => {
  return useQuery({
    queryKey: getCounterpartyDetailQueryKey(id!),
    queryFn: () => getCounterparty(id!),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new counterparty.
 */
export const useCreateCounterparty = (): UseMutationResult<
  Counterparty,
  Error,
  CounterpartyCreateRequest
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCounterparty,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [COUNTERPARTIES_QUERY_KEY_PREFIX, 'list'],
      });
    },
  });
};

/**
 * Hook for updating an existing counterparty.
 */
export const useUpdateCounterparty = (): UseMutationResult<
  Counterparty,
  Error,
  { id: string } & CounterpartyUpdateRequest
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCounterparty,
    onSuccess: (updatedCounterparty) => {
      const detailKey = getCounterpartyDetailQueryKey(updatedCounterparty.id);
      
      // Update the detail query cache directly
      queryClient.setQueryData(detailKey, updatedCounterparty);

      // Invalidate the list to refetch with the latest data
      queryClient.invalidateQueries({
        queryKey: [COUNTERPARTIES_QUERY_KEY_PREFIX, 'list'],
      });
    },
  });
};

/**
 * Hook for deleting a counterparty.
 */
export const useDeleteCounterparty = (): UseMutationResult<
  void,
  Error,
  string
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCounterparty,
    onSuccess: (_, deletedId) => {
      // Invalidate the list query to reflect the deletion
      queryClient.invalidateQueries({
        queryKey: [COUNTERPARTIES_QUERY_KEY_PREFIX, 'list'],
      });
      // Remove the deleted item's detail query from the cache
      queryClient.removeQueries({
        queryKey: getCounterpartyDetailQueryKey(deletedId),
      });
    },
  });
};
```