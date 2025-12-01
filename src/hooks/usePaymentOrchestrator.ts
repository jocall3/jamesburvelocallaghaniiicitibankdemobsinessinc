```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_CONDUCTOR_API_URL;

interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  client_secret: string;
}

interface CreatePaymentIntentResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  client_secret: string;
}

interface PaymentIntentStatusResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

const createPaymentIntent = async (
  amount: number,
  currency: string
): Promise<CreatePaymentIntentResponse> => {
  const response = await axios.post(`${API_URL}/payment_intents`, {
    amount,
    currency,
  });
  return response.data;
};

const getPaymentIntent = async (id: string): Promise<PaymentIntentStatusResponse> => {
  const response = await axios.get(`${API_URL}/payment_intents/${id}`);
  return response.data;
};

export const usePaymentOrchestrator = (paymentIntentId?: string) => {
  const queryClient = useQueryClient();

  const createMutation = useMutation(
    ({ amount, currency }: { amount: number; currency: string }) =>
      createPaymentIntent(amount, currency),
    {
      onSuccess: (data) => {
        queryClient.setQueryData(['paymentIntent', data.id], data);
      },
    }
  );

  const paymentIntentQuery = useQuery<PaymentIntentStatusResponse, Error>(
    ['paymentIntent', paymentIntentId],
    () => getPaymentIntent(paymentIntentId!),
    {
      enabled: !!paymentIntentId,
      refetchInterval: 5000, // Refetch every 5 seconds
    }
  );

  return {
    createPaymentIntent: createMutation.mutate,
    createPaymentIntentLoading: createMutation.isLoading,
    createPaymentIntentError: createMutation.error,
    paymentIntent: paymentIntentQuery.data,
    paymentIntentLoading: paymentIntentQuery.isLoading,
    paymentIntentError: paymentIntentQuery.error,
    refetchPaymentIntent: paymentIntentQuery.refetch,
  };
};
```