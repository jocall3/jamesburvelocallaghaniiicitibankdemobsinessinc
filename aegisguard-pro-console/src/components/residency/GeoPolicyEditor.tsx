import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card'; // Assuming common Card component
import {
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
    GlobeAltIcon,
    ServerStackIcon
} from '@heroicons/react/24/outline';

// --- Local Utilities and Hooks (Replicated from context for functionality) ---

// Define types for GeoPolicy specific use
type PolicyStatus = 'Active' | 'Inactive' | 'Pending Review';
type EnforcementMode = 'BLOCK' | 'AUDIT_ONLY';
type KeyConstraint = 'KMS_REQUIRED' | 'HSM_REQUIRED' | 'NONE';

export interface GeoPolicy {
    id: string;
    name: string;
    description: string;
    tenantIdScope: 'All' | string[]; // Which tenants this applies to
    applicationIdScope: 'All' | string[]; // Which applications this applies to
    dataCategoryScope: 'All' | string[]; // Which data categories this applies to (e.g., PII, Financial)
    status: PolicyStatus;
    residencyRequiredRegions: string[]; // Must be stored *only* here (e.g., ['EU'])
    processingAllowedRegions: string[]; // Allowed regions for processing/compute (e.g., ['EU', 'US-EAST'])
    keyManagementSystemConstraint: KeyConstraint;
    enforcementMode: EnforcementMode;
    complianceStandard: 'GDPR' | 'CCPA' | 'HIPAA' | 'SOX' | 'FedRAMP' | 'Custom';
    lastModified: string;
}

// Geo-specific data constraints
const LEGAL_BASIS_OPTIONS = ['GDPR', 'CCPA', 'HIPAA', 'SOX', 'FedRAMP', 'Custom'];
const REGION_OPTIONS = ['EU', 'US-EAST-1', 'US-WEST-2', 'APAC', 'CA-CENTRAL', 'SA-EAST'];
const KEY_CONSTRAINT_OPTIONS = ['KMS_REQUIRED', 'HSM_REQUIRED', 'NONE'];
const ENFORCEMENT_OPTIONS = ['BLOCK', 'AUDIT_ONLY'];
const STATUS_OPTIONS = ['Active', 'Inactive', 'Pending Review'];

// Mock Data
let MOCK_GEO_POLICIES: GeoPolicy[] = Array.from({ length: 25 }, (_, i) => ({
    id: `geo-pol-${i + 1}`,
    name: `Residency Policy ${i + 1}`,
    description: `Policy ensuring data sovereignty for compliance standard ${LEGAL_BASIS_OPTIONS[i % 5]}.`,
    tenantIdScope: i % 3 === 0 ? 'All' : [`T${i}`, `T${i + 1}`],
    applicationIdScope: i % 5 === 0 ? ['App_A', 'App_B'] : 'All',
    dataCategoryScope: i % 4 === 0 ? ['PII', 'Financial'] : 'All',
    status: STATUS_OPTIONS[i % 3] as PolicyStatus,
    residencyRequiredRegions: [REGION_OPTIONS[i % 3]],
    processingAllowedRegions: [REGION_OPTIONS[i % 3], REGION_OPTIONS[(i + 1) % 6]],
    keyManagementSystemConstraint: KEY_CONSTRAINT_OPTIONS[i % 3] as KeyConstraint,
    enforcementMode: ENFORCEMENT_OPTIONS[i % 2] as EnforcementMode,
    complianceStandard: LEGAL_BASIS_OPTIONS[i % 5] as 'GDPR' | 'CCPA' | 'HIPAA' | 'SOX' | 'FedRAMP' | 'Custom',
    lastModified: new Date(Date.now() - i * 86400000).toISOString(),
}));

// Mock API Functions
const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

