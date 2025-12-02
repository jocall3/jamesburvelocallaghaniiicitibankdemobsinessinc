// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the foundational cryptographic engine for "AegisGuard™ Pro" - an enterprise-grade,
 * multi-tenant, cloud-native data protection platform designed to secure sensitive commercial data
 * across its entire lifecycle. AegisGuard™ Pro delivers unparalleled security, compliance, and
 * operational efficiency for businesses worldwide.
 *
 * It is a core component of the AegisGuard™ Security Suite, a patented system developed by
 * Citibank Demo Business Inc. for advanced data guardianship.
 *
 * Intellectual Property Statement:
 * This software contains proprietary and confidential information of Citibank Demo Business Inc.
 * and its affiliates. It is protected by national and international property laws,
 * including patent, copyright, and trade secret laws. The architecture, algorithms,
 * system integrations, and methodologies described herein, particularly the adaptive key management
 * strategies, policy-driven encryption orchestrations, forensic-ready audit capabilities,
 * quantum-safe migration pathways, and zero-trust cryptographic enforcement, constitute valuable
 * intellectual property. Unauthorized reproduction, distribution, or reverse engineering of this
 * software, or any portion thereof, is strictly prohibited and may result in severe civil and
 * criminal penalties.
 *
 * Commercial Value Proposition:
 * AegisGuard™ Pro aims to be the industry standard for data security, offering a comprehensive
 * solution for:
 * 1.  **Regulatory Compliance:** Meeting and exceeding requirements for GDPR, HIPAA, PCI DSS, SOX, CCPA,
 *     FedRAMP, and numerous other global data privacy and security regulations through
 *     immutable audit trails, granular access controls, and transparent data processing.
 * 2.  **Advanced Threat Protection:** Defending against sophisticated cyber threats, including
 *     ransomware, insider threats, advanced persistent threats (APTs), and state-sponsored attacks,
 *     via multi-layered encryption, real-time anomaly detection, and proactive threat intelligence integration.
 * 3.  **Business Continuity & Resilience:** Ensuring data availability and integrity even in the
 *     event of catastrophic failures or attacks, utilizing robust key escrow, secure backup strategies,
 *     and distributed cryptographic services.
 * 4.  **Operational Efficiency:** Streamlining cryptographic operations, key management, and security
 *     policy enforcement through automation, intelligent orchestration, and seamless integration
 *     with existing IT infrastructure and cloud environments.
 * 5.  **Future-Proofing:** Providing a strategic advantage with built-in capabilities and a roadmap
 *     for quantum-resistant cryptography, homomorphic encryption, and secure multi-party computation,
 *     protecting investments against emerging cryptographic threats.
 *
 * Target Market Segments:
 * - Financial Services (Banks, Investment Firms, Insurance Providers)
 * - Healthcare and Pharmaceuticals (Hospitals, Research Institutions, Pharma Companies)
 * - Government and Defense (Federal, State, Local Agencies, Defense Contractors)
 * - Critical Infrastructure (Energy, Utilities, Telecommunications)
 * - Technology and SaaS Providers (Cloud Providers, Software Vendors)
 * - Legal and Professional Services
 *
 * This service layer acts as the centralized control plane for all cryptographic primitives and
 * their orchestration within the AegisGuard™ ecosystem, ensuring consistency, security, and compliance
 * across all integrated modules and client applications.
 */

// Re-import necessary components/types from the core engine for dependency management
import {
    CryptoOperationType,
    KeyUsagePolicy,
    DataSensitivityLevel,
    KeyMetadata,
    CryptographicContext,
    ExternalServiceType,
    ConfigurationManager,
    auditLoggerService,
    dataEncryptorDecryptionOrchestrator,
    configurationManager,
    aegisGuardLogger
} from './coreCryptoEngine';

// --- Policy Schema Definitions (Based on the core engine's needs) ---

/**
 * @interface AccessControlPolicy
 * Defines granular permissions for cryptographic operations based on user/app context.
 */
