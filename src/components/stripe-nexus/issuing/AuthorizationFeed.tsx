```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';

// Mock function to simulate fetching the latest event. In a real app, this would use WebSockets or polling.
const fetchLatestAuthorization = async () => {
  // Simulate API latency and potential new data
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock data structure based on Stripe's issuing.authorization object structure
  const mockAuthorizations = [
    {
      id: `iauth_${Math.random().toString(36).substr(2, 9)}`,
      created: Date.now() / 1000,
      amount: Math.floor(Math.random() * 50000) + 100, // in cents
      currency: 'usd',
      approved: Math.random() > 0.1,
      status: Math.random() > 0.2 ? 'pending' : 'authorized',
      merchant_data: {
        name: ['Coffee Shop', 'Gas Station', 'Online Store', 'Grocery Mart'][Math.floor(Math.random() * 4)],
        category: ['online_retail', 'gas_and_transport', 'food_and_drink', 'general'][Math.floor(Math.random() * 4)],
        city: ['San Francisco', 'New York', 'Seattle', 'Austin'][Math.floor(Math.random() * 4)],
      },
      card: {
        last4: (Math.floor(Math.random() * 9000) + 1000).toString(),
        brand: ['Visa', 'Mastercard', 'Amex'][Math.floor(Math.random() * 3)],
      },
      verification_data: {
        cvc_check: ['match', 'fail', 'not_provided'][Math.floor(Math.random() * 3)],
        address_postal_code_check: ['match', 'fail', 'not_provided'][Math.floor(Math.random() * 3)],
      }
    },
    // Add more mock entries if needed for testing feed behavior
  ];

  // Return a single simulated new authorization
  return mockAuthorizations[0];
};

const getStatusIcon = (status, approved) => {
  if (status === 'pending') {
    return <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />;
  }
  if (approved) {
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  }
  return <XCircle className="w-4 h-4 text-red-500" />;
};

const getStatusClasses = (approved) => {
  if (approved) {
    return 'bg-green-100 text-green-800 ring-green-600/20';
  }
  return 'bg-red-100 text-red-800 ring-red-600/20';
};

const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount / 100);
};

interface Authorization {
  id: string;
  created: number;
  amount: number;
  currency: string;
  approved: boolean;
  status: 'pending' | 'authorized' | 'captured' | 'denied';
  merchant_data: {
    name: string;
    category: string;
    city: string;
  };
  card: {
    last4: string;
    brand: string;
  };
  verification_data: {
    cvc_check: 'match' | 'fail' | 'not_provided';
    address_postal_code_check: 'match' | 'fail' | 'not_provided';
  };
}

const initialFeed: Authorization[] = [
  // Initial mock data matching the provided example structure if applicable, otherwise blank slate
  // Using the data structure derived from the mock fetcher above for consistency
  {
    id: 'iauth_initial_1',
    created: Date.now() / 1000 - 60,
    amount: 5500,
    currency: 'usd',
    approved: true,
    status: 'authorized',
    merchant_data: { name: 'Starbucks', category: 'food_and_drink', city: 'San Francisco' },
    card: { last4: '4242', brand: 'Visa' },
    verification_data: { cvc_check: 'match', address_postal_code_check: 'match' }
  },
  {
    id: 'iauth_initial_2',
    created: Date.now() / 1000 - 30,
    amount: 12000,
    currency: 'usd',
    approved: false,
    status: 'denied',
    merchant_data: { name: 'Amazon.com', category: 'online_retail', city: 'Seattle' },
    card: { last4: '1234', brand: 'Mastercard' },
    verification_data: { cvc_check: 'fail', address_postal_code_check: 'fail' }
  }
];

const AuthorizationFeed: React.FC = () => {
  const [feed, setFeed] = useState<Authorization[]>(initialFeed);
  const [isLoading, setIsLoading] = useState(false);

  // Function to fetch and prepend new authorization events
  const loadNewAuthorization = useCallback(async () => {
    setIsLoading(true);
    try {
      const newAuth = await fetchLatestAuthorization();
      // Prepend new item to the feed (simulating real-time arrival)
      setFeed(prevFeed => [newAuth, ...prevFeed].slice(0, 50)); // Keep max 50 entries
    } catch (error) {
      console.error("Error fetching new authorization:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Setup interval polling (simulating webhooks/real-time)
  useEffect(() => {
    // Poll every 5 seconds for new data
    const intervalId = setInterval(loadNewAuthorization, 5000);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [loadNewAuthorization]);

  const renderStatusTag = (auth: Authorization) => {
    let text = auth.approved ? 'Approved' : 'Denied';
    let className = getStatusClasses(auth.approved);

    if (auth.status === 'pending') {
        text = 'Pending';
        className = 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
    }

    return (
      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${className}`}>
        {getStatusIcon(auth.status, auth.approved)}
        <span className="ml-1">{text}</span>
      </span>
    );
  };

  const renderVerificationCheck = (check: Authorization['verification_data'][keyof Authorization['verification_data']]) => {
    const status = check === 'match' ? 'pass' : check === 'fail' ? 'fail' : 'pending';
    const Icon = status === 'pass' ? CheckCircle : status === 'fail' ? XCircle : Clock;
    const color = status === 'pass' ? 'text-green-500' : status === 'fail' ? 'text-red-500' : 'text-yellow-500';

    return (
      <Icon className={`w-3 h-3 ${color} inline mr-1`} />
    );
  };

  return (
    <div className="p-6 bg-white shadow-lg rounded-xl border border-gray-200 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 flex items-center text-gray-800">
        Issuing Authorization Feed (Real-Time Simulation)
        <ArrowUpRight className="w-5 h-5 ml-2 text-indigo-600" />
      </h1>
      
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
        <p className="text-sm text-gray-500">Showing the last {feed.length} authorizations.</p>
        <button
          onClick={loadNewAuthorization}
          disabled={isLoading}
          className={`px-3 py-1 text-sm font-medium rounded-lg transition duration-150 ${
            isLoading
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
          ) : (
            <ArrowUpRight className="w-4 h-4 inline mr-1" />
          )}
          Load New Auth
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">Time</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">Merchant</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">Card</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-3/12">Verification</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12 hidden sm:table-cell">Auth ID</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {feed.map((auth) => (
              <tr key={auth.id} className="hover:bg-indigo-50/50 transition duration-100">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                  {format(new Date(auth.created * 1000), 'HH:mm:ss')}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {renderStatusTag(auth)}
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-gray-900">{auth.merchant_data.name}</div>
                  <div className="text-xs text-gray-500">{auth.merchant_data.city} ({auth.merchant_data.category})</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                  {auth.card.brand} ending in {auth.card.last4}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-right">
                  {formatCurrency(auth.amount, auth.currency)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  <div className='flex items-center space-x-2'>
                    <div>
                        {renderVerificationCheck(auth.verification_data.cvc_check)} CVC
                    </div>
                    <div>
                        {renderVerificationCheck(auth.verification_data.address_postal_code_check)} ZIP
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500 truncate max-w-[150px] hidden sm:table-cell">
                  {auth.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {feed.length === 0 && (
        <div className="text-center py-10 text-gray-500">
          <AlertTriangle className="w-10 h-10 mx-auto mb-3" />
          <p>No authorization events received yet.</p>
        </div>
      )}
    </div>
  );
};

export default AuthorizationFeed;
```