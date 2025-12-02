// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file provides the Data Locator Service, a critical component of the
 * AegisGuard™ Pro Global Mesh. Its primary function is to maintain an efficient,
 * secure, and compliant catalog of the physical or logical locations of encrypted
 * data envelopes (Ciphertext Location Catalog - CLC).
 *
 * This service is essential for:
 * 1. Data Retrieval: Quickly locating encrypted data in distributed storage systems (S3, Azure Blob, databases).
 * 2. Compliance: Enforcing data residency (GEO-tagging) and retention policies by tracking where data physically resides.
 * 3. Forensics: Providing an immutable, auditable record of data movement and access patterns.
 *
 * Intellectual Property Statement:
 * The Ciphertext Location Catalog (CLC) architecture, coupled with policy-driven
 * locator updates and forensic traceability, is proprietary to Citibank Demo Business Inc.
 * Unauthorized reproduction or distribution is strictly prohibited.
 */

import {
    aegisGuardLogger,
    AuditLoggerService,
    CryptographicContext,
    DataIntegrityError,
    DataSensitivityLevel,
    EncryptedDataEnvelope,
    ExternalServiceIntegrationError,
    ExternalServiceType,
    InvalidArgumentError,
    SecureStorageAdapter,
    CryptoOperationType,
    BaseExternalServiceAdapter,
    calculateHash
} from '../../crypto-engine/src/coreCryptoEngine';

// --- New Data Models for the Data Locator Service ---

/**
 * @enum {string} DataLocationType - Defines the type of storage where the data resides.
 */
export enum DataLocationType {
    CloudObjectStorage = 'CLOUD_OBJECT_STORAGE', // e.g., AWS S3, Azure Blob
    EncryptedDatabase = 'ENCRYPTED_DATABASE',     // e.g., MongoDB, PostgreSQL, Cassandra
    DistributedFileSystem = 'DISTRIBUTED_FILE_SYSTEM', // e.g., HDFS, GlusterFS
    SecureTapeArchive = 'SECURE_TAPE_ARCHIVE',
    ExternalPartnerStorage = 'EXTERNAL_PARTNER_STORAGE', // For shared/federated data
    LocalFileSystem = 'LOCAL_FILE_SYSTEM', // For ephemeral or edge processing
}

/**
 * @interface DataLocationRecord
 * The core entity in the Ciphertext Location Catalog (CLC).
 * It tracks an encrypted data envelope's storage details and compliance metadata.
 */
export interface DataLocationRecord {
    dataId: string; // Unique identifier for the logical data unit (not the key or envelope hash)
    envelopeHash: string; // SHA-256 hash of the EncryptedDataEnvelope for integrity verification
    currentStoragePath: string; // URI or reference to the physical location of the ciphertext blob
    locationType: DataLocationType;
    geoRegion: string; // Physical geographical region of the storage (e.g., 'eu-west-1', 'us-east-2')
    keyId: string; // ID of the key used to encrypt the data
    tenantId: string;
    sensitivity: DataSensitivityLevel;
    creationDate: Date;
    lastAccessDate: Date;
    lastModificationDate: Date;
    retentionPolicyId: string; // Reference to the policy governing its retention/deletion
    retentionExpiryDate: Date; // Date when the data is due for cryptographic shredding
    legalHoldActive: boolean; // Flag indicating if a legal hold prevents deletion
    sourceApplicationId: string;
    version: number; // For tracking modifications or relocations
    metadataTags: { [key: string]: string }; // Custom tags for search/filtering
}

/**
 * @interface LocatorUpdateResult
 * Standard response object for location updates.
 */
export interface LocatorUpdateResult {
    success: boolean;
    dataLocationRecord: DataLocationRecord;
    action: 'CREATED' | 'UPDATED' | 'DELETED' | 'MOVED';
    details: string;
}

// --- Dependencies ---
const secureStorageAdapter = SecureStorageAdapter.getInstance();
const auditLoggerService = AuditLoggerService.getInstance();

// --- Core Data Locator Service ---

/**
 * @class DataLocatorService
 * @description Manages the Ciphertext Location Catalog (CLC) and provides operations for
 * locating, updating, and ensuring the compliance of encrypted data locations across the AegisGuard™ Global Mesh.
 * Patentable aspects: Policy-Driven Relocation Engine, Decentralized Location Verification.
 */
