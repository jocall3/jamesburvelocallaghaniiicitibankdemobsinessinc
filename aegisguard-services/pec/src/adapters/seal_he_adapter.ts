// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @file This file is a concrete adapter for integrating with the Microsoft SEAL homomorphic encryption library.
 * It provides a standardized interface for performing homomorphic encryption operations within
 * the AegisGuard™ Pro platform, enabling privacy-preserving computations on encrypted data.
 *
 * Intellectual Property Statement:
 * This software contains proprietary and confidential information of Citibank Demo Business Inc.
 * and its affiliates. It is protected by national and international intellectual property laws,
 * including patent, copyright, and trade secret laws. The architecture, algorithms,
 * system integrations, and methodologies described herein, particularly the seamless integration
 * of advanced cryptographic libraries like Microsoft SEAL via a standardized adapter interface
 * for efficient, secure, and performant homomorphic operations, constitute valuable
 * intellectual property. Unauthorized reproduction, distribution, or reverse engineering of this
 * software, or any portion thereof, is strictly prohibited and may result in severe civil and
 * criminal penalties.
 *
 * Commercial Value Proposition:
 * The SEALHEAdapter is a critical component for AegisGuard™ Pro's Privacy Enhancing Computation
 * (PEC) module. It allows customers to:
 * 1.  **Perform analytics on encrypted data:** Enabling secure collaboration and outsourced computation
 *     without exposing sensitive plaintext to cloud providers or third parties.
 * 2.  **Ensure regulatory compliance:** Facilitating data utility while adhering to strict privacy
 *     regulations (GDPR, HIPAA) that restrict direct access to PII.
 * 3.  **Future-proof data processing:** Providing a pathway for advanced data science and machine learning
 *     models to operate directly on encrypted datasets, opening new possibilities for secure AI.
 * 4.  **Maintain data sovereignty:** Keeping control over decryption keys, ensuring that data remains
 *     confidential even when processed by external services.
 *
 * This adapter is designed to be pluggable, allowing AegisGuard™ Pro to support various Homomorphic
 * Encryption schemes and libraries, ensuring cryptographic agility and vendor independence.
 */

import {
    BaseExternalServiceAdapter,
    ExternalServiceResponse,
    CryptographicContext,
    ExternalServiceType,
    aegisGuardLogger,
    CryptographicKeyError,
    InvalidArgumentError,
} from '../../../../crypto-engine'; // Adjust path as necessary to crypto-engine.ts

// --- Mock Microsoft SEAL WASM Bindings for Demonstration ---
// In a real implementation, this would involve actual WASM bindings to the Microsoft SEAL library.
// For example, a `seal_wasm_bindings` library would be imported.
// We'll mock the essential functions needed for HE operations.

interface SealEncryptionParameters {
    scheme: 'BFV' | 'CKKS';
    polyModDegree: number;
    coeffModulus: string[]; // Represents a large number for coefficient modulus
    scale?: number; // For CKKS
}

interface SealContext {
    id: string;
    params: SealEncryptionParameters;
}

interface SealPublicKey {
    id: string;
    serialized: string;
    contextId: string;
}

interface SealSecretKey {
    id: string;
    serialized: string;
    contextId: string;
}

interface SealCiphertext {
    id: string;
    serialized: string;
    contextId: string;
}

interface MockSealWASM {
    // Basic context and parameter management
    createEncryptionParameters(scheme: 'BFV' | 'CKKS', polyModDegree: number, securityLevel: string, scale?: number): Promise<SealEncryptionParameters>;
    createContext(params: SealEncryptionParameters): Promise<SealContext>;

    // Key generation
    generateKeys(contextId: string): Promise<{ publicKey: SealPublicKey, secretKey: SealSecretKey }>;

    // Encoding/Decoding (simplified)
    encode(contextId: string, plaintext: number | number[] | bigint | bigint[], encoderType: 'integer' | 'polynomial' | 'CKKS'): Promise<string>;
    decode(contextId: string, encodedValue: string, encoderType: 'integer' | 'polynomial' | 'CKKS'): Promise<number[] | bigint[]>;

