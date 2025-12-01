```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { useMoneyMovement } from './MoneyMovementContext';
import {
  SourceAccounts,
  Payee,
  PreprocessForFundTransferResponse,
  AdhocInternalDmstcTransferPreprocessResponse,
  AdhocExtDmstcTransferPreprocessResponse,
  InternalDomesticTransferResponse,
  ExternalDomesticTransferResponse,
} from './MoneyMovementSDK';

type TransferType = 'internal' | 'external' | 'adhoc-internal' | 'adhoc-external';
type TransferStatus = 'idle' | 'loading-data' | 'preprocessing' | 'awaitingConfirmation' | 'confirming' | 'success' | 'error';

interface AdhocPayeeDetails {
  payeeAccountNumber: string;
  payeeName: string;
  payeeNickName: string;
  // External specific
  bankCode?: string;
  paymentMethod?: string;
}

const CitibankTransferView: React.FC = () => {
  const { api, accessToken, uuid, generateNewUuid } = useMoneyMovement();

  // Form State
  const [transferType, setTransferType] = useState<TransferType>('internal');
  const [sourceAccountId, setSourceAccountId] = useState<string>('');
  const [payeeId, setPayeeId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [adhocPayee, setAdhocPayee] = useState<AdhocPayeeDetails>({
    payeeAccountNumber: '',
    payeeName: '',
    payeeNickName: '',
    bankCode: '',
    paymentMethod: 'FAST', // Default for external
  });

  // Data for dropdowns
  const [sourceAccounts, setSourceAccounts] = useState<SourceAccounts[]>([]);
  const [payees, setPayees] = useState<Payee[]>([]);

  // Flow Control State
  const [status, setStatus] = useState<TransferStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [controlFlowId, setControlFlowId] = useState<string | null>(null);
  const [preprocessData, setPreprocessData] = useState<
    | PreprocessForFundTransferResponse
    | AdhocInternalDmstcTransferPreprocessResponse
    | AdhocExtDmstcTransferPreprocessResponse
    | null
  >(null);

  const resetForm = useCallback(() => {
    setSourceAccountId(sourceAccounts[0]?.sourceAccountId || '');
    setPayeeId(payees[0]?.payeeId || '');
    setAmount('');
    setRemarks('');
    setAdhocPayee({
      payeeAccountNumber: '',
      payeeName: '',
      payeeNickName: '',
      bankCode: '',
      paymentMethod: 'FAST',
    });
    setStatus('idle');
    setError(null);
    setSuccessMessage(null);
    setControlFlowId(null);
    setPreprocessData(null);
  }, [sourceAccounts, payees]);

  useEffect(() => {
    const fetchData = async () => {
      if (!api || !accessToken) return;
      setStatus('loading-data');
      try {
        // Fetch source accounts and payees for dropdowns
        const [accountsResponse, payeesResponse] = await Promise.all([
          api.retrieveDestinationSourceAccount(accessToken, uuid, 'INTERNAL_DOMESTIC_TRANSFER'),
          api.retrievePayeeList(accessToken, uuid, 'INTERNAL_DOMESTIC_TRANSFER'),
        ]);

        setSourceAccounts(accountsResponse.sourceAccounts || []);
        setPayees(payeesResponse.payeeList || []);

        if (accountsResponse.sourceAccounts?.length) {
          setSourceAccountId(accountsResponse.sourceAccounts[0].sourceAccountId);
        }
        if (payeesResponse.payeeList?.length) {
          setPayeeId(payeesResponse.payeeList[0].payeeId);
        }
        setStatus('idle');
      } catch (err: any) {
        setError(`Failed to load initial data: ${err.message}`);
        setStatus('error');
      }
    };
    fetchData();
  }, [api, accessToken, uuid]);

  const handlePreprocess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!api || !accessToken) {
      setError('API client not available or not authenticated.');
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setStatus('preprocessing');
    generateNewUuid(); // Generate a new UUID for the transaction flow

    try {
      let response;
      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount) || numericAmount <= 0) {
        throw new Error('Invalid amount.');
      }

      switch (transferType) {
        case 'internal':
          response = await api.createInternalTransferPreprocess(accessToken, uuid, {
            sourceAccountId,
            payeeId,
            transactionAmount: numericAmount,
            transferCurrencyIndicator: 'SOURCE_ACCOUNT_CURRENCY',
            remarks,
          });
          break;
        case 'external':
          response = await api.createExternalTransferPreprocess(accessToken, uuid, {
            sourceAccountId,
            payeeId,
            transactionAmount: numericAmount,
            transferCurrencyIndicator: 'SOURCE_ACCOUNT_CURRENCY',
            chargeBearer: 'BENEFICIARY',
            paymentMethod: 'FAST', // Example payment method
            remarks,
          });
          break;
        case 'adhoc-internal':
          response = await api.createAdhocInternalTransferPreprocess(accessToken, uuid, {
            sourceAccountId,
            payeeAccountDetails: {
              payeeAccountNumber: adhocPayee.payeeAccountNumber,
              payeeName: adhocPayee.payeeName,
              payeeNickName: adhocPayee.payeeNickName,
            },
            transactionAmount: numericAmount,
            transferCurrencyIndicator: 'SOURCE_ACCOUNT_CURRENCY',
            remarks,
          });
          break;
        case 'adhoc-external':
          response = await api.createAdhocExternalTransferPreprocess(accessToken, uuid, {
            sourceAccountId,
            payeeAccountDetails: {
              payeeAccountNumber: adhocPayee.payeeAccountNumber,
              payeeName: adhocPayee.payeeName,
              payeeNickName: adhocPayee.payeeNickName,
              bankDetails: { bankCode: adhocPayee.bankCode! },
            },
            transactionAmount: numericAmount,
            transactionCurrencyCode: 'SGD', // Example currency
            chargeBearer: 'BENEFICIARY',
            paymentMethod: adhocPayee.paymentMethod!,
            remarks,
          });
          break;
        default:
          throw new Error('Invalid transfer type');
      }

      setPreprocessData(response);
      setControlFlowId(response.controlFlowId);
      setStatus('awaitingConfirmation');
    } catch (err: any) {
      setError(`Pre-process failed: ${err.message}`);
      setStatus('error');
    }
  };

  const handleConfirm = async () => {
    if (!api || !accessToken || !controlFlowId) {
      setError('Cannot confirm: Missing API client, token, or control flow ID.');
      return;
    }

    setStatus('confirming');
    setError(null);

    try {
      let response: InternalDomesticTransferResponse | ExternalDomesticTransferResponse;
      switch (transferType) {
        case 'internal':
        case 'adhoc-internal':
          response = await api.confirmInternalTransfer(accessToken, uuid, { controlFlowId });
          break;
        case 'external':
        case 'adhoc-external':
          response = await api.confirmExternalTransfer(accessToken, uuid, { controlFlowId });
          break;
        default:
          throw new Error('Invalid transfer type for confirmation');
      }

      setSuccessMessage(`Transfer successful! Reference ID: ${response.transactionReferenceId}`);
      setStatus('success');
    } catch (err: any) {
      setError(`Confirmation failed: ${err.message}`);
      setStatus('error');
    }
  };

  const renderAdhocFields = () => {
    if (!transferType.startsWith('adhoc')) return null;
    return (
      <>
        <div className="form-group">
          <label>Payee Name</label>
          <input
            type="text"
            value={adhocPayee.payeeName}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeName: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Payee Nickname</label>
          <input
            type="text"
            value={adhocPayee.payeeNickName}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeNickName: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Payee Account Number</label>
          <input
            type="text"
            value={adhocPayee.payeeAccountNumber}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeAccountNumber: e.target.value })}
            required
          />
        </div>
        {transferType === 'adhoc-external' && (
          <>
            <div className="form-group">
              <label>Bank Code</label>
              <input
                type="text"
                value={adhocPayee.bankCode}
                onChange={(e) => setAdhocPayee({ ...adhocPayee, bankCode: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Payment Method</label>
              <select
                value={adhocPayee.paymentMethod}
                onChange={(e) => setAdhocPayee({ ...adhocPayee, paymentMethod: e.target.value })}
              >
                <option value="FAST">FAST</option>
                <option value="GIRO">GIRO</option>
                <option value="PAYNOW">PayNow</option>
              </select>
            </div>
          </>
        )}
      </>
    );
  };

  const renderForm = () => (
    <form onSubmit={handlePreprocess}>
      <h2>New Money Transfer</h2>
      <div className="form-group">
        <label>Transfer Type</label>
        <select value={transferType} onChange={(e) => setTransferType(e.target.value as TransferType)}>
          <option value="internal">Internal (Existing Payee)</option>
          <option value="external">External Domestic (Existing Payee)</option>
          <option value="adhoc-internal">Ad-hoc Internal</option>
          <option value="adhoc-external">Ad-hoc External Domestic</option>
        </select>
      </div>
      <div className="form-group">
        <label>From Account</label>
        <select value={sourceAccountId} onChange={(e) => setSourceAccountId(e.target.value)} required>
          {sourceAccounts.map((acc) => (
            <option key={acc.sourceAccountId} value={acc.sourceAccountId}>
              {acc.accountNickName || acc.productName} - {acc.displaySourceAccountNumber} ({acc.sourceAccountCurrencyCode})
            </option>
          ))}
        </select>
      </div>
      {!transferType.startsWith('adhoc') ? (
        <div className="form-group">
          <label>To Payee</label>
          <select value={payeeId} onChange={(e) => setPayeeId(e.target.value)} required>
            {payees.map((p) => (
              <option key={p.payeeId} value={p.payeeId}>
                {p.payeeNickname} - {p.displayAccountNumber}
              </option>
            ))}
          </select>
        </div>
      ) : (
        renderAdhocFields()
      )}
      <div className="form-group">
        <label>Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
          min="0.01"
          step="0.01"
        />
      </div>
      <div className="form-group">
        <label>Remarks (Optional)</label>
        <input
          type="text"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="e.g., Payment for invoice"
        />
      </div>
      <button type="submit" disabled={status === 'preprocessing'}>
        {status === 'preprocessing' ? 'Processing...' : 'Review Transfer'}
      </button>
    </form>
  );

  const renderConfirmation = () => (
    <div className="confirmation-view">
      <h2>Confirm Your Transfer</h2>
      <div className="confirmation-details">
        <p><strong>From:</strong> {sourceAccounts.find(a => a.sourceAccountId === sourceAccountId)?.displaySourceAccountNumber}</p>
        <p><strong>Amount:</strong> {preprocessData?.debitDetails?.currencyCode} {preprocessData?.debitDetails?.transactionDebitAmount?.toFixed(2)}</p>
        {preprocessData?.transactionFee && <p><strong>Fee:</strong> {preprocessData.feeCurrencyCode} {preprocessData.transactionFee.toFixed(2)}</p>}
        {preprocessData?.foreignExchangeRate && <p><strong>FX Rate:</strong> {preprocessData.foreignExchangeRate}</p>}
        <p><strong>Remarks:</strong> {remarks || 'N/A'}</p>
      </div>
      <div className="button-group">
        <button onClick={handleConfirm} disabled={status === 'confirming'}>
          {status === 'confirming' ? 'Confirming...' : 'Confirm Transfer'}
        </button>
        <button onClick={resetForm} className="secondary" disabled={status === 'confirming'}>
          Cancel
        </button>
      </div>
    </div>
  );

  const renderStatus = () => {
    if (status === 'loading-data') return <p>Loading account data...</p>;
    if (error) return <div className="status-message error">{error}</div>;
    if (successMessage) {
      return (
        <div className="status-message success">
          <p>{successMessage}</p>
          <button onClick={resetForm}>Make Another Transfer</button>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="citibank-transfer-view">
      <style>{`
        .citibank-transfer-view { max-width: 500px; margin: 2rem auto; padding: 2rem; border: 1px solid #eee; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: bold; }
        .form-group input, .form-group select { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
        button { width: 100%; padding: 0.75rem; background-color: #00529b; color: white; border: none; border-radius: 4px; font-size: 1rem; cursor: pointer; }
        button:disabled { background-color: #ccc; cursor: not-allowed; }
        button.secondary { background-color: #6c757d; }
        .button-group { display: flex; gap: 1rem; margin-top: 1.5rem; }
        .status-message { padding: 1rem; margin-top: 1rem; border-radius: 4px; }
        .status-message.error { background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .status-message.success { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .confirmation-view { padding: 1rem; border: 1px solid #00529b; border-radius: 8px; }
        .confirmation-details p { margin: 0.5rem 0; }
      `}</style>
      {renderStatus()}
      {status !== 'success' && status !== 'awaitingConfirmation' && renderForm()}
      {status === 'awaitingConfirmation' && renderConfirmation()}
    </div>
  );
};

export default CitibankTransferView;
```