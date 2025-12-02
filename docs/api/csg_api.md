# AegisGuard™ Pro - Cryptographic Services Gateway (CSG) API Documentation

**Version:** 1.0
**Last Updated:** 2023-10-27

---

## 1. Introduction

Welcome to the API documentation for the AegisGuard™ Pro Cryptographic Services Gateway (CSG). The CSG is the centralized, multi-tenant, cloud-native REST API for all cryptographic operations within the AegisGuard™ ecosystem. It provides a secure, robust, and policy-driven interface for developers to protect sensitive commercial data across its entire lifecycle.

This gateway abstracts the complexity of underlying cryptographic primitives, key management systems (KMS), and hardware security modules (HSM), offering a simple yet powerful set of endpoints for encryption, decryption, data signing, tokenization, and secure key lifecycle management.

**Key Features:**
- **RESTful Architecture:** Simple, stateless, and predictable API design.
- **Multi-Tenancy:** Strict data isolation and policy enforcement on a per-tenant basis.
- **Policy-Driven Operations:** Every cryptographic request is evaluated against a rich set of security policies based on data sensitivity, user context, and geo-location.
- **Centralized Auditing:** All API calls are logged to an immutable, forensic-ready audit trail.
- **Managed Key Lifecycle:** Developers interact with key aliases (`keyId`), never raw key material. AegisGuard™ handles generation, rotation, escrow, and deletion.

## 2. Authentication

All requests to the CSG API must be authenticated. Authentication is performed via a combination of a Tenant ID and an API Key.

Both must be provided as HTTP headers in every request:

- `X-Tenant-ID`: Your unique identifier for your organization's tenant.
- `X-API-Key`: A secret API key provisioned for your application or service.

**Example Headers:**
```
Content-Type: application/json
X-Tenant-ID: citi-demo-business-inc-12345
X-API-Key: agp_sk_live_xxxxxxxxxxxxxxxxxxxxxxxx
```

Failure to provide valid credentials will result in a `401 Unauthorized` response.

## 3. Core Concepts

### 3.1. Cryptographic Context

The **`CryptographicContext`** is a critical component of every cryptographic request. It is a JSON object that provides essential metadata about the operation being performed. The CSG uses this context to enforce security policies, generate robust audit logs, and bind encrypted data to its intended use case.

A context object must be supplied with every encryption, decryption, signing, and tokenization request.

**`CryptographicContext` Fields:**

| Field                 | Type   | Required | Description                                                                                    |
| --------------------- | ------ | -------- | ---------------------------------------------------------------------------------------------- |
| `applicationId`       | string | **Yes**  | The unique identifier of the application making the request.                                   |
| `purpose`             | string | **Yes**  | A human-readable string describing the reason for the operation (e.g., "Encrypt Customer PII"). |
| `userId`              | string | No       | The ID of the end-user on whose behalf the operation is performed.                             |
| `transactionId`       | string | No       | A unique ID for the business transaction associated with this operation.                       |
| `dataSubjectId`       | string | No       | The ID of the data subject (for GDPR/CCPA compliance).                                         |
| `geoRestriction`      | string | No       | An ISO 3166-1 alpha-2 country code (e.g., "US") or region ("EU") to enforce data residency.     |
| `sensitivityOverride` | string | No       | Explicitly sets the data sensitivity. See `DataSensitivityLevel`.                                |

### 3.2. Encrypted Data Envelope

When data is encrypted via the CSG, it is returned in a standardized, self-describing JSON structure called the **`EncryptedDataEnvelope`**. This envelope contains the ciphertext along with all the necessary metadata for decryption, verification, and lifecycle management.

**`EncryptedDataEnvelope` Fields:**

| Field        | Type     | Description                                                                    |
| ------------ | -------- | ------------------------------------------------------------------------------ |
| `version`    | string   | The version of the envelope format (e.g., "AegisGuard-V1.0").                  |
| `keyId`      | string   | The identifier of the encryption key used.                                     |
| `algorithm`  | string   | The cryptographic algorithm used (e.g., "AES-GCM").                            |
| `iv`         | string   | Base64 encoded Initialization Vector.                                          |
| `aad`        | string   | Base64 encoded Additional Authenticated Data, derived from the context.        |
| `ciphertext` | string   | Base64 encoded encrypted data.                                                 |
| `metadata`   | object   | An object containing additional metadata like timestamps and data sensitivity. |
| `signature`  | string   | (Optional) A digital signature over the envelope for non-repudiation.          |

### 3.3. Data Sensitivity Level

AegisGuard™ classifies data to apply appropriate security controls. This can be set via `sensitivityOverride` in the context or inferred by policy.

