// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the main microservice for the Global Data Mesh, which orchestrates data and key placement
 * within the AegisGuard™ Pro environment. It is responsible for enforcing data residency,
 * compliance mandates (like GDPR and CCPA), and zero-trust cryptographic access across a distributed, multi-cloud
 * architecture. This service acts as the central control plane for Data Mesh operations, determining
 * where sensitive commercial data and its encryption keys must physically reside.
 *
 * Intellectual Property Statement:
 * The methodology employed here, specifically the real-time, context-aware orchestration of
 * geo-fenced key management systems (KMS/HSM) and segregated data storage backends, coupled with
 * Zero-Trust Egress Control based on data residency policies, constitutes valuable intellectual property
 * and is crucial for meeting stringent global compliance requirements.
 */

// --- CORE TYPES (Simulated Imports from AegisGuard Crypto Engine) ---

/**
 * @enum {string} DataSensitivityLevel - Classifies data based on its confidentiality requirements.
 */
export enum DataSensitivityLevel {
    Public = 'PUBLIC',
    Internal = 'INTERNAL',
    Confidential = 'CONFIDENTIAL',
    Secret = 'SECRET',
    TopSecret = 'TOP_SECRET',
}

/**
 * @interface CryptographicContext - Provides contextual information for cryptographic operations.
 */
export interface CryptographicContext {
    sessionId?: string;
    transactionId?: string;
    userId?: string;
    applicationId: string;
    tenantId: string;
    purpose: string;
    geoRestriction?: string;
}

/**
 * @interface EncryptedDataEnvelope - Standardized structure for encrypted data, including metadata.
 */
export interface EncryptedDataEnvelope {
    version: string;
    keyId: string; // Identifier for the key used for encryption
    algorithm: string;
    iv: string; // Base64 encoded Initialization Vector
    aad?: string; // Base64 encoded Additional Authenticated Data
    ciphertext: string; // Base64 encoded encrypted data
    metadata?: {
        encryptionTimestamp: string;
        sourceApplication: string;
        dataSensitivity: DataSensitivityLevel;
    };
}

export type CryptoKey = any; // Placeholder for the Web Crypto API CryptoKey object

// --- MESH-SPECIFIC TYPES AND CONFIGURATION ---

/**
 * @enum {string} GeoZone - Global Data Mesh Zones based on compliance requirements (e.g., GDPR, CCPA, corporate policy).
 */
export enum GeoZone {
    GLOBAL = 'GLOBAL',
    EU_GDPR = 'EU_GDPR',
    US_CCPA = 'US_CCPA',
    ASIA_PACIFIC = 'ASIA_PACIFIC',
    CITI_INTERNAL = 'CITI_INTERNAL', // Highest internal zone
}

/**
 * @interface StorageBackendConfig - Configuration for a specific storage backend (S3 bucket, Azure Blob, etc.).
 */
export interface StorageBackendConfig {
    id: string;
    geoZone: GeoZone;
    provider: 'AWS' | 'AZURE' | 'GCP' | 'ON_PREM';
    endpoint: string;
    isPrimary: boolean;
    dataResidencyCompliance: string[];
}

/**
 * @interface KeyServiceConfig - Configuration for a specific Key Management Service (KMS) or Hardware Security Module (HSM).
 */
export interface KeyServiceConfig {
    id: string;
    geoZone: GeoZone;
    provider: 'AWS_KMS' | 'AZURE_KEYVAULT' | 'GCP_KMS' | 'THALES_HSM';
    endpoint: string;
    masterKeyAlias: string; // The specific master key ID/alias within the KMS
    keyResidencyCompliance: string[];
}

/**
 * @interface DataPlacementPolicy - Defines the comprehensive policy for where data must be placed and how it must be secured.
 * This is the Policy-as-Code implementation layer.
 */
export interface DataPlacementPolicy {
    policyId: string;
    geoZoneRequired: GeoZone;
    sensitivityLevelMinimum: DataSensitivityLevel;
    requiredStorageTags: { [key: string]: string };
    requiredKeyServiceTags: { [key: string]: string };
    keyRotationRequired: boolean;
    auditBlockchainNotary: boolean;
}

