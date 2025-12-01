import React, { useState, useEffect, useCallback, useMemo } from 'react';

// --- Interfaces based on OpenAPI Schema ---
// Simplified versions for demonstration purposes, focusing on relevant fields for the list.

type UUID = string; // format: uuid
type DateString = string; // format: date (YYYY-MM-DD)
type DateTimeString = string; // format: date-time

export type Currency =
  | 'AED' | 'AFN' | 'ALL' | 'AMD' | 'ANG' | 'AOA' | 'ARS' | 'AUD' | 'AWG' | 'AZN'
  | 'BAM' | 'BBD' | 'BCH' | 'BDT' | 'BGN' | 'BHD' | 'BIF' | 'BMD' | 'BND' | 'BOB'
  | 'BRL' | 'BSD' | 'BTC' | 'BTN' | 'BWP' | 'BYN' | 'BYR' | 'BZD' | 'CAD' | 'CDF'
  | 'CHF' | 'CLF' | 'CLP' | 'CNH' | 'CNY' | 'COP' | 'CRC' | 'CUC' | 'CUP' | 'CVE'
  | 'CZK' | 'DJF' | 'DKK' | 'DOP' | 'DZD' | 'EEK' | 'EGP' | 'ERN' | 'ETB' | 'EUR'
  | 'FJD' | 'FKP' | 'GBP' | 'GBX' | 'GEL' | 'GGP' | 'GHS' | 'GIP' | 'GMD' | 'GNF'
  | 'GTQ' | 'GYD' | 'HKD' | 'HNL' | 'HRK' | 'HTG' | 'HUF' | 'IDR' | 'ILS' | 'IMP'
  | 'INR' | 'IQD' | 'IRR' | 'ISK' | 'JEP' | 'JMD' | 'JOD' | 'JPY' | 'KES' | 'KGS'
  | 'KHR' | 'KMF' | 'KPW' | 'KRW' | 'KWD' | 'KYD' | 'KZT' | 'LAK' | 'LBP' | 'LKR'
  | 'LRD' | 'LSL' | 'LTL' | 'LVL' | 'LYD' | 'MAD' | 'MDL' | 'MGA' | 'MKD' | 'MMK'
  | 'MNT' | 'MOP' | 'MRO' | 'MRU' | 'MTL' | 'MUR' | 'MVR' | 'MWK' | 'MXN' | 'MYR'
  | 'MZN' | 'NAD' | 'NGN' | 'NIO' | 'NOK' | 'NPR' | 'NZD' | 'OMR' | 'PAB' | 'PEN'
  | 'PGK' | 'PHP' | 'PKR' | 'PLN' | 'PYG' | 'QAR' | 'RON' | 'RSD' | 'RUB' | 'RWF'
  | 'SAR' | 'SBD' | 'SCR' | 'SDG' | 'SEK' | 'SGD' | 'SHP' | 'SKK' | 'SLL' | 'SOS'
  | 'SRD' | 'SSP' | 'STD' | 'SVC' | 'SYP' | 'SZL' | 'THB' | 'TJS' | 'TMM' | 'TMT'
  | 'TND' | 'TOP' | 'TRY' | 'TTD' | 'TWD' | 'TZS' | 'UAH' | 'UGX' | 'USD' | 'UYU'
  | 'UZS' | 'VEF' | 'VES' | 'VND' | 'VUV' | 'WST' | 'XAF' | 'XAG' | 'XAU' | 'XBA'
  | 'XBB' | 'XBC' | 'XBD' | 'XCD' | 'XDR' | 'XFU' | 'XOF' | 'XPD' | 'XPF' | 'XPT'
  | 'XTS' | 'YER' | 'ZAR' | 'ZMK' | 'ZMW' | 'ZWD' | 'ZWL' | 'ZWN' | 'ZWR';

export type PaymentOrderType =
  | 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border'
  | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa'
  | 'signet' | 'wire';

export type PaymentOrderSubtype =
  | 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB';

export type PaymentOrderDirection = 'credit' | 'debit';

export type PaymentOrderPriority = 'high' | 'normal';

export type PaymentOrderStatus =
  | 'approved' | 'cancelled' | 'completed' | 'denied' | 'failed' | 'needs_approval'
  | 'pending' | 'processing' | 'returned' | 'reversed' | 'sent';

