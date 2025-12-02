import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext'; // Assuming DataContext might be used for global state/mocks
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// --- NEW DATA MODELS / INTERFACES (Derived from AegisGuardCrypto.ts and expanded) ---
// Note: These types are duplicated here for the component's self-contained definition.
// In a larger project, these would be imported from a shared `types` module.
import {
    KeyUsagePolicy,
    DataSensitivityLevel,
    KeyStorageLocation,
    ExternalServiceType,
    CryptographicContext, // Not directly used in UI, but good for understanding policy scope
} from '../../aegis-guard-crypto/src/AegisGuardCrypto';

/**
 * @enum {string} PolicyType - Defines the main categories of data protection policies.
 * This is crucial for dynamic form rendering and policy enforcement logic.
 */
export enum PolicyType {
    KeyUsage = 'KEY_USAGE', // Controls how cryptographic keys can be used
    DataHandling = 'DATA_HANDLING', // Dictates encryption, retention, geo-residency for data
    AccessControl = 'ACCESS_CONTROL', // Who/what can access keys or data under specific conditions
    DataResidency = 'DATA_RESIDENCY', // Strict rules for geographical data storage
    KeyLifecycle = 'KEY_LIFECYCLE', // Key rotation, archival, and shredding schedules
    GeneralSecurity = 'GENERAL_SECURITY', // Broad security controls not fitting other categories
}

/**
 * @enum {string} ComplianceStandard - Enumerates common regulatory and industry compliance standards.
 * Policies are often designed to meet these specific requirements.
 */
export enum ComplianceStandard {
    GDPR = 'GDPR',
    HIPAA = 'HIPAA',
    PCI_DSS = 'PCI_DSS',
    SOX = 'SOX',
    CCPA = 'CCPA',
    FEDRAMP = 'FEDRAMP',
    NIST_800_53 = 'NIST_800_53',
    ISO_27001 = 'ISO_27001',
    INTERNAL_CITIBANK = 'INTERNAL_CITIBANK', // Custom internal standard
    OTHER = 'OTHER',
}

/**
 * @interface DataProtectionPolicy - Represents a comprehensive data protection policy.
 * This is the central data model for this management page.
 */
export interface DataProtectionPolicy {
    id: string;
    name: string;
    description: string;
    type: PolicyType; // e.g., KEY_USAGE, DATA_HANDLING
    version: number;
    isActive: boolean;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    lastReviewedAt?: string; // ISO string (when it was last explicitly reviewed)
    nextReviewAt?: string; // ISO string (scheduled date for next review)
    reviewCycleInDays: number; // e.g., 90, 180, 365

    // Scope of the policy: who/what/where does this policy apply to?
    appliesToTenantId: string[]; // e.g., ['ALL', 'tenant-123']
    appliesToApplicationId: string[]; // e.g., ['ALL', 'app-abc']
    appliesToUserId?: string[]; // Optional: for user-specific access policies, e.g., ['group-admin']
    appliesToDataSensitivity?: DataSensitivityLevel[]; // For DATA_HANDLING policies

    // --- Policy Rules (fields vary based on `type`) ---

    // For PolicyType.KeyUsage
    targetKeyIdPrefix?: string; // e.g., 'AGK-FINANCE-' - specific keys targeted
    allowedKeyUsages?: KeyUsagePolicy[];
    disallowedKeyUsages?: KeyUsagePolicy[];
    keyAlgorithmConstraints?: string[]; // e.g., ['AES-GCM-256', 'RSA-OAEP-2048']
    keyLengthConstraints?: { min?: number, max?: number }; // in bits

    // For PolicyType.DataHandling
    requiredEncryptionAlgorithm?: string; // e.g., 'AES-GCM-256'
    requiredKeyLength?: number; // in bits
    requiredKeyStorageLocation?: KeyStorageLocation[];
    dataRetentionPeriod?: string; // e.g., '7 years', 'Until revoked', 'Indefinite'
    dataGeoRestriction?: string[]; // e.g., ['EU-ONLY', 'US-WEST']
    dataMaskingRequired?: boolean; // e.g., implies tokenization or redaction for PII

    // For PolicyType.AccessControl
    requiredRoles?: string[]; // Roles/groups allowed to perform operations under this policy
    requiredIPRanges?: string[]; // Allowed source IP ranges for access
    multiFactorAuthRequired?: boolean;
    accessWindow?: { startTime: string, endTime: string, daysOfWeek: number[] }; // e.g., Mon-Fri, 9-5

    // For PolicyType.KeyLifecycle
    keyRotationIntervalDays?: number; // e.g., 90, 180, 365
    keyArchivalPolicy?: 'AFTER_ROTATION' | 'AFTER_EXPIRATION' | 'NEVER';
    keyShreddingDelayDays?: number; // After archival, how long until shredded permanently

    // Compliance & Auditing
    complianceStandards: ComplianceStandard[]; // List of standards this policy helps meet
    auditLevel: 'NONE' | 'BASIC' | 'FULL' | 'CRITICAL_ONLY';
    externalMonitoringIntegration?: ExternalServiceType[]; // e.g., SIEM, ThreatIntelligence
}

