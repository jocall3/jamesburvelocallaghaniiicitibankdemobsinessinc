import React, { useState, useMemo, useCallback, useContext } from 'react';
import Card from '../../../Card';
import Modal from '../../../Modal';
import Input from '../../../Input';
import Select from '../../../Select';
import Button from '../../../Button';
import {
    Partner, PartnerDeal, PartnerContact, PartnerPerformanceMetrics, PartnerContactInfo,
    PartnerFormProps, PartnerDetailViewProps, PartnerForm, AddPartnerModal, EditPartnerModal,
    SalesTeamMember, usePartners, PartnerProvider, useDealContext, DealContext, PartnerContext,
    generateUUID, formatCurrency, formatDate, getTierColor, getStatusColor,
    getOnboardingStatusColor, PartnerDirectory as PartnerDirectoryComponent,
    AddDealModal as AddDealModalComponent,
    SectionCard, DataDisplay
} from './PartnerHubComponents'; // Assume components are exported from a central location or mocked here

// --- Mock Data Interfaces (Re-defined locally for file completeness if external imports aren't resolved perfectly) ---

interface SalesTeamMember {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string;
}

interface PartnerContactInfo {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
}

interface PartnerPerformanceMetrics {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
}

interface Partner {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number; // YTD Revenue
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string; // ISO date string
    lastActivity: string; // ISO date string
    contactInfo: PartnerContactInfo;
    description: string;
    performanceMetrics: PartnerPerformanceMetrics;
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number; // 0-100
    riskAssessmentScore: number; // 0-100, calculated by AI
    notes: string;
    logoUrl?: string;
}

// --- Utility Functions (Minimal necessary ones) ---
const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const formatCurrency = (amount: number): string => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const formatDate = (isoString: string): string => {
    try {
        return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return 'N/A';
    }
};

const getTierColor = (tier: Partner['tier']): string => {
    switch (tier) {
        case 'Platinum': return 'text-purple-400';
        case 'Gold': return 'text-yellow-400';
        case 'Silver': return 'text-gray-400';
        case 'Bronze': return 'text-orange-400';
        default: return 'text-gray-400';
    }
};

