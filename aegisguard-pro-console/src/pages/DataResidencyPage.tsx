import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import {
    GlobeAltIcon,
    ShieldCheckIcon,
    Cog6ToothIcon,
    MapPinIcon,
    ServerStackIcon,
    KeyIcon,
    ClockIcon,
    ChartBarIcon,
    ExclamationTriangleIcon,
    ArrowUpIcon,
    ArrowDownIcon,
    MinusIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    PencilSquareIcon,
    TrashIcon,
    PlusIcon,
} from '@heroicons/react/24/outline';

// --- NEW DATA MODELS / INTERFACES ---
export enum ResidencyStatus {
    COMPLIANT = 'COMPLIANT',
    NON_COMPLIANT = 'NON_COMPLIANT',
    PENDING_REVIEW = 'PENDING_REVIEW',
    EXEMPT = 'EXEMPT',
}

export enum KeyManagementType {
    LOCAL = 'LOCAL_KMS',
    HSM = 'HSM',
    CLOUD_KMS = 'CLOUD_KMS',
    TRUSTED_ENCLAVE = 'TRUSTED_ENCLAVE',
}

export interface ResidencyZone {
    id: string;
    name: string;
    regionCode: string; // e.g., 'EU', 'US_EAST', 'APAC'
    countries: string[];
    geoCoordinates: { lat: number; lng: number }; // For map placement simulation
    infrastructureProvider: string;
    currentLatencyMs: number;
}

export interface DataCategory {
    id: string;
    name: string;
    sensitivity: 'P0_PUBLIC' | 'P1_INTERNAL' | 'P2_CONFIDENTIAL' | 'P3_SECRET';
}

export interface ResidencyPolicy {
    id: string;
    name: string;
    dataCategoryId: string;
    dataCategoryName: string; // Denormalized
    keyManagementType: KeyManagementType;
    allowedResidencyZones: string[]; // List of ResidencyZone IDs
    requiredResidencyZone: string | null; // Must reside in this zone (highest requirement)
    status: ResidencyStatus;
    enforcementDate: string;
    complianceScore: number; // 0-100
    lastAuditDate: string;
}

export interface ComplianceMetric {
    id: string;
    title: string;
    value: string | number;
    unit?: string;
    trend: 'up' | 'down' | 'stable';
    icon: React.ElementType;
}

// --- MOCK DATA ---
const MOCK_ZONES: ResidencyZone[] = [
    { id: 'zone-eu', name: 'European Union Zone (Dublin)', regionCode: 'EU', countries: ['Ireland', 'Germany', 'France'], geoCoordinates: { lat: 53.3, lng: -6.2 }, infrastructureProvider: 'AWS/Azure', currentLatencyMs: 25 },
    { id: 'zone-us-e', name: 'US East Zone (Virginia)', regionCode: 'US_EAST', countries: ['USA', 'Canada'], geoCoordinates: { lat: 38.0, lng: -78.0 }, infrastructureProvider: 'AWS', currentLatencyMs: 10 },
    { id: 'zone-apac', name: 'APAC Zone (Singapore)', regionCode: 'APAC', countries: ['Singapore', 'Australia', 'Japan'], geoCoordinates: { lat: 1.3, lng: 103.8 }, infrastructureProvider: 'GCP', currentLatencyMs: 90 },
    { id: 'zone-sa', name: 'South America Zone (Sao Paulo)', regionCode: 'SA', countries: ['Brazil', 'Argentina'], geoCoordinates: { lat: -23.5, lng: -46.6 }, infrastructureProvider: 'Azure', currentLatencyMs: 120 },
];

const MOCK_DATA_CATEGORIES: DataCategory[] = [
    { id: 'dc-pci', name: 'PCI Data (Cardholder)', sensitivity: 'P3_SECRET' },
    { id: 'dc-pii', name: 'GDPR PII (Name, Email)', sensitivity: 'P2_CONFIDENTIAL' },
    { id: 'dc-sys', name: 'System Logs', sensitivity: 'P1_INTERNAL' },
];