export interface AccessControlPolicy {
    policyId: string;
    name: string;
    description: string;
    appliesTo: {
        tenantId?: string;
        applicationId?: string;
        userId?: string;
    };
    requiredPermissions: {
        operation: CryptoOperationType;
        keyUsage?: KeyUsagePolicy;
        minKeyLength?: number;
    }[];
    conditions: {
        contextAttribute: keyof CryptographicContext;
        expectedValue: any;
        checkType: 'EQUALS' | 'CONTAINS' | 'GREATER_THAN' | 'LESS_THAN';
    }[];
    priority: number; // Lower number means higher priority
    isEnabled: boolean;
    version: number;
    lastModified: string; // ISO Date
}

/**
 * @interface KeyLifecyclePolicy
 * Governs key rotation, aging, and destruction schedules.
 */
export interface KeyLifecyclePolicy {
    policyId: string;
    name: string;
    appliesToKeyIdPattern: string; // Regex or glob pattern for KeyMetadata.keyId
    rotationIntervalDays: number;
    maxKeyAgeDays: number;
    destructionGracePeriodDays: number; // Time between disabling and physical shredding
    defaultUsage: KeyUsagePolicy;
    requiredStorage: KeyStorageLocation[];
    version: number;
    isEnabled: boolean;
    lastModified: string;
}

/**
 * @interface DataClassificationPolicy
 * Defines rules for classifying data and setting protective measures based on content/context.
 */
export interface DataClassificationPolicy {
    policyId: string;
    name: string;
    description: string;
    detectionRules: {
        dataCategoryRegex: string; // Matches data structure or content (e.g., credit card format, specific keywords)
        sensitivityLevelOverride: DataSensitivityLevel;
        triggerExternalScan: ExternalServiceType[]; // Which scanners to trigger on match
    }[];
    defaultSensitivity: DataSensitivityLevel;
    version: number;
    isEnabled: boolean;
    lastModified: string;
}

// --- Mock Policy Storage ---
// In a real system, these would be stored in a secure, versioned database accessible by the Policy Engine.
let internalAccessPolicies: AccessControlPolicy[] = [];
let internalLifecyclePolicies: KeyLifecyclePolicy[] = [];
let internalClassificationPolicies: DataClassificationPolicy[] = [];

/**
 * Translates a natural language request into a formal AccessControlPolicy object.
 * This function relies heavily on sophisticated NLP/LLM parsing (simulated here via structured keywords).
 * @param naturalLanguageRequest The user's request (e.g., "Only admins in the EU cluster can decrypt SECRET data using 4096-bit keys").
 * @param context The context of the request (e.g., who is asking, for which tenant).
 * @returns A promise resolving to a structured AccessControlPolicy object.
 */
export const generateAccessControlPolicyFromNLP = async (
    naturalLanguageRequest: string,
    context: CryptographicContext
): Promise<AccessControlPolicy> => {
    aegisGuardLogger.info(`Attempting to parse natural language request for Access Control Policy: "${naturalLanguageRequest}"`, { context });

    // --- LLM/NLP Simulation Layer ---
    // In a production AegisGuard™ system, this section would invoke a secure, fine-tuned LLM
    // (running in a secure enclave or on an air-gapped system) to parse the intent,
    // extract entities (key usage, data sensitivity, region), and structure the JSON.

    const parsed = {
        name: `NLP-Generated-Access-${Date.now()}`,
        description: `Policy derived from user request: ${naturalLanguageRequest.substring(0, 50)}...`,
        appliesTo: { tenantId: context.tenantId },
        requiredPermissions: [],
        conditions: [],
        priority: 100, // Default low priority for generated policies
        isEnabled: true,
        version: 1,
        lastModified: new Date().toISOString(),
    };

    // --- Rule Extraction Heuristics (Simulated NLP Output) ---
    const lowerReq = naturalLanguageRequest.toLowerCase();

    // 1. Extract Operation/Usage
    if (lowerReq.includes('decrypt') || lowerReq.includes('unencrypt')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Decrypt, keyUsage: KeyUsagePolicy.DecryptionOnly });
    } else if (lowerReq.includes('encrypt') || lowerReq.includes('seal')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Encrypt, keyUsage: KeyUsagePolicy.EncryptionOnly });
    } else if (lowerReq.includes('sign') || lowerReq.includes('authenticate')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Sign, keyUsage: KeyUsagePolicy.SigningOnly });
    } else if (lowerReq.includes('verify') || lowerReq.includes('check signature')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Verify, keyUsage: KeyUsagePolicy.VerificationOnly });
    }

    // 2. Extract Data Sensitivity / Key Strength Hint
    if (lowerReq.includes('top secret') || lowerReq.includes('level 5')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Encrypt, minKeyLength: 4096 }); // Suggesting higher complexity requirement
        parsed.appliesTo.userId = 'SECURE_USER_GROUP'; // Implicitly restrict access
    } else if (lowerReq.includes('secret') || lowerReq.includes('confidential')) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Encrypt, minKeyLength: 256 });
    }

    // 3. Extract Contextual Conditions (Geo-restriction)
    if (lowerReq.includes('eu only') || lowerReq.includes('europe')) {
        parsed.conditions.push({
            contextAttribute: 'geoRestriction',
            expectedValue: 'EU',
            checkType: 'EQUALS'
        });
    } else if (lowerReq.includes('us only') || lowerReq.includes('north america')) {
        parsed.conditions.push({
            contextAttribute: 'geoRestriction',
            expectedValue: 'US',
            checkType: 'EQUALS'
        });
    }

    // Fallback permission if none were explicitly mentioned (e.g., "Allow all operations")
    if (parsed.requiredPermissions.length === 0) {
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Encrypt });
        parsed.requiredPermissions.push({ operation: CryptoOperationType.Decrypt });
    }

    const generatedPolicy: AccessControlPolicy = {
        ...parsed,
        policyId: `NLP-${context.tenantId}-${Date.now()}`,
        priority: 50, // Generated policies get higher priority than defaults
    } as AccessControlPolicy;

    aegisGuardLogger.info(`Successfully parsed request into Access Control Policy structure.`, { policy: generatedPolicy });
    return generatedPolicy;
};