export interface PaymentOrder {
  id: UUID;
  object: 'payment_order';
  live_mode: boolean;
  created_at: DateTimeString;
  updated_at: DateTimeString;
  type: PaymentOrderType;
  subtype: PaymentOrderSubtype | null;
  amount: number; // Value in specified currency's smallest unit
  direction: PaymentOrderDirection;
  priority: PaymentOrderPriority;
  originating_account_id: UUID;
  receiving_account_id: UUID; // Could be external_account or internal_account ID
  currency: Currency;
  effective_date: DateString;
  description: string | null;
  statement_descriptor: string | null;
  remittance_information: string | null;
  purpose: string | null;
  metadata: { [key: string]: string };
  status: PaymentOrderStatus;
  counterparty_id: UUID | null;
  transaction_ids: UUID[]; // Added based on OpenAPI
  // ... other fields as per OpenAPI schema, simplified for this component
}

export interface PaymentOrderListFilters {
  type?: PaymentOrderType | '';
  priority?: PaymentOrderPriority | '';
  counterparty_id?: UUID | '';
  originating_account_id?: UUID | '';
  transaction_id?: UUID | ''; // Filter for a single transaction ID within the array
  status?: PaymentOrderStatus | '';
  direction?: PaymentOrderDirection | '';
  reference_number?: string;
  effective_date_start?: DateString;
  effective_date_end?: DateString;
  metadata_key?: string; // Simplified metadata search
  metadata_value?: string; // Simplified metadata search
}

export interface PaymentOrderListPagination {
  after_cursor: string | null;
  per_page: number;
}

// --- Mock API Simulation ---
interface MockApiResponse {
  data: PaymentOrder[];
  next_cursor: string | null;
  x_per_page: number;
}

