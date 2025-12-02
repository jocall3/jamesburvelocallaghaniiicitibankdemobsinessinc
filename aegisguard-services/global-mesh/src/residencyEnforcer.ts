// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the residency enforcement engine for AegisGuard™ Pro.
 * It ensures that data storage, processing, and cryptographic key access operations
 * adhere to mandated geopolitical residency and regulatory zones (GDPR, CCPA, FedRAMP, etc.).
 *
 * Intellectual Property Statement:
 * The adaptive, context-aware geo-residency policy enforcement mechanisms, particularly the
 * system for cross-referencing operational location, data sensitivity, and key storage location
 * against defined regulatory zones, constitute valuable intellectual property of
 * Citibank Demo Business Inc.
 */

// --- Placeholder Mocks for Core Types (Assumed imports from core-crypto-engine) ---
// These are minimal definitions required to compile the enforcement logic.

interface KeyMetadata {
    keyId: string;
    alias?: string;
    algorithm: string;
    length: number;
    creationDate: Date;
    status: 'ACTIVE' | 'DISABLED' | 'PENDING_DELETION' | 'COMPROMISED' | 'REVOKED';
    associatedDataSensitivity: 'TOP_SECRET' | 'SECRET' | 'CONFIDENTIAL' | 'INTERNAL' | 'PUBLIC'; // DataSensitivityLevel
    version: number;
    tags?: { [key: string]: string };
}
interface CryptographicContext {
    sessionId?: string;
    transactionId?: string;
    userId?: string;
    applicationId: string;
    tenantId: string;
    dataSubjectId?: string;
    purpose: string;
    sensitivityOverride?: 'TOP_SECRET' | 'SECRET' | 'CONFIDENTIAL' | 'INTERNAL' | 'PUBLIC';
    geoRestriction?: string; // Explicit geographical constraint for the operation
}
enum DataSensitivityLevel {
    Public = 'PUBLIC',
    Internal = 'INTERNAL',
    Confidential = 'CONFIDENTIAL',
    Secret = 'SECRET',
    TopSecret = 'TOP_SECRET',
}
class CryptographicPolicyError extends Error {
    constructor(message: string, public readonly policyName: string, public readonly context?: CryptographicContext) {
        super(message);
        this.name = 'CryptographicPolicyError';
    }
}
// Simplified Logger stub
const aegisGuardLogger = {
    info: (m: string, c?: any) => { /* console.log(m, c); */ },
    debug: (m: string, c?: any) => { /* console.log(m, c); */ },
    warn: (m: string, c?: any) => { console.warn(m, c); },
    error: (m: string, c?: any) => { console.error(m, c); },
    crit: (m: string, c?: any) => { console.error(m, c); },
    audit: (m: string, e: any, c?: any) => { /* console.log(m, c); */ },
};

// --- End Placeholder Mocks ---


/**
 * @enum {string} GeoResidencyZone - Defines the standardized geographical zones/regions.
 * These zones are linked to specific regulatory regimes (GDPR, HIPAA, etc.).
 */
export enum GeoResidencyZone {
    GLOBAL = 'GLOBAL', // Least restrictive
    EU = 'EU', // European Union (GDPR)
    US_FEDERAL = 'US-FEDERAL', // GovCloud/strict US zones (FedRAMP, ITAR)
    US_COMMERCIAL = 'US-COMMERCIAL', // Standard US commercial data (CCPA, HIPAA)
    APAC = 'APAC', // Asia-Pacific region
    MIDDLE_EAST = 'MIDDLE_EAST',
    CANADA = 'CA',
    CUSTOM_ZONE_A = 'CUSTOM-A',
}

/**
 * @interface GeoLocation - Describes the physical or virtual location of an actor or resource.
 */
export interface GeoLocation {
    zone: GeoResidencyZone;
    countryCode?: string; // ISO 3166-1 alpha-2
    city?: string;
    cloudRegion?: string; // e.g., 'eu-central-1', 'us-east-1'
}

/**
 * Configuration Map for Residency Rules (Permitted Interactions)
 * Defines which zones are permitted to interact (store/process/access) with data tagged for a target zone.
 */
const RESIDENCY_PERMITTED_INTERACTIONS: Record<GeoResidencyZone, Set<GeoResidencyZone>> = {
    [GeoResidencyZone.GLOBAL]: new Set(Object.values(GeoResidencyZone)),

    // EU data must stay in the EU.
    [GeoResidencyZone.EU]: new Set([
        GeoResidencyZone.EU,
    ]),

    // US Federal data requires strict isolation.
    [GeoResidencyZone.US_FEDERAL]: new Set([
        GeoResidencyZone.US_FEDERAL,
    ]),

    // US Commercial data is slightly more flexible, allowing US Federal zones and US Commercial zones.
    [GeoResidencyZone.US_COMMERCIAL]: new Set([
        GeoResidencyZone.US_COMMERCIAL,
        GeoResidencyZone.US_FEDERAL,
    ]),

    [GeoResidencyZone.APAC]: new Set([
        GeoResidencyZone.APAC,
    ]),
    [GeoResidencyZone.MIDDLE_EAST]: new Set([
        GeoResidencyZone.MIDDLE_EAST,
    ]),
    [GeoResidencyZone.CANADA]: new Set([
        GeoResidencyZone.CANADA,
        GeoResidencyZone.US_COMMERCIAL, // Common regulatory alignment
    ]),
    [GeoResidencyZone.CUSTOM_ZONE_A]: new Set([
        GeoResidencyZone.CUSTOM_ZONE_A,
    ]),
};

