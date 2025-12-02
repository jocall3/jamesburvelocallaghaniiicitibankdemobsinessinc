import React, { useState, useEffect, useCallback, createContext, useContext, useReducer } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";
import { ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon, ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon, TrophyIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon, EnvelopeIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import Modal from '../../../Modal'; // Assuming a generic Modal component exists
import Input from '../../../Input'; // Assuming a generic Input component exists
import Select from '../../../Select'; // Assuming a generic Select component exists
import Button from '../../../Button'; // Assuming a generic Button component exists
import DatePicker from 'react-datepicker'; // Assuming a date picker library, e.g., react-datepicker
import 'react-datepicker/dist/react-datepicker.css';
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';

// --- Existing Types (Copied for self-containment or assumed to be in scope) ---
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

interface PartnerDeal {
    id: string;
    partnerId: string;
    dealName: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
    closeDate: string; // ISO date string
    description: string;
    expectedRevenueShare: number;
    dealOwner: string;
    lastUpdate: string; // ISO date string
    priority: 'High' | 'Medium' | 'Low';
    productsInvolved: string[];
}

interface PartnerContact {
    id: string;
    partnerId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    lastContactDate: string; // ISO date string
    notes: string;
}

interface MarketingResource {
    id: string;
    title: string;
    type: 'Brochure' | 'Case Study' | 'Whitepaper' | 'Presentation' | 'Image Pack' | 'Video';
    category: 'Product A' | 'Product B' | 'General Marketing' | 'Brand Guidelines';
    url: string;
    uploadDate: string; // ISO date string
    version: string;
    description: string;
}

interface TrainingModule {
    id: string;
    title: string;
    category: 'Sales' | 'Technical' | 'Product' | 'Compliance';
    url: string;
    durationMinutes: number;
    completionStatus: 'Not Started' | 'In Progress' | 'Completed';
    dueDate?: string; // ISO date string
    description: string;
}

interface Notification {
    id: string;
    type: 'Alert' | 'Update' | 'Info' | 'Reminder';
    message: string;
    date: string; // ISO date string
    read: boolean;
    targetPartnerId?: string; // Optional: if notification is for a specific partner
    priority: 'High' | 'Medium' | 'Low';
    actionLink?: string;
}

interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    status: 'Pending' | 'In Progress' | 'Completed' | 'Skipped';
    dueDate?: string; // ISO date string
    assignedTo: string;
    documentsRequired: string[];
}

interface AuditLogEntry {
    id: string;
    timestamp: string; // ISO date string
    userId: string;
    action: string;
    targetEntity: 'Partner' | 'Deal' | 'Contact' | 'Resource';
    targetEntityId: string;
    details: string;
}

interface RevenueForecast {
    quarter: string; // e.g., 'Q1 2024'
    expectedRevenue: number;
    actualRevenue?: number;
    variance?: number;
}

interface AIInsight {
    id: string;
    type: 'Risk' | 'Performance' | 'Recommendation' | 'Content Suggestion';
    summary: string;
    details: string;
    dateGenerated: string; // ISO date string
    relatedPartnerId?: string;
    confidenceScore?: number; // 0-1
}

interface SalesTeamMember {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string;
}

// Mock Data placeholders (to ensure helper functions work)
const MOCK_PARTNERS: Partner[] = [];
const MOCK_RESOURCES: MarketingResource[] = [];
const MOCK_TRAINING_MODULES: TrainingModule[] = [];
const MOCK_AUDIT_LOGS: AuditLogEntry[] = [];
const MOCK_SALES_TEAM: SalesTeamMember[] = [
    { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=1' },
    { id: 'usr-002', name: 'Bob Smith', email: 'bob@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=2' },
];

// --- Utility Functions (Copied/Simplified from the first file) ---
export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

export const formatCurrency = (amount: number): string => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

export const formatDate = (isoString: string, includeTime = false): string => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    if (!isoString) return 'N/A';
    try {
        return new Date(isoString).toLocaleDateString('en-US', options);
    } catch {
        return 'Invalid Date';
    }
};

export const calculateDaysDifference = (date1: string, date2: string): number => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getTierColor = (tier: Partner['tier']): string => {
    switch (tier) {
        case 'Platinum': return 'text-purple-400';
        case 'Gold': return 'text-yellow-400';
        case 'Silver': return 'text-gray-400';
        case 'Bronze': return 'text-orange-400';
        default: return 'text-gray-400';
    }
};

