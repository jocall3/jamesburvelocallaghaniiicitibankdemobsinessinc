import React, { useContext, useMemo, useState, useEffect, useCallback, createContext, useReducer } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { FunnelChart, Funnel, Tooltip, ResponsiveContainer, LabelList, PieChart, Pie, Cell, BarChart, XAxis, YAxis, Bar, Legend, CartesianGrid, LineChart, Line } from 'recharts';
import { GoogleGenAI } from "@google/genai";
import type { SalesDeal } from '../../../../types';

// --- New Type Definitions for Investment Opportunities ---

/**
 * @typedef {Object} InvestmentOpportunity
 * @property {string} id - Unique identifier for the opportunity.
 * @property {string} companyName - Name of the company seeking investment.
 * @property {string} industry - Industry the company operates in.
 * @property {number} fundingRound - The stage of funding (e.g., Seed, Series A, Series B).
 * @property {number} soughtAmount - The amount of funding sought.
 * @property {number} valuation - The company's current valuation.
 * @property {Date} createdAt - When the opportunity was recorded.
 * @property {Date} lastUpdated - When the opportunity was last updated.
 * @property {string} leadSource - How the opportunity was sourced (e.g., VC referral, direct application, scout).
 * @property {string} status - Current status ('New', 'Prescreened', 'Under Review', 'Declined', 'Invested').
 * @property {string} aiPrescreeningScore - AI-generated score for the opportunity (e.g., 0-100).
 * @property {string[]} aiPrescreeningReasons - Reasons for the AI's score.
 * @property {string} fundManagerId - ID of the fund manager assigned to the opportunity.
 * @property {string[]} investmentThesisTags - Tags related to the investment thesis.
 * @property {string} shortDescription - A brief summary of the company and opportunity.
 * @property {string[]} teamHighlights - Key strengths of the founding team.
 * @property {string} aiRiskAssessment - AI-generated risk assessment ('Low', 'Medium', 'High').
 * @property {string[]} aiSuggestedActions - AI-suggested next steps for evaluation.
 */
export type InvestmentOpportunity = {
    id: string;
    companyName: string;
    industry: string;
    fundingRound: 'Seed' | 'Series A' | 'Series B' | 'Series C' | 'Growth' | 'Other';
    soughtAmount: number;
    valuation: number;
    createdAt: Date;
    lastUpdated: Date;
    leadSource: string;
    status: 'New' | 'Prescreened' | 'Under Review' | 'Declined' | 'Invested';
    aiPrescreeningScore: number | null;
    aiPrescreeningReasons: string[];
    fundManagerId: string | null;
    investmentThesisTags: string[];
    shortDescription: string;
    teamHighlights: string[];
    aiRiskAssessment?: 'Low' | 'Medium' | 'High';
    aiSuggestedActions?: string[];
};

/**
 * @typedef {Object} FundManager
 * @property {string} id - Unique identifier for the fund manager.
 * @property {string} name - Full name of the fund manager.
 * @property {string} email - Email of the fund manager.
 * @property {string} avatarUrl - URL to their avatar image.
 */
export type FundManager = {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
};

/**
 * Mock data for fund managers.
 */
const MOCK_FUND_MANAGERS: FundManager[] = [
    { id: 'fm-001', name: 'Alice Wonderland', email: 'alice@syndicate.com', avatarUrl: 'https://i.pravatar.cc/150?img=1' },
    { id: 'fm-002', name: 'Bob The Builder', email: 'bob@syndicate.com', avatarUrl: 'https://i.pravatar.cc/150?img=2' },
    { id: 'fm-003', name: 'Charlie Chaplin', email: 'charlie@syndicate.com', avatarUrl: 'https://i.pravatar.cc/150?img=3' },
    { id: 'fm-004', name: 'Diana Ross', email: 'diana@syndicate.com', avatarUrl: 'https://i.pravatar.cc/150?img=4' },
];

/**
 * Mock data for industries.
 */
const MOCK_INDUSTRIES = [
    'Technology', 'Biotech', 'Fintech', 'SaaS', 'AI/ML', 'E-commerce', 'Clean Energy', 'Healthcare', 'EdTech', 'Cybersecurity'
];

/**
 * Mock data for lead sources.
 */
const MOCK_LEAD_SOURCES_SYNDICATE = [
    'VC Referral', 'Accelerator Program', 'Angel Investor Network', 'Direct Application', 'Conference', 'Scout Network', 'Internal Research'
];

/**
 * Mock data for funding rounds.
 */
const MOCK_FUNDING_ROUNDS: InvestmentOpportunity['fundingRound'][] = ['Seed', 'Series A', 'Series B', 'Series C', 'Growth', 'Other'];

/**
 * Generates a random date within a range.
 * @param {Date} start - Start date.
 * @param {Date} end - End date.
 * @returns {Date} A random date.
 */
const generateRandomDate = (start: Date, end: Date): Date => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

/**
 * Generates a single mock InvestmentOpportunity.
 * @param {number} index - Used for generating unique IDs and influencing data.
 * @returns {InvestmentOpportunity} A mock investment opportunity.
 */
