import React from 'react';

/**
 * Interface representing a customer's financial account, based on the OpenAPI spec.
 * Only fields relevant for UI display are included here.
 */
export interface CustomerAccount {
  id: string;
  accountNumberDisplay: string;
  name: string;
  balance?: number;
  type: string;
  status: string;
  customerId: string;
  institutionId: string;
  balanceDate?: number;
  createdDate: number;
  currency: string;
  institutionLoginId: number;
}

/**
 * Props for the AccountList component.
 */
interface AccountListProps {
  /** An array of customer accounts to display. */
  accounts: CustomerAccount[];
  /** A boolean to indicate if the account data is currently being fetched. */
  isLoading?: boolean;
  /** An error message string to display if fetching fails. */
  error?: string | null;
  /** Optional callback function to handle when a user selects an account. */
  onAccountSelect?: (accountId: string) => void;
}

/**
 * Formats a number into a currency string.
 * @param amount - The numerical amount.
 * @param currencyCode - The ISO 4217 currency code.
 * @returns A formatted currency string or 'N/A' if amount is undefined.
 */
const formatCurrency = (amount: number | undefined, currencyCode: string): string => {
  if (typeof amount !== 'number') {
    return 'N/A';
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  } catch (e) {
    // Fallback if currency code is invalid, though unlikely with backend data
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
};

/**
 * Formats a Unix timestamp into a human-readable date string.
 * @param timestamp - The Unix timestamp in seconds.
 * @returns A formatted date string or 'N/A' if timestamp is undefined.
 */
const formatDate = (timestamp: number | undefined): string => {
  if (typeof timestamp !== 'number') {
    return 'N/A';
  }
  try {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (e) {
    return 'Invalid Date';
  }
};

/**
 * Returns Tailwind CSS classes for styling the account status badge.
 * @param status - The status string of the account.
 * @returns A string of CSS classes.
 */
const getStatusColorClasses = (status: string): string => {
  switch (status?.toLowerCase()) {
    case 'active':
      return 'text-green-800 bg-green-100 border border-green-200';
    case 'pending':
      return 'text-yellow-800 bg-yellow-100 border border-yellow-200';
    case 'closed':
      return 'text-red-800 bg-red-100 border border-red-200';
    default:
      return 'text-gray-800 bg-gray-100 border border-gray-200';
  }
};

/**
 * A UI component that displays a list of a customer's aggregated financial accounts.
 * It handles loading, error, and empty states.
 */
const AccountList: React.FC<AccountListProps> = ({ accounts, isLoading, error, onAccountSelect }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center p-10 bg-white shadow-lg rounded-xl border border-gray-200 min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-500"></div>
        <span className="mt-4 text-lg font-medium text-indigo-600">Loading Accounts...</span>
        <p className="text-sm text-gray-500 mt-1">Fetching the latest financial data.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md" role="alert">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-red-400 mr-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="font-bold text-sm">Data Retrieval Error</p>
            <p className="text-sm mt-0.5">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!accounts || accounts.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-white rounded-xl border-2 border-dashed border-gray-300 shadow-inner">
        <svg className="mx-auto h-14 w-14 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <h3 className="mt-4 text-xl font-semibold text-gray-900">No Accounts Found</h3>
        <p className="mt-2 text-base text-gray-500">
          It looks like there are no financial accounts linked to this profile yet.
        </p>
        <div className="mt-6">
          <button
            type="button"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150"
            onClick={() => alert('Action to link account would go here.')}
          >
            Link New Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-2xl overflow-hidden sm:rounded-xl border border-gray-100">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800">Your Accounts ({accounts.length})</h2>
      </div>
      <ul role="list" className="divide-y divide-gray-200">
        {accounts.map((account) => (
          <li
            key={account.id}
            onClick={() => onAccountSelect && onAccountSelect(account.id)}
            className={`block transition duration-200 ease-in-out ${onAccountSelect ? 'hover:bg-indigo-50 cursor-pointer group' : 'pointer-events-none'}`}
          >
            <div className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center mb-1">
                    <p className="font-bold text-gray-900 truncate group-hover:text-indigo-700 transition duration-150">
                      {account.name}
                    </p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ml-3 whitespace-nowrap ${getStatusColorClasses(account.status)}`}>
                      {account.status.charAt(0).toUpperCase() + account.status.slice(1)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <p className="capitalize text-xs sm:text-sm">{account.type.replace(/([A-Z])/g, ' $1')}</p>
                    <span className="mx-2 text-gray-300" aria-hidden="true">|</span>
                    <p className="font-mono text-xs sm:text-sm">
                      {account.accountNumberDisplay.slice(-4)}
                    </p>
                  </div>
                </div>
                <div className="ml-5 flex-shrink-0 text-right">
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatCurrency(account.balance, account.currency)}
                  </p>
                  {account.balanceDate && (
                    <p className="text-xs text-gray-500 mt-1 leading-tight">
                      Updated: {formatDate(account.balanceDate)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AccountList;