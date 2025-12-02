import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../Card'; // Assuming Card is a sibling component or in a common parent
import { usePagination, useSort, useDebounce } from '../../hooks/useUtilityHooks'; // Assuming these hooks are in a common 'hooks' directory

// --- NEW DATA MODELS / INTERFACES (Copied from main project context for self-containment) ---
export interface ConsentPolicy {
    id: string;
    name: string;
    description: string;
    dataCategories: string[]; // e.g., ['Email Address', 'Name', 'Marketing Preferences']
    legalBasis: string; // e.g., 'Consent', 'Legitimate Interest', 'Contract', 'Legal Obligation'
    retentionPeriod: string; // e.g., '5 years', 'Until revoked', 'Indefinite'
    version: number;
    isActive: boolean;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    regions: string[]; // e.g., ['EU', 'US-CA', 'Global']
    purpose: string; // e.g., 'Personalized Advertising', 'Core Product Functionality'
    thirdPartySharing: boolean;
    thirdPartyList: string[]; // Names of third parties
    isAutomatedDecisionMaking: boolean;
    automatedDecisionDetails?: string;
    reviewCycleInDays: number; // e.g., 365 for annual review
    lastReviewedAt?: string; // ISO string
    nextReviewAt?: string; // ISO string
}

export interface AuditLogEntry {
    id: string;
    timestamp: string; // ISO string
    userId: string; // User who performed the action, or 'system'
    action: string; // e.g., 'CONSENT_GRANTED', 'POLICY_UPDATED', 'DSR_STATUS_CHANGE'
    entityType: 'ConsentRecord' | 'ConsentPolicy' | 'DataSubjectRequest' | 'System';
    entityId: string; // ID of the entity affected
    details: string; // Detailed description of the action
    ipAddress?: string; // IP address of the user
    affectedFields?: string[]; // e.g., ['status', 'notes']
    oldValue?: any;
    newValue?: any;
}


// --- MOCK API FUNCTIONS (Copied and adapted from main project context for self-containment) ---
const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export let MOCK_CONSENT_POLICIES: ConsentPolicy[] = [
    {
        id: 'pol-001',
        name: 'Marketing Communications Policy (EU)',
        description: 'Governs the collection and use of personal data for marketing purposes within the EU, requiring explicit consent.',
        dataCategories: ['Email Address', 'Name', 'Marketing Preferences', 'Browsing History'],
        legalBasis: 'Consent',
        retentionPeriod: 'Until revoked',
        version: 2,
        isActive: true,
        createdAt: '2022-01-15T10:00:00Z',
        updatedAt: '2023-03-20T11:30:00Z',
        regions: ['EU'],
        purpose: 'Direct Marketing, Personalized Offers',
        thirdPartySharing: true,
        thirdPartyList: ['MailChimp', 'Google Ads', 'Facebook Custom Audiences'],
        isAutomatedDecisionMaking: false,
        reviewCycleInDays: 365,
        lastReviewedAt: '2023-03-15T09:00:00Z',
        nextReviewAt: '2024-03-15T09:00:00Z',
    },
    {
        id: 'pol-002',
        name: 'Essential Service Data Policy (Global)',
        description: 'Covers data necessary for core product functionality, typically under legitimate interest or contract. This policy applies globally.',
        dataCategories: ['User ID', 'IP Address', 'Device Information', 'Transaction History', 'Customer Support Interactions'],
        legalBasis: 'Legitimate Interest',
        retentionPeriod: '7 years after account closure',
        version: 1,
        isActive: true,
        createdAt: '2021-11-01T09:00:00Z',
        updatedAt: '2021-11-01T09:00:00Z',
        regions: ['Global'],
        purpose: 'Account Management, Fraud Prevention, Service Delivery, System Performance Monitoring',
        thirdPartySharing: false,
        isAutomatedDecisionMaking: true,
        automatedDecisionDetails: 'Automated fraud detection based on IP and transaction patterns. Account lockout based on suspicious login attempts.',
        reviewCycleInDays: 180,
        lastReviewedAt: '2023-09-01T10:00:00Z',
        nextReviewAt: '2024-03-01T10:00:00Z',
    },
    {
        id: 'pol-003',
        name: 'Analytics and Product Improvement Policy (US)',
        description: 'For collecting anonymized and aggregated data to improve user experience and product features in the US, with an opt-out mechanism.',
        dataCategories: ['Usage Data', 'Crash Reports', 'Feature Interaction', 'Referral Source'],
        legalBasis: 'Legitimate Interest',
        retentionPeriod: '3 years',
        version: 1,
        isActive: true,
        createdAt: '2023-05-10T14:00:00Z',
        updatedAt: '2023-05-10T14:00:00Z',
        regions: ['US'],
        purpose: 'Product Analytics, Performance Monitoring, A/B Testing',
        thirdPartySharing: true,
        thirdPartyList: ['Google Analytics', 'Mixpanel', 'Hotjar'],
        isAutomatedDecisionMaking: false,
        reviewCycleInDays: 365,
        lastReviewedAt: '2023-05-01T10:00:00Z',
        nextReviewAt: '2024-05-01T10:00:00Z',
    },
    {
        id: 'pol-004',
        name: 'Research and Development Policy (Internal)',
        description: 'Internal policy for using anonymized data for R&D purposes to innovate and develop new features, strictly within company premises.',
        dataCategories: ['Anonymized Usage Patterns', 'Feature Adoption Rates'],
        legalBasis: 'Legitimate Interest',
        retentionPeriod: 'Indefinite (anonymized)',
        version: 1,
        isActive: false, // Example of an inactive policy
        createdAt: '2023-08-01T16:00:00Z',
        updatedAt: '2023-08-01T16:00:00Z',
        regions: ['Global'],
        purpose: 'Internal R&D, Algorithm Training',
        thirdPartySharing: false,
        isAutomatedDecisionMaking: false,
        reviewCycleInDays: 90,
        lastReviewedAt: '2023-08-01T16:00:00Z',
        nextReviewAt: '2023-11-01T16:00:00Z',
    }
];

