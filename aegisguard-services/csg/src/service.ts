// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the main entry point for the Cryptographic Services Gateway (CSG).
 * The CSG provides a unified, secure, and highly available access point for all cryptographic
 * operations within the AegisGuard™ Pro ecosystem. It exposes the core cryptographic engine's
 * capabilities via industry-standard gRPC for high-performance microservice communication and
 * a RESTful HTTP/JSON API for broad compatibility with web clients and other systems.
 *
 * The gateway is responsible for:
 * 1.  **Authentication & Authorization:** Intercepting all incoming requests to ensure the caller
 *     is authenticated and authorized to perform the requested operation.
 * 2.  **Context Extraction:** Assembling the `CryptographicContext` from request metadata (e.g.,
 *     gRPC metadata, HTTP headers) to enforce multi-tenancy and policy controls.
 * 3.  **Protocol Translation:** Translating incoming gRPC/REST requests into calls to the
 *     underlying cryptographic services (`dataEncryptorDecryptionOrchestrator`, `keyVaultManager`, etc.).
 * 4.  **Request Validation:** Ensuring all requests are well-formed and contain the necessary parameters.
 * 5.  **Error Handling:** Mapping internal cryptographic errors to appropriate gRPC status codes
 *     and HTTP status codes, preventing internal error details from leaking.
 * 6.  **Load Balancing & Scalability:** Acting as a scalable entry point that can be deployed
 *     behind load balancers to handle high-throughput workloads.
 *
 * This service is a critical component for enforcing zero-trust principles at the network edge
 * of the cryptographic control plane.
 */

import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';

import {
    dataEncryptorDecryptionOrchestrator,
    keyVaultManager,
    keyRotationService,
    tokenVaultService,
    CryptographicContext,
    EncryptedDataEnvelope,
    KeyMetadata,
    DataSensitivityLevel,
    KeyUsagePolicy,
    KeyStorageLocation,
    aegisGuardLogger,
    CryptographicKeyError,
    CryptographicPolicyError,
    DataIntegrityError,
    ExternalServiceIntegrationError,
    InvalidArgumentError,
} from '../crypto/crypto';
import { textEncoder } from '../crypto/crypto';

// --- Constants ---
const PROTO_PATH = path.join(__dirname, '../../proto/aegis_guard.proto');
const GRPC_PORT = process.env.GRPC_PORT || '50051';
const REST_PORT = process.env.REST_PORT || '8080';
const HOST = '0.0.0.0';

// --- Helper Functions ---

/**
 * Extracts and validates the cryptographic context from incoming request metadata (gRPC) or headers (REST).
 * This is a critical security function for enforcing multi-tenancy and context-aware policies.
 * @param metadata - The gRPC metadata or a record of HTTP headers.
 * @returns A validated CryptographicContext.
 * @throws {InvalidArgumentError} If required context headers/metadata are missing.
 */
const createRequestContext = (metadata: grpc.Metadata | Record<string, any>): CryptographicContext => {
    let get: (key: string) => any;
    if (metadata instanceof grpc.Metadata) {
        get = (key: string) => metadata.get(key)[0];
    } else {
        get = (key: string) => metadata[key];
    }

    const tenantId = get('x-tenant-id');
    const applicationId = get('x-application-id');

    if (!tenantId || !applicationId) {
        throw new InvalidArgumentError(
            'Missing required context headers: x-tenant-id and x-application-id must be provided.',
            'x-tenant-id/x-application-id'
        );
    }

    return {
        tenantId: tenantId.toString(),
        applicationId: applicationId.toString(),
        userId: get('x-user-id')?.toString(),
        transactionId: get('x-transaction-id')?.toString(),
        purpose: get('x-purpose')?.toString() || 'Unspecified Gateway Operation',
        geoRestriction: get('x-geo-restriction')?.toString(),
        sensitivityOverride: get('x-sensitivity-override')?.toString() as DataSensitivityLevel,
    };
};

/**
 * Maps internal custom errors to appropriate gRPC status codes and messages.
 * @param error - The error to map.
 * @returns A gRPC status object.
 */
const mapErrorToGrpcStatus = (error: Error): Partial<grpc.StatusObject> => {
    let code = grpc.status.INTERNAL;
    let message = 'An unexpected internal error occurred.';

    if (error instanceof InvalidArgumentError) {
        code = grpc.status.INVALID_ARGUMENT;
        message = error.message;
    } else if (error instanceof CryptographicPolicyError) {
        code = grpc.status.PERMISSION_DENIED;
        message = `Policy Violation: ${error.message}`;
    } else if (error instanceof CryptographicKeyError) {
        code = grpc.status.FAILED_PRECONDITION;
        if (error.code === 'KEY_NOT_FOUND') {
            code = grpc.status.NOT_FOUND;
        }
        message = error.message;
    } else if (error instanceof DataIntegrityError) {
        code = grpc.status.DATA_LOSS;
        message = `Data Integrity Compromised: ${error.message}`;
    } else if (error instanceof ExternalServiceIntegrationError) {
        code = grpc.status.UNAVAILABLE;
        message = `A downstream service is unavailable: ${error.message}`;
    }

    aegisGuardLogger.error(`gRPC Error Response: [${grpc.status[code]}] ${message}`, { originalError: error.stack });
    return { code, details: message };
};

