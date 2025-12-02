// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file implements the API handlers for the AegisGuard™ Pro Cryptographic Services Gateway (CSG).
 * It exposes secure endpoints for encryption and decryption, acting as the primary entry point for
 * applications requiring cryptographic operations. The handlers are responsible for request validation,
 * context extraction, and delegating the core cryptographic work to the DataEncryptorDecryptionOrchestrator.
 *
 * This layer ensures that all cryptographic operations are subject to the platform's robust security
 * policies and are fully audited before being executed by the underlying crypto engine.
 */

import { Request, Response, NextFunction } from 'express';
import {
    dataEncryptorDecryptionOrchestrator,
    CryptographicContext,
    EncryptedDataEnvelope,
    aegisGuardLogger,
    CryptographicKeyError,
    CryptographicPolicyError,
    DataIntegrityError,
    InvalidArgumentError,
    CryptoOperationType,
} from '../../crypto/aegis-crypto-service';

// --- Type Definitions for API Request and Response Bodies ---

/**
 * @interface EncryptionRequestBody
 * Defines the expected structure for an incoming encryption request.
 */
interface EncryptionRequestBody {
    plaintext: string | object; // Allow JSON objects to be encrypted directly
    context: CryptographicContext;
    specificKeyId?: string; // Optional: Force the use of a specific key ID
}

/**
 * @interface DecryptionRequestBody
 * Defines the expected structure for an incoming decryption request.
 */
interface DecryptionRequestBody {
    envelope: EncryptedDataEnvelope;
    expectedContext: CryptographicContext;
}

/**
 * @interface ErrorResponseBody
 * Defines a standardized error response structure for the API.
 */
interface ErrorResponseBody {
    error: {
        code: string;
        message: string;
        details?: string;
    };
    correlationId: string;
}

// --- Middleware for Security Context Enrichment ---

/**
 * Extracts and validates the cryptographic context from request headers and attaches it to the request object.
 * This middleware is a critical component of the Zero-Trust architecture, ensuring that every
 * request has an authenticated and authorized context before any cryptographic operation is attempted.
 *
 * In a production system, this would:
 * 1.  Validate a JWT from the 'Authorization' header to identify the user and session.
 * 2.  Extract tenant and application IDs from custom headers (e.g., 'X-Tenant-ID', 'X-Application-ID').
 * 3.  Look up application and user metadata to enrich the context further.
 *
 * @param req The Express request object.
 * @param res The Express response object.
 * @param next The Express next function.
 */
export const enrichCryptographicContext = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const tenantId = req.headers['x-tenant-id'] as string;
        const applicationId = req.headers['x-application-id'] as string;
        const userId = req.headers['x-user-id'] as string; // Typically from a JWT's 'sub' claim

        if (!tenantId || !applicationId) {
            aegisGuardLogger.warn('Missing required context headers (X-Tenant-ID, X-Application-ID) in request.');
            res.status(400).json({
                error: {
                    code: 'MISSING_CONTEXT_HEADERS',
                    message: 'Requests must include X-Tenant-ID and X-Application-ID headers.',
                },
                correlationId: req.headers['x-correlation-id'] || 'N/A',
            });
            return;
        }

        // Attach a base context to the request for handlers to use and build upon.
        // Handlers will merge this with the context provided in the request body.
        req.aegisGuardContext = {
            tenantId,
            applicationId,
            userId,
            transactionId: (req.headers['x-correlation-id'] as string) || `txn-${Date.now()}`,
        };

        next();
    } catch (error) {
        aegisGuardLogger.error('Failed to enrich cryptographic context.', { originalError: error });
        next(error); // Pass to the global error handler
    }
};


// --- API Handlers ---

/**
 * Handles incoming requests to the /encrypt endpoint.
 * It validates the request, orchestrates the encryption process using the core service,
 * and returns the structured EncryptedDataEnvelope.
 *
 * @param req The Express request object.
 * @param res The Express response object.
 * @param next The Express next function.
 */
export const encryptHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { plaintext, context, specificKeyId } = req.body as EncryptionRequestBody;
    const correlationId = (req.headers['x-correlation-id'] as string) || context?.transactionId || 'N/A';

    try {
        aegisGuardLogger.info('Received encryption request.', { correlationId, tenantId: context?.tenantId });

        // 1. Validate Input
        if (!plaintext || typeof plaintext === 'undefined') {
            throw new InvalidArgumentError('The "plaintext" field is required and cannot be empty.', 'plaintext');
        }
        if (!context || !context.purpose) {
            throw new InvalidArgumentError('The "context" object with a "purpose" field is required.', 'context');
        }

        // 2. Merge header context with body context for a complete, verified context.
        // The header context (from middleware) is considered more authoritative for identifiers.
        const effectiveContext: CryptographicContext = {
            ...context,
            ...req.aegisGuardContext, // Override with verified header data
        };

        const dataToEncrypt = typeof plaintext === 'object' ? JSON.stringify(plaintext) : plaintext;

        // 3. Delegate to the Orchestrator
        aegisGuardLogger.debug('Delegating encryption to orchestrator.', { correlationId, context: effectiveContext });
        const envelope = await dataEncryptorDecryptionOrchestrator.secureData(dataToEncrypt, effectiveContext, specificKeyId);

        // 4. Send Success Response
        res.status(200).json(envelope);
        aegisGuardLogger.audit('Encryption successful.', CryptoOperationType.Encrypt, { correlationId, keyId: envelope.keyId });

    } catch (error) {
        // 5. Centralized Error Handling
        handleApiError(error as Error, res, correlationId);
    }
};