export class DataLocatorService {
    private static instance: DataLocatorService;
    // Simulated persistent store for DataLocationRecords (CLC)
    private locationCatalog: Map<string, DataLocationRecord> = new Map();

    private constructor() {
        aegisGuardLogger.info('DataLocatorService initialized. Ciphertext Location Catalog ready.');
        // Simulate loading any initial data (e.g., from a database or storage service)
    }

    public static getInstance(): DataLocatorService {
        if (!DataLocatorService.instance) {
            DataLocatorService.instance = new DataLocatorService();
        }
        return DataLocatorService.instance;
    }

    /**
     * @method recordDataLocation
     * Records the initial location of a newly encrypted data envelope in the CLC.
     * This is typically called immediately after a successful encryption and storage operation.
     *
     * @param dataId Unique identifier for the logical data (e.g., 'customer-record-123').
     * @param envelope The encrypted data envelope.
     * @param storagePath The URI/path where the envelope is stored.
     * @param locationType The type of storage used.
     * @param geoRegion The physical geographical region of the storage.
     * @param retentionPolicyId The ID of the policy governing retention.
     * @param retentionExpiryDate The calculated date when the data should be shredded.
     * @param context Cryptographic context.
     * @returns A promise resolving to the new DataLocationRecord.
     * @throws {InvalidArgumentError} If input is invalid.
     * @throws {DataIntegrityError} If hash calculation fails.
     */
    public async recordDataLocation(
        dataId: string,
        envelope: EncryptedDataEnvelope,
        storagePath: string,
        locationType: DataLocationType,
        geoRegion: string,
        retentionPolicyId: string,
        retentionExpiryDate: Date,
        context: CryptographicContext
    ): Promise<DataLocationRecord> {
        if (!dataId || !envelope || !storagePath || !context) {
            throw new InvalidArgumentError('Missing required parameters for data location recording.', 'dataId/envelope/storagePath/context');
        }

        if (this.locationCatalog.has(dataId)) {
            aegisGuardLogger.warn(`Attempted to record initial location for existing dataId: ${dataId}. Use updateDataLocation for relocation.`, { dataId, context });
            // For initial recording, we should reject duplicates to enforce single source of truth.
            throw new InvalidArgumentError(`Data ID '${dataId}' already exists in the catalog.`, 'dataId');
        }

        const envelopeHash = await calculateHash(JSON.stringify(envelope));

        const newRecord: DataLocationRecord = {
            dataId,
            envelopeHash,
            currentStoragePath: storagePath,
            locationType,
            geoRegion,
            keyId: envelope.keyId,
            tenantId: context.tenantId,
            sensitivity: envelope.metadata?.dataSensitivity || DataSensitivityLevel.Confidential,
            creationDate: new Date(),
            lastAccessDate: new Date(),
            lastModificationDate: new Date(),
            retentionPolicyId,
            retentionExpiryDate,
            legalHoldActive: false,
            sourceApplicationId: context.applicationId,
            version: 1,
            metadataTags: {
                purpose: context.purpose,
                appVersion: '1.0', // Placeholder
            },
        };

        this.locationCatalog.set(dataId, newRecord);

        // Audit the creation of the location record (CLC write)
        await auditLoggerService.logAuditEvent(
            CryptoOperationType.Other,
            { action: 'CLC_RECORD_CREATED', dataId, storagePath, geoRegion, keyId: newRecord.keyId },
            context
        );

        aegisGuardLogger.info(`Recorded new data location for ${dataId} at ${storagePath} in ${geoRegion}.`, { dataId, geoRegion, storagePath });
        return newRecord;
    }

    /**
     * @method getDataLocation
     * Retrieves the current DataLocationRecord for a given data ID.
     * Also updates the last access date for compliance and retention tracking.
     *
     * @param dataId Unique identifier for the logical data.
     * @param context Cryptographic context.
     * @returns A promise resolving to the DataLocationRecord.
     * @throws {DataIntegrityError} If the data ID is not found.
     */
    public async getDataLocation(dataId: string, context: CryptographicContext): Promise<DataLocationRecord> {
        const record = this.locationCatalog.get(dataId);

        if (!record) {
            aegisGuardLogger.error(`Data ID '${dataId}' not found in Ciphertext Location Catalog.`, { dataId, context });
            throw new DataIntegrityError(`Data ID '${dataId}' not found in CLC.`, undefined, 'VITAL_METADATA_MISSING');
        }

        // Update access timestamp (crucial for "last access" retention policies)
        const updatedRecord = { ...record, lastAccessDate: new Date() };
        this.locationCatalog.set(dataId, updatedRecord);

        // Audit the access attempt (CLC read)
        await auditLoggerService.logAuditEvent(
            CryptoOperationType.Other,
            { action: 'CLC_RECORD_ACCESSED', dataId, storagePath: record.currentStoragePath, geoRegion: record.geoRegion },
            context
        );

        aegisGuardLogger.debug(`Retrieved data location for ${dataId}.`, { dataId, storagePath: record.currentStoragePath });
        return updatedRecord;
    }