/**
 * @interface DataPathContext - Contextual data access path information, essential for egress control.
 */
export interface DataPathContext {
    sourceIp: string;
    requestedGeoZone: GeoZone; // The zone requesting the data
    accessRole: string;
    isCrossBorder: boolean;
    tenantId: string;
    applicationId: string;
}

// --- MOCK INTERFACES FOR ORCHESTRATORS (Dependencies) ---

interface KeyManagementOrchestrator {
    generateAndWrapKey(policy: DataPlacementPolicy, context: CryptographicContext): Promise<{ keyId: string, wrappedKey: string, keyServiceId: string }>;
    unwrapAndGetKey(keyId: string, wrappedKey: string, keyServiceId: string, context: CryptographicContext): Promise<CryptoKey>;
    getKeyServiceConfig(geoZone: GeoZone): KeyServiceConfig;
}

interface StorageOrchestrator {
    selectStorageBackend(policy: DataPlacementPolicy): StorageBackendConfig;
    storeData(blobId: string, envelope: EncryptedDataEnvelope, storageConfig: StorageBackendConfig): Promise<string>;
    retrieveData(storagePath: string, storageConfig: StorageBackendConfig): Promise<EncryptedDataEnvelope>;
}

// --- MOCK LOGGING ---
const GLOBAL_MESH_LOGGER = console;

// --- MOCK IMPLEMENTATIONS FOR ORCHESTRATORS ---

class MockKeyManagementOrchestrator implements KeyManagementOrchestrator {
    private keyServiceConfigs: KeyServiceConfig[] = [
        { id: 'KMS-EU-AZURE', geoZone: GeoZone.EU_GDPR, provider: 'AZURE_KEYVAULT', endpoint: 'azure.vault.eu', masterKeyAlias: 'master-eu-gdpr', keyResidencyCompliance: ['GDPR'] },
        { id: 'KMS-US-AWS', geoZone: GeoZone.US_CCPA, provider: 'AWS_KMS', endpoint: 'aws.kms.us', masterKeyAlias: 'master-us-ccpa', keyResidencyCompliance: ['CCPA'] },
        { id: 'HSM-CITI', geoZone: GeoZone.CITI_INTERNAL, provider: 'THALES_HSM', endpoint: 'hsm://internal', masterKeyAlias: 'master-citi-hsm', keyResidencyCompliance: ['SOX', 'PCI'] },
    ];

    getKeyServiceConfig(geoZone: GeoZone): KeyServiceConfig {
        const config = this.keyServiceConfigs.find(c => c.geoZone === geoZone);
        if (!config) throw new Error(`KMS_CONFIG_MISSING: No KMS configuration for zone ${geoZone}`);
        return config;
    }

    async generateAndWrapKey(policy: DataPlacementPolicy, context: CryptographicContext): Promise<{ keyId: string, wrappedKey: string, keyServiceId: string }> {
        const config = this.getKeyServiceConfig(policy.geoZoneRequired);
        const keyId = `DK-${policy.geoZoneRequired}-${context.tenantId}-${Date.now()}`;
        // Simulate: generate Data Key locally, wrap it using the KMS Master Key
        const mockWrappedKey = `WK-${keyId}-${config.masterKeyAlias}_${crypto.getRandomValues(new Uint8Array(8)).join('')}`;
        return { keyId, wrappedKey: mockWrappedKey, keyServiceId: config.id };
    }

    async unwrapAndGetKey(keyId: string, wrappedKey: string, keyServiceId: string, context: CryptographicContext): Promise<CryptoKey> {
        if (!wrappedKey || !wrappedKey.startsWith('WK-')) {
             throw new Error('INVALID_WRAPPED_KEY');
        }

        // Simulate: Call external KMS to unwrap the key and return the functional CryptoKey
        const usages = ['encrypt', 'decrypt', 'wrapKey', 'unwrapKey'];
        const key = await crypto.subtle.generateKey(
            { name: 'AES-GCM', length: 256 },
            true,
            usages as KeyUsage['usages']
        );
        (key as any).keyId = keyId;
        return key;
    }
}