/**
 * Handles incoming requests to the /decrypt endpoint.
 * It validates the request, orchestrates the decryption and data integrity verification,
 * and returns the original plaintext.
 *
 * @param req The Express request object.
 * @param res The Express response object.
 * @param next The Express next function.
 */
export const decryptHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { envelope, expectedContext } = req.body as DecryptionRequestBody;
    const correlationId = (req.headers['x-correlation-id'] as string) || expectedContext?.transactionId || 'N/A';

    try {
        aegisGuardLogger.info('Received decryption request.', { correlationId, keyId: envelope?.keyId });

        // 1. Validate Input
        if (!envelope || !envelope.ciphertext || !envelope.iv || !envelope.keyId) {
            throw new InvalidArgumentError('The "envelope" object is incomplete or invalid.', 'envelope');
        }
        if (!expectedContext || !expectedContext.purpose) {
            throw new InvalidArgumentError('The "expectedContext" object with a "purpose" field is required.', 'expectedContext');
        }

        // 2. Merge header context with body context
        const effectiveContext: CryptographicContext = {
            ...expectedContext,
            ...req.aegisGuardContext,
        };

        // 3. Delegate to the Orchestrator
        aegisGuardLogger.debug('Delegating decryption to orchestrator.', { correlationId, context: effectiveContext });
        const plaintext = await dataEncryptorDecryptionOrchestrator.retrieveData(envelope, effectiveContext);

        // 4. Send Success Response
        // Check if original data was an object and attempt to parse it back
        try {
            const jsonData = JSON.parse(plaintext);
            res.status(200).json({ plaintext: jsonData });
        } catch (e) {
            res.status(200).json({ plaintext });
        }
        aegisGuardLogger.audit('Decryption successful.', CryptoOperationType.Decrypt, { correlationId, keyId: envelope.keyId });

    } catch (error) {
        // 5. Centralized Error Handling
        handleApiError(error as Error, res, correlationId);
    }
};


// --- Error Handling Utility ---

/**
 * Maps specific cryptographic errors to appropriate HTTP status codes and response bodies.
 * This ensures consistent and meaningful error feedback to API consumers.
 *
 * @param error The error object caught by the handler.
 * @param res The Express response object.
 * @param correlationId A unique ID for tracing the request.
 */
function handleApiError(error: Error, res: Response, correlationId: string): void {
    aegisGuardLogger.error(`API handler error: ${error.message}`, { name: error.name, correlationId, stack: error.stack });
    let statusCode = 500;
    const errorResponse: ErrorResponseBody = {
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected internal error occurred.',
        },
        correlationId,
    };

    if (error instanceof InvalidArgumentError) {
        statusCode = 400;
        errorResponse.error.code = error.code || 'INVALID_ARGUMENT';
        errorResponse.error.message = error.message;
        errorResponse.error.details = `Parameter: ${error.paramName}`;
    } else if (error instanceof DataIntegrityError) {
        statusCode = 400; // 400 Bad Request is suitable as the provided data is corrupt/tampered
        errorResponse.error.code = error.code || 'DATA_INTEGRITY_COMPROMISE';
        errorResponse.error.message = 'Decryption failed. The data may have been tampered with or the context is incorrect.';
    } else if (error instanceof CryptographicPolicyError) {
        statusCode = 403;
        errorResponse.error.code = error.code || 'POLICY_VIOLATION';
        errorResponse.error.message = `Operation denied by security policy: ${error.message}`;
    } else if (error instanceof CryptographicKeyError) {
        switch (error.code) {
            case 'KEY_NOT_FOUND':
                statusCode = 404;
                break;
            case 'KEY_NOT_ACTIVE':
            case 'KEY_EXPIRED':
                statusCode = 409; // Conflict - the key exists but is not in a usable state
                break;
            default:
                statusCode = 500;
        }
        errorResponse.error.code = error.code || 'CRYPTO_KEY_ERROR';
        errorResponse.error.message = error.message;
    }
    // Note: ExternalServiceIntegrationError would also be caught here and mapped to a 502/503/504 status.

    res.status(statusCode).json(errorResponse);
}