export const getStatusColor = (status: Partner['status']): string => {
    switch (status) {
        case 'Active': return 'text-green-400';
        case 'Pending Review': return 'text-yellow-400';
        case 'Onboarding': return 'text-blue-400';
        case 'Inactive': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const getOnboardingStatusColor = (status: OnboardingStep['status'] | TrainingModule['completionStatus']): string => {
    switch (status) {
        case 'Completed': return 'text-green-400';
        case 'In Progress': return 'text-blue-400';
        case 'Pending': return 'text-yellow-400';
        case 'Not Started': return 'text-gray-400';
        case 'Delayed': return 'text-orange-400';
        case 'Skipped': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const getDealStageColor = (stage: PartnerDeal['stage']): string => {
    switch (stage) {
        case 'Closed Won': return 'bg-green-600';
        case 'Closed Lost': return 'bg-red-600';
        case 'Negotiation': return 'bg-yellow-600';
        case 'Proposal': return 'bg-blue-600';
        case 'Qualification': return 'bg-indigo-600';
        case 'Prospecting': return 'bg-gray-600';
        default: return 'bg-gray-600';
    }
};

// Recreate minimal DataContext and PartnerContext hooks structure needed for this file
const DataContext = createContext<any>(undefined);
const PartnerContext = createContext<any>(undefined);

// Minimal mock providers needed for component rendering context
const PartnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer((s: any, a: any) => s, { partners: MOCK_PARTNERS, selectedPartnerId: null });
    const value = { state, dispatch, filteredAndSortedPartners: MOCK_PARTNERS, paginatedPartners: MOCK_PARTNERS, currentPartner: null, totalPages: 1 };
    return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
};

const usePartners = () => {
    const context = useContext(PartnerContext);
    if (context === undefined) {
        // Provide a mock context if running in isolation without full provider setup
        return {
            currentPartner: null,
            dispatch: () => {},
            state: { filters: { search: '' } }
        };
    }
    return context;
};

const DealContext = createContext<any>(undefined);
const DealProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const value = { deals: [], getDealsForPartner: () => [], currentDeal: undefined, dispatch: () => {} };
    return <DealContext.Provider value={value}>{children}</DealContext.Provider>;
};
const useDeals = () => useContext(DealContext) || { deals: [], getDealsForPartner: () => [], currentDeal: undefined, dispatch: () => {} };

const NotificationContext = createContext<any>(undefined);
const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const value = { state: { notifications: [] }, dispatch: () => {}, unreadCount: 0 };
    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
const useNotifications = () => useContext(NotificationContext) || { state: { notifications: [] }, dispatch: () => {}, unreadCount: 0 };

export const aiService = {
    generateContent: async (prompt: string): Promise<string> => {
        // Mock implementation
        return `AI assessment for: ${prompt.substring(0, 50)}...`;
    },
    generateRiskAssessment: async (partnerName: string): Promise<string> => {
        return `Risk assessment generated for ${partnerName}. Confidence score is high. Monitor compliance closely.`;
    },
    generateMarketingCopy: async (productName: string, partnerName: string, targetAudience: string, tone: string): Promise<string> => {
        return `Headline: Great opportunity for ${partnerName}!\nBody: Achieve success with ${productName} by targeting ${targetAudience} with a ${tone} approach.`;
    },
    recommendTraining: async (partnerName: string, currentTraining: string[]): Promise<string> => {
        return `Based on your completion of ${currentTraining.length} modules, consider focusing on Advanced Security Protocols and Q3 Roadmap Deep Dive.`;
    }
};

// Minimal Form/Modal/Card components needed for context
const FormInput: React.FC<any> = ({ label, id, value, onChange, type = 'text', placeholder, required = false, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            id={id}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        />
    </div>
);
const FormSelect: React.FC<any> = ({ label, id, value, onChange, options = [], required = false, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);
const FormTextArea: React.FC<any> = ({ label, id, value, onChange, placeholder, required = false, rows = 3, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <textarea
            id={id}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            rows={rows}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        />
    </div>
);
const Card: React.FC<{ title?: string, children: React.ReactNode, className?: string }> = ({ title, children, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-xl border border-gray-700 ${className || ''}`}>
        {title && <h3 className="p-4 border-b border-gray-700 text-lg font-semibold text-white">{title}</h3>}
        <div className={title ? 'p-4' : ''}>{children}</div>
    </div>
);
const Modal: React.FC<any> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl border border-gray-700 m-4`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <div className="p-6 space-y-4">
                    {children}
                </div>
            </div>
        </div>
    );
};
const Button: React.FC<any> = ({ children, onClick, className, type = 'button', title }) => (
    <button type={type} onClick={onClick} className={`rounded-lg transition-colors disabled:opacity-50 ${className || ''}`} title={title}>
        {children}
    </button>
);
const Input: React.FC<any> = ({ label, name, value, onChange, type = 'text', required, disabled, prefix, className }) => (
    <div className={className}>
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center bg-gray-700/50 border border-gray-600 rounded-lg focus-within:border-cyan-500 focus-within:ring-cyan-500">
            {prefix && <span className="text-gray-400 px-3">{prefix}</span>}
            <input
                type={type}
                name={name}
                id={name}
                value={value || ''}
                onChange={onChange}
                required={required}
                disabled={disabled}
                className={`w-full bg-transparent p-2 text-white placeholder-gray-400 ${prefix ? '' : 'px-3'} focus:outline-none`}
            />
        </div>
    </div>
);
const Select: React.FC<any> = ({ label, name, value, onChange, options = [], required, className }) => (
    <div className={className}>
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            name={name}
            id={name}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

const useToast = () => {
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; id: string } | null>(null);
    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
        const id = Date.now().toString();
        setToast({ message, type, id });
        setTimeout(() => {
            setToast(prev => (prev?.id === id ? null : prev));
        }, 3000);
    }, []);
    const ToastComponent: React.FC = () => {
        if (!toast) return null;
        const baseClasses = "fixed bottom-4 right-4 p-4 rounded-lg shadow-lg text-white flex items-center gap-2 z-50 transition-all duration-300 ease-out transform";
        let typeClasses = "";
        let IconComponent = InformationCircleIcon;
        switch (toast.type) {
            case 'success': typeClasses = "bg-green-600"; IconComponent = CheckCircleIcon; break;
            case 'error': typeClasses = "bg-red-600"; IconComponent = XMarkIcon; break;
            case 'info': default: typeClasses = "bg-blue-600"; IconComponent = InformationCircleIcon; break;
        }
        return (
            <div className={`${baseClasses} ${typeClasses}`}>
                <IconComponent className="h-6 w-6" />
                <span>{toast.message}</span>
                <button onClick={() => setToast(null)} className="ml-4 p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"><XMarkIcon className="h-4 w-4" /></button>
            </div>
        );
    };
    return { showToast, ToastComponent };
};

// --- Partner Detail View Components ---

interface SectionCardProps {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, children, actions, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 space-y-4 ${className}`}>
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
            <h4 className="text-xl font-semibold text-white">{title}</h4>
            {actions && <div className="flex space-x-2">{actions}</div>}
        </div>
        {children}
    </div>
);

interface DataDisplayProps {
    label: string;
    value: string | number | JSX.Element;
    className?: string;
}

const DataDisplay: React.FC<DataDisplayProps> = ({ label, value, className }) => (
    <div className={`flex flex-col ${className}`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
        <span className="text-sm text-white mt-1">{value}</span>
    </div>
);

// --- Partner Detail Tabs ---

const PartnerOverviewTab: React.FC<{ partner: Partner }> = ({ partner }) => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="General Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DataDisplay label="Name" value={partner.name} />
                <DataDisplay label="Tier" value={<span className={getTierColor(partner.tier)}>{partner.tier}</span>} />
                <DataDisplay label="Status" value={<span className={getStatusColor(partner.status)}>{partner.status}</span>} />
                <DataDisplay label="Onboarding Status" value={<span className={getOnboardingStatusColor(partner.onboardingStatus)}>{partner.onboardingStatus}</span>} />
                <DataDisplay label="Revenue Generated (YTD)" value={formatCurrency(partner.revenueGenerated)} />
                <DataDisplay label="Join Date" value={formatDate(partner.joinDate)} />
                <DataDisplay label="Last Activity" value={formatDate(partner.lastActivity, true)} />
                <DataDisplay label="Website" value={<a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">{partner.website}</a>} />
                <DataDisplay label="Geography" value={partner.geography} />
                <DataDisplay label="Industry Focus" value={partner.industryFocus.join(', ')} />
            </div>
        </SectionCard>

        <SectionCard title="Contact Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DataDisplay label="Main Contact" value={partner.contactInfo.mainContactName} />
                <DataDisplay label="Contact Email" value={<a href={`mailto:${partner.contactInfo.mainContactEmail}`} className="text-cyan-400 hover:underline">{partner.contactInfo.mainContactEmail}</a>} />
                <DataDisplay label="Contact Phone" value={partner.contactInfo.mainContactPhone} />
                <DataDisplay label="Headquarters" value={partner.contactInfo.headquartersAddress} />
                <DataDisplay label="Country" value={partner.contactInfo.country} />
            </div>
        </SectionCard>

        <SectionCard title="Performance Overview" className="lg:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <DataDisplay label="Deals Closed" value={partner.performanceMetrics.dealsClosed} />
                <DataDisplay label="Leads Generated" value={partner.performanceMetrics.leadsGenerated} />
                <DataDisplay label="Conversion Rate" value={`${(partner.performanceMetrics.conversionRate * 100).toFixed(2)}%`} />
                <DataDisplay label="Customer Satisfaction" value={`${partner.performanceMetrics.customerSatisfaction}/5`} />
                <DataDisplay label="Training Completion" value={`${partner.performanceMetrics.trainingCompletion}%`} />
            </div>
        </SectionCard>

        <SectionCard title="AI Risk & Compliance" className="lg:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DataDisplay label="Compliance Score" value={`${partner.complianceScore}/100`} />
                <DataDisplay label="AI Risk Assessment Score" value={`${partner.riskAssessmentScore}/100`} />
            </div>
            <DataDisplay label="Internal Notes" value={partner.notes || 'No notes.'} />
            <p className="text-sm text-gray-400 mt-2">
                This score is derived from automated checks and AI-driven risk assessments.
                Regular manual review is recommended for high-risk partners.
            </p>
        </SectionCard>
    </div>
);

// --- Mock Deal Context Mockup for PartnerDealsTab ---
// Redefine useDeals to return context that allows CRUD operations needed below
const mockDealDispatch = () => {};
const useDealsMock = () => ({
    state: { deals: [] },
    dispatch: mockDealDispatch,
    getDealsForPartner: (partnerId: string): PartnerDeal[] => [],
    currentDeal: undefined,
});
// --- End Mock Context ---

export const PartnerDealsTab: React.FC<{ partnerId: string }> = ({ partnerId }) => {
    const { getDealsForPartner, dispatch: dealDispatch } = useDealsMock(); // Using mock hook temporarily
    const deals = getDealsForPartner(partnerId);
    const [isAddDealModalOpen, setAddDealModalOpen] = useState(false);
    const [isEditDealModalOpen, setEditDealModalOpen] = useState(false);
    const [selectedDeal, setSelectedDeal] = useState<PartnerDeal | null>(null);

    const handleEditDeal = (deal: PartnerDeal) => {
        setSelectedDeal(deal);
        setEditDealModalOpen(true);
    };

    const handleDeleteDeal = (dealId: string) => {
        if (window.confirm("Are you sure you want to delete this deal?")) {
            dealDispatch({ type: 'DELETE_DEAL', payload: dealId });
        }
    };

    return (
        <SectionCard
            title="Deals"
            actions={
                <button onClick={() => setAddDealModalOpen(true)} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                    + Add Deal
                </button>
            }
        >
            {deals.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No deals found for this partner.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th className="px-4 py-2 text-left">Deal Name</th>
                                <th className="px-4 py-2 text-left">Value</th>
                                <th className="px-4 py-2 text-left">Stage</th>
                                <th className="px-4 py-2 text-left">Close Date</th>
                                <th className="px-4 py-2 text-left">Owner</th>
                                <th className="px-4 py-2 text-left">Priority</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deals.map(deal => (
                                <tr key={deal.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white">{deal.dealName}</td>
                                    <td className="px-4 py-2">{formatCurrency(deal.value)}</td>
                                    <td className="px-4 py-2">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getDealStageColor(deal.stage)}`}>
                                            {deal.stage}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2">{formatDate(deal.closeDate)}</td>
                                    <td className="px-4 py-2">N/A (Mock Owner)</td>
                                    <td className="px-4 py-2">{deal.priority}</td>
                                    <td className="px-4 py-2 text-right">
                                        <button onClick={() => handleEditDeal(deal)} className="text-blue-400 hover:text-blue-500 mr-2">Edit</button>
                                        <button onClick={() => handleDeleteDeal(deal.id)} className="text-red-400 hover:text-red-500">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {/* Mock Modals - Actual implementation relies on external components */}
            <Modal isOpen={isAddDealModalOpen} onClose={() => setAddDealModalOpen(false)} title="Add New Deal">
                <p className="text-gray-400">Add Deal Form Placeholder (Needs Partner ID)</p>
                <Button onClick={() => setAddDealModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
            </Modal>
            {selectedDeal && (
                <Modal isOpen={isEditDealModalOpen} onClose={() => setEditDealModalOpen(false)} title={`Edit Deal: ${selectedDeal.dealName}`}>
                    <p className="text-gray-400">Edit Deal Form Placeholder</p>
                    <Button onClick={() => setEditDealModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
                </Modal>
            )}
        </SectionCard>
    );
};

export const PartnerContactsTab: React.FC<{ partnerId: string }> = ({ partnerId }) => {
    // Use local state for contacts management within this view
    const [contacts, setContacts] = useState<PartnerContact[]>([]);
    const [isAddContactModalOpen, setAddContactModalOpen] = useState(false);
    const [isEditContactModalOpen, setEditContactModalOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState<PartnerContact | null>(null);

    // Simulate fetching contacts based on partnerId
    useEffect(() => {
        // In a real app, this would fetch based on partnerId
        setContacts([
            { id: 'c1', partnerId, name: 'Jane Doe (Main)', email: `jane.${partnerId}@example.com`, phone: '555-1234', role: 'CEO', lastContactDate: new Date(Date.now() - 86400000 * 5).toISOString(), notes: 'Key decision maker.' },
            { id: 'c2', partnerId, name: 'Mark Twain', email: `mark.${partnerId}@example.com`, phone: '555-5678', role: 'Technical Lead', lastContactDate: new Date(Date.now() - 86400000 * 30).toISOString(), notes: 'Handles integration queries.' },
        ]);
    }, [partnerId]);


    const handleAddContact = (newContact: PartnerContact) => {
        setContacts(prev => [...prev, { ...newContact, partnerId }]);
        setAddContactModalOpen(false);
    };

    const handleUpdateContact = (updatedContact: PartnerContact) => {
        setContacts(prev => prev.map(c => (c.id === updatedContact.id ? updatedContact : c)));
        setEditContactModalOpen(false);
        setSelectedContact(null);
    };

    const handleDeleteContact = (contactId: string) => {
        if (window.confirm("Are you sure you want to delete this contact?")) {
            setContacts(prev => prev.filter(c => c.id !== contactId));
        }
    };

    return (
        <SectionCard
            title="Contacts"
            actions={
                <button onClick={() => setAddContactModalOpen(true)} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                    + Add Contact
                </button>
            }
        >
            {contacts.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No contacts found for this partner.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th className="px-4 py-2 text-left">Name</th>
                                <th className="px-4 py-2 text-left">Role</th>
                                <th className="px-4 py-2 text-left">Email</th>
                                <th className="px-4 py-2 text-left">Phone</th>
                                <th className="px-4 py-2 text-left">Last Contact</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contacts.map(contact => (
                                <tr key={contact.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white">{contact.name}</td>
                                    <td className="px-4 py-2">{contact.role}</td>
                                    <td className="px-4 py-2"><a href={`mailto:${contact.email}`} className="text-cyan-400 hover:underline">{contact.email}</a></td>
                                    <td className="px-4 py-2">{contact.phone}</td>
                                    <td className="px-4 py-2">{formatDate(contact.lastContactDate)}</td>
                                    <td className="px-4 py-2 text-right">
                                        <button onClick={() => { setSelectedContact(contact); setEditContactModalOpen(true); }} className="text-blue-400 hover:text-blue-500 mr-2">Edit</button>
                                        <button onClick={() => handleDeleteContact(contact.id)} className="text-red-400 hover:text-red-500">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {/* Mock Modals */}
            <Modal isOpen={isAddContactModalOpen} onClose={() => setAddContactModalOpen(false)} title="Add New Contact">
                <p className='text-gray-400'>Contact Add Form Placeholder</p>
                <Button onClick={() => setAddContactModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
            </Modal>
            {selectedContact && (
                <Modal isOpen={isEditContactModalOpen} onClose={() => { setEditContactModalOpen(false); setSelectedContact(null); }} title={`Edit Contact: ${selectedContact.name}`}>
                    <p className='text-gray-400'>Contact Edit Form Placeholder</p>
                    <Button onClick={() => setEditContactModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
                </Modal>
            )}
        </SectionCard>
    );
};

const PartnerResourcesTab: React.FC<{ partnerId: string }> = ({ partnerId }) => {
    // For simplicity, resources are global, but partners could have assigned resources too.
    const [resources] = useState<MarketingResource[]>([
        { id: 'res1', title: 'Q3 Sales Playbook', type: 'Brochure', category: 'Product A', url: '#', uploadDate: new Date().toISOString(), version: '1.1', description: 'Latest sales strategies for Q3.' },
        { id: 'res2', title: 'Product B Technical Deep Dive', type: 'Whitepaper', category: 'Product B', url: '#', uploadDate: new Date().toISOString(), version: '2.0', description: 'In-depth technical specs.' },
    ]);

    const handleDownload = (url: string, title: string) => {
        alert(`Simulating download: ${title}`);
        // In a real app, this would trigger an actual download
        // window.open(url, '_blank');
    };

    return (
        <SectionCard title="Available Marketing Resources">
            {resources.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No marketing resources available.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {resources.map(res => (
                        <div key={res.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 flex flex-col justify-between">
                            <div>
                                <h5 className="text-white font-semibold text-base mb-1">{res.title}</h5>
                                <p className="text-gray-400 text-sm mb-2">{res.description}</p>
                                <div className="text-xs text-gray-500 space-y-1">
                                    <p><strong>Type:</strong> <span className="text-gray-300">{res.type}</span></p>
                                    <p><strong>Category:</strong> <span className="text-gray-300">{res.category}</span></p>
                                    <p><strong>Version:</strong> <span className="text-gray-300">{res.version}</span></p>
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={() => handleDownload(res.url, res.title)}
                                    className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-sm font-medium"
                                >
                                    Download
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </SectionCard>
    );
};

export const PartnerTrainingTab: React.FC<{ partner: Partner }> = ({ partner }) => {
    const [trainingModules] = useState<TrainingModule[]>([
        { id: 't1', title: 'Product A Fundamentals', category: 'Product', url: '#', durationMinutes: 60, completionStatus: 'Completed', description: 'Basics of Product A.' },
        { id: 't2', title: 'Advanced Selling Techniques', category: 'Sales', url: '#', durationMinutes: 90, completionStatus: 'In Progress', description: 'Improving closing ratios.' },
        { id: 't3', title: 'Compliance Update 2024', category: 'Compliance', url: '#', durationMinutes: 30, completionStatus: 'Not Started', description: 'New regulatory requirements.' },
    ]);
    const [aiRecommendations, setAiRecommendations] = useState<string>('Click "Get AI Recommendations" to generate suggestions.');
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    const handleCompleteTraining = (moduleId: string) => {
        alert(`Simulating completion for module: ${moduleId}`);
        // State update logic omitted as this component doesn't manage partner state directly
    };

    const handleGetAIRecommendations = async () => {
        setIsLoadingAI(true);
        const completedTrainingTitles = trainingModules.filter(m => m.completionStatus === 'Completed').map(m => m.title);
        const response = await aiService.recommendTraining(partner.name, completedTrainingTitles);
        setAiRecommendations(response);
        setIsLoadingAI(false);
    };

    return (
        <div className="space-y-6">
            <SectionCard title="Assigned Training Modules">
                {trainingModules.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">No training modules assigned.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th className="px-4 py-2 text-left">Title</th>
                                    <th className="px-4 py-2 text-left">Category</th>
                                    <th className="px-4 py-2 text-left">Duration</th>
                                    <th className="px-4 py-2 text-left">Status</th>
                                    <th className="px-4 py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trainingModules.map(module => (
                                    <tr key={module.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-4 py-2 text-white">{module.title}</td>
                                        <td className="px-4 py-2">{module.category}</td>
                                        <td className="px-4 py-2">{module.durationMinutes} min</td>
                                        <td className="px-4 py-2">
                                            <span className={getOnboardingStatusColor(module.completionStatus)}>
                                                {module.completionStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2 text-right">
                                            {module.completionStatus !== 'Completed' && (
                                                <button onClick={() => handleCompleteTraining(module.id)} className="text-green-400 hover:text-green-500 mr-2">Complete</button>
                                            )}
                                            <a href={module.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500">View</a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </SectionCard>
            <SectionCard
                title="AI Training Recommendations"
                actions={
                    <button onClick={handleGetAIRecommendations} disabled={isLoadingAI} className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isLoadingAI ? 'Generating...' : 'Get AI Recommendations'}
                    </button>
                }
            >
                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line">
                    {isLoadingAI ? 'AI is analyzing training needs...' : aiRecommendations}
                </div>
            </SectionCard>
        </div>
    );
};

export const PartnerOnboardingTab: React.FC<{ partner: Partner; onUpdatePartner: (partner: Partner) => void }> = ({ partner, onUpdatePartner }) => {
    const [onboardingSteps] = useState<OnboardingStep[]>([
        { id: 's1', title: 'Contract Signing', description: 'Review and sign the partner agreement.', status: 'Completed', assignedTo: 'Legal Dept', documentsRequired: ['NDA'] },
        { id: 's2', title: 'Document Submission', description: 'Upload all required legal and financial documents.', status: 'In Progress', assignedTo: 'Partner Contact', documentsRequired: ['W-9 Form'] },
        { id: 's3', title: 'System Access Setup', description: 'Set up access to partner portal and CRM systems.', status: 'Pending', assignedTo: 'Admin', documentsRequired: [] },
    ]);

    const handleStepStatusChange = (stepId: string, newStatus: OnboardingStep['status']) => {
        alert(`Simulating status change for step ${stepId} to ${newStatus}`);
        // In a real app, update local/global state and potentially call API
        const completedSteps = onboardingSteps.filter(s => s.status === 'Completed').length;
        let newPartnerOnboardingStatus: Partner['onboardingStatus'] = partner.onboardingStatus;

        if (completedSteps + 1 === onboardingSteps.length) {
            newPartnerOnboardingStatus = 'Completed';
        } else if (completedSteps > 0) {
            newPartnerOnboardingStatus = 'In Progress';
        }
        if (partner.onboardingStatus !== newPartnerOnboardingStatus) {
            onUpdatePartner({ ...partner, onboardingStatus: newPartnerOnboardingStatus });
        }
    };

    return (
        <SectionCard title="Onboarding Workflow">
            {onboardingSteps.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No onboarding steps defined.</p>
            ) : (
                <ul className="space-y-4">
                    {onboardingSteps.map((step, index) => (
                        <li key={step.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div className="flex-1 mb-2 md:mb-0">
                                <h5 className="text-white font-semibold text-base">{index + 1}. {step.title}</h5>
                                <p className="text-gray-400 text-sm">{step.description}</p>
                                <div className="text-xs text-gray-500 mt-1">
                                    <p><strong>Assigned To:</strong> {step.assignedTo}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOnboardingStatusColor(step.status).replace('text-', 'bg-')} text-white`}>
                                    {step.status}
                                </span>
                                <FormSelect
                                    label=""
                                    id={`status-${step.id}`}
                                    value={step.status}
                                    onChange={(e) => handleStepStatusChange(step.id, e.target.value as OnboardingStep['status'])}
                                    options={[
                                        { value: 'Pending', label: 'Pending' },
                                        { value: 'In Progress', label: 'In Progress' },
                                        { value: 'Completed', label: 'Completed' },
                                        { value: 'Skipped', label: 'Skipped' },
                                    ]}
                                    className="w-32"
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </SectionCard>
    );
};

export const PartnerAIInsightsTab: React.FC<{ partnerId: string; partnerName: string }> = ({ partnerId, partnerName }) => {
    const [aiInsights] = useState<AIInsight[]>([
        { id: 'a1', type: 'Risk', summary: 'High dependency on single service line.', details: 'AI analysis shows 80% of current pipeline relies on Product X.', dateGenerated: new Date().toISOString(), confidenceScore: 0.85 }
    ]);
    const [riskReport, setRiskReport] = useState<string>('');
    const [isGeneratingRisk, setIsGeneratingRisk] = useState(false);
    const [marketingCopy, setMarketingCopy] = useState<string>('');
    const [isGeneratingMarketingCopy, setIsGeneratingMarketingCopy] = useState(false);
    const [productForCopy, setProductForCopy] = useState<string>('New Software Module');
    const [audienceForCopy, setAudienceForCopy] = useState<string>('VPs of Operations');
    const [toneForCopy, setToneForCopy] = useState<string>('Professional');

    const handleGenerateRiskReport = async () => {
        setIsGeneratingRisk(true);
        setRiskReport('');
        const report = await aiService.generateRiskAssessment(partnerName);
        setRiskReport(report);
        setIsGeneratingRisk(false);
    };

    const handleGenerateMarketingCopy = async () => {
        setIsGeneratingMarketingCopy(true);
        const copy = await aiService.generateMarketingCopy(productForCopy, partnerName, audienceForCopy, toneForCopy);
        setMarketingCopy(copy);
        setIsGeneratingMarketingCopy(false);
    };

    return (
        <div className="space-y-6">
            <SectionCard title="AI Generated Insights">
                {aiInsights.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">No AI insights generated for this partner yet.</p>
                ) : (
                    <div className="space-y-4">
                        {aiInsights.map(insight => (
                            <div key={insight.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                                <div className="flex justify-between items-center mb-2">
                                    <h5 className="text-white font-semibold text-base">{insight.type} Insight</h5>
                                    <span className="text-xs text-gray-500">{formatDate(insight.dateGenerated)}</span>
                                </div>
                                <p className="text-gray-300 text-sm mb-2">{insight.summary}</p>
                                <details className="text-gray-400 text-sm cursor-pointer">
                                    <summary className="text-cyan-400 hover:text-cyan-300">View Details</summary>
                                    <p className="mt-2 whitespace-pre-line">{insight.details}</p>
                                </details>
                            </div>
                        ))}
                    </div>
                )}
            </SectionCard>

            <SectionCard
                title="Generate New Risk Report"
                actions={
                    <button onClick={handleGenerateRiskReport} disabled={isGeneratingRisk} className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isGeneratingRisk ? 'Generating...' : 'Generate Risk Report'}
                    </button>
                }
            >
                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line">
                    {isGeneratingRisk ? 'AI is performing a new risk assessment...' : riskReport || 'No risk report generated yet. Click the button to start.'}
                </div>
            </SectionCard>

            <SectionCard
                title="Generate Marketing Copy"
                actions={
                    <button onClick={handleGenerateMarketingCopy} disabled={isGeneratingMarketingCopy || !productForCopy || !audienceForCopy} className="px-3 py-1 bg-lime-600 hover:bg-lime-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isGeneratingMarketingCopy ? 'Generating...' : 'Generate Copy'}
                    </button>
                }
            >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <FormInput label="Product Name" id="productForCopy" value={productForCopy} onChange={e => setProductForCopy(e.target.value)} required />
                    <FormInput label="Target Audience" id="audienceForCopy" value={audienceForCopy} onChange={e => setAudienceForCopy(e.target.value)} required />
                    <FormSelect label="Tone" id="toneForCopy" value={toneForCopy} onChange={e => setToneForCopy(e.target.value)} options={['Professional', 'Enthusiastic', 'Concise', 'Friendly'].map(t => ({ value: t, label: t }))} />
                </div>
                <FormTextArea label="Generated Marketing Copy" id="generatedMarketingCopy" value={marketingCopy || 'Enter product and audience, then click generate.'} onChange={() => {}} rows={6} readOnly />
            </SectionCard>
        </div>
    );
};


// --- PartnerDetailView Component ---
export const PartnerDetailView: React.FC = () => {
    const { currentPartner, dispatch: partnerDispatch } = usePartners();
    const [activeTab, setActiveTab] = useState<'overview' | 'deals' | 'contacts' | 'resources' | 'training' | 'onboarding' | 'ai-insights'>('overview');
    const [isEditPartnerModalOpen, setEditPartnerModalOpen] = useState(false);

    if (!currentPartner) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                <p>Select a partner from the directory to view details.</p>
            </div>
        );
    }

    const handleUpdatePartner = (updatedPartner: Partner) => {
        partnerDispatch({ type: 'UPDATE_PARTNER', payload: updatedPartner });
    };


    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'deals', label: 'Deals' },
        { id: 'contacts', label: 'Contacts' },
        { id: 'resources', label: 'Resources' },
        { id: 'training', label: 'Training' },
        { id: 'onboarding', label: 'Onboarding' },
        { id: 'ai-insights', label: 'AI Insights' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    {currentPartner.logoUrl && <img src={currentPartner.logoUrl} alt={`${currentPartner.name} logo`} className="w-12 h-12 rounded-full object-cover border border-gray-700" />}
                    <h3 className="text-3xl font-bold text-white tracking-wider">{currentPartner.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTierColor(currentPartner.tier).replace('text-', 'bg-')} text-white`}>
                        {currentPartner.tier} Partner
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(currentPartner.status).replace('text-', 'bg-')} text-white`}>
                        {currentPartner.status}
                    </span>
                </div>
                <div className="flex space-x-2">
                    <button onClick={() => setEditPartnerModalOpen(true)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Edit Partner</button>
                    <button onClick={() => partnerDispatch({ type: 'SELECT_PARTNER', payload: null })} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Back to Directory</button>
                </div>
            </div>

            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`${
                                activeTab === tab.id
                                    ? 'border-cyan-500 text-cyan-400'
                                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="mt-6">
                {activeTab === 'overview' && <PartnerOverviewTab partner={currentPartner} />}
                {activeTab === 'deals' && <PartnerDealsTab partnerId={currentPartner.id} />}
                {activeTab === 'contacts' && <PartnerContactsTab partnerId={currentPartner.id} />}
                {activeTab === 'resources' && <PartnerResourcesTab partnerId={currentPartner.id} />}
                {activeTab === 'training' && <PartnerTrainingTab partner={currentPartner} onUpdatePartner={handleUpdatePartner} />}
                {activeTab === 'onboarding' && <PartnerOnboardingTab partner={currentPartner} onUpdatePartner={handleUpdatePartner} />}
                {activeTab === 'ai-insights' && <PartnerAIInsightsTab partnerId={currentPartner.id} partnerName={currentPartner.name} />}
            </div>
            {isEditPartnerModalOpen && (
                <Modal isOpen={isEditPartnerModalOpen} onClose={() => setEditPartnerModalOpen(false)} title={`Edit Partner: ${currentPartner.name}`}>
                    <p className='text-gray-400'>Edit Partner Form Placeholder</p>
                    <Button onClick={() => setEditPartnerModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
                </Modal>
            )}
        </div>
    );
};

// --- Notifications Center Component (Simplified for context) ---
export const NotificationsCenter: React.FC = () => {
    const { state, dispatch } = useNotifications();
    const { state: partnerState } = usePartners();
    const [filterPartner, setFilterPartner] = useState<string>('All');
    const [filterReadStatus, setFilterReadStatus] = useState<'All' | 'Read' | 'Unread'>('All');

    const handleMarkAsRead = (id: string) => {
        dispatch({ type: 'MARK_AS_READ', payload: id });
    };

    return (
        <SectionCard title="Notifications Center">
            <div className="flex flex-wrap items-center gap-4 mb-4">
                <FormSelect
                    label="Filter by Partner" id="filterPartner" value={filterPartner}
                    onChange={e => setFilterPartner(e.target.value)}
                    options={[{ value: 'All', label: 'All Partners' }, ...partnerState.partners.map((p: Partner) => ({ value: p.id, label: p.name }))]}
                    className="w-48"
                />
                <FormSelect
                    label="Filter by Read Status" id="filterReadStatus" value={filterReadStatus}
                    onChange={e => setFilterReadStatus(e.target.value as 'All' | 'Read' | 'Unread')}
                    options={[{ value: 'All', label: 'All' }, { value: 'Read', label: 'Read' }, { value: 'Unread', label: 'Unread' }]}
                    className="w-48"
                />
            </div>
            <p className="text-gray-400">Notification list placeholder. Total Unread: {state.unreadCount}</p>
            <Button onClick={() => handleMarkAsRead('mock-id')} className="mt-2 bg-gray-600 text-white">Mark First as Read (Mock)</Button>
        </SectionCard>
    );
};

// --- Main Partner Directory Component (Simplified for context) ---
export const PartnerDirectory: React.FC = () => {
    const { state, dispatch } = usePartners();
    const [isAddPartnerModalOpen, setAddPartnerModalOpen] = useState(false);

    return (
        <Card title="Partner Directory">
            <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                <FormInput
                    label="Search" id="search" value={state.filters.search}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'search', value: e.target.value } })}
                    placeholder="Search by name..."
                    className="flex-grow max-w-sm"
                />
                <Button onClick={() => setAddPartnerModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">+ Add New Partner</button>
            </div>
            <p className="text-gray-400">Directory table placeholder. Current search: {state.filters.search}</p>
            <Button onClick={() => dispatch({ type: 'SELECT_PARTNER', payload: 'p-1' })} className="mt-4 bg-cyan-700 text-white">Select Mock Partner (p-1)</Button>

            <Modal isOpen={isAddPartnerModalOpen} onClose={() => setAddPartnerModalOpen(false)} title="Add New Partner">
                <p className='text-gray-400'>Partner Add Form Placeholder</p>
                <Button onClick={() => setAddPartnerModalOpen(false)} className="mt-4 bg-gray-600 text-white">Close</Button>
            </Modal>
        </Card>
    );
};

// --- Dashboard Overview (Simplified for context) ---
export const PartnerDashboard: React.FC = () => {
    const { state: partnerState } = usePartners();
    const { deals } = useDeals();
    const { unreadCount } = useNotifications();

    const activePartners = partnerState.partners.filter((_, i) => i % 5 === 0).length; // Mock active count
    const totalRevenue = 5400000; // Mock value

    const keyMetrics = [
        { label: "Total Partners", value: partnerState.partners.length || 10 },
        { label: "Active Partners", value: activePartners },
        { label: "Total Revenue (YTD)", value: formatCurrency(totalRevenue) },
        { label: "Unread Notifications", value: unreadCount },
    ];

    return (
        <div className="space-y-6">
            <h3 className="text-3xl font-bold text-white tracking-wider">Dashboard Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {keyMetrics.map((metric, index) => (
                    <Card key={index} title={metric.label}>
                        <p className="text-3xl font-bold text-white">{metric.value}</p>
                    </Card>
                ))}
            </div>
            <Card title="Key Charts Placeholder">
                <p className="text-gray-400">Charts for Pipeline, Win Rate, and Team Performance would be rendered here using Recharts.</p>
            </Card>
        </div>
    );
};

// --- Dashboard Settings View (Simplified for context) ---
export const DashboardSettingsView: React.FC<{ settings: any, onSaveSettings: (s: any) => void, showToast: (m: string, t?: string) => void }> = ({ settings, onSaveSettings, showToast }) => {
    const [tempSettings] = useState(settings);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSaveSettings(tempSettings);
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Dashboard Settings</h2>
            <Card title="Display Preferences">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-lg font-medium text-white">Show AI Insights (Mock)</label>
                        <span className="text-cyan-400">{tempSettings.showAiInsights ? 'Enabled' : 'Disabled'}</span>
                    </div>
                    <Select label="Items Per Page" name="itemsPerPage" value={tempSettings.itemsPerPage} options={[{ value: 10, label: '10' }]} className="bg-gray-700 border-gray-600 text-white" />
                    <p className="text-sm text-gray-400">Visible Columns: {tempSettings.visibleColumns?.length || 0}</p>
                    <Button type="submit" className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-semibold">Save Settings</Button>
                </form>
            </Card>
        </div>
    );
};


// --- Main Partner Hub View Component ---
const PartnerHubView: React.FC = () => {
    const { currentPartner, dispatch: partnerDispatch } = usePartners();
    const [activeSection, setActiveSection] = useState<'dashboard' | 'directory' | 'notifications' | 'settings' | 'partner-detail'>('directory');
    const { showToast, ToastComponent } = useToast();
    const [dashboardSettings, setDashboardSettings] = useState<DashboardSettings>({
        showAiInsights: true,
        defaultView: 'table',
        itemsPerPage: 10,
        visibleColumns: ['name', 'company', 'value', 'stage', 'owner', 'expectedCloseDate'],
    });

    // useEffect to manage navigation when a partner is selected/deselected
    useEffect(() => {
        if (currentPartner) {
            setActiveSection('partner-detail');
        } else if (activeSection === 'partner-detail') {
            setActiveSection('directory');
        }
    }, [currentPartner]);

    const displaySection = currentPartner ? 'partner-detail' : activeSection;

    const handleSaveDashboardSettings = useCallback((newSettings: DashboardSettings) => {
        setDashboardSettings(newSettings);
        showToast('Settings saved successfully!', 'success');
    }, [showToast]);

    return (
        <div className="space-y-6 min-h-screen bg-gray-900 text-white p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Partner Ecosystem</h2>
                <div className="flex space-x-3">
                    <Button onClick={() => showToast("AI Vetting Tool Initiated", 'info')} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">AI Partner Vetting</Button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="border-b border-gray-700 mb-6">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => { setActiveSection('dashboard'); partnerDispatch({ type: 'SELECT_PARTNER', payload: null }); }}
                        className={`${displaySection === 'dashboard' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => { setActiveSection('directory'); partnerDispatch({ type: 'SELECT_PARTNER', payload: null }); }}
                        className={`${displaySection === 'directory' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                    >
                        Partner Directory
                    </button>
                    <button
                        onClick={() => { setActiveSection('notifications'); partnerDispatch({ type: 'SELECT_PARTNER', payload: null }); }}
                        className={`${displaySection === 'notifications' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors relative`}
                    >
                        Notifications <span className="absolute top-3 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">0</span>
                    </button>
                    <button
                        onClick={() => { setActiveSection('settings'); partnerDispatch({ type: 'SELECT_PARTNER', payload: null }); }}
                        className={`${displaySection === 'settings' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                    >
                        Settings
                    </button>
                    {displaySection === 'partner-detail' && (
                        <button
                            onClick={() => setActiveSection('partner-detail')}
                            className={`${displaySection === 'partner-detail' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            Partner Details: {currentPartner?.name}
                        </button>
                    )}
                </nav>
            </div>

            <div className="py-4">
                {displaySection === 'dashboard' && <PartnerDashboard />}
                {displaySection === 'directory' && <PartnerDirectory />}
                {displaySection === 'notifications' && <NotificationsCenter />}
                {displaySection === 'settings' && <DashboardSettingsView settings={dashboardSettings} onSaveSettings={handleSaveDashboardSettings} showToast={showToast} />}
                {displaySection === 'partner-detail' && <PartnerDetailView />}
            </div>

            <ToastComponent />
        </div>
    );
};


// --- Top-level Export Wrapper for Providers ---
const PartnerHubViewWithProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <PartnerProvider>
            <DealProvider>
                <NotificationProvider>
                    {children}
                </NotificationProvider>
            </DealProvider>
        </PartnerProvider>
    );
};

// The component to be used in the main application flow
const PartnerHubRoot: React.FC = () => {
    // Since we don't have access to the actual DataContext here, we wrap PartnerHubView
    // with the necessary mock providers to allow the inner components to render and function partially.
    return (
        <PartnerHubViewWithProviders>
            <PartnerHubView />
        </PartnerHubViewWithProviders>
    );
}

export default PartnerHubRoot;