/**
 * Translates a natural language request into a formal KeyLifecyclePolicy object.
 * @param naturalLanguageRequest The user's request (e.g., "Rotate all keys associated with PII data every 180 days and delete them after 1 year of disuse").
 * @param context The context of the request.
 * @returns A promise resolving to a structured KeyLifecyclePolicy object.
 */
export const generateLifecyclePolicyFromNLP = async (
    naturalLanguageRequest: string,
    context: CryptographicContext
): Promise<KeyLifecyclePolicy> => {
    aegisGuardLogger.info(`Attempting to parse natural language request for Key Lifecycle Policy: "${naturalLanguageRequest}"`, { context });

    const lowerReq = naturalLanguageRequest.toLowerCase();

    const rotationDaysMatch = lowerReq.match(/every\s+(\d+)\s+days?/);
    const maxAgeMatch = lowerReq.match(/delete after\s+(\d+)\s+days?/);
    const gracePeriodMatch = lowerReq.match(/grace period of\s+(\d+)\s+days?/);

    let rotationIntervalDays = configurationManager.getSetting('policy.keyRotation.defaultIntervalMillis', 90) / (24 * 60 * 60 * 1000);
    let maxKeyAgeDays = 365 * 5; // Default 5 years
    let destructionGracePeriodDays = 90;

    if (rotationDaysMatch) {
        rotationIntervalDays = parseInt(rotationDaysMatch[1], 10);
    }
    if (maxAgeMatch) {
        maxKeyAgeDays = parseInt(maxAgeMatch[1], 10);
    }
    if (gracePeriodMatch) {
        destructionGracePeriodDays = parseInt(gracePeriodMatch[1], 10);
    }

    // Key Identifier heuristic
    let appliesToKeyIdPattern = '.*'; // Default to all keys in the tenant
    if (lowerReq.includes('pii data')) {
        appliesToKeyIdPattern = '.*CONFIDENTIAL.*';
    } else if (lowerReq.includes('top secret keys')) {
        appliesToKeyIdPattern = '.*TOP_SECRET.*';
    }

    const generatedPolicy: KeyLifecyclePolicy = {
        policyId: `LIFECYCLE-NLP-${context.tenantId}-${Date.now()}`,
        name: `NLP Generated Lifecycle Policy for ${context.tenantId}`,
        appliesToKeyIdPattern: appliesToKeyIdPattern,
        rotationIntervalDays: rotationIntervalDays,
        maxKeyAgeDays: maxKeyAgeDays,
        destructionGracePeriodDays: destructionGracePeriodDays,
        defaultUsage: KeyUsagePolicy.EncryptionOnly, // Defaulting to a safe usage
        requiredStorage: [KeyStorageLocation.CloudKeyManagementService, KeyStorageLocation.HardwareSecurityModule],
        version: 1,
        isEnabled: true,
        lastModified: new Date().toISOString(),
    };

    aegisGuardLogger.info(`Successfully parsed request into Key Lifecycle Policy structure.`, { policy: generatedPolicy });
    return generatedPolicy;
};