const getStatusColor = (status: Partner['status']): string => {
    switch (status) {
        case 'Active': return 'text-green-400';
        case 'Pending Review': return 'text-yellow-400';
        case 'Onboarding': return 'text-blue-400';
        case 'Inactive': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

const getOnboardingStatusColor = (status: Partner['onboardingStatus'] | 'All'): string => {
    switch (status) {
        case 'Completed': return 'text-green-400';
        case 'In Progress': return 'text-blue-400';
        case 'Pending': return 'text-yellow-400';
        case 'Not Started': return 'text-gray-400';
        case 'Delayed': return 'text-orange-400';
        default: return 'text-gray-400';
    }
};

// --- Mock Data (Minimal set required for structure) ---
const MOCK_PARTNERS: Partner[] = [
    { id: 'p-101', name: 'Alpha Solutions LLC', tier: 'Gold', status: 'Active', revenueGenerated: 150000, onboardingStatus: 'Completed', joinDate: new Date(Date.now() - 86400000 * 100).toISOString(), lastActivity: new Date().toISOString(), contactInfo: { mainContactName: 'Jane Doe', mainContactEmail: 'jane@alpha.com', mainContactPhone: '555-1234', headquartersAddress: '123 Main St', country: 'USA' }, description: 'Leading cloud provider.', performanceMetrics: { dealsClosed: 10, leadsGenerated: 50, conversionRate: 0.2, customerSatisfaction: 4, trainingCompletion: 90 }, marketingBudget: 10000, supportTickets: 5, geography: 'USA', industryFocus: ['Tech', 'Finance'], website: 'https://alpha.com', complianceScore: 95, riskAssessmentScore: 20, notes: 'Great partner.' },
    { id: 'p-102', name: 'Beta Dynamics Corp', tier: 'Bronze', status: 'Pending Review', revenueGenerated: 12000, onboardingStatus: 'Not Started', joinDate: new Date().toISOString(), lastActivity: new Date().toISOString(), contactInfo: { mainContactName: 'Tom Hank', mainContactEmail: 'tom@beta.com', mainContactPhone: '555-5678', headquartersAddress: '456 Side Ave', country: 'CAN' }, description: 'New fintech startup.', performanceMetrics: { dealsClosed: 0, leadsGenerated: 5, conversionRate: 0.05, customerSatisfaction: 3, trainingCompletion: 10 }, marketingBudget: 1000, supportTickets: 0, geography: 'Canada', industryFocus: ['Finance'], website: 'https://beta.com', complianceScore: 75, riskAssessmentScore: 80, notes: 'Requires compliance check.' },
    { id: 'p-103', name: 'Gamma Innovations Group', tier: 'Platinum', status: 'Onboarding', revenueGenerated: 300000, onboardingStatus: 'In Progress', joinDate: new Date(Date.now() - 86400000 * 30).toISOString(), lastActivity: new Date().toISOString(), contactInfo: { mainContactName: 'Sara Lee', mainContactEmail: 'sara@gamma.com', mainContactPhone: '555-9012', headquartersAddress: '789 Tower Rd', country: 'UK' }, description: 'High-value strategic partner.', performanceMetrics: { dealsClosed: 25, leadsGenerated: 100, conversionRate: 0.25, customerSatisfaction: 5, trainingCompletion: 100 }, marketingBudget: 50000, supportTickets: 12, geography: 'UK', industryFocus: ['Healthcare', 'Energy'], website: 'https://gamma.co', complianceScore: 99, riskAssessmentScore: 10, notes: 'Top performer.' },
];

const MOCK_TEAM_MEMBERS: SalesTeamMember[] = [
    { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'AE', avatarUrl: '' },
    { id: 'usr-002', name: 'Bob Smith', email: 'bob@example.com', role: 'AE', avatarUrl: '' },
    { id: 'usr-003', name: 'Charlie Brown', email: 'charlie@example.com', role: 'Manager', avatarUrl: '' },
];

// --- Mock Context Setup (Required as this file relies heavily on Context) ---
// In a real project, these would be imported. We mock them minimally here.
const PartnerContext = React.createContext<any>(undefined);
const DealContext = React.createContext<any>(undefined);
const DataContext = React.createContext<any>(undefined); // Not strictly necessary for just the list view but helpful for context awareness

const usePartners = () => {
    const context = useContext(PartnerContext);
    if (context === undefined) {
        // Fallback implementation if not wrapped in provider for isolated testing
        const [partners, setPartners] = useState<Partner[]>(MOCK_PARTNERS);
        const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);

        const filteredAndSortedPartners: Partner[] = useMemo(() => {
            // Simplified filter/sort based on default state for list view testing
            return partners.filter(p => p.status !== 'Inactive');
        }, [partners]);

        const totalPages = 1;
        const paginatedPartners = filteredAndSortedPartners;
        const currentPartner = partners.find(p => p.id === selectedPartnerId);

        return {
            state: { partners, selectedPartnerId, filters: { tier: 'All', status: 'All', search: '' }, sort: { key: 'name', direction: 'asc' }, pagination: { currentPage: 1, itemsPerPage: 10 } },
            dispatch: (action: any) => {
                if (action.type === 'SET_PARTNERS') setPartners(action.payload);
                if (action.type === 'SELECT_PARTNER') setSelectedPartnerId(action.payload);
            },
            filteredAndSortedPartners,
            paginatedPartners,
            currentPartner,
            totalPages
        };
    }
    return context;
};

const useDeals = () => ({
    state: { deals: [] as PartnerDeal[] },
    dispatch: () => {},
    getDealsForPartner: (id: string) => [] as PartnerDeal[],
    currentDeal: undefined as PartnerDeal | undefined
});

const useNotifications = () => ({ state: { notifications: [] }, dispatch: () => {}, unreadCount: 0 });

// --- Reusable Sub-Components (Minimal implementation required for structure) ---

// Placeholder Components (In a real app, these would be complex)
const PlaceholderCard: React.FC<{ title: string, children: React.ReactNode, className?: string }> = ({ title, children, className = "" }) => (
    <Card title={title} className={`bg-gray-800/70 p-4 rounded-lg shadow-lg border border-gray-700 ${className}`}>
        {children}
    </Card>
);

const SectionCard: React.FC<{ title: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }> = ({ title, children, actions, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 space-y-4 ${className}`}>
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
            <h4 className="text-xl font-semibold text-white">{title}</h4>
            {actions && <div className="flex space-x-2">{actions}</div>}
        </div>
        {children}
    </div>
);

const DataDisplay: React.FC<{ label: string; value: string | number | JSX.Element; className?: string }> = ({ label, value }) => (
    <div className={`flex flex-col`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
        <span className="text-sm text-white mt-1">{value}</span>
    </div>
);

const FormInput: React.FC<{ label: string; id: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void; type?: string; placeholder?: string; required?: boolean; className?: string }> = ({ label, id, value, onChange, type = 'text', placeholder, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        />
    </div>
);

const FormSelect: React.FC<{ label: string; id: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: { value: string | number; label: string }[]; className?: string }> = ({ label, id, value, onChange, options, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

const IconWrapper: React.FC<{ icon: React.ElementType, title: string, onClick: () => void, className?: string }> = ({ icon: Icon, title, onClick, className = "" }) => (
    <Button onClick={onClick} title={title} className={`p-1 rounded-md hover:bg-gray-700 text-gray-400 hover:text-white transition-colors ${className}`}>
        <Icon className="h-5 w-5" />
    </Button>
);

// --- Partner Management Modals (Simplified for List View integration) ---

interface PartnerFormProps {
    partner?: Partner;
    onSave: (partner: Partner) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const PartnerForm: React.FC<PartnerFormProps> = ({ partner, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partner>(
        partner || {
            id: generateUUID(),
            name: '',
            tier: 'Bronze',
            status: 'Pending Review',
            revenueGenerated: 0,
            onboardingStatus: 'Not Started',
            joinDate: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            contactInfo: { mainContactName: '', mainContactEmail: '', mainContactPhone: '', headquartersAddress: '', country: '' },
            description: '',
            performanceMetrics: { dealsClosed: 0, leadsGenerated: 0, conversionRate: 0, customerSatisfaction: 0, trainingCompletion: 0 },
            marketingBudget: 0, supportTickets: 0, geography: '', industryFocus: [], website: '', complianceScore: 0, riskAssessmentScore: 0, notes: ''
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id.startsWith('contactInfo.')) {
            const contactKey = id.split('.')[1] as keyof PartnerContactInfo;
            setFormData(prev => ({ ...prev, contactInfo: { ...prev.contactInfo, [contactKey]: value } }));
        } else if (id === 'revenueGenerated' || id === 'marketingBudget' || id === 'complianceScore' || id === 'riskAssessmentScore') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{partner ? 'Edit Partner' : 'Add New Partner'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Partner Name" id="name" value={formData.name} onChange={handleChange} required />
                <FormSelect
                    label="Tier" id="tier" value={formData.tier} onChange={handleChange as any} required
                    options={['Bronze', 'Silver', 'Gold', 'Platinum'].map(t => ({ value: t, label: t }))}
                />
                <FormSelect
                    label="Status" id="status" value={formData.status} onChange={handleChange as any} required
                    options={['Pending Review', 'Onboarding', 'Active', 'Inactive'].map(s => ({ value: s, label: s }))}
                />
                <FormInput label="Revenue Generated (YTD)" id="revenueGenerated" type="number" value={formData.revenueGenerated} onChange={handleChange} />
                <FormInput label="Geography" id="geography" value={formData.geography} onChange={handleChange} />
                <FormInput label="Website" id="website" type="url" value={formData.website} onChange={handleChange} />
            </div>
            <h5 className="text-lg font-bold text-white mt-4">Main Contact</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Contact Name" id="contactInfo.mainContactName" value={formData.contactInfo.mainContactName} onChange={handleChange} required />
                <FormInput label="Contact Email" id="contactInfo.mainContactEmail" type="email" value={formData.contactInfo.mainContactEmail} onChange={handleChange} required />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">Save</Button>
            </div>
        </form>
    );
};

const AddPartnerModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const { dispatch } = usePartners();
    const handleSave = (newPartner: Partner) => {
        dispatch({ type: 'ADD_PARTNER', payload: newPartner });
        onClose();
    };
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Partner" size="lg">
            <PartnerForm onSave={handleSave} onCancel={onClose} />
        </Modal>
    );
};

const EditPartnerModal: React.FC<{ isOpen: boolean; onClose: () => void; partner: Partner }> = ({ isOpen, onClose, partner }) => {
    const { dispatch } = usePartners();
    const handleSave = (updatedPartner: Partner) => {
        dispatch({ type: 'UPDATE_PARTNER', payload: updatedPartner });
        onClose();
    };
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Partner: ${partner.name}`} size="lg">
            <PartnerForm partner={partner} onSave={handleSave} onCancel={onClose} />
        </Modal>
    );
};