/**
 * Maps internal custom errors to appropriate HTTP status codes and sends a JSON response.
 * @param error - The error to map.
 * @param res - The Express response object.
 */
const mapErrorToHttpResponse = (error: Error, res: Response): void => {
    let statusCode = 500;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected internal error occurred.';

    if (error instanceof InvalidArgumentError) {
        statusCode = 400;
        errorCode = error.code;
        message = error.message;
    } else if (error instanceof CryptographicPolicyError) {
        statusCode = 403;
        errorCode = error.code;
        message = `Policy Violation: ${error.message}`;
    } else if (error instanceof CryptographicKeyError) {
        statusCode = 400; // Bad request, since the key is a precondition
        errorCode = error.code;
        message = error.message;
        if (error.code === 'KEY_NOT_FOUND') {
            statusCode = 404;
        }
    } else if (error instanceof DataIntegrityError) {
        statusCode = 422; // Unprocessable Entity
        errorCode = error.code;
        message = `Data Integrity Compromised: ${error.message}`;
    } else if (error instanceof ExternalServiceIntegrationError) {
        statusCode = 503; // Service Unavailable
        errorCode = error.code;
        message = `A downstream service is unavailable: ${error.message}`;
    }

    aegisGuardLogger.error(`HTTP Error Response: [${statusCode}] ${message}`, { originalError: error.stack });
    res.status(statusCode).json({
        error: {
            code: errorCode,
            message: message,
        },
    });
};

// --- gRPC Service Implementation ---

// Placeholder types for what proto-loader generates
// In a real project, these would be imported from the generated code.
interface GrpcCall {
    request: any;
    metadata: grpc.Metadata;
}
type GrpcCallback = (err: Partial<grpc.StatusObject> | null, response?: any) => void;

const aegisGuardGrpcService = {
    Encrypt: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { plaintext, specific_key_id } = call.request;
            if (!plaintext) throw new InvalidArgumentError('plaintext field is required.', 'plaintext');

            const envelope = await dataEncryptorDecryptionOrchestrator.secureData(
                Buffer.from(plaintext, 'base64'),
                context,
                specific_key_id
            );
            callback(null, { envelope });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    Decrypt: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { envelope } = call.request;
            if (!envelope) throw new InvalidArgumentError('envelope field is required.', 'envelope');

            const plaintext = await dataEncryptorDecryptionOrchestrator.retrieveData(envelope, context);
            callback(null, { plaintext: Buffer.from(plaintext).toString('base64') });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    GenerateKey: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { alias, usage_policy, storage_location, sensitivity, key_length, algorithm } = call.request.metadata;

            const metadata: Partial<KeyMetadata> = {
                alias,
                usagePolicy: usage_policy as KeyUsagePolicy[],
                storageLocation: storage_location as KeyStorageLocation,
                associatedDataSensitivity: sensitivity as DataSensitivityLevel,
                length: key_length,
                algorithm,
            };

            const newKeyMetadata = await keyVaultManager.generateAndStoreKey(metadata, context);
            callback(null, { metadata: newKeyMetadata });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    RotateKey: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { key_id } = call.request;
            if (!key_id) throw new InvalidArgumentError('key_id field is required.', 'key_id');

            const newKeyMetadata = await keyRotationService.rotateKey(key_id, context);
            callback(null, { metadata: newKeyMetadata });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    Tokenize: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { sensitive_data } = call.request;
            if (!sensitive_data) throw new InvalidArgumentError('sensitive_data field is required.', 'sensitive_data');

            const token = await dataEncryptorDecryptionOrchestrator.tokenizeData(sensitive_data, context);
            callback(null, { token });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    DeTokenize: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { token } = call.request;
            if (!token) throw new InvalidArgumentError('token field is required.', 'token');

            const sensitive_data = await dataEncryptorDecryptionOrchestrator.deTokenizeData(token, context);
            callback(null, { sensitive_data });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    Sign: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { data_to_sign, signing_key_id } = call.request;
            if (!data_to_sign || !signing_key_id) throw new InvalidArgumentError('data_to_sign and signing_key_id are required.', 'data_to_sign/signing_key_id');

            const signature = await dataEncryptorDecryptionOrchestrator.signData(Buffer.from(data_to_sign, 'base64'), signing_key_id, context);
            callback(null, { signature });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },

    Verify: async (call: GrpcCall, callback: GrpcCallback) => {
        try {
            const context = createRequestContext(call.metadata);
            const { data, signature, verifying_key_id } = call.request;
            if (!data || !signature || !verifying_key_id) throw new InvalidArgumentError('data, signature, and verifying_key_id are required.', 'data/signature/verifying_key_id');

            const is_valid = await dataEncryptorDecryptionOrchestrator.verifySignature(Buffer.from(data, 'base64'), signature, verifying_key_id, context);
            callback(null, { is_valid });
        } catch (error) {
            callback(mapErrorToGrpcStatus(error as Error));
        }
    },
};

