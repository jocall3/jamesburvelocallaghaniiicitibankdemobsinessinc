```typescript
import React, { useState, useEffect } from 'react';

// Define interfaces for the mock data based on relevant Stripe resource structure
interface StripeCustomer {
  id: string;
  email: string | null;
  name: string | null;
  balance: number; // in cents
  created: number; // Unix timestamp
  description: string | null;
}

interface StripePrice {
  id: string;
  nickname: string | null;
  unit_amount: number | null; // in cents
  currency: string;
}

interface StripeSubscription {
  id: string;
  customer: string; // customer ID
  status: string;
  current_period_start: number; // Unix timestamp
  current_period_end: number; // Unix timestamp
  price_id: string; // ID of the associated Price
  quantity: number;
}

const BillingView: React.FC = () => {
  const [customers, setCustomers] = useState<StripeCustomer[]>([]);
  const [subscriptions, setSubscriptions] = useState<StripeSubscription[]>([]);
  const [prices, setPrices] = useState<StripePrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBillingData = async () => {
      try {
        // Simulate an asynchronous API call
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay

        // Mock data derived from the provided YAML structure
        const mockCustomers: StripeCustomer[] = [
          {
            id: 'cus_NNNslJKODLsLoG',
            email: 'john.doe@example.com',
            name: 'John Doe',
            balance: -500, // Example: -5.00 from customer_balance_transaction
            created: 1234567890, // Unix timestamp
            description: 'My First Test Customer',
          },
        ];

        const mockPrices: StripePrice[] = [
          {
            id: 'price_1Mcd6ZJITzLVzkSmwd29pdd3',
            nickname: 'Monthly Pro Plan',
            unit_amount: 2000, // $20.00
            currency: 'usd',
          },
          {
            id: 'price_1Mcd6YJITzLVzkSmJJsJfga5', // From product default_price
            nickname: 'Basic T-Shirt',
            unit_amount: 1000, // $10.00
            currency: 'usd',
          },
        ];

        const mockSubscriptions: StripeSubscription[] = [
          {
            id: 'sub_1MlLi1JITzLVzkSmbGPN6d9R',
            customer: 'cus_NNNslJKODLsLoG',
            status: 'active',
            current_period_start: 1234567890, // Unix timestamp
            current_period_end: 1234567890 + (30 * 24 * 60 * 60), // Approximately one month later
            price_id: 'price_1Mcd6ZJITzLVzkSmwd29pdd3',
            quantity: 1,
          },
        ];

        setCustomers(mockCustomers);
        setPrices(mockPrices);
        setSubscriptions(mockSubscriptions);
      } catch (err) {
        setError('Failed to load billing data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBillingData();
  }, []); // Empty dependency array means this effect runs once on mount

  // Helper to find price details for a subscription item
  const getPriceDetails = (priceId: string): StripePrice | undefined => {
    return prices.find((price) => price.id === priceId);
  };

  // Helper to get customer name or email for display
  const getCustomerDisplay = (customerId: string): string => {
    const customer = customers.find((c) => c.id === customerId);
    return customer?.name || customer?.email || `ID: ${customerId}`;
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <p>Loading billing and subscription data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-600 bg-red-100 border border-red-400 rounded">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Billing & Subscriptions Overview</h1>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Customers</h2>
        {customers.length === 0 ? (
          <p className="text-gray-600">No customers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name / Email
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Balance
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.name || customer.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(customer.balance / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(customer.created * 1000).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <p className="text-gray-600">No subscriptions found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Plan
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subscriptions.map((sub) => {
                  const price = getPriceDetails(sub.price_id);
                  return (
                    <tr key={sub.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sub.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getCustomerDisplay(sub.customer)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                        {sub.status}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {price && price.unit_amount !== null
                          ? `${price.nickname || 'N/A'} (${(price.unit_amount / 100).toLocaleString('en-US', { style: 'currency', currency: price.currency })})`
                          : sub.price_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sub.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(sub.current_period_start * 1000).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(sub.current_period_end * 1000).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default BillingView;
```