let MOCK_POLICIES: ResidencyPolicy[] = [
    {
        id: 'pol-001',
        name: 'EU Customer Financial Data Policy',
        dataCategoryId: 'dc-pci',
        dataCategoryName: 'PCI Data (Cardholder)',
        keyManagementType: KeyManagementType.HSM,
        allowedResidencyZones: ['zone-eu'],
        requiredResidencyZone: 'zone-eu',
        status: ResidencyStatus.COMPLIANT,
        enforcementDate: '2022-01-01',
        complianceScore: 98,
        lastAuditDate: '2023-10-15',
    },
    {
        id: 'pol-002',
        name: 'US PII Handling Policy',
        dataCategoryId: 'dc-pii',
        dataCategoryName: 'GDPR PII (Name, Email)',
        keyManagementType: KeyManagementType.CLOUD_KMS,
        allowedResidencyZones: ['zone-us-e', 'zone-sa'],
        requiredResidencyZone: 'zone-us-e',
        status: ResidencyStatus.PENDING_REVIEW,
        enforcementDate: '2021-06-01',
        complianceScore: 85,
        lastAuditDate: '2023-08-20',
    },
    {
        id: 'pol-003',
        name: 'Global System Logs Policy',
        dataCategoryId: 'dc-sys',
        dataCategoryName: 'System Logs',
        keyManagementType: KeyManagementType.LOCAL,
        allowedResidencyZones: ['zone-us-e', 'zone-apac', 'zone-eu', 'zone-sa'],
        requiredResidencyZone: null,
        status: ResidencyStatus.EXEMPT,
        enforcementDate: '2020-01-01',
        complianceScore: 100,
        lastAuditDate: '2023-11-01',
    },
];

const MOCK_METRICS: ComplianceMetric[] = [
    { id: 'm1', title: 'Total Active Policies', value: MOCK_POLICIES.length, icon: KeyIcon, trend: 'stable' },
    { id: 'm2', title: 'Global Compliance Score', value: 92.5, unit: '%', icon: ShieldCheckIcon, trend: 'up' },
    { id: 'm3', title: 'Data Store Zones', value: MOCK_ZONES.length, icon: ServerStackIcon, trend: 'stable' },
    { id: 'm4', title: 'High-Risk Violations', value: 2, icon: ExclamationTriangleIcon, trend: 'down' },
    { id: 'm5', title: 'Average Key Latency (Global)', value: 65, unit: 'ms', icon: ClockIcon, trend: 'up' },
    { id: 'm6', title: 'KMS Utilization', value: 78, unit: '%', icon: ChartBarIcon, trend: 'up' },
];

const mockApi = {
    fetchZones: async () => { await new Promise(r => setTimeout(r, 200)); return MOCK_ZONES; },
    fetchPolicies: async () => { await new Promise(r => setTimeout(r, 400)); return MOCK_POLICIES; },
    fetchCategories: async () => { await new Promise(r => setTimeout(r, 100)); return MOCK_DATA_CATEGORIES; },
    fetchMetrics: async () => { await new Promise(r => setTimeout(r, 150)); return MOCK_METRICS; },
    updatePolicy: async (policy: ResidencyPolicy) => {
        await new Promise(r => setTimeout(r, 300));
        const index = MOCK_POLICIES.findIndex(p => p.id === policy.id);
        if (index !== -1) {
            MOCK_POLICIES[index] = { ...policy, lastAuditDate: new Date().toISOString().split('T')[0] };
            return MOCK_POLICIES[index];
        }
        throw new Error('Policy not found');
    },
    createPolicy: async (policy: Omit<ResidencyPolicy, 'id' | 'lastAuditDate' | 'complianceScore' | 'status'>) => {
        await new Promise(r => setTimeout(r, 300));
        const newPolicy: ResidencyPolicy = {
            ...policy,
            id: `pol-${Date.now()}`,
            status: ResidencyStatus.PENDING_REVIEW,
            complianceScore: 70, // Start low
            lastAuditDate: new Date().toISOString().split('T')[0],
        };
        MOCK_POLICIES.unshift(newPolicy);
        return newPolicy;
    },
    deletePolicy: async (id: string) => {
        await new Promise(r => setTimeout(r, 300));
        const initialLength = MOCK_POLICIES.length;
        MOCK_POLICIES = MOCK_POLICIES.filter(p => p.id !== id);
        if (MOCK_POLICIES.length === initialLength) throw new Error('Policy not found');
        return { success: true };
    }
};