export const generateMockInvestmentOpportunity = (index: number): InvestmentOpportunity => {
    const id = `inv-${index + 1}-${Math.random().toString(36).substr(2, 9)}`;
    const companyName = `Innovatech ${index}`;
    const industry = MOCK_INDUSTRIES[Math.floor(Math.random() * MOCK_INDUSTRIES.length)];
    const fundingRound = MOCK_FUNDING_ROUNDS[Math.floor(Math.random() * MOCK_FUNDING_ROUNDS.length)];
    const soughtAmount = Math.floor(Math.random() * (10_000_000 - 500_000)) + 500_000; // $500k - $10M
    const valuation = soughtAmount * (Math.random() * 4 + 2); // Valuation 2x to 6x sought amount
    const createdAt = generateRandomDate(subDays(new Date(), 365 * 2), subDays(new Date(), 14)); // Within last 2 years
    const lastUpdated = generateRandomDate(createdAt, new Date());
    const leadSource = MOCK_LEAD_SOURCES_SYNDICATE[Math.floor(Math.random() * MOCK_LEAD_SOURCES_SYNDICATE.length)];
    const statuses: InvestmentOpportunity['status'][] = ['New', 'Prescreened', 'Under Review', 'Declined', 'Invested'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const aiPrescreeningScore = Math.random() > 0.1 ? Math.floor(Math.random() * 70) + 30 : null; // 30-100, sometimes null
    const aiPrescreeningReasons = aiPrescreeningScore ?
        ['Strong Team', 'Large Market Potential', 'Disruptive Technology', 'High Valuation']
            .slice(0, Math.floor(Math.random() * 4))
        : [];
    const fundManager = MOCK_FUND_MANAGERS[Math.floor(Math.random() * MOCK_FUND_MANAGERS.length)];
    const fundManagerId = status !== 'New' ? fundManager.id : null; // Assign manager only if not 'New'
    const investmentThesisTags = ['Deep Tech', 'Enterprise SaaS', 'AI', 'Fintech', 'Future of Work'];
    const teamHighlights = ['Experienced Founders', 'Strong Technical Expertise', 'Previous Exit'];
    const aiRiskAssessment: InvestmentOpportunity['aiRiskAssessment'][] = ['Low', 'Medium', 'High'];
    const aiSuggestedActions = ['Schedule introductory call', 'Request detailed financials', 'Perform market analysis'];

    return {
        id,
        companyName,
        industry,
        fundingRound: fundingRound,
        soughtAmount,
        valuation,
        createdAt,
        lastUpdated,
        leadSource,
        status,
        aiPrescreeningScore,
        aiPrescreeningReasons,
        fundManagerId,
        investmentThesisTags: investmentThesisTags.slice(0, Math.floor(Math.random() * investmentThesisTags.length)),
        shortDescription: `A promising ${industry} company seeking ${fundingRound} funding to scale its innovative platform.`,
        teamHighlights: teamHighlights.slice(0, Math.floor(Math.random() * teamHighlights.length)),
        aiRiskAssessment: status !== 'New' && Math.random() > 0.3 ? aiRiskAssessment[Math.floor(Math.random() * aiRiskAssessment.length)] : undefined,
        aiSuggestedActions: status !== 'New' && Math.random() > 0.4 ? aiSuggestedActions.slice(0, Math.floor(Math.random() * aiSuggestedActions.length)) : undefined,
    };
};

/**
 * Generates an array of mock InvestmentOpportunities.
 * @param {number} count - The number of opportunities to generate.
 * @returns {InvestmentOpportunity[]} An array of mock opportunities.
 */
export const generateMockInvestmentOpportunities = (count: number): InvestmentOpportunity[] => {
    return Array.from({ length: count }, (_, i) => generateMockInvestmentOpportunity(i));
};


// --- Utility Functions ---

export const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

export const formatDate = (dateInput: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const getStatusBadgeColor = (status: InvestmentOpportunity['status']): string => {
    switch (status) {
        case 'New': return 'bg-gray-500';
        case 'Prescreened': return 'bg-blue-500';
        case 'Under Review': return 'bg-yellow-500';
        case 'Invested': return 'bg-green-500';
        case 'Declined': return 'bg-red-500';
        default: return 'bg-gray-400';
    }
};

export const getRiskColor = (risk: InvestmentOpportunity['aiRiskAssessment']): string => {
    switch (risk) {
        case 'Low': return 'text-green-400';
        case 'Medium': return 'text-yellow-400';
        case 'High': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const useAI = () => {
    const [aiState, setAiState] = useState<{
        probability: number | null;
        risk: InvestmentOpportunity['aiRiskAssessment'];
        suggestions: string[];
        isLoading: boolean;
        error: string | null;
    }>({
        probability: null,
        risk: undefined,
        suggestions: [],
        isLoading: false,
        error: null,
    });

    const runAIAnalysis = useCallback(async (opportunity: InvestmentOpportunity) => {
        setAiState({ probability: null, risk: undefined, suggestions: [], isLoading: true, error: null });
        try {
            // Placeholder for actual AI calls
            // In a real app, integrate with Google GenAI or other services
            // Example: Mocking AI responses
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay

            const mockScore = Math.random() * 70 + 30; // 30-100
            const mockRisk = Math.random() > 0.6 ? (Math.random() > 0.5 ? 'High' : 'Medium') : 'Low';
            const mockSuggestions = mockRisk === 'High' ? ['Deep dive into market competition', 'Verify team experience'] : ['Schedule follow-up call', 'Review financials'];

            setAiState({
                probability: mockScore,
                risk: mockRisk,
                suggestions: mockSuggestions,
                isLoading: false,
                error: null,
            });
        } catch (err) {
            console.error("AI Analysis Error:", err);
            setAiState({ probability: null, risk: undefined, suggestions: [], isLoading: false, error: "Failed to run AI analysis." });
        }
    }, []);

    return { aiState, runAIAnalysis };
};


// --- State Management for Opportunities ---

interface OpportunityState {
    opportunities: InvestmentOpportunity[];
    selectedOpportunityId: string | null;
    filters: {
        industry: string | 'All';
        fundingRound: InvestmentOpportunity['fundingRound'] | 'All';
        status: InvestmentOpportunity['status'] | 'All';
        leadSource: string | 'All';
        fundManagerId: string | 'All';
        searchTerm: string;
    };
    sort: {
        key: keyof InvestmentOpportunity | null;
        direction: 'asc' | 'desc';
    };
    pagination: {
        currentPage: number;
        itemsPerPage: number;
    };
}

type OpportunityAction =
    | { type: 'SET_OPPORTUNITIES'; payload: InvestmentOpportunity[] }
    | { type: 'ADD_OPPORTUNITY'; payload: InvestmentOpportunity }
    | { type: 'UPDATE_OPPORTUNITY'; payload: InvestmentOpportunity }
    | { type: 'DELETE_OPPORTUNITY'; payload: string }
    | { type: 'SELECT_OPPORTUNITY'; payload: string | null }
    | { type: 'SET_FILTER'; payload: { key: keyof OpportunityState['filters']; value: any } }
    | { type: 'SET_SORT'; payload: { key: keyof InvestmentOpportunity | null; direction: 'asc' | 'desc' } }
    | { type: 'SET_PAGE'; payload: number }
    | { type: 'UPDATE_AI_DATA'; payload: { id: string; score: number | null; risk: InvestmentOpportunity['aiRiskAssessment']; suggestions: string[] } };

const initialOpportunityState: OpportunityState = {
    opportunities: generateMockInvestmentOpportunities(100), // Start with mock data
    selectedOpportunityId: null,
    filters: {
        industry: 'All',
        fundingRound: 'All',
        status: 'All',
        leadSource: 'All',
        fundManagerId: 'All',
        searchTerm: '',
    },
    sort: { key: 'createdAt', direction: 'desc' }, // Default sort by creation date descending
    pagination: { currentPage: 1, itemsPerPage: 15 },
};

export const opportunityReducer = (state: OpportunityState, action: OpportunityAction): OpportunityState => {
    switch (action.type) {
        case 'SET_OPPORTUNITIES':
            return { ...state, opportunities: action.payload };
        case 'ADD_OPPORTUNITY':
            return { ...state, opportunities: [action.payload, ...state.opportunities] };
        case 'UPDATE_OPPORTUNITY':
            return {
                ...state,
                opportunities: state.opportunities.map(opp =>
                    opp.id === action.payload.id ? action.payload : opp
                ),
                selectedOpportunityId: state.selectedOpportunityId === action.payload.id ? action.payload.id : state.selectedOpportunityId,
            };
        case 'DELETE_OPPORTUNITY':
            return {
                ...state,
                opportunities: state.opportunities.filter(opp => opp.id !== action.payload),
                selectedOpportunityId: state.selectedOpportunityId === action.payload ? null : state.selectedOpportunityId,
            };
        case 'SELECT_OPPORTUNITY':
            return { ...state, selectedOpportunityId: action.payload };
        case 'SET_FILTER':
            return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value }, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_SORT':
            return { ...state, sort: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_PAGE':
            return { ...state, pagination: { ...state.pagination, currentPage: action.payload } };
        case 'UPDATE_AI_DATA':
            return {
                ...state,
                opportunities: state.opportunities.map(opp =>
                    opp.id === action.payload.id
                        ? {
                            ...opp,
                            aiPrescreeningScore: action.payload.score,
                            aiRiskAssessment: action.payload.risk,
                            aiSuggestedActions: action.payload.suggestions,
                        }
                        : opp
                ),
            };
        default:
            return state;
    }
};

export const OpportunityContext = createContext<{
    state: OpportunityState;
    dispatch: React.Dispatch<OpportunityAction>;
    filteredAndSortedOpportunities: InvestmentOpportunity[];
    paginatedOpportunities: InvestmentOpportunity[];
    currentOpportunity: InvestmentOpportunity | undefined;
    totalPages: number;
    fundManagers: FundManager[];
    getOpportunityById: (id: string) => InvestmentOpportunity | undefined;
} | undefined>(undefined);

export const OpportunityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(opportunityReducer, initialOpportunityState);

    const filteredOpportunities = state.opportunities.filter(opp => {
        const matchesIndustry = state.filters.industry === 'All' || opp.industry === state.filters.industry;
        const matchesFundingRound = state.filters.fundingRound === 'All' || opp.fundingRound === state.filters.fundingRound;
        const matchesStatus = state.filters.status === 'All' || opp.status === state.filters.status;
        const matchesLeadSource = state.filters.leadSource === 'All' || opp.leadSource === state.filters.leadSource;
        const matchesFundManager = state.filters.fundManagerId === 'All' || opp.fundManagerId === state.filters.fundManagerId;
        const matchesSearch = opp.companyName.toLowerCase().includes(state.filters.searchTerm.toLowerCase()) ||
            opp.industry.toLowerCase().includes(state.filters.searchTerm.toLowerCase()) ||
            opp.shortDescription.toLowerCase().includes(state.filters.searchTerm.toLowerCase());
        return matchesIndustry && matchesFundingRound && matchesStatus && matchesLeadSource && matchesFundManager && matchesSearch;
    });

    const sortedOpportunities = [...filteredOpportunities].sort((a, b) => {
        if (!state.sort.key) return 0;
        const aValue = a[state.sort.key];
        const bValue = b[state.sort.key];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return state.sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        if (aValue instanceof Date && bValue instanceof Date) {
            return state.sort.direction === 'asc' ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime();
        }
        return 0;
    });

    const totalPages = Math.ceil(sortedOpportunities.length / state.pagination.itemsPerPage);
    const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const paginatedOpportunities = sortedOpportunities.slice(startIndex, startIndex + state.pagination.itemsPerPage);

    const currentOpportunity = state.selectedOpportunityId ? state.opportunities.find(opp => opp.id === state.selectedOpportunityId) : undefined;
    const getOpportunityById = useCallback((id: string) => state.opportunities.find(opp => opp.id === id), [state.opportunities]);

    const value = {
        state,
        dispatch,
        filteredAndSortedOpportunities: sortedOpportunities,
        paginatedOpportunities,
        currentOpportunity,
        totalPages,
        fundManagers: MOCK_FUND_MANAGERS, // Provide mock managers
        getOpportunityById
    };

    return <OpportunityContext.Provider value={value}>{children}</OpportunityContext.Provider>;
};

export const useOpportunities = () => {
    const context = useContext(OpportunityContext);
    if (context === undefined) {
        throw new Error('useOpportunities must be used within an OpportunityProvider');
    }
    return context;
};


// --- Reusable UI Components ---

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;

    let maxWidthClass = '';
    switch (size) {
        case 'sm': maxWidthClass = 'max-w-sm'; break;
        case 'md': maxWidthClass = 'max-w-md'; break;
        case 'lg': maxWidthClass = 'max-w-2xl'; break;
        case 'xl': maxWidthClass = 'max-w-4xl'; break;
    }

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl ${maxWidthClass} w-full border border-gray-700 m-4`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6 max-h-[80vh] overflow-y-auto"> {/* Added max-height and overflow */}
                    {children}
                </div>
            </div>
        </div>
    );
};

interface InputProps {
    label?: string;
    id?: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    prefix?: string; // For currency or other prefixes
    className?: string;
}

export const Input: React.FC<InputProps> = ({ label, id, value, onChange, type = 'text', placeholder, required = false, disabled = false, prefix, className }) => (
    <div className={className}>
        {label && <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
        <div className="relative rounded-md shadow-sm">
            {prefix && (
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">{prefix}</span>
                </div>
            )}
            <input
                type={type}
                id={id}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className={`w-full bg-gray-700/50 p-2 rounded-md text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 ${prefix ? 'pl-10' : ''} ${className || ''}`}
            />
        </div>
    </div>
);

interface SelectProps {
    label?: string;
    id?: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: { value: string | number; label: string }[];
    required?: boolean;
    className?: string;
}

export const Select: React.FC<SelectProps> = ({ label, id, value, onChange, options = [], required = false, className }) => (
    <div>
        {label && <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            className={`w-full bg-gray-700/50 p-2 rounded-md text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 ${className || ''}`}
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    className?: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export const Button: React.FC<ButtonProps> = ({ children, className, variant = 'primary', ...props }) => {
    const baseClasses = "px-4 py-2 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors";

    let variantClasses = '';
    switch (variant) {
        case 'primary':
            variantClasses = "bg-cyan-600 hover:bg-cyan-700 text-white focus:ring-cyan-500";
            break;
        case 'secondary':
            variantClasses = "bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500";
            break;
        case 'danger':
            variantClasses = "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500";
            break;
        case 'ghost':
            variantClasses = "text-cyan-400 hover:text-cyan-300 focus:ring-cyan-500";
            break;
    }

    return (
        <button
            className={`${baseClasses} ${variantClasses} ${className || ''}`}
            {...props}
        >
            {children}
        </button>
    );
};

// --- Opportunity Detail Modal ---

interface OpportunityDetailModalProps {
    opportunity: InvestmentOpportunity | null;
    onClose: () => void;
    onSave: (opp: InvestmentOpportunity) => void;
    fundManagers: FundManager[];
    aiState: {
        probability: number | null;
        risk: InvestmentOpportunity['aiRiskAssessment'];
        suggestions: string[];
        isLoading: boolean;
        error: string | null;
    };
    runAIAnalysis: (opp: InvestmentOpportunity) => Promise<void>;
}

export const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({
    opportunity, onClose, onSave, fundManagers, aiState, runAIAnalysis
}) => {
    const [editedOpp, setEditedOpp] = useState<InvestmentOpportunity | null>(opportunity);
    const [activeTab, setActiveTab] = useState<'details' | 'ai-insights' | 'notes'>('details');

    useEffect(() => {
        setEditedOpp(opportunity);
        if (opportunity) {
            setActiveTab('details'); // Reset tab on new opportunity load
        }
    }, [opportunity]);

    if (!opportunity || !editedOpp) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        let processedValue: string | number | Date | null = value;

        if (type === 'number') {
            processedValue = parseFloat(value);
        } else if (name === 'createdAt' || name === 'lastUpdated' || name === 'expectedCloseDate') { // Assuming date fields
            processedValue = value ? new Date(value) : null;
        }

        setEditedOpp(prev => prev ? { ...prev, [name]: processedValue } : null);
    };

    const handleSave = () => {
        if (editedOpp) {
            onSave(editedOpp);
            onClose();
        }
    };

    const fundingRoundOptions: { value: InvestmentOpportunity['fundingRound']; label: string }[] = [
        { value: 'Seed', label: 'Seed' },
        { value: 'Series A', label: 'Series A' },
        { value: 'Series B', label: 'Series B' },
        { value: 'Series C', label: 'Series C' },
        { value: 'Growth', label: 'Growth' },
        { value: 'Other', label: 'Other' },
    ];

    const statusOptions: { value: InvestmentOpportunity['status']; label: string }[] = [
        { value: 'New', label: 'New' },
        { value: 'Prescreened', label: 'Prescreened' },
        { value: 'Under Review', label: 'Under Review' },
        { value: 'Declined', label: 'Declined' },
        { value: 'Invested', label: 'Invested' },
    ];

    const assignedToOptions = [{ value: null, label: 'Unassigned' }, ...fundManagers.map(fm => ({ value: fm.id, label: fm.name }))];

    return (
        <Modal isOpen={!!opportunity} onClose={onClose} title={`Opportunity: ${editedOpp.companyName}`} size="xl">
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Navigation Tabs */}
                <div className="lg:w-48 flex lg:flex-col space-x-4 lg:space-x-0 lg:space-y-2">
                    <Button variant={activeTab === 'details' ? 'primary' : 'ghost'} onClick={() => setActiveTab('details')} className="justify-start">
                        <DocumentTextIcon className="h-5 w-5 mr-2" /> Details
                    </Button>
                    <Button variant={activeTab === 'ai-insights' ? 'primary' : 'ghost'} onClick={() => setActiveTab('ai-insights')} className="justify-start">
                        <PuzzlePieceIcon className="h-5 w-5 mr-2" /> AI Insights
                    </Button>
                    {/* Add Notes Tab if needed */}
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {activeTab === 'details' && (
                        <div>
                            <h3 className="text-xl font-semibold text-white mb-4">Opportunity Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input label="Company Name" id="companyName" value={editedOpp.companyName} onChange={handleInputChange} required />
                                <Select label="Industry" id="industry" value={editedOpp.industry} onChange={handleInputChange} options={MOCK_INDUSTRIES.map(i => ({ value: i, label: i }))} />
                                <Select label="Funding Round" id="fundingRound" value={editedOpp.fundingRound} onChange={handleInputChange} options={fundingRoundOptions} />
                                <Input label="Sought Amount" id="soughtAmount" type="number" value={editedOpp.soughtAmount} onChange={handleInputChange} prefix="$" />
                                <Input label="Valuation" id="valuation" type="number" value={editedOpp.valuation} onChange={handleInputChange} prefix="$" />
                                <Input label="Lead Source" id="leadSource" value={editedOpp.leadSource} onChange={handleInputChange} />
                                <Select label="Status" id="status" value={editedOpp.status} onChange={handleInputChange} options={statusOptions} />
                                <Select label="Assigned To" id="fundManagerId" value={editedOpp.fundManagerId || 'null'} onChange={handleInputChange} options={assignedToOptions} />
                                <div>
                                    <label htmlFor="createdAt" className="block text-sm font-medium text-gray-300 mb-1">Created At</label>
                                    <Input id="createdAt" value={formatDate(editedOpp.createdAt, 'MMM dd, yyyy HH:mm')} disabled />
                                </div>
                                <div>
                                    <label htmlFor="lastUpdated" className="block text-sm font-medium text-gray-300 mb-1">Last Updated</label>
                                    <Input id="lastUpdated" value={formatDate(editedOpp.lastUpdated, 'MMM dd, yyyy HH:mm')} disabled />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Short Description</label>
                                    <textarea
                                        id="shortDescription"
                                        value={editedOpp.shortDescription}
                                        onChange={handleInputChange as any}
                                        className="w-full bg-gray-700/50 p-2 rounded-md text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 resize-y min-h-[100px]"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Team Highlights</label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-gray-800 rounded-lg border border-gray-700">
                                        {editedOpp.teamHighlights.map((h, i) => (
                                            <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-900 text-blue-100">{h}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Investment Thesis Tags</label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-gray-800 rounded-lg border border-gray-700">
                                        {editedOpp.investmentThesisTags.map((tag, i) => (
                                            <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-900 text-purple-100">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ai-insights' && (
                        <div>
                            <h3 className="text-xl font-semibold text-white mb-4">AI Prescreening & Insights</h3>
                            <div className="space-y-4">
                                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-lg font-medium text-white">AI Prescreening Score</p>
                                        <Button
                                            onClick={() => runAIAnalysis(editedOpp)}
                                            disabled={aiState.isLoading}
                                            className={`relative px-3 py-1 rounded-md text-sm flex items-center ${aiState.isLoading ? 'bg-gray-700 text-gray-400' : 'bg-cyan-700 hover:bg-cyan-800 text-white'}`}
                                        >
                                            {aiState.isLoading ? (
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                            ) : (
                                                <PuzzlePieceIcon className="h-4 w-4 mr-2" />
                                            )}
                                            {aiState.isLoading ? 'Analyzing...' : 'Re-Analyze'}
                                        </Button>
                                    </div>
                                    <p className={`text-4xl font-bold ${aiState.error ? 'text-red-400' : (aiState.probability !== null ? 'text-cyan-300' : 'text-gray-400')}`}>
                                        {aiState.error ? 'Error' : (aiState.probability !== null ? `${aiState.probability.toFixed(1)}%` : 'N/A')}
                                    </p>
                                    {aiState.error && <p className="text-red-400 text-sm mt-2">{aiState.error}</p>}
                                </div>

                                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                                    <p className="text-lg font-medium text-white mb-2">AI Prescreening Reasons</p>
                                    {aiState.probability !== null && editedOpp.aiPrescreeningReasons && editedOpp.aiPrescreeningReasons.length > 0 ? (
                                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                                            {editedOpp.aiPrescreeningReasons.map((reason, index) => <li key={index}>{reason}</li>)}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-500">AI analysis not yet run or no specific reasons provided.</p>
                                    )}
                                </div>

                                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                                    <p className="text-lg font-medium text-white mb-2">AI Risk Assessment</p>
                                    <p className={`text-2xl font-bold ${getRiskColor(aiState.risk)}`}>
                                        {aiState.risk || 'N/A'}
                                    </p>
                                </div>

                                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                                    <p className="text-lg font-medium text-white mb-2">AI Suggested Next Steps</p>
                                    {aiState.suggestions && aiState.suggestions.length > 0 ? (
                                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                                            {aiState.suggestions.map((action, index) => <li key={index}>{action}</li>)}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-500">No specific next steps suggested by AI.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-6 border-t border-gray-700">
                <Button variant="secondary" onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave} disabled={!editedOpp}>Save Changes</Button>
            </div>
        </Modal>
    );
};

// --- Opportunity List Table ---

interface OpportunityListProps {
    opportunities: InvestmentOpportunity[];
    fundManagers: FundManager[];
    onOpportunityClick: (opp: InvestmentOpportunity) => void;
    onDeleteOpportunity: (id: string) => void;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    sortBy: keyof InvestmentOpportunity | null;
    sortOrder: 'asc' | 'desc';
    onSortChange: (key: keyof InvestmentOpportunity) => void;
    onRunAIAnalysis: (opp: InvestmentOpportunity) => void;
    aiState: { isLoading: boolean };
}

export const OpportunityList: React.FC<OpportunityListProps> = ({
    opportunities, fundManagers, onOpportunityClick, onDeleteOpportunity,
    currentPage, totalPages, onPageChange, sortBy, sortOrder, onSortChange,
    onRunAIAnalysis, aiState
}) => {

    const getFundManagerName = (id: string | null) => fundManagers.find(fm => fm.id === id)?.name || 'Unassigned';

    const handleSort = (key: keyof InvestmentOpportunity) => {
        onSortChange(key);
    };

    const getSortIndicator = (key: keyof InvestmentOpportunity) => {
        if (sortBy === key) {
            return sortOrder === 'asc' ? ' ▲' : ' ▼';
        }
        return '';
    };

    return (
        <Card title="Investment Opportunities" className="overflow-hidden bg-gray-800/70">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className={`px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'companyName' ? 'text-white' : ''}`} onClick={() => handleSort('companyName')}>
                                Company {getSortIndicator('companyName')}
                            </th>
                            <th className={`px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'industry' ? 'text-white' : ''}`} onClick={() => handleSort('industry')}>
                                Industry {getSortIndicator('industry')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                Funding Round
                            </th>
                            <th className={`px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'soughtAmount' ? 'text-white' : ''}`} onClick={() => handleSort('soughtAmount')}>
                                Sought Amount {getSortIndicator('soughtAmount')}
                            </th>
                            <th className={`px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'aiPrescreeningScore' ? 'text-white' : ''}`} onClick={() => handleSort('aiPrescreeningScore')}>
                                AI Score {getSortIndicator('aiPrescreeningScore')}
                            </th>
                            <th className={`px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'status' ? 'text-white' : ''}`} onClick={() => handleSort('status')}>
                                Status {getSortIndicator('status')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                Assigned To
                            </th>
                            <th className={`px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors ${sortBy === 'createdAt' ? 'text-white' : ''}`} onClick={() => handleSort('createdAt')}>
                                Created {getSortIndicator('createdAt')}
                            </th>
                            <th scope="col" className="relative px-6 py-3 text-left">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {opportunities.length === 0 ? (
                            <tr>
                                <td colSpan={9} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                                    No opportunities found matching your criteria.
                                </td>
                            </tr>
                        ) : (
                            opportunities.map(opp => (
                                <tr key={opp.id} className="hover:bg-gray-700/50 transition-colors cursor-pointer" onClick={() => onOpportunityClick(opp)}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                                        {opp.companyName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                        {opp.industry}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                        {opp.fundingRound}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-cyan-300 font-mono">
                                        {formatCurrency(opp.soughtAmount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                        {opp.aiPrescreeningScore !== null ? (
                                            <span className="text-cyan-300 font-medium">{opp.aiPrescreeningScore.toFixed(1)}%</span>
                                        ) : (
                                            <span className="text-gray-500">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${getStatusBadgeColor(opp.status)}`}>
                                            {opp.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                        {getFundManagerName(opp.fundManagerId)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatDate(opp.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <Button variant="ghost" onClick={(e) => { e.stopPropagation(); onOpportunityClick(opp); }} className="p-1" title="View/Edit">
                                            <PencilSquareIcon className="h-5 w-5" />
                                        </Button>
                                        <Button variant="ghost" onClick={(e) => { e.stopPropagation(); onDeleteOpportunity(opp.id); }} className="text-red-400 hover:text-red-300 p-1" title="Delete">
                                            <TrashIcon className="h-5 w-5" />
                                        </Button>
                                        <Button variant="ghost" onClick={(e) => { e.stopPropagation(); onRunAIAnalysis(opp); }} className="text-cyan-400 hover:text-cyan-300 p-1 disabled:text-gray-500 disabled:hover:text-gray-500" title="Run AI Analysis" disabled={aiState.isLoading}>
                                            <PuzzlePieceIcon className="h-5 w-5" />
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4 px-4 py-3 bg-gray-700/50 rounded-b-lg border-t border-gray-700">
                    <div className="text-sm text-gray-400">
                        Page {currentPage} of {totalPages}
                    </div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <Button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} variant="secondary" className="rounded-l-md">Previous</Button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <Button
                                key={page}
                                onClick={() => onPageChange(page)}
                                variant={currentPage === page ? 'primary' : 'secondary'}
                                className={currentPage === page ? '!rounded-none' : '!rounded-none border-l-0'} // Style active page
                            >
                                {page}
                            </Button>
                        ))}
                        <Button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} variant="secondary" className="rounded-r-md">Next</Button>
                    </nav>
                </div>
            )}
        </Card>
    );
};