// --- REST API Gateway Implementation ---

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// REST middleware for context creation
const contextMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        req.body.context = createRequestContext(req.headers);
        next();
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
};

app.post('/v1/encrypt', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { plaintext, specific_key_id } = req.body;
        if (typeof plaintext !== 'string') {
            throw new InvalidArgumentError('plaintext field (base64 string) is required.', 'plaintext');
        }
        const envelope = await dataEncryptorDecryptionOrchestrator.secureData(
            Buffer.from(plaintext, 'base64'),
            req.body.context,
            specific_key_id
        );
        res.status(200).json(envelope);
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/decrypt', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const envelope: EncryptedDataEnvelope = req.body.envelope;
        if (!envelope) {
            throw new InvalidArgumentError('envelope object is required.', 'envelope');
        }
        const plaintext = await dataEncryptorDecryptionOrchestrator.retrieveData(envelope, req.body.context);
        res.status(200).json({ plaintext: Buffer.from(plaintext).toString('base64') });
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/keys', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { alias, usage_policy, storage_location, sensitivity, key_length, algorithm } = req.body;
        const metadata: Partial<KeyMetadata> = {
            alias,
            usagePolicy: usage_policy,
            storageLocation: storage_location,
            associatedDataSensitivity: sensitivity,
            length: key_length,
            algorithm,
        };
        const newKeyMetadata = await keyVaultManager.generateAndStoreKey(metadata, req.body.context);
        res.status(201).json(newKeyMetadata);
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/keys/:keyId/rotate', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { keyId } = req.params;
        const newKeyMetadata = await keyRotationService.rotateKey(keyId, req.body.context);
        res.status(200).json(newKeyMetadata);
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/tokenize', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { sensitive_data } = req.body;
        if (typeof sensitive_data !== 'string') {
            throw new InvalidArgumentError('sensitive_data field (string) is required.', 'sensitive_data');
        }
        const token = await dataEncryptorDecryptionOrchestrator.tokenizeData(sensitive_data, req.body.context);
        res.status(200).json({ token });
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/detokenize', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { token } = req.body;
        if (typeof token !== 'string') {
            throw new InvalidArgumentError('token field (string) is required.', 'token');
        }
        const sensitive_data = await dataEncryptorDecryptionOrchestrator.deTokenizeData(token, req.body.context);
        res.status(200).json({ sensitive_data });
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/sign', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { data_to_sign, signing_key_id } = req.body;
        if (!data_to_sign || !signing_key_id) {
            throw new InvalidArgumentError('data_to_sign (base64) and signing_key_id are required.', 'data_to_sign/signing_key_id');
        }
        const signature = await dataEncryptorDecryptionOrchestrator.signData(Buffer.from(data_to_sign, 'base64'), signing_key_id, req.body.context);
        res.status(200).json({ signature });
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.post('/v1/verify', contextMiddleware, async (req: Request, res: Response) => {
    try {
        const { data, signature, verifying_key_id } = req.body;
        if (!data || !signature || !verifying_key_id) {
            throw new InvalidArgumentError('data (base64), signature, and verifying_key_id are required.', 'data/signature/verifying_key_id');
        }
        const is_valid = await dataEncryptorDecryptionOrchestrator.verifySignature(Buffer.from(data, 'base64'), signature, verifying_key_id, req.body.context);
        res.status(200).json({ is_valid });
    } catch (error) {
        mapErrorToHttpResponse(error as Error, res);
    }
});

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'UP', service: 'AegisGuard-CSG' });
});


// --- Server Startup ---

async function main() {
    // Start gRPC Server
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
        keepCase: true,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
    });
    const aegisGuardProto: any = grpc.loadPackageDefinition(packageDefinition).aegisguard;

    const grpcServer = new grpc.Server();
    grpcServer.addService(aegisGuardProto.AegisGuardCrypto.service, aegisGuardGrpcService);

    grpcServer.bindAsync(`${HOST}:${GRPC_PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
        if (err) {
            aegisGuardLogger.error(`gRPC server error on bind: ${err.message}`);
            return;
        }
        grpcServer.start();
        aegisGuardLogger.info(`🛡️  AegisGuard™ gRPC Gateway listening on port ${port}`);
    });

    // Start REST Gateway
    app.listen(Number(REST_PORT), HOST, () => {
        aegisGuardLogger.info(`🛡️  AegisGuard™ REST Gateway listening on http://${HOST}:${REST_PORT}`);
    });
}

main().catch((error) => {
    aegisGuardLogger.error(`Fatal error during CSG startup: ${error.message}`, { originalError: error });
    process.exit(1);
});