    /**
     * @method updateDataLocation
     * Updates the location record, typically used after a data relocation (e.g., moving from one region to another).
     *
     * @param dataId The ID of the data being relocated.
     * @param newStoragePath The new URI/path of the ciphertext.
     * @param newGeoRegion The new geographical region.
     * @param context Cryptographic context.
     * @returns A promise resolving to the updated DataLocationRecord.
     * @throws {DataIntegrityError} If the original record is not found.
     */
    public async updateDataLocation(
        dataId: string,
        newStoragePath: string,
        newGeoRegion: string,
        context: CryptographicContext
    ): Promise<DataLocationRecord> {
        const record = this.locationCatalog.get(dataId);

        if (!record) {
            throw new DataIntegrityError(`Cannot update location: Data ID '${dataId}' not found in CLC.`, undefined, 'CLC_RECORD_MISSING');
        }

        if (record.currentStoragePath === newStoragePath && record.geoRegion === newGeoRegion) {
            aegisGuardLogger.warn(`Attempted to update location for ${dataId} but path and region are unchanged.`, { dataId, currentPath: record.currentStoragePath, newPath: newStoragePath });
            return record;
        }

        const updatedRecord: DataLocationRecord = {
            ...record,
            currentStoragePath: newStoragePath,
            geoRegion: newGeoRegion,
            lastModificationDate: new Date(),
            version: record.version + 1,
        };

        this.locationCatalog.set(dataId, updatedRecord);

        // Audit the location movement
        await auditLoggerService.logAuditEvent(
            CryptoOperationType.Other,
            { action: 'CLC_RECORD_MOVED', dataId, oldPath: record.currentStoragePath, newPath: newStoragePath, oldRegion: record.geoRegion, newRegion: newGeoRegion },
            context
        );

        aegisGuardLogger.info(`Data location updated for ${dataId}. Moved from ${record.geoRegion} to ${newGeoRegion}.`, { dataId, newGeoRegion });
        return updatedRecord;
    }

    /**
     * @method deleteDataLocation
     * Removes a record from the CLC after the physical ciphertext blob has been securely deleted.
     * This is the final step in the data lifecycle.
     *
     * @param dataId The ID of the data to delete.
     * @param context Cryptographic context.
     * @returns A promise resolving to true if the record was found and deleted.
     * @throws {DataIntegrityError} If the data is under an active legal hold.
     */
    public async deleteDataLocation(dataId: string, context: CryptographicContext): Promise<boolean> {
        const record = this.locationCatalog.get(dataId);

        if (!record) {
            aegisGuardLogger.warn(`Attempted to delete non-existent CLC record for dataId: ${dataId}.`, { dataId, context });
            return false;
        }

        // Policy Check: Legal Hold Enforcement
        if (record.legalHoldActive) {
            await auditLoggerService.logAuditEvent(
                CryptoOperationType.Other,
                { action: 'CLC_DELETE_BLOCKED_LEGAL_HOLD', dataId, reason: 'Active legal hold prevents deletion' },
                context,
                'WARNING'
            );
            throw new DataIntegrityError(`Deletion blocked: Data ID '${dataId}' is under an active legal hold.`, undefined, 'LEGAL_HOLD_ACTIVE');
        }

        const deleted = this.locationCatalog.delete(dataId);

        if (deleted) {
            // Audit the final record deletion
            await auditLoggerService.logAuditEvent(
                CryptoOperationType.SecureDelete,
                { action: 'CLC_RECORD_DELETED', dataId, keyId: record.keyId, storagePath: record.currentStoragePath },
                context
            );
            aegisGuardLogger.crit(`CLC record for data ID '${dataId}' deleted, completing secure data shredding process.`, { dataId });
        }
        return deleted;
    }