// --- Opportunity Filter Bar ---

interface OpportunityFilterBarProps {
    filters: OpportunityState['filters'];
    onFilterChange: (key: keyof OpportunityState['filters'], value: any) => void;
    fundManagers: FundManager[];
    onSortChange: (key: keyof InvestmentOpportunity) => void;
    sortBy: keyof InvestmentOpportunity | null;
    sortOrder: 'asc' | 'desc';
    onSortOrderChange: (order: 'asc' | 'desc') => void;
}

export const OpportunityFilterBar: React.FC<OpportunityFilterBarProps> = ({
    filters, onFilterChange, fundManagers, onSortChange, sortBy, sortOrder, onSortOrderChange
}) => {
    const industryOptions = ['All', ...MOCK_INDUSTRIES];
    const fundingRoundOptions: { value: InvestmentOpportunity['fundingRound'] | 'All'; label: string }[] = [
        { value: 'All', label: 'All Funding Rounds' },
        ...MOCK_FUNDING_ROUNDS.map(r => ({ value: r, label: r }))
    ];
    const statusOptions: { value: InvestmentOpportunity['status'] | 'All'; label: string }[] = [
        { value: 'All', label: 'All Statuses' },
        { value: 'New', label: 'New' },
        { value: 'Prescreened', label: 'Prescreened' },
        { value: 'Under Review', label: 'Under Review' },
        { value: 'Declined', label: 'Declined' },
        { value: 'Invested', label: 'Invested' },
    ];
    const leadSourceOptions = ['All', ...MOCK_LEAD_SOURCES_SYNDICATE];
    const assignedToOptions = [{ value: 'All', label: 'All Fund Managers' }, ...fundManagers.map(fm => ({ value: fm.id, label: fm.name }))];

    const sortOptions: { key: keyof InvestmentOpportunity; label: string }[] = [
        { key: 'companyName', label: 'Company Name' },
        { key: 'industry', label: 'Industry' },
        { key: 'fundingRound', label: 'Funding Round' },
        { key: 'soughtAmount', label: 'Sought Amount' },
        { key: 'aiPrescreeningScore', label: 'AI Score' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Created Date' },
        { key: 'lastUpdated', label: 'Last Updated' },
    ];

    const debouncedSearch = useMemo(() => debounce((value: string) => onFilterChange('searchTerm', value), 300), [onFilterChange]);

    return (
        <Card className="p-4 bg-gray-800/70 rounded-lg shadow-xl mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Search */}
                <div className="relative col-span-1 md:col-span-2 lg:col-span-1">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        placeholder="Search by company, industry..."
                        value={filters.searchTerm}
                        onChange={(e) => debouncedSearch(e.target.value)}
                        className="pl-10 w-full"
                    />
                </div>
                {/* Filters */}
                <Select label="Industry" value={filters.industry} onChange={(e) => onFilterChange('industry', e.target.value)} options={industryOptions.map(opt => ({ value: opt, label: opt }))} />
                <Select label="Funding Round" value={filters.fundingRound} onChange={(e) => onFilterChange('fundingRound', e.target.value)} options={fundingRoundOptions} />
                <Select label="Status" value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)} options={statusOptions} />
                <Select label="Lead Source" value={filters.leadSource} onChange={(e) => onFilterChange('leadSource', e.target.value)} options={leadSourceOptions.map(opt => ({ value: opt, label: opt }))} />
                <Select label="Assigned To" value={filters.fundManagerId} onChange={(e) => onFilterChange('fundManagerId', e.target.value)} options={assignedToOptions} />
            </div>

            {/* Sorting */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-400">Sort By:</label>
                    <Select
                        value={sortBy || ''}
                        onChange={(e) => onSortChange(e.target.value as keyof InvestmentOpportunity)}
                        options={sortOptions.map(opt => ({ value: opt.key, label: opt.label }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                    <Button onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')} variant="secondary" className="p-2">
                        {sortOrder === 'asc' ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                    </Button>
                </div>
                {/* Placeholder for other actions if needed */}
            </div>
        </Card>
    );
};

// --- AI Prescreening View ---

interface AIPrescreeningViewProps {
    opportunity: InvestmentOpportunity;
    fundManagers: FundManager[];
    aiState: {
        probability: number | null;
        risk: InvestmentOpportunity['aiRiskAssessment'];
        suggestions: string[];
        isLoading: boolean;
        error: string | null;
    };
    runAIAnalysis: (opp: InvestmentOpportunity) => Promise<void>;
    onSave: (opp: InvestmentOpportunity) => void;
}

export const AIPrescreeningView: React.FC<AIPrescreeningViewProps> = ({
    opportunity, fundManagers, aiState, runAIAnalysis, onSave
}) => {
    const [notes, setNotes] = useState(opportunity.aiPrescreeningReasons?.join('\n') || '');
    const [assignedManager, setAssignedManager] = useState<string | null>(opportunity.fundManagerId || 'null');
    const [updatedOpportunity, setUpdatedOpportunity] = useState<InvestmentOpportunity>(opportunity);

    useEffect(() => {
        setNotes(opportunity.aiPrescreeningReasons?.join('\n') || '');
        setAssignedManager(opportunity.fundManagerId || 'null');
        setUpdatedOpportunity(opportunity);
    }, [opportunity]);

    const handleSaveAIInsights = () => {
        const updatedOpp = {
            ...updatedOpportunity,
            aiPrescreeningReasons: notes.split('\n').filter(Boolean),
            fundManagerId: assignedManager === 'null' ? null : assignedManager,
            aiRiskAssessment: aiState.risk,
            aiSuggestedActions: aiState.suggestions,
        };
        onSave(updatedOpp);
    };

    return (
        <div className="space-y-6">
            <Card title="AI Prescreening & Insights" className="p-6 bg-gray-800/70">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-lg font-medium text-white">AI Prescreening Score</p>
                            <Button
                                onClick={() => runAIAnalysis(opportunity)}
                                disabled={aiState.isLoading}
                                className={`relative px-3 py-1 rounded-md text-sm flex items-center ${aiState.isLoading ? 'bg-gray-700 text-gray-400' : 'bg-cyan-700 hover:bg-cyan-800 text-white'}`}
                            >
                                {aiState.isLoading ? (
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    <PuzzlePieceIcon className="h-4 w-4 mr-2" />
                                )}
                                {aiState.isLoading ? 'Analyzing...' : 'Re-Analyze'}
                            </Button>
                        </div>
                        <p className={`text-4xl font-bold ${aiState.error ? 'text-red-400' : (aiState.probability !== null ? 'text-cyan-300' : 'text-gray-400')}`}>
                            {aiState.error ? 'Error' : (aiState.probability !== null ? `${aiState.probability.toFixed(1)}%` : 'N/A')}
                        </p>
                        {aiState.error && <p className="text-red-400 text-sm mt-2">{aiState.error}</p>}
                    </div>

                    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                        <p className="text-lg font-medium text-white mb-2">AI Risk Assessment</p>
                        <p className={`text-2xl font-bold ${getRiskColor(aiState.risk)}`}>
                            {aiState.risk || 'N/A'}
                        </p>
                    </div>
                </div>

                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <p className="text-lg font-medium text-white mb-2">AI Prescreening Notes</p>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full p-2 bg-gray-700/50 border border-gray-600 rounded-md text-white focus:border-cyan-500 focus:ring-cyan-500 resize-y min-h-[120px]"
                        placeholder="Notes from AI analysis..."
                    />
                </div>

                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <p className="text-lg font-medium text-white mb-2">AI Suggested Next Steps</p>
                    {aiState.suggestions && aiState.suggestions.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                            {aiState.suggestions.map((action, index) => <li key={index}>{action}</li>)}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No specific next steps suggested by AI.</p>
                    )}
                </div>

                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <Select
                        label="Assign Fund Manager"
                        id="assignedManager"
                        value={assignedManager || 'null'}
                        onChange={(e) => setAssignedManager(e.target.value === 'null' ? null : e.target.value)}
                        options={[{ value: 'null', label: 'Unassigned' }, ...fundManagers.map(fm => ({ value: fm.id, label: fm.name }))]}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-6 border-t border-gray-700">
                    <Button variant="secondary" onClick={() => { /* Discard changes logic */ }}>Discard</Button>
                    <Button onClick={handleSaveAIInsights}>Save AI Insights</Button>
                </div>
            </Card>
        </div>
    );
};

// --- Main AI Deal Flow Pipeline View ---

const AIDealFlowPipeline: React.FC = () => {
    const { state, dispatch, filteredAndSortedOpportunities, paginatedOpportunities, currentOpportunity, totalPages, fundManagers, getOpportunityById } = useOpportunities();
    const { aiState, runAIAnalysis } = useAI();
    const { showToast, ToastComponent } = useToast();

    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const [opportunityToDelete, setOpportunityToDelete] = useState<string | null>(null);

    const handleOpportunityClick = useCallback((opp: InvestmentOpportunity) => {
        dispatch({ type: 'SELECT_OPPORTUNITY', payload: opp.id });
        setIsDetailModalOpen(true);
    }, [dispatch]);

    const handleCloseDetailModal = useCallback(() => {
        dispatch({ type: 'SELECT_OPPORTUNITY', payload: null });
        setIsDetailModalOpen(false);
    }, [dispatch]);

    const handleSaveOpportunity = useCallback((updatedOpp: InvestmentOpportunity) => {
        dispatch({ type: 'UPDATE_OPPORTUNITY', payload: updatedOpp });
        showToast('Opportunity updated successfully!', 'success');
    }, [dispatch, showToast]);

    const handleDeleteOpportunity = useCallback((id: string) => {
        setOpportunityToDelete(id);
        setIsConfirmDeleteOpen(true);
    }, []);

    const confirmDelete = useCallback(() => {
        if (opportunityToDelete) {
            dispatch({ type: 'DELETE_OPPORTUNITY', payload: opportunityToDelete });
            showToast('Opportunity deleted.', 'info');
            setOpportunityToDelete(null);
            setIsConfirmDeleteOpen(false);
            if (currentOpportunity?.id === opportunityToDelete) {
                handleCloseDetailModal(); // Close modal if deleted item was open
            }
        }
    }, [opportunityToDelete, dispatch, showToast, currentOpportunity, handleCloseDetailModal]);

    const handleSaveAI = useCallback((updatedOpp: InvestmentOpportunity) => {
        dispatch({ type: 'UPDATE_OPPORTUNITY', payload: updatedOpp });
        showToast('AI insights updated!', 'success');
    }, [dispatch, showToast]);

    // Effect to open detail modal when currentOpportunity changes and modal is meant to be open
    useEffect(() => {
        if (currentOpportunity && isDetailModalOpen) {
            // Ensure modal stays open if opportunity is selected
        } else if (currentOpportunity && !isDetailModalOpen) {
            // Open modal if an opportunity is selected and modal is closed
            setIsDetailModalOpen(true);
        } else if (!currentOpportunity && isDetailModalOpen) {
            // Close modal if no opportunity is selected
            setIsDetailModalOpen(false);
        }
    }, [currentOpportunity, isDetailModalOpen]);


    return (
        <div className="p-6 min-h-screen bg-gray-900 text-white">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-8">AI-Powered Deal Flow Pipeline</h1>

            <OpportunityFilterBar
                filters={state.filters}
                onFilterChange={(key, value) => dispatch({ type: 'SET_FILTER', payload: { key, value } })}
                fundManagers={fundManagers}
                sortBy={state.sort.key}
                onSortChange={(key) => dispatch({ type: 'SET_SORT', payload: { key, direction: state.sort.direction } })}
                sortOrder={state.sort.direction}
                onSortOrderChange={(order) => dispatch({ type: 'SET_SORT', payload: { key: state.sort.key, direction: order } })}
            />

            <OpportunityList
                opportunities={paginatedOpportunities}
                fundManagers={fundManagers}
                onOpportunityClick={handleOpportunityClick}
                onDeleteOpportunity={handleDeleteOpportunity}
                currentPage={state.pagination.currentPage}
                totalPages={totalPages}
                onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
                sortBy={state.sort.key}
                sortOrder={state.sort.direction}
                onSortChange={(key) => dispatch({ type: 'SET_SORT', payload: { key, direction: state.sort.direction } })}
                onRunAIAnalysis={(opp) => runAIAnalysis(opp)}
                aiState={aiState}
            />

            {/* Opportunity Detail Modal */}
            {currentOpportunity && (
                <OpportunityDetailModal
                    opportunity={currentOpportunity}
                    onClose={handleCloseDetailModal}
                    onSave={handleSaveOpportunity}
                    fundManagers={fundManagers}
                    aiState={aiState}
                    runAIAnalysis={runAIAnalysis}
                />
            )}

            {/* Confirmation Modal for Deletion */}
            <Modal isOpen={isConfirmDeleteOpen} onClose={() => setIsConfirmDeleteOpen(false)} title="Confirm Deletion" size="sm">
                <div className="p-6 text-gray-300">
                    <p>Are you sure you want to delete this investment opportunity?</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button variant="secondary" onClick={() => setIsConfirmDeleteOpen(false)}>Cancel</Button>
                        <Button variant="danger" onClick={confirmDelete}>Delete</Button>
                    </div>
                </div>
            </Modal>

            <ToastComponent />
        </div>
    );
};

// --- Top-level Export Wrapper for Providers ---
const AIDealFlowPipelineWithProviders: React.FC = () => {
    return (
        <OpportunityProvider>
            <AIDealFlowPipeline />
        </OpportunityProvider>
    );
};

export default AIDealFlowPipelineWithProviders;