class MockStorageOrchestrator implements StorageOrchestrator {
    private storageConfigs: StorageBackendConfig[] = [
        { id: 'S3-EU-1', geoZone: GeoZone.EU_GDPR, provider: 'AWS', endpoint: 's3://eu-data-bucket', isPrimary: true, dataResidencyCompliance: ['GDPR'] },
        { id: 'AZURE-US-W', geoZone: GeoZone.US_CCPA, provider: 'AZURE', endpoint: 'azure://us-data-blob', isPrimary: true, dataResidencyCompliance: ['CCPA'] },
        { id: 'INTERNAL-HSM', geoZone: GeoZone.CITI_INTERNAL, provider: 'ON_PREM', endpoint: 'fs://citi-vault/secure', isPrimary: true, dataResidencyCompliance: ['SOX', 'PCI'] },
    ];
    // Mock persistent store for data and the associated wrapped key reference
    private dataStore: Map<string, { envelope: EncryptedDataEnvelope, wrappedKey: string }> = new Map();

    selectStorageBackend(policy: DataPlacementPolicy): StorageBackendConfig {
        const config = this.storageConfigs.find(c => c.geoZone === policy.geoZoneRequired && c.isPrimary);
        if (!config) throw new Error(`STORAGE_BACKEND_MISSING: No primary storage for zone ${policy.geoZoneRequired}`);
        return config;
    }

    async storeData(blobId: string, envelope: EncryptedDataEnvelope, storageConfig: StorageBackendConfig): Promise<string> {
        const storagePath = `${storageConfig.endpoint}/${blobId}`;
        const mockWrappedKey = `WK-${envelope.keyId}-MOCK_MASTER_KEY`; // Assume wrapped key is stored alongside envelope or looked up
        this.dataStore.set(storagePath, { envelope, wrappedKey: mockWrappedKey });
        return storagePath;
    }

    async retrieveData(storagePath: string, storageConfig: StorageBackendConfig): Promise<EncryptedDataEnvelope> {
        const stored = this.dataStore.get(storagePath);
        if (!stored) throw new Error(`BLOB_NOT_FOUND: Encrypted data not found at ${storagePath}`);
        return stored.envelope;
    }

    // Helper for key retrieval mock in the mesh service decryption flow
    getWrappedKey(keyId: string): string | undefined {
        for (const { envelope, wrappedKey } of this.dataStore.values()) {
            if (envelope.keyId === keyId) {
                return wrappedKey;
            }
        }
        return undefined;
    }
}


/**
 * @class GlobalMeshService
 * @description The core orchestration service for data and key placement within the AegisGuard™ Global Data Mesh.
 */
export class GlobalMeshService {
    private static instance: GlobalMeshService;
    private keyManager: KeyManagementOrchestrator;
    private storageManager: MockStorageOrchestrator;
    private placementPolicies: Map<string, DataPlacementPolicy> = new Map();

    private constructor(keyManager: KeyManagementOrchestrator, storageManager: MockStorageOrchestrator) {
        this.keyManager = keyManager;
        this.storageManager = storageManager;
        this.loadPolicies();
        GLOBAL_MESH_LOGGER.log('GlobalMeshService initialized. Data placement orchestration online.');
    }

    public static getInstance(
        keyManager: KeyManagementOrchestrator = new MockKeyManagementOrchestrator(),
        storageManager: MockStorageOrchestrator = new MockStorageOrchestrator()
    ): GlobalMeshService {
        if (!GlobalMeshService.instance) {
            GlobalMeshService.instance = new GlobalMeshService(keyManager, storageManager);
        }
        return GlobalMeshService.instance;
    }

    private loadPolicies() {
        const gdprPolicy: DataPlacementPolicy = {
            policyId: 'GDPR-MIN-CONFIDENTIAL',
            geoZoneRequired: GeoZone.EU_GDPR,
            sensitivityLevelMinimum: DataSensitivityLevel.Confidential,
            requiredStorageTags: { region: 'eu-west-1', redundancy: 'high' },
            requiredKeyServiceTags: { provider: 'AZURE_KEYVAULT', fips: '140-2' },
            keyRotationRequired: true,
            auditBlockchainNotary: true,
        };
        const citiInternalPolicy: DataPlacementPolicy = {
            policyId: 'CITI-INTERNAL-SECRET',
            geoZoneRequired: GeoZone.CITI_INTERNAL,
            sensitivityLevelMinimum: DataSensitivityLevel.Secret,
            requiredStorageTags: { region: 'us-internal', redundancy: 'extreme' },
            requiredKeyServiceTags: { provider: 'THALES_HSM', fips: '140-3' },
            keyRotationRequired: true,
            auditBlockchainNotary: true,
        };
        this.placementPolicies.set(gdprPolicy.policyId, gdprPolicy);
        this.placementPolicies.set(citiInternalPolicy.policyId, citiInternalPolicy);
    }