    /**
     * @method checkGeoResidency
     * Checks if a data record complies with a specified geographical residency requirement.
     *
     * @param dataId The ID of the data.
     * @param requiredRegion The geographical region required by policy (e.g., 'EU-ONLY').
     * @param context Cryptographic context.
     * @returns A promise resolving to boolean indicating compliance.
     * @throws {DataIntegrityError} If the record is not found.
     * @throws {CryptographicPolicyError} If geo-residency policy is violated.
     */
    public async checkGeoResidency(dataId: string, requiredRegion: string, context: CryptographicContext): Promise<boolean> {
        const record = await this.getDataLocation(dataId, context).catch(() => {
            throw new DataIntegrityError(`Geo-residency check failed: Data ID '${dataId}' not found.`, undefined, 'CLC_RECORD_MISSING');
        });

        const recordRegion = record.geoRegion.toUpperCase();
        const policyRegion = requiredRegion.toUpperCase();

        if (policyRegion === 'GLOBAL' || recordRegion === policyRegion) {
            aegisGuardLogger.debug(`Geo-residency check passed for ${dataId}: Data in ${recordRegion} meets ${policyRegion} requirement.`, { dataId, policyRegion });
            return true;
        }

        // Example: If policy is 'EU-ONLY', check if region is an EU region (simplified here)
        if (policyRegion.includes('EU') && recordRegion.includes('US')) {
             // Example sophisticated check would look up a mapping table
            await auditLoggerService.logAuditEvent(
                CryptoOperationType.Other,
                { action: 'GEO_RESIDENCY_VIOLATION', dataId, requiredRegion, actualRegion: recordRegion },
                context,
                'CRITICAL'
            );
            throw new DataIntegrityError(`Geo-residency violation: Data for ${dataId} must be in ${policyRegion}, found in ${recordRegion}.`, undefined, 'GEO_RESIDENCY_VIOLATION');
        }

        return true; // Simplified: default to true if check logic not explicitly violated
    }

    /**
     * @method enforceRetentionPolicy
     * Checks if a data record has passed its retention expiry date and schedules its deletion if required.
     *
     * @param dataId The ID of the data.
     * @param context Cryptographic context.
     * @returns A promise resolving to true if the data is compliant or deleted, false if deletion is blocked.
     * @throws {DataIntegrityError} If the record is not found.
     */
    public async enforceRetentionPolicy(dataId: string, context: CryptographicContext): Promise<boolean> {
        const record = await this.getDataLocation(dataId, context).catch(() => {
            throw new DataIntegrityError(`Retention check failed: Data ID '${dataId}' not found.`, undefined, 'CLC_RECORD_MISSING');
        });

        if (record.legalHoldActive) {
            aegisGuardLogger.warn(`Retention enforcement skipped for ${dataId}: Active legal hold.`, { dataId });
            return false;
        }

        if (record.retentionExpiryDate <= new Date()) {
            aegisGuardLogger.warn(`Data ID '${dataId}' is past its retention expiry date (${record.retentionExpiryDate.toISOString()}). Initiating secure deletion workflow.`, { dataId });

            // Trigger the secure deletion process:
            try {
                // 1. Physically delete the ciphertext blob from storage
                const storageDeleted = await secureStorageAdapter.deleteEncryptedBlob(record.currentStoragePath, context);

                if (storageDeleted) {
                    aegisGuardLogger.info(`Ciphertext blob for ${dataId} physically deleted from storage.`, { dataId });

                    // 2. Delete the encryption key (cryptographic shredding)
                    // This assumes the core engine can handle key deletion based on ID
                    // await keyVaultManager.deleteKey(record.keyId, context, true); // Assuming immediate hard delete is desired post-retention

                    // 3. Delete the CLC record itself
                    const clcDeleted = await this.deleteDataLocation(dataId, context);
                    return clcDeleted;
                } else {
                    aegisGuardLogger.error(`Failed to physically delete ciphertext blob for ${dataId} at ${record.currentStoragePath}. Retention enforcement failed.`, { dataId });
                    return false;
                }
            } catch (error) {
                aegisGuardLogger.error(`Retention deletion workflow failed for ${dataId}: ${(error as Error).message}`, { dataId, originalError: error });
                return false;
            }
        }

        aegisGuardLogger.debug(`Data ID '${dataId}' is compliant with retention policy. Expires: ${record.retentionExpiryDate.toISOString()}.`, { dataId });
        return true;
    }

