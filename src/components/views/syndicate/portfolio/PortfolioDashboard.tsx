import React, { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";
import { ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon, ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon, TrophyIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import Modal from '../../../Modal';
import Input from '../../../Input';
import Select from '../../../Select';
import Button from '../../../Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';

// --- Mock Data & Types (Assuming these are defined elsewhere or provided) ---

/**
 * @typedef {Object} InvestmentType
 * @property {string} id - Unique identifier for the investment type.
 * @property {string} name - Name of the investment type (e.g., 'Venture Capital', 'Real Estate', 'Public Equity', 'Crypto').
 */
export type InvestmentType = {
    id: string;
    name: string;
};

/**
 * @typedef {Object} PortfolioHolding
 * @property {string} id - Unique identifier for the holding.
 * @property {string} name - Name of the asset or company.
 * @property {string} tickerSymbol - Ticker symbol (if applicable).
 * @property {string} investmentType - The type of investment (e.g., 'Venture Capital', 'Real Estate').
 * @property {number} quantity - Number of units held.
 * @property {number} averageCostBasis - The average price paid per unit.
 * @property {number} currentMarketValue - The current market value of the holding.
 * @property {number} unrealizedGainLoss - Unrealized gain or loss.
 * @property {number} percentageOfPortfolio - This holding's percentage of the total portfolio value.
 * @property {Date} acquiredDate - Date the asset was acquired.
 * @property {string} issuer - The issuer or fund manager.
 * @property {string} currency - The currency of the value.
 * @property {string} notes - Additional notes about the holding.
 */
export type PortfolioHolding = {
    id: string;
    name: string;
    tickerSymbol?: string;
    investmentType: string;
    quantity: number;
    averageCostBasis: number;
    currentMarketValue: number;
    unrealizedGainLoss: number;
    percentageOfPortfolio: number;
    acquiredDate: Date;
    issuer: string;
    currency: string;
    notes?: string;
};

/**
 * @typedef {Object} PerformanceMetric
 * @property {string} period - The time period (e.g., '1M', '3M', '1Y', 'YTD', 'All').
 * @property {number} returnPercentage - The percentage return for the period.
 * @property {number} benchmarkReturnPercentage - The benchmark's return percentage for the period.
 */
export type PerformanceMetric = {
    period: string;
    returnPercentage: number;
    benchmarkReturnPercentage: number;
};

/**
 * @typedef {Object} SyndicateInvestment
 * @property {string} id - Unique identifier for the syndicate investment.
 * @property {string} name - Name of the investment (e.g., "Project Alpha Seed Round").
 * @property {string} companyName - Name of the company invested in.
 * @property {string} investmentType - Type of investment (e.g., "Venture Capital", "Private Equity").
 * @property {Date} closeDate - Date the investment was made.
 * @property {number} investedAmount - Amount invested by the syndicate.
 * @property {number} currentValuation - Current estimated valuation of the investment.
 * @property {number} totalReturn - Total return (realized + unrealized).
 * @property {number} irr - Internal Rate of Return.
 * @property {number} multiple - Multiple on Invested Capital (MOIC).
 * @property {string} status - Current status ('Active', 'Exited', 'Write-off').
 * @property {string} leadInvestor - Name of the lead investor or firm.
 * @property {string} notes - Syndicate-specific notes.
 * @property {PortfolioHolding[]} holdings - Associated portfolio holdings (if applicable, e.g., different tranches or share classes).
 * @property {PerformanceMetric[]} historicalPerformance - Historical performance data over different periods.
 */
export type SyndicateInvestment = {
    id: string;
    name: string;
    companyName: string;
    investmentType: string;
    closeDate: Date;
    investedAmount: number;
    currentValuation: number;
    totalReturn: number; // Can be positive or negative
    irr: number;
    multiple: number;
    status: 'Active' | 'Exited' | 'Write-off';
    leadInvestor: string;
    notes?: string;
    holdings: PortfolioHolding[];
    historicalPerformance: PerformanceMetric[];
};

// --- Mock Data ---

const MOCK_INVESTMENT_TYPES: InvestmentType[] = [
    { id: 'inv-vc', name: 'Venture Capital' },
    { id: 'inv-pe', name: 'Private Equity' },
    { id: 'inv-re', name: 'Real Estate' },
    { id: 'inv-pe', name: 'Public Equity' },
    { id: 'inv-cr', name: 'Crypto' },
    { id: 'inv-oth', name: 'Other' },
];

const generateRandomDate = (start: Date, end: Date) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateMockPortfolioHolding = (id: number, investmentType: string): PortfolioHolding => {
    const quantity = Math.floor(Math.random() * 1000) + 10;
    const averageCostBasis = Math.random() * 50 + 10;
    const currentMarketValue = averageCostBasis * quantity * (1 + (Math.random() - 0.5) * 0.5); // +/- 25%
    const unrealizedGainLoss = currentMarketValue - (averageCostBasis * quantity);
    const percentageOfPortfolio = Math.random() * 10; // Placeholder, actual calculation needed
    const acquiredDate = generateRandomDate(subDays(new Date(), 730), subDays(new Date(), 30)); // Within last 2 years

    return {
        id: `ph-${id}`,
        name: `Asset ${id}`,
        tickerSymbol: Math.random() > 0.5 ? `SYM${Math.floor(Math.random() * 1000)}` : undefined,
        investmentType,
        quantity,
        averageCostBasis: parseFloat(averageCostBasis.toFixed(2)),
        currentMarketValue: parseFloat(currentMarketValue.toFixed(2)),
        unrealizedGainLoss: parseFloat(unrealizedGainLoss.toFixed(2)),
        percentageOfPortfolio: parseFloat(percentageOfPortfolio.toFixed(2)),
        acquiredDate,
        issuer: `Issuer ${Math.floor(Math.random() * 5) + 1}`,
        currency: 'USD',
        notes: `Initial investment, monitoring performance.`,
    };
};

const generateMockSyndicateInvestment = (id: number): SyndicateInvestment => {
    const investmentType = MOCK_INVESTMENT_TYPES[Math.floor(Math.random() * MOCK_INVESTMENT_TYPES.length)].name;
    const closeDate = generateRandomDate(subDays(new Date(), 1095), subDays(new Date(), 90)); // Up to 3 years ago
    const investedAmount = Math.floor(Math.random() * 1000000) + 50000; // $50k - $1M
    const multiple = Math.random() * 3 + 0.5; // 0.5x - 3.5x
    const currentValuation = investedAmount * multiple;
    const totalReturn = currentValuation - investedAmount;
    const irr = (Math.random() - 0.1) * 0.5; // -10% to 40% IRR
    const statusOptions: SyndicateInvestment['status'][] = ['Active', 'Exited', 'Write-off'];
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    const numHoldings = Math.random() > 0.3 ? Math.floor(Math.random() * 3) + 1 : 0; // 0-3 holdings per investment

    return {
        id: `si-${id}`,
        name: `Syndicate Investment ${id}`,
        companyName: `Company ${Math.floor(Math.random() * 50) + 1}`,
        investmentType,
        closeDate,
        investedAmount: parseFloat(investedAmount.toFixed(2)),
        currentValuation: parseFloat(currentValuation.toFixed(2)),
        totalReturn: parseFloat(totalReturn.toFixed(2)),
        irr: parseFloat(irr.toFixed(4)),
        multiple: parseFloat(multiple.toFixed(2)),
        status,
        leadInvestor: `Lead Firm ${Math.floor(Math.random() * 10) + 1}`,
        notes: `Monitoring progress of ${investedAmount.toLocaleString()} investment.`,
        holdings: Array.from({ length: numHoldings }, (_, i) => generateMockPortfolioHolding(i + 1, investmentType)),
        historicalPerformance: ['1M', '3M', '1Y', 'YTD', 'All'].map((period, i) => ({
            period,
            returnPercentage: parseFloat(((Math.random() - 0.1) * 0.3).toFixed(3)), // +/- 15% return
            benchmarkReturnPercentage: parseFloat(((Math.random() - 0.1) * 0.2).toFixed(3)), // +/- 10% benchmark
        })),
    };
};

// --- End Mock Data ---


// --- Utility Functions ---
export const formatCurrency = (value: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
};

export const formatDate = (date: Date | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!date) return 'N/A';
    try {
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const getDaysBetween = (date1: Date, date2: Date): number => {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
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
        }, 3000);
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

// --- Context & State Management ---

interface PortfolioState {
    investments: SyndicateInvestment[];
    selectedInvestmentId: string | null;
    filters: {
        investmentType: string;
        status: string;
        searchTerm: string;
    };
    sort: {
        key: keyof SyndicateInvestment | null;
        direction: 'asc' | 'desc';
    };
    pagination: {
        currentPage: number;
        itemsPerPage: number;
    };
}

type PortfolioAction =
    | { type: 'SET_INVESTMENTS'; payload: SyndicateInvestment[] }
    | { type: 'ADD_INVESTMENT'; payload: SyndicateInvestment }
    | { type: 'UPDATE_INVESTMENT'; payload: SyndicateInvestment }
    | { type: 'DELETE_INVESTMENT'; payload: string }
    | { type: 'SELECT_INVESTMENT'; payload: string | null }
    | { type: 'SET_FILTER'; payload: { key: keyof PortfolioState['filters']; value: string } }
    | { type: 'SET_SORT'; payload: { key: keyof SyndicateInvestment | null; direction: 'asc' | 'desc' } }
    | { type: 'SET_PAGE'; payload: number };

const initialPortfolioState: PortfolioState = {
    investments: Array.from({ length: 50 }, (_, i) => generateMockSyndicateInvestment(i + 1)),
    selectedInvestmentId: null,
    filters: { investmentType: 'All', status: 'All', searchTerm: '' },
    sort: { key: null, direction: 'asc' },
    pagination: { currentPage: 1, itemsPerPage: 10 },
};

export const portfolioReducer = (state: PortfolioState, action: PortfolioAction): PortfolioState => {
    switch (action.type) {
        case 'SET_INVESTMENTS':
            return { ...state, investments: action.payload };
        case 'ADD_INVESTMENT':
            return { ...state, investments: [...state.investments, action.payload] };
        case 'UPDATE_INVESTMENT':
            return {
                ...state,
                investments: state.investments.map(inv => inv.id === action.payload.id ? action.payload : inv),
                selectedInvestmentId: state.selectedInvestmentId === action.payload.id ? action.payload.id : state.selectedInvestmentId,
            };
        case 'DELETE_INVESTMENT':
            return {
                ...state,
                investments: state.investments.filter(inv => inv.id !== action.payload),
                selectedInvestmentId: state.selectedInvestmentId === action.payload ? null : state.selectedInvestmentId,
            };
        case 'SELECT_INVESTMENT':
            return { ...state, selectedInvestmentId: action.payload };
        case 'SET_FILTER':
            return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value }, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_SORT':
            return { ...state, sort: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
        case 'SET_PAGE':
            return { ...state, pagination: { ...state.pagination, currentPage: action.payload } };
        default:
            return state;
    }
};

export const PortfolioContext = React.createContext<{
    state: PortfolioState;
    dispatch: React.Dispatch<PortfolioAction>;
    filteredAndSortedInvestments: SyndicateInvestment[];
    paginatedInvestments: SyndicateInvestment[];
    currentInvestment: SyndicateInvestment | undefined;
    totalPages: number;
    investmentTypes: InvestmentType[];
} | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(portfolioReducer, initialPortfolioState);

    const filteredInvestments = state.investments.filter(inv => {
        const matchesType = state.filters.investmentType === 'All' || inv.investmentType === state.filters.investmentType;
        const matchesStatus = state.filters.status === 'All' || inv.status === state.filters.status;
        const matchesSearch = inv.name.toLowerCase().includes(state.filters.searchTerm.toLowerCase()) ||
                              inv.companyName.toLowerCase().includes(state.filters.searchTerm.toLowerCase()) ||
                              inv.leadInvestor.toLowerCase().includes(state.filters.searchTerm.toLowerCase());
        return matchesType && matchesStatus && matchesSearch;
    });

    const sortedInvestments = [...filteredInvestments].sort((a, b) => {
        if (!state.sort.key) return 0;
        const aValue = (a as any)[state.sort.key];
        const bValue = (b as any)[state.sort.key];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return state.sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        if (state.sort.key === 'closeDate' || state.sort.key === 'acquiredDate') {
             const dateA = aValue instanceof Date ? aValue.getTime() : new Date(aValue).getTime();
             const dateB = bValue instanceof Date ? bValue.getTime() : new Date(bValue).getTime();
             return state.sort.direction === 'asc' ? dateA - dateB : dateB - dateA;
        }
        return 0;
    });

    const totalPages = Math.ceil(sortedInvestments.length / state.pagination.itemsPerPage);
    const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const paginatedInvestments = sortedInvestments.slice(startIndex, startIndex + state.pagination.itemsPerPage);

    const currentInvestment = state.selectedInvestmentId ? state.investments.find(inv => inv.id === state.selectedInvestmentId) : undefined;

    const investmentTypes = MOCK_INVESTMENT_TYPES; // Use mock types

    const value = { state, dispatch, filteredAndSortedInvestments: sortedInvestments, paginatedInvestments, currentInvestment, totalPages, investmentTypes };

    return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
};

export const usePortfolio = () => {
    const context = useContext(PortfolioContext);
    if (context === undefined) {
        throw new Error('usePortfolio must be used within a PortfolioProvider');
    }
    return context;
};


// --- Investment Forms & Modals ---

interface InvestmentFormProps {
    investment?: SyndicateInvestment;
    investmentTypes: InvestmentType[];
    onSave: (investment: SyndicateInvestment) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export const InvestmentForm: React.FC<InvestmentFormProps> = ({ investment, investmentTypes, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<SyndicateInvestment>(
        investment || {
            id: generateUUID(),
            name: '',
            companyName: '',
            investmentType: investmentTypes.length > 0 ? investmentTypes[0].name : '',
            closeDate: new Date(),
            investedAmount: 0,
            currentValuation: 0,
            totalReturn: 0,
            irr: 0,
            multiple: 0,
            status: 'Active',
            leadInvestor: '',
            notes: '',
            holdings: [],
            historicalPerformance: [],
        }
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'investedAmount' || id === 'currentValuation' || id === 'totalReturn' || id === 'irr' || id === 'multiple') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'closeDate') {
            setFormData(prev => ({ ...prev, closeDate: new Date(value) }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleHoldingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const holdingId = name.split('-')[1];
        setFormData(prev => ({
            ...prev,
            holdings: prev.holdings.map(h =>
                h.id === holdingId ? { ...h, [name.split('-')[0]]: parseFloat(value) || 0 } : h
            ),
        }));
    };

    const handleAddHolding = () => {
        const newHolding: PortfolioHolding = {
            id: generateUUID(),
            name: `New Holding ${formData.holdings.length + 1}`,
            tickerSymbol: '',
            investmentType: formData.investmentType,
            quantity: 0,
            averageCostBasis: 0,
            currentMarketValue: 0,
            unrealizedGainLoss: 0,
            percentageOfPortfolio: 0,
            acquiredDate: new Date(),
            issuer: '',
            currency: 'USD',
        };
        setFormData(prev => ({ ...prev, holdings: [...prev.holdings, newHolding] }));
    };

    const handleRemoveHolding = (id: string) => {
        setFormData(prev => ({ ...prev, holdings: prev.holdings.filter(h => h.id !== id) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation
        if (!formData.name || !formData.companyName || !formData.investedAmount || !formData.closeDate) {
             alert("Please fill in Name, Company, Invested Amount, and Close Date.");
            return;
        }
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{investment ? 'Edit Investment' : 'Add New Investment'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Investment Name" id="name" value={formData.name} onChange={handleInputChange} required />
                <Input label="Company Name" id="companyName" value={formData.companyName} onChange={handleInputChange} required />
                <Select
                    label="Investment Type" id="investmentType" value={formData.investmentType} onChange={handleInputChange} required
                    options={investmentTypes.map(type => ({ value: type.name, label: type.name }))}
                />
                <Input label="Lead Investor" id="leadInvestor" value={formData.leadInvestor} onChange={handleInputChange} />
                <Input label="Close Date" id="closeDate" type="date" value={formatDate(formData.closeDate, 'yyyy-MM-dd')} onChange={handleInputChange} required />
                <Input label="Invested Amount" id="investedAmount" type="number" step="1000" value={formData.investedAmount} onChange={handleInputChange} prefix="$" required />
                <Input label="Current Valuation" id="currentValuation" type="number" step="1000" value={formData.currentValuation} onChange={handleInputChange} prefix="$" />
                <Input label="Total Return" id="totalReturn" type="number" step="1000" value={formData.totalReturn} onChange={handleInputChange} prefix="$" />
                <Input label="IRR (%)" id="irr" type="number" step="0.0001" value={(formData.irr * 100).toFixed(2)} onChange={e => setFormData(prev => ({ ...prev, irr: parseFloat(e.target.value) / 100 || 0 }))} suffix="%" />
                <Input label="Multiple (MOIC)" id="multiple" type="number" step="0.01" value={formData.multiple} onChange={handleInputChange} />
                <Select
                    label="Status" id="status" value={formData.status} onChange={handleInputChange} required
                    options={['Active', 'Exited', 'Write-off'].map(s => ({ value: s, label: s }))}
                />
            </div>

            <FormTextArea label="Notes" id="notes" value={formData.notes || ''} onChange={handleInputChange} rows={3} />

            <h5 className="text-lg font-bold text-white mt-6 mb-2">Associated Holdings</h5>
            {formData.holdings.length === 0 ? (
                <p className="text-gray-400 text-sm">No holdings added yet.</p>
            ) : (
                <div className="space-y-3">
                    {formData.holdings.map((holding, index) => (
                        <div key={holding.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <Input label="Holding Name" name={`name-${holding.id}`} value={holding.name} onChange={handleHoldingsChange} />
                            <Input label="Ticker" name={`tickerSymbol-${holding.id}`} value={holding.tickerSymbol || ''} onChange={handleHoldingsChange} />
                            <Input label="Quantity" name={`quantity-${holding.id}`} type="number" value={holding.quantity} onChange={handleHoldingsChange} />
                            <Input label="Avg. Cost Basis" name={`averageCostBasis-${holding.id}`} type="number" value={holding.averageCostBasis} onChange={handleHoldingsChange} prefix="$" />
                            <Input label="Current Market Value" name={`currentMarketValue-${holding.id}`} type="number" value={holding.currentMarketValue} onChange={handleHoldingsChange} prefix="$" />
                            <Input label="Issuer" name={`issuer-${holding.id}`} value={holding.issuer} onChange={handleHoldingsChange} />
                            <div className="col-span-1 md:col-span-3 flex justify-end">
                                <Button onClick={() => handleRemoveHolding(holding.id)} className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Remove</Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <Button onClick={handleAddHolding} className="mt-3 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
                <PlusIcon className="h-5 w-5 mr-2" /> Add Holding
            </Button>

            <div className="flex justify-end space-x-2 pt-4">
                <Button onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Investment'}
                </Button>
            </div>
        </form>
    );
};

export const AddInvestmentModal: React.FC<{ isOpen: boolean; onClose: () => void; investmentTypes: InvestmentType[] }> = ({ isOpen, onClose, investmentTypes }) => {
    const { dispatch } = usePortfolio();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newInvestment: SyndicateInvestment) => {
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            dispatch({ type: 'ADD_INVESTMENT', payload: newInvestment });
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Syndicate Investment" size="xl">
            <InvestmentForm onSave={handleSave} onCancel={onClose} investmentTypes={investmentTypes} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditInvestmentModal: React.FC<{ isOpen: boolean; onClose: () => void; investment: SyndicateInvestment; investmentTypes: InvestmentType[] }> = ({ isOpen, onClose, investment, investmentTypes }) => {
    const { dispatch } = usePortfolio();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedInvestment: SyndicateInvestment) => {
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            dispatch({ type: 'UPDATE_INVESTMENT', payload: updatedInvestment });
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Investment: ${investment.name}`} size="xl">
            <InvestmentForm investment={investment} onSave={handleSave} onCancel={onClose} investmentTypes={investmentTypes} isSubmitting={isSubmitting} />
        </Modal>
    );
};


// --- Investment Detail View Components ---
interface SectionCardProps {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, children, actions, className }) => (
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

export const DataDisplay: React.FC<DataDisplayProps> = ({ label, value, className }) => (
    <div className={`flex flex-col ${className}`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
        <span className="text-sm text-white mt-1">{value}</span>
    </div>
);

export const InvestmentOverviewTab: React.FC<{ investment: SyndicateInvestment; investmentTypes: InvestmentType[] }> = ({ investment, investmentTypes }) => {
    const [isEditing, setIsEditing] = useState(false);
    const { dispatch } = usePortfolio();
    const { showToast } = useToast();

    const handleSaveEdit = (updatedInvestment: SyndicateInvestment) => {
        dispatch({ type: 'UPDATE_INVESTMENT', payload: updatedInvestment });
        showToast('Investment updated successfully!', 'success');
        setIsEditing(false);
    };

    return (
        <SectionCard title="Investment Overview" actions={
            <Button onClick={() => setIsEditing(!isEditing)} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-medium">
                {isEditing ? 'Cancel Edit' : 'Edit Details'}
            </Button>
        }>
            {isEditing ? (
                 <InvestmentForm
                    investment={investment}
                    investmentTypes={investmentTypes}
                    onSave={handleSaveEdit}
                    onCancel={() => setIsEditing(false)}
                 />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <DataDisplay label="Company Name" value={investment.companyName} />
                    <DataDisplay label="Investment Name" value={investment.name} />
                    <DataDisplay label="Investment Type" value={investment.investmentType} />
                    <DataDisplay label="Lead Investor" value={investment.leadInvestor} />
                    <DataDisplay label="Status" value={investment.status} />
                    <DataDisplay label="Close Date" value={formatDate(investment.closeDate)} />
                    <DataDisplay label="Invested Amount" value={formatCurrency(investment.investedAmount)} />
                    <DataDisplay label="Current Valuation" value={formatCurrency(investment.currentValuation)} />
                    <DataDisplay label="Total Return" value={<span className={investment.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}>{formatCurrency(investment.totalReturn)}</span>} />
                    <DataDisplay label="Multiple (MOIC)" value={`${investment.multiple.toFixed(2)}x`} />
                    <DataDisplay label="IRR" value={`${(investment.irr * 100).toFixed(2)}%`} />
                    <div className="col-span-1 sm:col-span-2 lg:col-span-3">
                        <DataDisplay label="Notes" value={investment.notes || 'No notes available.'} />
                    </div>
                </div>
            )}
        </SectionCard>
    );
};

export const InvestmentHoldingsTab: React.FC<{ investment: SyndicateInvestment }> = ({ investment }) => {
    const { dispatch } = usePortfolio();
    const { showToast } = useToast();
    const [editingHoldingId, setEditingHoldingId] = useState<string | null>(null);
    const [holdings, setHoldings] = useState<PortfolioHolding[]>(investment.holdings);

    const handleSaveHolding = (updatedHolding: PortfolioHolding) => {
        setHoldings(prev => prev.map(h => h.id === updatedHolding.id ? updatedHolding : h));
        setEditingHoldingId(null);
        // Update the main investment object
        dispatch({ type: 'UPDATE_INVESTMENT', payload: { ...investment, holdings: [...holdings.map(h => h.id === updatedHolding.id ? updatedHolding : h)] } });
        showToast('Holding updated.', 'success');
    };

    const handleAddHolding = () => {
        const newHolding: PortfolioHolding = {
            id: generateUUID(),
            name: `New Holding ${holdings.length + 1}`,
            investmentType: investment.investmentType,
            quantity: 0,
            averageCostBasis: 0,
            currentMarketValue: 0,
            unrealizedGainLoss: 0,
            percentageOfPortfolio: 0, // Needs calculation based on total portfolio
            acquiredDate: new Date(),
            issuer: '',
            currency: 'USD',
        };
        setHoldings(prev => [...prev, newHolding]);
        setEditingHoldingId(newHolding.id); // Start editing the new holding
    };

    const handleRemoveHolding = (id: string) => {
        if (window.confirm("Are you sure you want to remove this holding?")) {
            setHoldings(prev => prev.filter(h => h.id !== id));
            // Update the main investment object
            dispatch({ type: 'UPDATE_INVESTMENT', payload: { ...investment, holdings: holdings.filter(h => h.id !== id) } });
            showToast('Holding removed.', 'info');
        }
    };

    const handleCancelEdit = () => {
        setEditingHoldingId(null);
        // Revert changes if needed, here we just discard edit mode
    };

    return (
        <SectionCard
            title="Portfolio Holdings"
            actions={
                <Button onClick={handleAddHolding} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                    + Add Holding
                </Button>
            }
        >
            {holdings.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No holdings associated with this investment.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th className="px-4 py-2 text-left">Name</th>
                                <th className="px-4 py-2 text-left">Ticker</th>
                                <th className="px-4 py-2 text-right">Quantity</th>
                                <th className="px-4 py-2 text-right">Avg. Cost</th>
                                <th className="px-4 py-2 text-right">Current Value</th>
                                <th className="px-4 py-2 text-right">Unrealized (G/L)</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {holdings.map(holding => (
                                <React.Fragment key={holding.id}>
                                    {editingHoldingId === holding.id ? (
                                        <tr className="bg-gray-700/50 border-b border-gray-700">
                                            <td className="px-4 py-2">
                                                <Input value={holding.name} onChange={(e) => setHoldings(prev => prev.map(h => h.id === holding.id ? { ...h, name: e.target.value } : h))} />
                                            </td>
                                            <td className="px-4 py-2">
                                                <Input value={holding.tickerSymbol || ''} onChange={(e) => setHoldings(prev => prev.map(h => h.id === holding.id ? { ...h, tickerSymbol: e.target.value } : h))} />
                                            </td>
                                            <td className="px-4 py-2">
                                                <Input type="number" value={holding.quantity} onChange={(e) => setHoldings(prev => prev.map(h => h.id === holding.id ? { ...h, quantity: parseFloat(e.target.value) || 0 } : h))} />
                                            </td>
                                            <td className="px-4 py-2">
                                                <Input type="number" value={holding.averageCostBasis} onChange={(e) => setHoldings(prev => prev.map(h => h.id === holding.id ? { ...h, averageCostBasis: parseFloat(e.target.value) || 0 } : h))} prefix="$" />
                                            </td>
                                            <td className="px-4 py-2">
                                                <Input type="number" value={holding.currentMarketValue} onChange={(e) => setHoldings(prev => prev.map(h => h.id === holding.id ? { ...h, currentMarketValue: parseFloat(e.target.value) || 0 } : h))} prefix="$" />
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <span className={holding.unrealizedGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}>
                                                    {formatCurrency(holding.unrealizedGainLoss)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <div className="flex items-center gap-2">
                                                    <Button onClick={() => handleSaveHolding(holding)} className="text-green-400 hover:text-green-300 p-1 rounded-md hover:bg-gray-700">Save</Button>
                                                    <Button onClick={handleCancelEdit} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700">Cancel</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr key={holding.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-4 py-2 text-white">{holding.name}</td>
                                            <td className="px-4 py-2">{holding.tickerSymbol || 'N/A'}</td>
                                            <td className="px-4 py-2 text-right">{holding.quantity.toLocaleString()}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(holding.averageCostBasis)}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(holding.currentMarketValue)}</td>
                                            <td className={`px-4 py-2 text-right ${holding.unrealizedGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                {formatCurrency(holding.unrealizedGainLoss)}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <div className="flex items-center gap-2 justify-end">
                                                    <Button onClick={() => setEditingHoldingId(holding.id)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700">Edit</Button>
                                                    <Button onClick={() => handleRemoveHolding(holding.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700">Delete</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </SectionCard>
    );
};

export const InvestmentPerformanceTab: React.FC<{ investment: SyndicateInvestment }> = ({ investment }) => {
    const PIE_COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#f97316', '#ef4444', '#a855f7', '#6366f1'];

    const performanceChartData = investment.historicalPerformance.map(perf => ({
        ...perf,
        benchmarkReturnPercentage: perf.benchmarkReturnPercentage * 100, // Scale for display
        returnPercentage: perf.returnPercentage * 100, // Scale for display
    }));

    return (
        <div className="space-y-6">
            <SectionCard title="Performance Metrics">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DataDisplay label="Multiple (MOIC)" value={`${investment.multiple.toFixed(2)}x`} />
                    <DataDisplay label="IRR" value={`${(investment.irr * 100).toFixed(2)}%`} />
                    <DataDisplay label="Total Return" value={<span className={investment.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}>{formatCurrency(investment.totalReturn)}</span>} />
                    <DataDisplay label="Status" value={investment.status} />
                </div>
            </SectionCard>

            <SectionCard title="Historical Performance (vs. Benchmark)">
                {performanceChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={performanceChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                            <XAxis dataKey="period" stroke="#cbd5e0" />
                            <YAxis stroke="#cbd5e0" tickFormatter={(value) => `${value.toFixed(1)}%`} />
                            <Tooltip
                                formatter={(value: number, name: string) => {
                                    if (name === 'benchmarkReturnPercentage') return [`Benchmark: ${value.toFixed(2)}%`];
                                    return [`${name}: ${value.toFixed(2)}%`];
                                }}
                                contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                                labelStyle={{ color: '#a0aec0' }}
                            />
                            <Legend wrapperStyle={{ color: '#a0aec0' }} />
                            <Bar dataKey="returnPercentage" fill="#8b5cf6" name="Your Return" barSize={20} />
                            <Bar dataKey="benchmarkReturnPercentage" fill="#60a5fa" name="Benchmark Return" barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-[250px] text-gray-500">
                        No historical performance data available.
                    </div>
                )}
            </SectionCard>
        </div>
    );
};

export const InvestmentDetailView: React.FC = () => {
    const { currentInvestment, dispatch: portfolioDispatch, investmentTypes } = usePortfolio();
    const [activeTab, setActiveTab] = useState<'overview' | 'holdings' | 'performance'>('overview');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { showToast } = useToast();

    if (!currentInvestment) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                <p>Select an investment from the list to view details.</p>
            </div>
        );
    }

    const handleUpdateInvestment = (updatedInvestment: SyndicateInvestment) => {
        portfolioDispatch({ type: 'UPDATE_INVESTMENT', payload: updatedInvestment });
    };

    const handleDeleteInvestment = (id: string) => {
        if (window.confirm("Are you sure you want to delete this investment?")) {
            portfolioDispatch({ type: 'DELETE_INVESTMENT', payload: id });
            showToast('Investment deleted.', 'info');
            portfolioDispatch({ type: 'SELECT_INVESTMENT', payload: null }); // Deselect after delete
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'holdings', label: 'Holdings' },
        { id: 'performance', label: 'Performance' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <h3 className="text-3xl font-bold text-white tracking-wider">{currentInvestment.companyName}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gray-700 text-white`}>
                        {currentInvestment.investmentType}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${currentInvestment.status === 'Active' ? 'bg-green-600' : currentInvestment.status === 'Exited' ? 'bg-blue-600' : 'bg-red-600'} text-white`}>
                        {currentInvestment.status}
                    </span>
                </div>
                <div className="flex space-x-2">
                    <Button onClick={() => setIsEditModalOpen(true)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Edit</Button>
                    <Button onClick={() => handleDeleteInvestment(currentInvestment.id)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Delete</Button>
                    <Button onClick={() => portfolioDispatch({ type: 'SELECT_INVESTMENT', payload: null })} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Back to List</Button>
                </div>
            </div>

            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    {tabs.map((tab) => (
                        <Button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`${
                                activeTab === tab.id
                                    ? 'border-cyan-500 text-cyan-400'
                                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            {tab.label}
                        </Button>
                    ))}
                </nav>
            </div>

            <div className="mt-6">
                {activeTab === 'overview' && <InvestmentOverviewTab investment={currentInvestment} investmentTypes={investmentTypes} />}
                {activeTab === 'holdings' && <InvestmentHoldingsTab investment={currentInvestment} />}
                {activeTab === 'performance' && <InvestmentPerformanceTab investment={currentInvestment} />}
            </div>

            {isEditModalOpen && (
                <EditInvestmentModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} investment={currentInvestment} investmentTypes={investmentTypes} />
            )}
        </div>
    );
};

// --- Portfolio List View ---
export const PortfolioListView: React.FC = () => {
    const { state, dispatch, paginatedInvestments, totalPages, investmentTypes } = usePortfolio();
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [investmentToEdit, setInvestmentToEdit] = useState<SyndicateInvestment | null>(null);
    const { showToast } = useToast();

    const handleSort = (key: keyof SyndicateInvestment) => {
        const direction = state.sort.key === key && state.sort.direction === 'asc' ? 'desc' : 'asc';
        dispatch({ type: 'SET_SORT', payload: { key, direction } });
    };

    const getSortIndicator = (key: keyof SyndicateInvestment) => {
        if (state.sort.key === key) {
            return state.sort.direction === 'asc' ? ' ▲' : ' ▼';
        }
        return '';
    };

    const handleEdit = (investment: SyndicateInvestment) => {
        setInvestmentToEdit(investment);
        setEditModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm("Are you sure you want to delete this investment?")) {
            dispatch({ type: 'DELETE_INVESTMENT', payload: id });
            showToast('Investment deleted.', 'info');
        }
    };

    return (
        <Card title="Syndicate Portfolio" actions={<Button onClick={() => setAddModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">+ Add Investment</Button>}>
            <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                <FormInput
                    label="Search" id="search" value={state.filters.searchTerm}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'searchTerm', value: e.target.value } })}
                    placeholder="Search by name, company..."
                    className="flex-grow max-w-sm"
                />
                <FormSelect
                    label="Investment Type" id="investmentTypeFilter" value={state.filters.investmentType}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'investmentType', value: e.target.value } })}
                    options={[{ value: 'All', label: 'All Types' }, ...investmentTypes.map(t => ({ value: t.name, label: t.name }))]}
                    className="w-40"
                />
                <FormSelect
                    label="Status" id="statusFilter" value={state.filters.status}
                    onChange={e => dispatch({ type: 'SET_FILTER', payload: { key: 'status', value: e.target.value } })}
                    options={[{ value: 'All', label: 'All Statuses' }, 'Active', 'Exited', 'Write-off'].map(s => ({ value: s, label: s }))}
                    className="w-40"
                />
            </div>
            {paginatedInvestments.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No investments match your criteria.</p>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('name')}>Name {getSortIndicator('name')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('companyName')}>Company {getSortIndicator('companyName')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('investmentType')}>Type {getSortIndicator('investmentType')}</th>
                                    <th className="px-6 py-3 text-right cursor-pointer" onClick={() => handleSort('investedAmount')}>Invested {getSortIndicator('investedAmount')}</th>
                                    <th className="px-6 py-3 text-right cursor-pointer" onClick={() => handleSort('currentValuation')}>Valuation {getSortIndicator('currentValuation')}</th>
                                    <th className="px-6 py-3 text-right cursor-pointer" onClick={() => handleSort('multiple')}>Multiple {getSortIndicator('multiple')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('closeDate')}>Close Date {getSortIndicator('closeDate')}</th>
                                    <th className="px-6 py-3 text-left cursor-pointer" onClick={() => handleSort('status')}>Status {getSortIndicator('status')}</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedInvestments.map(inv => (
                                    <tr key={inv.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-6 py-4 text-white cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{inv.name}</td>
                                        <td className="px-6 py-4 cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{inv.companyName}</td>
                                        <td className="px-6 py-4 cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{inv.investmentType}</td>
                                        <td className="px-6 py-4 text-right cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{formatCurrency(inv.investedAmount)}</td>
                                        <td className="px-6 py-4 text-right cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{formatCurrency(inv.currentValuation)}</td>
                                        <td className="px-6 py-4 text-right cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{inv.multiple.toFixed(2)}x</td>
                                        <td className="px-6 py-4 cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>{formatDate(inv.closeDate)}</td>
                                        <td className="px-6 py-4 cursor-pointer" onClick={() => dispatch({ type: 'SELECT_INVESTMENT', payload: inv.id })}>
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${inv.status === 'Active' ? 'bg-green-600' : inv.status === 'Exited' ? 'bg-blue-600' : 'bg-red-600'} text-white`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center gap-2 justify-end">
                                                <Button onClick={() => handleEdit(inv)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700"><PencilSquareIcon className="h-5 w-5" /></Button>
                                                <Button onClick={() => handleDelete(inv.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700"><TrashIcon className="h-5 w-5" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                        <Button onClick={() => dispatch({ type: 'SET_PAGE', payload: state.pagination.currentPage - 1 })} disabled={state.pagination.currentPage === 1} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">Previous</Button>
                        <span className="text-sm text-gray-300">Page {state.pagination.currentPage} of {totalPages}</span>
                        <Button onClick={() => dispatch({ type: 'SET_PAGE', payload: state.pagination.currentPage + 1 })} disabled={state.pagination.currentPage === totalPages} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">Next</Button>
                    </div>
                </>
            )}
            <AddInvestmentModal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} investmentTypes={investmentTypes} />
            {investmentToEdit && (
                <EditInvestmentModal isOpen={isEditModalOpen} onClose={() => { setEditModalOpen(false); setInvestmentToEdit(null); }} investment={investmentToEdit} investmentTypes={investmentTypes} />
            )}
        </Card>
    );
};

// --- Dashboard Overview ---
export const PortfolioDashboard: React.FC = () => {
    const { state: portfolioState, currentInvestment, investmentTypes } = usePortfolio();

    const totalPortfolioValue = portfolioState.investments.reduce((sum, inv) => sum + inv.currentValuation, 0);
    const totalInvestedAmount = portfolioState.investments.reduce((sum, inv) => sum + inv.investedAmount, 0);
    const overallMultiple = totalInvestedAmount > 0 ? totalPortfolioValue / totalInvestedAmount : 0;
    const activeInvestments = portfolioState.investments.filter(inv => inv.status === 'Active').length;
    const exitedInvestments = portfolioState.investments.filter(inv => inv.status === 'Exited').length;

    const kpiData = [
        { label: "Total Portfolio Value", value: formatCurrency(totalPortfolioValue), icon: CurrencyDollarIcon, color: 'text-cyan-400' },
        { label: "Total Invested", value: formatCurrency(totalInvestedAmount), icon: CurrencyDollarIcon, color: 'text-blue-400' },
        { label: "Overall Multiple (MOIC)", value: `${overallMultiple.toFixed(2)}x`, icon: PuzzlePieceIcon, color: 'text-purple-400' },
        { label: "Active Investments", value: activeInvestments, icon: RocketLaunchIcon, color: 'text-green-400' },
        { label: "Exited Investments", value: exitedInvestments, icon: CheckCircleIcon, color: 'text-emerald-400' },
    ];

    // Performance Summary (aggregate)
    const aggregatePerformance = useMemo(() => {
        const periods = ['1M', '3M', '1Y', 'YTD', 'All'];
        const aggregated: PerformanceMetric[] = periods.map(period => ({
            period,
            returnPercentage: 0,
            benchmarkReturnPercentage: 0,
        }));

        portfolioState.investments.forEach(inv => {
            inv.historicalPerformance.forEach(perf => {
                const metric = aggregated.find(m => m.period === perf.period);
                if (metric) {
                    metric.returnPercentage += perf.returnPercentage;
                    metric.benchmarkReturnPercentage += perf.benchmarkReturnPercentage;
                }
            });
        });

        // Average across investments for each period (simple sum for now, could be weighted)
        const count = portfolioState.investments.length;
        aggregated.forEach(metric => {
            if (count > 0) {
                metric.returnPercentage /= count;
                metric.benchmarkReturnPercentage /= count;
            }
        });
        return aggregated;
    }, [portfolioState.investments]);

    const generateBarChart = (title: string, data: { name: string, value: number, color: string }[]) => (
        <SectionCard title={title}>
            <div className="grid grid-cols-1 gap-4">
                {data.map((item, index) => (
                    <div key={index} className="flex items-center">
                        <span className="text-sm text-gray-300 w-24">{item.name}</span>
                        <div className="flex-1 h-6 rounded-md overflow-hidden bg-gray-700">
                            <div
                                className={`${item.color.replace('text-', 'bg-')} h-full transition-all duration-500 ease-out`}
                                style={{ width: `${Math.min(100, item.value)}%` }}
                            ></div>
                        </div>
                        <span className="ml-2 text-sm text-white">{item.value.toFixed(0)}%</span>
                    </div>
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">Distribution percentages.</p>
        </SectionCard>
    );

    const typeDistribution = portfolioState.investments.reduce((acc, inv) => {
        acc[inv.investmentType] = (acc[inv.investmentType] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const totalInvestments = portfolioState.investments.length;
    const typeChartData = Object.entries(typeDistribution).map(([type, count]) => ({
        name: type,
        value: (count / totalInvestments) * 100,
        color: 'bg-gray-400' // Placeholder color
    }));

    const statusDistribution = portfolioState.investments.reduce((acc, inv) => {
        acc[inv.status] = (acc[inv.status] || 0) + 1;
        return acc;
    }, {} as Record<SyndicateInvestment['status'], number>);

    const statusChartData = Object.entries(statusDistribution).map(([status, count]) => ({
        name: status,
        value: (count / totalInvestments) * 100,
        color: status === 'Active' ? 'bg-green-500' : status === 'Exited' ? 'bg-blue-500' : 'bg-red-500',
    }));

    return (
        <div className="space-y-6">
            <h3 className="text-3xl font-bold text-white tracking-wider">Portfolio Dashboard</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {kpiData.map((kpi, index) => (
                    <Card key={index} className="text-center p-5 bg-gray-800/70">
                        <p className={`text-3xl font-bold flex items-center justify-center gap-2 ${kpi.color}`}>
                            <kpi.icon className="h-8 w-8" />
                            {kpi.value}
                        </p>
                        <p className="text-sm text-gray-400 mt-1">{kpi.label}</p>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SectionCard title="Aggregate Historical Performance">
                    {aggregatePerformance.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={aggregatePerformance} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                                <XAxis dataKey="period" stroke="#cbd5e0" />
                                <YAxis stroke="#cbd5e0" tickFormatter={(value) => `${value.toFixed(1)}%`} />
                                <Tooltip
                                    formatter={(value: number, name: string) => {
                                        if (name === 'benchmarkReturnPercentage') return [`Benchmark: ${value.toFixed(2)}%`];
                                        return [`Your Return: ${value.toFixed(2)}%`];
                                    }}
                                    contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                    labelStyle={{ color: '#a0aec0' }}
                                />
                                <Legend wrapperStyle={{ color: '#a0aec0' }} />
                                <Line type="monotone" dataKey="returnPercentage" stroke="#8b5cf6" name="Your Return" strokeWidth={2} />
                                <Line type="monotone" dataKey="benchmarkReturnPercentage" stroke="#60a5fa" name="Benchmark Return" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[250px] text-gray-500">No performance data available.</div>
                    )}
                </SectionCard>

                <SectionCard title="Investment Type Distribution">
                    {typeChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={typeChartData}
                                    cx="50%" cy="50%" outerRadius={100} fill="#8884d8"
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                                    labelLine={false}
                                >
                                    {typeChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill="#60a5fa" /> // Placeholder color, needs better mapping
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]} contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }} itemStyle={{ color: '#fff' }} labelStyle={{ color: '#a0aec0' }} />
                                <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ color: '#a0aec0' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[250px] text-gray-500">No investment types to display.</div>
                    )}
                </SectionCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <SectionCard title="Investment Status Distribution">
                    {statusChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                             <BarChart data={statusChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                                <XAxis dataKey="name" stroke="#cbd5e0" />
                                <YAxis stroke="#cbd5e0" label={{ value: 'Percentage', angle: -90, position: 'insideLeft', fill: '#cbd5e0' }} />
                                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }} itemStyle={{ color: '#fff' }} labelStyle={{ color: '#a0aec0' }} />
                                <Bar dataKey="value" fill="#8884d8">
                                    {statusChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color.replace('bg-', '#')} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[250px] text-gray-500">No status data available.</div>
                    )}
                </SectionCard>

                <SectionCard title="Top 5 Investments by Valuation">
                    <div className="overflow-y-auto max-h-72">
                        {portfolioState.investments
                            .sort((a, b) => b.currentValuation - a.currentValuation)
                            .slice(0, 5)
                            .map(inv => (
                                <div key={inv.id} className="p-3 bg-gray-800/50 rounded-lg flex justify-between items-center mb-3 last:mb-0 transition-colors hover:bg-gray-700/60 cursor-pointer" onClick={() => { /* Go to detail view */ }}>
                                    <div>
                                        <p className="font-semibold text-white">{inv.companyName}</p>
                                        <p className="text-xs text-gray-400">{inv.name}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-cyan-300">{formatCurrency(inv.currentValuation)}</p>
                                        <p className="text-xs text-gray-400 text-right">{inv.multiple.toFixed(2)}x</p>
                                    </div>
                                </div>
                            ))}
                    </div>
                </SectionCard>
            </div>
        </div>
    );
};

// --- Main Portfolio Dashboard Component ---
const PortfolioDashboardView: React.FC = () => {
    const { state, dispatch, paginatedInvestments, totalPages, investmentTypes } = usePortfolio();
    const [activeSection, setActiveSection] = useState<'dashboard' | 'list' | 'detail'>('dashboard');
    const { showToast, ToastComponent } = useToast();

    // Effect to navigate to detail view if an investment is selected
    useEffect(() => {
        if (state.selectedInvestmentId) {
            setActiveSection('detail');
        } else if (activeSection === 'detail') {
            // If we were in detail view but no investment is selected, go back to list
            setActiveSection('list');
        }
    }, [state.selectedInvestmentId, activeSection]);

    const currentSection = state.selectedInvestmentId ? 'detail' : activeSection;

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Investment Portfolio</h2>
                <div className="flex space-x-3">
                    {/* Placeholder for potential global actions */}
                </div>
            </div>

            <div className="flex-1 overflow-auto">
                <div className="border-b border-gray-700 mb-6">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <Button
                            onClick={() => { setActiveSection('dashboard'); dispatch({ type: 'SELECT_INVESTMENT', payload: null }); }}
                            className={`${currentSection === 'dashboard' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            Dashboard
                        </Button>
                        <Button
                            onClick={() => { setActiveSection('list'); dispatch({ type: 'SELECT_INVESTMENT', payload: null }); }}
                            className={`${currentSection === 'list' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            Portfolio List
                        </Button>
                        {currentSection === 'detail' && state.selectedInvestmentId && (
                            <Button
                                className={`border-cyan-500 text-cyan-400 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                            >
                                Investment Details
                            </Button>
                        )}
                    </nav>
                </div>

                <div className="py-4">
                    {currentSection === 'dashboard' && <PortfolioDashboard />}
                    {currentSection === 'list' && <PortfolioListView />}
                    {currentSection === 'detail' && state.selectedInvestmentId && <InvestmentDetailView />}
                </div>
            </div>
            <ToastComponent />
        </div>
    );
};

// --- Top-level Export Wrapper for Providers ---
const PortfolioDashboardWithProviders: React.FC = () => {
    return (
        <PortfolioProvider>
            <PortfolioDashboardView />
        </PortfolioProvider>
    );
};

export default PortfolioDashboardWithProviders;