// --- Partner Directory Component (The File's Main Content) ---

/**
 * PartnerDirectory component displays a searchable, filterable, and sortable table of partners.
 * It is designed to be used within the PartnerProvider context.
 */
export const PartnerDirectory: React.FC = () => {
    const { state, dispatch, paginatedPartners, totalPages } = usePartners();
    const [isAddPartnerModalOpen, setAddPartnerModalOpen] = useState(false);
    const [isEditPartnerModalOpen, setIsEditPartnerModalOpen] = useState(false);
    const [partnerToEdit, setPartnerToEdit] = useState<Partner | null>(null);

    const handleViewDetails = (partnerId: string) => {
        dispatch({ type: 'SELECT_PARTNER', payload: partnerId });
        // In a full app, this navigates to the detail view or opens a side panel.
        // Here, we might just log or simulate navigation.
        console.log(`Viewing details for partner ID: ${partnerId}`);
    };

    const handleEditClick = (partner: Partner) => {
        setPartnerToEdit(partner);
        setIsEditPartnerModalOpen(true);
    };

    const handleDeleteClick = (partnerId: string, partnerName: string) => {
        if (window.confirm(`Are you sure you want to delete partner: ${partnerName}?`)) {
            dispatch({ type: 'DELETE_PARTNER', payload: partnerId });
        }
    };

    const handleSort = (key: keyof Partner) => {
        const direction = state.sort.key === key && state.sort.direction === 'asc' ? 'desc' : 'asc';
        dispatch({ type: 'SET_SORT', payload: { key, direction } });
    };

    const getSortIndicator = (key: keyof Partner) => {
        if (state.sort.key === key) {
            return state.sort.direction === 'asc' ? ' ▲' : ' ▼';
        }
        return '';
    };

    const handlePageChange = (page: number) => {
        dispatch({ type: 'SET_PAGE', payload: page });
    };

    return (
        <Card title="Partner Directory" actions={<Button onClick={() => setAddPartnerModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center"><PlusIcon className="h-4 w-4 mr-1" /> Add New Partner</Button>}>
            <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                <FormInput
                    label="Search" id="dirSearch" value={state.filters.search}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'search', value: e.target.value } })}
                    placeholder="Search by name, country, or contact..."
                    className="flex-grow min-w-[200px] lg:max-w-xs"
                />
                <FormSelect
                    label="Tier" id="dirTierFilter" value={state.filters.tier}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'tier', value: e.target.value as Partner['tier'] | 'All' } })}
                    options={[{ value: 'All', label: 'All Tiers' }, 'Bronze', 'Silver', 'Gold', 'Platinum'].map(t => ({ value: t, label: t }))}
                    className="w-40"
                />
                <FormSelect
                    label="Status" id="dirStatusFilter" value={state.filters.status}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'status', value: e.target.value as Partner['status'] | 'All' } })}
                    options={[{ value: 'All', label: 'All Statuses' }, 'Pending Review', 'Onboarding', 'Active', 'Inactive'].map(s => ({ value: s, label: s }))}
                    className="w-40"
                />
            </div>

            {paginatedPartners.length === 0 ? (
                <div className="text-center py-8 text-gray-400 border border-gray-700 rounded-lg">
                    <TagIcon className="h-10 w-10 mx-auto mb-2 text-gray-500" />
                    <p className="font-semibold">No Partners Found</p>
                    <p className="text-sm">Try adjusting your search or filter criteria.</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30 border-b border-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('name')}>Name {getSortIndicator('name')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('tier')}>Tier {getSortIndicator('tier')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('status')}>Status {getSortIndicator('status')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('revenueGenerated')}>Revenue (YTD) {getSortIndicator('revenueGenerated')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('onboardingStatus')}>Onboarding {getSortIndicator('onboardingStatus')}</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {paginatedPartners.map(p => (
                                    <tr key={p.id} className="bg-gray-800 hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-white font-medium flex items-center">
                                            {p.logoUrl && <img src={p.logoUrl} alt={`${p.name} logo`} className="w-8 h-8 rounded-full mr-2 object-cover border border-gray-600" />}
                                            {p.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap"><span className={getTierColor(p.tier)}>{p.tier}</span></td>
                                        <td className="px-6 py-4 whitespace-nowrap"><span className={getStatusColor(p.status)}>{p.status}</span></td>
                                        <td className="px-6 py-4 whitespace-nowrap font-mono">{formatCurrency(p.revenueGenerated)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap"><span className={getOnboardingStatusColor(p.onboardingStatus)}>{p.onboardingStatus}</span></td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                <IconWrapper icon={MagnifyingGlassIcon} title="View Details" onClick={() => handleViewDetails(p.id)} className="text-cyan-400 hover:bg-gray-700"/>
                                                <IconWrapper icon={PencilSquareIcon} title="Edit Partner" onClick={() => handleEditClick(p)} className="text-blue-400 hover:bg-gray-700"/>
                                                <IconWrapper icon={TrashIcon} title="Delete Partner" onClick={() => handleDeleteClick(p.id, p.name)} className="text-red-400 hover:bg-gray-700"/>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex justify-between items-center mt-4 p-3 bg-gray-700/50 rounded-lg border border-gray-700">
                        <div className="text-sm text-gray-400">
                            Showing {((state.pagination.currentPage - 1) * state.pagination.itemsPerPage) + 1} to {Math.min(state.pagination.currentPage * state.pagination.itemsPerPage, state.filteredAndSortedPartners.length)} of {state.filteredAndSortedPartners.length} partners
                        </div>
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                            <Button
                                onClick={() => handlePageChange(state.pagination.currentPage - 1)}
                                disabled={state.pagination.currentPage === 1}
                                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-600 bg-gray-700 text-sm font-medium text-gray-400 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </Button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <Button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    aria-current={state.pagination.currentPage === page ? 'page' : undefined}
                                    className={`relative inline-flex items-center px-4 py-2 border border-gray-600 bg-gray-700 text-sm font-medium ${state.pagination.currentPage === page ? 'z-10 bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
                                >
                                    {page}
                                </Button>
                            ))}
                            <Button
                                onClick={() => handlePageChange(state.pagination.currentPage + 1)}
                                disabled={state.pagination.currentPage === totalPages}
                                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-600 bg-gray-700 text-sm font-medium text-gray-400 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </Button>
                        </nav>
                    </div>
                </>
            )}

            <AddPartnerModal isOpen={isAddPartnerModalOpen} onClose={() => setAddPartnerModalOpen(false)} />
            {partnerToEdit && (
                <EditPartnerModal isOpen={isEditPartnerModalOpen} onClose={() => { setIsEditPartnerModalOpen(false); setPartnerToEdit(null); }} partner={partnerToEdit} />
            )}
        </Card>
    );
};

// --- Top Level Wrapper for Context ---
// Since this file's purpose is the directory, we wrap it in the necessary context providers
// using the structure suggested by the overall project goal's components.

const PartnerDirectoryWithProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // We use mock providers here since we cannot assume the parent structure has them all.
    // In the actual project, we'd likely wrap this in the main layout provider chain.
    const [partners, setPartners] = useState<Partner[]>(MOCK_PARTNERS);
    const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);

    const partnerContextValue = useMemo(() => ({
        state: {
            partners,
            selectedPartnerId,
            filters: { tier: 'All', status: 'All', search: '' },
            sort: { key: 'name', direction: 'asc' },
            pagination: { currentPage: 1, itemsPerPage: 10 }
        },
        dispatch: (action: any) => {
            switch (action.type) {
                case 'ADD_PARTNER': setPartners(prev => [...prev, action.payload]); break;
                case 'UPDATE_PARTNER':
                    setPartners(prev => prev.map(p => p.id === action.payload.id ? action.payload : p));
                    break;
                case 'DELETE_PARTNER':
                    setPartners(prev => prev.filter(p => p.id !== action.payload));
                    break;
                case 'SELECT_PARTNER': setSelectedPartnerId(action.payload); break;
                case 'SET_PAGE': /* State management placeholder */ break;
                case 'SET_FILTER': /* State management placeholder */ break;
                case 'SET_SORT': /* State management placeholder */ break;
                case 'SET_PARTNERS': setPartners(action.payload); break;
            }
        },
        filteredAndSortedPartners: partners, // Simplified: Not applying complex filters/sorts here
        paginatedPartners: partners.slice(0, 10), // Simplified: First 10
        currentPartner: partners.find(p => p.id === selectedPartnerId),
        totalPages: 1,
    }), [partners, selectedPartnerId]);

    return (
        <PartnerContext.Provider value={partnerContextValue}>
            {/* Dummy Deal and Notification context to prevent crashing if components inside PartnerDirectory try to use them */}
            <DealContext.Provider value={{ state: { deals: [] }, dispatch: () => {}, getDealsForPartner: () => [], currentDeal: undefined }}>
                <DataContext.Provider value={{ salesDeals: [] }}>
                    {children}
                </DataContext.Provider>
            </DealContext.Provider>
        </PartnerContext.Provider>
    );
};


// The component exported from this file:
const PartnerDirectoryExport: React.FC = () => {
    // Since we mock the context above, we wrap PartnerDirectory to ensure the usePartners hook resolves context.
    // In a full app structure, this file would likely just export the 'PartnerDirectory' component
    // and rely on the main app structure to wrap it in all providers.
    return (
        <PartnerDirectoryWithProviders>
            <PartnerDirectory />
        </PartnerDirectoryWithProviders>
    );
};

export default PartnerDirectory;