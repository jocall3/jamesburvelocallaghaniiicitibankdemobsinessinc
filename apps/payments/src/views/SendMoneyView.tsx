import React, { useState, useCallback } from 'react';

// Define types for transfer details
interface TransferDetails {
  type: 'p2p' | 'domestic' | 'international';
  recipientIdentifier: string; // Email, phone, bank account number
  amount: string; // Keep as string for input, convert to number for processing
  currency: string;
  purpose?: string;
  recipientBankName?: string; // For domestic/international
  recipientBankSwiftBic?: string; // For international
  recipientCountry?: string; // For international
}

const SendMoneyView: React.FC = () => {
  const [transferType, setTransferType] = useState<'p2p' | 'domestic' | 'international'>('p2p');
  const [recipientIdentifier, setRecipientIdentifier] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<string>('USD'); // Default currency
  const [purpose, setPurpose] = useState<string>('');
  const [recipientBankName, setRecipientBankName] = useState<string>('');
  const [recipientBankSwiftBic, setRecipientBankSwiftBic] = useState<string>('');
  const [recipientCountry, setRecipientCountry] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resetForm = useCallback(() => {
    setRecipientIdentifier('');
    setAmount('');
    setCurrency('USD');
    setPurpose('');
    setRecipientBankName('');
    setRecipientBankSwiftBic('');
    setRecipientCountry('');
    setError(null);
    setSuccessMessage(null);
  }, []);

  const handleTransferTypeChange = useCallback((type: 'p2p' | 'domestic' | 'international') => {
    setTransferType(type);
    resetForm(); // Reset form when transfer type changes
  }, [resetForm]);

  const validateForm = useCallback(() => {
    if (!recipientIdentifier.trim()) {
      setError('Recipient identifier is required.');
      return false;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return false;
    }
    if (!currency.trim()) {
      setError('Currency is required.');
      return false;
    }

    if (transferType === 'domestic' || transferType === 'international') {
      if (!recipientBankName.trim()) {
        setError('Recipient bank name is required.');
        return false;
      }
    }

    if (transferType === 'international') {
      if (!recipientBankSwiftBic.trim()) {
        setError('SWIFT/BIC is required for international transfers.');
        return false;
      }
      if (!recipientCountry.trim()) {
        setError('Recipient country is required for international transfers.');
        return false;
      }
    }

    setError(null);
    return true;
  }, [recipientIdentifier, amount, currency, transferType, recipientBankName, recipientBankSwiftBic, recipientCountry]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const transferData: TransferDetails = {
        type: transferType,
        recipientIdentifier,
        amount,
        currency,
        purpose: purpose || undefined,
      };

      if (transferType === 'domestic' || transferType === 'international') {
        transferData.recipientBankName = recipientBankName;
      }
      if (transferType === 'international') {
        transferData.recipientBankSwiftBic = recipientBankSwiftBic;
        transferData.recipientCountry = recipientCountry;
      }

      console.log('Initiating transfer:', transferData);
      setSuccessMessage(`Successfully initiated ${transferType} transfer of ${amount} ${currency} to ${recipientIdentifier}.`);
      resetForm(); // Clear form on success
    } catch (err) {
      console.error('Transfer failed:', err);
      setError('Failed to initiate transfer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [
    transferType,
    recipientIdentifier,
    amount,
    currency,
    purpose,
    recipientBankName,
    recipientBankSwiftBic,
    recipientCountry,
    validateForm,
    resetForm
  ]);

  // Basic inline styles for a clean look without external CSS
  const styles: { [key: string]: React.CSSProperties } = {
    container: {
      fontFamily: 'Arial, sans-serif',
      maxWidth: '600px',
      margin: '40px auto',
      padding: '20px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      backgroundColor: '#fff',
    },
    header: {
      textAlign: 'center',
      color: '#333',
      marginBottom: '20px',
    },
    tabContainer: {
      display: 'flex',
      marginBottom: '20px',
      borderBottom: '1px solid #eee',
    },
    tabButton: {
      flex: 1,
      padding: '10px 15px',
      cursor: 'pointer',
      backgroundColor: '#f9f9f9',
      border: 'none',
      borderBottom: '2px solid transparent',
      fontSize: '16px',
      color: '#555',
      transition: 'all 0.3s ease',
    },
    tabButtonActive: {
      backgroundColor: '#e0f7fa',
      borderBottomColor: '#007bff',
      color: '#007bff',
      fontWeight: 'bold',
    },
    formGroup: {
      marginBottom: '15px',
    },
    label: {
      display: 'block',
      marginBottom: '5px',
      fontWeight: 'bold',
      color: '#333',
    },
    input: {
      width: 'calc(100% - 20px)',
      padding: '10px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '16px',
    },
    select: {
      width: '100%',
      padding: '10px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '16px',
      backgroundColor: '#fff',
    },
    button: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      fontSize: '18px',
      cursor: 'pointer',
      transition: 'background-color 0.3s ease',
    },
    buttonHover: {
      backgroundColor: '#0056b3',
    },
    errorMessage: {
      color: '#dc3545',
      backgroundColor: '#f8d7da',
      border: '1px solid #f5c6cb',
      borderRadius: '4px',
      padding: '10px',
      marginBottom: '15px',
      textAlign: 'center',
    },
    successMessage: {
      color: '#28a745',
      backgroundColor: '#d4edda',
      border: '1px solid #c3e6cb',
      borderRadius: '4px',
      padding: '10px',
      marginBottom: '15px',
      textAlign: 'center',
    },
    loadingIndicator: {
      textAlign: 'center',
      padding: '10px',
      color: '#007bff',
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>Send Money</h2>

      <div style={styles.tabContainer}>
        <button
          style={{ ...styles.tabButton, ...(transferType === 'p2p' ? styles.tabButtonActive : {}) }}
          onClick={() => handleTransferTypeChange('p2p')}
          disabled={isLoading}
        >
          P2P Transfer
        </button>
        <button
          style={{ ...styles.tabButton, ...(transferType === 'domestic' ? styles.tabButtonActive : {}) }}
          onClick={() => handleTransferTypeChange('domestic')}
          disabled={isLoading}
        >
          Domestic Transfer
        </button>
        <button
          style={{ ...styles.tabButton, ...(transferType === 'international' ? styles.tabButtonActive : {}) }}
          onClick={() => handleTransferTypeChange('international')}
          disabled={isLoading}
        >
          International Transfer
        </button>
      </div>

      {error && <div style={styles.errorMessage}>{error}</div>}
      {successMessage && <div style={styles.successMessage}>{successMessage}</div>}
      {isLoading && <div style={styles.loadingIndicator}>Processing transfer...</div>}

      <form onSubmit={handleSubmit}>
        <div style={styles.formGroup}>
          <label htmlFor="recipientIdentifier" style={styles.label}>
            {transferType === 'p2p' ? 'Recipient Email/Phone' : 'Recipient Account Number'}
          </label>
          <input
            type="text"
            id="recipientIdentifier"
            style={styles.input}
            value={recipientIdentifier}
            onChange={(e) => setRecipientIdentifier(e.target.value)}
            required
            disabled={isLoading}
            placeholder={transferType === 'p2p' ? 'e.g., john.doe@example.com or +1234567890' : 'e.g., 1234567890'}
          />
        </div>

        {(transferType === 'domestic' || transferType === 'international') && (
          <div style={styles.formGroup}>
            <label htmlFor="recipientBankName" style={styles.label}>Recipient Bank Name</label>
            <input
              type="text"
              id="recipientBankName"
              style={styles.input}
              value={recipientBankName}
              onChange={(e) => setRecipientBankName(e.target.value)}
              required
              disabled={isLoading}
              placeholder="e.g., Bank of America"
            />
          </div>
        )}

        {transferType === 'international' && (
          <>
            <div style={styles.formGroup}>
              <label htmlFor="recipientBankSwiftBic" style={styles.label}>SWIFT/BIC Code</label>
              <input
                type="text"
                id="recipientBankSwiftBic"
                style={styles.input}
                value={recipientBankSwiftBic}
                onChange={(e) => setRecipientBankSwiftBic(e.target.value)}
                required
                disabled={isLoading}
                placeholder="e.g., BOFAUS3N"
              />
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="recipientCountry" style={styles.label}>Recipient Country</label>
              <input
                type="text"
                id="recipientCountry"
                style={styles.input}
                value={recipientCountry}
                onChange={(e) => setRecipientCountry(e.target.value)}
                required
                disabled={isLoading}
                placeholder="e.g., United States"
              />
            </div>
          </>
        )}

        <div style={styles.formGroup}>
          <label htmlFor="amount" style={styles.label}>Amount</label>
          <input
            type="number"
            id="amount"
            style={styles.input}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
            disabled={isLoading}
            placeholder="e.g., 100.00"
          />
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="currency" style={styles.label}>Currency</label>
          <select
            id="currency"
            style={styles.select}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
            disabled={isLoading}
          >
            <option value="USD">USD - United States Dollar</option>
            <option value="EUR">EUR - Euro</option>
            <option value="GBP">GBP - British Pound</option>
            <option value="JPY">JPY - Japanese Yen</option>
            <option value="CAD">CAD - Canadian Dollar</option>
            <option value="AUD">AUD - Australian Dollar</option>
            <option value="INR">INR - Indian Rupee</option>
            <option value="BRL">BRL - Brazilian Real</option>
            {/* Add more currencies as needed */}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="purpose" style={styles.label}>Purpose (Optional)</label>
          <input
            type="text"
            id="purpose"
            style={styles.input}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            disabled={isLoading}
            placeholder="e.g., Rent, Gift, Services"
          />
        </div>

        <button
          type="submit"
          style={styles.button}
          disabled={isLoading}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = styles.buttonHover.backgroundColor)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = styles.button.backgroundColor)}
        >
          {isLoading ? 'Sending...' : 'Send Money'}
        </button>
      </form>
    </div>
  );
};

export default SendMoneyView;