// --- MOCK DATA FOR POLICIES ---
export let MOCK_POLICIES: DataProtectionPolicy[] = [
    {
        id: 'pol-kyc-enc-001',
        name: 'KYC Data Encryption Policy',
        description: 'Ensures all Know Your Customer (KYC) sensitive data is encrypted using AES-GCM-256 and stored in HSM-backed KMS.',
        type: PolicyType.DataHandling,
        version: 1,
        isActive: true,
        createdAt: '2023-01-10T10:00:00Z',
        updatedAt: '2023-01-10T10:00:00Z',
        reviewCycleInDays: 365,
        appliesToTenantId: ['ALL'],
        appliesToApplicationId: ['kyc-service', 'onboarding-app'],
        appliesToDataSensitivity: [DataSensitivityLevel.Secret],
        requiredEncryptionAlgorithm: 'AES-GCM',
        requiredKeyLength: 256,
        requiredKeyStorageLocation: [KeyStorageLocation.HardwareSecurityModule, KeyStorageLocation.CloudKeyManagementService],
        dataRetentionPeriod: '10 years',
        dataGeoRestriction: [],
        dataMaskingRequired: true,
        complianceStandards: [ComplianceStandard.GDPR, ComplianceStandard.CCPA, ComplianceStandard.NIST_800_53],
        auditLevel: 'FULL',
    },
    {
        id: 'pol-fin-usage-002',
        name: 'Financial Transaction Key Usage Policy',
        description: 'Keys used for financial transactions can only be used for encryption/decryption, not signing, to prevent misuse.',
        type: PolicyType.KeyUsage,
        version: 2,
        isActive: true,
        createdAt: '2022-03-01T08:00:00Z',
        updatedAt: '2023-06-15T14:30:00Z',
        lastReviewedAt: '2023-06-10T09:00:00Z',
        nextReviewAt: '2024-06-10T09:00:00Z',
        reviewCycleInDays: 365,
        appliesToTenantId: ['ALL'],
        appliesToApplicationId: ['payment-gateway'],
        targetKeyIdPrefix: 'AGK-FINANCE-',
        allowedKeyUsages: [KeyUsagePolicy.EncryptionOnly, KeyUsagePolicy.DecryptionOnly],
        disallowedKeyUsages: [KeyUsagePolicy.Sign, KeyUsagePolicy.DerivationOnly],
        keyAlgorithmConstraints: ['AES-GCM'],
        keyLengthConstraints: { min: 256 },
        complianceStandards: [ComplianceStandard.PCI_DSS, ComplianceStandard.SOX],
        auditLevel: 'CRITICAL_ONLY',
    },
    {
        id: 'pol-eu-residency-003',
        name: 'EU Data Residency Policy',
        description: 'All customer data originating from EU must be processed and stored exclusively within EU data centers.',
        type: PolicyType.DataResidency,
        version: 1,
        isActive: true,
        createdAt: '2023-02-20T11:00:00Z',
        updatedAt: '2023-02-20T11:00:00Z',
        reviewCycleInDays: 180,
        appliesToTenantId: ['EU-Tenants'],
        appliesToApplicationId: ['ALL'],
        appliesToDataSensitivity: [DataSensitivityLevel.Confidential, DataSensitivityLevel.Secret, DataSensitivityLevel.TopSecret],
        dataGeoRestriction: ['EU-ONLY'],
        complianceStandards: [ComplianceStandard.GDPR],
        auditLevel: 'FULL',
        externalMonitoringIntegration: [ExternalServiceType.ComplianceReporting],
    },
    {
        id: 'pol-admin-access-004',
        name: 'Admin Key Access Control Policy',
        description: 'Access to master keys for administrators requires MFA and is restricted to corporate IP ranges.',
        type: PolicyType.AccessControl,
        version: 1,
        isActive: true,
        createdAt: '2023-04-05T09:00:00Z',
        updatedAt: '2023-04-05T09:00:00Z',
        reviewCycleInDays: 90,
        appliesToTenantId: ['ALL'],
        appliesToApplicationId: ['key-management-console'],
        appliesToUserId: ['AG-Admins'],
        requiredRoles: ['crypto_admin', 'security_manager'],
        requiredIPRanges: ['10.0.0.0/8', '172.16.0.0/12'],
        multiFactorAuthRequired: true,
        complianceStandards: [ComplianceStandard.NIST_800_53, ComplianceStandard.ISO_27001],
        auditLevel: 'CRITICAL_ONLY',
    },
    {
        id: 'pol-general-keyrot-005',
        name: 'General Purpose Key Rotation Policy',
        description: 'All general-purpose encryption keys must be rotated every 90 days with a 30-day shredding delay after archival.',
        type: PolicyType.KeyLifecycle,
        version: 1,
        isActive: true,
        createdAt: '2023-05-12T13:00:00Z',
        updatedAt: '2023-05-12T13:00:00Z',
        reviewCycleInDays: 180,
        appliesToTenantId: ['ALL'],
        appliesToApplicationId: ['ALL'],
        appliesToDataSensitivity: [DataSensitivityLevel.Internal, DataSensitivityLevel.Confidential],
        keyRotationIntervalDays: 90,
        keyArchivalPolicy: 'AFTER_ROTATION',
        keyShreddingDelayDays: 30,
        complianceStandards: [ComplianceStandard.ISO_27001],
        auditLevel: 'BASIC',
    },
    {
        id: 'pol-inactive-test-006',
        name: 'Inactive Test Policy',
        description: 'This is an inactive policy for testing purposes.',
        type: PolicyType.GeneralSecurity,
        version: 1,
        isActive: false,
        createdAt: '2023-07-01T10:00:00Z',
        updatedAt: '2023-07-01T10:00:00Z',
        reviewCycleInDays: 365,
        appliesToTenantId: ['TEST_TENANT'],
        appliesToApplicationId: ['TEST_APP'],
        complianceStandards: [],
        auditLevel: 'NONE',
    },
];