const mockApi = {
    fetchPolicies: async (filters: any = {}) => {
        await mockDelay(400);
        let policies = [...MOCK_GEO_POLICIES];

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            policies = policies.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.description.toLowerCase().includes(searchTerm) ||
                p.complianceStandard.toLowerCase().includes(searchTerm)
            );
        }
        if (filters.status && filters.status !== 'All') {
            policies = policies.filter(p => p.status === filters.status);
        }
        if (filters.complianceStandard && filters.complianceStandard !== 'All') {
            policies = policies.filter(p => p.complianceStandard === filters.complianceStandard);
        }
        return { data: policies, total: policies.length };
    },
    savePolicy: async (policy: GeoPolicy) => {
        await mockDelay(300);
        policy.lastModified = new Date().toISOString();

        if (policy.id) {
            const index = MOCK_GEO_POLICIES.findIndex(p => p.id === policy.id);
            if (index > -1) {
                MOCK_GEO_POLICIES[index] = policy;
                return policy;
            }
        }
        const newPolicy: GeoPolicy = {
            ...policy,
            id: `geo-pol-${MOCK_GEO_POLICIES.length + 1}-${Math.random().toString(36).substr(2, 5)}`,
        };
        MOCK_GEO_POLICIES.unshift(newPolicy);
        return newPolicy;
    },
    deletePolicy: async (id: string) => {
        await mockDelay(200);
        const initialLength = MOCK_GEO_POLICIES.length;
        MOCK_GEO_POLICIES = MOCK_GEO_POLICIES.filter(p => p.id !== id);
        if (MOCK_GEO_POLICIES.length === initialLength) throw new Error('Policy not found for deletion.');
        return { success: true };
    }
};

// --- Replicating essential utility hooks ---

function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
}

function usePagination<T>(data: T[], itemsPerPage: number = 10) {
    const [currentPage, setCurrentPage] = useState(1);
    const maxPage = Math.ceil(data.length / itemsPerPage);

    const currentData = useMemo(() => {
        const begin = (currentPage - 1) * itemsPerPage;
        const end = begin + itemsPerPage;
        return data.slice(begin, end);
    }, [currentPage, data, itemsPerPage]);

    const next = useCallback(() => { setCurrentPage((prev) => Math.min(prev + 1, maxPage)); }, [maxPage]);
    const prev = useCallback(() => { setCurrentPage((prev) => Math.max(prev - 1, 1)); }, []);
    const jump = useCallback((page: number) => {
        const pageNumber = Math.max(1, page);
        setCurrentPage(() => Math.min(pageNumber, maxPage));
    }, [maxPage]);

    return { next, prev, jump, currentData, currentPage, maxPage };
}

function useSort<T>(data: T[], config: { key: keyof T; direction: 'ascending' | 'descending' } | null) {
    const [sortConfig, setSortConfig] = useState(config);

    const sortedData = useMemo(() => {
        let sortableItems = [...data];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];

                // Simplified comparison for known types in GeoPolicy
                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    // Treat dates (ISO strings) as strings for comparison
                    return sortConfig.direction === 'ascending' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                return 0; // Fallback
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

// --- Component Helper Functions ---

const StatusBadge: React.FC<{ status: PolicyStatus }> = ({ status }) => {
    let colorClass;
    switch (status) {
        case 'Active': colorClass = 'bg-green-100 text-green-800'; break;
        case 'Inactive': colorClass = 'bg-red-100 text-red-800'; break;
        case 'Pending Review': colorClass = 'bg-yellow-100 text-yellow-800'; break;
        default: colorClass = 'bg-gray-100 text-gray-800';
    }
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
            {status}
        </span>
    );
};

const KeyConstraintBadge: React.FC<{ constraint: KeyConstraint }> = ({ constraint }) => {
    let colorClass;
    switch (constraint) {
        case 'HSM_REQUIRED': colorClass = 'bg-purple-100 text-purple-800'; break;
        case 'KMS_REQUIRED': colorClass = 'bg-blue-100 text-blue-800'; break;
        default: colorClass = 'bg-gray-100 text-gray-800';
    }
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
            {constraint.replace(/_/g, ' ')}
        </span>
    );
};

const EnforcementBadge: React.FC<{ mode: EnforcementMode }> = ({ mode }) => {
    let colorClass;
    switch (mode) {
        case 'BLOCK': colorClass = 'bg-red-700 text-white'; break;
        case 'AUDIT_ONLY': colorClass = 'bg-yellow-600 text-white'; break;
        default: colorClass = 'bg-gray-700 text-white';
    }
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
            {mode}
        </span>
    );
};

// --- Specialized Policy Form Component ---