- `Public`: Non-sensitive data.
- `Internal`: For internal business use.
- `Confidential`: Sensitive data requiring strong protection (e.g., PII).
- `Secret`: Highly sensitive data requiring stricter controls (e.g., financial records).
- `TopSecret`: Mission-critical data, potentially requiring advanced protection like HSM-backed keys.

## 4. Error Handling

The CSG API uses standard HTTP status codes to indicate the success or failure of a request. The body of a failed request will contain a JSON object with more details.

**Common Status Codes:**

| Code              | Meaning                   | Description                                                                           |
| ----------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `200 OK`          | OK                        | The request was successful.                                                           |
| `201 Created`     | Created                   | A new resource was successfully created.                                              |
| `204 No Content`  | No Content                | The request was successful, but there is no response body (e.g., on `DELETE`).          |
| `400 Bad Request` | Bad Request               | The request was malformed, missing required parameters, or failed validation.         |
| `401 Unauthorized`| Unauthorized              | Invalid or missing `X-Tenant-ID` or `X-API-Key`.                                      |
| `403 Forbidden`   | Forbidden                 | The authenticated entity does not have permission to perform the requested action.    |
| `404 Not Found`   | Not Found                 | The requested resource (e.g., a `keyId`) does not exist.                              |
| `429 Too Many Requests` | Too Many Requests   | The request was rejected due to rate limiting.                                        |
| `500 Internal Server Error` | Internal Server Error | An unexpected error occurred on the server. Contact support.                      |

**Error Response Body:**

```json
{
  "error": {
    "code": "CRYPTO_POLICY_VIOLATION",
    "message": "Access to key 'AGK-citi-demo-123-SECRET-MASTER' denied: Data sensitivity mismatch.",
    "correlationId": "cid-1698421893451"
  }
}
```

## 5. API Endpoints

### Data Operations

---

#### Encrypt Data
Encrypts plaintext data and returns a structured `EncryptedDataEnvelope`.

- **Endpoint:** `POST /v1/data/encrypt`
- **Description:** Encrypts a plaintext payload. The system intelligently selects the appropriate encryption key based on the provided cryptographic context and security policies, unless a `specificKeyId` is provided.

**Request Body:**