// Assuming MOCK_AUDIT_LOG exists in the same scope or can be imported.
// For this file, we'll define a minimal version.
interface AuditLogEntry {
    id: string;
    timestamp: string;
    userId: string;
    action: string;
    entityType: string;
    entityId: string;
    details: string;
    ipAddress?: string;
    oldValue?: any;
    newValue?: any;
}
export let MOCK_AUDIT_LOG: AuditLogEntry[] = [
    // Example entries for policy management
    {
        id: 'aud-pol-001',
        timestamp: '2023-11-01T10:00:00Z',
        userId: 'admin_user',
        action: 'POLICY_CREATED',
        entityType: 'DataProtectionPolicy',
        entityId: 'pol-kyc-enc-001',
        details: 'Data Protection Policy "KYC Data Encryption Policy" created.',
    },
    {
        id: 'aud-pol-002',
        timestamp: '2023-11-01T10:30:00Z',
        userId: 'admin_user',
        action: 'POLICY_UPDATED',
        entityType: 'DataProtectionPolicy',
        entityId: 'pol-fin-usage-002',
        details: 'Data Protection Policy "Financial Transaction Key Usage Policy" updated. Version changed from 1 to 2.',
        oldValue: { version: 1, allowedKeyUsages: [KeyUsagePolicy.EncryptionOnly] },
        newValue: { version: 2, allowedKeyUsages: [KeyUsagePolicy.EncryptionOnly, KeyUsagePolicy.DecryptionOnly] },
    },
];

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- MOCK API FUNCTIONS ---
export const mockApi = {
    fetchPolicies: async (filters: any = {}): Promise<{ data: DataProtectionPolicy[]; total: number }> => {
        await mockDelay(500);
        let policies = [...MOCK_POLICIES];

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            policies = policies.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.description.toLowerCase().includes(searchTerm) ||
                p.id.toLowerCase().includes(searchTerm)
            );
        }
        if (filters.type && filters.type !== 'All') {
            policies = policies.filter(p => p.type === filters.type);
        }
        if (filters.isActive !== undefined && filters.isActive !== 'All') {
            policies = policies.filter(p => p.isActive === (filters.isActive === 'true'));
        }
        if (filters.complianceStandard && filters.complianceStandard !== 'All') {
            policies = policies.filter(p => p.complianceStandards.includes(filters.complianceStandard));
        }
        return { data: policies, total: policies.length };
    },

    getPolicyById: async (id: string): Promise<DataProtectionPolicy> => {
        await mockDelay(300);
        const policy = MOCK_POLICIES.find(p => p.id === id);
        if (!policy) throw new Error('Policy not found');
        return policy;
    },

    createPolicy: async (policyData: Omit<DataProtectionPolicy, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'lastReviewedAt' | 'nextReviewAt'>): Promise<DataProtectionPolicy> => {
        await mockDelay(400);
        const newPolicy: DataProtectionPolicy = {
            ...policyData,
            id: `pol-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            version: 1,
            isActive: true, // Default to active
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastReviewedAt: new Date().toISOString(), // Initial review
            nextReviewAt: new Date(Date.now() + policyData.reviewCycleInDays * 24 * 60 * 60 * 1000).toISOString(),
        };
        MOCK_POLICIES.push(newPolicy);
        // Add to audit log
        MOCK_AUDIT_LOG.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            userId: 'admin_user',
            action: 'POLICY_CREATED',
            entityType: 'DataProtectionPolicy',
            entityId: newPolicy.id,
            details: `New policy "${newPolicy.name}" (Type: ${newPolicy.type}) created.`,
        });
        return newPolicy;
    },

    updatePolicy: async (id: string, updates: Partial<DataProtectionPolicy>): Promise<DataProtectionPolicy> => {
        await mockDelay(400);
        const index = MOCK_POLICIES.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Policy not found');
        const oldPolicy = MOCK_POLICIES[index];
        const updatedPolicy = {
            ...oldPolicy,
            ...updates,
            version: oldPolicy.version + 1, // Increment version on update
            updatedAt: new Date().toISOString(),
            lastReviewedAt: updates.lastReviewedAt || oldPolicy.lastReviewedAt,
            nextReviewAt: updates.reviewCycleInDays ? new Date(Date.now() + (updates.reviewCycleInDays || oldPolicy.reviewCycleInDays) * 24 * 60 * 60 * 1000).toISOString() : oldPolicy.nextReviewAt,
        };
        MOCK_POLICIES[index] = updatedPolicy;
        // Add to audit log
        MOCK_AUDIT_LOG.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            userId: 'admin_user',
            action: 'POLICY_UPDATED',
            entityType: 'DataProtectionPolicy',
            entityId: updatedPolicy.id,
            details: `Policy "${updatedPolicy.name}" (Type: ${updatedPolicy.type}) updated. Version ${oldPolicy.version} -> ${updatedPolicy.version}.`,
            oldValue: oldPolicy, // Store full old policy for forensic detail
            newValue: updatedPolicy, // Store full new policy
        });
        return updatedPolicy;
    },

    deletePolicy: async (id: string): Promise<{ success: boolean; message: string }> => {
        await mockDelay(300);
        const initialLength = MOCK_POLICIES.length;
        const policyToDelete = MOCK_POLICIES.find(p => p.id === id);
        MOCK_POLICIES = MOCK_POLICIES.filter(p => p.id !== id);
        if (MOCK_POLICIES.length === initialLength) throw new Error('Policy not found for deletion.');
        // Add to audit log
        if (policyToDelete) {
            MOCK_AUDIT_LOG.push({
                id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                timestamp: new Date().toISOString(),
                userId: 'admin_user',
                action: 'POLICY_DELETED',
                entityType: 'DataProtectionPolicy',
                entityId: policyToDelete.id,
                details: `Policy "${policyToDelete.name}" (Type: ${policyToDelete.type}) deleted.`,
                oldValue: policyToDelete,
            });
        }
        return { success: true, message: 'Policy deleted.' };
    },
};

// --- REUSABLE UTILITY HOOKS (copied/adapted from LoanOriginationPage.tsx) ---
export function usePagination<T>(data: T[], itemsPerPage: number) {
    const [currentPage, setCurrentPage] = useState(1);
    const maxPage = Math.ceil(data.length / itemsPerPage);

    const currentData = useMemo(() => {
        const begin = (currentPage - 1) * itemsPerPage;
        const end = begin + itemsPerPage;
        return data.slice(begin, end);
    }, [currentPage, data, itemsPerPage]);

    const next = useCallback(() => {
        setCurrentPage((prev) => Math.min(prev + 1, maxPage));
    }, [maxPage]);

    const prev = useCallback(() => {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
    }, []);

    const jump = useCallback((page: number) => {
        const pageNumber = Math.max(1, page);
        setCurrentPage(() => Math.min(pageNumber, maxPage));
    }, [maxPage]);

    return { next, prev, jump, currentData, currentPage, maxPage };
}

export function useSort<T>(data: T[], config: { key: keyof T; direction: 'ascending' | 'descending' } | null) {
    const [sortConfig, setSortConfig] = useState(config);

    const sortedData = useMemo(() => {
        let sortableItems = [...data];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];

                // Handle null/undefined values by pushing them to the end
                if (aValue === null || aValue === undefined) return sortConfig.direction === 'ascending' ? 1 : -1;
                if (bValue === null || bValue === undefined) return sortConfig.direction === 'ascending' ? -1 : 1;

                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    // Special handling for ISO date strings
                    if (new Date(aValue).toString() !== 'Invalid Date' && new Date(bValue).toString() !== 'Invalid Date') {
                        const dateA = new Date(aValue);
                        const dateB = new Date(bValue);
                        return sortConfig.direction === 'ascending' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
                    }
                    return sortConfig.direction === 'ascending' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                if (typeof aValue === 'number' && typeof bValue === 'number') {
                    return sortConfig.direction === 'ascending' ? aValue - bValue : bValue - aValue;
                }
                if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
                    return sortConfig.direction === 'ascending' ? (aValue === bValue ? 0 : aValue ? -1 : 1) : (aValue === bValue ? 0 : aValue ? 1 : -1);
                }
                // Fallback for other comparable types
                if (String(aValue) < String(bValue)) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (String(aValue) > String(bValue)) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [data, sortConfig]);

    const requestSort = useCallback((key: keyof T) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    }, [sortConfig]);

    return { sortedData, requestSort, sortConfig };
}

export function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

// --- REUSABLE UI COMPONENTS (copied/adapted from LoanOriginationPage.tsx) ---
export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' }> = ({ isOpen, onClose, title, children, size = 'xl' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl', '2xl': 'max-w-2xl', '3xl': 'max-w-3xl', '4xl': 'max-w-4xl'
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl w-full ${sizeClasses[size]} mx-auto`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                </div>
                <div className="p-6 max-h-[80vh] overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const Table: React.FC<{
    headers: { key: string; label: string; sortable?: boolean; className?: string }[];
    data: any[];
    renderRow: (item: any) => React.ReactNode;
    onSort?: (key: string) => void;
    sortConfig?: { key: string; direction: 'ascending' | 'descending' } | null;
    rowKeyExtractor?: (item: any) => string | number;
}> = ({ headers, data, renderRow, onSort, sortConfig, rowKeyExtractor = (item) => item.id || Math.random() }) => {
    return (
        <div className="overflow-x-auto rounded-lg border border-gray-700">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        {headers.map((header) => (
                            <th
                                key={header.key}
                                scope="col"
                                className={`px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider ${header.sortable ? 'cursor-pointer hover:bg-gray-600' : ''} ${header.className || ''}`}
                                onClick={() => header.sortable && onSort && onSort(header.key)}
                            >
                                {header.label}
                                {header.sortable && sortConfig?.key === header.key && (
                                    <span className="ml-1">{sortConfig.direction === 'ascending' ? '▲' : '▼'}</span>
                                )}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={headers.length} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                                No data available.
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr key={rowKeyExtractor(item)} className="hover:bg-gray-700">
                                {renderRow(item)}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export const Pagination: React.FC<{
    currentPage: number;
    maxPage: number;
    next: () => void;
    prev: () => void;
    jump: (page: number) => void;
}> = ({ currentPage, maxPage, next, prev, jump }) => {
    const pageNumbers = useMemo(() => {
        const pages: (number | string)[] = [];
        if (maxPage <= 5) {
            for (let i = 1; i <= maxPage; i++) pages.push(i);
        } else {
            const start = Math.max(1, currentPage - 1);
            const end = Math.min(maxPage, currentPage + 1);

            if (start > 1) {
                pages.push(1);
                if (start > 2) pages.push('...');
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            if (end < maxPage) {
                if (end < maxPage - 1) pages.push('...');
                pages.push(maxPage);
            }
        }
        return Array.from(new Set(pages)); // Remove duplicates
    }, [currentPage, maxPage]);

    return (
        <nav className="mt-4 flex items-center justify-between text-white">
            <button onClick={prev} disabled={currentPage === 1} className="px-3 py-1 bg-gray-700 rounded-md disabled:opacity-50 hover:bg-gray-600 transition-colors duration-200">Previous</button>
            <ul className="flex space-x-2">
                {pageNumbers.map((page, index) => (
                    <li key={index}>
                        {typeof page === 'number' ? (
                            <button
                                onClick={() => jump(page)}
                                className={`px-3 py-1 rounded-md ${currentPage === page ? 'bg-cyan-600' : 'bg-gray-700 hover:bg-gray-600'} transition-colors duration-200`}
                            >
                                {page}
                            </button>
                        ) : (
                            <span className="px-3 py-1 text-gray-400">...</span>
                        )}
                    </li>
                ))}
            </ul>
            <button onClick={next} disabled={currentPage === maxPage} className="px-3 py-1 bg-gray-700 rounded-md disabled:opacity-50 hover:bg-gray-600 transition-colors duration-200">Next</button>
        </nav>
    );
};

export const FilterDropdown: React.FC<{
    label: string;
    options: { value: string; label: string }[];
    selectedValue: string;
    onChange: (value: string) => void;
    className?: string;
    includeAllOption?: boolean;
    allOptionLabel?: string;
}> = ({ label, options, selectedValue, onChange, className, includeAllOption = true, allOptionLabel = 'All' }) => {
    const allOptions = includeAllOption ? [{ value: 'All', label: allOptionLabel }, ...options] : options;
    return (
        <div className={`flex flex-col ${className}`}>
            <label htmlFor={`filter-${label.replace(/\s/g, '-')}`} className="text-sm font-medium text-gray-300 mb-1">{label}</label>
            <select
                id={`filter-${label.replace(/\s/g, '-')}`}
                value={selectedValue}
                onChange={(e) => onChange(e.target.value)}
                className="bg-gray-700/50 text-white border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%239CA3AF' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3E%3C/svg%3E")`, backgroundSize: '1.5em 1.5em' }}
            >
                {allOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        </div>
    );
};

// --- POLICY-SPECIFIC COMPONENTS ---

export const PolicyForm: React.FC<{
    policy: DataProtectionPolicy | null;
    onSubmit: (policyData: DataProtectionPolicy) => void;
    onCancel: () => void;
    isLoading: boolean;
}> = ({ policy, onSubmit, onCancel, isLoading }) => {
    const [formData, setFormData] = useState<DataProtectionPolicy>(policy || {
        id: '', name: '', description: '', type: PolicyType.GeneralSecurity,
        version: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        reviewCycleInDays: 365,
        appliesToTenantId: ['ALL'], appliesToApplicationId: ['ALL'],
        complianceStandards: [], auditLevel: 'BASIC',
    });

    useEffect(() => {
        setFormData(policy || {
            id: '', name: '', description: '', type: PolicyType.GeneralSecurity,
            version: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            reviewCycleInDays: 365,
            appliesToTenantId: ['ALL'], appliesToApplicationId: ['ALL'],
            complianceStandards: [], auditLevel: 'BASIC',
        });
    }, [policy]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = e.target as HTMLInputElement;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleArrayChange = (name: keyof DataProtectionPolicy, value: string, enumType?: any) => {
        const parsedArray = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
        setFormData(prev => ({
            ...prev,
            [name]: enumType ? parsedArray.filter(item => Object.values(enumType).includes(item)) : parsedArray
        }));
    };

    const handleNumberChange = (name: keyof DataProtectionPolicy, value: string) => {
        setFormData(prev => ({
            ...prev,
            [name]: value === '' ? undefined : parseInt(value, 10)
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const PolicyTypeOptions = useMemo(() => Object.values(PolicyType).map(type => ({ value: type, label: type.replace(/_/g, ' ') })), []);
    const ComplianceStandardOptions = useMemo(() => Object.values(ComplianceStandard).map(std => ({ value: std, label: std.replace(/_/g, ' ') })), []);
    const DataSensitivityOptions = useMemo(() => Object.values(DataSensitivityLevel).map(level => ({ value: level, label: level.replace(/_/g, ' ') })), []);
    const KeyUsagePolicyOptions = useMemo(() => Object.values(KeyUsagePolicy).map(usage => ({ value: usage, label: usage.replace(/_/g, ' ') })), []);
    const KeyStorageLocationOptions = useMemo(() => Object.values(KeyStorageLocation).map(loc => ({ value: loc, label: loc.replace(/_/g, ' ') })), []);
    const ExternalServiceTypeOptions = useMemo(() => Object.values(ExternalServiceType).map(type => ({ value: type, label: type.replace(/_/g, ' ') })), []);

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-white">
            {/* General Policy Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Policy Name</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="type" className="block text-sm font-medium text-gray-300">Policy Type</label>
                    <select id="type" name="type" value={formData.type} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%239CA3AF' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3E%3C/svg%3E")`, backgroundSize: '1.5em 1.5em' }}>
                        {PolicyTypeOptions.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
                    <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={3} required
                              className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                </div>
                <div>
                    <label htmlFor="reviewCycleInDays" className="block text-sm font-medium text-gray-300">Review Cycle (Days)</label>
                    <input type="number" id="reviewCycleInDays" name="reviewCycleInDays" value={formData.reviewCycleInDays} onChange={handleChange} required min="1"
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="complianceStandards" className="block text-sm font-medium text-gray-300">Compliance Standards (comma-separated)</label>
                    <input type="text" id="complianceStandards" name="complianceStandards" value={formData.complianceStandards.join(', ')} onChange={(e) => handleArrayChange('complianceStandards', e.target.value, ComplianceStandard)}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
            </div>

            {/* Scope of Policy */}
            <div className="pt-4 border-t border-gray-700 space-y-4">
                <h4 className="text-lg font-semibold text-white">Policy Scope</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="appliesToTenantId" className="block text-sm font-medium text-gray-300">Applies To Tenant IDs (comma-separated, 'ALL' for global)</label>
                        <input type="text" id="appliesToTenantId" name="appliesToTenantId" value={formData.appliesToTenantId.join(', ')} onChange={(e) => handleArrayChange('appliesToTenantId', e.target.value)}
                               className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                    </div>
                    <div>
                        <label htmlFor="appliesToApplicationId" className="block text-sm font-medium text-gray-300">Applies To Application IDs (comma-separated, 'ALL' for global)</label>
                        <input type="text" id="appliesToApplicationId" name="appliesToApplicationId" value={formData.appliesToApplicationId.join(', ')} onChange={(e) => handleArrayChange('appliesToApplicationId', e.target.value)}
                               className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                    </div>
                    {formData.type === PolicyType.AccessControl && (
                        <div>
                            <label htmlFor="appliesToUserId" className="block text-sm font-medium text-gray-300">Applies To User/Group IDs (comma-separated)</label>
                            <input type="text" id="appliesToUserId" name="appliesToUserId" value={formData.appliesToUserId?.join(', ') || ''} onChange={(e) => handleArrayChange('appliesToUserId', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                    )}
                    {(formData.type === PolicyType.DataHandling || formData.type === PolicyType.DataResidency || formData.type === PolicyType.KeyLifecycle) && (
                        <div>
                            <label htmlFor="appliesToDataSensitivity" className="block text-sm font-medium text-gray-300">Applies To Data Sensitivity (comma-separated)</label>
                            <input type="text" id="appliesToDataSensitivity" name="appliesToDataSensitivity" value={formData.appliesToDataSensitivity?.join(', ') || ''} onChange={(e) => handleArrayChange('appliesToDataSensitivity', e.target.value, DataSensitivityLevel)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                    )}
                </div>
            </div>

            {/* Dynamic Policy Rules Section */}
            <div className="pt-4 border-t border-gray-700 space-y-4">
                <h4 className="text-lg font-semibold text-white">Policy Rules (Type: {formData.type.replace(/_/g, ' ')})</h4>

                {/* PolicyType.KeyUsage */}
                {formData.type === PolicyType.KeyUsage && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="targetKeyIdPrefix" className="block text-sm font-medium text-gray-300">Target Key ID Prefix</label>
                            <input type="text" id="targetKeyIdPrefix" name="targetKeyIdPrefix" value={formData.targetKeyIdPrefix || ''} onChange={handleChange}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="keyAlgorithmConstraints" className="block text-sm font-medium text-gray-300">Key Algorithms (comma-separated)</label>
                            <input type="text" id="keyAlgorithmConstraints" name="keyAlgorithmConstraints" value={formData.keyAlgorithmConstraints?.join(', ') || ''} onChange={(e) => handleArrayChange('keyAlgorithmConstraints', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="allowedKeyUsages" className="block text-sm font-medium text-gray-300">Allowed Key Usages (comma-separated)</label>
                            <input type="text" id="allowedKeyUsages" name="allowedKeyUsages" value={formData.allowedKeyUsages?.join(', ') || ''} onChange={(e) => handleArrayChange('allowedKeyUsages', e.target.value, KeyUsagePolicy)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="disallowedKeyUsages" className="block text-sm font-medium text-gray-300">Disallowed Key Usages (comma-separated)</label>
                            <input type="text" id="disallowedKeyUsages" name="disallowedKeyUsages" value={formData.disallowedKeyUsages?.join(', ') || ''} onChange={(e) => handleArrayChange('disallowedKeyUsages', e.target.value, KeyUsagePolicy)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="keyLengthConstraintsMin" className="block text-sm font-medium text-gray-300">Min Key Length (bits)</label>
                            <input type="number" id="keyLengthConstraintsMin" name="keyLengthConstraintsMin" value={formData.keyLengthConstraints?.min || ''} onChange={(e) => setFormData(prev => ({ ...prev, keyLengthConstraints: { ...prev.keyLengthConstraints, min: parseInt(e.target.value, 10) || undefined } }))}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="keyLengthConstraintsMax" className="block text-sm font-medium text-gray-300">Max Key Length (bits)</label>
                            <input type="number" id="keyLengthConstraintsMax" name="keyLengthConstraintsMax" value={formData.keyLengthConstraints?.max || ''} onChange={(e) => setFormData(prev => ({ ...prev, keyLengthConstraints: { ...prev.keyLengthConstraints, max: parseInt(e.target.value, 10) || undefined } }))}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                    </div>
                )}

                {/* PolicyType.DataHandling */}
                {formData.type === PolicyType.DataHandling && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="requiredEncryptionAlgorithm" className="block text-sm font-medium text-gray-300">Required Encryption Algorithm</label>
                            <input type="text" id="requiredEncryptionAlgorithm" name="requiredEncryptionAlgorithm" value={formData.requiredEncryptionAlgorithm || ''} onChange={handleChange}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="requiredKeyLength" className="block text-sm font-medium text-gray-300">Required Key Length (bits)</label>
                            <input type="number" id="requiredKeyLength" name="requiredKeyLength" value={formData.requiredKeyLength || ''} onChange={(e) => handleNumberChange('requiredKeyLength', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="requiredKeyStorageLocation" className="block text-sm font-medium text-gray-300">Required Key Storage Location (comma-separated)</label>
                            <input type="text" id="requiredKeyStorageLocation" name="requiredKeyStorageLocation" value={formData.requiredKeyStorageLocation?.join(', ') || ''} onChange={(e) => handleArrayChange('requiredKeyStorageLocation', e.target.value, KeyStorageLocation)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="dataRetentionPeriod" className="block text-sm font-medium text-gray-300">Data Retention Period (e.g., "7 years", "Indefinite")</label>
                            <input type="text" id="dataRetentionPeriod" name="dataRetentionPeriod" value={formData.dataRetentionPeriod || ''} onChange={handleChange}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="dataGeoRestriction" className="block text-sm font-medium text-gray-300">Data Geo-Restrictions (comma-separated)</label>
                            <input type="text" id="dataGeoRestriction" name="dataGeoRestriction" value={formData.dataGeoRestriction?.join(', ') || ''} onChange={(e) => handleArrayChange('dataGeoRestriction', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input type="checkbox" id="dataMaskingRequired" name="dataMaskingRequired" checked={formData.dataMaskingRequired || false} onChange={handleChange}
                                   className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                            <label htmlFor="dataMaskingRequired" className="text-sm font-medium text-gray-300">Data Masking Required</label>
                        </div>
                    </div>
                )}

                {/* PolicyType.AccessControl */}
                {formData.type === PolicyType.AccessControl && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="requiredRoles" className="block text-sm font-medium text-gray-300">Required Roles (comma-separated)</label>
                            <input type="text" id="requiredRoles" name="requiredRoles" value={formData.requiredRoles?.join(', ') || ''} onChange={(e) => handleArrayChange('requiredRoles', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="requiredIPRanges" className="block text-sm font-medium text-gray-300">Required IP Ranges (comma-separated)</label>
                            <input type="text" id="requiredIPRanges" name="requiredIPRanges" value={formData.requiredIPRanges?.join(', ') || ''} onChange={(e) => handleArrayChange('requiredIPRanges', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input type="checkbox" id="multiFactorAuthRequired" name="multiFactorAuthRequired" checked={formData.multiFactorAuthRequired || false} onChange={handleChange}
                                   className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                            <label htmlFor="multiFactorAuthRequired" className="text-sm font-medium text-gray-300">Multi-Factor Auth Required</label>
                        </div>
                        {/* Access Window could be complex with sub-fields for startTime, endTime, daysOfWeek */}
                    </div>
                )}

                {/* PolicyType.DataResidency is largely covered by DataHandling.dataGeoRestriction */}
                {formData.type === PolicyType.DataResidency && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="dataGeoRestriction" className="block text-sm font-medium text-gray-300">Required Geo-Restrictions (comma-separated)</label>
                            <input type="text" id="dataGeoRestriction" name="dataGeoRestriction" value={formData.dataGeoRestriction?.join(', ') || ''} onChange={(e) => handleArrayChange('dataGeoRestriction', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                    </div>
                )}

                {/* PolicyType.KeyLifecycle */}
                {formData.type === PolicyType.KeyLifecycle && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="keyRotationIntervalDays" className="block text-sm font-medium text-gray-300">Key Rotation Interval (Days)</label>
                            <input type="number" id="keyRotationIntervalDays" name="keyRotationIntervalDays" value={formData.keyRotationIntervalDays || ''} onChange={(e) => handleNumberChange('keyRotationIntervalDays', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                        <div>
                            <label htmlFor="keyArchivalPolicy" className="block text-sm font-medium text-gray-300">Key Archival Policy</label>
                            <select id="keyArchivalPolicy" name="keyArchivalPolicy" value={formData.keyArchivalPolicy || ''} onChange={handleChange}
                                    className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
                                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%239CA3AF' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3E%3C/svg%3E")`, backgroundSize: '1.5em 1.5em' }}>
                                <option value="">-- Select --</option>
                                <option value="AFTER_ROTATION">After Rotation</option>
                                <option value="AFTER_EXPIRATION">After Expiration</option>
                                <option value="NEVER">Never</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="keyShreddingDelayDays" className="block text-sm font-medium text-gray-300">Key Shredding Delay (Days after archival)</label>
                            <input type="number" id="keyShreddingDelayDays" name="keyShreddingDelayDays" value={formData.keyShreddingDelayDays || ''} onChange={(e) => handleNumberChange('keyShreddingDelayDays', e.target.value)}
                                   className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                        </div>
                    </div>
                )}
            </div>

            {/* Audit & Monitoring */}
            <div className="pt-4 border-t border-gray-700 space-y-4">
                <h4 className="text-lg font-semibold text-white">Audit & Monitoring</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="auditLevel" className="block text-sm font-medium text-gray-300">Audit Level</label>
                        <select id="auditLevel" name="auditLevel" value={formData.auditLevel} onChange={handleChange} required
                                className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
                                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%239CA3AF' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3E%3C/svg%3E")`, backgroundSize: '1.5em 1.5em' }}>
                            <option value="NONE">None</option>
                            <option value="BASIC">Basic</option>
                            <option value="FULL">Full</option>
                            <option value="CRITICAL_ONLY">Critical Only</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="externalMonitoringIntegration" className="block text-sm font-medium text-gray-300">External Monitoring Integration (comma-separated)</label>
                        <input type="text" id="externalMonitoringIntegration" name="externalMonitoringIntegration" value={formData.externalMonitoringIntegration?.join(', ') || ''} onChange={(e) => handleArrayChange('externalMonitoringIntegration', e.target.value, ExternalServiceType)}
                               className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                    </div>
                    <div className="flex items-center space-x-2 md:col-span-2">
                        <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange}
                               className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                        <label htmlFor="isActive" className="text-sm font-medium text-gray-300">Active Policy</label>
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-gray-700 flex justify-end space-x-3">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors duration-200">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white font-medium disabled:opacity-50 transition-colors duration-200">
                    {isLoading ? 'Saving...' : (policy ? 'Update Policy' : 'Create Policy')}
                </button>
            </div>
        </form>
    );
};


// --- Policy Management Dashboard Widgets ---
export const PolicyStatusOverview: React.FC<{ policies: DataProtectionPolicy[] }> = ({ policies }) => {
    const totalPolicies = policies.length;
    const activePolicies = policies.filter(p => p.isActive).length;
    const inactivePolicies = totalPolicies - activePolicies;

    const policiesDueForReview = policies.filter(p =>
        p.nextReviewAt && new Date(p.nextReviewAt) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Due within 30 days
        && new Date(p.nextReviewAt) > new Date() // And not already overdue
    ).length;

    const policiesOverdueForReview = policies.filter(p =>
        p.nextReviewAt && new Date(p.nextReviewAt) < new Date()
    ).length;

    const data = [
        { name: 'Active', value: activePolicies },
        { name: 'Inactive', value: inactivePolicies },
    ];
    const COLORS = ['#10B981', '#EF4444']; // Green, Red

    return (
        <Card title="Policy Status Overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-300 mb-4">
                <p><strong>Total Policies:</strong> <span className="text-white">{totalPolicies}</span></p>
                <p><strong>Active:</strong> <span className="text-green-400">{activePolicies}</span></p>
                <p><strong>Inactive:</strong> <span className="text-red-400">{inactivePolicies}</span></p>
                <p><strong>Due for Review (next 30 days):</strong> <span className="text-yellow-400">{policiesDueForReview}</span></p>
                <p className="md:col-span-2"><strong>Overdue for Review:</strong> <span className="text-orange-400">{policiesOverdueForReview}</span></p>
            </div>
            {totalPolicies > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '4px' }} itemStyle={{ color: '#cbd5e0' }} labelStyle={{ color: '#fff' }} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-gray-400 text-center">No policy data to display.</p>
            )}
        </Card>
    );
};

export const PolicyTypeDistribution: React.FC<{ policies: DataProtectionPolicy[] }> = ({ policies }) => {
    const typeCounts = policies.reduce((acc, policy) => {
        acc[policy.type] = (acc[policy.type] || 0) + 1;
        return acc;
    }, {} as Record<PolicyType, number>);

    const data = Object.keys(typeCounts).map(type => ({
        name: (type as PolicyType).replace(/_/g, ' '),
        count: typeCounts[type as PolicyType],
    }));

    const COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6']; // Cyan, Purple, Green, Amber, Red, Blue

    return (
        <Card title="Policy Type Distribution">
            {data.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                        <XAxis dataKey="name" stroke="#cbd5e0" angle={-45} textAnchor="end" height={60} interval={0} />
                        <YAxis stroke="#cbd5e0" />
                        <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '4px' }} itemStyle={{ color: '#cbd5e0' }} labelStyle={{ color: '#fff' }} />
                        <Legend />
                        <Bar dataKey="count" fill="#8884d8">
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-gray-400 text-center">No policy data to display.</p>
            )}
        </Card>
    );
};

export const ComplianceStandardDistribution: React.FC<{ policies: DataProtectionPolicy[] }> = ({ policies }) => {
    const complianceCounts = policies.flatMap(p => p.complianceStandards).reduce((acc, std) => {
        acc[std] = (acc[std] || 0) + 1;
        return acc;
    }, {} as Record<ComplianceStandard, number>);

    const data = Object.keys(complianceCounts).map(std => ({
        name: (std as ComplianceStandard).replace(/_/g, ' '),
        count: complianceCounts[std as ComplianceStandard],
    }));

    const COLORS = ['#4CAF50', '#2196F3', '#FFC107', '#FF9800', '#F44336', '#9C27B0', '#673AB7', '#00BCD4', '#009688'];

    return (
        <Card title="Compliance Standard Adherence">
            {data.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                        <XAxis dataKey="name" stroke="#cbd5e0" angle={-45} textAnchor="end" height={60} interval={0} />
                        <YAxis stroke="#cbd5e0" />
                        <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '4px' }} itemStyle={{ color: '#cbd5e0' }} labelStyle={{ color: '#fff' }} />
                        <Legend />
                        <Bar dataKey="count" fill="#8884d8">
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-gray-400 text-center">No compliance standard data to display.</p>
            )}
        </Card>
    );
};


// --- MAIN VIEW COMPONENT ---
const PolicyManagementPage: React.FC = () => {
    // const context = useContext(DataContext); // Not used directly in this mock, but could be for real data
    const [policies, setPolicies] = useState<DataProtectionPolicy[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);
    const [filterType, setFilterType] = useState('All');
    const [filterIsActive, setFilterIsActive] = useState('All'); // 'All', 'true', 'false'
    const [filterComplianceStandard, setFilterComplianceStandard] = useState('All');

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<DataProtectionPolicy | null>(null);

    const fetchPolicies = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const filters: any = { search: debouncedSearchTerm };
            if (filterType !== 'All') filters.type = filterType;
            if (filterIsActive !== 'All') filters.isActive = filterIsActive;
            if (filterComplianceStandard !== 'All') filters.complianceStandard = filterComplianceStandard;
            const response = await mockApi.fetchPolicies(filters);
            setPolicies(response.data);
        } catch (err: any) {
            setError('Failed to fetch policies: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearchTerm, filterType, filterIsActive, filterComplianceStandard]);

    useEffect(() => {
        fetchPolicies();
    }, [fetchPolicies]);

    const handleCreatePolicy = () => {
        setEditingPolicy(null);
        setIsFormModalOpen(true);
    };

    const handleEditPolicy = (policy: DataProtectionPolicy) => {
        setEditingPolicy(policy);
        setIsFormModalOpen(true);
    };

    const handleDeletePolicy = async (policyId: string) => {
        if (!confirm('Are you sure you want to delete this policy? This action cannot be undone.')) return;
        setIsLoading(true);
        setError(null);
        try {
            await mockApi.deletePolicy(policyId);
            await fetchPolicies();
        } catch (err: any) {
            setError('Failed to delete policy: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePolicyFormSubmit = async (policyData: DataProtectionPolicy) => {
        setIsLoading(true);
        setError(null);
        try {
            if (editingPolicy) {
                await mockApi.updatePolicy(policyData.id, policyData);
            } else {
                // Exclude generated fields from the initial creation payload
                const { id, createdAt, updatedAt, version, lastReviewedAt, nextReviewAt, ...rest } = policyData;
                await mockApi.createPolicy(rest);
            }
            setIsFormModalOpen(false);
            setEditingPolicy(null);
            await fetchPolicies();
        } catch (err: any) {
            setError('Failed to save policy: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const { sortedData, requestSort, sortConfig } = useSort(policies, { key: 'updatedAt', direction: 'descending' });
    const { currentData, currentPage, maxPage, next, prev, jump } = usePagination(sortedData, 10);

    const PolicyTypeOptions = useMemo(() => Object.values(PolicyType).map(type => ({ value: type, label: type.replace(/_/g, ' ') })), []);
    const ComplianceStandardOptions = useMemo(() => Object.values(ComplianceStandard).map(std => ({ value: std, label: std.replace(/_/g, ' ') })), []);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Data Protection Policy Management</h2>

            {/* Dashboard / Overview Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <PolicyStatusOverview policies={policies} />
                <PolicyTypeDistribution policies={policies} />
                <ComplianceStandardDistribution policies={policies} />
                <Card title="Policy Alerts & Recommendations">
                    <p className="text-gray-400">Monitor policy violations and receive AI-driven recommendations for optimization.</p>
                    <ul className="list-disc list-inside text-sm text-yellow-400 mt-2 space-y-1">
                        {policies.filter(p => p.nextReviewAt && new Date(p.nextReviewAt) < new Date()).slice(0, 3).map(p => (
                            <li key={p.id}>Policy "{p.name}" is overdue for review.</li>
                        ))}
                        <li>High volume of data transfers might require new Data Residency policies for APAC region.</li>
                    </ul>
                    <button className="mt-4 w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">View All Alerts</button>
                </Card>
                <Card title="Key Health Metrics">
                    <p className="text-gray-400">Monitor key rotation compliance and cryptographic strength.</p>
                    <ul className="list-disc list-inside text-sm text-gray-300 mt-2 space-y-1">
                        <li>5 keys failed rotation in the last 24 hours.</li>
                        <li>3 policies enforce quantum-resistant algorithms (future-proofing).</li>
                    </ul>
                     <button className="mt-4 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">Go to Key Vault</button>
                </Card>
                <Card title="Automated Policy Enforcement Status">
                    <p className="text-gray-400">Real-time status of policies enforced by AegisGuard's cryptographic engine.</p>
                    <ul className="list-disc list-inside text-sm text-green-400 mt-2 space-y-1">
                        <li>All active policies currently enforced successfully.</li>
                        <li>Automated Key Usage checks passed.</li>
                        <li>Data Encryption policies applied across all new data.</li>
                    </ul>
                    <button className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">View Enforcement Logs</button>
                </Card>
            </div>


            {/* Policy Listing Section */}
            <Card title="All Data Protection Policies">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search policies by name, description, ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow bg-gray-700/50 p-2 rounded border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                    <FilterDropdown
                        label="Policy Type"
                        options={PolicyTypeOptions}
                        selectedValue={filterType}
                        onChange={setFilterType}
                        className="w-full md:w-auto"
                    />
                    <FilterDropdown
                        label="Status"
                        options={[{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]}
                        selectedValue={filterIsActive}
                        onChange={setFilterIsActive}
                        className="w-full md:w-auto"
                        allOptionLabel="All Statuses"
                    />
                    <FilterDropdown
                        label="Compliance"
                        options={ComplianceStandardOptions}
                        selectedValue={filterComplianceStandard}
                        onChange={setFilterComplianceStandard}
                        className="w-full md:w-auto"
                        allOptionLabel="All Standards"
                    />
                    <button onClick={handleCreatePolicy} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium w-full md:w-auto transition-colors duration-200">
                        + New Policy
                    </button>
                </div>
                {isLoading && <p className="text-white text-center py-4">Loading policies...</p>}
                {error && <div className="p-3 bg-red-800 text-white rounded mb-4">{error}</div>}
                <Table
                    headers={[
                        { key: 'name', label: 'Policy Name', sortable: true },
                        { key: 'type', label: 'Type', sortable: true },
                        { key: 'version', label: 'Version', sortable: true },
                        { key: 'isActive', label: 'Active', sortable: true },
                        { key: 'appliesToTenantId', label: 'Tenants' },
                        { key: 'complianceStandards', label: 'Compliance' },
                        { key: 'nextReviewAt', label: 'Next Review', sortable: true },
                        { key: 'actions', label: 'Actions', className: 'w-32 text-center' },
                    ]}
                    data={currentData}
                    renderRow={(policy: DataProtectionPolicy) => (
                        <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.type.replace(/_/g, ' ')}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.version}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${policy.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {policy.isActive ? 'Yes' : 'No'}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">{policy.appliesToTenantId.join(', ')}</td>
                            <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">{policy.complianceStandards.join(', ')}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                {policy.nextReviewAt ? new Date(policy.nextReviewAt).toLocaleDateString() : 'N/A'}
                                {policy.nextReviewAt && new Date(policy.nextReviewAt) < new Date() && <span className="ml-2 text-red-500 font-bold">(OVERDUE)</span>}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                                <button onClick={() => handleEditPolicy(policy)} className="text-indigo-500 hover:text-indigo-700 mr-3 transition-colors duration-200">Edit</button>
                                <button onClick={() => handleDeletePolicy(policy.id)} className="text-red-500 hover:text-red-700 transition-colors duration-200">Delete</button>
                            </td>
                        </>
                    )}
                    onSort={(key) => requestSort(key as keyof DataProtectionPolicy)}
                    sortConfig={sortConfig}
                />
                <Pagination currentPage={currentPage} maxPage={maxPage} next={next} prev={prev} jump={jump} />
            </Card>

            <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingPolicy ? "Edit Data Protection Policy" : "Create New Data Protection Policy"} size="3xl">
                <PolicyForm
                    policy={editingPolicy}
                    onSubmit={handlePolicyFormSubmit}
                    onCancel={() => setIsFormModalOpen(false)}
                    isLoading={isLoading}
                />
            </Modal>
        </div>
    );
};

export default PolicyManagementPage;