/**
 * @class ResidencyEnforcementService
 * @description Core service responsible for validating and enforcing data residency policies
 * across all cryptographic and data storage operations within AegisGuard™ Pro.
 */
export class ResidencyEnforcementService {
    private static instance: ResidencyEnforcementService;

    private constructor() {
        aegisGuardLogger.info('ResidencyEnforcementService initialized.');
    }

    public static getInstance(): ResidencyEnforcementService {
        if (!ResidencyEnforcementService.instance) {
            ResidencyEnforcementService.instance = new ResidencyEnforcementService();
        }
        return ResidencyEnforcementService.instance;
    }

    /**
     * @method resolveCurrentOperationalZone
     * Resolves the geographical zone where the current request originates or the server is located.
     * @param context The cryptographic context providing hints (like geoRestriction or tenantId).
     * @returns The determined GeoLocation object.
     */
    public async resolveCurrentOperationalZone(context: CryptographicContext): Promise<GeoLocation> {
        const logContext = { tenantId: context.tenantId, appId: context.applicationId, userId: context.userId, geoHint: context.geoRestriction };
        aegisGuardLogger.debug('Attempting to resolve operational zone.', logContext);

        if (context.geoRestriction) {
            const zone = Object.values(GeoResidencyZone).find(z => z === context.geoRestriction);
            if (zone) {
                 return { zone: zone };
            }
        }

        // Default resolution based on tenant ID prefix or infrastructure defaults
        if (context.tenantId.includes('EU')) {
            return { zone: GeoResidencyZone.EU, cloudRegion: 'eu-west-2' };
        }
        if (context.tenantId.includes('APAC')) {
            return { zone: GeoResidencyZone.APAC, cloudRegion: 'ap-southeast-2' };
        }

        // Default to US_COMMERCIAL (Standard operational location)
        return { zone: GeoResidencyZone.US_COMMERCIAL, cloudRegion: 'us-east-1' };
    }

    /**
     * @method enforceGeoResidencyPolicy
     * Checks if the operational zone is allowed to interact with data restricted to the
     * specified dataResidencyRequirement zone.
     *
     * @param dataResidencyRequirement The required zone for the data.
     * @param context The cryptographic context of the operation.
     * @throws {CryptographicPolicyError} If the residency policy is violated.
     */
    public async enforceGeoResidencyPolicy(
        dataResidencyRequirement: GeoResidencyZone,
        context: CryptographicContext
    ): Promise<void> {
        if (dataResidencyRequirement === GeoResidencyZone.GLOBAL) {
            aegisGuardLogger.debug('Residency enforcement skipped: GLOBAL requirement.', { context });
            return;
        }

        const operationalLocation = await this.resolveCurrentOperationalZone(context);
        const operationalZone = operationalLocation.zone;

        const allowedZones = RESIDENCY_PERMITTED_INTERACTIONS[dataResidencyRequirement];

        if (!allowedZones) {
            aegisGuardLogger.error(`Invalid residency configuration for zone: ${dataResidencyRequirement}`, { context });
            throw new CryptographicPolicyError(`Invalid residency configuration for zone ${dataResidencyRequirement}.`, 'RESIDENCY_CONFIG_ERROR', context);
        }

        if (allowedZones.has(operationalZone)) {
            aegisGuardLogger.debug(`Residency check passed: Op Zone ${operationalZone} permitted for Data Zone ${dataResidencyRequirement}.`, { context });
            return;
        }

        const message = `Geo-residency violation: Operation from ${operationalZone} is prohibited for data required to reside in/be processed by ${dataResidencyRequirement}.`;
        aegisGuardLogger.warn(message, { context, requiredZone: dataResidencyRequirement, operationalZone });
        throw new CryptographicPolicyError(message, 'GEO_RESIDENCY_VIOLATION', context);
    }