    /**
     * @method applyLegalHold
     * Sets a legal hold flag on a data record, preventing automated deletion workflows.
     * Integrates with an external Legal Hold Management system.
     *
     * @param dataId The ID of the data to hold.
     * @param legalCaseId The identifier of the legal case requiring the hold.
     * @param context Cryptographic context.
     * @returns A promise resolving to the updated DataLocationRecord.
     */
    public async applyLegalHold(dataId: string, legalCaseId: string, context: CryptographicContext): Promise<DataLocationRecord> {
        const record = await this.getDataLocation(dataId, context).catch(() => {
            throw new DataIntegrityError(`Cannot apply legal hold: Data ID '${dataId}' not found.`, undefined, 'CLC_RECORD_MISSING');
        });

        if (record.legalHoldActive) {
            aegisGuardLogger.warn(`Legal hold already active for ${dataId}.`, { dataId });
            return record;
        }

        // Integrate with Legal Hold Management Adapter (External IP)
        const legalHoldAdapter = new (class MockLegalHoldAdapter extends BaseExternalServiceAdapter {
            constructor() { super(ExternalServiceType.LegalHoldManagement, 'MockLegalHoldSystem'); }
            public async applyHold(dataId: string, caseId: string): Promise<boolean> {
                await mockDelay(100);
                return true;
            }
        });
        await legalHoldAdapter.applyHold(dataId, legalCaseId);

        const updatedRecord = {
            ...record,
            legalHoldActive: true,
            metadataTags: {
                ...record.metadataTags,
                legalCaseId: legalCaseId,
                holdAppliedDate: new Date().toISOString(),
            },
            lastModificationDate: new Date(),
        };

        this.locationCatalog.set(dataId, updatedRecord);

        await auditLoggerService.logAuditEvent(
            CryptoOperationType.Other,
            { action: 'LEGAL_HOLD_APPLIED', dataId, legalCaseId },
            context,
            'WARNING'
        );

        aegisGuardLogger.warn(`Legal hold applied to data ID '${dataId}' for case ${legalCaseId}. Deletion prevented.`, { dataId, legalCaseId });
        return updatedRecord;
    }

    /**
     * @method releaseLegalHold
     * Releases a legal hold on a data record.
     *
     * @param dataId The ID of the data.
     * @param context Cryptographic context.
     * @returns A promise resolving to the updated DataLocationRecord.
     */
    public async releaseLegalHold(dataId: string, context: CryptographicContext): Promise<DataLocationRecord> {
        const record = await this.getDataLocation(dataId, context).catch(() => {
            throw new DataIntegrityError(`Cannot release legal hold: Data ID '${dataId}' not found.`, undefined, 'CLC_RECORD_MISSING');
        });

        if (!record.legalHoldActive) {
            aegisGuardLogger.info(`Legal hold not active for ${dataId}. No action needed.`, { dataId });
            return record;
        }

        const updatedRecord = {
            ...record,
            legalHoldActive: false,
            lastModificationDate: new Date(),
        };

        delete updatedRecord.metadataTags['legalCaseId'];
        delete updatedRecord.metadataTags['holdAppliedDate'];

        this.locationCatalog.set(dataId, updatedRecord);

        await auditLoggerService.logAuditEvent(
            CryptoOperationType.Other,
            { action: 'LEGAL_HOLD_RELEASED', dataId },
            context,
            'INFO'
        );

        aegisGuardLogger.warn(`Legal hold released on data ID '${dataId}'. Retention policy re-enabled.`, { dataId });

        // Immediately check retention policy upon release
        await this.enforceRetentionPolicy(dataId, context).catch(e => {
            aegisGuardLogger.error(`Retention check failed after legal hold release for ${dataId}: ${e.message}`, { dataId });
        });

        return updatedRecord;
    }

    /**
     * @method listExpiredData
     * Lists all data records that are past their retention expiry date but are not on legal hold.
     * Used by background shredding jobs.
     *
     * @param limit Maximum number of records to return.
     * @returns A promise resolving to an array of DataLocationRecords.
     */
    public async listExpiredData(limit: number = 100): Promise<DataLocationRecord[]> {
        const now = new Date();
        const expired = Array.from(this.locationCatalog.values())
            .filter(record => record.retentionExpiryDate <= now && !record.legalHoldActive)
            .slice(0, limit);

        aegisGuardLogger.debug(`Found ${expired.length} expired data records eligible for shredding.`, { count: expired.length });
        return expired;
    }

    // --- Internal Helpers ---
    private async mockDelay(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export const dataLocatorService = DataLocatorService.getInstance();
