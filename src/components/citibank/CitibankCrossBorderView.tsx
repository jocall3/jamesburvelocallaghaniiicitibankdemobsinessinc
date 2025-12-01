import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { useMoneyMovement } from './MoneyMovementContext';
import {
  SourceAccountsCrossBorderWireTransfer,
  PayeeSourceAccountCombinationsCrossBorderWireTransfer,
  CrossBorderWireTransfersPreprocessResponse,
  CrossBorderWireTransfersResponse,
  ErrorResponse,
} from './sdk';

// --- Component-Specific State ---
interface EligibilityData {
  sourceAccounts: SourceAccountsCrossBorderWireTransfer[];
  payees: PayeeSourceAccountCombinationsCrossBorderWireTransfer[];
}

interface FormData {
  sourceAccountId: string;
  payeeId: string;
  transactionAmount: string;
  transactionCurrencyCode: string;
  remarks: string;
}

const initialFormData: FormData = {
  sourceAccountId: '',
  payeeId: '',
  transactionAmount: '',
  transactionCurrencyCode: '',
  remarks: '',
};

// --- Styling (Simple CSS-in-JS) ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '2rem',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    margin: '0 auto',
    border: '1px solid #ccc',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    backgroundColor: '#ffffff',
  },
  header: {
    borderBottom: '2px solid #eee',
    paddingBottom: '1rem',
    marginBottom: '1.5rem',
    textAlign: 'center',
    color: '#004a9e',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box',
    width: '100%',
  },
  select: {
    padding: '0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box',
    width: '100%',
    backgroundColor: 'white',
    appearance: 'none', // Remove default arrow
    backgroundImage: 'url("data:image/svg+xml;charset=utf-8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\' fill=\'%23333\'><path d=\'M8 11.293l-4.293-4.293a1 1 0 0 1 1.414-1.414L8 8.586l3.293-3.293a1 1 0 1 1 1.414 1.414L8 11.293z\'/></svg>")',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 0.75rem center',
    backgroundSize: '16px',
  },
  button: {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: '#004a9e',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '1rem',
    transition: 'background-color 0.2s ease',
    display: 'inline-block',
    textAlign: 'center',
    textDecoration: 'none',
  },
  buttonDisabled: {
    backgroundColor: '#a0a0a0',
    cursor: 'not-allowed',
  },
  buttonSecondary: {
    backgroundColor: '#6c757d',
  },
  error: {
    color: '#d9534f',
    backgroundColor: '#f2dede',
    border: '1px solid #ebccd1',
    padding: '1rem',
    borderRadius: '4px',
    margin: '1rem 0',
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#f0f8ff',
    border: '1px solid #b0e0e6',
    padding: '1.5rem',
    borderRadius: '8px',
    margin: '1.5rem 0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  infoTitle: {
    fontWeight: 'bold',
    marginBottom: '1rem',
    color: '#004a9e',
    textAlign: 'center',
  },
  infoDetail: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    borderBottom: '1px dashed #d0e0f0',
    color: '#555',
  },
  infoDetailLast: {
    borderBottom: 'none',
  },
  success: {
    color: '#3c763d',
    backgroundColor: '#dff0d8',
    border: '1px solid #d6e9c6',
    padding: '1.5rem',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  loadingMessage: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: '1.1rem',
    color: '#555',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '1.5rem',
    gap: '1rem',
  },
};

