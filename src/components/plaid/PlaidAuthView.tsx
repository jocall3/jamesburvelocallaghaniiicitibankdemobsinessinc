```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { PlaidLinkOnSuccessMetadata, PlaidLinkOnSuccessCallback } from 'react-plaid-link';
import {
  AuthGetResponse,
  AccountBase,
  ACHNumbers,
  EFTNumbers,
  InternationalNumbers,
  BACSNumbers,
  PlaidError,
} from 'plaid'; // Assuming plaid-node types are available

interface PlaidAuthViewProps {
  accessToken: string | null;
  onAccessTokenInvalid: () => void;
  onAuthDataFetched?: (data: AuthGetResponse) => void;
  onAuthError?: (error: PlaidError) => void;
}

const PlaidAuthView: React.FC<PlaidAuthViewProps> = ({
  accessToken,
  onAccessTokenInvalid,
  onAuthDataFetched,
  onAuthError,
}) => {
  const [authData, setAuthData] = useState<AuthGetResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<PlaidError | null>(null);
  const [revealedAccounts, setRevealedAccounts] = useState<Set<string>>(new Set());
  const [confirmRevealAccountId, setConfirmRevealAccountId] = useState<string | null>(null);

  const fetchAuthData = useCallback(async () => {
    if (!accessToken) {
      setError({
        error_type: 'ITEM_ERROR',
        error_code: 'ACCESS_TOKEN_MISSING',
        error_message: 'Access token is missing.',
        display_message: 'Please link an account to get an access token.',
        request_id: '',
        causes: [],
        status: 400,
        documentation_url: '',
        suggested_action: 'Link an account.',
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/plaid/auth/get', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ access_token: accessToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        const plaidError: PlaidError = data.error || {
          error_type: 'API_ERROR',
          error_code: 'UNKNOWN_ERROR',
          error_message: data.message || 'An unknown error occurred.',
          display_message: data.display_message || 'An unknown error occurred.',
          request_id: data.request_id || '',
          causes: [],
          status: response.status,
          documentation_url: '',
          suggested_action: '',
        };

        setError(plaidError);
        onAuthError?.(plaidError);

        if (plaidError.error_code === 'ITEM_LOGIN_REQUIRED' || plaidError.error_code === 'INVALID_ACCESS_TOKEN') {
          onAccessTokenInvalid();
        }
        return;
      }

      setAuthData(data);
      onAuthDataFetched?.(data);
    } catch (err) {
      console.error('Failed to fetch auth data:', err);
      const networkError: PlaidError = {
        error_type: 'NETWORK_ERROR',
        error_code: 'NETWORK_ISSUE',
        error_message: 'Could not connect to the server.',
        display_message: 'Please check your internet connection.',
        request_id: '',
        causes: [],
        status: 500,
        documentation_url: '',
        suggested_action: 'Check network connection.',
      };
      setError(networkError);
      onAuthError?.(networkError);
    } finally {
      setLoading(false);
    }
  }, [accessToken, onAccessTokenInvalid, onAuthDataFetched, onAuthError]);

  useEffect(() => {
    fetchAuthData();
  }, [fetchAuthData]);

  const handleRevealClick = (accountId: string) => {
    setConfirmRevealAccountId(accountId);
  };

  const handleConfirmReveal = (accountId: string) => {
    setRevealedAccounts((prev) => new Set(prev).add(accountId));
    setConfirmRevealAccountId(null);
  };

  const handleCancelReveal = () => {
    setConfirmRevealAccountId(null);
  };

  const maskNumber = (num: string | undefined, isRevealed: boolean) => {
    if (!num) return 'N/A';
    return isRevealed ? num : '****' + num.slice(-4);
  };

  const renderAccountNumbers = (account: AccountBase, isRevealed: boolean) => {
    const achNumbers = authData?.numbers.ach?.find((n) => n.account_id === account.account_id);
    const eftNumbers = authData?.numbers.eft?.find((n) => n.account_id === account.account_id);
    const internationalNumbers = authData?.numbers.international?.find((n) => n.account_id === account.account_id);
    const bacsNumbers = authData?.numbers.bacs?.find((n) => n.account_id === account.account_id);

    return (
      <div className="mt-2 text-sm text-gray-700">
        {achNumbers && (
          <div className="mb-1">
            <strong>ACH:</strong>
            <p>Account: {maskNumber(achNumbers.account, isRevealed)}</p>
            <p>Routing: {maskNumber(achNumbers.routing, isRevealed)}</p>
            {achNumbers.wire_routing && <p>Wire Routing: {maskNumber(achNumbers.wire_routing, isRevealed)}</p>}
          </div>
        )}
        {eftNumbers && (
          <div className="mb-1">
            <strong>EFT:</strong>
            <p>Account: {maskNumber(eftNumbers.account, isRevealed)}</p>
            <p>Institution: {maskNumber(eftNumbers.institution, isRevealed)}</p>
            <p>Branch: {maskNumber(eftNumbers.branch, isRevealed)}</p>
          </div>
        )}
        {internationalNumbers && (
          <div className="mb-1">
            <strong>International:</strong>
            <p>IBAN: {maskNumber(internationalNumbers.iban, isRevealed)}</p>
            <p>BIC: {maskNumber(internationalNumbers.bic, isRevealed)}</p>
          </div>
        )}
        {bacsNumbers && (
          <div className="mb-1">
            <strong>BACS:</strong>
            <p>Account: {maskNumber(bacsNumbers.account, isRevealed)}</p>
            <p>Sort Code: {maskNumber(bacsNumbers.sort_code, isRevealed)}</p>
          </div>
        )}
        {!achNumbers && !eftNumbers && !internationalNumbers && !bacsNumbers && <p>No account numbers available.</p>}
      </div>
    );
  };

  if (loading) {
    return <div className="p-4 text-center text-gray-600">Loading account data...</div>;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
        <h3 className="font-bold">Error: {error.error_code}</h3>
        <p>{error.display_message || error.error_message}</p>
        {error.suggested_action && <p className="mt-2">Suggested action: {error.suggested_action}</p>}
      </div>
    );
  }

  if (!authData || authData.accounts.length === 0) {
    return <div className="p-4 text-center text-gray-600">No account data available for this Item.</div>;
  }

  return (
    <div className="p-4 bg-white shadow rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Bank Account Details for ACH Payments</h2>
      <p className="text-gray-600 mb-6">
        Below are the account and routing numbers for your linked accounts. For security, these are initially masked.
        Click "Reveal" to view the full details.
      </p>

      {authData.accounts.map((account) => {
        const isRevealed = revealedAccounts.has(account.account_id);
        const isConfirming = confirmRevealAccountId === account.account_id;

        return (
          <div key={account.account_id} className="mb-6 p-4 border border-gray-200 rounded-md bg-gray-50">
            <h3 className="text-xl font-semibold text-gray-800">{account.name} ({account.subtype})</h3>
            <p className="text-gray-600">Official Name: {account.official_name || 'N/A'}</p>
            <p className="text-gray-600">Current Balance: {account.balances.current} {account.balances.iso_currency_code}</p>
            <p className="text-gray-600">Available Balance: {account.balances.available} {account.balances.iso_currency_code}</p>

            {renderAccountNumbers(account, isRevealed)}

            <div className="mt-4">
              {!isRevealed && !isConfirming && (
                <button
                  onClick={() => handleRevealClick(account.account_id)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Reveal Account Numbers
                </button>
              )}

              {isConfirming && (
                <div className="flex items-center space-x-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    Are you sure you want to reveal sensitive account information?
                  </p>
                  <button
                    onClick={() => handleConfirmReveal(account.account_id)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={handleCancelReveal}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {isRevealed && (
                <span className="text-green-600 font-medium">Account numbers revealed.</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PlaidAuthView;
```