export let MOCK_AUDIT_LOG: AuditLogEntry[] = [
    {
        id: 'aud-001',
        timestamp: '2023-10-27T10:00:00Z',
        userId: 'user-001',
        action: 'CONSENT_GRANTED',
        entityType: 'ConsentRecord',
        entityId: 'rec-123',
        details: 'Granted Marketing consent.',
        ipAddress: '192.168.1.1',
        affectedFields: ['status'], oldValue: 'Revoked', newValue: 'Granted',
    },
    {
        id: 'aud-004',
        timestamp: '2023-03-20T11:30:00Z',
        userId: 'admin_user',
        action: 'POLICY_UPDATED',
        entityType: 'ConsentPolicy',
        entityId: 'pol-001',
        details: 'Consent Policy "Marketing Communications Policy (EU)" updated to version 2. Changed retention period.',
        affectedFields: ['version', 'retentionPeriod'], oldValue: { version: 1, retentionPeriod: '3 years' }, newValue: { version: 2, retentionPeriod: 'Until revoked' },
    },
    {
        id: 'aud-006',
        timestamp: '2023-11-02T10:15:00Z',
        userId: 'admin_user',
        action: 'POLICY_CREATED',
        entityType: 'ConsentPolicy',
        entityId: 'pol-004',
        details: 'New policy "Research and Development Policy (Internal)" created.',
    },
];

