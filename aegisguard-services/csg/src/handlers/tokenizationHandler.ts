// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file implements the API request handlers for all data tokenization and de-tokenization
 * operations within the AegisGuard™ Cryptographic Services Gateway (CSG). It acts as the primary
 * HTTP interface for the tokenization vault, ensuring secure, compliant, and efficient token
 * lifecycle management.
 *
 * As a core component of the AegisGuard™ Security Suite, this handler leverages the foundational
 * cryptographic engine to provide enterprise-grade tokenization services. It is designed for high
 * throughput, low latency, and seamless integration with existing enterprise applications,
 * helping organizations reduce their compliance scope (e.g., for PCI DSS) and protect sensitive
 * data elements at rest and in transit.
 *
 * Intellectual Property Statement:
 * The methodologies for adaptive tokenization, context-aware de-tokenization, and the secure
 * linkage between tokens and their encrypted data envelopes are proprietary intellectual property
 * of Citibank Demo Business Inc. Unauthorized use or replication is strictly prohibited.
 */

import {
    dataEncryptorDecryptionOrchestrator,
    CryptographicContext,
    InvalidArgumentError,
    CryptographicKeyError,
    CryptographicPolicyError,
    aegisGuardLogger,
    CryptoOperationType,
} from 'aegisguard-crypto-engine/lib/index';

// --- Type Definitions for a Generic HTTP Framework (e.g., Express, Fastify) ---

/**
 * @interface ApiRequest
 * A generic representation of an incoming HTTP request.
 */
interface ApiRequest {
    body: any;
    headers: { [key: string]: string | string[] | undefined };
    params: { [key: string]: string };
    query: { [key: string]: string | string[] };
}

/**
 * @interface ApiResponse
 * A generic representation of an outgoing HTTP response, with methods to set status and send data.
 */
interface ApiResponse {
    status(code: number): this;
    json(data: any): this;
    send(data?: any): this;
}

// --- Request and Response Body Interfaces ---

/**
 * @interface TokenizeRequest
 * Defines the expected request body for the tokenization endpoint.
 */
interface TokenizeRequest {
    sensitiveData: string;
    context: CryptographicContext;
}

/**
 * @interface DeTokenizeRequest
 * Defines the expected request body for the de-tokenization endpoint.
 */
interface DeTokenizeRequest {
    token: string;
    context: CryptographicContext;
}

/**
 * @interface ErrorResponse
 * Standardized error response format for all API handlers.
 */
interface ErrorResponse {
    error: {
        code: string;
        message: string;
        details?: any;
        transactionId?: string;
    };
}

/**
 * Validates the cryptographic context provided in API requests.
 * @param context The context object from the request body.
 * @throws {InvalidArgumentError} If the context is missing required fields.
 */
const validateContext = (context: any): void => {
    if (!context || typeof context !== 'object') {
        throw new InvalidArgumentError('Cryptographic context must be provided.', 'context');
    }
    if (!context.applicationId || typeof context.applicationId !== 'string') {
        throw new InvalidArgumentError('Context must include a valid applicationId.', 'context.applicationId');
    }
    if (!context.tenantId || typeof context.tenantId !== 'string') {
        throw new InvalidArgumentError('Context must include a valid tenantId for multi-tenancy.', 'context.tenantId');
    }
    if (!context.purpose || typeof context.purpose !== 'string') {
        throw new InvalidArgumentError('Context must include a valid purpose for the operation.', 'context.purpose');
    }
};

/**
 * Handles tokenization requests.
 * Replaces sensitive data with a non-sensitive token, securely storing the original data.
 *
 * @endpoint POST /v1/tokenize
 * @param req The incoming API request, expecting a `TokenizeRequest` body.
 * @param res The outgoing API response.
 * @returns A JSON response with the generated token or an error object.
 */
