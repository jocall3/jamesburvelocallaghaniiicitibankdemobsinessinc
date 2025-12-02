import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import Card from '../../Card';
import { DataContext } from '../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";
import type { SalesDeal } from '../../../types'; // Assuming SalesDeal might be a base type if used elsewhere

// Re-using some icons and types from the SalesPipelineView if they are general enough
import { ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon, ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon, EnvelopeIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import Modal from '../../../Modal';
import Input from '../../../Input';
import Select from '../../../Select';
import Button from '../../../Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';

// --- Type Definitions for Syndicate Hub ---

/**
 * Represents a Venture Capital Fund.
 * @property {string} id - Unique identifier for the fund.
 * @property {string} name - Name of the fund.
 * @property {string} managerName - Name of the fund manager.
 * @property {number} totalCommittedCapital - Total capital committed by the fund.
 * @property {number} activeInvestments - Number of current active investments.
 * @property {number} pastInvestments - Number of past investments.
 * @property {string} focusArea - Primary investment focus (e.g., 'Seed', 'Series A', 'Technology', 'Biotech').
 * @property {string} status - Current status ('Active', 'Inactive', 'Closed').
 * @property {string} lastActivityDate - Date of the last recorded activity.
 * @property {string} website - Fund's website URL.
 * @property {string} notes - Internal notes about the fund.
 */
export type Fund = {
    id: string;
    name: string;
    managerName: string;
    totalCommittedCapital: number;
    activeInvestments: number;
    pastInvestments: number;
    focusArea: string;
    status: 'Active' | 'Inactive' | 'Closed';
    lastActivityDate: string; // ISO date string
    website: string;
    notes: string;
};

/**
 * Represents an Investment made by a fund into a company.
 * @property {string} id - Unique identifier for the investment.
 * @property {string} fundId - The ID of the fund making the investment.
 * @property {string} companyId - The ID of the company being invested in.
 * @property {string} companyName - Name of the company.
 * @property {number} investmentAmount - Amount invested.
 * @property {string} investmentDate - Date of the investment.
 * @property {string} stageAtInvestment - Company stage when investment was made (e.g., 'Seed', 'Series A').
 * @property {string} roundType - Type of funding round (e.g., 'Seed', 'Series A').
 * @property {number} valuationAtInvestment - Company valuation at the time of investment.
 * @property {number} [currentValuation] - Current estimated valuation (optional).
 * @property {string} aiConfidenceScore - AI-generated score indicating confidence in the investment's success.
 * @property {string[]} aiRiskFactors - List of AI-identified risk factors.
 * @property {string} notes - Internal notes about the investment.
 */
export type Investment = {
    id: string;
    fundId: string;
    companyId: string; // Assuming companies also have IDs in a larger system
    companyName: string;
    investmentAmount: number;
    investmentDate: string; // ISO date string
    stageAtInvestment: string;
    roundType: string;
    valuationAtInvestment: number;
    currentValuation?: number;
    aiConfidenceScore: string; // e.g., 'High', 'Medium', 'Low'
    aiRiskFactors: string[];
    notes: string;
};

/**
 * Represents a Target Company for potential investment.
 * @property {string} id - Unique identifier for the company.
 * @property {string} name - Name of the company.
 * @property {string} industry - Primary industry sector.
 * @property {string} description - Brief description of the company and its product/service.
 * @property {string} website - Company website URL.
 * @property {number} fundingRaised - Total funding raised to date.
 * @property {number} employeeCount - Number of employees.
 * @property {string} ceoName - Name of the CEO.
 * @property {string} lastPitchDate - Date of the last pitch/meeting.
 * @property {string} aiRecommendation - AI-generated recommendation ('Invest', 'Monitor', 'Pass').
 * @property {string} aiRationale - AI's reasoning for the recommendation.
 * @property {string} status - Status in the pipeline ('Prospect', 'Engaged', 'Due Diligence', 'Rejected').
 * @property {string[]} targetFunds - List of fund IDs interested in this company.
 */
export type TargetCompany = {
    id: string;
    name: string;
    industry: string;
    description: string;
    website: string;
    fundingRaised: number;
    employeeCount: number;
    ceoName: string;
    lastPitchDate: string; // ISO date string
    aiRecommendation: 'Invest' | 'Monitor' | 'Pass';
    aiRationale: string;
    status: 'Prospect' | 'Engaged' | 'Due Diligence' | 'Rejected';
    targetFunds: string[];
};

/**
 * Represents a Syndicate opportunity, bundling funds and target companies.
 * @property {string} id - Unique identifier for the syndicate.
 * @property {string} name - Name of the syndicate opportunity.
 * @property {string} leadFundId - The ID of the lead fund.
 * @property {string[]} participatingFundIds - IDs of other funds participating in the syndicate.
 * @property {string} targetCompanyId - ID of the target company for this syndicate.
 * @property {number} targetAmount - The total amount being raised in this syndicate.
 * @property {number} currentAllocation - Amount already allocated by participating funds.
 * @property {string} status - Status of the syndicate ('Open', 'Closed', 'Funded', 'Cancelled').
 * @property {string} closeDate - Expected closing date for the syndicate.
 * @property {string} notes - Notes specific to this syndicate opportunity.
 */
export type SyndicateOpportunity = {
    id: string;
    name: string;
    leadFundId: string;
    participatingFundIds: string[];
    targetCompanyId: string;
    targetAmount: number;
    currentAllocation: number;
    status: 'Open' | 'Closed' | 'Funded' | 'Cancelled';
    closeDate: string; // ISO date string
    notes: string;
};

/**
 * Syndicate Hub Dashboard Settings
 * @property {boolean} showAiInsights - Whether to show AI insights by default.
 * @property {string} defaultView - Default view for deals ('table' | 'cards').
 * @property {number} itemsPerPage - Number of deals to show per page.
 * @property {string[]} visibleColumns - Which columns are visible in the table view.
 */
export type SyndicateHubSettings = {
    showAiInsights: boolean;
    defaultView: 'table' | 'funnel' | 'list' | 'analytics';
    itemsPerPage: number;
    visibleColumns: string[];
};

// --- Mock Data Generation ---

const generateUUID = (): string => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const MOCK_FUND_NAMES = ["Growth Ventures", "Seed Innovations", "Alpha Capital", "Synergy Partners", "Horizon Fund", "Quantum Investments"];
const MOCK_MANAGER_NAMES = ["Jane Doe", "John Smith", "Alex Johnson", "Maria Garcia", "Kenji Tanaka", "Fatima Khan"];
const MOCK_FOCUS_AREAS = ["SaaS", "AI/ML", "FinTech", "HealthTech", "Deep Tech", "E-commerce", "Gaming"];
const FUND_STATUS: Fund['status'][] = ['Active', 'Inactive', 'Closed'];

const MOCK_COMPANIES_NAMES = ["Innovate Solutions", "Quantum Dynamics", "BioGen Futures", "Ember Technologies", "Stellar Data", "Apex Robotics", "Veridian Labs"];
const MOCK_INDUSTRIES = ["Software", "Biotechnology", "Artificial Intelligence", "Robotics", "Data Analytics", "E-commerce Platform", "Cybersecurity"];
const INVESTMENT_STAGES = ["Seed", "Series A", "Series B", "Pre-Seed"];
const ROUND_TYPES = ["Seed", "Series A", "Series B", "Angel", "Venture Round"];
const AI_CONFIDENCE_SCORES: Investment['aiConfidenceScore'][] = ['High', 'Medium', 'Low'];
const AI_RISK_FACTORS = ["Market Volatility", "Competition", "Regulatory Hurdles", "Team Execution Risk", "Scalability Challenges", "Funding Dependency"];

const SYNDICATE_STATUS: SyndicateOpportunity['status'][] = ['Open', 'Closed', 'Funded', 'Cancelled'];
const COMPANY_STATUS: TargetCompany['status'][] = ['Prospect', 'Engaged', 'Due Diligence', 'Rejected'];
const AI_RECOMMENDATIONS: TargetCompany['aiRecommendation'][] = ['Invest', 'Monitor', 'Pass'];

export const generateMockFund = (index: number): Fund => {
    const name = MOCK_FUND_NAMES[index % MOCK_FUND_NAMES.length] + ` ${String.fromCharCode(65 + index)}`;
    const managerName = MOCK_MANAGER_NAMES[index % MOCK_MANAGER_NAMES.length];
    const focusArea = MOCK_FOCUS_AREAS[Math.floor(Math.random() * MOCK_FOCUS_AREAS.length)];
    const status = FUND_STATUS[Math.floor(Math.random() * FUND_STATUS.length)];
    const lastActivity = new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000); // Within last 2 years

    return {
        id: `fund-${generateUUID()}`,
        name: name,
        managerName: managerName,
        totalCommittedCapital: Math.floor(Math.random() * 50000000) + 10000000, // $10M - $60M
        activeInvestments: Math.floor(Math.random() * 15),
        pastInvestments: Math.floor(Math.random() * 30),
        focusArea: focusArea,
        status: status,
        lastActivityDate: lastActivity.toISOString(),
        website: `https://${name.toLowerCase().replace(/\s/g, '')}.com`,
        notes: `Committed ${focusArea} focus. Historically strong returns in early-stage tech.`,
    };
};

export const generateMockInvestment = (fundId: string, companyId: string, companyName: string, index: number): Investment => {
    const investmentDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000); // Within last year
    const stage = INVESTMENT_STAGES[Math.floor(Math.random() * INVESTMENT_STAGES.length)];
    const roundType = ROUND_TYPES[Math.floor(Math.random() * ROUND_TYPES.length)];
    const aiConfidence = AI_CONFIDENCE_SCORES[Math.floor(Math.random() * AI_CONFIDENCE_SCORES.length)];
    const riskFactors = Array.from({ length: Math.floor(Math.random() * 3) }, () =>
        AI_RISK_FACTORS[Math.floor(Math.random() * AI_RISK_FACTORS.length)]
    ).filter((v, i, a) => a.indexOf(v) === i); // Unique risk factors

    return {
        id: `inv-${generateUUID()}`,
        fundId: fundId,
        companyId: companyId,
        companyName: companyName,
        investmentAmount: Math.floor(Math.random() * 5000000) + 500000, // $0.5M - $5.5M
        investmentDate: investmentDate.toISOString(),
        stageAtInvestment: stage,
        roundType: roundType,
        valuationAtInvestment: Math.floor(Math.random() * 15000000) + 2000000, // $2M - $17M
        currentValuation: Math.random() > 0.3 ? Math.floor(Math.random() * 50000000) + 5000000 : undefined, // Optional current valuation
        aiConfidenceScore: aiConfidence,
        aiRiskFactors: riskFactors,
        notes: `Initial investment in ${roundType} round. AI analysis shows strong potential.`,
    };
};

