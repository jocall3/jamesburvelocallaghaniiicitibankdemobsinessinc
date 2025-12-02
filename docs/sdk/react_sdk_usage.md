# AegisGuard™ Pro React SDK: Developer Guide

Welcome to the developer guide for the AegisGuard™ Pro React SDK. This SDK provides a powerful and intuitive set of React Hooks and Components to seamlessly integrate the enterprise-grade cryptographic capabilities of AegisGuard™ Pro into your React applications.

This guide will walk you through installation, setup, core concepts, and practical usage examples to help you secure your application's data with confidence.

---

## 1. Introduction

The AegisGuard™ Pro React SDK is a client-side library that acts as a bridge between your React application and the AegisGuard™ cryptographic engine. It abstracts the complexity of cryptographic operations, key management, and policy enforcement into simple, idiomatic React constructs.

**Key Features:**

-   **Declarative Security:** Secure your application data using React Hooks that manage state, loading, and errors for cryptographic operations.
-   **Secure UI Components:** Drop-in replacements for common HTML elements (like `<input>`) that handle encryption and tokenization automatically.
-   **Context-Aware Cryptography:** Easily pass cryptographic context to every operation, enabling fine-grained policy enforcement and robust audit trails.
-   **Simplified Key Management:** Interact with the AegisGuard KeyVaultManager through dedicated hooks to manage the lifecycle of encryption keys.
-   **Robust Error Handling:** Built-in support for catching and handling specific cryptographic errors.

---

## 2. Installation

Install the AegisGuard React SDK using your preferred package manager.

```bash
# Using npm
npm install @aegisguard/react-sdk

# Using yarn
yarn add @aegisguard/react-sdk
```

---

## 3. Setup: The `AegisGuardProvider`

To enable the SDK's features, you must wrap your application's root component with the `AegisGuardProvider`. This provider initializes the cryptographic engine and makes it available to all hooks and components within your application tree.

```tsx
// src/index.tsx or src/App.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { AegisGuardProvider } from '@aegisguard/react-sdk';
import App from './App';

// Configuration for the AegisGuard SDK
const aegisGuardConfig = {
  // The API endpoint of your AegisGuard™ Pro deployment
  apiEndpoint: 'https://api.aegisguard.citibank-demo.com/v1',
  // Your application's unique identifier, provided during onboarding
  applicationId: 'YOUR_APPLICATION_ID',
  // Your tenant's unique identifier
  tenantId: 'YOUR_TENANT_ID',
  // Authentication provider or initial token
  auth: {
    // Example using an API key
    type: 'apiKey',
    key: 'ag-pub-xxxxxxxxxxxxxxxxxxxx',
  },
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <AegisGuardProvider config={aegisGuardConfig}>
      <App />
    </AegisGuardProvider>
  </React.StrictMode>
);
```

The `AegisGuardProvider` handles session initialization, authentication with the backend, and secure configuration loading.

---

## 4. Core Concepts

### Cryptographic Context

The `CryptographicContext` is a vital piece of metadata that must accompany every cryptographic operation. It provides the "who, what, where, and why" for the operation, allowing AegisGuard™ to enforce policies, generate detailed audit logs, and apply context-aware security.

A typical context object looks like this:

```ts
import { CryptographicContext, DataSensitivityLevel } from '@aegisguard/core';

const context: CryptographicContext = {
  userId: 'user-12345',
  transactionId: 'txn-abc-67890',
  purpose: 'Encrypting user profile notes',
  geoRestriction: 'US-Only',
  sensitivityOverride: DataSensitivityLevel.Confidential,
  // tenantId and applicationId are usually inferred from the provider config
};
```

### React Hooks for Crypto Operations

The SDK's primary interface is a set of custom React Hooks. These hooks follow standard React patterns, returning state variables (`data`, `isLoading`, `error`) and functions to trigger operations.

-   `useAegisGuard()`: Accesses the global SDK state, like initialization status and user info.
-   `useEncryption()`: Provides a function to encrypt data.
-   `useDecryption()`: Provides a function to decrypt an `EncryptedDataEnvelope`.
-   `useTokenizer()`: Provides functions to tokenize and de-tokenize sensitive data.
-   `useKeyManager()`: Provides functions to manage cryptographic keys (generate, rotate).
-   `useSigner()`: Provides functions for creating and verifying digital signatures.

