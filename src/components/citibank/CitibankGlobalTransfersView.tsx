```typescript
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMoneyMovement } from './MoneyMovementContext';
import {
  SourceAccountsCitiGlobalTransfer,
  PayeeSourceAccountCombinationsCitiGlobalTransfer,
  CitiGlobalTransfersPreprocessResponse,
  CitiGlobalTransfersResponse,
} from './MoneyMovementContext';

type ViewStep = 'form' | 'confirm' | 'success' | 'error';

interface TransferState {
  sourceAccountId: string;
  payeeId: string;
  amount: string;
  purpose: string;
}

const initialState: TransferState = {
  sourceAccountId: '',
  payeeId: '',
  amount: '',
  purpose: '',
};

/**
 * A component for handling Citi Global Transfers.
 * It guides the user through selecting eligible accounts, specifying transfer details,
 * reviewing the preprocessed transaction, and confirming the transfer.
 */
const CitibankGlobalTransfersView: React.FC = () => {
  const { api, accessToken, uuid, generateNewUuid } = useMoneyMovement();

  // State for data fetching
  const [sourceAccounts, setSourceAccounts] = useState<SourceAccountsCitiGlobalTransfer[]>([]);
  const [payees, setPayees] = useState<PayeeSourceAccountCombinationsCitiGlobalTransfer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // State for the transfer flow
  const [step, setStep] = useState<ViewStep>('form');
  const [transferDetails, setTransferDetails] = useState<TransferState>(initialState);
  const [preprocessData, setPreprocessData] = useState<CitiGlobalTransfersPreprocessResponse | null>(null);
  const [confirmationData, setConfirmationData] = useState<CitiGlobalTransfersResponse | null>(null);

  // Fetch eligibility data on component mount or when auth token is available
  useEffect(() => {
    const fetchEligibility = async () => {
      if (api && accessToken) {
        setIsLoading(true);
        setError(null);
        try {
          const response = await api.retrieveDestinationSourceAccountCitiGlobalTransfer(accessToken, uuid);
          setSourceAccounts(response.sourceAccounts || []);
          setPayees(response.payeeSourceAccountCombinations || []);
        } catch (err: any) {
          setError(err.message || 'Failed to fetch account and payee eligibility.');
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchEligibility();
  }, [api, accessToken, uuid]);

  // Memoize the list of payees available for the selected source account
  const availablePayees = useMemo(() => {
    if (!transferDetails.sourceAccountId) {
      return [];
    }
    // Find the payee combinations that are linked to the selected source account
    return payees.filter(payee =>
      payee.sourceAccountIds?.sourceAccountId === transferDetails.sourceAccountId
    );
  }, [transferDetails.sourceAccountId, payees]);

  // Effect to reset payee selection if the source account changes and the current payee is no longer valid
  useEffect(() => {
    if (transferDetails.payeeId && !availablePayees.some(p => p.payeeId === transferDetails.payeeId)) {
      setTransferDetails(prev => ({ ...prev, payeeId: '' }));
    }
  }, [availablePayees, transferDetails.payeeId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTransferDetails(prev => ({ ...prev, [name]: value }));
  };

  const handlePreprocessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!api || !accessToken) {
      setError("API client is not available. Please ensure you are logged in.");
      return;
    }
    if (!transferDetails.sourceAccountId || !transferDetails.payeeId || !transferDetails.amount) {
      setError("Please select a source account, a payee, and enter an amount.");
      return;
    }

    setIsLoading(true);
    setError(null);
    generateNewUuid(); // Generate a new UUID for this specific transaction flow

    try {
      const selectedPayee = payees.find(p => p.payeeId === transferDetails.payeeId);
      if (!selectedPayee?.payeeAccountCurrencyCode) {
        throw new Error("Selected payee is missing required currency information.");
      }

      const response = await api.createCitiGlobalTransferPreprocess(accessToken, uuid, {
        sourceAccountId: transferDetails.sourceAccountId,
        payeeId: transferDetails.payeeId,
        transactionAmount: parseFloat(transferDetails.amount),
        transactionCurrencyCode: selectedPayee.payeeAccountCurrencyCode,
        transferPurpose: transferDetails.purpose || undefined,
      });

      setPreprocessData(response);
      setStep('confirm');
    } catch (err: any) {
      setError(err.message || 'Failed to preprocess the transfer.');
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!api || !accessToken || !preprocessData?.controlFlowId) {
      setError("Cannot confirm transfer. API client or control flow ID is missing.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.confirmCitiGlobalTransfer(accessToken, uuid, {
        controlFlowId: preprocessData.controlFlowId,
      });
      setConfirmationData(response);
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Failed to confirm the transfer.');
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetFlow = useCallback(() => {
    setStep('form');
    setTransferDetails(initialState);
    setPreprocessData(null);
    setConfirmationData(null);
    setError(null);
    generateNewUuid(); // Prepare a new UUID for the next transaction
  }, [generateNewUuid]);

  const renderForm = () => (
    <form onSubmit={handlePreprocessSubmit} className="transfer-form">
      <h2>Citi Global Transfer</h2>
      {error && <div className="error-message">{error}</div>}
      <div className="form-group">
        <label htmlFor="sourceAccountId">From Account</label>
        <select
          id="sourceAccountId"
          name="sourceAccountId"
          value={transferDetails.sourceAccountId}
          onChange={handleInputChange}
          required
        >
          <option value="" disabled>Select an account</option>
          {sourceAccounts.map(acc => (
            <option key={acc.sourceAccountId} value={acc.sourceAccountId}>
              {`${acc.accountNickname || acc.productName} - ${acc.displaySourceAccountNumber} (${acc.availableBalance?.toFixed(2)} ${acc.sourceAccountCurrencyCode})`}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="payeeId">To Payee</label>
        <select
          id="payeeId"
          name="payeeId"
          value={transferDetails.payeeId}
          onChange={handleInputChange}
          disabled={!transferDetails.sourceAccountId}
          required
        >
          <option value="" disabled>Select a payee</option>
          {availablePayees.map(payee => (
            <option key={payee.payeeId} value={payee.payeeId}>
              {`${payee.payeeNickName || payee.payeeName} - ${payee.displayPayeeAccountNumber} (${payee.payeeAccountCurrencyCode})`}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="amount">Amount</label>
        <input
          type="number"
          id="amount"
          name="amount"
          value={transferDetails.amount}
          onChange={handleInputChange}
          placeholder="0.00"
          required
          min="0.01"
          step="0.01"
        />
      </div>
      <div className="form-group">
        <label htmlFor="purpose">Transfer Purpose (Optional)</label>
        <input
          type="text"
          id="purpose"
          name="purpose"
          value={transferDetails.purpose}
          onChange={handleInputChange}
          placeholder="e.g., Family support"
          maxLength={100}
        />
      </div>
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Processing...' : 'Review Transfer'}
      </button>
    </form>
  );

  const renderConfirmation = () => (
    <div className="confirmation-view">
      <h2>Confirm Your Transfer</h2>
      {preprocessData && (
        <div className="confirmation-details">
          <p><strong>From:</strong> {sourceAccounts.find(a => a.sourceAccountId === transferDetails.sourceAccountId)?.displaySourceAccountNumber}</p>
          <p><strong>To:</strong> {payees.find(p => p.payeeId === transferDetails.payeeId)?.payeeNickName}</p>
          <p><strong>Debit Amount:</strong> {preprocessData.debitDetails?.transactionDebitAmount?.toFixed(2)} {preprocessData.debitDetails?.currencyCode}</p>
          <p><strong>Credit Amount:</strong> {preprocessData.creditDetails?.transactionCreditAmount?.toFixed(2)} {preprocessData.creditDetails?.currencyCode}</p>
          {preprocessData.foreignExchangeRate && <p><strong>Exchange Rate:</strong> {preprocessData.foreignExchangeRate}</p>}
          {preprocessData.transactionFee !== undefined && <p><strong>Fee:</strong> {preprocessData.transactionFee.toFixed(2)} {preprocessData.feeCurrencyCode}</p>}
        </div>
      )}
      <div className="button-group">
        <button onClick={() => setStep('form')} disabled={isLoading}>Back</button>
        <button onClick={handleConfirmSubmit} disabled={isLoading} className="confirm-button">
          {isLoading ? 'Confirming...' : 'Confirm Transfer'}
        </button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="result-view success">
      <h2>Transfer Successful!</h2>
      <p>Your Citi Global Transfer has been submitted.</p>
      <p><strong>Reference ID:</strong> {confirmationData?.transactionReferenceId}</p>
      <button onClick={resetFlow}>Make Another Transfer</button>
    </div>
  );

  const renderError = () => (
    <div className="result-view error">
      <h2>Transfer Failed</h2>
      <p className="error-message">{error}</p>
      <button onClick={resetFlow}>Try Again</button>
    </div>
  );

  const renderContent = () => {
    if (isLoading && step === 'form' && !sourceAccounts.length) {
      return <div>Loading eligible accounts...</div>;
    }
    if (error && !sourceAccounts.length && !isLoading) {
        return <div className="error-message">Error loading transfer data: {error}</div>;
    }

    switch (step) {
      case 'form':
        return renderForm();
      case 'confirm':
        return renderConfirmation();
      case 'success':
        return renderSuccess();
      case 'error':
        return renderError();
      default:
        return renderForm();
    }
  };

  return (
    <div className="citibank-feature-view">
      {renderContent()}
    </div>
  );
};

export default CitibankGlobalTransfersView;
```