const ALL_MOCK_PAYMENT_ORDERS: PaymentOrder[] = [
  {
    id: 'po_1234567890abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-01-01T10:00:00Z',
    updated_at: '2023-01-01T10:00:00Z',
    type: 'ach',
    subtype: 'PPD',
    amount: 15000, // $150.00
    direction: 'credit',
    priority: 'normal',
    originating_account_id: 'ia_abcdef1234567890',
    receiving_account_id: 'ea_xyz7890123456789',
    currency: 'USD',
    effective_date: '2023-01-03',
    description: 'Invoice #12345',
    statement_descriptor: 'INV12345',
    remittance_information: 'Payment for services',
    purpose: null,
    metadata: {
      project: 'Alpha',
      department: 'Sales',
    },
    status: 'completed',
    counterparty_id: 'cp_qweasdzxcvbnm',
    transaction_ids: ['txn_abc123', 'txn_def456'],
  },
  {
    id: 'po_2345678901abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-01-05T11:30:00Z',
    updated_at: '2023-01-05T11:30:00Z',
    type: 'wire',
    subtype: null,
    amount: 500000, // $5000.00
    direction: 'debit',
    priority: 'high',
    originating_account_id: 'ia_abcdef1234567890',
    receiving_account_id: 'ea_lkjhgfdsaqwerty',
    currency: 'USD',
    effective_date: '2023-01-06',
    description: 'Monthly rent payment',
    statement_descriptor: 'RENT JAN',
    remittance_information: 'January office rent',
    purpose: 'RENT',
    metadata: {
      project: 'Beta',
      cost_center: 'Operations',
    },
    status: 'sent',
    counterparty_id: 'cp_mnbvcxzlkjhg',
    transaction_ids: ['txn_ghi789'],
  },
  {
    id: 'po_3456789012abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-01-10T14:15:00Z',
    updated_at: '2023-01-10T14:15:00Z',
    type: 'check',
    subtype: null,
    amount: 7500, // $75.00
    direction: 'credit',
    priority: 'normal',
    originating_account_id: 'ia_fedcba0987654321',
    receiving_account_id: 'ea_poiuytrewqasdf',
    currency: 'USD',
    effective_date: '2023-01-15',
    description: 'Utility bill',
    statement_descriptor: 'UTILITY',
    remittance_information: null,
    purpose: null,
    metadata: {
      bill_type: 'Electricity',
    },
    status: 'pending',
    counterparty_id: 'cp_qwertyuiopasdf',
    transaction_ids: [],
  },
  {
    id: 'po_4567890123abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-01-12T09:00:00Z',
    updated_at: '2023-01-12T09:00:00Z',
    type: 'rtp',
    subtype: null,
    amount: 2500, // $25.00
    direction: 'credit',
    priority: 'high',
    originating_account_id: 'ia_abcdef1234567890',
    receiving_account_id: 'ea_zxcvbnmlkjhgfd',
    currency: 'USD',
    effective_date: '2023-01-12',
    description: 'Lunch reimbursement',
    statement_descriptor: 'LUNCH',
    remittance_information: null,
    purpose: null,
    metadata: {},
    status: 'completed',
    counterparty_id: 'cp_ghjklqwertyu',
    transaction_ids: ['txn_jkl012'],
  },
  {
    id: 'po_5678901234abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-01-18T16:00:00Z',
    updated_at: '2023-01-18T16:00:00Z',
    type: 'ach',
    subtype: 'WEB',
    amount: 12000, // $120.00
    direction: 'debit',
    priority: 'normal',
    originating_account_id: 'ia_fedcba0987654321',
    receiving_account_id: 'ea_mnbvcxzasdfghjkl',
    currency: 'USD',
    effective_date: '2023-01-20',
    description: 'Subscription fee',
    statement_descriptor: 'SUB FEE',
    remittance_information: null,
    purpose: null,
    metadata: {
      service: 'Premium',
    },
    status: 'processing',
    counterparty_id: 'cp_azbycxdewf',
    transaction_ids: ['txn_mno345'],
  },
  {
    id: 'po_6789012345abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-02-01T09:00:00Z',
    updated_at: '2023-02-01T09:00:00Z',
    type: 'wire',
    subtype: null,
    amount: 1000000, // $10000.00
    direction: 'credit',
    priority: 'high',
    originating_account_id: 'ia_abcdef1234567890',
    receiving_account_id: 'ea_xyz7890123456789',
    currency: 'USD',
    effective_date: '2023-02-01',
    description: 'Loan disbursement',
    statement_descriptor: 'LOAN',
    remittance_information: 'Business Loan #B001',
    purpose: 'LOAN',
    metadata: {
      loan_id: 'B001',
    },
    status: 'completed',
    counterparty_id: 'cp_qweasdzxcvbnm',
    transaction_ids: ['txn_pqr678'],
  },
  {
    id: 'po_7890123456abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-02-05T14:00:00Z',
    updated_at: '2023-02-05T14:00:00Z',
    type: 'ach',
    subtype: 'PPD',
    amount: 30000, // $300.00
    direction: 'credit',
    priority: 'normal',
    originating_account_id: 'ia_fedcba0987654321',
    receiving_account_id: 'ea_lkjhgfdsaqwerty',
    currency: 'USD',
    effective_date: '2023-02-07',
    description: 'Consulting fees',
    statement_descriptor: 'CONSULT',
    remittance_information: null,
    purpose: null,
    metadata: {
      project: 'Alpha',
    },
    status: 'approved',
    counterparty_id: 'cp_mnbvcxzlkjhg',
    transaction_ids: ['txn_stu901'],
  },
  {
    id: 'po_8901234567abcdefghijkl',
    object: 'payment_order',
    live_mode: false,
    created_at: '2023-02-10T10:00:00Z',
    updated_at: '2023-02-10T10:00:00Z',
    type: 'sepa',
    subtype: null,
    amount: 50000, // â‚¬500.00
    direction: 'credit',
    priority: 'normal',
    originating_account_id: 'ia_fedcba0987654321',
    receiving_account_id: 'ea_poiuytrewqasdf',
    currency: 'EUR',
    effective_date: '2023-02-12',
    description: 'European vendor payment',
    statement_descriptor: 'VENDOR PAY',
    remittance_information: 'INV-EU-2023-005',
    purpose: 'SUPP',
    metadata: {
      region: 'Europe',
    },
    status: 'sent',
    counterparty_id: 'cp_qwertyuiopasdf',
    transaction_ids: ['txn_vwx234'],
  },
];