### Secure UI Components

For common use cases, the SDK provides pre-built, secure React components that encapsulate cryptographic logic.

-   `<SecureInput />`: An input field that automatically encrypts its value.
-   `<TokenizedView />`: A component to display a token with an option to securely reveal the original value.

---

## 5. Usage Examples: Hooks

### 5.1 Initializing the SDK and User Session

The `useAegisGuard` hook lets you know if the SDK is ready and provides information about the current session.

```tsx
import { useAegisGuard } from '@aegisguard/react-sdk';

function UserStatus() {
  const { isInitialized, error, currentUser, login } = useAegisGuard();

  if (error) {
    return <div>Error initializing AegisGuard: {error.message}</div>;
  }

  if (!isInitialized) {
    return <div>Initializing security session...</div>;
  }

  // Example of a manual login function if not using an SSO provider
  const handleLogin = () => {
    // The login function would securely handle credentials
    login('username', 'password');
  };

  return <div>Security session is active for user: {currentUser?.id || 'Guest'}</div>;
}
```

### 5.2 Encrypting Data with `useEncryption`

This hook simplifies the process of encrypting data. It manages the loading state and returns the `EncryptedDataEnvelope`.

```tsx
import React, { useState } from 'react';
import { useEncryption } from '@aegisguard/react-sdk';
import { CryptographicContext } from '@aegisguard/core';

function SecureNotes({ userId }) {
  const [note, setNote] = useState('');
  const { encrypt, data: encryptedData, isLoading, error } = useEncryption();

  const handleSaveNote = async () => {
    if (!note) return;

    const context: CryptographicContext = {
      userId,
      purpose: 'User Journal Entry',
      // tenantId and applicationId are automatically added by the SDK
    };

    // The encrypt function returns a promise with the envelope
    const result = await encrypt(note, context);

    if (result) {
      console.log('Note encrypted successfully. Key ID:', result.keyId);
      // Now, you can save `result` (the EncryptedDataEnvelope) to your database.
    }
  };

  return (
    <div>
      <h3>My Secure Note</h3>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Type something that will be encrypted..."
      />
      <button onClick={handleSaveNote} disabled={isLoading}>
        {isLoading ? 'Encrypting...' : 'Save Secure Note'}
      </button>

      {error && <p style={{ color: 'red' }}>Encryption failed: {error.message}</p>}
      {encryptedData && (
        <div>
          <h4>Encryption Result:</h4>
          <pre>{JSON.stringify(encryptedData, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
```

### 5.3 Decrypting Data with `useDecryption`

The `useDecryption` hook handles the retrieval and decryption of an `EncryptedDataEnvelope`.

```tsx
import React, { useEffect } from 'react';
import { useDecryption } from '@aegisguard/react-sdk';
import { CryptographicContext, EncryptedDataEnvelope } from '@aegisguard/core';

function ViewSecureNote({ encryptedNote, userId }) {
  const { decrypt, data: plaintext, isLoading, error } = useDecryption();

  useEffect(() => {
    if (encryptedNote) {
      const context: CryptographicContext = {
        userId,
        purpose: 'User Journal Entry', // Must match the context used for encryption
      };
      decrypt(encryptedNote, context);
    }
  }, [encryptedNote, userId, decrypt]);

  if (isLoading) return <p>Decrypting note...</p>;
  if (error) return <p style={{ color: 'red' }}>Decryption failed: {error.message}</p>;
  if (!encryptedNote) return <p>No note to display.</p>;

  return (
    <div>
      <h3>Decrypted Note:</h3>
      <p>{plaintext}</p>
    </div>
  );
}
```

### 5.4 Tokenizing Data with `useTokenizer`

Use the `useTokenizer` hook for scenarios where you need to replace sensitive data with a non-sensitive token (e.g., for PCI compliance).