export const generateMockTargetCompany = (index: number): TargetCompany => {
    const industry = MOCK_INDUSTRIES[Math.floor(Math.random() * MOCK_INDUSTRIES.length)];
    const name = MOCK_COMPANIES_NAMES[index % MOCK_COMPANIES_NAMES.length] + ` (${industry})`;
    const status = COMPANY_STATUS[Math.floor(Math.random() * COMPANY_STATUS.length)];
    const aiRec = AI_RECOMMENDATIONS[Math.floor(Math.random() * AI_RECOMMENDATIONS.length)];
    const lastPitch = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000); // Within last 90 days

    return {
        id: `company-${generateUUID()}`,
        name: name,
        industry: industry,
        description: `A leading provider of ${industry} solutions focusing on innovation and scalability.`,
        website: `https://${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        fundingRaised: Math.floor(Math.random() * 25000000) + 1000000, // $1M - $26M
        employeeCount: Math.floor(Math.random() * 500) + 20,
        ceoName: MOCK_MANAGER_NAMES[Math.floor(Math.random() * MOCK_MANAGER_NAMES.length)],
        lastPitchDate: lastPitch.toISOString(),
        aiRecommendation: aiRec,
        aiRationale: `Based on market trends and recent performance data, ${aiRec === 'Invest' ? 'high potential for growth' : aiRec === 'Monitor' ? 'potential is moderate, requires further validation' : 'significant risks identified'}.`,
        status: status,
        targetFunds: [], // Will be populated later
    };
};

export const generateMockSyndicate = (leadFundId: string, participatingFundIds: string[], targetCompanyId: string, companyName: string, index: number): SyndicateOpportunity => {
    const status = SYNDICATE_STATUS[Math.floor(Math.random() * SYNDICATE_STATUS.length)];
    const closeDate = new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000); // Within next 60 days
    const targetAmount = Math.floor(Math.random() * 10000000) + 2000000; // $2M - $12M
    let currentAllocation = 0;
    if (status === 'Funded' || status === 'Closed' || status === 'Open') {
        currentAllocation = Math.floor(Math.random() * targetAmount);
        if (currentAllocation > targetAmount) currentAllocation = targetAmount;
    }

    return {
        id: `syndicate-${generateUUID()}`,
        name: `Syndicate for ${companyName} (${targetAmount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })})`,
        leadFundId: leadFundId,
        participatingFundIds: participatingFundIds,
        targetCompanyId: targetCompanyId,
        targetAmount: targetAmount,
        currentAllocation: currentAllocation,
        status: status,
        closeDate: closeDate.toISOString(),
        notes: `Lead fund: ${leadFundId}. Seeking ${targetAmount.toLocaleString()} for Series A.`,
    };
};

// Generate initial mock data
const NUM_FUNDS = 10;
const NUM_TARGET_COMPANIES = 20;
const NUM_INVESTMENTS_PER_FUND = 5;
const NUM_SYNDICATES = 8;

const MOCK_FUNDS = Array.from({ length: NUM_FUNDS }, (_, i) => generateMockFund(i));

const MOCK_TARGET_COMPANIES_BASE = Array.from({ length: NUM_TARGET_COMPANIES }, (_, i) => generateMockTargetCompany(i));

// Assign target funds to companies
const MOCK_TARGET_COMPANIES = MOCK_TARGET_COMPANIES_BASE.map(company => {
    const interestedFunds = [];
    for (let i = 0; i < Math.floor(Math.random() * 3) + 1; i++) { // 1 to 3 funds interested
        const fund = MOCK_FUNDS[Math.floor(Math.random() * MOCK_FUNDS.length)];
        if (!interestedFunds.includes(fund.id)) {
            interestedFunds.push(fund.id);
        }
    }
    return { ...company, targetFunds: interestedFunds };
});

const MOCK_INVESTMENTS: Investment[] = MOCK_FUNDS.flatMap(fund =>
    Array.from({ length: NUM_INVESTMENTS_PER_FUND }, (_, i) =>
        generateMockInvestment(fund.id, MOCK_TARGET_COMPANIES[Math.floor(Math.random() * NUM_TARGET_COMPANIES)].id, MOCK_TARGET_COMPANIES[Math.floor(Math.random() * NUM_TARGET_COMPANIES)].name, i)
    )
);

const MOCK_SYNDICATES: SyndicateOpportunity[] = Array.from({ length: NUM_SYNDICATES }, (_, i) => {
    const leadFund = MOCK_FUNDS[Math.floor(Math.random() * MOCK_FUNDS.length)];
    const participatingFunds = [];
    for (let j = 0; j < Math.floor(Math.random() * 3) + 1; j++) { // 1 to 3 additional participants
        const fund = MOCK_FUNDS[Math.floor(Math.random() * MOCK_FUNDS.length)];
        if (fund.id !== leadFund.id && !participatingFunds.includes(fund.id)) {
            participatingFunds.push(fund.id);
        }
    }
    const targetCompany = MOCK_TARGET_COMPANIES[Math.floor(Math.random() * NUM_TARGET_COMPANIES)];
    return generateMockSyndicate(leadFund.id, participatingFunds, targetCompany.id, targetCompany.name, i);
});

// Link funds to target companies in syndicate context
MOCK_SYNDICATES.forEach(syndicate => {
    const company = MOCK_TARGET_COMPANIES.find(c => c.id === syndicate.targetCompanyId);
    if (company) {
        if (!company.targetFunds.includes(syndicate.leadFundId)) {
            company.targetFunds.push(syndicate.leadFundId);
        }
        syndicate.participatingFundIds.forEach(fundId => {
            if (!company.targetFunds.includes(fundId)) {
                company.targetFunds.push(fundId);
            }
        });
    }
});

// --- Utility Functions ---

export const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

export const formatDate = (dateInput: string | Date | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const getDaysBetween = (date1: string | Date, date2: string | Date): number => {
    const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
    const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const debounce = <T extends (...args: any[]) => any>(func: T, delay: number) => {
    let timeout: NodeJS.Timeout;
    return function (this: any, ...args: Parameters<T>) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    } as T;
};

export const useToast = () => {
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; id: string } | null>(null);

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
        const id = Date.now().toString();
        setToast({ message, type, id });
        setTimeout(() => {
            setToast(prev => (prev?.id === id ? null : prev));
        }, 3000); // Hide after 3 seconds
    }, []);

    const ToastComponent: React.FC = () => {
        if (!toast) return null;

        const baseClasses = "fixed bottom-4 right-4 p-4 rounded-lg shadow-lg text-white flex items-center gap-2 z-50 transition-all duration-300 ease-out transform";
        let typeClasses = "";
        let IconComponent = InformationCircleIcon;

        switch (toast.type) {
            case 'success':
                typeClasses = "bg-green-600";
                IconComponent = CheckCircleIcon;
                break;
            case 'error':
                typeClasses = "bg-red-600";
                IconComponent = XMarkIcon;
                break;
            case 'info':
            default:
                typeClasses = "bg-blue-600";
                IconComponent = InformationCircleIcon;
                break;
        }

        return (
            <div className={`${baseClasses} ${typeClasses}`}>
                <IconComponent className="h-6 w-6" />
                <span>{toast.message}</span>
                <button onClick={() => setToast(null)} className="ml-4 p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors">
                    <XMarkIcon className="h-4 w-4" />
                </button>
            </div>
        );
    };

    return { showToast, ToastComponent };
};

// --- State Management for Syndicate Hub ---

// 1. Fund Management State
interface FundState {
    funds: Fund[];
    selectedFundId: string | null;
    filters: {
        status: Fund['status'] | 'All';
        focusArea: string;
        search: string;
    };
    sort: {
        key: keyof Fund | null;
        direction: 'asc' | 'desc';
    };
    pagination: {
        currentPage: number;
        itemsPerPage: number;
    };
}

type FundAction =
    | { type: 'SET_FUNDS'; payload: Fund[] }
    | { type: 'ADD_FUND'; payload: Fund }
    | { type: 'UPDATE_FUND'; payload: Fund }
    | { type: 'DELETE_FUND'; payload: string }
    | { type: 'SELECT_FUND'; payload: string | null }
    | { type: 'SET_FUND_FILTER'; payload: { key: keyof FundState['filters']; value: any } }
    | { type: 'SET_FUND_SORT'; payload: { key: keyof Fund | null; direction: 'asc' | 'desc' } }
    | { type: 'SET_FUND_PAGE'; payload: number };

const initialFundState: FundState = {
    funds: MOCK_FUNDS,
    selectedFundId: null,
    filters: { status: 'All', focusArea: '', search: '' },
    sort: { key: null, direction: 'asc' },
    pagination: { currentPage: 1, itemsPerPage: 10 },
};

export const fundReducer = (state: FundState, action: FundAction): FundState => {
    switch (action.type) {
        case 'SET_FUNDS': return { ...state, funds: action.payload };
        case 'ADD_FUND': return { ...state, funds: [...state.funds, action.payload] };
        case 'UPDATE_FUND':
            return {
                ...state,
                funds: state.funds.map(f => f.id === action.payload.id ? action.payload : f),
                selectedFundId: state.selectedFundId === action.payload.id ? action.payload.id : state.selectedFundId,
            };
        case 'DELETE_FUND':
            return {
                ...state,
                funds: state.funds.filter(f => f.id !== action.payload),
                selectedFundId: state.selectedFundId === action.payload ? null : state.selectedFundId,
            };
        case 'SELECT_FUND': return { ...state, selectedFundId: action.payload };
        case 'SET_FUND_FILTER':
            return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value }, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_FUND_SORT':
            return { ...state, sort: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_FUND_PAGE':
            return { ...state, pagination: { ...state.pagination, currentPage: action.payload } };
        default: return state;
    }
};

export const FundContext = React.createContext<{
    state: FundState;
    dispatch: React.Dispatch<FundAction>;
    filteredSortedFunds: Fund[];
    paginatedFunds: Fund[];
    currentFund: Fund | undefined;
    totalPages: number;
} | undefined>(undefined);

export const FundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(fundReducer, initialFundState);

    const filteredSortedFunds = state.funds.filter(f => {
        const matchesStatus = state.filters.status === 'All' || f.status === state.filters.status;
        const matchesFocus = state.filters.focusArea === '' || f.focusArea === state.filters.focusArea;
        const matchesSearch = f.name.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            f.managerName.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            f.focusArea.toLowerCase().includes(state.filters.search.toLowerCase());
        return matchesStatus && matchesFocus && matchesSearch;
    }).sort((a, b) => {
        if (!state.sort.key) return 0;
        const aValue = a[state.sort.key];
        const bValue = b[state.sort.key];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return state.sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        return 0;
    });

    const totalPages = Math.ceil(filteredSortedFunds.length / state.pagination.itemsPerPage);
    const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const paginatedFunds = filteredSortedFunds.slice(startIndex, startIndex + state.pagination.itemsPerPage);

    const currentFund = state.selectedFundId ? state.funds.find(f => f.id === state.selectedFundId) : undefined;

    const value = { state, dispatch, filteredSortedFunds, paginatedFunds, currentFund, totalPages };

    return <FundContext.Provider value={value}>{children}</FundContext.Provider>;
};

export const useFunds = () => {
    const context = useContext(FundContext);
    if (context === undefined) {
        throw new Error('useFunds must be used within a FundProvider');
    }
    return context;
};

// 2. Target Company Management State
interface TargetCompanyState {
    companies: TargetCompany[];
    selectedCompanyId: string | null;
    filters: {
        status: TargetCompany['status'] | 'All';
        recommendation: TargetCompany['aiRecommendation'] | 'All';
        industry: string;
        search: string;
    };
    sort: {
        key: keyof TargetCompany | null;
        direction: 'asc' | 'desc';
    };
    pagination: {
        currentPage: number;
        itemsPerPage: number;
    };
}

type TargetCompanyAction =
    | { type: 'SET_COMPANIES'; payload: TargetCompany[] }
    | { type: 'ADD_COMPANY'; payload: TargetCompany }
    | { type: 'UPDATE_COMPANY'; payload: TargetCompany }
    | { type: 'DELETE_COMPANY'; payload: string }
    | { type: 'SELECT_COMPANY'; payload: string | null }
    | { type: 'SET_COMPANY_FILTER'; payload: { key: keyof TargetCompanyState['filters']; value: any } }
    | { type: 'SET_COMPANY_SORT'; payload: { key: keyof TargetCompany | null; direction: 'asc' | 'desc' } }
    | { type: 'SET_COMPANY_PAGE'; payload: number };

const initialTargetCompanyState: TargetCompanyState = {
    companies: MOCK_TARGET_COMPANIES,
    selectedCompanyId: null,
    filters: { status: 'All', recommendation: 'All', industry: '', search: '' },
    sort: { key: null, direction: 'asc' },
    pagination: { currentPage: 1, itemsPerPage: 10 },
};

export const targetCompanyReducer = (state: TargetCompanyState, action: TargetCompanyAction): TargetCompanyState => {
    switch (action.type) {
        case 'SET_COMPANIES': return { ...state, companies: action.payload };
        case 'ADD_COMPANY': return { ...state, companies: [...state.companies, action.payload] };
        case 'UPDATE_COMPANY':
            return {
                ...state,
                companies: state.companies.map(c => c.id === action.payload.id ? action.payload : c),
                selectedCompanyId: state.selectedCompanyId === action.payload.id ? action.payload.id : state.selectedCompanyId,
            };
        case 'DELETE_COMPANY':
            return {
                ...state,
                companies: state.companies.filter(c => c.id !== action.payload),
                selectedCompanyId: state.selectedCompanyId === action.payload ? null : state.selectedCompanyId,
            };
        case 'SELECT_COMPANY': return { ...state, selectedCompanyId: action.payload };
        case 'SET_COMPANY_FILTER':
            return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value }, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_COMPANY_SORT':
            return { ...state, sort: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_COMPANY_PAGE':
            return { ...state, pagination: { ...state.pagination, currentPage: action.payload } };
        default: return state;
    }
};

export const TargetCompanyContext = React.createContext<{
    state: TargetCompanyState;
    dispatch: React.Dispatch<TargetCompanyAction>;
    filteredSortedCompanies: TargetCompany[];
    paginatedCompanies: TargetCompany[];
    currentCompany: TargetCompany | undefined;
    totalPages: number;
    getCompanyFundInterest: (companyId: string) => Fund[];
} | undefined>(undefined);

export const TargetCompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(targetCompanyReducer, initialTargetCompanyState);
    const { state: fundState } = useFunds(); // Access funds from FundContext

    const filteredSortedCompanies = state.companies.filter(c => {
        const matchesStatus = state.filters.status === 'All' || c.status === state.filters.status;
        const matchesRec = state.filters.recommendation === 'All' || c.aiRecommendation === state.filters.recommendation;
        const matchesIndustry = state.filters.industry === '' || c.industry === state.filters.industry;
        const matchesSearch = c.name.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            c.description.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            c.ceoName.toLowerCase().includes(state.filters.search.toLowerCase());
        return matchesStatus && matchesRec && matchesIndustry && matchesSearch;
    }).sort((a, b) => {
        if (!state.sort.key) return 0;
        const aValue = a[state.sort.key];
        const bValue = b[state.sort.key];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return state.sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        return 0;
    });

    const totalPages = Math.ceil(filteredSortedCompanies.length / state.pagination.itemsPerPage);
    const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const paginatedCompanies = filteredSortedCompanies.slice(startIndex, startIndex + state.pagination.itemsPerPage);

    const currentCompany = state.selectedCompanyId ? state.companies.find(c => c.id === state.selectedCompanyId) : undefined;

    const getCompanyFundInterest = useCallback((companyId: string) => {
        const company = state.companies.find(c => c.id === companyId);
        if (!company) return [];
        return company.targetFunds.map(fundId => fundState.funds.find(f => f.id === fundId)).filter((f): f is Fund => !!f);
    }, [state.companies, fundState.funds]);

    const value = { state, dispatch, filteredSortedCompanies, paginatedCompanies, currentCompany, totalPages, getCompanyFundInterest };

    return <TargetCompanyContext.Provider value={value}>{children}</TargetCompanyContext.Provider>;
};

export const useTargetCompanies = () => {
    const context = useContext(TargetCompanyContext);
    if (context === undefined) {
        throw new Error('useTargetCompanies must be used within a TargetCompanyProvider');
    }
    return context;
};

// 3. Syndicate Opportunity Management State
interface SyndicateState {
    opportunities: SyndicateOpportunity[];
    selectedOpportunityId: string | null;
    filters: {
        status: SyndicateOpportunity['status'] | 'All';
        leadFundId: string;
        search: string;
    };
    sort: {
        key: keyof SyndicateOpportunity | null;
        direction: 'asc' | 'desc';
    };
    pagination: {
        currentPage: number;
        itemsPerPage: number;
    };
}

type SyndicateAction =
    | { type: 'SET_OPPORTUNITIES'; payload: SyndicateOpportunity[] }
    | { type: 'ADD_OPPORTUNITY'; payload: SyndicateOpportunity }
    | { type: 'UPDATE_OPPORTUNITY'; payload: SyndicateOpportunity }
    | { type: 'DELETE_OPPORTUNITY'; payload: string }
    | { type: 'SELECT_OPPORTUNITY'; payload: string | null }
    | { type: 'SET_OPPORTUNITY_FILTER'; payload: { key: keyof SyndicateState['filters']; value: any } }
    | { type: 'SET_OPPORTUNITY_SORT'; payload: { key: keyof SyndicateOpportunity | null; direction: 'asc' | 'desc' } }
    | { type: 'SET_OPPORTUNITY_PAGE'; payload: number };

const initialSyndicateState: SyndicateState = {
    opportunities: MOCK_SYNDICATES,
    selectedOpportunityId: null,
    filters: { status: 'All', leadFundId: '', search: '' },
    sort: { key: null, direction: 'asc' },
    pagination: { currentPage: 1, itemsPerPage: 10 },
};

export const syndicateReducer = (state: SyndicateState, action: SyndicateAction): SyndicateState => {
    switch (action.type) {
        case 'SET_OPPORTUNITIES': return { ...state, opportunities: action.payload };
        case 'ADD_OPPORTUNITY': return { ...state, opportunities: [...state.opportunities, action.payload] };
        case 'UPDATE_OPPORTUNITY':
            return {
                ...state,
                opportunities: state.opportunities.map(o => o.id === action.payload.id ? action.payload : o),
                selectedOpportunityId: state.selectedOpportunityId === action.payload.id ? action.payload.id : state.selectedOpportunityId,
            };
        case 'DELETE_OPPORTUNITY':
            return {
                ...state,
                opportunities: state.opportunities.filter(o => o.id !== action.payload),
                selectedOpportunityId: state.selectedOpportunityId === action.payload ? null : state.selectedOpportunityId,
            };
        case 'SELECT_OPPORTUNITY': return { ...state, selectedOpportunityId: action.payload };
        case 'SET_OPPORTUNITY_FILTER':
            return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value }, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_OPPORTUNITY_SORT':
            return { ...state, sort: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_OPPORTUNITY_PAGE':
            return { ...state, pagination: { ...state.pagination, currentPage: action.payload } };
        default: return state;
    }
};

export const SyndicateContext = React.createContext<{
    state: SyndicateState;
    dispatch: React.Dispatch<SyndicateAction>;
    filteredSortedOpportunities: SyndicateOpportunity[];
    paginatedOpportunities: SyndicateOpportunity[];
    currentOpportunity: SyndicateOpportunity | undefined;
    totalPages: number;
    getOpportunityDetails: (opportunityId: string) => { company?: TargetCompany; leadFund?: Fund; participants?: Fund[] };
} | undefined>(undefined);

export const SyndicateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(syndicateReducer, initialSyndicateState);
    const { state: fundState } = useFunds();
    const { companies } = useTargetCompanies().state;

    const filteredSortedOpportunities = state.opportunities.filter(o => {
        const matchesStatus = state.filters.status === 'All' || o.status === state.filters.status;
        const matchesLead = state.filters.leadFundId === '' || o.leadFundId === state.filters.leadFundId;
        const matchesSearch = o.name.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            o.notes.toLowerCase().includes(state.filters.search.toLowerCase());
        return matchesStatus && matchesLead && matchesSearch;
    }).sort((a, b) => {
        if (!state.sort.key) return 0;
        const aValue = a[state.sort.key];
        const bValue = b[state.sort.key];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return state.sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        return 0;
    });

    const totalPages = Math.ceil(filteredSortedOpportunities.length / state.pagination.itemsPerPage);
    const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const paginatedOpportunities = filteredSortedOpportunities.slice(startIndex, startIndex + state.pagination.itemsPerPage);

    const currentOpportunity = state.selectedOpportunityId ? state.opportunities.find(o => o.id === state.selectedOpportunityId) : undefined;

    const getOpportunityDetails = useCallback((opportunityId: string) => {
        const opportunity = state.opportunities.find(o => o.id === opportunityId);
        if (!opportunity) return {};

        const company = companies.find(c => c.id === opportunity.targetCompanyId);
        const leadFund = fundState.funds.find(f => f.id === opportunity.leadFundId);
        const participants = opportunity.participatingFundIds.map(id => fundState.funds.find(f => f.id === id)).filter((f): f is Fund => !!f);

        return { company, leadFund, participants };
    }, [state.opportunities, companies, fundState.funds]);

    const value = { state, dispatch, filteredSortedOpportunities, paginatedOpportunities, currentOpportunity, totalPages, getOpportunityDetails };

    return <SyndicateContext.Provider value={value}>{children}</SyndicateContext.Provider>;
};

export const useSyndicates = () => {
    const context = useContext(SyndicateContext);
    if (context === undefined) {
        throw new Error('useSyndicates must be used within a SyndicateProvider');
    }
    return context;
};

// --- AI Service Wrapper ---
// Placeholder for actual AI service integration
export const aiService = {
    generateRiskAssessment: async (companyName: string, context: string = ''): Promise<string> => {
        // Simulate AI call
        await new Promise(resolve => setTimeout(resolve, 500));
        const risks = ["Market Volatility", "Competition", "Regulatory Hurdles", "Team Execution Risk", "Scalability Challenges"];
        const randomRisks = risks.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 1);
        const confidence = ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)];
        return `AI Risk Assessment for ${companyName}:\nConfidence Score: ${confidence}\nIdentified Risks: ${randomRisks.join(', ')}\nRationale: Based on market data and team profile, the identified risks require attention.`;
    },
    recommendInvestment: async (company: TargetCompany): Promise<{ recommendation: TargetCompany['aiRecommendation']; rationale: string }> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const recommendations: TargetCompany['aiRecommendation'][] = ['Invest', 'Monitor', 'Pass'];
        const rec = recommendations[Math.floor(Math.random() * recommendations.length)];
        let rationale = '';
        if (rec === 'Invest') rationale = `Strong market position, innovative product, and experienced team suggest high growth potential.`;
        else if (rec === 'Monitor') rationale = `Promising technology but faces significant competition. Monitor market traction closely.`;
        else rationale = `High valuation relative to current traction and significant execution risks identified.`;
        return { recommendation: rec, rationale: rationale };
    },
    // Add other AI functions as needed
};

// --- Syndicate Hub Components ---

// Filter Bar for Funds, Companies, and Syndicates
interface SyndicateFilterBarProps {
    currentView: 'funds' | 'targets' | 'syndicates';
    filters: any; // Type this more specifically based on view
    onFilterChange: (key: string, value: any) => void;
    search: string;
    onSearchChange: (search: string) => void;
    sort: { key: string | null; direction: 'asc' | 'desc' };
    onSortChange: (key: string) => void;
    onSortOrderChange: (order: 'asc' | 'desc') => void;
    itemsPerPage: number;
    onItemsPerPageChange: (count: number) => void;
}

export const SyndicateFilterBar: React.FC<SyndicateFilterBarProps> = ({
    currentView, filters, onFilterChange, search, onSearchChange, sort, onSortChange, onSortOrderChange, itemsPerPage, onItemsPerPageChange
}) => {
    const { funds } = useFunds().state;
    const { companies } = useTargetCompanies().state;
    const { opportunities } = useSyndicates().state;

    const debouncedSearch = useMemo(() => debounce(onSearchChange, 300), [onSearchChange]);

    let filterComponents: React.ReactNode = null;
    let sortOptions: { value: string; label: string }[] = [];

    switch (currentView) {
        case 'funds':
            filterComponents = (
                <>
                    <Select
                        label="Status" id="status" value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)}
                        options={['All', ...FUND_STATUS].map(s => ({ value: s, label: s }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                    <Select
                        label="Focus Area" id="focusArea" value={filters.focusArea} onChange={(e) => onFilterChange('focusArea', e.target.value)}
                        options={[{ value: '', label: 'All Focus Areas' }, ...MOCK_FOCUS_AREAS].map(f => ({ value: f, label: f }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                </>
            );
            sortOptions = [
                { value: 'name', label: 'Fund Name' },
                { value: 'managerName', label: 'Manager Name' },
                { value: 'totalCommittedCapital', label: 'Committed Capital' },
                { value: 'lastActivityDate', label: 'Last Activity' },
            ];
            break;
        case 'targets':
            filterComponents = (
                <>
                    <Select
                        label="Status" id="status" value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)}
                        options={['All', ...COMPANY_STATUS].map(s => ({ value: s, label: s }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                    <Select
                        label="Recommendation" id="recommendation" value={filters.recommendation} onChange={(e) => onFilterChange('recommendation', e.target.value)}
                        options={['All', ...AI_RECOMMENDATIONS].map(r => ({ value: r, label: r }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                    <Select
                        label="Industry" id="industry" value={filters.industry} onChange={(e) => onFilterChange('industry', e.target.value)}
                        options={[{ value: '', label: 'All Industries' }, ...MOCK_INDUSTRIES].map(i => ({ value: i, label: i }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                </>
            );
            sortOptions = [
                { value: 'name', label: 'Company Name' },
                { value: 'fundingRaised', label: 'Funding Raised' },
                { value: 'employeeCount', label: 'Employee Count' },
                { value: 'lastPitchDate', label: 'Last Pitch Date' },
            ];
            break;
        case 'syndicates':
            filterComponents = (
                <>
                    <Select
                        label="Status" id="status" value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)}
                        options={['All', ...SYNDICATE_STATUS].map(s => ({ value: s, label: s }))}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                    <Select
                        label="Lead Fund" id="leadFundId" value={filters.leadFundId} onChange={(e) => onFilterChange('leadFundId', e.target.value)}
                        options={[{ value: '', label: 'All Lead Funds' }, ...funds.map(f => ({ value: f.id, label: f.name }))]}
                        className="bg-gray-700 border-gray-600 text-white w-48"
                    />
                </>
            );
            sortOptions = [
                { value: 'name', label: 'Syndicate Name' },
                { value: 'targetAmount', label: 'Target Amount' },
                { value: 'currentAllocation', label: 'Current Allocation' },
                { value: 'closeDate', label: 'Close Date' },
            ];
            break;
    }

    const itemsPerPageOptions = [10, 25, 50, 100].map(num => ({ value: num, label: String(num) }));

    return (
        <Card className="p-4 bg-gray-800/70 rounded-lg shadow-xl mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="relative flex-grow min-w-0 lg:w-1/4">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder={`Search ${currentView}...`}
                        value={search}
                        onChange={(e) => debouncedSearch(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>

                <div className="flex flex-col sm:flex-row gap-4 lg:w-3/4 justify-end">
                    {filterComponents}
                    <Select
                        label="Items Per Page"
                        value={itemsPerPage}
                        onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
                        options={itemsPerPageOptions}
                        className="bg-gray-700 border-gray-600 text-white w-32"
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-2">
                    <Select
                        label="Sort By"
                        value={sort.key || ''}
                        onChange={(e) => onSortChange(e.target.value)}
                        options={[{value: '', label: 'Default'}, ...sortOptions]}
                        className="bg-gray-700 border-gray-600 text-white w-40"
                    />
                    <Button onClick={() => onSortOrderChange(sort.direction === 'asc' ? 'desc' : 'asc')} className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg">
                        {sort.direction === 'asc' ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                    </Button>
                </div>
            </div>
        </Card>
    );
};

// Table components for Funds, Target Companies, and Syndicates
const MOCK_DEAL_COLUMNS = ['name', 'company', 'value', 'stage', 'owner', 'expectedCloseDate', 'createdAt', 'leadSource', 'status']; // Example, adjust as needed

interface SyndicateTableProps<T extends { id: string }> {
    data: T[];
    columns: { key: string; label: string; sortable?: boolean }[];
    onRowClick: (item: T) => void;
    onDeleteItem: (id: string) => void;
    currentPage: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
    totalItems: number;
    sort: { key: string | null; direction: 'asc' | 'desc' };
    onSortChange: (key: string) => void;
    onSortOrderChange: (order: 'asc' | 'desc') => void;
    getCellContent: (item: T, columnKey: string) => React.ReactNode;
    getRowIdentifier: (item: T) => string;
}

export const SyndicateTable = React.memo(function SyndicateTable<T extends { id: string }>({
    data, columns, onRowClick, onDeleteItem, currentPage, itemsPerPage, onPageChange, totalItems, sort, onSortChange, onSortOrderChange, getCellContent, getRowIdentifier
}: SyndicateTableProps<T>) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const handleSortClick = (key: string) => {
        if (!key) return;
        if (sort.key === key) {
            onSortOrderChange(sort.direction === 'asc' ? 'desc' : 'asc');
        } else {
            onSortChange(key);
            onSortOrderChange('asc');
        }
    };

    const getSortIndicator = (key: string) => {
        if (sort.key === key) {
            return sort.direction === 'asc' ? ' ▲' : ' ▼';
        }
        return '';
    };

    if (data.length === 0) {
        return (
            <Card className="p-6 bg-gray-800/70 text-center">
                <p className="text-gray-400">No items to display.</p>
            </Card>
        );
    }

    return (
        <Card className="overflow-hidden p-0 bg-gray-800/70">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700">
                        <tr>
                            {columns.map(col => (
                                <th
                                    key={col.key}
                                    scope="col"
                                    className={`px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider ${col.sortable !== false ? 'cursor-pointer hover:text-white transition-colors' : ''}`}
                                    onClick={() => col.sortable !== false && handleSortClick(col.key)}
                                >
                                    <div className="flex items-center">
                                        {col.label}
                                        {col.sortable !== false && getSortIndicator(col.key)}
                                    </div>
                                </th>
                            ))}
                            <th scope="col" className="relative px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {data.map((item) => (
                            <tr key={getRowIdentifier(item)} className="hover:bg-gray-700/50 transition-colors cursor-pointer" onClick={() => onRowClick(item)}>
                                {columns.map(col => (
                                    <td key={`${getRowIdentifier(item)}-${col.key}`} className="px-6 py-4 whitespace-nowrap text-sm">
                                        {getCellContent(item, col.key)}
                                    </td>
                                ))}
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <Button onClick={(e) => { e.stopPropagation(); onRowClick(item); }} className="text-cyan-400 hover:text-cyan-300 p-1 rounded-md hover:bg-gray-700" title="View/Edit">
                                            <PencilSquareIcon className="h-5 w-5" />
                                        </Button>
                                        <Button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Delete">
                                            <TrashIcon className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="flex justify-between items-center px-4 py-3 bg-gray-700/50 rounded-b-lg border-t border-gray-700">
                    <div className="text-sm text-gray-400">
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} items
                    </div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <Button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-600 bg-gray-700 text-sm font-medium text-gray-400 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">
                            Previous
                        </Button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <Button key={page} onClick={() => onPageChange(page)} aria-current={currentPage === page ? 'page' : undefined} className={`relative inline-flex items-center px-4 py-2 border border-gray-600 bg-gray-700 text-sm font-medium ${currentPage === page ? 'z-10 bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}>
                                {page}
                            </Button>
                        ))}
                        <Button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-600 bg-gray-700 text-sm font-medium text-gray-400 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">
                            Next
                        </Button>
                    </nav>
                </div>
            )}
        </Card>
    );
});

