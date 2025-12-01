import React from 'react';
import { useQuery } from 'react-query';
import { useParams } from 'react-router-dom';

import { ModernTreasuryAPI } from '../../../api';
import { PaymentOrderDetails } from '../../../components/PaymentOrderDetails';
import { useAPI } from '../../../hooks/useAPI';
import { PaymentOrder } from '../../../types';

export const PaymentOrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { apiClient } = useAPI();

  const {
    data: paymentOrder,
    isLoading,
    isError,
    error,
  } = useQuery<PaymentOrder, Error>(['paymentOrder', id], () =>
    apiClient.getPaymentOrder(id)
  );

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return <div>Error: {error?.message}</div>;
  }

  if (!paymentOrder) {
    return <div>Payment Order not found.</div>;
  }

  return <PaymentOrderDetails paymentOrder={paymentOrder} />;
};