const mockFetchPaymentOrders = (
  filters: PaymentOrderListFilters,
  pagination: PaymentOrderListPagination,
): Promise<MockApiResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => { // Simulate network delay
      let filteredOrders = ALL_MOCK_PAYMENT_ORDERS.filter((order) => {
        if (filters.type && order.type !== filters.type) return false;
        if (filters.priority && order.priority !== filters.priority) return false;
        if (filters.counterparty_id && order.counterparty_id !== filters.counterparty_id) return false;
        if (filters.originating_account_id && order.originating_account_id !== filters.originating_account_id) return false;
        if (filters.transaction_id && !order.transaction_ids.includes(filters.transaction_id)) return false;
        if (filters.status && order.status !== filters.status) return false;
        if (filters.direction && order.direction !== filters.direction) return false;
        if (filters.reference_number && !order.description?.toLowerCase().includes(filters.reference_number.toLowerCase())) return false; // Case-insensitive description match
        if (filters.effective_date_start && order.effective_date < filters.effective_date_start) return false;
        if (filters.effective_date_end && order.effective_date > filters.effective_date_end) return false;

        // Simplified metadata filtering
        if (filters.metadata_key && filters.metadata_value) {
          const actualValue = order.metadata[filters.metadata_key];
          if (!actualValue || !actualValue.toLowerCase().includes(filters.metadata_value.toLowerCase())) {
            return false;
          }
        } else if (filters.metadata_value) {
            // If only value is provided, search across all metadata values and description
            const lowerCaseMetadataValue = filters.metadata_value.toLowerCase();
            const foundInMetadata = Object.values(order.metadata).some(val => val.toLowerCase().includes(lowerCaseMetadataValue));
            const foundInDescription = order.description && order.description.toLowerCase().includes(lowerCaseMetadataValue);
            if (!foundInMetadata && !foundInDescription) {
                return false;
            }
        }
        return true;
      });

      // Implement server-side pagination (simplified as a slice here)
      const startIndex = pagination.after_cursor
        ? filteredOrders.findIndex(o => o.id === pagination.after_cursor) + 1
        : 0;

      const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pagination.per_page);

      const nextCursor = paginatedOrders.length === pagination.per_page &&
                         startIndex + pagination.per_page < filteredOrders.length
                         ? filteredOrders[startIndex + pagination.per_page -1].id // Corrected next_cursor logic
                         : null;

      resolve({
        data: paginatedOrders,
        next_cursor: nextCursor,
        x_per_page: pagination.per_page,
      });
    }, 500);
  });
};

// --- Component ---

const paymentOrderTypes: PaymentOrderType[] = ['ach', 'wire', 'check', 'eft', 'rtp', 'sepa', 'au_becs', 'bacs', 'book', 'card', 'cross_border', 'interac', 'masav', 'neft', 'provxchange', 'sen', 'signet'];
const paymentOrderPriorities: PaymentOrderPriority[] = ['normal', 'high'];
const paymentOrderDirections: PaymentOrderDirection[] = ['credit', 'debit'];
const paymentOrderStatuses: PaymentOrderStatus[] = [
  'approved', 'cancelled', 'completed', 'denied', 'failed', 'needs_approval',
  'pending', 'processing', 'returned', 'reversed', 'sent'
];