```tsx
import React, { useState } from 'react';
import { useTokenizer } from '@aegisguard/react-sdk';
import { CryptographicContext } from '@aegisguard/core';

function CreditCardForm({ userId }) {
  const [cardNumber, setCardNumber] = useState('');
  const { tokenize, data: token, isLoading, error } = useTokenizer();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const context: CryptographicContext = {
      userId,
      purpose: 'Credit Card Payment Processing',
    };
    const resultToken = await tokenize(cardNumber, context);
    if (resultToken) {
      console.log('Card number tokenized:', resultToken);
      // Send the `resultToken` to your server, not the raw card number.
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={cardNumber}
        onChange={(e) => setCardNumber(e.target.value)}
        placeholder="Enter Credit Card Number"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Tokenizing...' : 'Submit Payment'}
      </button>
      {token && <p>Transaction Token: {token}</p>}
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </form>
  );
}
```

---

## 6. Usage Examples: Secure Components

### 6.1 The `<SecureInput />` Component

The `<SecureInput />` component is a drop-in replacement for `<input>` that handles encryption automatically.

```tsx
import React, { useState } from 'react';
import { SecureInput } from '@aegisguard/react-sdk';
import { EncryptedDataEnvelope } from '@aegisguard/core';

function UserProfileForm({ userId }) {
  const [encryptedSSN, setEncryptedSSN] = useState<EncryptedDataEnvelope | null>(null);

  const context = {
    userId,
    purpose: 'User SSN Storage',
  };

  const handleSave = () => {
    // `encryptedSSN` is already an EncryptedDataEnvelope, ready to be saved.
    console.log('Saving encrypted SSN:', encryptedSSN);
  };

  return (
    <div>
      <label>Social Security Number</label>
      <SecureInput
        context={context}
        onEncryptedValueChange={setEncryptedSSN}
        placeholder="XXX-XX-XXXX"
      />
      <button onClick={handleSave} disabled={!encryptedSSN}>
        Save Profile
      </button>
    </div>
  );
}
```

### 6.2 The `<TokenizedView />` Component

This component safely displays a token and provides a user-initiated action to de-tokenize and view the original data.

```tsx
import React from 'react';
import { TokenizedView } from '@aegisguard/react-sdk';

function TransactionDetails({ paymentToken, userId }) {
  const context = {
    userId,
    purpose: 'Credit Card Payment Processing', // Must match tokenization context
  };

  return (
    <div>
      <h3>Payment Method</h3>
      <TokenizedView
        token={paymentToken}
        context={context}
        render={({ token, reveal, isRevealed, plaintext, isLoading }) => (
          <div>
            <span>Card: {isRevealed ? plaintext : `**** **** **** ${token.slice(-4)}`}</span>
            <button onClick={reveal} disabled={isLoading} style={{ marginLeft: '10px' }}>
              {isLoading ? 'Revealing...' : isRevealed ? 'Hide' : 'Show'}
            </button>
          </div>
        )}
      />
    </div>
  );
}
```

---

## 7. Advanced Usage

### 7.1 Key Management with `useKeyManager`

For applications that need to manage their own keys, the `useKeyManager` hook provides an interface to the KeyVaultManager.

```tsx
import { useKeyManager } from '@aegisguard/react-sdk';
import { KeyUsagePolicy, DataSensitivityLevel, KeyStorageLocation } from '@aegisguard/core';

function KeyManagementDashboard({ userId }) {
  const { generateKey, rotateKey, isLoading, error } = useKeyManager();

  const createNewSigningKey = async () => {
    const metadata = {
      alias: 'User Document Signing Key',
      usagePolicy: [KeyUsagePolicy.SigningOnly, KeyUsagePolicy.VerificationOnly],
      associatedDataSensitivity: DataSensitivityLevel.Secret,
      storageLocation: KeyStorageLocation.HardwareSecurityModule, // Request HSM storage
    };

    const context = {
      userId,
      purpose: 'Key Generation for Document Signing',
    };

    const newKeyMetadata = await generateKey(metadata, context);
    if (newKeyMetadata) {
      alert(`New signing key created: ${newKeyMetadata.keyId}`);
    }
  };

  return (
    <div>
      <button onClick={createNewSigningKey} disabled={isLoading}>
        {isLoading ? 'Generating...' : 'Generate New Signing Key'}
      </button>
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </div>
  );
}
```