// --- Fund Management Components ---
const FUND_COLUMNS = [
    { key: 'name', label: 'Fund Name', sortable: true },
    { key: 'managerName', label: 'Manager', sortable: true },
    { key: 'totalCommittedCapital', label: 'Committed Capital', sortable: true },
    { key: 'activeInvestments', label: 'Active Investments', sortable: true },
    { key: 'focusArea', label: 'Focus Area', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'lastActivityDate', label: 'Last Activity', sortable: true },
];

export const FundList: React.FC = () => {
    const { state, dispatch, filteredSortedFunds, paginatedFunds, currentFund, totalPages } = useFunds();
    const { showToast, ToastComponent } = useToast();
    const [isAddFundModalOpen, setAddFundModalOpen] = useState(false);
    const [isEditFundModalOpen, setEditFundModalOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [fundToDeleteId, setFundToDeleteId] = useState<string | null>(null);

    const handleFundClick = (fund: Fund) => {
        dispatch({ type: 'SELECT_FUND', payload: fund.id });
        setEditFundModalOpen(true);
    };

    const handleAddFund = (newFund: Fund) => {
        dispatch({ type: 'ADD_FUND', payload: newFund });
        showToast('Fund added successfully!', 'success');
    };

    const handleUpdateFund = (updatedFund: Fund) => {
        dispatch({ type: 'UPDATE_FUND', payload: updatedFund });
        showToast('Fund updated successfully!', 'success');
        setEditFundModalOpen(false);
        dispatch({ type: 'SELECT_FUND', payload: null });
    };

    const handleDeleteFund = (fundId: string) => {
        setFundToDeleteId(fundId);
        setIsDeleteConfirmOpen(true);
    };

    const confirmDeleteFund = () => {
        if (fundToDeleteId) {
            dispatch({ type: 'DELETE_FUND', payload: fundToDeleteId });
            showToast('Fund deleted successfully!', 'info');
            setIsDeleteConfirmOpen(false);
            setFundToDeleteId(null);
        }
    };

    const getCellContent = (fund: Fund, columnKey: string): React.ReactNode => {
        switch (columnKey) {
            case 'totalCommittedCapital': return <span className="text-cyan-300">{formatCurrency(fund.totalCommittedCapital)}</span>;
            case 'lastActivityDate': return formatDate(fund.lastActivityDate, 'MMM dd, yy HH:mm');
            case 'status':
                let statusColor = '';
                switch (fund.status) {
                    case 'Active': statusColor = 'bg-green-600'; break;
                    case 'Inactive': statusColor = 'bg-yellow-600'; break;
                    case 'Closed': statusColor = 'bg-red-600'; break;
                    default: statusColor = 'bg-gray-600'; break;
                }
                return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor} text-white`}>{fund.status}</span>;
            default: return fund[columnKey as keyof Fund];
        }
    };

    return (
        <>
            <SyndicateFilterBar
                currentView="funds"
                filters={state.filters}
                onFilterChange={(key, value) => dispatch({ type: 'SET_FUND_FILTER', payload: { key: key as any, value } })}
                search={state.filters.search}
                onSearchChange={(search) => dispatch({ type: 'SET_FUND_FILTER', payload: { key: 'search', value: search } })}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_FUND_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_FUND_SORT', payload: { key: state.sort.key, direction: order } })}
                itemsPerPage={state.pagination.itemsPerPage}
                onItemsPerPageChange={(count) => dispatch({ type: 'SET_FUND_PAGE', payload: 1 }), dispatch({ type: 'SET_FUND_PAGE', payload: { currentPage: 1, itemsPerPage: count } })}
            />
            <SyndicateTable
                data={paginatedFunds}
                columns={FUND_COLUMNS}
                onRowClick={handleFundClick}
                onDeleteItem={handleDeleteFund}
                currentPage={state.pagination.currentPage}
                itemsPerPage={state.pagination.itemsPerPage}
                onPageChange={(page) => dispatch({ type: 'SET_FUND_PAGE', payload: page })}
                totalItems={filteredSortedFunds.length}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_FUND_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_FUND_SORT', payload: { key: state.sort.key, direction: order } })}
                getCellContent={getCellContent}
                getRowIdentifier={(fund) => fund.id}
            />
            <Button onClick={() => setAddFundModalOpen(true)} className="mt-6 px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium">
                <PlusIcon className="h-5 w-5 mr-2" /> Add New Fund
            </Button>

            <AddFundModal isOpen={isAddFundModalOpen} onClose={() => setAddFundModalOpen(false)} onSave={handleAddFund} />
            {currentFund && <EditFundModal isOpen={isEditFundModalOpen} onClose={() => { setEditFundModalOpen(false); dispatch({ type: 'SELECT_FUND', payload: null }); }} fund={currentFund} onSave={handleUpdateFund} />}
            <ConfirmDeleteModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteFund}
                title="Confirm Fund Deletion"
                message="Are you sure you want to delete this fund? All associated investments and syndicate participations might be affected. This action cannot be undone."
            />
            <ToastComponent />
        </>
    );
};

interface FundFormProps {
    fund?: Fund;
    onSave: (fund: Fund) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export const FundForm: React.FC<FundFormProps> = ({ fund, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<Fund>(
        fund || {
            id: generateUUID(),
            name: '',
            managerName: '',
            totalCommittedCapital: 0,
            activeInvestments: 0,
            pastInvestments: 0,
            focusArea: MOCK_FOCUS_AREAS[0],
            status: 'Active',
            lastActivityDate: new Date().toISOString(),
            website: '',
            notes: '',
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'totalCommittedCapital' || id === 'activeInvestments' || id === 'pastInvestments') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'lastActivityDate') {
            setFormData(prev => ({ ...prev, lastActivityDate: new Date(value).toISOString() }));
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
            <h4 className="text-xl font-bold text-white mb-4">{fund ? 'Edit Fund' : 'Add New Fund'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Fund Name" id="name" value={formData.name} onChange={handleChange} required />
                <FormInput label="Manager Name" id="managerName" value={formData.managerName} onChange={handleChange} required />
                <FormInput label="Total Committed Capital" id="totalCommittedCapital" type="number" step="100000" value={formData.totalCommittedCapital} onChange={handleChange} prefix="$" />
                <FormInput label="Active Investments" id="activeInvestments" type="number" value={formData.activeInvestments} onChange={handleChange} />
                <FormInput label="Past Investments" id="pastInvestments" type="number" value={formData.pastInvestments} onChange={handleChange} />
                <FormSelect label="Focus Area" id="focusArea" value={formData.focusArea} onChange={handleChange} options={MOCK_FOCUS_AREAS.map(f => ({ value: f, label: f }))} />
                <FormSelect label="Status" id="status" value={formData.status} onChange={handleChange} options={FUND_STATUS.map(s => ({ value: s, label: s }))} />
                <FormInput label="Website" id="website" type="url" value={formData.website} onChange={handleChange} placeholder="https://www.example.com" />
                <div>
                    <label htmlFor="lastActivityDate" className="block text-sm font-medium text-gray-300 mb-1">Last Activity Date</label>
                    <DatePicker
                        selected={parseISO(formData.lastActivityDate)}
                        onChange={(date: Date | null) => setFormData(prev => ({ ...prev, lastActivityDate: date?.toISOString() ?? new Date().toISOString() }))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
            </div>
            <FormTextArea label="Notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} />

            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Fund'}
                </button>
            </div>
        </form>
    );
};

export const AddFundModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (fund: Fund) => void }> = ({ isOpen, onClose, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newFund: Fund) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(newFund);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Fund" size="xl">
            <FundForm onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditFundModal: React.FC<{ isOpen: boolean; onClose: () => void; fund: Fund; onSave: (fund: Fund) => void }> = ({ isOpen, onClose, fund, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedFund: Fund) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(updatedFund);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Fund: ${fund.name}`} size="xl">
            <FundForm fund={fund} onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};


// --- Target Company Components ---
const TARGET_COMPANY_COLUMNS = [
    { key: 'name', label: 'Company Name', sortable: true },
    { key: 'industry', label: 'Industry', sortable: true },
    { key: 'aiRecommendation', label: 'AI Recommendation', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'fundingRaised', label: 'Funding Raised', sortable: true },
    { key: 'employeeCount', label: 'Employees', sortable: true },
    { key: 'lastPitchDate', label: 'Last Pitch', sortable: true },
];

export const TargetCompanyList: React.FC = () => {
    const { state, dispatch, filteredSortedCompanies, paginatedCompanies, currentCompany, totalPages, getCompanyFundInterest } = useTargetCompanies();
    const { funds } = useFunds().state;
    const { showToast, ToastComponent } = useToast();
    const [isAddCompanyModalOpen, setAddCompanyModalOpen] = useState(false);
    const [isEditCompanyModalOpen, setEditCompanyModalOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [companyToDeleteId, setCompanyToDeleteId] = useState<string | null>(null);

    const handleCompanyClick = (company: TargetCompany) => {
        dispatch({ type: 'SELECT_COMPANY', payload: company.id });
        setEditCompanyModalOpen(true);
    };

    const handleAddCompany = (newCompany: TargetCompany) => {
        dispatch({ type: 'ADD_COMPANY', payload: newCompany });
        showToast('Company added successfully!', 'success');
    };

    const handleUpdateCompany = (updatedCompany: TargetCompany) => {
        dispatch({ type: 'UPDATE_COMPANY', payload: updatedCompany });
        showToast('Company updated successfully!', 'success');
        setEditCompanyModalOpen(false);
        dispatch({ type: 'SELECT_COMPANY', payload: null });
    };

    const handleDeleteCompany = (companyId: string) => {
        setCompanyToDeleteId(companyId);
        setIsDeleteConfirmOpen(true);
    };

    const confirmDeleteCompany = () => {
        if (companyToDeleteId) {
            dispatch({ type: 'DELETE_COMPANY', payload: companyToDeleteId });
            showToast('Company deleted successfully!', 'info');
            setIsDeleteConfirmOpen(false);
            setCompanyToDeleteId(null);
        }
    };

    const getCellContent = (company: TargetCompany, columnKey: string): React.ReactNode => {
        switch (columnKey) {
            case 'fundingRaised': return <span className="text-cyan-300">{formatCurrency(company.fundingRaised)}</span>;
            case 'lastPitchDate': return formatDate(company.lastPitchDate);
            case 'aiRecommendation':
                let recColor = '';
                switch (company.aiRecommendation) {
                    case 'Invest': recColor = 'text-green-400'; break;
                    case 'Monitor': recColor = 'text-yellow-400'; break;
                    case 'Pass': recColor = 'text-red-400'; break;
                    default: recColor = 'text-gray-400'; break;
                }
                return <span className={`font-medium ${recColor}`}>{company.aiRecommendation}</span>;
            case 'status':
                let statusColor = '';
                switch (company.status) {
                    case 'Engaged': statusColor = 'bg-blue-600'; break;
                    case 'Due Diligence': statusColor = 'bg-purple-600'; break;
                    case 'Rejected': statusColor = 'bg-red-600'; break;
                    case 'Prospect': statusColor = 'bg-gray-600'; break;
                    default: statusColor = 'bg-gray-600'; break;
                }
                return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor} text-white`}>{company.status}</span>;
            default: return company[columnKey as keyof TargetCompany];
        }
    };

    return (
        <>
            <SyndicateFilterBar
                currentView="targets"
                filters={state.filters}
                onFilterChange={(key, value) => dispatch({ type: 'SET_COMPANY_FILTER', payload: { key: key as any, value } })}
                search={state.filters.search}
                onSearchChange={(search) => dispatch({ type: 'SET_COMPANY_FILTER', payload: { key: 'search', value: search } })}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_COMPANY_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_COMPANY_SORT', payload: { key: state.sort.key, direction: order } })}
                itemsPerPage={state.pagination.itemsPerPage}
                onItemsPerPageChange={(count) => { dispatch({ type: 'SET_COMPANY_PAGE', payload: 1 }); dispatch({ type: 'SET_COMPANY_PAGE', payload: { currentPage: 1, itemsPerPage: count } }) }}
            />
            <SyndicateTable
                data={paginatedCompanies}
                columns={TARGET_COMPANY_COLUMNS}
                onRowClick={handleCompanyClick}
                onDeleteItem={handleDeleteCompany}
                currentPage={state.pagination.currentPage}
                itemsPerPage={state.pagination.itemsPerPage}
                onPageChange={(page) => dispatch({ type: 'SET_COMPANY_PAGE', payload: page })}
                totalItems={filteredSortedCompanies.length}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_COMPANY_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_COMPANY_SORT', payload: { key: state.sort.key, direction: order } })}
                getCellContent={getCellContent}
                getRowIdentifier={(company) => company.id}
            />
            <Button onClick={() => setAddCompanyModalOpen(true)} className="mt-6 px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium">
                <PlusIcon className="h-5 w-5 mr-2" /> Add New Target Company
            </Button>

            <AddTargetCompanyModal isOpen={isAddCompanyModalOpen} onClose={() => setAddCompanyModalOpen(false)} onSave={handleAddCompany} />
            {currentCompany && <EditTargetCompanyModal isOpen={isEditCompanyModalOpen} onClose={() => { setEditCompanyModalOpen(false); dispatch({ type: 'SELECT_COMPANY', payload: null }); }} company={currentCompany} onSave={handleUpdateCompany} />}
            <ConfirmDeleteModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteCompany}
                title="Confirm Company Deletion"
                message="Are you sure you want to delete this target company? This action cannot be undone."
            />
            <ToastComponent />
        </>
    );
};

export const TargetCompanyForm: React.FC<{ company?: TargetCompany; onSave: (company: TargetCompany) => void; onCancel: () => void; isSubmitting?: boolean }> = ({ company, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<TargetCompany>(
        company || {
            id: generateUUID(),
            name: '',
            industry: MOCK_INDUSTRIES[0],
            description: '',
            website: '',
            fundingRaised: 0,
            employeeCount: 0,
            ceoName: '',
            lastPitchDate: new Date().toISOString(),
            aiRecommendation: 'Monitor',
            aiRationale: '',
            status: 'Prospect',
            targetFunds: [],
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'fundingRaised' || id === 'employeeCount') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'lastPitchDate') {
            setFormData(prev => ({ ...prev, lastPitchDate: new Date(value).toISOString() }));
        } else if (id === 'targetFunds') {
             // Assuming targetFunds is handled via a multi-select or similar, for now, simple split
            setFormData(prev => ({ ...prev, targetFunds: value.split(',').map(s => s.trim()).filter(s => s) }));
        }
        else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const { funds } = useFunds().state;

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{company ? 'Edit Target Company' : 'Add New Target Company'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Company Name" id="name" value={formData.name} onChange={handleChange} required />
                <FormSelect label="Industry" id="industry" value={formData.industry} onChange={handleChange} options={MOCK_INDUSTRIES.map(i => ({ value: i, label: i }))} />
                <FormInput label="Website" id="website" type="url" value={formData.website} onChange={handleChange} placeholder="https://www.example.com" />
                <FormInput label="CEO Name" id="ceoName" value={formData.ceoName} onChange={handleChange} />
                <FormInput label="Funding Raised" id="fundingRaised" type="number" step="100000" value={formData.fundingRaised} onChange={handleChange} prefix="$" />
                <FormInput label="Employee Count" id="employeeCount" type="number" value={formData.employeeCount} onChange={handleChange} />
                <FormSelect label="Status" id="status" value={formData.status} onChange={handleChange} options={COMPANY_STATUS.map(s => ({ value: s, label: s }))} />
                <FormSelect label="AI Recommendation" id="aiRecommendation" value={formData.aiRecommendation} onChange={handleChange} options={AI_RECOMMENDATIONS.map(r => ({ value: r, label: r }))} />
                <div>
                    <label htmlFor="lastPitchDate" className="block text-sm font-medium text-gray-300 mb-1">Last Pitch Date</label>
                    <DatePicker
                        selected={parseISO(formData.lastPitchDate)}
                        onChange={(date: Date | null) => setFormData(prev => ({ ...prev, lastPitchDate: date?.toISOString() ?? new Date().toISOString() }))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
                <Select label="Target Funds (comma-separated IDs)" id="targetFunds" value={formData.targetFunds.join(', ')} onChange={handleChange} options={funds.map(f => ({value: f.id, label: f.name}))} isMultiSelect={true} />
            </div>
            <FormTextArea label="Description" id="description" value={formData.description} onChange={handleChange} rows={3} />
            <FormTextArea label="AI Rationale" id="aiRationale" value={formData.aiRationale} onChange={handleChange} rows={3} />
            <FormTextArea label="Notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} />

            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Company'}
                </button>
            </div>
        </form>
    );
};

export const AddTargetCompanyModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (company: TargetCompany) => void }> = ({ isOpen, onClose, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newCompany: TargetCompany) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(newCompany);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Target Company" size="xl">
            <TargetCompanyForm onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditTargetCompanyModal: React.FC<{ isOpen: boolean; onClose: () => void; company: TargetCompany; onSave: (company: TargetCompany) => void }> = ({ isOpen, onClose, company, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedCompany: TargetCompany) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(updatedCompany);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Target Company: ${company.name}`} size="xl">
            <TargetCompanyForm company={company} onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

// --- Syndicate Opportunity Components ---
const SYNDICATE_OPPORTUNITY_COLUMNS = [
    { key: 'name', label: 'Syndicate Name', sortable: true },
    { key: 'leadFundId', label: 'Lead Fund', sortable: true }, // Will be rendered as name
    { key: 'targetCompanyId', label: 'Target Company', sortable: true }, // Will be rendered as name
    { key: 'targetAmount', label: 'Target Amount', sortable: true },
    { key: 'currentAllocation', label: 'Current Allocation', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'closeDate', label: 'Close Date', sortable: true },
];

export const SyndicateOpportunityList: React.FC = () => {
    const { state, dispatch, filteredSortedOpportunities, paginatedOpportunities, currentOpportunity, totalPages, getOpportunityDetails } = useSyndicates();
    const { funds } = useFunds().state;
    const { companies } = useTargetCompanies().state;
    const { showToast, ToastComponent } = useToast();
    const [isAddSyndicateModalOpen, setAddSyndicateModalOpen] = useState(false);
    const [isEditSyndicateModalOpen, setEditSyndicateModalOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [syndicateToDeleteId, setSyndicateToDeleteId] = useState<string | null>(null);

    const handleOpportunityClick = (syndicate: SyndicateOpportunity) => {
        dispatch({ type: 'SELECT_OPPORTUNITY', payload: syndicate.id });
        setEditSyndicateModalOpen(true);
    };

    const handleAddOpportunity = (newSyndicate: SyndicateOpportunity) => {
        dispatch({ type: 'ADD_OPPORTUNITY', payload: newSyndicate });
        showToast('Syndicate opportunity added successfully!', 'success');
    };

    const handleUpdateOpportunity = (updatedSyndicate: SyndicateOpportunity) => {
        dispatch({ type: 'UPDATE_OPPORTUNITY', payload: updatedSyndicate });
        showToast('Syndicate opportunity updated successfully!', 'success');
        setEditSyndicateModalOpen(false);
        dispatch({ type: 'SELECT_OPPORTUNITY', payload: null });
    };

    const handleDeleteOpportunity = (syndicateId: string) => {
        setSyndicateToDeleteId(syndicateId);
        setIsDeleteConfirmOpen(true);
    };

    const confirmDeleteOpportunity = () => {
        if (syndicateToDeleteId) {
            dispatch({ type: 'DELETE_OPPORTUNITY', payload: syndicateToDeleteId });
            showToast('Syndicate opportunity deleted successfully!', 'info');
            setIsDeleteConfirmOpen(false);
            setSyndicateToDeleteId(null);
        }
    };

    const getCellContent = (syndicate: SyndicateOpportunity, columnKey: string): React.ReactNode => {
        const details = getOpportunityDetails(syndicate.id);
        switch (columnKey) {
            case 'leadFundId': return details.leadFund?.name ?? 'N/A';
            case 'targetCompanyId': return details.company?.name ?? 'N/A';
            case 'targetAmount':
            case 'currentAllocation': return <span className="text-cyan-300">{formatCurrency(syndicate[columnKey as 'targetAmount' | 'currentAllocation'])}</span>;
            case 'status':
                let statusColor = '';
                switch (syndicate.status) {
                    case 'Open': statusColor = 'bg-green-600'; break;
                    case 'Closed': statusColor = 'bg-yellow-600'; break;
                    case 'Funded': statusColor = 'bg-blue-600'; break;
                    case 'Cancelled': statusColor = 'bg-red-600'; break;
                    default: statusColor = 'bg-gray-600'; break;
                }
                return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor} text-white`}>{syndicate.status}</span>;
            case 'closeDate': return formatDate(syndicate.closeDate);
            default: return syndicate[columnKey as keyof SyndicateOpportunity];
        }
    };

    return (
        <>
            <SyndicateFilterBar
                currentView="syndicates"
                filters={state.filters}
                onFilterChange={(key, value) => dispatch({ type: 'SET_OPPORTUNITY_FILTER', payload: { key: key as any, value } })}
                search={state.filters.search}
                onSearchChange={(search) => dispatch({ type: 'SET_OPPORTUNITY_FILTER', payload: { key: 'search', value: search } })}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_OPPORTUNITY_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_OPPORTUNITY_SORT', payload: { key: state.sort.key, direction: order } })}
                itemsPerPage={state.pagination.itemsPerPage}
                onItemsPerPageChange={(count) => { dispatch({ type: 'SET_OPPORTUNITY_PAGE', payload: 1 }); dispatch({ type: 'SET_OPPORTUNITY_PAGE', payload: { currentPage: 1, itemsPerPage: count } }) }}
            />
            <SyndicateTable
                data={paginatedOpportunities}
                columns={SYNDICATE_OPPORTUNITY_COLUMNS}
                onRowClick={handleOpportunityClick}
                onDeleteItem={handleDeleteOpportunity}
                currentPage={state.pagination.currentPage}
                itemsPerPage={state.pagination.itemsPerPage}
                onPageChange={(page) => dispatch({ type: 'SET_OPPORTUNITY_PAGE', payload: page })}
                totalItems={filteredSortedOpportunities.length}
                sort={state.sort}
                onSortChange={(key) => dispatch({ type: 'SET_OPPORTUNITY_SORT', payload: { key: key as any, direction: state.sort.direction } })}
                onSortOrderChange={(order) => dispatch({ type: 'SET_OPPORTUNITY_SORT', payload: { key: state.sort.key, direction: order } })}
                getCellContent={getCellContent}
                getRowIdentifier={(syndicate) => syndicate.id}
            />
            <Button onClick={() => setAddSyndicateModalOpen(true)} className="mt-6 px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium">
                <PlusIcon className="h-5 w-5 mr-2" /> Add New Syndicate Opportunity
            </Button>

            <AddSyndicateModal isOpen={isAddSyndicateModalOpen} onClose={() => setAddSyndicateModalOpen(false)} onSave={handleAddOpportunity} />
            {currentOpportunity && <EditSyndicateModal isOpen={isEditSyndicateModalOpen} onClose={() => { setEditSyndicateModalOpen(false); dispatch({ type: 'SELECT_OPPORTUNITY', payload: null }); }} syndicate={currentOpportunity} onSave={handleUpdateOpportunity} />}
            <ConfirmDeleteModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteOpportunity}
                title="Confirm Syndicate Deletion"
                message="Are you sure you want to delete this syndicate opportunity? This action cannot be undone."
            />
            <ToastComponent />
        </>
    );
};

export const SyndicateOpportunityForm: React.FC<{ syndicate?: SyndicateOpportunity; onSave: (syndicate: SyndicateOpportunity) => void; onCancel: () => void; isSubmitting?: boolean }> = ({ syndicate, onSave, onCancel, isSubmitting }) => {
    const { funds } = useFunds().state;
    const { companies } = useTargetCompanies().state;
    const { opportunities } = useSyndicates().state;

    const [formData, setFormData] = useState<SyndicateOpportunity>(
        syndicate || {
            id: generateUUID(),
            name: '',
            leadFundId: funds.length > 0 ? funds[0].id : '',
            participatingFundIds: [],
            targetCompanyId: companies.length > 0 ? companies[0].id : '',
            targetAmount: 0,
            currentAllocation: 0,
            status: 'Open',
            closeDate: new Date().toISOString(),
            notes: '',
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'targetAmount' || id === 'currentAllocation') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'closeDate') {
            setFormData(prev => ({ ...prev, closeDate: new Date(value).toISOString() }));
        } else if (id === 'participatingFundIds') {
            // Handle multi-select for participating funds
             setFormData(prev => ({ ...prev, participatingFundIds: value.split(',').map(s => s.trim()).filter(s => s) }));
        }
        else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{syndicate ? 'Edit Syndicate Opportunity' : 'Add New Syndicate Opportunity'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Syndicate Name" id="name" value={formData.name} onChange={handleChange} required />
                <FormSelect label="Lead Fund" id="leadFundId" value={formData.leadFundId} onChange={handleChange} options={funds.map(f => ({ value: f.id, label: f.name }))} required />
                <Select label="Participating Funds (comma-separated IDs)" id="participatingFundIds" value={formData.participatingFundIds.join(', ')} onChange={handleChange} options={funds.map(f => ({value: f.id, label: f.name}))} isMultiSelect={true} />
                <FormSelect label="Target Company" id="targetCompanyId" value={formData.targetCompanyId} onChange={handleChange} options={companies.map(c => ({ value: c.id, label: c.name }))} required />
                <FormInput label="Target Amount" id="targetAmount" type="number" step="100000" value={formData.targetAmount} onChange={handleChange} prefix="$" required />
                <FormInput label="Current Allocation" id="currentAllocation" type="number" step="100000" value={formData.currentAllocation} onChange={handleChange} prefix="$" />
                <FormSelect label="Status" id="status" value={formData.status} onChange={handleChange} options={SYNDICATE_STATUS.map(s => ({ value: s, label: s }))} />
                <div>
                    <label htmlFor="closeDate" className="block text-sm font-medium text-gray-300 mb-1">Close Date</label>
                    <DatePicker
                        selected={parseISO(formData.closeDate)}
                        onChange={(date: Date | null) => setFormData(prev => ({ ...prev, closeDate: date?.toISOString() ?? new Date().toISOString() }))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
            </div>
            <FormTextArea label="Notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} />

            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Opportunity'}
                </button>
            </div>
        </form>
    );
};

export const AddSyndicateModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (syndicate: SyndicateOpportunity) => void }> = ({ isOpen, onClose, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newSyndicate: SyndicateOpportunity) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(newSyndicate);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Syndicate Opportunity" size="xl">
            <SyndicateOpportunityForm onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditSyndicateModal: React.FC<{ isOpen: boolean; onClose: () => void; syndicate: SyndicateOpportunity; onSave: (syndicate: SyndicateOpportunity) => void }> = ({ isOpen, onClose, syndicate, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedSyndicate: SyndicateOpportunity) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(updatedSyndicate);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Syndicate Opportunity: ${syndicate.name}`} size="xl">
            <SyndicateOpportunityForm syndicate={syndicate} onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

// --- Investment Components ---
const INVESTMENT_COLUMNS = [
    { key: 'companyName', label: 'Company', sortable: true },
    { key: 'investmentAmount', label: 'Amount', sortable: true },
    { key: 'investmentDate', label: 'Date', sortable: true },
    { key: 'stageAtInvestment', label: 'Stage at Investment', sortable: true },
    { key: 'roundType', label: 'Round Type', sortable: true },
    { key: 'aiConfidenceScore', label: 'AI Confidence', sortable: true },
    { key: 'aiRiskFactors', label: 'AI Risk Factors', sortable: false },
];

export const InvestmentList: React.FC<{ fundId?: string; companyId?: string }> = ({ fundId, companyId }) => {
    const { state: investmentState, dispatch: investmentDispatch } = useInvestmentState(); // Assuming InvestmentState setup
    const { funds } = useFunds().state;
    const { companies } = useTargetCompanies().state;
    const { showToast, ToastComponent } = useToast();

    const [isAddInvestmentModalOpen, setAddInvestmentModalOpen] = useState(false);
    const [isEditInvestmentModalOpen, setEditInvestmentModalOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [investmentToDeleteId, setInvestmentToDeleteId] = useState<string | null>(null);

    const filteredInvestments = investmentState.investments.filter(inv => {
        let passes = true;
        if (fundId) passes = passes && inv.fundId === fundId;
        if (companyId) passes = passes && inv.companyId === companyId;
        // Add other filters if needed
        return passes;
    });

    // Sorting and pagination logic for investments would be similar to others

    const handleInvestmentClick = (investment: Investment) => {
        // Set selected investment for editing
        investmentDispatch({ type: 'SELECT_INVESTMENT', payload: investment.id });
        setEditInvestmentModalOpen(true);
    };

    const handleAddInvestment = (newInvestment: Investment) => {
        investmentDispatch({ type: 'ADD_INVESTMENT', payload: newInvestment });
        showToast('Investment added successfully!', 'success');
    };

    const handleUpdateInvestment = (updatedInvestment: Investment) => {
        investmentDispatch({ type: 'UPDATE_INVESTMENT', payload: updatedInvestment });
        showToast('Investment updated successfully!', 'success');
        setEditInvestmentModalOpen(false);
        investmentDispatch({ type: 'SELECT_INVESTMENT', payload: null });
    };

    const handleDeleteInvestment = (investmentId: string) => {
        setInvestmentToDeleteId(investmentId);
        setIsDeleteConfirmOpen(true);
    };

    const confirmDeleteInvestment = () => {
        if (investmentToDeleteId) {
            investmentDispatch({ type: 'DELETE_INVESTMENT', payload: investmentToDeleteId });
            showToast('Investment deleted successfully!', 'info');
            setIsDeleteConfirmOpen(false);
            setInvestmentToDeleteId(null);
        }
    };

    const getFundName = (fundId: string) => funds.find(f => f.id === fundId)?.name ?? 'N/A';
    const getCompanyName = (companyId: string) => companies.find(c => c.id === companyId)?.name ?? 'N/A';

    const getCellContent = (investment: Investment, columnKey: string): React.ReactNode => {
        switch (columnKey) {
            case 'investmentAmount': return <span className="text-cyan-300">{formatCurrency(investment.investmentAmount)}</span>;
            case 'investmentDate': return formatDate(investment.investmentDate);
            case 'aiConfidenceScore':
                let confidenceColor = '';
                switch (investment.aiConfidenceScore) {
                    case 'High': confidenceColor = 'text-green-400'; break;
                    case 'Medium': confidenceColor = 'text-yellow-400'; break;
                    case 'Low': confidenceColor = 'text-red-400'; break;
                    default: confidenceColor = 'text-gray-400'; break;
                }
                return <span className={`font-medium ${confidenceColor}`}>{investment.aiConfidenceScore}</span>;
            case 'aiRiskFactors': return investment.aiRiskFactors.join(', ');
            default: return investment[columnKey as keyof Investment];
        }
    };

    // Placeholder for Investment State Management
    const { state: investmentStateActual, dispatch: investmentDispatchActual } = useInvestmentState(); // Assume this hook exists and provides state/dispatch

    return (
        <>
            <Card className="p-6 bg-gray-800/70 mb-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white">
                        {companyId ? `Investments in ${getCompanyName(companyId)}` : fundId ? `Investments by ${getFundName(fundId)}` : 'All Investments'}
                    </h3>
                    <Button onClick={() => setAddInvestmentModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
                        <PlusIcon className="h-5 w-5 mr-2" /> Add Investment
                    </Button>
                </div>
            </Card>

            <SyndicateTable
                data={filteredInvestments} // Use filtered investments
                columns={INVESTMENT_COLUMNS}
                onRowClick={handleInvestmentClick}
                onDeleteItem={handleDeleteInvestment}
                currentPage={1} // Implement pagination if needed
                itemsPerPage={10}
                onPageChange={() => {}}
                totalItems={filteredInvestments.length}
                sort={{ key: null, direction: 'asc' }} // Implement sorting
                onSortChange={() => {}}
                onSortOrderChange={() => {}}
                getCellContent={getCellContent}
                getRowIdentifier={(investment) => investment.id}
            />

            <AddInvestmentModal isOpen={isAddInvestmentModalOpen} onClose={() => setAddInvestmentModalOpen(false)} onSave={handleAddInvestment} fundId={fundId} companyId={companyId} />
            {investmentStateActual.selectedInvestmentId && <EditInvestmentModal isOpen={isEditInvestmentModalOpen} onClose={() => { setEditInvestmentModalOpen(false); investmentDispatchActual({ type: 'SELECT_INVESTMENT', payload: null }); }} investment={investmentStateActual.investments.find(inv => inv.id === investmentStateActual.selectedInvestmentId) || null} onSave={handleUpdateInvestment} />}
            <ConfirmDeleteModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteInvestment}
                title="Confirm Investment Deletion"
                message="Are you sure you want to delete this investment? This action cannot be undone."
            />
            <ToastComponent />
        </>
    );
};

// Placeholder for Investment State Management (assuming it exists elsewhere or needs to be defined)
interface InvestmentState {
    investments: Investment[];
    selectedInvestmentId: string | null;
}
type InvestmentAction =
    | { type: 'SET_INVESTMENTS'; payload: Investment[] }
    | { type: 'ADD_INVESTMENT'; payload: Investment }
    | { type: 'UPDATE_INVESTMENT'; payload: Investment }
    | { type: 'DELETE_INVESTMENT'; payload: string }
    | { type: 'SELECT_INVESTMENT'; payload: string | null };

const initialInvestmentState: InvestmentState = { investments: MOCK_INVESTMENTS, selectedInvestmentId: null };

const investmentReducer = (state: InvestmentState, action: InvestmentAction): InvestmentState => {
    switch (action.type) {
        case 'SET_INVESTMENTS': return { ...state, investments: action.payload };
        case 'ADD_INVESTMENT': return { ...state, investments: [...state.investments, action.payload] };
        case 'UPDATE_INVESTMENT':
            return {
                ...state,
                investments: state.investments.map(i => i.id === action.payload.id ? action.payload : i),
                selectedInvestmentId: state.selectedInvestmentId === action.payload.id ? action.payload.id : state.selectedInvestmentId,
            };
        case 'DELETE_INVESTMENT': return { ...state, investments: state.investments.filter(i => i.id !== action.payload) };
        case 'SELECT_INVESTMENT': return { ...state, selectedInvestmentId: action.payload };
        default: return state;
    }
};

// Mock context provider for InvestmentState if not already available
const InvestmentContext = React.createContext<
    { state: InvestmentState; dispatch: React.Dispatch<InvestmentAction> } | undefined
>(undefined);

export const InvestmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(investmentReducer, initialInvestmentState);
    const value = { state, dispatch };
    return <InvestmentContext.Provider value={value}>{children}</InvestmentContext.Provider>;
};

export const useInvestmentState = () => {
    const context = useContext(InvestmentContext);
    if (context === undefined) {
        throw new Error('useInvestmentState must be used within an InvestmentProvider');
    }
    return context;
};

export const InvestmentForm: React.FC<{ investment?: Investment | null; fundId?: string; companyId?: string; onSave: (investment: Investment) => void; onCancel: () => void; isSubmitting?: boolean }> = ({ investment, fundId, companyId, onSave, onCancel, isSubmitting }) => {
    const { funds } = useFunds().state;
    const { companies } = useTargetCompanies().state;
    const { opportunities } = useSyndicates().state;

    const [formData, setFormData] = useState<Investment>(
        investment || {
            id: generateUUID(),
            fundId: fundId ?? (funds.length > 0 ? funds[0].id : ''),
            companyId: companyId ?? (companies.length > 0 ? companies[0].id : ''),
            companyName: companyId ? companies.find(c => c.id === companyId)?.name ?? '' : (companies.length > 0 ? companies[0].name : ''),
            investmentAmount: 0,
            investmentDate: new Date().toISOString(),
            stageAtInvestment: INVESTMENT_STAGES[0],
            roundType: ROUND_TYPES[0],
            valuationAtInvestment: 0,
            aiConfidenceScore: 'Medium',
            aiRiskFactors: [],
            notes: '',
        }
    );

    useEffect(() => {
        // If editing an existing investment, ensure companyName is correct
        if (investment && companyId) {
             const company = companies.find(c => c.id === companyId);
             if (company && formData.companyName !== company.name) {
                 setFormData(prev => ({ ...prev, companyName: company.name }));
             }
        } else if (!companyId && companies.length > 0 && !formData.companyId) {
            // Pre-select first company if none specified and available
            setFormData(prev => ({ ...prev, companyId: companies[0].id, companyName: companies[0].name }));
        }

        if (fundId && formData.fundId !== fundId) {
            setFormData(prev => ({ ...prev, fundId: fundId }));
        } else if (!fundId && funds.length > 0 && !formData.fundId) {
            // Pre-select first fund if none specified and available
             setFormData(prev => ({ ...prev, fundId: funds[0].id }));
        }

    }, [companyId, fundId, companies, funds, formData.companyName, formData.companyId, formData.fundId]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'investmentAmount' || id === 'valuationAtInvestment') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'investmentDate') {
            setFormData(prev => ({ ...prev, investmentDate: new Date(value).toISOString() }));
        } else if (id === 'aiRiskFactors') {
             setFormData(prev => ({ ...prev, aiRiskFactors: value.split(',').map(s => s.trim()).filter(s => s) }));
        } else if (id === 'companyId') {
            setFormData(prev => ({ ...prev, companyId: value, companyName: companies.find(c => c.id === value)?.name ?? '' }));
        }
        else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{investment ? 'Edit Investment' : 'Add New Investment'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormSelect label="Fund" id="fundId" value={formData.fundId} onChange={handleChange} options={funds.map(f => ({ value: f.id, label: f.name }))} required disabled={!!fundId} />
                <FormSelect label="Company" id="companyId" value={formData.companyId} onChange={handleChange} options={companies.map(c => ({ value: c.id, label: c.name }))} required disabled={!!companyId} />
                <FormInput label="Investment Amount" id="investmentAmount" type="number" step="100000" value={formData.investmentAmount} onChange={handleChange} prefix="$" required />
                <div>
                    <label htmlFor="investmentDate" className="block text-sm font-medium text-gray-300 mb-1">Investment Date</label>
                    <DatePicker
                        selected={parseISO(formData.investmentDate)}
                        onChange={(date: Date | null) => setFormData(prev => ({ ...prev, investmentDate: date?.toISOString() ?? new Date().toISOString() }))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                        required
                    />
                </div>
                <FormSelect label="Stage at Investment" id="stageAtInvestment" value={formData.stageAtInvestment} onChange={handleChange} options={INVESTMENT_STAGES.map(s => ({ value: s, label: s }))} />
                <FormSelect label="Round Type" id="roundType" value={formData.roundType} onChange={handleChange} options={ROUND_TYPES.map(r => ({ value: r, label: r }))} />
                <FormInput label="Valuation at Investment" id="valuationAtInvestment" type="number" step="1000000" value={formData.valuationAtInvestment} onChange={handleChange} prefix="$" />
                <FormInput label="Current Valuation" id="currentValuation" type="number" step="1000000" value={formData.currentValuation ?? 0} onChange={handleChange} prefix="$" optional />
                <FormSelect label="AI Confidence Score" id="aiConfidenceScore" value={formData.aiConfidenceScore} onChange={handleChange} options={AI_CONFIDENCE_SCORES.map(s => ({ value: s, label: s }))} />
                <FormInput label="AI Risk Factors (comma-separated)" id="aiRiskFactors" value={formData.aiRiskFactors.join(', ')} onChange={handleChange} />
            </div>
            <FormTextArea label="Notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} />

            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Investment'}
                </button>
            </div>
        </form>
    );
};


export const AddInvestmentModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (investment: Investment) => void; fundId?: string; companyId?: string }> = ({ isOpen, onClose, onSave, fundId, companyId }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newInvestment: Investment) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(newInvestment);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Investment" size="xl">
            <InvestmentForm onSave={handleSave} onCancel={onClose} fundId={fundId} companyId={companyId} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditInvestmentModal: React.FC<{ isOpen: boolean; onClose: () => void; investment: Investment | null; onSave: (investment: Investment) => void }> = ({ isOpen, onClose, investment, onSave }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedInvestment: Investment) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onSave(updatedInvestment);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    if (!investment) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Investment in ${investment.companyName}`} size="xl">
            <InvestmentForm investment={investment} onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};


// --- Common Components ---
// Reuse Modal, Input, Select, Button, FormTextArea, ConfirmDeleteModal, etc. from other files if available, or define here.

/**
 * Placeholder for common form components if not imported from elsewhere.
 */
const FormInput: React.FC<FormFieldProps> = ({ label, id, value, onChange, type = 'text', placeholder, required, step, min, max, className, prefix }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="relative rounded-md shadow-sm">
            {prefix && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400 sm:text-sm">{prefix}</span>
            </div>}
            <input
                type={type}
                id={id}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className={`w-full bg-gray-700/50 p-2 rounded-md text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 ${prefix ? 'pl-10' : 'pl-3'}`}
                step={step}
                min={min}
                max={max}
            />
        </div>
    </div>
);

const FormSelect: React.FC<FormFieldProps> = ({ label, id, value, onChange, options = [], required, className, isMultiSelect }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        {isMultiSelect ? (
            // Basic multi-select implementation - assumes options are {value, label}
            // A more robust library like react-select would be better for complex multi-selects
            <select
                id={id}
                multiple
                value={Array.isArray(value) ? value : (value ? [value] : [])} // Ensure value is an array for multiple
                onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions).map(option => option.value);
                    onChange({ target: { id, value: selectedOptions } } as any); // Simulate event object
                }}
                required={required}
                className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        ) : (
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
        )}
    </div>
);

const FormTextArea: React.FC<FormFieldProps> = ({ label, id, value, onChange, placeholder, required, rows = 3, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <textarea
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            rows={rows}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        />
    </div>
);

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
            <div className="p-6 text-gray-300">
                <p>{message}</p>
                <div className="flex justify-end gap-2 mt-6">
                    <Button onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                    <Button onClick={onConfirm} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</Button>
                </div>
            </div>
        </Modal>
    );
};

// --- Main Syndicate Hub View ---
const SyndicateHubView: React.FC = () => {
    const { state: dataContextState } = useContext(DataContext) || { salesDeals: [], teamMembers: [] }; // Access potentially relevant data

    const [activeTab, setActiveTab] = useState<'funds' | 'targets' | 'syndicates' | 'dashboard' | 'settings'>('dashboard');

    // Settings state, similar to the SalesPipelineView
    const [syndicateHubSettings, setSyndicateHubSettings] = useState<SyndicateHubSettings>({
        showAiInsights: true,
        defaultView: 'table',
        itemsPerPage: 10,
        visibleColumns: ['name', 'managerName', 'totalCommittedCapital', 'focusArea', 'status'], // Default visible columns for funds
    });

    const handleSaveSettings = (newSettings: SyndicateHubSettings) => {
        setSyndicateHubSettings(newSettings);
        // Add toast notification
    };

    // Placeholder for AI tools or dashboard overview
    const renderAiToolsSection = () => (
        <Card title="AI Tools Overview" className="p-6 bg-gray-800/70">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Fund Risk Assessment (Mock)">
                    <p className="text-gray-400 text-sm">AI analyzes fund risk based on investment patterns, market data, and manager track record.</p>
                    <Button className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">
                        <RocketLaunchIcon className="h-5 w-5 mr-2" /> Assess Risk
                    </Button>
                </Card>
                <Card title="Company Investment Recommendation (Mock)">
                    <p className="text-gray-400 text-sm">AI provides investment recommendations for target companies based on various factors.</p>
                    <Button className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium">
                        <PuzzlePieceIcon className="h-5 w-5 mr-2" /> Get Recommendation
                    </Button>
                </Card>
            </div>
        </Card>
    );

    // Placeholder for Settings View
    const renderSettingsView = () => (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Syndicate Hub Settings</h2>
            <Card title="Display Preferences" className="p-6 bg-gray-800/70">
                <form onSubmit={(e) => { e.preventDefault(); handleSaveSettings(syndicateHubSettings); }} className="space-y-6">
                    <div className="flex items-center justify-between">
                        <label htmlFor="showAiInsights" className="text-lg font-medium text-white">Show AI Insights</label>
                        <Button
                            type="button"
                            onClick={() => setSyndicateHubSettings(prev => ({ ...prev, showAiInsights: !prev.showAiInsights }))}
                            className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 ${syndicateHubSettings.showAiInsights ? 'bg-cyan-600' : 'bg-gray-600'}`}
                        >
                            <span className="sr-only">Enable AI Insights</span>
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${syndicateHubSettings.showAiInsights ? 'translate-x-5' : 'translate-x-0'}`}
                            ></span>
                        </Button>
                    </div>
                    <p className="text-sm text-gray-400">Toggle to show or hide AI-generated insights by default.</p>

                    <Select
                        label="Default View" name="defaultView" value={syndicateHubSettings.defaultView} onChange={(e) => setSyndicateHubSettings(prev => ({ ...prev, defaultView: e.target.value as SyndicateHubSettings['defaultView'] }))}
                        options={['table', 'funnel', 'list', 'analytics'].map(v => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) }))}
                        className="bg-gray-700 border-gray-600 text-white"
                    />
                    <Select
                        label="Items Per Page" name="itemsPerPage" value={syndicateHubSettings.itemsPerPage} onChange={(e) => setSyndicateHubSettings(prev => ({ ...prev, itemsPerPage: parseInt(e.target.value) }))}
                        options={[10, 25, 50, 100].map(n => ({ value: n, label: String(n) }))}
                        className="bg-gray-700 border-gray-600 text-white"
                    />
                    {/* Add column visibility settings if needed */}

                    <div className="flex justify-end pt-6 border-t border-gray-700">
                        <Button type="submit" className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-semibold">Save Settings</Button>
                    </div>
                </form>
            </Card>
        </div>
    );

    return (
        <div className="space-y-6 p-6 min-h-screen bg-gray-900 text-white">
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Venture Capital Desk</h1>

            <nav className="flex space-x-8 border-b border-gray-700 mb-6">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`${activeTab === 'dashboard' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Dashboard
                </button>
                <button
                    onClick={() => setActiveTab('funds')}
                    className={`${activeTab === 'funds' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Funds
                </button>
                <button
                    onClick={() => setActiveTab('targets')}
                    className={`${activeTab === 'targets' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Target Companies
                </button>
                <button
                    onClick={() => setActiveTab('syndicates')}
                    className={`${activeTab === 'syndicates' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Syndicate Opportunities
                </button>
                 <button
                    onClick={() => setActiveTab('settings')}
                    className={`${activeTab === 'settings' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Settings
                </button>
            </nav>

            <div className="py-4">
                {activeTab === 'dashboard' && renderAiToolsSection()}
                {activeTab === 'funds' && <FundList />}
                {activeTab === 'targets' && <TargetCompanyList />}
                {activeTab === 'syndicates' && <SyndicateOpportunityList />}
                {activeTab === 'settings' && <DashboardSettingsView settings={syndicateHubSettings} onSaveSettings={handleSaveSettings} showToast={() => {}} /* Pass a real showToast from context if available */ />}
            </div>
        </div>
    );
};

// --- Top-level Export Wrapper for Providers ---
const SyndicateHubViewWithProviders: React.FC = () => {
    return (
        <FundProvider>
            <TargetCompanyProvider>
                <SyndicateProvider>
                    <InvestmentProvider> {/* Assuming InvestmentProvider is needed */}
                        <SyndicateHubView />
                    </InvestmentProvider>
                </SyndicateProvider>
            </TargetCompanyProvider>
        </FundProvider>
    );
};

export default SyndicateHubViewWithProviders;
    