```json
{
  "plaintext": "VGhpcyBpcyBzZW5zaXRpdmUgY3VzdG9tZXIgZGF0YS4=",
  "encoding": "base64",
  "specificKeyId": "AGK-citi-demo-123-CONFIDENTIAL-MASTER",
  "context": {
    "applicationId": "billing-service-prod",
    "purpose": "Encrypt Customer Invoice Data",
    "userId": "user-9876",
    "transactionId": "txn-abc-123",
    "dataSubjectId": "ds-555-444"
  }
}
```
- `plaintext` (string): The data to encrypt.
- `encoding` (string): The encoding of the plaintext. Can be `utf8` (default) or `base64`.
- `specificKeyId` (string, optional): Force the use of a specific encryption key. If omitted, AegisGuard™ selects the optimal key.
- `context` (object): The required [Cryptographic Context](#31-cryptographic-context).

**Success Response (`200 OK`):**

Returns an [EncryptedDataEnvelope](#32-encrypted-data-envelope).

```json
{
  "version": "AegisGuard-V1.0",
  "keyId": "AGK-citi-demo-123-CONFIDENTIAL-MASTER",
  "algorithm": "AES-GCM",
  "iv": "...",
  "aad": "...",
  "ciphertext": "...",
  "metadata": {
    "encryptionTimestamp": "2023-10-27T12:00:00.000Z",
    "sourceApplication": "billing-service-prod",
    "originalDataHash": "...",
    "dataSensitivity": "Confidential"
  }
}
```

---

#### Decrypt Data
Decrypts an `EncryptedDataEnvelope` and returns the original plaintext.

- **Endpoint:** `POST /v1/data/decrypt`
- **Description:** Decrypts a payload from an `EncryptedDataEnvelope`. The `expectedContext` must match the context used during encryption to prevent misuse and ensure data integrity.

**Request Body:**

```json
{
  "envelope": {
    "version": "AegisGuard-V1.0",
    "keyId": "AGK-citi-demo-123-CONFIDENTIAL-MASTER",
    "algorithm": "AES-GCM",
    "iv": "...",
    "aad": "...",
    "ciphertext": "..."
  },
  "expectedContext": {
    "applicationId": "billing-service-prod",
    "purpose": "Encrypt Customer Invoice Data",
    "userId": "user-9876",
    "transactionId": "txn-abc-123",
    "dataSubjectId": "ds-555-444"
  }
}
```
- `envelope` (object): The `EncryptedDataEnvelope` to decrypt.
- `expectedContext` (object): The [Cryptographic Context](#31-cryptographic-context) expected for this decryption operation.

**Success Response (`200 OK`):**

```json
{
  "plaintext": "VGhpcyBpcyBzZW5zaXRpdmUgY3VzdG9tZXIgZGF0YS4=",
  "encoding": "base64"
}
```

---

### Tokenization Operations

#### Tokenize Data
Replaces sensitive data with a non-sensitive, unique token.

- **Endpoint:** `POST /v1/tokens/tokenize`
- **Description:** Encrypts the sensitive data and stores it securely in the AegisGuard™ token vault, returning a token that can be safely stored in less secure systems.

**Request Body:**

```json
{
  "data": "4111-1111-1111-1111",
  "encoding": "utf8",
  "context": {
    "applicationId": "payment-gateway-v2",
    "purpose": "Tokenize Primary Account Number",
    "dataSubjectId": "ds-555-444"
  }
}
```
- `data` (string): The sensitive data to tokenize.
- `encoding` (string): `utf8` or `base64`.
- `context` (object): The required [Cryptographic Context](#31-cryptographic-context).

**Success Response (`200 OK`):**

```json
{
  "token": "TKN-citi-demo-123-1092830198381290"
}
```

---

#### De-tokenize Data
Retrieves the original sensitive data from a token.

- **Endpoint:** `POST /v1/tokens/detokenize`
- **Description:** Exchanges a token for the original sensitive data. This is a highly privileged operation and is subject to strict policy enforcement.

**Request Body:**

```json
{
  "token": "TKN-citi-demo-123-1092830198381290",
  "context": {
    "applicationId": "payment-processor-backend",
    "purpose": "Process Credit Card Transaction",
    "transactionId": "txn-def-456"
  }
}
```

**Success Response (`200 OK`):**

```json
{
  "data": "4111-1111-1111-1111",
  "encoding": "utf8"
}
```

---

### Key Management Operations

#### Generate a New Key
Creates a new cryptographic key within the Key Vault.

- **Endpoint:** `POST /v1/keys`
- **Description:** Provisions a new key according to the specified metadata. The key material is managed by AegisGuard™ and is not returned in the response.

**Request Body:**

```json
{
  "alias": "EU-Customer-PII-Signing-Key-2024",
  "algorithm": "ECDSA",
  "length": 256,
  "usagePolicy": ["SIGN_ONLY", "VERIFY_ONLY"],
  "storageLocation": "HSM",
  "associatedDataSensitivity": "Secret",
  "tags": {
    "region": "EU",
    "compliance": "GDPR"
  }
}
```
- `alias` (string): A human-readable name for the key.
- `usagePolicy` (array of strings): Permissible operations (e.g., `ENCRYPT_ONLY`, `SIGN_ONLY`).
- `storageLocation` (string): Where the key should be stored (e.g., `HSM`, `CLOUD_KMS`).

**Success Response (`201 Created`):**

Returns the full metadata for the newly created key.

```json
{
  "keyId": "AGK-citi-demo-123-1698423456789-1234",
  "alias": "EU-Customer-PII-Signing-Key-2024",
  "algorithm": "ECDSA",
  "length": 256,
  "creationDate": "2023-10-27T14:00:00.000Z",
  "status": "ACTIVE",
  "usagePolicy": ["SIGN_ONLY", "VERIFY_ONLY"],
  "storageLocation": "HSM",
  "ownerId": "billing-service-prod",
  "associatedDataSensitivity": "Secret",
  "version": 1,
  "tags": {
    "region": "EU",
    "compliance": "GDPR"
  }
}
```

---

#### Rotate a Key
Initiates rotation for an existing key.

- **Endpoint:** `POST /v1/keys/{keyId}/rotate`
- **Description:** Creates a new version of the specified key, making it the new active key for encryption/signing. The old key version is automatically disabled but is retained for decryption/verification of existing data.

**URL Parameters:**
- `keyId` (string): The ID of the key to rotate.

**Success Response (`200 OK`):**

Returns the metadata of the **new** key version.

---

#### Schedule Key Deletion
Schedules a key for deletion.

- **Endpoint:** `DELETE /v1/keys/{keyId}`
- **Description:** Marks a key's status as `PENDING_DELETION`. The key will be permanently deleted after a configurable retention period (e.g., 90 days), during which the operation can be reversed. This action is highly privileged.

**URL Parameters:**
- `keyId` (string): The ID of the key to delete.

**Success Response (`204 No Content`):**

An empty body is returned on success.