    /**
     * @method enforceEgressControl
     * Zero-Trust Data Access check.
     */
    private enforceEgressControl(dataGeoZone: GeoZone, accessContext: DataPathContext): void {
        if (accessContext.tenantId !== 'CITI_DEMO_BUSINESS') {
             // Example tenant isolation
            throw new Error(`TENANT_ISOLATION_VIOLATION: Access denied.`);
        }

        if (dataGeoZone !== accessContext.requestedGeoZone) {
            GLOBAL_MESH_LOGGER.warn(`Cross-border access attempt detected. Data Zone: ${dataGeoZone}, Request Zone: ${accessContext.requestedGeoZone}`);
            if (dataGeoZone === GeoZone.EU_GDPR && accessContext.requestedGeoZone !== GeoZone.EU_GDPR) {
                if (accessContext.accessRole !== 'COMPLIANCE_OFFICER') {
                    throw new Error(`GEO_RESTRICTION_VIOLATION: Data from ${dataGeoZone} cannot be accessed outside the zone by role ${accessContext.accessRole}.`);
                }
            }
        }
        GLOBAL_MESH_LOGGER.info(`Egress control passed for data in ${dataGeoZone}.`);
    }

    /**
     * @method encryptAndStore
     * Primary entry point for securing and placing data (Ingress).
     * @param plaintext The raw data to be secured.
     * @param policyId The ID of the DataPlacementPolicy to apply.
     * @param context The cryptographic context (tenant, application, user).
     * @returns A promise resolving to the storage path URI
     */
    public async encryptAndStore(
        plaintext: string | ArrayBuffer,
        policyId: string,
        context: CryptographicContext,
    ): Promise<string> {
        const policy = this.placementPolicies.get(policyId);
        if (!policy) {
            throw new Error(`POLICY_NOT_FOUND: Policy ID ${policyId} is not defined.`);
        }

        GLOBAL_MESH_LOGGER.log(`[INGRESS] Starting orchestration for policy: ${policyId}`);

        // 1. Key Orchestration: Generate local Data Key (DK) and wrap it using the Geo-compliant KMS/HSM
        const localDataKey = await this.simulateGenerateLocalDataKey();
        const { keyId, wrappedKey, keyServiceId } = await this.keyManager.generateAndWrapKey(policy, context);
        (localDataKey as any).keyId = keyId;

        // 2. Encryption (Local)
        const plaintextBuffer = typeof plaintext === 'string' ? new TextEncoder().encode(plaintext) : plaintext;
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const aad = new TextEncoder().encode(JSON.stringify({ tenant: context.tenantId, policy: policyId, zone: policy.geoZoneRequired }));

        const ciphertext = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv, additionalData: aad },
            localDataKey,
            plaintextBuffer
        );

        const envelope: EncryptedDataEnvelope = {
            version: 'AegisGuard-Mesh-V1',
            keyId: keyId,
            algorithm: 'AES-GCM',
            iv: Buffer.from(iv).toString('base64'),
            aad: Buffer.from(aad).toString('base64'),
            ciphertext: Buffer.from(ciphertext).toString('base64'),
        };

        // 3. Storage Orchestration: Select compliant backend
        const storageConfig = this.storageManager.selectStorageBackend(policy);
        if (storageConfig.geoZone !== policy.geoZoneRequired) {
            throw new Error(`STORAGE_POLICY_MISMATCH: Selected storage zone ${storageConfig.geoZone} violates required policy zone ${policy.geoZoneRequired}.`);
        }

        // 4. Store Data
        const blobId = `${context.tenantId}/${policyId}/${context.applicationId}/${Date.now()}`;
        const storagePath = await this.storageManager.storeData(blobId, envelope, storageConfig);

        // 5. Audit (Highly crucial step, simulated by simple log here)
        GLOBAL_MESH_LOGGER.log(`[AUDIT] Data secured and stored. Key ${keyId} placed in ${keyServiceId}. Data placed in ${storagePath}.`);

        return storagePath;
    }

    /**
     * @method retrieveAndDecrypt
     * Primary entry point for retrieving and decrypting data (Egress).
     * @param storagePath The URI path to the encrypted data blob.
     * @param dataPathContext Contextual data about the access request (source, role, etc.).
     * @returns A promise resolving to the decrypted plaintext string.
     */
    public async retrieveAndDecrypt(
        storagePath: string,
        dataPathContext: DataPathContext,
    ): Promise<string> {
        GLOBAL_MESH_LOGGER.log(`[EGRESS] Starting retrieval orchestration for path: ${storagePath}`);

        const policyId = this.simulateExtractPolicyId(storagePath);
        const policy = this.placementPolicies.get(policyId);
        if (!policy) throw new Error(`POLICY_NOT_FOUND: Cannot infer policy from storage path.`);

        const mockStorageConfig = this.storageManager.selectStorageBackend(policy);
        const dataGeoZone = mockStorageConfig.geoZone;

        // 1. Enforce Egress Control (Zero-Trust Check)
        this.enforceEgressControl(dataGeoZone, dataPathContext);

        // 2. Retrieve Encrypted Data Envelope
        const envelope = await this.storageManager.retrieveData(storagePath, mockStorageConfig);

        // 3. Key Retrieval and Unwrapping
        const keyServiceConfig = this.keyManager.getKeyServiceConfig(dataGeoZone);
        const mockWrappedKey = this.storageManager.getWrappedKey(envelope.keyId);

        if (!mockWrappedKey) {
             throw new Error(`KEY_MATERIAL_MISSING: Wrapped key material not found for key ID ${envelope.keyId}.`);
        }

        const dataKey = await this.keyManager.unwrapAndGetKey(
            envelope.keyId,
            mockWrappedKey,
            keyServiceConfig.id,
            dataPathContext as CryptographicContext
        );

        // 4. Decrypt the Data
        const iv = Buffer.from(envelope.iv, 'base64');
        const ciphertext = Buffer.from(envelope.ciphertext, 'base64');
        const aad = Buffer.from(envelope.aad || '', 'base64');

        try {
             const decryptedBuffer = await crypto.subtle.decrypt(
                { name: 'AES-GCM', iv, additionalData: aad },
                dataKey,
                ciphertext
            );
            const plaintext = new TextDecoder().decode(decryptedBuffer);

            GLOBAL_MESH_LOGGER.log(`[AUDIT] Data retrieved and decrypted successfully. Key ${envelope.keyId} accessed from ${keyServiceConfig.id}.`);
            return plaintext;
        } catch (e) {
            GLOBAL_MESH_LOGGER.error(`Decryption failed (AEAD check failure or invalid key): ${e}`);
            throw new Error('DATA_INTEGRITY_OR_KEY_ERROR: Failed to decrypt data. Possible tampering or key mismatch.');
        }
    }

    // --- Utility Methods ---

    private simulateExtractPolicyId(storagePath: string): string {
        const parts = storagePath.split('/');
        // Assuming path format is: [endpoint]/[tenantId]/[policyId]/[appId]/[timestamp]
        if (parts.length > 3) {
            return parts[parts.length - 3];
        }
        return 'GDPR-MIN-CONFIDENTIAL'; // Default fallback
    }

    private async simulateGenerateLocalDataKey(): Promise<CryptoKey> {
        const usages = ['encrypt', 'decrypt', 'wrapKey', 'unwrapKey'];
        const key = await crypto.subtle.generateKey(
            { name: 'AES-GCM', length: 256 },
            true,
            usages as KeyUsage['usages']
        );
        return key;
    }

    public getPlacementPolicy(policyId: string): DataPlacementPolicy | undefined {
        return this.placementPolicies.get(policyId);
    }
}

export const globalMeshService = GlobalMeshService.getInstance();