const GeoPolicyForm: React.FC<{
    policy: GeoPolicy | null;
    onSubmit: (policy: GeoPolicy) => void;
    onCancel: () => void;
    isLoading: boolean;
}> = ({ policy, onSubmit, onCancel, isLoading }) => {
    const initialData: GeoPolicy = {
        id: policy?.id || '',
        name: policy?.name || '',
        description: policy?.description || '',
        tenantIdScope: policy?.tenantIdScope || 'All',
        applicationIdScope: policy?.applicationIdScope || 'All',
        dataCategoryScope: policy?.dataCategoryScope || 'All',
        status: policy?.status || 'Pending Review',
        residencyRequiredRegions: policy?.residencyRequiredRegions || [],
        processingAllowedRegions: policy?.processingAllowedRegions || [],
        keyManagementSystemConstraint: policy?.keyManagementSystemConstraint || 'NONE',
        enforcementMode: policy?.enforcementMode || 'AUDIT_ONLY',
        complianceStandard: policy?.complianceStandard || 'Custom',
        lastModified: policy?.lastModified || new Date().toISOString(),
    };

    const [formData, setFormData] = useState<GeoPolicy>(initialData);

    useEffect(() => {
        setFormData(initialData);
    }, [policy]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'tenantIdScope' || name === 'applicationIdScope' || name === 'dataCategoryScope') {
            const scopeValue = value.toLowerCase() === 'all' ? 'All' : value.split(',').map(s => s.trim()).filter(s => s.length > 0);
            setFormData(prev => ({ ...prev, [name]: scopeValue }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value as any }));
        }
    };

    const handleRegionChange = (name: keyof GeoPolicy, region: string, isChecked: boolean) => {
        setFormData(prev => {
            const currentRegions = Array.isArray(prev[name]) ? (prev[name] as string[]) : [];
            if (isChecked) {
                return { ...prev, [name]: [...currentRegions, region] };
            } else {
                return { ...prev, [name]: currentRegions.filter(r => r !== region) };
            }
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const formatScopeValue = (scope: 'All' | string[]) => {
        if (Array.isArray(scope)) {
            return scope.join(', ');
        }
        return scope;
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Policy Name</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                    <label htmlFor="complianceStandard" className="block text-sm font-medium text-gray-300">Compliance Standard</label>
                    <select id="complianceStandard" name="complianceStandard" value={formData.complianceStandard} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8">
                        {LEGAL_BASIS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
                    <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={3} required
                              className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"></textarea>
                </div>
            </div>

            <h3 className="text-lg font-semibold border-b border-gray-700 pb-2">Scope & Applicability</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Tenant Scope */}
                <div>
                    <label htmlFor="tenantIdScope" className="block text-sm font-medium text-gray-300">Tenant ID Scope (All / List)</label>
                    <input type="text" id="tenantIdScope" name="tenantIdScope"
                           value={formatScopeValue(formData.tenantIdScope)}
                           placeholder="All or T1, T2, T3"
                           onChange={handleChange}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                {/* Application Scope */}
                <div>
                    <label htmlFor="applicationIdScope" className="block text-sm font-medium text-gray-300">Application ID Scope (All / List)</label>
                    <input type="text" id="applicationIdScope" name="applicationIdScope"
                           value={formatScopeValue(formData.applicationIdScope)}
                           placeholder="All or App_A, App_B"
                           onChange={handleChange}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                {/* Data Category Scope */}
                <div>
                    <label htmlFor="dataCategoryScope" className="block text-sm font-medium text-gray-300">Data Category Scope (All / List)</label>
                    <input type="text" id="dataCategoryScope" name="dataCategoryScope"
                           value={formatScopeValue(formData.dataCategoryScope)}
                           placeholder="All or PII, Financial, Health"
                           onChange={handleChange}
                           className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
            </div>

            <h3 className="text-lg font-semibold border-b border-gray-700 pb-2">Residency & Processing Constraints</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Residency Required Regions */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                        <GlobeAltIcon className="w-5 h-5 mr-2 text-red-400" /> Data Residency Required In (Must be stored *only* here):
                    </label>
                    <div className="space-y-1">
                        {REGION_OPTIONS.map(region => (
                            <div key={region} className="flex items-center">
                                <input
                                    id={`residency-${region}`}
                                    type="checkbox"
                                    checked={formData.residencyRequiredRegions.includes(region)}
                                    onChange={(e) => handleRegionChange('residencyRequiredRegions', region, e.target.checked)}
                                    className="h-4 w-4 text-red-600 border-gray-600 rounded bg-gray-700/50 focus:ring-red-500"
                                />
                                <label htmlFor={`residency-${region}`} className="ml-2 text-sm text-gray-300">{region}</label>
                            </div>
                        ))}
                    </div>
                    {formData.residencyRequiredRegions.length === 0 && <p className="text-yellow-500 text-xs mt-2">Warning: No residency regions selected. This typically means global storage is permitted, but verify compliance requirements.</p>}
                </div>

                {/* Processing Allowed Regions */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                        <ServerStackIcon className="w-5 h-5 mr-2 text-green-400" /> Data Processing Allowed In (Compute locations):
                    </label>
                    <div className="space-y-1">
                        {REGION_OPTIONS.map(region => (
                            <div key={region} className="flex items-center">
                                <input
                                    id={`processing-${region}`}
                                    type="checkbox"
                                    checked={formData.processingAllowedRegions.includes(region)}
                                    onChange={(e) => handleRegionChange('processingAllowedRegions', region, e.target.checked)}
                                    className="h-4 w-4 text-green-600 border-gray-600 rounded bg-gray-700/50 focus:ring-green-500"
                                />
                                <label htmlFor={`processing-${region}`} className="ml-2 text-sm text-gray-300">{region}</label>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <h3 className="text-lg font-semibold border-b border-gray-700 pb-2">Key Management & Enforcement</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="keyManagementSystemConstraint" className="block text-sm font-medium text-gray-300">Key Management Constraint</label>
                    <select id="keyManagementSystemConstraint" name="keyManagementSystemConstraint" value={formData.keyManagementSystemConstraint} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8">
                        {KEY_CONSTRAINT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>)}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Ensures keys for this data are stored in a required KMS/HSM.</p>
                </div>
                <div>
                    <label htmlFor="enforcementMode" className="block text-sm font-medium text-gray-300">Enforcement Mode</label>
                    <select id="enforcementMode" name="enforcementMode" value={formData.enforcementMode} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8">
                        {ENFORCEMENT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">{formData.enforcementMode === 'BLOCK' ? 'Operations violating this policy will be rejected.' : 'Operations violating this policy will be logged and alerted.'}</p>
                </div>
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-300">Policy Status</label>
                    <select id="status" name="status" value={formData.status} onChange={handleChange} required
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8">
                        {STATUS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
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

// --- Modal Component (Simplified replica for dependency) ---
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'lg' | 'xl' | '2xl' }> = ({ isOpen, onClose, title, children, size = 'xl' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        lg: 'max-w-lg', xl: 'max-w-xl', '2xl': 'max-w-2xl'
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

// --- GeoPolicyEditor Main Component ---

const GeoPolicyEditor: React.FC = () => {
    const [policies, setPolicies] = useState<GeoPolicy[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterStandard, setFilterStandard] = useState('All');

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<GeoPolicy | null>(null);

    const fetchPolicies = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const filters = {
                search: debouncedSearchTerm,
                status: filterStatus,
                complianceStandard: filterStandard
            };
            const response = await mockApi.fetchPolicies(filters);
            setPolicies(response.data);
        } catch (err: any) {
            setError('Failed to fetch policies: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearchTerm, filterStatus, filterStandard]);

    useEffect(() => {
        fetchPolicies();
    }, [fetchPolicies]);

    const handleCreatePolicy = () => {
        setEditingPolicy(null);
        setIsFormModalOpen(true);
    };

    const handleEditPolicy = (policy: GeoPolicy) => {
        setEditingPolicy(policy);
        setIsFormModalOpen(true);
    };

    const handleDeletePolicy = async (policyId: string) => {
        if (!confirm('Are you sure you want to delete this Geo-Policy? This action is critical.')) return;
        setIsLoading(true);
        try {
            await mockApi.deletePolicy(policyId);
            await fetchPolicies();
        } catch (err: any) {
            setError('Failed to delete policy: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePolicyFormSubmit = async (policyData: GeoPolicy) => {
        setIsLoading(true);
        try {
            await mockApi.savePolicy(policyData);
            setIsFormModalOpen(false);
            setEditingPolicy(null);
            await fetchPolicies();
        } catch (err: any) {
            setError('Failed to save policy: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const { sortedData, requestSort, sortConfig } = useSort(policies, { key: 'lastModified', direction: 'descending' });
    const { currentData, currentPage, maxPage, next, prev, jump } = usePagination(sortedData, 10);

    const tableHeaders = [
        { key: 'name', label: 'Policy Name', sortable: true },
        { key: 'complianceStandard', label: 'Standard', sortable: true },
        { key: 'residencyRequiredRegions', label: 'Residency Regions' },
        { key: 'keyManagementSystemConstraint', label: 'Key Constraint' },
        { key: 'enforcementMode', label: 'Enforcement Mode' },
        { key: 'status', label: 'Status', sortable: true },
        { key: 'lastModified', label: 'Last Modified', sortable: true },
        { key: 'actions', label: 'Actions', className: 'w-24 text-center' },
    ];

    const renderPolicyRow = (policy: GeoPolicy) => {
        const regions = Array.isArray(policy.residencyRequiredRegions) ? policy.residencyRequiredRegions.join(', ') : 'N/A';
        return (
            <>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">{policy.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.complianceStandard}</td>
                <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate" title={regions}>{regions}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm"><KeyConstraintBadge constraint={policy.keyManagementSystemConstraint} /></td>
                <td className="px-6 py-4 whitespace-nowrap text-sm"><EnforcementBadge mode={policy.enforcementMode} /></td>
                <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={policy.status} /></td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(policy.lastModified).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex justify-center items-center h-full space-x-2">
                    <button onClick={() => handleEditPolicy(policy)} className="text-indigo-500 hover:text-indigo-700 transition-colors duration-200 p-1">
                        <PencilSquareIcon className="w-5 h-5 inline" />
                    </button>
                    <button onClick={() => handleDeletePolicy(policy.id)} className="text-red-500 hover:text-red-700 transition-colors duration-200 p-1">
                        <TrashIcon className="w-5 h-5 inline" />
                    </button>
                </td>
            </>
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider flex items-center">
                <GlobeAltIcon className="w-8 h-8 mr-3 text-cyan-500" /> Geo-Residency Policy Editor
            </h2>
            <Card title="AegisGuard™ Pro Geo-Policy Management">
                <p className="text-gray-400 mb-6">Define mandatory data residency, processing location, and key management constraints to ensure compliance with global data sovereignty laws (GDPR, CCPA, etc.).</p>

                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search by Policy Name or Standard..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow bg-gray-700/50 p-2 rounded border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                    <FilterDropdown
                        label="Status"
                        options={STATUS_OPTIONS.map(s => ({ value: s, label: s }))}
                        selectedValue={filterStatus}
                        onChange={setFilterStatus}
                        className="w-full md:w-auto"
                    />
                    <FilterDropdown
                        label="Standard"
                        options={LEGAL_BASIS_OPTIONS.map(s => ({ value: s, label: s }))}
                        selectedValue={filterStandard}
                        onChange={setFilterStandard}
                        className="w-full md:w-auto"
                    />
                    <button onClick={handleCreatePolicy} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium w-full md:w-auto transition-colors duration-200 flex items-center justify-center">
                        <PlusIcon className="w-5 h-5 mr-1" /> New Policy
                    </button>
                </div>

                {isLoading ? (
                    <div className="text-center py-8 text-gray-400">
                        <ArrowPathIcon className="mx-auto h-12 w-12 animate-spin text-cyan-500" />
                        <p className="mt-4">Loading geo-policies...</p>
                    </div>
                ) : error ? (
                    <div className="p-4 bg-red-900/50 text-red-300 rounded border border-red-800">Error: {error}</div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-lg border border-gray-700">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700">
                                    <tr>
                                        {tableHeaders.map((header) => (
                                            <th
                                                key={header.key}
                                                scope="col"
                                                className={`px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider ${header.sortable ? 'cursor-pointer hover:bg-gray-600' : ''} ${header.className || ''}`}
                                                onClick={() => header.sortable && requestSort(header.key as keyof GeoPolicy)}
                                            >
                                                <div className="flex items-center">
                                                    {header.label}
                                                    {header.sortable && sortConfig?.key === header.key && (
                                                        <span className="ml-1">{sortConfig.direction === 'ascending' ? '▲' : '▼'}</span>
                                                    )}
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-gray-800 divide-y divide-gray-700">
                                    {currentData.length === 0 ? (
                                        <tr>
                                            <td colSpan={tableHeaders.length} className="px-6 py-4 text-sm text-gray-500 text-center">
                                                No policies found matching the criteria.
                                            </td>
                                        </tr>
                                    ) : (
                                        currentData.map((policy) => (
                                            <tr key={policy.id} className="hover:bg-gray-700">
                                                {renderPolicyRow(policy)}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <PaginationWrapper currentPage={currentPage} maxPage={maxPage} next={next} prev={prev} jump={jump} />
                    </>
                )}
            </Card>

            <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingPolicy ? "Edit Geo-Policy" : "Create New Geo-Policy"} size="2xl">
                <GeoPolicyForm
                    policy={editingPolicy}
                    onSubmit={handlePolicyFormSubmit}
                    onCancel={() => setIsFormModalOpen(false)}
                    isLoading={isLoading}
                />
            </Modal>
        </div>
    );
};

// --- FilterDropdown Definition (Simplified for dependency) ---
const FilterDropdown: React.FC<{
    label: string;
    options: { value: string; label: string }[];
    selectedValue: string;
    onChange: (value: string) => void;
    className?: string;
}> = ({ label, options, selectedValue, onChange, className }) => {
    const allOptions = [{ value: 'All', label: `All ${label}` }, ...options];
    return (
        <div className={`flex flex-col ${className}`}>
            <label htmlFor={`filter-${label.replace(/\s/g, '-')}`} className="text-sm font-medium text-gray-300 mb-1">{label}</label>
            <select
                id={`filter-${label.replace(/\s/g, '-')}`}
                value={selectedValue}
                onChange={(e) => onChange(e.target.value)}
                className="bg-gray-700/50 text-white border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none bg-no-repeat bg-right-center pr-8"
            >
                {allOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        </div>
    );
};

// --- Pagination Component (Simplified replica for dependency) ---
const Paginator: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
    const pageNumbers = useMemo(() => {
        const pages: (number | string)[] = [];
        const maxDisplayPages = 5;

        if (totalPages <= maxDisplayPages) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push('...');

            if (currentPage > 1 && currentPage < totalPages) pages.push(currentPage);

            if (currentPage < totalPages - 2) pages.push('...');
            if (totalPages > 1) pages.push(totalPages);
        }
        return Array.from(new Set(pages)).filter(p => p === '...' || (p as number) <= totalPages);
    }, [currentPage, totalPages]);

    return (
        <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-400">Page {currentPage} of {totalPages}</span>
            <div className="flex space-x-1">
                <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="px-3 py-1 bg-gray-700 rounded-md disabled:opacity-50 hover:bg-gray-600 text-white">Prev</button>
                {pageNumbers.map((page, index) => (
                    <React.Fragment key={index}>
                        {typeof page === 'number' ? (
                            <button
                                onClick={() => onPageChange(page)}
                                className={`px-3 py-1 rounded-md text-white ${currentPage === page ? 'bg-cyan-600' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {page}
                            </button>
                        ) : (
                            <span className="px-3 py-1 text-gray-400">...</span>
                        )}
                    </React.Fragment>
                ))}
                <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="px-3 py-1 bg-gray-700 rounded-md disabled:opacity-50 hover:bg-gray-600 text-white">Next</button>
            </div>
        </div>
    );
};

const PaginationWrapper: React.FC<ReturnType<typeof usePagination<GeoPolicy>>> = ({ currentPage, maxPage, next, prev, jump }) => {
    if (maxPage <= 1) return null;
    return (
        <Paginator currentPage={currentPage} totalPages={maxPage} onPageChange={jump} />
    );
};

export default GeoPolicyEditor;