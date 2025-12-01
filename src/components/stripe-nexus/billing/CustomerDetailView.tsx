```typescript
import React from 'react';

// Re-defining types based on the provided YAML structure,
// focusing on fields that would be displayed in a detail view.

interface StripeAddress {
  city: string | null;
  country: string | null;
  line1: string | null;
  line2: string | null;
  postal_code: string | null;
  state: string | null;
}

interface StripeBillingDetails {
  address: StripeAddress;
  email: string | null;
  name: string | null;
  phone: string | null;
  tax_id: string | null;
}

interface StripeCardDetails {
  brand: string;
  checks: {
    address_line1_check: string | null;
    address_postal_code_check: string | null;
    cvc_check: string;
  };
  country: string;
  exp_month: number;
  exp_year: number;
  fingerprint: string;
  funding: string;
  last4: string;
  networks: {
    available: string[];
    preferred: string | null;
  };
  three_d_secure_usage: {
    supported: boolean;
  };
  wallet: {
    dynamic_last4: string | null;
    type: string;
  } | null;
  display_brand: string | null;
  regulated_status: string | null;
}

interface StripePaymentMethod {
  id: string;
  object: 'payment_method';
  billing_details: StripeBillingDetails;
  card?: StripeCardDetails; // Present for card payment methods
  created: number; // Unix timestamp
  customer: string | null; // ID of the customer it belongs to
  livemode: boolean;
  metadata: { [key: string]: string };
  type: string; // e.g., 'card', 'us_bank_account'
}

interface StripeInvoiceLineItem {
  amount: number;
  currency: string;
  description: string | null;
  id: string;
  object: 'line_item';
  quantity: number | null;
  // Only displaying key fields needed for this view
}

interface StripeInvoice {
  id: string;
  object: 'invoice';
  amount_due: number; // Amount in smallest currency unit (e.g., cents)
  amount_paid: number; // Amount in smallest currency unit
  amount_remaining: number; // Amount in smallest currency unit
  currency: string;
  created: number; // Unix timestamp
  customer: string; // Customer ID
  description: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  number: string | null;
  status: string; // e.g., 'draft', 'open', 'paid'
  lines: {
    data: StripeInvoiceLineItem[];
    has_more: boolean;
    object: 'list';
    url: string;
  };
  livemode: boolean;
  metadata: { [key: string]: string };
}

interface StripePrice {
  id: string;
  object: 'price';
  active: boolean;
  currency: string;
  nickname: string | null;
  product: string; // Product ID
  recurring?: {
    interval: 'day' | 'week' | 'month' | 'year';
    interval_count: number;
    usage_type: string;
  };
  type: string; // 'one_time' or 'recurring'
  unit_amount: number | null; // Amount in smallest currency unit
  unit_amount_decimal: string | null; // Decimal representation of unit_amount
}

interface StripeSubscriptionItem {
  id: string;
  object: 'subscription_item';
  billing_thresholds: {
    usage_gte: number | null;
  } | null;
  created: number; // Unix timestamp
  metadata: { [key: string]: string };
  price: StripePrice;
  quantity: number | null;
  subscription: string; // Subscription ID
}

interface StripeSubscription {
  id: string;
  object: 'subscription';
  status: string; // e.g., 'active', 'trialing', 'canceled'
  created: number; // Unix timestamp
  currency: string;
  customer: string; // Customer ID
  current_period_end: number; // Unix timestamp
  current_period_start: number; // Unix timestamp
  ended_at: number | null; // Unix timestamp
  cancel_at_period_end: boolean;
  trial_end: number | null; // Unix timestamp
  livemode: boolean;
  metadata: { [key: string]: string };
  items: {
    data: StripeSubscriptionItem[];
    has_more: boolean;
    object: 'list';
    url: string;
  };
}

interface StripeCustomer {
  id: string;
  object: 'customer';
  address: StripeAddress | null;
  balance: number; // Amount in smallest currency unit
  created: number; // Unix timestamp
  currency: string | null;
  default_source: string | null; // ID of default payment method/source
  delinquent: boolean;
  description: string | null;
  email: string | null;
  invoice_prefix: string | null;
  invoice_settings: {
    custom_fields: any | null; // Simplified
    default_payment_method: string | null; // ID of default PM
    footer: string | null;
    rendering_options: any | null; // Simplified
  };
  livemode: boolean;
  metadata: { [key: string]: string };
  name: string | null;
  phone: string | null;
  preferred_locales: string[];
  shipping: any; // Simplified
  tax_exempt: string; // 'none', 'exempt', 'reverse'
  test_clock: string | null;

  // These are optional arrays, assuming they might be loaded alongside the customer
  // or passed as props in a real application.
  subscriptions?: StripeSubscription[];
  invoices?: StripeInvoice[];
  payment_methods?: StripePaymentMethod[];
}

interface CustomerDetailViewProps {
  customer: StripeCustomer;
}

// Helper function for date formatting
const formatDate = (timestamp: number | null) => {
  if (!timestamp) return 'N/A';
  return new Date(timestamp * 1000).toLocaleString();
};

// Helper function for currency formatting (assuming amounts are in the smallest currency unit)
const formatCurrency = (amount: number, currency: string | null) => {
  if (currency === null) return `${(amount / 100).toFixed(2)}`;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  } catch (e) {
    console.error(`Error formatting currency for ${currency}:`, e);
    return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
};

const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({ customer }) => {
  if (!customer) {
    return <div className="p-4 text-red-500">Customer data not available.</div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Customer Details: {customer.name || customer.email || customer.id}</h1>

      {/* Customer General Details */}
      <section className="bg-white shadow-md rounded-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">General Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <p><strong>ID:</strong> {customer.id}</p>
          <p><strong>Name:</strong> {customer.name || 'N/A'}</p>
          <p><strong>Email:</strong> {customer.email || 'N/A'}</p>
          <p><strong>Description:</strong> {customer.description || 'N/A'}</p>
          <p><strong>Created:</strong> {formatDate(customer.created)}</p>
          <p><strong>Current Balance:</strong> {formatCurrency(customer.balance, customer.currency)}</p>
          <p><strong>Livemode:</strong> {customer.livemode ? 'Yes' : 'No'}</p>
          <p><strong>Delinquent:</strong> {customer.delinquent ? 'Yes' : 'No'}</p>
          <p><strong>Tax Exempt:</strong> {customer.tax_exempt}</p>
          <p><strong>Phone:</strong> {customer.phone || 'N/A'}</p>
          <p><strong>Default Source:</strong> {customer.default_source || 'N/A'}</p>
        </div>
        {customer.address && (
          <div className="mt-4">
            <h3 className="text-xl font-medium text-gray-600 mb-2">Address</h3>
            <p>{customer.address.line1 || 'N/A'}</p>
            {customer.address.line2 && <p>{customer.address.line2}</p>}
            <p>{customer.address.city || 'N/A'}, {customer.address.state || 'N/A'} {customer.address.postal_code || 'N/A'}</p>
            <p>{customer.address.country || 'N/A'}</p>
          </div>
        )}
        {Object.keys(customer.metadata).length > 0 && (
          <div className="mt-4">
            <h3 className="text-xl font-medium text-gray-600 mb-2">Metadata</h3>
            <ul className="list-disc list-inside pl-4">
              {Object.entries(customer.metadata).map(([key, value]) => (
                <li key={key}><strong>{key}:</strong> {value}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Subscriptions */}
      <section className="bg-white shadow-md rounded-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Subscriptions</h2>
        {customer.subscriptions && customer.subscriptions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {customer.subscriptions.map((sub) => (
              <div key={sub.id} className="border border-gray-200 rounded-md p-4 bg-gray-50">
                <h3 className="text-xl font-medium text-gray-800 mb-2">Subscription: {sub.id}</h3>
                <p><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-sm font-semibold ${sub.status === 'active' ? 'bg-green-100 text-green-800' : sub.status === 'canceled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{sub.status}</span></p>
                <p><strong>Created:</strong> {formatDate(sub.created)}</p>
                <p><strong>Period:</strong> {formatDate(sub.current_period_start)} - {formatDate(sub.current_period_end)}</p>
                {sub.trial_end && <p><strong>Trial Ends:</strong> {formatDate(sub.trial_end)}</p>}
                {sub.cancel_at_period_end && <p className="text-red-600"><strong>Cancels at period end.</strong></p>}
                {sub.ended_at && <p><strong>Ended:</strong> {formatDate(sub.ended_at)}</p>}
                {sub.items.data.length > 0 && (
                  <div className="mt-2">
                    <h4 className="text-lg font-medium text-gray-700">Items:</h4>
                    <ul className="list-disc list-inside pl-4">
                      {sub.items.data.map((item) => (
                        <li key={item.id}>
                          {item.quantity} x {item.price.nickname || item.price.id}
                          {item.price.unit_amount && ` (${formatCurrency(item.price.unit_amount, item.price.currency)} / ${item.price.recurring?.interval || 'unit'})`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No subscriptions found for this customer.</p>
        )}
      </section>

      {/* Invoices */}
      <section className="bg-white shadow-md rounded-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Invoices</h2>
        {customer.invoices && customer.invoices.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {customer.invoices.map((invoice) => (
              <div key={invoice.id} className="border border-gray-200 rounded-md p-4 bg-gray-50">
                <h3 className="text-xl font-medium text-gray-800 mb-2">Invoice: {invoice.number || invoice.id}</h3>
                <p><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-sm font-semibold ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' : invoice.status === 'open' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>{invoice.status}</span></p>
                <p><strong>Created:</strong> {formatDate(invoice.created)}</p>
                <p><strong>Amount Due:</strong> {formatCurrency(invoice.amount_due, invoice.currency)}</p>
                <p><strong>Amount Paid:</strong> {formatCurrency(invoice.amount_paid, invoice.currency)}</p>
                <p><strong>Amount Remaining:</strong> {formatCurrency(invoice.amount_remaining, invoice.currency)}</p>
                {invoice.hosted_invoice_url && (
                  <p className="mt-2"><a href={invoice.hosted_invoice_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View Hosted Invoice</a></p>
                )}
                {invoice.invoice_pdf && (
                  <p><a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Download PDF</a></p>
                )}
                 {invoice.lines.data.length > 0 && (
                  <div className="mt-2">
                    <h4 className="text-lg font-medium text-gray-700">Line Items:</h4>
                    <ul className="list-disc list-inside pl-4">
                      {invoice.lines.data.map((item) => (
                        <li key={item.id}>
                          {item.description || item.id} - {formatCurrency(item.amount, item.currency)}
                          {item.quantity && ` (Qty: ${item.quantity})`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No invoices found for this customer.</p>
        )}
      </section>

      {/* Payment Methods */}
      <section className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Payment Methods</h2>
        {customer.payment_methods && customer.payment_methods.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {customer.payment_methods.map((pm) => (
              <div key={pm.id} className="border border-gray-200 rounded-md p-4 bg-gray-50">
                <h3 className="text-xl font-medium text-gray-800 mb-2">Payment Method: {pm.id}</h3>
                <p><strong>Type:</strong> {pm.type}</p>
                <p><strong>Created:</strong> {formatDate(pm.created)}</p>
                {pm.card && (
                  <>
                    <p><strong>Brand:</strong> {pm.card.brand}</p>
                    <p><strong>Last 4:</strong> {pm.card.last4}</p>
                    <p><strong>Expires:</strong> {pm.card.exp_month}/{pm.card.exp_year}</p>
                    <p><strong>Funding:</strong> {pm.card.funding}</p>
                    <p><strong>Country:</strong> {pm.card.country}</p>
                    {pm.card.wallet?.type && <p><strong>Wallet:</strong> {pm.card.wallet.type}</p>}
                  </>
                )}
                <div className="mt-2">
                  <h4 className="text-lg font-medium text-gray-700">Billing Details:</h4>
                  <p>{pm.billing_details.name || 'N/A'}</p>
                  <p>{pm.billing_details.email || 'N/A'}</p>
                  {pm.billing_details.phone && <p>{pm.billing_details.phone}</p>}
                  {pm.billing_details.address.line1 && <p>{pm.billing_details.address.line1}</p>}
                  {(pm.billing_details.address.city || pm.billing_details.address.state || pm.billing_details.address.postal_code) &&
                    <p>{pm.billing_details.address.city || 'N/A'}, {pm.billing_details.address.state || 'N/A'} {pm.billing_details.address.postal_code || 'N/A'}</p>
                  }
                  {pm.billing_details.address.country && <p>{pm.billing_details.address.country}</p>}
                </div>
                {Object.keys(pm.metadata).length > 0 && (
                  <div className="mt-2">
                    <h4 className="text-lg font-medium text-gray-700">Metadata:</h4>
                    <ul className="list-disc list-inside pl-4">
                      {Object.entries(pm.metadata).map(([key, value]) => (
                        <li key={key}><strong>{key}:</strong> {value}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No payment methods found for this customer.</p>
        )}
      </section>
    </div>
  );
};

export default CustomerDetailView;
```