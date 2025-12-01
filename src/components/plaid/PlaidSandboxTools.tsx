```typescript
import React, { useState, FormEvent } from 'react';

// A simple style object for consistent styling
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
    padding: '20px',
    maxWidth: '800px',
    margin: '40px auto',
    color: '#333',
    backgroundColor: '#fff',
  },
  section: {
    backgroundColor: '#f9f9f9',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '30px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  h1: {
    textAlign: 'center',
    marginBottom: '40px',
    color: '#222',
  },
  h2: {
    borderBottom: '2px solid #eee',
    paddingBottom: '10px',
    marginBottom: '20px',
    color: '#444',
    fontSize: '1.5em',
  },
  p: {
    color: '#666',
    lineHeight: 1.6,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  label: {
    fontWeight: 'bold',
    marginBottom: '5px',
    display: 'block',
    fontSize: '14px',
  },
  input: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
  },
  select: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'white',
  },
  button: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: '#007bff',
    color: 'white',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    alignSelf: 'flex-start',
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#aaa',
    cursor: 'not-allowed',
  },
  responseContainer: {
    marginTop: '20px',
    padding: '15px',
    borderRadius: '4px',
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap',
    fontSize: '14px',
  },
  responseSuccess: {
    backgroundColor: '#e6ffed',
    border: '1px solid #b7e1cd',
  },
  responseError: {
    backgroundColor: '#ffebe6',
    border: '1px solid #e1b7b7',
    color: '#c00',
  },
  pre: {
    margin: 0,
    fontFamily: 'monospace',
  },
};

const WEBHOOK_CODES = [
  'DEFAULT_UPDATE',
  'NEW_ACCOUNTS_AVAILABLE',
  'SMS_MICRODEPOSITS_VERIFICATION',
  'LOGIN_REPAIRED',
  'PENDING_DISCONNECT',
  'RECURRING_TRANSACTIONS_UPDATE',
  'SYNC_UPDATES_AVAILABLE',
  'PRODUCT_READY',
  'ERROR',
  'USER_PERMISSION_REVOKED',
  'USER_ACCOUNT_REVOKED',
];

const PlaidSandboxTools = () => {
  // State for Processor Token Creation
  const [institutionId, setInstitutionId] = useState('ins_109508');
  const [processor, setProcessor] = useState('stripe');
  const [processorTokenLoading, setProcessorTokenLoading] = useState(false);
  const [processorTokenResponse, setProcessorTokenResponse] = useState<object | null>(null);
  const [processorTokenError, setProcessorTokenError] = useState<string | null>(null);

  // State for Firing Webhook
  const [webhookAccessToken, setWebhookAccessToken] = useState('');
  const [webhookCode, setWebhookCode] = useState(WEBHOOK_CODES[0]);
  const [fireWebhookLoading, setFireWebhookLoading] = useState(false);
  const [fireWebhookResponse, setFireWebhookResponse] = useState<object | null>(null);
  const [fireWebhookError, setFireWebhookError] = useState<string | null>(null);

  // State for Creating Transactions
  const [txAccessToken, setTxAccessToken] = useState('');
  const [txAccountId, setTxAccountId] = useState('');
  const [txDescription, setTxDescription] = useState('SANDBOX_TRANSACTION');
  const [txAmount, setTxAmount] = useState(12.34);
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [createTxLoading, setCreateTxLoading] = useState(false);
  const [createTxResponse, setCreateTxResponse] = useState<object | null>(null);
  const [createTxError, setCreateTxError] = useState<string | null>(null);

  const handleCreateProcessorToken = async (e: FormEvent) => {
    e.preventDefault();
    setProcessorTokenLoading(true);
    setProcessorTokenResponse(null);
    setProcessorTokenError(null);

    try {
      // This assumes a backend endpoint that securely calls the Plaid API
      const response = await fetch('/api/plaid/sandbox/processor_token/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institution_id: institutionId, processor }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error_message || 'Failed to create processor token.');
      }
      setProcessorTokenResponse(data);
    } catch (error: any) {
      setProcessorTokenError(error.message);
    } finally {
      setProcessorTokenLoading(false);
    }
  };

  const handleFireWebhook = async (e: FormEvent) => {
    e.preventDefault();
    setFireWebhookLoading(true);
    setFireWebhookResponse(null);
    setFireWebhookError(null);

    try {
      const response = await fetch('/api/plaid/sandbox/item/fire_webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: webhookAccessToken, webhook_code: webhookCode }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error_message || 'Failed to fire webhook.');
      }
      setFireWebhookResponse(data);
    } catch (error: any) {
      setFireWebhookError(error.message);
    } finally {
      setFireWebhookLoading(false);
    }
  };

  const handleCreateTransaction = async (e: FormEvent) => {
    e.preventDefault();
    setCreateTxLoading(true);
    setCreateTxResponse(null);
    setCreateTxError(null);

    try {
      const response = await fetch('/api/plaid/sandbox/transactions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: txAccessToken,
          transactions: [{
            account_id: txAccountId,
            description: txDescription,
            amount: txAmount,
            date: txDate,
          }],
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error_message || 'Failed to create transaction.');
      }
      setCreateTxResponse(data);
    } catch (error: any) {
      setCreateTxError(error.message);
    } finally {
      setCreateTxLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.h1}>Plaid Sandbox Tools</h1>

      <div style={styles.section}>
        <h2 style={styles.h2}>Create Processor Token</h2>
        <p style={styles.p}>Create a processor token for a new Sandbox Item without needing to go through the Link flow.</p>
        <form onSubmit={handleCreateProcessorToken} style={styles.form}>
          <div>
            <label htmlFor="institutionId" style={styles.label}>Institution ID</label>
            <input
              id="institutionId"
              type="text"
              value={institutionId}
              onChange={(e) => setInstitutionId(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="processor" style={styles.label}>Processor</label>
            <input
              id="processor"
              type="text"
              value={processor}
              onChange={(e) => setProcessor(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <button type="submit" disabled={processorTokenLoading} style={{...styles.button, ...(processorTokenLoading ? styles.buttonDisabled : {})}}>
            {processorTokenLoading ? 'Creating...' : 'Create Token'}
          </button>
        </form>
        {processorTokenResponse && (
          <div style={{ ...styles.responseContainer, ...styles.responseSuccess }}>
            <pre style={styles.pre}><code>{JSON.stringify(processorTokenResponse, null, 2)}</code></pre>
          </div>
        )}
        {processorTokenError && (
          <div style={{ ...styles.responseContainer, ...styles.responseError }}>
            <pre style={styles.pre}><code>{processorTokenError}</code></pre>
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h2 style={styles.h2}>Fire Test Webhook</h2>
        <p style={styles.p}>Trigger a specific webhook for an existing Sandbox Item to test your webhook handler.</p>
        <form onSubmit={handleFireWebhook} style={styles.form}>
          <div>
            <label htmlFor="webhookAccessToken" style={styles.label}>Access Token</label>
            <input
              id="webhookAccessToken"
              type="text"
              value={webhookAccessToken}
              onChange={(e) => setWebhookAccessToken(e.target.value)}
              placeholder="access-sandbox-..."
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="webhookCode" style={styles.label}>Webhook Code</label>
            <select
              id="webhookCode"
              value={webhookCode}
              onChange={(e) => setWebhookCode(e.target.value)}
              style={styles.select}
            >
              {WEBHOOK_CODES.map(code => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={fireWebhookLoading} style={{...styles.button, ...(fireWebhookLoading ? styles.buttonDisabled : {})}}>
            {fireWebhookLoading ? 'Firing...' : 'Fire Webhook'}
          </button>
        </form>
        {fireWebhookResponse && (
          <div style={{ ...styles.responseContainer, ...styles.responseSuccess }}>
            <pre style={styles.pre}><code>{JSON.stringify(fireWebhookResponse, null, 2)}</code></pre>
          </div>
        )}
        {fireWebhookError && (
          <div style={{ ...styles.responseContainer, ...styles.responseError }}>
            <pre style={styles.pre}><code>{fireWebhookError}</code></pre>
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h2 style={styles.h2}>Create Custom Transaction</h2>
        <p style={styles.p}>Add a new transaction to a Sandbox Item. This is only available for Items created with the `user_transactions_dynamic` test user.</p>
        <form onSubmit={handleCreateTransaction} style={styles.form}>
          <div>
            <label htmlFor="txAccessToken" style={styles.label}>Access Token</label>
            <input
              id="txAccessToken"
              type="text"
              value={txAccessToken}
              onChange={(e) => setTxAccessToken(e.target.value)}
              placeholder="access-sandbox-..."
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="txAccountId" style={styles.label}>Account ID</label>
            <input
              id="txAccountId"
              type="text"
              value={txAccountId}
              onChange={(e) => setTxAccountId(e.target.value)}
              placeholder="Account ID from the Item"
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="txDescription" style={styles.label}>Description</label>
            <input
              id="txDescription"
              type="text"
              value={txDescription}
              onChange={(e) => setTxDescription(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="txAmount" style={styles.label}>Amount</label>
            <input
              id="txAmount"
              type="number"
              step="0.01"
              value={txAmount}
              onChange={(e) => setTxAmount(parseFloat(e.target.value))}
              style={styles.input}
              required
            />
          </div>
          <div>
            <label htmlFor="txDate" style={styles.label}>Date (YYYY-MM-DD)</label>
            <input
              id="txDate"
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <button type="submit" disabled={createTxLoading} style={{...styles.button, ...(createTxLoading ? styles.buttonDisabled : {})}}>
            {createTxLoading ? 'Creating...' : 'Create Transaction'}
          </button>
        </form>
        {createTxResponse && (
          <div style={{ ...styles.responseContainer, ...styles.responseSuccess }}>
            <pre style={styles.pre}><code>{JSON.stringify(createTxResponse, null, 2)}</code></pre>
          </div>
        )}
        {createTxError && (
          <div style={{ ...styles.responseContainer, ...styles.responseError }}>
            <pre style={styles.pre}><code>{createTxError}</code></pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaidSandboxTools;
```