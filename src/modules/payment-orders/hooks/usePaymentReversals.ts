```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createReversal,
  getReversals,
  getPaymentOrder,
  createReversal as createReversalMutation,
} from '@/lib/api/payment-orders';
import { Reversal } from '@/lib/types/payment-orders';
import { CreateReversalRequest } from '@/lib/types/api/payment-orders';

export const usePaymentReversals = (paymentOrderId: string) => {
  const queryClient = useQueryClient();

  const { data: paymentOrder, isLoading: isLoadingPaymentOrder } = useQuery(
    ['paymentOrder', paymentOrderId],
    () => getPaymentOrder(paymentOrderId),
    { enabled: !!paymentOrderId }
  );

  const {
    data: reversals,
    isLoading: isLoadingReversals,
    isError: isErrorReversals,
    error: errorReversals,
  } = useQuery<Reversal[], Error>(
    ['reversals', paymentOrderId],
    () => getReversals(paymentOrderId),
    {
      enabled: !!paymentOrderId,
      select: (data) => data.sort((a, b) => b.created_at.localeCompare(a.created_at)),
    }
  );

  const { mutate: createReversalMutationFn, isLoading: isCreatingReversal } =
    useMutation(
      (payload: CreateReversalRequest) =>
        createReversalMutation(paymentOrderId, payload),
      {
        onSuccess: (newReversal) => {
          queryClient.invalidateQueries(['reversals', paymentOrderId]);
          queryClient.setQueryData<Reversal[]>(
            ['reversals', paymentOrderId],
            (oldData) =>
              oldData ? [newReversal, ...oldData] : [newReversal]
          );
        },
      }
    );

  return {
    paymentOrder,
    isLoadingPaymentOrder,
    reversals,
    isLoadingReversals,
    isErrorReversals,
    errorReversals,
    createReversalMutationFn,
    isCreatingReversal,
  };
};
```