    // Encryption/Decryption
    encrypt(publicKeyId: string, plaintext: string | number | number[]): Promise<SealCiphertext>;
    decrypt(secretKeyId: string, ciphertextId: string): Promise<number[] | bigint[]>;

    // Homomorphic Operations
    add(contextId: string, ciphertext1Id: string, ciphertext2Id: string): Promise<SealCiphertext>;
    sub(contextId: string, ciphertext1Id: string, ciphertext2Id: string): Promise<SealCiphertext>;
    multiply(contextId: string, ciphertext1Id: string, ciphertext2Id: string, relinKeyId?: string): Promise<SealCiphertext>;
    square(contextId: string, ciphertextId: string, relinKeyId?: string): Promise<SealCiphertext>;
    // Other operations like dot product, rotate, etc.

    // Relinearization and Rescaling (CKKS specific, or BFV for noise management)
    relinearize(contextId: string, ciphertextId: string, relinKeyId: string): Promise<SealCiphertext>;
    rescale(contextId: string, ciphertextId: string): Promise<SealCiphertext>; // For CKKS
}

// Global mock instance for SEAL WASM
const mockSealWASM: MockSealWASM = {
    async createEncryptionParameters(scheme, polyModDegree, securityLevel, scale) {
        aegisGuardLogger.debug(`[MockSEAL] Creating ${scheme} params: polyModDegree=${polyModDegree}, security=${securityLevel}`);
        return {
            scheme,
            polyModDegree,
            coeffModulus: scheme === 'CKKS' ? ['CMOD_30_30_30'] : ['CMOD_40_40_40'], // Simplified mock
            scale: scheme === 'CKKS' ? (scale || Math.pow(2, 40)) : undefined,
        };
    },
    async createContext(params) {
        const contextId = `seal-ctx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        aegisGuardLogger.debug(`[MockSEAL] Creating context: ${contextId}`);
        return { id: contextId, params };
    },
    async generateKeys(contextId) {
        const keyIdPrefix = `seal-key-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        aegisGuardLogger.debug(`[MockSEAL] Generating keys for context: ${contextId}`);
        return {
            publicKey: { id: `${keyIdPrefix}-pub`, serialized: 'MOCK_SERIALIZED_PUB_KEY', contextId },
            secretKey: { id: `${keyIdPrefix}-sec`, serialized: 'MOCK_SERIALIZED_SEC_KEY', contextId },
        };
    },
    async encode(contextId, plaintext, encoderType) {
        aegisGuardLogger.debug(`[MockSEAL] Encoding plaintext for context ${contextId}, type ${encoderType}`);
        return `ENCODED_${encoderType}_${JSON.stringify(plaintext)}`;
    },
    async decode(contextId, encodedValue, encoderType) {
        aegisGuardLogger.debug(`[MockSEAL] Decoding value for context ${contextId}, type ${encoderType}`);
        const match = encodedValue.match(/ENCODED_.*?_(.*)/);
        if (match && match[1]) {
            return JSON.parse(match[1]);
        }
        return [0]; // Default mock return
    },
    async encrypt(publicKeyId, plaintext) {
        const ciphertextId = `seal-ct-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        aegisGuardLogger.debug(`[MockSEAL] Encrypting with pubKey ${publicKeyId}`);
        // Simulate a ciphertext structure that might include the original value for mock decryption
        return { id: ciphertextId, serialized: `CIPHERTEXT_${publicKeyId}_${JSON.stringify(plaintext)}`, contextId: 'MOCK_CONTEXT_ID' };
    },
    async decrypt(secretKeyId, ciphertextId) {
        aegisGuardLogger.debug(`[MockSEAL] Decrypting with secKey ${secretKeyId}`);
        const match = ciphertextId.match(/CIPHERTEXT_.*?_(.*)/);
        if (match && match[1]) {
            return JSON.parse(match[1]);
        }
        return [0]; // Default mock return
    },
    async add(contextId, ciphertext1Id, ciphertext2Id) {
        aegisGuardLogger.debug(`[MockSEAL] Adding ciphertexts for context ${contextId}`);
        return { id: `seal-ct-add-${Date.now()}`, serialized: `ADD_RESULT(${ciphertext1Id},${ciphertext2Id})`, contextId };
    },
    async sub(contextId, ciphertext1Id, ciphertext2Id) {
        aegisGuardLogger.debug(`[MockSEAL] Subtracting ciphertexts for context ${contextId}`);
        return { id: `seal-ct-sub-${Date.now()}`, serialized: `SUB_RESULT(${ciphertext1Id},${ciphertext2Id})`, contextId };
    },
    async multiply(contextId, ciphertext1Id, ciphertext2Id, relinKeyId) {
        aegisGuardLogger.debug(`[MockSEAL] Multiplying ciphertexts for context ${contextId}`);
        return { id: `seal-ct-mul-${Date.now()}`, serialized: `MUL_RESULT(${ciphertext1Id},${ciphertext2Id})`, contextId };
    },
    async square(contextId, ciphertextId, relinKeyId) {
        aegisGuardLogger.debug(`[MockSEAL] Squaring ciphertext for context ${contextId}`);
        return { id: `seal-ct-sq-${Date.now()}`, serialized: `SQ_RESULT(${ciphertextId})`, contextId };
    },
    async relinearize(contextId, ciphertextId, relinKeyId) {
        aegisGuardLogger.debug(`[MockSEAL] Relinearizing ciphertext for context ${contextId}`);
        return { id: `seal-ct-relin-${Date.now()}`, serialized: `RELIN_RESULT(${ciphertextId})`, contextId };
    },
    async rescale(contextId, ciphertextId) {
        aegisGuardLogger.debug(`[MockSEAL] Rescaling ciphertext for context ${contextId}`);
        return { id: `seal-ct-rescale-${Date.now()}`, serialized: `RESCALE_RESULT(${ciphertextId})`, contextId };
    },
};

// --- SEAL Homomorphic Encryption Adapter ---

/**
 * @interface SealEncryptionContext
 * Represents the configured SEAL context, including encryption parameters.
 */
export interface SealEncryptionContext {
    contextId: string;
    params: SealEncryptionParameters;
    // Potentially store other initializers like encoder, evaluator, etc.
}

/**
 * @interface SealKeyPair
 * Represents a public/secret key pair specifically for SEAL HE.
 */
export interface SealKeyPair {
    publicKey: SealPublicKey;
    secretKey: SealSecretKey;
    contextId: string;
}

/**
 * @class SEALHEAdapter
 * @description Adapts Microsoft SEAL library operations for Homomorphic Encryption.
 * This class translates abstract HE requests into concrete SEAL API calls.
 * It manages SEAL's complex memory and object lifecycles (mocked here).
 */
export class SEALHEAdapter extends BaseExternalServiceAdapter {
    private static instance: SEALHEAdapter;
    private sealWASM: MockSealWASM;

    // In a real scenario, these would map context IDs to actual SEAL C++ context objects
    // managed by the WASM bindings. For mock, we just track the ID.
    private activeSealContexts: Map<string, SealEncryptionContext> = new Map();
    private activeSealPublicKeys: Map<string, SealPublicKey> = new Map();
    private activeSealSecretKeys: Map<string, SealSecretKey> = new Map();
    private activeSealCiphertexts: Map<string, SealCiphertext> = new Map();

    private constructor() {
        super(ExternalServiceType.PrivacyEnhancingComputation, 'SEAL_Homomorphic_Encryption');
        this.sealWASM = mockSealWASM; // Initialize with mock bindings
        aegisGuardLogger.info('SEALHEAdapter initialized, ready for Homomorphic Encryption operations.');
    }

    public static getInstance(): SEALHEAdapter {
        if (!SEALHEAdapter.instance) {
            SEALHEAdapter.instance = new SEALHEAdapter();
        }
        return SEALHEAdapter.instance;
    }

    /**
     * @method initializeSealContext
     * Initializes a new SEAL encryption context with specified parameters. This is a foundational step
     * for any HE operations.
     * @param scheme The HE scheme to use ('BFV' or 'CKKS').
     * @param polyModDegree Polynomial modulus degree, e.g., 2048, 4096, 8192, 16384, 32768.
     * @param securityLevel Security level, e.g., '128bit'.
     * @param scale For CKKS, the initial scale for plaintext encoding.
     * @param context Cryptographic context for auditing.
     * @returns A promise resolving to the initialized SealEncryptionContext.
     * @throws {InvalidArgumentError} If parameters are invalid.
     */
    public async initializeSealContext(
        scheme: 'BFV' | 'CKKS',
        polyModDegree: number,
        securityLevel: string, // Simplified, could be specific params
        scale?: number, // Relevant for CKKS
        context?: CryptographicContext
    ): Promise<SealEncryptionContext> {
        this.logRequest('initializeSealContext', { scheme, polyModDegree, securityLevel, scale }, context);
        if (!scheme || !polyModDegree || polyModDegree <= 0) {
            throw new InvalidArgumentError('Invalid scheme or polynomial modulus degree.', 'scheme/polyModDegree');
        }

        try {
            const encryptionParams = await this.sealWASM.createEncryptionParameters(scheme, polyModDegree, securityLevel, scale);
            const sealContext = await this.sealWASM.createContext(encryptionParams);
            const fullContext: SealEncryptionContext = {
                contextId: sealContext.id,
                params: encryptionParams,
            };
            this.activeSealContexts.set(sealContext.id, fullContext);
            aegisGuardLogger.audit(`SEAL HE context initialized: ${sealContext.id}`, ExternalServiceType.PrivacyEnhancingComputation, { contextId: sealContext.id, scheme, polyModDegree, securityLevel, context });
            return fullContext;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_INIT_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'initializeSealContext', context);
            throw error; // Re-throw handled error
        }
    }

    /**
     * @method generateKeyPair
     * Generates a new public/secret key pair for a given SEAL encryption context.
     * These keys are fundamental for encrypting and decrypting data.
     * @param sealContextId The ID of the initialized SEAL context.
     * @param context Cryptographic context for auditing.
     * @returns A promise resolving to the generated SealKeyPair.
     * @throws {CryptographicKeyError} If key generation fails or context is invalid.
     */
    public async generateKeyPair(sealContextId: string, context?: CryptographicContext): Promise<SealKeyPair> {
        this.logRequest('generateKeyPair', { sealContextId }, context);
        if (!this.activeSealContexts.has(sealContextId)) {
            throw new CryptographicKeyError(`SEAL context '${sealContextId}' not found. Initialize context first.`, undefined, 'SEAL_CONTEXT_NOT_FOUND');
        }

        try {
            const { publicKey, secretKey } = await this.sealWASM.generateKeys(sealContextId);
            this.activeSealPublicKeys.set(publicKey.id, publicKey);
            this.activeSealSecretKeys.set(secretKey.id, secretKey);

            const keyPair: SealKeyPair = { publicKey, secretKey, contextId: sealContextId };
            aegisGuardLogger.audit(`SEAL HE key pair generated for context ${sealContextId}.`, ExternalServiceType.PrivacyEnhancingComputation, { publicKeyId: publicKey.id, secretKeyId: secretKey.id, contextId: sealContextId, context });
            return keyPair;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_KEY_GEN_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'generateKeyPair', context);
            throw error;
        }
    }

    /**
     * @method encrypt
     * Encrypts plaintext data using the specified SEAL public key.
     * @param publicKeyId The ID of the SEAL public key.
     * @param plaintext The numerical data to encrypt (number or array of numbers).
     * @param encoderType The type of encoder to use ('integer', 'CKKS').
     * @param context Cryptographic context.
     * @returns A promise resolving to the encrypted SealCiphertext.
     * @throws {CryptographicKeyError} If public key or context is invalid.
     * @throws {InvalidArgumentError} If plaintext is invalid.
     */
    public async encrypt(
        publicKeyId: string,
        plaintext: number | number[] | bigint | bigint[],
        encoderType: 'integer' | 'polynomial' | 'CKKS',
        context?: CryptographicContext
    ): Promise<SealCiphertext> {
        this.logRequest('encrypt', { publicKeyId, plaintext: '***REDACTED***' }, context);
        const publicKey = this.activeSealPublicKeys.get(publicKeyId);
        if (!publicKey) {
            throw new CryptographicKeyError(`SEAL public key '${publicKeyId}' not found.`, publicKeyId, 'SEAL_PUB_KEY_NOT_FOUND');
        }
        if (plaintext === undefined || plaintext === null) {
            throw new InvalidArgumentError('Plaintext cannot be null or undefined.', 'plaintext');
        }

        try {
            const encodedPlaintext = await this.sealWASM.encode(publicKey.contextId, plaintext, encoderType);
            const ciphertext = await this.sealWASM.encrypt(publicKey.id, encodedPlaintext);
            this.activeSealCiphertexts.set(ciphertext.id, ciphertext);
            aegisGuardLogger.audit(`Data encrypted using SEAL public key: ${publicKeyId}`, ExternalServiceType.PrivacyEnhancingComputation, { publicKeyId, ciphertextId: ciphertext.id, context });
            return ciphertext;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_ENCRYPT_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'encrypt', context);
            throw error;
        }
    }

    /**
     * @method decrypt
     * Decrypts ciphertext data using the specified SEAL secret key.
     * @param secretKeyId The ID of the SEAL secret key.
     * @param ciphertextId The ID of the SealCiphertext to decrypt.
     * @param encoderType The type of encoder to use for decoding ('integer', 'CKKS').
     * @param context Cryptographic context.
     * @returns A promise resolving to the decrypted plaintext (array of numbers/bigints).
     * @throws {CryptographicKeyError} If secret key or ciphertext is invalid.
     */
    public async decrypt(
        secretKeyId: string,
        ciphertextId: string,
        encoderType: 'integer' | 'polynomial' | 'CKKS',
        context?: CryptographicContext
    ): Promise<number[] | bigint[]> {
        this.logRequest('decrypt', { secretKeyId, ciphertextId }, context);
        const secretKey = this.activeSealSecretKeys.get(secretKeyId);
        if (!secretKey) {
            throw new CryptographicKeyError(`SEAL secret key '${secretKeyId}' not found.`, secretKeyId, 'SEAL_SEC_KEY_NOT_FOUND');
        }
        const ciphertext = this.activeSealCiphertexts.get(ciphertextId);
        if (!ciphertext) {
            throw new CryptographicKeyError(`SEAL ciphertext '${ciphertextId}' not found.`, ciphertextId, 'SEAL_CIPHERTEXT_NOT_FOUND');
        }

        try {
            const decryptedEncoded = await this.sealWASM.decrypt(secretKey.id, ciphertext.serialized); // Mocked: assumes serialized ciphertext has the original value
            const plaintext = await this.sealWASM.decode(secretKey.contextId, decryptedEncoded.toString(), encoderType); // Convert to string for mock decode
            aegisGuardLogger.audit(`Data decrypted using SEAL secret key: ${secretKeyId}`, ExternalServiceType.PrivacyEnhancingComputation, { secretKeyId, ciphertextId, context });
            return plaintext;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_DECRYPT_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'decrypt', context);
            throw error;
        }
    }

    /**
     * @method add
     * Performs homomorphic addition of two ciphertexts. The result is also a ciphertext.
     * @param sealContextId The ID of the SEAL context.
     * @param ciphertext1Id The ID of the first ciphertext.
     * @param ciphertext2Id The ID of the second ciphertext.
     * @param context Cryptographic context.
     * @returns A promise resolving to the SealCiphertext representing the sum.
     */
    public async add(sealContextId: string, ciphertext1Id: string, ciphertext2Id: string, context?: CryptographicContext): Promise<SealCiphertext> {
        this.logRequest('add', { sealContextId, ciphertext1Id, ciphertext2Id }, context);
        if (!this.activeSealContexts.has(sealContextId)) {
            throw new CryptographicKeyError(`SEAL context '${sealContextId}' not found.`, undefined, 'SEAL_CONTEXT_NOT_FOUND');
        }
        if (!this.activeSealCiphertexts.has(ciphertext1Id) || !this.activeSealCiphertexts.has(ciphertext2Id)) {
            throw new InvalidArgumentError('One or both ciphertexts not found.', 'ciphertext1Id/ciphertext2Id');
        }

        try {
            const result = await this.sealWASM.add(sealContextId, ciphertext1Id, ciphertext2Id);
            this.activeSealCiphertexts.set(result.id, result);
            aegisGuardLogger.audit(`Homomorphic addition performed. Result: ${result.id}`, ExternalServiceType.PrivacyEnhancingComputation, { sealContextId, ciphertext1Id, ciphertext2Id, resultId: result.id, context });
            return result;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_ADD_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'add', context);
            throw error;
        }
    }

    /**
     * @method multiply
     * Performs homomorphic multiplication of two ciphertexts.
     * Note: Multiplication increases the noise budget and often requires relinearization.
     * @param sealContextId The ID of the SEAL context.
     * @param ciphertext1Id The ID of the first ciphertext.
     * @param ciphertext2Id The ID of the second ciphertext.
     * @param relinKeyId (Optional) The ID of the relinearization key.
     * @param context Cryptographic context.
     * @returns A promise resolving to the SealCiphertext representing the product.
     */
    public async multiply(
        sealContextId: string,
        ciphertext1Id: string,
        ciphertext2Id: string,
        relinKeyId?: string, // Relinearization key for efficiency
        context?: CryptographicContext
    ): Promise<SealCiphertext> {
        this.logRequest('multiply', { sealContextId, ciphertext1Id, ciphertext2Id, relinKeyId }, context);
        if (!this.activeSealContexts.has(sealContextId)) {
            throw new CryptographicKeyError(`SEAL context '${sealContextId}' not found.`, undefined, 'SEAL_CONTEXT_NOT_FOUND');
        }
        if (!this.activeSealCiphertexts.has(ciphertext1Id) || !this.activeSealCiphertexts.has(ciphertext2Id)) {
            throw new InvalidArgumentError('One or both ciphertexts not found.', 'ciphertext1Id/ciphertext2Id');
        }

        try {
            const result = await this.sealWASM.multiply(sealContextId, ciphertext1Id, ciphertext2Id, relinKeyId);
            this.activeSealCiphertexts.set(result.id, result);
            aegisGuardLogger.audit(`Homomorphic multiplication performed. Result: ${result.id}`, ExternalServiceType.PrivacyEnhancingComputation, { sealContextId, ciphertext1Id, ciphertext2Id, resultId: result.id, relinKeyId, context });
            return result;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_MULTIPLY_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'multiply', context);
            throw error;
        }
    }

    /**
     * @method relinearize
     * Relinearizes a ciphertext to reduce its size after homomorphic multiplication.
     * This is crucial for maintaining performance and reducing ciphertext growth.
     * @param sealContextId The ID of the SEAL context.
     * @param ciphertextId The ID of the ciphertext to relinearize.
     * @param relinKeyId The ID of the relinearization key.
     * @param context Cryptographic context.
     * @returns A promise resolving to the relinearized SealCiphertext.
     */
    public async relinearize(sealContextId: string, ciphertextId: string, relinKeyId: string, context?: CryptographicContext): Promise<SealCiphertext> {
        this.logRequest('relinearize', { sealContextId, ciphertextId, relinKeyId }, context);
        if (!this.activeSealContexts.has(sealContextId)) {
            throw new CryptographicKeyError(`SEAL context '${sealContextId}' not found.`, undefined, 'SEAL_CONTEXT_NOT_FOUND');
        }
        if (!this.activeSealCiphertexts.has(ciphertextId)) {
            throw new InvalidArgumentError(`Ciphertext '${ciphertextId}' not found.`, 'ciphertextId');
        }
        // In a real setup, relinKeyId would also need to be validated.

        try {
            const result = await this.sealWASM.relinearize(sealContextId, ciphertextId, relinKeyId);
            this.activeSealCiphertexts.set(result.id, result);
            aegisGuardLogger.audit(`Ciphertext relinearized. Result: ${result.id}`, ExternalServiceType.PrivacyEnhancingComputation, { sealContextId, ciphertextId, resultId: result.id, context });
            return result;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_RELIN_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'relinearize', context);
            throw error;
        }
    }

    /**
     * @method rescale
     * Rescales a ciphertext to reduce the size of plaintext coefficients in CKKS scheme.
     * This is critical for managing noise growth and maintaining precision.
     * @param sealContextId The ID of the SEAL context.
     * @param ciphertextId The ID of the ciphertext to rescale.
     * @param context Cryptographic context.
     * @returns A promise resolving to the rescaled SealCiphertext.
     */
    public async rescale(sealContextId: string, ciphertextId: string, context?: CryptographicContext): Promise<SealCiphertext> {
        this.logRequest('rescale', { sealContextId, ciphertextId }, context);
        const sealContext = this.activeSealContexts.get(sealContextId);
        if (!sealContext) {
            throw new CryptographicKeyError(`SEAL context '${sealContextId}' not found.`, undefined, 'SEAL_CONTEXT_NOT_FOUND');
        }
        if (sealContext.params.scheme !== 'CKKS') {
            throw new InvalidArgumentError('Rescaling is primarily for CKKS scheme.', 'scheme');
        }
        if (!this.activeSealCiphertexts.has(ciphertextId)) {
            throw new InvalidArgumentError(`Ciphertext '${ciphertextId}' not found.`, 'ciphertextId');
        }

        try {
            const result = await this.sealWASM.rescale(sealContextId, ciphertextId);
            this.activeSealCiphertexts.set(result.id, result);
            aegisGuardLogger.audit(`Ciphertext rescaled. Result: ${result.id}`, ExternalServiceType.PrivacyEnhancingComputation, { sealContextId, ciphertextId, resultId: result.id, context });
            return result;
        } catch (error) {
            this.handleResponse({ success: false, error: { code: 'SEAL_RESCALE_FAILED', message: (error as Error).message }, correlationId: 'N/A', timestamp: new Date() }, 'rescale', context);
            throw error;
        }
    }

    /**
     * @method disposeCiphertext
     * Disposes of a ciphertext from memory to free up resources.
     * In a real WASM binding, this would call `delete` on the C++ object.
     * @param ciphertextId The ID of the ciphertext to dispose.
     */
    public disposeCiphertext(ciphertextId: string): void {
        if (this.activeSealCiphertexts.delete(ciphertextId)) {
            aegisGuardLogger.debug(`Ciphertext '${ciphertextId}' disposed.`, { ciphertextId });
        } else {
            aegisGuardLogger.warn(`Attempted to dispose non-existent ciphertext: '${ciphertextId}'.`, { ciphertextId });
        }
    }

    /**
     * @method disposeKeyPair
     * Disposes of a key pair (public and secret keys) from memory.
     * @param keyPair The SealKeyPair to dispose.
     */
    public disposeKeyPair(keyPair: SealKeyPair): void {
        this.activeSealPublicKeys.delete(keyPair.publicKey.id);
        this.activeSealSecretKeys.delete(keyPair.secretKey.id);
        aegisGuardLogger.debug(`Key pair (pub: ${keyPair.publicKey.id}, sec: ${keyPair.secretKey.id}) disposed.`, { publicKeyId: keyPair.publicKey.id, secretKeyId: keyPair.secretKey.id });
    }

    /**
     * @method disposeSealContext
     * Disposes of an entire SEAL encryption context and all associated keys/ciphertexts.
     * This should be called when the context is no longer needed to prevent memory leaks.
     * @param sealContextId The ID of the SEAL context to dispose.
     */
    public disposeSealContext(sealContextId: string): void {
        this.activeSealContexts.delete(sealContextId);
        // Also dispose all keys and ciphertexts associated with this context (more complex in real impl)
        this.activeSealPublicKeys.forEach((pk, id) => { if (pk.contextId === sealContextId) this.activeSealPublicKeys.delete(id); });
        this.activeSealSecretKeys.forEach((sk, id) => { if (sk.contextId === sealContextId) this.activeSealSecretKeys.delete(id); });
        this.activeSealCiphertexts.forEach((ct, id) => { if (ct.contextId === sealContextId) this.activeSealCiphertexts.delete(id); });
        aegisGuardLogger.info(`SEAL context '${sealContextId}' and associated objects disposed.`, { sealContextId });
    }
}

// Export the singleton instance
export const sealHEAdapter = SEALHEAdapter.getInstance();