/**
 * Translates a natural language request into a formal DataClassificationPolicy object.
 * @param naturalLanguageRequest The user's request (e.g., "Flag all data containing social security numbers or full payment card numbers as TOP_SECRET and trigger DLP scans on match").
 * @param context The context of the request.
 * @returns A promise resolving to a structured DataClassificationPolicy object.
 */
export const generateClassificationPolicyFromNLP = async (
    naturalLanguageRequest: string,
    context: CryptographicContext
): Promise<DataClassificationPolicy> => {
    aegisGuardLogger.info(`Attempting to parse natural language request for Data Classification Policy: "${naturalLanguageRequest}"`, { context });

    const lowerReq = naturalLanguageRequest.toLowerCase();

    const detectionRules: DataClassificationPolicy['detectionRules'] = [];
    let defaultSensitivity: DataSensitivityLevel = DataSensitivityLevel.Confidential;

    // --- Keyword/Regex Extraction ---
    if (lowerReq.includes('social security numbers') || lowerReq.includes('ssn')) {
        detectionRules.push({
            dataCategoryRegex: '\\b\\d{3}[- ]?\\d{2}[- ]?\\d{4}\\b', // Basic SSN pattern
            sensitivityLevelOverride: DataSensitivityLevel.Secret,
            triggerExternalScan: [ExternalServiceType.DataLossPrevention],
        });
    }

    if (lowerReq.includes('payment card numbers') || lowerReq.includes('pci') || lowerReq.includes('pan')) {
        detectionRules.push({
            dataCategoryRegex: '\\b(\\d{4}[- ]?){3}\\d{4}\\b', // Basic 16-digit number pattern
            sensitivityLevelOverride: DataSensitivityLevel.Secret,
            triggerExternalScan: [ExternalServiceType.DataLossPrevention],
        });
    }

    if (lowerReq.includes('top secret')) {
        defaultSensitivity = DataSensitivityLevel.TopSecret;
    }

    const generatedPolicy: DataClassificationPolicy = {
        policyId: `CLASSIFICATION-NLP-${context.tenantId}-${Date.now()}`,
        name: `NLP Classification Policy for ${context.tenantId}`,
        description: `Automatically classifies data based on content matching rules derived from user request.`,
        detectionRules: detectionRules,
        defaultSensitivity: defaultSensitivity,
        version: 1,
        isEnabled: true,
        lastModified: new Date().toISOString(),
    };

    aegisGuardLogger.info(`Successfully parsed request into Data Classification Policy structure.`, { policy: generatedPolicy });
    return generatedPolicy;
};

// --- Policy Management Interface (API Layer Simulation) ---

/**
 * Pushes a newly generated policy into the AegisGuard™ Pro configuration system.
 * @param policy The policy object to register.
 * @param policyType The type of policy being registered.
 * @param context The context for auditing.
 */
export const registerNewPolicy = async (
    policy: AccessControlPolicy | KeyLifecyclePolicy | DataClassificationPolicy,
    policyType: 'ACCESS' | 'LIFECYCLE' | 'CLASSIFICATION',
    context: CryptographicContext
): Promise<void> => {
    aegisGuardLogger.info(`Registering new ${policyType} policy: ${policy.name || (policy as any).policyId}`);

    // In a real environment, this would call a Policy Management Service API
    let policyName = (policy as any).name || (policy as any).policyId;
    let registrationSuccess = true;

    switch (policyType) {
        case 'ACCESS':
            internalAccessPolicies.push(policy as AccessControlPolicy);
            break;
        case 'LIFECYCLE':
            internalLifecyclePolicies.push(policy as KeyLifecyclePolicy);
            break;
        case 'CLASSIFICATION':
            internalClassificationPolicies.push(policy as DataClassificationPolicy);
            break;
    }

    if (registrationSuccess) {
        auditLoggerService.logAuditEvent(
            CryptoOperationType.PolicyManagement,
            { action: 'POLICY_CREATED_VIA_NLP', policyType, policyData: policy },
            context,
            'CRITICAL'
        );
        configurationManager.refreshConfiguration(context); // Trigger refresh after policy change
        aegisGuardLogger.info(`Policy '${policyName}' registered and configuration refreshed.`);
    } else {
        throw new Error(`Failed to register ${policyType} policy: ${policyName}`);
    }
};