export const mockApi = {
    fetchConsentPolicies: async (filters: any = {}) => {
        await mockDelay(600);
        let policies: ConsentPolicy[] = [...MOCK_CONSENT_POLICIES];
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            policies = policies.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.description.toLowerCase().includes(searchTerm) ||
                p.legalBasis.toLowerCase().includes(searchTerm) ||
                p.purpose.toLowerCase().includes(searchTerm) ||
                p.regions.some(r => r.toLowerCase().includes(searchTerm))
            );
        }
        if (filters.isActive !== undefined && filters.isActive !== 'All') {
            policies = policies.filter(p => p.isActive === filters.isActive);
        }
        return { data: policies, total: policies.length };
    },
    getConsentPolicyById: async (id: string) => {
        await mockDelay(300);
        const policy = MOCK_CONSENT_POLICIES.find(p => p.id === id);
        if (!policy) throw new Error('Policy not found');
        return policy;
    },
    createConsentPolicy: async (policyData: Omit<ConsentPolicy, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'lastReviewedAt' | 'nextReviewAt'>) => {
        await mockDelay(400);
        const newPolicy: ConsentPolicy = {
            ...policyData,
            id: `pol-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            version: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastReviewedAt: new Date().toISOString(),
            nextReviewAt: new Date(Date.now() + policyData.reviewCycleInDays * 24 * 60 * 60 * 1000).toISOString(),
        };
        MOCK_CONSENT_POLICIES.push(newPolicy);
        return newPolicy;
    },
    updateConsentPolicy: async (id: string, updates: Partial<ConsentPolicy>) => {
        await mockDelay(400);
        const index = MOCK_CONSENT_POLICIES.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Policy not found');
        const oldPolicy = MOCK_CONSENT_POLICIES[index];
        const updatedPolicy = {
            ...oldPolicy,
            ...updates,
            updatedAt: new Date().toISOString(),
            version: oldPolicy.version + 1,
            nextReviewAt: updates.reviewCycleInDays ? new Date(Date.now() + (updates.reviewCycleInDays || oldPolicy.reviewCycleInDays) * 24 * 60 * 60 * 1000).toISOString() : oldPolicy.nextReviewAt,
        };
        MOCK_CONSENT_POLICIES[index] = updatedPolicy;
        return updatedPolicy;
    },
    deleteConsentPolicy: async (id: string) => {
        await mockDelay(300);
        const initialLength = MOCK_CONSENT_POLICIES.length;
        MOCK_CONSENT_POLICIES = MOCK_CONSENT_POLICIES.filter(p => p.id !== id);
        if (MOCK_CONSENT_POLICIES.length === initialLength) throw new Error('Policy not found for deletion.');
        return { success: true, message: 'Policy deleted.' };
    },
};

// --- REUSABLE UI COMPONENTS (Copied from main project context for self-containment) ---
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

// --- Consent Policy Form (Copied from main project context for self-containment) ---
export const ConsentPolicyForm: React.FC<{
    policy: ConsentPolicy | null;
    onSubmit: (policyData: ConsentPolicy) => void;
    onCancel: () => void;
    isLoading: boolean;
}> = ({ policy, onSubmit, onCancel, isLoading }) => {
    const [formData, setFormData] = useState<ConsentPolicy>(policy || {
        id: '',
        name: '',
        description: '',
        dataCategories: [],
        legalBasis: 'Consent',
        retentionPeriod: '',
        version: 1,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        regions: [],
        purpose: '',
        thirdPartySharing: false,
        thirdPartyList: [],
        isAutomatedDecisionMaking: false,
        automatedDecisionDetails: '',
        reviewCycleInDays: 365,
        lastReviewedAt: undefined,
        nextReviewAt: undefined,
    });

    useEffect(() => {
        setFormData(policy || {
            id: '', name: '', description: '', dataCategories: [], legalBasis: 'Consent', retentionPeriod: '',
            version: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            regions: [], purpose: '', thirdPartySharing: false, thirdPartyList: [],
            isAutomatedDecisionMaking: false, automatedDecisionDetails: '', reviewCycleInDays: 365,
            lastReviewedAt: undefined, nextReviewAt: undefined,
        });
    }, [policy]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = e.target as HTMLInputElement;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleArrayChange = (name: keyof ConsentPolicy, value: string) => {
        setFormData(prev => ({
            ...prev,
            [name]: value.split(',').map(s => s.trim()).filter(s => s.length > 0)
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Policy Name</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="purpose" className="block text-sm font-medium text-gray-300">Purpose</label>
                    <input type="text" id="purpose" name="purpose" value={formData.purpose} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
                    <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={3} required
                              className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                </div>
                <div>
                    <label htmlFor="dataCategories" className="block text-sm font-medium text-gray-300">Data Categories (comma-separated)</label>
                    <input type="text" id="dataCategories" name="dataCategories" value={formData.dataCategories.join(', ')} onChange={(e) => handleArrayChange('dataCategories', e.target.value)}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="legalBasis" className="block text-sm font-medium text-gray-300">Legal Basis</label>
                    <select id="legalBasis" name="legalBasis" value={formData.legalBasis} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%239CA3AF' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3E%3C/svg%3E")`, backgroundSize: '1.5em 1.5em' }}>
                        <option value="Consent">Consent</option>
                        <option value="Contract">Contract</option>
                        <option value="Legitimate Interest">Legitimate Interest</option>
                        <option value="Legal Obligation">Legal Obligation</option>
                        <option value="Public Task">Public Task</option>
                        <option value="Vital Interests">Vital Interests</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="retentionPeriod" className="block text-sm font-medium text-gray-300">Retention Period</label>
                    <input type="text" id="retentionPeriod" name="retentionPeriod" value={formData.retentionPeriod} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="regions" className="block text-sm font-medium text-gray-300">Regions (comma-separated, e.g., EU, US, Global)</label>
                    <input type="text" id="regions" name="regions" value={formData.regions.join(', ')} onChange={(e) => handleArrayChange('regions', e.target.value)}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="reviewCycleInDays" className="block text-sm font-medium text-gray-300">Review Cycle (Days)</label>
                    <input type="number" id="reviewCycleInDays" name="reviewCycleInDays" value={formData.reviewCycleInDays} onChange={handleChange} required min="1"
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
            </div>

            <div className="pt-4 border-t border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                    <input type="checkbox" id="thirdPartySharing" name="thirdPartySharing" checked={formData.thirdPartySharing} onChange={handleChange}
                           className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                    <label htmlFor="thirdPartySharing" className="text-sm font-medium text-gray-300">Third-Party Sharing</label>
                </div>
                <div className="flex items-center space-x-2">
                    <input type="checkbox" id="isAutomatedDecisionMaking" name="isAutomatedDecisionMaking" checked={formData.isAutomatedDecisionMaking} onChange={handleChange}
                           className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                    <label htmlFor="isAutomatedDecisionMaking" className="text-sm font-medium text-gray-300">Automated Decision Making</label>
                </div>
                {formData.thirdPartySharing && (
                    <div className="md:col-span-2">
                        <label htmlFor="thirdPartyList" className="block text-sm font-medium text-gray-300">Third Parties (comma-separated)</label>
                        <input type="text" id="thirdPartyList" name="thirdPartyList" value={formData.thirdPartyList.join(', ')} onChange={(e) => handleArrayChange('thirdPartyList', e.target.value)}
                               className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                    </div>
                )}
                {formData.isAutomatedDecisionMaking && (
                    <div className="md:col-span-2">
                        <label htmlFor="automatedDecisionDetails" className="block text-sm font-medium text-gray-300">Automated Decision Details</label>
                        <textarea id="automatedDecisionDetails" name="automatedDecisionDetails" value={formData.automatedDecisionDetails} onChange={handleChange} rows={2}
                                  className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                    </div>
                )}
                <div className="flex items-center space-x-2 md:col-span-2">
                    <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange}
                           className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700/50" />
                    <label htmlFor="isActive" className="text-sm font-medium text-gray-300">Active Policy</label>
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