### 7.2 Digital Signatures with `useSigner`

The `useSigner` hook simplifies data signing and verification.

```tsx
import { useSigner } from '@aegisguard/react-sdk';

function DocumentSigner({ documentText, signingKeyId, userId }) {
  const { sign, data, isLoading, error } = useSigner();

  const handleSign = async () => {
    const context = {
      userId,
      purpose: `Signing document hash`,
    };
    await sign(documentText, signingKeyId, context);
  };

  return (
    <div>
      <button onClick={handleSign} disabled={isLoading}>Sign Document</button>
      {data?.signature && <p>Signature: {data.signature}</p>}
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </div>
  );
}
```

---

## 8. Error Handling

The AegisGuard SDK throws specific, typed errors to help you build robust applications. You should wrap your operational logic in `try...catch` blocks to handle these errors gracefully.

```tsx
import { useEncryption } from '@aegisguard/react-sdk';
import { CryptographicPolicyError, DataIntegrityError } from '@aegisguard/core';

function ResilientEncryptionComponent() {
  const { encrypt } = useEncryption();

  const handleEncrypt = async (data, context) => {
    try {
      const result = await encrypt(data, context);
      // Handle success
    } catch (error) {
      if (error instanceof CryptographicPolicyError) {
        // This means the operation was blocked by a security policy.
        // For example, a user in the wrong region tried to access a key.
        alert(`Security Policy Violation: ${error.message}. This action has been logged.`);
      } else if (error instanceof DataIntegrityError) {
        // This is more common on decryption but possible if inputs are corrupt.
        alert(`Data Integrity Error: ${error.message}.`);
      } else {
        // A generic cryptographic error.
        alert(`An unexpected security error occurred: ${error.message}`);
      }
    }
  };
  // ...
}
```

---

## 9. API Reference

### `AegisGuardProvider` Props

| Prop   | Type                         | Required | Description                                             |
|--------|------------------------------|----------|---------------------------------------------------------|
| `config` | `AegisGuardConfig`           | Yes      | The main configuration object for the SDK.              |
| `onInit` | `() => void`                 | No       | Callback function executed when the SDK is initialized. |
| `onError`| `(error: Error) => void`     | No       | Global error handler for initialization failures.       |

### Hooks

-   **`useAegisGuard()`**
    -   Returns: `{ isInitialized, isLoading, error, currentUser, login, logout }`
-   **`useEncryption()`**
    -   Returns: `{ encrypt, data, isLoading, error }`
    -   `encrypt(plaintext: string | ArrayBuffer, context: CryptographicContext): Promise<EncryptedDataEnvelope>`
-   **`useDecryption()`**
    -   Returns: `{ decrypt, data, isLoading, error }`
    -   `decrypt(envelope: EncryptedDataEnvelope, context: CryptographicContext): Promise<string>`
-   **`useTokenizer()`**
    -   Returns: `{ tokenize, detokenize, data, isLoading, error }`
    -   `tokenize(plaintext: string, context: CryptographicContext): Promise<string>`
    -   `detokenize(token: string, context: CryptographicContext): Promise<string>`

---

## 10. Best Practices

1.  **Wrap Early:** Wrap your application with `AegisGuardProvider` at the highest possible level.
2.  **Rich Context is Key:** Always provide the most detailed `CryptographicContext` possible. This enhances security, enables powerful policies, and creates a forensic-ready audit trail.
3.  **Handle Loading/Error States:** The hooks provide `isLoading` and `error` states. Use them to provide feedback to your users and prevent multiple submissions.
4.  **Use Secure Components:** For standard UI elements like inputs, prefer using the provided Secure Components (`<SecureInput />`, etc.) to ensure best practices are followed automatically.
5.  **Never Store Keys in State:** The SDK is designed to handle key material securely. Never attempt to extract, store, or manage raw cryptographic keys in your React component state or local storage. Always work with key IDs.
6.  **Centralize Context Creation:** Create a helper function or a custom hook in your application to build the `CryptographicContext` object, ensuring consistency.