    /**
     * @method checkKeyResidency
     * Ensures that the access to a cryptographic key is compliant with the key's designated
     * residency zone (derived from sensitivity or tags).
     *
     * @param keyMetadata The metadata of the key being accessed.
     * @param context The cryptographic context.
     * @throws {CryptographicPolicyError} If the key access violates residency rules.
     */
    public async checkKeyResidency(keyMetadata: KeyMetadata, context: CryptographicContext): Promise<void> {
        let requiredZone: GeoResidencyZone;

        const tag = keyMetadata.tags?.geoRestriction as GeoResidencyZone;
        if (tag && Object.values(GeoResidencyZone).includes(tag)) {
            requiredZone = tag;
        } else {
            // Derive zone based on sensitivity level (using mock logic)
            switch (keyMetadata.associatedDataSensitivity) {
                case DataSensitivityLevel.TopSecret:
                    requiredZone = GeoResidencyZone.US_FEDERAL;
                    break;
                case DataSensitivityLevel.Secret:
                case DataSensitivityLevel.Confidential:
                    requiredZone = context.tenantId.includes('EU') ? GeoResidencyZone.EU : GeoResidencyZone.US_COMMERCIAL;
                    break;
                default:
                    requiredZone = GeoResidencyZone.GLOBAL;
            }
        }

        await this.enforceGeoResidencyPolicy(requiredZone, context);
    }

    /**
     * @method checkDataEnvelopeResidency
     * Ensures that a decryption request for an encrypted data envelope complies with the
     * zone where the data was originally intended to reside.
     *
     * @param envelope The EncryptedDataEnvelope (assumed to contain residency metadata in customHeaders).
     * @param context The cryptographic context for the decryption attempt.
     * @throws {CryptographicPolicyError} If the decryption violates residency rules.
     */
    public async checkDataEnvelopeResidency(envelope: any, context: CryptographicContext): Promise<void> {
        const dataResidencyZone = envelope.metadata?.customHeaders?.dataResidencyZone as GeoResidencyZone;

        if (!dataResidencyZone || dataResidencyZone === GeoResidencyZone.GLOBAL) {
            aegisGuardLogger.debug('Data envelope residency check skipped: GLOBAL requirement or missing zone.', { context });
            return;
        }

        if (!Object.values(GeoResidencyZone).includes(dataResidencyZone)) {
            aegisGuardLogger.error(`Data envelope contains invalid residency zone: ${dataResidencyZone}`, { context });
            throw new CryptographicPolicyError(`Invalid residency zone found in data metadata: ${dataResidencyZone}.`, 'RESIDENCY_METADATA_INVALID', context);
        }

        await this.enforceGeoResidencyPolicy(dataResidencyZone, context);
    }

    /**
     * @method checkExternalServiceResidency
     * Validates that an interaction with an external cryptographic/data service
     * is allowed under the data's residency rules.
     *
     * @param serviceType The type of external service being used (string for mock simplicity).
     * @param serviceLocation The known location of the service instance (e.g., 'eu-west-1').
     * @param dataResidencyRequirement The required zone for the data being processed.
     * @param context The cryptographic context.
     * @throws {CryptographicPolicyError} If the external service interaction violates residency.
     */
    public async checkExternalServiceResidency(
        serviceType: string,
        serviceLocation: string,
        dataResidencyRequirement: GeoResidencyZone,
        context: CryptographicContext
    ): Promise<void> {
        if (dataResidencyRequirement === GeoResidencyZone.GLOBAL) {
            aegisGuardLogger.debug(`External service check skipped for ${serviceType}: GLOBAL requirement.`, { serviceLocation, context });
            return;
        }

        let serviceZone: GeoResidencyZone = GeoResidencyZone.GLOBAL;

        // Map cloud regions to standardized zones
        if (serviceLocation.startsWith('eu-')) {
            serviceZone = GeoResidencyZone.EU;
        } else if (serviceLocation.startsWith('us-gov-')) {
            serviceZone = GeoResidencyZone.US_FEDERAL;
        } else if (serviceLocation.startsWith('us-')) {
            serviceZone = GeoResidencyZone.US_COMMERCIAL;
        } else if (serviceLocation.startsWith('ap-')) {
            serviceZone = GeoResidencyZone.APAC;
        } else if (serviceLocation.startsWith('ca-')) {
            serviceZone = GeoResidencyZone.CANADA;
        }

        const allowedZones = RESIDENCY_PERMITTED_INTERACTIONS[dataResidencyRequirement];

        if (!allowedZones.has(serviceZone)) {
            const message = `External Service Residency Violation: ${serviceType} in ${serviceLocation} (${serviceZone}) prohibited for data in ${dataResidencyRequirement}.`;
            aegisGuardLogger.warn(message, { serviceType, serviceLocation, dataResidencyRequirement, context });
            throw new CryptographicPolicyError(message, 'EXTERNAL_SERVICE_RESIDENCY_VIOLATION', context);
        }

        aegisGuardLogger.debug(`External service residency check passed: ${serviceType} in ${serviceZone} is permitted.`, { serviceLocation, context });
    }
}

export const residencyEnforcer = ResidencyEnforcementService.getInstance();