// --- ConsentPoliciesManagement Component (Adapted from main project context) ---
const ConsentPoliciesManagement: React.FC = () => {
    const [policies, setPolicies] = useState<ConsentPolicy[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);
    const [filterActive, setFilterActive] = useState('All'); // 'All', 'true', 'false'

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<ConsentPolicy | null>(null);

    const fetchPolicies = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const filters: any = { search: debouncedSearchTerm };
            if (filterActive !== 'All') {
                filters.isActive = filterActive === 'true';
            }
            const response = await mockApi.fetchConsentPolicies(filters);
            setPolicies(response.data);
        } catch (err: any) {
            setError('Failed to fetch policies: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearchTerm, filterActive]);

    useEffect(() => {
        fetchPolicies();
    }, [fetchPolicies]);

    const handleCreatePolicy = () => {
        setEditingPolicy(null);
        setIsFormModalOpen(true);
    };

    const handleEditPolicy = (policy: ConsentPolicy) => {
        setEditingPolicy(policy);
        setIsFormModalOpen(true);
    };

    const handleDeletePolicy = async (policyId: string) => {
        if (!confirm('Are you sure you want to delete this policy? This action cannot be undone.')) return;
        setIsLoading(true);
        setError(null);
        try {
            await mockApi.deleteConsentPolicy(policyId);
            await fetchPolicies();
            MOCK_AUDIT_LOG.push({ // Using MOCK_AUDIT_LOG directly as per original context
                id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                timestamp: new Date().toISOString(),
                userId: 'admin_user',
                action: 'POLICY_DELETED',
                entityType: 'ConsentPolicy',
                entityId: policyId,
                details: `Consent policy ${policyId} deleted.`,
            });
        } catch (err: any) {
            setError('Failed to delete policy: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePolicyFormSubmit = async (policyData: ConsentPolicy) => {
        setIsLoading(true);
        setError(null);
        try {
            let resultPolicy: ConsentPolicy;
            if (editingPolicy) {
                resultPolicy = await mockApi.updateConsentPolicy(policyData.id, policyData);
                MOCK_AUDIT_LOG.push({ // Using MOCK_AUDIT_LOG directly
                    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                    timestamp: new Date().toISOString(),
                    userId: 'admin_user',
                    action: 'POLICY_UPDATED',
                    entityType: 'ConsentPolicy',
                    entityId: policyData.id,
                    details: `Consent policy "${policyData.name}" updated to version ${resultPolicy.version}.`,
                });
            } else {
                const { id, createdAt, updatedAt, version, lastReviewedAt, nextReviewAt, ...rest } = policyData; // Exclude generated fields
                resultPolicy = await mockApi.createConsentPolicy(rest);
                MOCK_AUDIT_LOG.push({ // Using MOCK_AUDIT_LOG directly
                    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                    timestamp: new Date().toISOString(),
                    userId: 'admin_user',
                    action: 'POLICY_CREATED',
                    entityType: 'ConsentPolicy',
                    entityId: resultPolicy.id,
                    details: `New consent policy "${resultPolicy.name}" created.`,
                });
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
    const { currentData, currentPage, maxPage, next, prev, jump } = usePagination(sortedData, 8);

    return (
        <Card title="Consent Policies" className="col-span-full">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 md:space-x-4 mb-6">
                <input
                    type="text"
                    placeholder="Search policies by name, description, legal basis..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-grow bg-gray-700/50 p-2 rounded border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <FilterDropdown
                    label="Status"
                    options={[{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]}
                    selectedValue={filterActive}
                    onChange={setFilterActive}
                    className="w-full md:w-auto"
                    allOptionLabel="All Statuses"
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
                    { key: 'legalBasis', label: 'Legal Basis', sortable: true },
                    { key: 'regions', label: 'Regions' },
                    { key: 'version', label: 'Version', sortable: true },
                    { key: 'isActive', label: 'Active', sortable: true },
                    { key: 'lastReviewedAt', label: 'Last Reviewed', sortable: true },
                    { key: 'nextReviewAt', label: 'Next Review', sortable: true },
                    { key: 'actions', label: 'Actions', className: 'w-32 text-center' },
                ]}
                data={currentData}
                renderRow={(policy: ConsentPolicy) => (
                    <>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.legalBasis}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.regions.join(', ')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.version}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${policy.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {policy.isActive ? 'Yes' : 'No'}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(policy.lastReviewedAt || policy.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.nextReviewAt ? new Date(policy.nextReviewAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                            <button onClick={() => handleEditPolicy(policy)} className="text-indigo-500 hover:text-indigo-700 mr-3 transition-colors duration-200">Edit</button>
                            <button onClick={() => handleDeletePolicy(policy.id)} className="text-red-500 hover:text-red-700 transition-colors duration-200">Delete</button>
                        </td>
                    </>
                )}
                onSort={(key) => requestSort(key as keyof ConsentPolicy)}
                sortConfig={sortConfig}
            />
            <Pagination currentPage={currentPage} maxPage={maxPage} next={next} prev={prev} jump={jump} />

            <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingPolicy ? "Edit Consent Policy" : "Create New Consent Policy"} size="3xl">
                <ConsentPolicyForm
                    policy={editingPolicy}
                    onSubmit={handlePolicyFormSubmit}
                    onCancel={() => setIsFormModalOpen(false)}
                    isLoading={isLoading}
                />
            </Modal>
        </Card>
    );
};

export default ConsentPoliciesManagement;