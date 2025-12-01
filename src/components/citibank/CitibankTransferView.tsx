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
    // Attempt to reset sourceAccountId and payeeId based on loaded data, otherwise clear them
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

  // Load initial data (Accounts and Payees)
  useEffect(() => {
    const fetchData = async () => {
      if (!api || !accessToken || !uuid) return;
      setStatus('loading-data');
      try {
        // Fetch source accounts and payees for dropdowns
        const [accountsResponse, payeesResponse] = await Promise.all([
          api.retrieveDestinationSourceAccount(accessToken, uuid, 'INTERNAL_DOMESTIC_TRANSFER'),
          api.retrievePayeeList(accessToken, uuid, 'INTERNAL_DOMESTIC_TRANSFER'),
        ]);

        const loadedSourceAccounts = accountsResponse.sourceAccounts || [];
        const loadedPayees = payeesResponse.payeeList || [];

        setSourceAccounts(loadedSourceAccounts);
        setPayees(loadedPayees);

        if (loadedSourceAccounts.length > 0) {
          setSourceAccountId(loadedSourceAccounts[0].sourceAccountId);
        }
        if (loadedPayees.length > 0) {
          setPayeeId(loadedPayees[0].payeeId);
        }
        setStatus('idle');
      } catch (err: any) {
        console.error("Error fetching initial data:", err);
        setError(`Failed to load initial data: ${err.message || String(err)}`);
        setStatus('error');
      }
    };
    fetchData();
  }, [api, accessToken, uuid]);

  const handlePreprocess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!api || !accessToken || !uuid) {
      setError('API client not available, token missing, or UUID unavailable.');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Invalid amount entered.');
      setStatus('error');
      return;
    }

    setStatus('preprocessing');
    setError(null);
    setSuccessMessage(null);
    generateNewUuid(); // Ensure a fresh UUID for this transaction attempt

    try {
      let response: PreprocessForFundTransferResponse | AdhocInternalDmstcTransferPreprocessResponse | AdhocExtDmstcTransferPreprocessResponse;
      const commonPayload = {
        sourceAccountId,
        transactionAmount: numericAmount,
        transferCurrencyIndicator: 'SOURCE_ACCOUNT_CURRENCY',
        remarks,
      };

      switch (transferType) {
        case 'internal':
          if (!payeeId) throw new Error("Payee must be selected for internal transfer.");
          response = await api.createInternalTransferPreprocess(accessToken, uuid, {
            ...commonPayload,
            payeeId,
          });
          break;
        case 'external':
          if (!payeeId) throw new Error("Payee must be selected for external transfer.");
          response = await api.createExternalTransferPreprocess(accessToken, uuid, {
            ...commonPayload,
            payeeId,
            chargeBearer: 'BENEFICIARY',
            paymentMethod: 'FAST',
          });
          break;
        case 'adhoc-internal':
          if (!adhocPayee.payeeAccountNumber || !adhocPayee.payeeName) throw new Error("Ad-hoc internal details missing.");
          response = await api.createAdhocInternalTransferPreprocess(accessToken, uuid, {
            ...commonPayload,
            payeeAccountDetails: {
              payeeAccountNumber: adhocPayee.payeeAccountNumber,
              payeeName: adhocPayee.payeeName,
              payeeNickName: adhocPayee.payeeNickName || adhocPayee.payeeName,
            },
          });
          break;
        case 'adhoc-external':
          if (!adhocPayee.payeeAccountNumber || !adhocPayee.payeeName || !adhocPayee.bankCode) throw new Error("Ad-hoc external details missing.");
          response = await api.createAdhocExternalTransferPreprocess(accessToken, uuid, {
            ...commonPayload,
            payeeAccountDetails: {
              payeeAccountNumber: adhocPayee.payeeAccountNumber,
              payeeName: adhocPayee.payeeName,
              payeeNickName: adhocPayee.payeeNickName || adhocPayee.payeeName,
              bankDetails: { bankCode: adhocPayee.bankCode! },
            },
            transactionCurrencyCode: sourceAccounts.find(a => a.sourceAccountId === sourceAccountId)?.sourceAccountCurrencyCode || 'SGD',
            chargeBearer: 'BENEFICIARY',
            paymentMethod: adhocPayee.paymentMethod || 'FAST',
          });
          break;
        default:
          throw new Error('Invalid transfer type selected.');
      }

      setPreprocessData(response);
      setControlFlowId(response.controlFlowId);
      setStatus('awaitingConfirmation');
    } catch (err: any) {
      console.error("Preprocess error:", err);
      setError(`Pre-process failed: ${err.message || 'An unknown error occurred during preprocessing.'}`);
      setStatus('error');
    }
  };

  const handleConfirm = async () => {
    if (!api || !accessToken || !controlFlowId) {
      setError('Cannot confirm: Missing API client, token, or control flow ID.');
      setStatus('error');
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
      console.error("Confirmation error:", err);
      setError(`Confirmation failed: ${err.message || 'An unknown error occurred during confirmation.'}`);
      setStatus('error');
    }
  };

  const renderAdhocFields = () => {
    if (!transferType.startsWith('adhoc')) return null;
    return (
      <>
        <div className="form-group">
          <label htmlFor="adhocPayeeName">Payee Name</label>
          <input
            id="adhocPayeeName"
            type="text"
            value={adhocPayee.payeeName}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeName: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="adhocPayeeNickName">Payee Nickname</label>
          <input
            id="adhocPayeeNickName"
            type="text"
            value={adhocPayee.payeeNickName}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeNickName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label htmlFor="adhocPayeeAccountNumber">Payee Account Number</label>
          <input
            id="adhocPayeeAccountNumber"
            type="text"
            value={adhocPayee.payeeAccountNumber}
            onChange={(e) => setAdhocPayee({ ...adhocPayee, payeeAccountNumber: e.target.value })}
            required
          />
        </div>
        {transferType === 'adhoc-external' && (
          <>
            <div className="form-group">
              <label htmlFor="adhocBankCode">Bank Code</label>
              <input
                id="adhocBankCode"
                type="text"
                value={adhocPayee.bankCode}
                onChange={(e) => setAdhocPayee({ ...adhocPayee, bankCode: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="adhocPaymentMethod">Payment Method</label>
              <select
                id="adhocPaymentMethod"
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
        <label htmlFor="transferType">Transfer Type</label>
        <select 
          id="transferType"
          value={transferType} 
          onChange={(e) => {
            setTransferType(e.target.value as TransferType);
            // Reset payee selection when switching types that might conflict
            setPayeeId('');
          }}
        >
          <option value="internal">Internal (Existing Payee)</option>
          <option value="external">External Domestic (Existing Payee)</option>
          <option value="adhoc-internal">Ad-hoc Internal</option>
          <option value="adhoc-external">Ad-hoc External Domestic</option>
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="sourceAccount">From Account</label>
        <select 
          id="sourceAccount"
          value={sourceAccountId} 
          onChange={(e) => setSourceAccountId(e.target.value)} 
          required
        >
          {sourceAccounts.length === 0 && <option value="">Loading accounts...</option>}
          {sourceAccounts.map((acc) => (
            <option key={acc.sourceAccountId} value={acc.sourceAccountId}>
              {acc.accountNickName || acc.productName} - {acc.displaySourceAccountNumber} ({acc.sourceAccountCurrencyCode})
            </option>
          ))}
        </select>
      </div>
      {!transferType.startsWith('adhoc') ? (
        <div className="form-group">
          <label htmlFor="payee">To Payee</label>
          <select 
            id="payee"
            value={payeeId} 
            onChange={(e) => setPayeeId(e.target.value)} 
            required
          >
            <option value="">-- Select Payee --</option>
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
        <label htmlFor="amount">Amount</label>
        <input
          id="amount"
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
        <label htmlFor="remarks">Remarks (Optional)</label>
        <input
          id="remarks"
          type="text"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="e.g., Payment for invoice"
        />
      </div>
      <button type="submit" disabled={status === 'preprocessing' || sourceAccounts.length === 0 || (!transferType.startsWith('adhoc') && !payeeId)}>
        {status === 'preprocessing' ? 'Processing...' : 'Review Transfer'}
      </button>
    </form>
  );

  const renderConfirmation = () => {
    const sourceAcc = sourceAccounts.find(a => a.sourceAccountId === sourceAccountId);
    const currency = preprocessData?.debitDetails?.currencyCode || sourceAcc?.sourceAccountCurrencyCode || 'SGD';
    const debitAmount = preprocessData?.debitDetails?.transactionDebitAmount?.toFixed(2) || parseFloat(amount).toFixed(2);
    const fee = preprocessData?.transactionFee ? `${preprocessData.feeCurrencyCode} ${preprocessData.transactionFee.toFixed(2)}` : '0.00';
    
    return (
      <div className="confirmation-view">
        <h3>Review Transfer Details</h3>
        <div className="confirmation-details">
          <p><strong>Transfer Type:</strong> {transferType.replace('-', ' ').toUpperCase()}</p>
          <p><strong>From Account:</strong> {sourceAcc?.displaySourceAccountNumber || 'N/A'}</p>
          
          {!transferType.startsWith('adhoc') ? (
            <p><strong>To Payee:</strong> {payees.find(p => p.payeeId === payeeId)?.payeeNickname || 'N/A'}</p>
          ) : (
            <p><strong>To Account:</strong> {adhocPayee.payeeAccountNumber || 'N/A'}</p>
          )}

          <hr/>
          <p><strong>Amount to Debit:</strong> {currency} {debitAmount}</p>
          {preprocessData?.transactionFee && <p><strong>Fee:</strong> {fee}</p>}
          {preprocessData?.foreignExchangeRate && <p><strong>FX Rate:</strong> {preprocessData.foreignExchangeRate}</p>}
          <p><strong>Total Payable:</strong> {currency} {(parseFloat(debitAmount) + (preprocessData?.transactionFee || 0)).toFixed(2)}</p>
          <p><strong>Remarks:</strong> {remarks || 'N/A'}</p>
        </div>
        <div className="button-group">
          <button onClick={handleConfirm} disabled={status === 'confirming'}>
            {status === 'confirming' ? 'Confirming...' : 'Confirm Transfer'}
          </button>
          <button onClick={resetForm} className="secondary" disabled={status === 'confirming'}>
            Cancel & Edit
          </button>
        </div>
      </div>
    );
  };

  const renderStatus = () => {
    if (status === 'loading-data') return <p className="status-message">Loading account data...</p>;
    if (error) return <div className="status-message error">{error}</div>;
    if (successMessage) {
      return (
        <div className="status-message success">
          <h4>Transaction Complete</h4>
          <p>{successMessage}</p>
          <button onClick={resetForm} style={{ width: 'auto', marginTop: '10px' }}>Make Another Transfer</button>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="citibank-transfer-view">
      <style>{`
        .citibank-transfer-view { 
            max-width: 600px; 
            margin: 2rem auto; 
            padding: 2rem; 
            border: 1px solid #e0e0e0; 
            border-radius: 12px; 
            box-shadow: 0 4px 12px rgba(0,0,0,0.05); 
            background-color: #ffffff;
            font-family: 'Roboto', sans-serif;
        }
        h2, h3 { color: #003366; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px; }
        .form-group { margin-bottom: 1.2rem; }
        .form-group label { 
            display: block; 
            margin-bottom: 0.5rem; 
            font-weight: 600; 
            color: #333;
            font-size: 0.9rem;
        }
        .form-group input, .form-group select { 
            width: 100%; 
            padding: 0.65rem 0.75rem; 
            border: 1px solid #ccc; 
            border-radius: 6px; 
            box-sizing: border-box; 
            font-size: 1rem;
            transition: border-color 0.2s;
        }
        .form-group input:focus, .form-group select:focus {
            border-color: #00529b;
            outline: none;
        }
        button { 
            width: 100%; 
            padding: 0.85rem; 
            background-color: #00529b; 
            color: white; 
            border: none; 
            border-radius: 6px; 
            font-size: 1.05rem; 
            cursor: pointer; 
            transition: background-color 0.2s, opacity 0.2s;
            font-weight: bold;
        }
        button:disabled { 
            background-color: #a0a0a0; 
            cursor: not-allowed; 
            opacity: 0.7;
        }
        button:not(:disabled):hover {
            background-color: #003f7a;
        }
        button.secondary { 
            background-color: #6c757d; 
        }
        button.secondary:hover:not(:disabled) {
            background-color: #5a6268;
        }
        .button-group { 
            display: flex; 
            gap: 1rem; 
            margin-top: 2rem; 
        }
        .button-group button {
            flex: 1;
        }
        .status-message { 
            padding: 1rem; 
            margin-bottom: 1.5rem; 
            border-radius: 6px; 
            text-align: center;
        }
        .status-message.error { 
            background-color: #f8d7da; 
            color: #721c24; 
            border: 1px solid #f5c6cb; 
        }
        .status-message.success { 
            background-color: #d4edda; 
            color: #155724; 
            border: 1px solid #c3e6cb; 
        }
        .confirmation-view { 
            padding: 1.5rem; 
            border: 1px solid #00529b; 
            border-radius: 8px; 
            background-color: #f9f9ff;
        }
        .confirmation-details p { 
            margin: 0.5rem 0; 
            line-height: 1.4;
            font-size: 0.95rem;
        }
        .confirmation-details strong {
            min-width: 120px;
            display: inline-block;
            color: #00529b;
        }
        .confirmation-details hr {
            margin: 1rem 0;
            border: 0;
            border-top: 1px solid #ccc;
        }
      `}</style>
      {renderStatus()}
      {status !== 'success' && status !== 'awaitingConfirmation' && renderForm()}
      {status === 'awaitingConfirmation' && renderConfirmation()}
    </div>
  );
};

export default CitibankTransferView;