export const tokenizeHandler = async (req: ApiRequest, res: ApiResponse): Promise<void> => {
    const { sensitiveData, context } = req.body as TokenizeRequest;
    const transactionId = context?.transactionId || `txn-${Date.now()}`;

    try {
        aegisGuardLogger.info(`Tokenization request received for application: ${context?.applicationId}`, { transactionId });

        // --- Input Validation ---
        if (!sensitiveData || typeof sensitiveData !== 'string') {
            throw new InvalidArgumentError('Field "sensitiveData" must be a non-empty string.', 'sensitiveData');
        }
        validateContext(context);

        // --- Service Call ---
        const token = await dataEncryptorDecryptionOrchestrator.tokenizeData(sensitiveData, context);

        // --- Success Response ---
        aegisGuardLogger.audit('Tokenization successful.', CryptoOperationType.Tokenize, {
            tokenPrefix: token.substring(0, 10),
            applicationId: context.applicationId,
            tenantId: context.tenantId,
            transactionId,
        });

        res.status(200).json({
            token,
            message: 'Data successfully tokenized.',
            transactionId,
        });

    } catch (error: any) {
        // --- Error Handling ---
        aegisGuardLogger.error(`Tokenization request failed: ${error.message}`, { transactionId, errorName: error.name, originalError: error });

        const errorResponse: ErrorResponse = {
            error: {
                code: 'TOKENIZATION_FAILED',
                message: 'An unexpected error occurred during tokenization.',
                transactionId,
            },
        };

        if (error instanceof InvalidArgumentError) {
            errorResponse.error.code = error.code || 'INVALID_REQUEST';
            errorResponse.error.message = error.message;
            errorResponse.error.details = `Parameter: ${error.paramName}`;
            res.status(400).json(errorResponse);
        } else if (error instanceof CryptographicPolicyError) {
            errorResponse.error.code = error.code || 'POLICY_VIOLATION';
            errorResponse.error.message = `Operation denied by security policy: ${error.message}`;
            res.status(403).json(errorResponse);
        } else if (error instanceof CryptographicKeyError) {
            errorResponse.error.code = error.code || 'KEY_MANAGEMENT_ERROR';
            errorResponse.error.message = 'A key management system error prevented tokenization.';
            // Do not expose internal key details in the response.
            res.status(500).json(errorResponse);
        } else {
            res.status(500).json(errorResponse);
        }
    }
};

/**
 * Handles de-tokenization requests.
 * Retrieves and decrypts the original sensitive data associated with a given token.
 *
 * @endpoint POST /v1/detokenize
 * @param req The incoming API request, expecting a `DeTokenizeRequest` body.
 * @param res The outgoing API response.
 * @returns A JSON response with the original sensitive data or an error object.
 */
export const deTokenizeHandler = async (req: ApiRequest, res: ApiResponse): Promise<void> => {
    const { token, context } = req.body as DeTokenizeRequest;
    const transactionId = context?.transactionId || `txn-${Date.now()}`;

    try {
        aegisGuardLogger.info(`De-tokenization request received for application: ${context?.applicationId}`, { transactionId });

        // --- Input Validation ---
        if (!token || typeof token !== 'string' || !token.startsWith('TKN-')) {
            throw new InvalidArgumentError('A valid "token" string must be provided.', 'token');
        }
        validateContext(context);

        // --- Service Call ---
        const sensitiveData = await dataEncryptorDecryptionOrchestrator.deTokenizeData(token, context);

        // --- Success Response ---
        aegisGuardLogger.audit('De-tokenization successful.', CryptoOperationType.DeTokenize, {
            tokenPrefix: token.substring(0, 10),
            applicationId: context.applicationId,
            tenantId: context.tenantId,
            transactionId,
        });

        res.status(200).json({
            sensitiveData,
            message: 'Token successfully resolved to sensitive data.',
            transactionId,
        });

    } catch (error: any) {
        // --- Error Handling ---
        aegisGuardLogger.error(`De-tokenization request failed: ${error.message}`, { transactionId, errorName: error.name, originalError: error });

        const errorResponse: ErrorResponse = {
            error: {
                code: 'DETOKENIZATION_FAILED',
                message: 'An unexpected error occurred during de-tokenization.',
                transactionId,
            },
        };

        if (error instanceof InvalidArgumentError) {
            // Special case for "token not found"
            if (error.message.includes('not found')) {
                errorResponse.error.code = 'TOKEN_NOT_FOUND';
                errorResponse.error.message = 'The provided token is invalid or has expired.';
                res.status(404).json(errorResponse);
            } else {
                errorResponse.error.code = error.code || 'INVALID_REQUEST';
                errorResponse.error.message = error.message;
                errorResponse.error.details = `Parameter: ${error.paramName}`;
                res.status(400).json(errorResponse);
            }
        } else if (error instanceof CryptographicPolicyError) {
            errorResponse.error.code = error.code || 'POLICY_VIOLATION';
            errorResponse.error.message = `Operation denied by security policy: ${error.message}`;
            res.status(403).json(errorResponse);
        } else if (error instanceof CryptographicKeyError) {
            // This could indicate a serious issue like a missing tokenization key
            errorResponse.error.code = error.code || 'KEY_MANAGEMENT_ERROR';
            errorResponse.error.message = 'A critical key management error prevented de-tokenization.';
            res.status(500).json(errorResponse);
        } else {
            // Includes DataIntegrityError from the underlying decrypt call
            res.status(500).json(errorResponse);
        }
    }
};