// --- Main Component ---
const CitibankCrossBorderView: React.FC = () => {
  const { api, accessToken, uuid } = useMoneyMovement();

  const [eligibilityData, setEligibilityData] = useState<EligibilityData | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [preprocessData, setPreprocessData] = useState<CrossBorderWireTransfersPreprocessResponse | null>(null);
  const [confirmationData, setConfirmationData] = useState<CrossBorderWireTransfersResponse | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch eligibility data on component mount
  useEffect(() => {
    const fetchEligibility = async () => {
      if (!api || !accessToken || !uuid) {
        setError("API client, access token, or UUID not available.");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const response = await api.retrieveDestinationSourceAccountCrossBorderTransfer(accessToken, uuid);
        setEligibilityData({
          sourceAccounts: response.sourceAccounts || [],
          payees: response.payeeSourceAccountCombinations || [],
        });
      } catch (err: any) {
        console.error("Error fetching eligibility:", err);
        let errorMessage = 'An unknown error occurred.';
        try {
          const errorResponse: ErrorResponse = JSON.parse(err.message);
          errorMessage = errorResponse.details || errorResponse.title || 'Failed to fetch eligibility data.';
        } catch (parseError) {
          errorMessage = err.message || 'Failed to fetch eligibility data.';
        }
        setError(`Failed to fetch eligibility: ${errorMessage}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEligibility();
  }, [api, accessToken, uuid]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePreprocess = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (!api || !accessToken || !uuid) {
      setError("API client, access token, or UUID not available.");
      return;
    }
    if (!formData.sourceAccountId || !formData.payeeId || !formData.transactionAmount || !formData.transactionCurrencyCode) {
      setError("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setPreprocessData(null);
    setConfirmationData(null);

    try {
      const response = await api.createCrossBorderTransferPreprocess(accessToken, uuid, {
        sourceAccountId: formData.sourceAccountId,
        payeeId: formData.payeeId,
        transactionAmount: parseFloat(formData.transactionAmount),
        transactionCurrencyCode: formData.transactionCurrencyCode.toUpperCase(),
        remarks: formData.remarks ? [{ remarks: formData.remarks }] : undefined,
      });
      setPreprocessData(response);
    } catch (err: any) {
      console.error("Error during preprocess:", err);
      let errorMessage = 'An unknown error occurred.';
      try {
        const errorResponse: ErrorResponse = JSON.parse(err.message);
        errorMessage = errorResponse.details || errorResponse.title || 'Pre-process failed. Please check your input.';
      } catch (parseError) {
        errorMessage = err.message || 'Pre-process failed. Please check your input.';
      }
      setError(`Pre-process failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [api, accessToken, uuid, formData]);

  const handleConfirm = useCallback(async () => {
    if (!api || !accessToken || !uuid || !preprocessData?.controlFlowId) {
      setError("Cannot confirm: Missing required data. Please try again.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.confirmCrossBorderTransfer(accessToken, uuid, {
        controlFlowId: preprocessData.controlFlowId,
      });
      setConfirmationData(response);
      setPreprocessData(null); // Clear preprocess data on success
    } catch (err: any) {
      console.error("Error during confirmation:", err);
      let errorMessage = 'An unknown error occurred.';
      try {
        const errorResponse: ErrorResponse = JSON.parse(err.message);
        errorMessage = errorResponse.details || errorResponse.title || 'Confirmation failed. An error occurred.';
      } catch (parseError) {
        errorMessage = err.message || 'Confirmation failed. An error occurred.';
      }
      setError(`Confirmation failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [api, accessToken, uuid, preprocessData]);

  const resetFlow = () => {
    setFormData(initialFormData);
    setPreprocessData(null);
    setConfirmationData(null);
    setError(null);
    setIsLoading(false); // Ensure loading state is reset
  };

  const renderContent = () => {
    if (isLoading && !eligibilityData && !preprocessData && !confirmationData) {
      return <p style={styles.loadingMessage}>Loading transfer details...</p>;
    }

    if (error && !preprocessData && !confirmationData) {
      return (
        <>
          <div style={styles.error}>{error}</div>
          <button style={{...styles.button, ...styles.buttonSecondary, margin: '1rem auto', display: 'block'}} onClick={resetFlow}>
            Try Again or Start New Transfer
          </button>
        </>
      );
    }

    if (!eligibilityData && !isLoading) {
      return <p style={styles.loadingMessage}>No eligibility data available. Please ensure you have accounts and payees set up.</p>;
    }

    if (confirmationData) {
      return (
        <div style={styles.success}>
          <h3>Transfer Successful!</h3>
          <p>Your cross-border wire transfer has been submitted.</p>
          <div style={styles.infoDetail}>
            <span>Transaction Reference ID:</span>
            <strong>{confirmationData.transactionReferenceId}</strong>
          </div>
          <div style={styles.infoDetail}>
            <span>From Account:</span>
            <strong>{confirmationData.sourceAccountDetails?.displaySourceAccountNumber}</strong>
          </div>
          <div style={styles.infoDetail}>
            <span>Amount Sent:</span>
            <strong>{confirmationData.transactionAmount} {confirmationData.currencyCode}</strong>
          </div>
          <button style={{...styles.button, marginTop: '2rem'}} onClick={resetFlow}>
            Start New Cross-Border Transfer
          </button>
        </div>
      );
    }

    if (preprocessData) {
      return (
        <div style={styles.infoBox}>
          <h3 style={styles.infoTitle}>Review Your Transfer Details</h3>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.infoDetail}>
            <span>Debit Amount:</span>
            <strong>{preprocessData.debitDetails?.transactionDebitAmount} {preprocessData.debitDetails?.currencyCode}</strong>
          </div>
          <div style={styles.infoDetail}>
            <span>Credit Amount:</span>
            <strong>{preprocessData.creditDetails?.transactionCreditAmount} {preprocessData.creditDetails?.currencyCode}</strong>
          </div>
          {preprocessData.foreignExchangeRate && (
            <div style={styles.infoDetail}>
              <span>Exchange Rate:</span>
              <strong>{preprocessData.foreignExchangeRate}</strong>
            </div>
          )}
          {preprocessData.transactionFee && (
            <div style={styles.infoDetail}>
              <span>Transaction Fee:</span>
              <strong>{preprocessData.transactionFee} {preprocessData.feeCurrencyCode}</strong>
            </div>
          )}
          <div style={styles.buttonGroup}>
            <button style={{...styles.button, ...styles.buttonSecondary}} onClick={() => setPreprocessData(null)} disabled={isLoading}>
              Back to Form
            </button>
            <button style={isLoading ? { ...styles.button, ...styles.buttonDisabled } : styles.button} onClick={handleConfirm} disabled={isLoading}>
              {isLoading ? 'Confirming...' : 'Confirm Transfer'}
            </button>
          </div>
        </div>
      );
    }

    // Render the main form if no other state is active
    return (
      <form onSubmit={handlePreprocess} style={styles.form}>
        <div style={styles.formGroup}>
          <label htmlFor="sourceAccountId" style={styles.label}>From Account</label>
          <select
            id="sourceAccountId"
            name="sourceAccountId"
            value={formData.sourceAccountId}
            onChange={handleInputChange}
            required
            style={styles.select}
          >
            <option value="" disabled>Select a source account</option>
            {eligibilityData?.sourceAccounts.map(acc => (
              <option key={acc.sourceAccountId} value={acc.sourceAccountId}>
                {acc.productName} - {acc.displaySourceAccountNumber} ({acc.availableBalance} {acc.sourceAccountCurrencyCode})
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="payeeId" style={styles.label}>To Payee</label>
          <select
            id="payeeId"
            name="payeeId"
            value={formData.payeeId}
            onChange={handleInputChange}
            required
            style={styles.select}
          >
            <option value="" disabled>Select a payee</option>
            {eligibilityData?.payees.map(payee => (
              <option key={payee.payeeId} value={payee.payeeId}>
                {payee.payeeNickName} ({payee.displayPayeeAccountNumber})
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="transactionAmount" style={styles.label}>Amount</label>
          <input
            type="number"
            id="transactionAmount"
            name="transactionAmount"
            value={formData.transactionAmount}
            onChange={handleInputChange}
            placeholder="e.g., 100.00"
            required
            min="0.01"
            step="0.01"
            style={styles.input}
            aria-label="Transaction Amount"
          />
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="transactionCurrencyCode" style={styles.label}>Currency</label>
          <input
            type="text"
            id="transactionCurrencyCode"
            name="transactionCurrencyCode"
            value={formData.transactionCurrencyCode}
            onChange={handleInputChange}
            placeholder="e.g., EUR"
            required
            maxLength={3}
            style={styles.input}
            aria-label="Transaction Currency Code"
            pattern="[A-Z]{3}"
            title="Please enter a 3-letter currency code (e.g., USD, EUR)"
          />
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="remarks" style={styles.label}>Remarks (Optional)</label>
          <input
            type="text"
            id="remarks"
            name="remarks"
            value={formData.remarks}
            onChange={handleInputChange}
            placeholder="Payment for invoice #123"
            style={styles.input}
            aria-label="Remarks"
          />
        </div>

        <button type="submit" style={isLoading ? { ...styles.button, ...styles.buttonDisabled } : styles.button} disabled={isLoading}>
          {isLoading ? 'Processing...' : 'Review Transfer'}
        </button>
      </form>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Cross-Border Wire Transfer</h2>
        <p>Send money internationally to your saved payees securely.</p>
      </div>
      {renderContent()}
    </div>
  );
};

export default CitibankCrossBorderView;