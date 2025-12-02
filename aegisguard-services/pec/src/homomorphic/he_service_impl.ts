// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the backend implementation of the Homomorphic Encryption Service
 * for AegisGuard™ Pro, delegating operations to a specific Privacy Enhancing Computation (PEC) library adapter.
 * It serves as the primary entry point for utilizing homomorphic encryption functionalities
 * within the AegisGuard™ ecosystem, ensuring secure data analytics and computations
 * on encrypted data.
 *
 * This service leverages the foundational cryptographic components and external service adapters
 * defined within the AegisGuard™ Security Suite's core cryptographic engine.
 */

// Import necessary components from the core cryptographic engine
import {
    HomomorphicEncryptionService,
    homomorphicEncryptionService, // The already instantiated singleton
    CryptographicContext,
    CryptoKey,
    CryptoOperationType,
    aegisGuardLogger,
    PrivacyEnhancingComputationAdapter, // Used internally by HomomorphicEncryptionService
} from '../../../core_crypto'; // Adjust path based on actual project structure

// Re-export the singleton instance of the HomomorphicEncryptionService as the concrete implementation.
// This ensures that all modules requiring HE capabilities utilize the centralized,
// policy-enforced, and audited service.
export const heServiceImpl = homomorphicEncryptionService;

// Any additional interfaces or types specific to the *implementation details* of HE,
// not already declared in core_crypto.ts (e.g., specific HE scheme parameters
// or result structures that are not general `any` types), would be defined here.
//
// For example, if a specific HE library required a detailed parameter object:
// export interface CKKSParameters {
//     polynomialDegree: number;
//     coefficientModulusBits: number[];
//     scaleBits: number;
//     securityLevel?: '128' | '192' | '256';
// }
// However, based on the provided core_crypto.ts, the existing `HomomorphicEncryptionService`
// already handles `heSchemeParams: any` for flexibility, implying that core already
// provides the necessary abstractions. Thus, a simple re-export is sufficient.

// This file primarily serves as a clear, dedicated module for the HE implementation,
// encapsulating its specific details while exposing the uniform service interface.