export const PaymentOrderList: React.FC = () => {
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<PaymentOrderListFilters>({});
  const [pagination, setPagination] = useState<PaymentOrderListPagination>({
    after_cursor: null,
    per_page: 5,
  });
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);

  // Memoize the current filters and pagination to avoid stale closures in useCallback
  const currentFilters = useMemo(() => filters, [filters]);
  const currentPagination = useMemo(() => pagination, [pagination]);

  const fetchOrders = useCallback(async (
    filtersToApply: PaymentOrderListFilters,
    paginationToApply: PaymentOrderListPagination,
    append: boolean = false
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await mockFetchPaymentOrders(filtersToApply, paginationToApply);
      
      if (append) {
        setPaymentOrders((prevOrders) => [...prevOrders, ...response.data]);
      } else {
        setPaymentOrders(response.data);
      }
      setHasNextPage(response.next_cursor !== null);
      // Only update the after_cursor for subsequent requests (load more)
      setPagination((prev) => ({ ...prev, after_cursor: response.next_cursor }));
    } catch (err) {
      setError('Failed to fetch payment orders.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // When filters change, reset the cursor and fetch the first page based on new filters
    // This is explicitly setting the pagination cursor to null for a fresh search.
    fetchOrders(currentFilters, { ...currentPagination, after_cursor: null }, false);
  }, [currentFilters, fetchOrders, currentPagination.per_page]); // Add currentPagination.per_page as a dependency because if it changes, a new first page fetch is needed.

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value === '' ? undefined : value, // Clear filter if value is empty string
    }));
  };

  const handleLoadMore = () => {
    if (hasNextPage && !loading) {
      fetchOrders(currentFilters, currentPagination, true);
    }
  };

  const filterControls = useMemo(() => (
    <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
      <h3>Filter Payment Orders</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
        <div>
          <label htmlFor="type">Type:</label>
          <select id="type" name="type" value={filters.type || ''} onChange={handleFilterChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}>
            <option value="">All</option>
            {paymentOrderTypes.map((type) => (
              <option key={type} value={type}>{type.replace(/_/g, ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="priority">Priority:</label>
          <select id="priority" name="priority" value={filters.priority || ''} onChange={handleFilterChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}>
            <option value="">All</option>
            {paymentOrderPriorities.map((priority) => (
              <option key={priority} value={priority}>{priority.charAt(0).toUpperCase() + priority.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status">Status:</label>
          <select id="status" name="status" value={filters.status || ''} onChange={handleFilterChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}>
            <option value="">All</option>
            {paymentOrderStatuses.map((status) => (
              <option key={status} value={status}>{status.replace(/_/g, ' ').charAt(0).toUpperCase() + status.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="direction">Direction:</label>
          <select id="direction" name="direction" value={filters.direction || ''} onChange={handleFilterChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}>
            <option value="">All</option>
            {paymentOrderDirections.map((direction) => (
              <option key={direction} value={direction}>{direction.charAt(0).toUpperCase() + direction.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="counterparty_id">Counterparty ID:</label>
          <input
            type="text"
            id="counterparty_id"
            name="counterparty_id"
            value={filters.counterparty_id || ''}
            onChange={handleFilterChange}
            placeholder="e.g., cp_qweasdzxcvbnm"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="originating_account_id">Originating Account ID:</label>
          <input
            type="text"
            id="originating_account_id"
            name="originating_account_id"
            value={filters.originating_account_id || ''}
            onChange={handleFilterChange}
            placeholder="e.g., ia_abcdef1234567890"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="transaction_id">Transaction ID:</label>
          <input
            type="text"
            id="transaction_id"
            name="transaction_id"
            value={filters.transaction_id || ''}
            onChange={handleFilterChange}
            placeholder="e.g., txn_abc123"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="reference_number">Reference Number (Description):</label>
          <input
            type="text"
            id="reference_number"
            name="reference_number"
            value={filters.reference_number || ''}
            onChange={handleFilterChange}
            placeholder="e.g., Invoice #12345"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="effective_date_start">Effective Date Start:</label>
          <input
            type="date"
            id="effective_date_start"
            name="effective_date_start"
            value={filters.effective_date_start || ''}
            onChange={handleFilterChange}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="effective_date_end">Effective Date End:</label>
          <input
            type="date"
            id="effective_date_end"
            name="effective_date_end"
            value={filters.effective_date_end || ''}
            onChange={handleFilterChange}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="metadata_key">Metadata Key:</label>
          <input
            type="text"
            id="metadata_key"
            name="metadata_key"
            value={filters.metadata_key || ''}
            onChange={handleFilterChange}
            placeholder="e.g., project"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label htmlFor="metadata_value">Metadata Value:</label>
          <input
            type="text"
            id="metadata_value"
            name="metadata_value"
            value={filters.metadata_value || ''}
            onChange={handleFilterChange}
            placeholder="e.g., Alpha"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
      </div>
    </div>
  ), [filters, handleFilterChange]);


  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1200px', margin: '20px auto', padding: '0 20px' }}>
      <h1>Payment Orders</h1>

      {filterControls}

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {loading && paymentOrders.length === 0 && <p>Loading payment orders...</p>}

      {!loading && paymentOrders.length === 0 && <p>No payment orders found matching your criteria.</p>}

      {paymentOrders.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#eee' }}>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>ID</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Type</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Amount</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Currency</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Direction</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Status</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Effective Date</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Description</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Metadata</th>
              <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Transaction IDs</th>
            </tr>
          </thead>
          <tbody>
            {paymentOrders.map((order) => (
              <tr key={order.id}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.id}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.type.toUpperCase()}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{(order.amount / 100).toFixed(2)}</td> {/* Assuming cents */}
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.currency}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.direction}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.status}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.effective_date}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{order.description || '-'}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {Object.entries(order.metadata).map(([key, value]) => (
                    <div key={key}><strong>{key}</strong>: {value}</div>
                  ))}
                  {Object.keys(order.metadata).length === 0 && '-'}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {order.transaction_ids.length > 0 ? order.transaction_ids.join(', ') : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {(loading || hasNextPage) && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          {loading ? (
            <p>Loading more...</p>
          ) : (
            <button
              onClick={handleLoadMore}
              disabled={loading || !hasNextPage}
              style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px' }}
            >
              Load More
            </button>
          )}
        </div>
      )}
    </div>
  );
};