/**
 * The primary function for the AI Copilot to generate and register security policies.
 * @param naturalLanguageRequest The user's request in plain English.
 * @param policyTarget The type of policy requested ('ACCESS', 'LIFECYCLE', 'CLASSIFICATION').
 * @param context The operational context.
 * @returns A promise resolving to the registered policy ID.
 */
export const generateAndRegisterPolicy = async (
    naturalLanguageRequest: string,
    policyTarget: 'ACCESS' | 'LIFECYCLE' | 'CLASSIFICATION',
    context: CryptographicContext
): Promise<string> => {
    let generatedPolicy: AccessControlPolicy | KeyLifecyclePolicy | DataClassificationPolicy | null = null;

    switch (policyTarget) {
        case 'ACCESS':
            generatedPolicy = await generateAccessControlPolicyFromNLP(naturalLanguageRequest, context);
            break;
        case 'LIFECYCLE':
            generatedPolicy = await generateLifecyclePolicyFromNLP(naturalLanguageRequest, context);
            break;
        case 'CLASSIFICATION':
            generatedPolicy = await generateClassificationPolicyFromNLP(naturalLanguageRequest, context);
            break;
        default:
            throw new Error(`Unsupported policy target: ${policyTarget}`);
    }

    if (!generatedPolicy) {
        throw new Error(`Policy generation failed for target: ${policyTarget}`);
    }

    await registerNewPolicy(generatedPolicy, policyTarget, context);
    return generatedPolicy.policyId;
};

// --- Placeholder for Policy Enforcement Engine Interface (Required by Core Engine) ---
// The core engine relies on an external engine to check policies. This file provides
// the generation mechanism for the policies that engine consumes.

/**
 * @class PolicyGeneratorService
 * Public interface for policy generation features exposed to the AI Copilot layer.
 */
export class PolicyGeneratorService {
    private static instance: PolicyGeneratorService;

    private constructor() {
        aegisGuardLogger.info('PolicyGeneratorService initialized. Ready to translate intent to policy.');
    }

    public static getInstance(): PolicyGeneratorService {
        if (!PolicyGeneratorService.instance) {
            PolicyGeneratorService.instance = new PolicyGeneratorService();
        }
        return PolicyGeneratorService.instance;
    }

    /**
     * Primary entry point for NLP-to-Policy translation.
     * @param request Natural language description of the desired policy.
     * @param targetPolicyType Which type of policy to generate ('ACCESS', 'LIFECYCLE', 'CLASSIFICATION').
     * @param context Operational context for the request (tenant, app, user).
     * @returns The ID of the newly created and registered policy.
     */
    public async generateAndApplyPolicy(
        request: string,
        targetPolicyType: 'ACCESS' | 'LIFECYCLE' | 'CLASSIFICATION',
        context: CryptographicContext
    ): Promise<string> {
        aegisGuardLogger.info(`Policy generation requested for type: ${targetPolicyType}`);
        return generateAndRegisterPolicy(request, targetPolicyType, context);
    }

    // --- Getter for Testing/Inspection ---
    public getAccessPolicies(): AccessControlPolicy[] {
        return internalAccessPolicies;
    }
    public getLifecyclePolicies(): KeyLifecyclePolicy[] {
        return internalLifecyclePolicies;
    }
    public getClassificationPolicies(): DataClassificationPolicy[] {
        return internalClassificationPolicies;
    }
}

export const policyGeneratorService = PolicyGeneratorService.getInstance();

// Exporting types directly for external use by the AI response parsing layer
export * from './types'; // Assuming types like CryptoOperationType etc., are in types.ts or exported above

// End of file
// This file establishes the IP core of the AI Copilot's ability to dynamically shape the security posture through natural language.