// --- UTILITY COMPONENTS ---

// Utility component for the simulated map
const WorldMapSimulator: React.FC<{ zones: ResidencyZone[]; policies: ResidencyPolicy[] }> = ({ zones, policies }) => {
    const zoneColors: { [key: string]: string } = {
        'EU': 'bg-blue-600',
        'US_EAST': 'bg-red-600',
        'APAC': 'bg-green-600',
        'SA': 'bg-yellow-600',
    };

    const complianceSummary = useMemo(() => {
        const summary: { [key: string]: { total: number, compliant: number } } = {};
        policies.forEach(p => {
            p.allowedResidencyZones.forEach(zoneId => {
                const zone = zones.find(z => z.id === zoneId);
                if (zone) {
                    summary[zone.regionCode] = summary[zone.regionCode] || { total: 0, compliant: 0 };
                    summary[zone.regionCode].total++;
                    if (p.status === ResidencyStatus.COMPLIANT) {
                        summary[zone.regionCode].compliant++;
                    }
                }
            });
        });
        return summary;
    }, [policies, zones]);

    return (
        <Card title="Global Data Residency Map & Compliance Overview">
            {/* The absolute positioning below simulates approximate world map locations */}
            <div className="relative h-96 bg-gray-700/50 rounded-lg p-4">
                <div className="absolute inset-0 bg-map-pattern opacity-10 pointer-events-none"></div>
                {zones.map(zone => (
                    <div
                        key={zone.id}
                        className={`p-4 rounded-xl shadow-lg absolute cursor-pointer transition-transform duration-300 hover:scale-[1.05] border-2 ${zoneColors[zone.regionCode] || 'bg-gray-500'} border-opacity-70`}
                        style={{
                            width: '200px',
                            height: '120px',
                            // Normalize coordinates for map visualization (simplified)
                            top: `${(zone.geoCoordinates.lat + 90) * 1.5 + 50}px`, // Map Lat from -90 to 90
                            left: `${(zone.geoCoordinates.lng + 180) * 0.4 + 50}px`, // Map Lng from -180 to 180
                            zIndex: 10
                        }}
                    >
                        <MapPinIcon className="w-5 h-5 text-white absolute top-2 right-2" />
                        <h4 className="font-bold text-white text-lg">{zone.name}</h4>
                        <p className="text-sm text-gray-100">{zone.infrastructureProvider}</p>
                        <div className="mt-2 text-xs text-white">
                            <p>Latency: {zone.currentLatencyMs}ms</p>
                            {complianceSummary[zone.regionCode] ? (
                                <p className="font-semibold mt-1">
                                    Comp. Score: {((complianceSummary[zone.regionCode].compliant / complianceSummary[zone.regionCode].total) * 100).toFixed(1)}%
                                </p>
                            ) : (
                                <p className="font-semibold mt-1">No policies bound.</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-6 border-t border-gray-700 pt-4">
                <h5 className="text-lg font-semibold text-gray-300 mb-2">Residency Key:</h5>
                <div className="flex flex-wrap gap-4 text-sm">
                    {zones.map(zone => (
                        <span key={zone.id} className={`flex items-center space-x-2 px-3 py-1 rounded-full text-white ${zoneColors[zone.regionCode]}`}>
                            <MapPinIcon className="w-4 h-4" />
                            <span>{zone.regionCode} ({zone.name.split(' ')[0]})</span>
                        </span>
                    ))}
                </div>
            </div>
        </Card>
    );
};

// Utility function for status badges
const getStatusBadge = (status: ResidencyStatus) => {
    switch (status) {
        case ResidencyStatus.COMPLIANT: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-900/50 text-green-400 flex items-center"><CheckCircleIcon className="w-4 h-4 mr-1"/> Compliant</span>;
        case ResidencyStatus.NON_COMPLIANT: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-900/50 text-red-400 flex items-center"><ExclamationCircleIcon className="w-4 h-4 mr-1"/> Non-Compliant</span>;
        case ResidencyStatus.PENDING_REVIEW: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-900/50 text-yellow-400 flex items-center"><ClockIcon className="w-4 h-4 mr-1"/> Pending Review</span>;
        case ResidencyStatus.EXEMPT: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-600 text-gray-300 flex items-center"><MinusIcon className="w-4 h-4 mr-1"/> Exempt</span>;
        default: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-500 text-white">Unknown</span>;
    }
};

// Metric Card Component
const MetricCard: React.FC<{ metric: ComplianceMetric }> = ({ metric }) => {
    const Icon = metric.icon;
    const color = (metric.title.includes('Score') && typeof metric.value === 'number' && metric.value > 90) || metric.trend === 'up' ? 'text-green-400' : (metric.title.includes('Violations') && metric.value > 0) || (metric.title.includes('Latency') && typeof metric.value === 'number' && metric.value > 100) || metric.trend === 'down' ? 'text-red-400' : 'text-yellow-400';
    const TrendIcon = metric.trend === 'up' ? ArrowUpIcon : metric.trend === 'down' ? ArrowDownIcon : MinusIcon;

    return (
        <Card>
            <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-400">{metric.title}</div>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <div className="mt-1 flex items-end justify-between">
                <div className="text-3xl font-bold text-white">
                    {metric.value}{metric.unit}
                </div>
                <div className="flex items-center text-sm">
                    <TrendIcon className={`w-4 h-4 mr-1 ${color}`} />
                    <span className={color}>
                        {metric.trend.charAt(0).toUpperCase() + metric.trend.slice(1)}
                    </span>
                </div>
            </div>
        </Card>
    );
};

// --- POLICY MANAGEMENT COMPONENTS ---

// Policy List Component
const ResidencyPolicyList: React.FC<{
    policies: ResidencyPolicy[];
    zones: ResidencyZone[];
    onEdit: (policy: ResidencyPolicy) => void;
    onDelete: (id: string) => void;
}> = ({ policies, onEdit, onDelete }) => {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Policy Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Data Category</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Required Zone</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">KMS Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Compliance Score</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {policies.map(policy => (
                        <tr key={policy.id} className="hover:bg-gray-700">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-300">{policy.name}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">{policy.dataCategoryName}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">{policy.requiredResidencyZone ? MOCK_ZONES.find(z => z.id === policy.requiredResidencyZone)?.name || 'N/A' : 'Flexible'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">{policy.keyManagementType}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{getStatusBadge(policy.status)}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-white">{policy.complianceScore}%</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm space-x-2">
                                <button onClick={() => onEdit(policy)} className="text-indigo-400 hover:text-indigo-300">
                                    <PencilSquareIcon className="w-5 h-5 inline" />
                                </button>
                                <button onClick={() => onDelete(policy.id)} className="text-red-400 hover:text-red-300">
                                    <TrashIcon className="w-5 h-5 inline" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// Policy Form Component
const ResidencyPolicyForm: React.FC<{
    policy: ResidencyPolicy | null;
    zones: ResidencyZone[];
    categories: DataCategory[];
    onSave: (policy: ResidencyPolicy) => Promise<void>;
    onClose: () => void;
}> = ({ policy, zones, categories, onSave, onClose }) => {
    const isEdit = !!policy;
    const [formData, setFormData] = useState<Partial<ResidencyPolicy>>(policy || {
        name: '',
        dataCategoryId: categories[0]?.id || '',
        keyManagementType: KeyManagementType.CLOUD_KMS,
        allowedResidencyZones: [],
        requiredResidencyZone: null,
        enforcementDate: new Date().toISOString().split('T')[0],
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setFormData(policy || {
            name: '',
            dataCategoryId: categories[0]?.id || '',
            keyManagementType: KeyManagementType.CLOUD_KMS,
            allowedResidencyZones: [],
            requiredResidencyZone: null,
            enforcementDate: new Date().toISOString().split('T')[0],
        });
    }, [policy, categories]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any })); // Use any temporarily due to enum casting
    };

    const handleZoneToggle = (zoneId: string) => {
        setFormData(prev => {
            const currentZones = prev.allowedResidencyZones || [];
            const newZones = currentZones.includes(zoneId)
                ? currentZones.filter(id => id !== zoneId)
                : [...currentZones, zoneId];

            return { ...prev, allowedResidencyZones: newZones };
        });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.dataCategoryId || !formData.keyManagementType || (formData.allowedResidencyZones?.length === 0 && !formData.requiredResidencyZone)) {
            alert('Please fill all mandatory fields and define at least one residency zone rule.');
            return;
        }

        setIsSaving(true);
        try {
            const dataCategory = categories.find(c => c.id === formData.dataCategoryId);

            const completePolicy: ResidencyPolicy = {
                ...(policy as ResidencyPolicy), // Existing fields for edit mode
                ...formData as ResidencyPolicy,
                id: policy?.id || '',
                dataCategoryName: dataCategory?.name || 'Unknown',
                allowedResidencyZones: formData.allowedResidencyZones || [],
                requiredResidencyZone: formData.requiredResidencyZone || null,
                enforcementDate: formData.enforcementDate || new Date().toISOString().split('T')[0],
                status: policy?.status || ResidencyStatus.PENDING_REVIEW,
                complianceScore: policy?.complianceScore || 70,
                lastAuditDate: policy?.lastAuditDate || new Date().toISOString().split('T')[0],
            };

            await onSave(completePolicy);
            onClose();
        } catch (error) {
            console.error("Failed to save policy:", error);
            alert(`Error saving policy: ${(error as Error).message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const dataCategoryOptions = categories.map(c => ({ value: c.id, label: `${c.name} (${c.sensitivity.split('_')[0]})` }));
    const keyManagementOptions = Object.values(KeyManagementType).map(t => ({ value: t, label: t.replace(/_/g, ' ') }));

    return (
        <form onSubmit={handleSave} className="space-y-4 text-white">
            <h3 className="text-xl font-bold border-b border-gray-700 pb-2">{isEdit ? 'Edit Policy' : 'Create New Policy'}</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300">Policy Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required
                           className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">Data Category</label>
                    <select name="dataCategoryId" value={formData.dataCategoryId} onChange={handleChange} required
                            className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white appearance-none">
                        {dataCategoryOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">Key Management System (KMS)</label>
                    <select name="keyManagementType" value={formData.keyManagementType} onChange={handleChange} required
                            className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white appearance-none">
                        {keyManagementOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">Enforcement Date</label>
                    <input type="date" name="enforcementDate" value={formData.enforcementDate} onChange={handleChange} required
                           className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white" />
                </div>
            </div>

            <div className="border border-gray-700 p-4 rounded-md space-y-3">
                <h4 className="text-lg font-semibold text-gray-300">Residency Rule Definition</h4>
                <p className="text-sm text-gray-400">Select zones where data/keys are *allowed* to reside. If a zone is marked 'Required', it takes precedence (e.g., EU data must stay in EU).</p>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Allowed Residency Zones</label>
                    <div className="flex flex-wrap gap-3">
                        {zones.map(zone => (
                            <button
                                key={zone.id}
                                type="button"
                                onClick={() => handleZoneToggle(zone.id)}
                                className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 border ${formData.allowedResidencyZones?.includes(zone.id)
                                    ? 'bg-cyan-600 border-cyan-500 text-white'
                                    : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {zone.name} ({zone.regionCode})
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Required Residency Zone (Highest Priority Rule)</label>
                    <select name="requiredResidencyZone" value={formData.requiredResidencyZone || ''} onChange={handleChange}
                            className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white appearance-none">
                        <option value="">No Strict Residency Requirement (Flexible)</option>
                        {zones.map(zone => (
                            <option key={zone.id} value={zone.id}>{zone.name} (Strict Requirement)</option>
                        ))}
                    </select>
                    {formData.requiredResidencyZone && (
                        <p className="text-sm text-yellow-400 mt-1">Warning: Setting a Required Zone ensures this data/key must NEVER leave this zone, overriding other 'Allowed' zones.</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white disabled:opacity-50">
                    {isSaving ? 'Saving...' : (isEdit ? 'Update Policy' : 'Create Policy')}
                </button>
            </div>
        </form>
    );
};


// --- MAIN PAGE COMPONENT ---

const DataResidencyPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'policies' | 'zones'>('dashboard');
    const [policies, setPolicies] = useState<ResidencyPolicy[]>([]);
    const [zones, setZones] = useState<ResidencyZone[]>([]);
    const [categories, setCategories] = useState<DataCategory[]>([]);
    const [metrics, setMetrics] = useState<ComplianceMetric[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<ResidencyPolicy | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [fetchedPolicies, fetchedZones, fetchedCategories, fetchedMetrics] = await Promise.all([
                mockApi.fetchPolicies(),
                mockApi.fetchZones(),
                mockApi.fetchCategories(),
                mockApi.fetchMetrics(),
            ]);
            setPolicies(fetchedPolicies);
            setZones(fetchedZones);
            setCategories(fetchedCategories);
            setMetrics(fetchedMetrics);
        } catch (err: any) {
            setError(`Failed to load data: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handlePolicySave = async (policy: ResidencyPolicy) => {
        try {
            if (policy.id && MOCK_POLICIES.some(p => p.id === policy.id)) {
                await mockApi.updatePolicy(policy);
            } else {
                // Ensure temporary ID is removed before creating
                const { id, complianceScore, status, lastAuditDate, ...newPolicyData } = policy;
                await mockApi.createPolicy(newPolicyData);
            }
            await fetchData();
        } catch (error) {
            console.error("Policy operation failed:", error);
            throw error; // Re-throw to be caught by the form
        }
    };

    const handlePolicyEdit = (policy: ResidencyPolicy) => {
        setEditingPolicy(policy);
        setIsFormModalOpen(true);
    };

    const handlePolicyDelete = async (id: string) => {
        if (!confirm('Are you sure you want to permanently delete this residency policy? This action requires a full compliance audit!')) return;
        setIsLoading(true);
        try {
            await mockApi.deletePolicy(id);
            await fetchData();
        } catch (error) {
            alert(`Failed to delete policy: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleModalClose = () => {
        setIsFormModalOpen(false);
        setEditingPolicy(null);
    };

    const getTabClassName = (tab: string) =>
        `px-4 py-2 rounded-t-lg font-medium ${activeTab === tab ? 'bg-gray-700 text-white border-b-2 border-cyan-500' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`;

    if (isLoading) {
        return (
            <div className="space-y-6 p-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Data & Key Residency Control Plane</h2>
                <Card>
                    <div className="text-center py-8 text-gray-400">
                        <ClockIcon className="mx-auto h-12 w-12 animate-spin text-cyan-500" />
                        <p className="mt-4">Loading residency configuration and live metrics...</p>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Data & Key Residency Control Plane</h2>

            <nav className="flex space-x-4 border-b border-gray-700 text-sm overflow-x-auto pb-2 -mb-2">
                <button onClick={() => setActiveTab('dashboard')} className={getTabClassName('dashboard')}>
                    <GlobeAltIcon className="w-5 h-5 inline mr-1" /> Dashboard & Live Map
                </button>
                <button onClick={() => setActiveTab('policies')} className={getTabClassName('policies')}>
                    <ShieldCheckIcon className="w-5 h-5 inline mr-1" /> Residency Policies ({policies.length})
                </button>
                <button onClick={() => setActiveTab('zones')} className={getTabClassName('zones')}>
                    <MapPinIcon className="w-5 h-5 inline mr-1" /> Zone Configuration ({zones.length})
                </button>
            </nav>

            <div className="pt-4">
                {error && <div className="p-4 mb-4 bg-red-800 text-white rounded">{error}</div>}

                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                            {metrics.map(metric => (
                                <MetricCard key={metric.id} metric={metric} />
                            ))}
                        </div>
                        <WorldMapSimulator zones={zones} policies={policies} />

                        <Card title="Policy Status Snapshot">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                                {Object.values(ResidencyStatus).map(status => (
                                    <div key={status} className={`p-4 rounded-lg shadow-inner ${status === ResidencyStatus.COMPLIANT ? 'bg-green-900/30' : status === ResidencyStatus.NON_COMPLIANT ? 'bg-red-900/30' : status === ResidencyStatus.PENDING_REVIEW ? 'bg-yellow-900/30' : 'bg-gray-900/30'}`}>
                                        <p className="text-2xl font-bold text-white">
                                            {policies.filter(p => p.status === status).length}
                                        </p>
                                        <p className="text-sm text-gray-400 mt-1">{status.replace(/_/g, ' ')}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                )}

                {activeTab === 'policies' && (
                    <Card title="Managed Residency Policies">
                        <div className="flex justify-end mb-4">
                            <button onClick={() => { setEditingPolicy(null); setIsFormModalOpen(true); }} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center space-x-2">
                                <PlusIcon className="w-5 h-5" />
                                <span>New Policy</span>
                            </button>
                        </div>
                        <ResidencyPolicyList
                            policies={policies}
                            zones={zones}
                            onEdit={handlePolicyEdit}
                            onDelete={handlePolicyDelete}
                        />
                    </Card>
                )}

                {activeTab === 'zones' && (
                    <Card title="Residency Zone & Infrastructure Configuration">
                        <p className="text-gray-400 mb-6">Manage the list of trusted geographical zones and their associated infrastructure providers used by AegisGuard Pro for data storage and key management.</p>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Zone ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Region / Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Provider</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Countries Covered</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Latency (ms)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-gray-800 divide-y divide-gray-700">
                                    {zones.map(zone => (
                                        <tr key={zone.id} className="hover:bg-gray-700">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-300">{zone.id}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-white font-semibold">{zone.name} ({zone.regionCode})</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">{zone.infrastructureProvider}</td>
                                            <td className="px-4 py-3 text-sm text-gray-400">{zone.countries.join(', ')}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-yellow-400 font-mono">{zone.currentLatencyMs}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm">
                                                <button className="text-indigo-400 hover:text-indigo-300 disabled:opacity-50" disabled>
                                                    <Cog6ToothIcon className="w-5 h-5 inline" /> Configure
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-xs text-gray-500 mt-4">Note: Zone configuration changes often require infrastructure provisioning and KMS updates, and are typically managed via an Infrastructure-as-Code pipeline, linked here.</p>
                    </Card>
                )}
            </div>

            {/* Modal for Policy Form */}
            <div className={`fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-75 flex items-center justify-center p-4 ${isFormModalOpen ? '' : 'hidden'}`}>
                <div className="relative bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full" onClick={e => e.stopPropagation()}>
                    <div className="p-6">
                        <ResidencyPolicyForm
                            policy={editingPolicy}
                            zones={zones}
                            categories={categories}
                            onSave={handlePolicySave}
                            onClose={handleModalClose}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataResidencyPage;