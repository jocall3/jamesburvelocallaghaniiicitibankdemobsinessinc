import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';
import Modal from '../../../Modal'; // Assuming a generic Modal component exists
import Input from '../../../Input'; // Assuming a generic Input component exists
import Select from '../../../Select'; // Assuming a generic Select component exists
import Button from '../../../Button'; // Assuming a generic Button component exists
import { ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon, ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon, TrophyIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { DataContext } from '../../../../context/DataContext'; // Assuming DataContext holds user and potentially other global data
import type { SalesDeal } from '../../../../types'; // Assuming base SalesDeal type exists

// --- Supporting Type Definitions ---

/**
 * Represents a user within the system, potentially an investor or internal user.
 * @typedef {Object} User
 * @property {string} id - Unique identifier for the user.
 * @property {string} name - Full name of the user.
 * @property {string} email - Email address of the user.
 * @property {string} role - Role of the user (e.g., 'Investor', 'Admin', 'Analyst').
 * @property {string} [profileImageUrl] - Optional URL to the user's profile picture.
 */
export type User = {
    id: string;
    name: string;
    email: string;
    role: string;
    profileImageUrl?: string;
};

/**
 * Represents a member invited to or participating in a syndicate.
 * @typedef {Object} SyndicateMember
 * @property {string} userId - The ID of the user.
 * @property {string} role - Role within the syndicate (e.g., 'Lead Investor', 'Member', 'Observer').
 * @property {Date} joinedAt - Timestamp when the member joined.
 * @property {'Invited' | 'Accepted' | 'Rejected' | 'Removed'} status - The status of the invitation/membership.
 * @property {number} [allocatedCapital] - Capital allocated by the member.
 * @property {number} [investedCapital] - Capital actually invested by the member.
 */
export type SyndicateMember = {
    userId: string;
    role: 'Lead Investor' | 'Member' | 'Observer';
    joinedAt: Date;
    status: 'Invited' | 'Accepted' | 'Rejected' | 'Removed';
    allocatedCapital?: number;
    investedCapital?: number;
};

/**
 * Represents an investment made within a syndicate.
 * @typedef {Object} SyndicateInvestment
 * @property {string} id - Unique identifier for the investment.
 * @property {string} dealId - The ID of the associated investment deal.
 * @property {string} investorId - The ID of the user who made the investment.
 * @property {number} amount - The amount invested.
 * @property {Date} timestamp - When the investment was made.
 * @property {string} [notes] - Optional notes about the investment.
 */
export type SyndicateInvestment = {
    id: string;
    dealId: string;
    investorId: string;
    amount: number;
    timestamp: Date;
    notes?: string;
};

/**
 * Represents an investment deal associated with a syndicate.
 * Could be a specific company or fund.
 * @typedef {Object} InvestmentDeal
 * @property {string} id - Unique identifier for the deal.
 * @property {string} name - Name of the company or fund.
 * @property {string} industry - Industry of the company/fund.
 * @property {number} targetRaise - The total amount targeted for this raise.
 * @property {number} currentRaise - The amount raised so far.
 * @property {Date} closeDate - Expected closing date of the investment round.
 * @property {string} [description] - Optional description of the deal.
 * @property {string} [leadInvestorId] - ID of the lead investor for this deal.
 * @property {string} [status] - Status of the deal ('Open', 'Closed', 'Archived').
 */
export type InvestmentDeal = {
    id: string;
    name: string;
    industry: string;
    targetRaise: number;
    currentRaise: number;
    closeDate: Date;
    description?: string;
    leadInvestorId?: string;
    status?: 'Open' | 'Closed' | 'Archived';
};

/**
 * Represents a syndicate for investment pooling.
 * @typedef {Object} Syndicate
 * @property {string} id - Unique identifier for the syndicate.
 * @property {string} name - Name of the syndicate (e.g., "AI Opportunities Fund Q1 2024").
 * @property {string} description - A brief description of the syndicate's focus.
 * @property {string} leadUserId - The ID of the user leading the syndicate.
 * @property {SyndicateMember[]} members - List of members in the syndicate.
 * @property {SyndicateInvestment[]} investments - List of investments made by the syndicate.
 * @property {InvestmentDeal[]} deals - List of potential investment deals the syndicate is considering or has invested in.
 * @property {Date} createdAt - Timestamp when the syndicate was created.
 * @property {string} [status] - Overall status of the syndicate ('Active', 'Pending', 'Closed', 'Archived').
 * @property {number} [totalCommittedCapital] - Sum of allocated capital from all members.
 * @property {number} [totalInvestedCapital] - Sum of invested capital from all members.
 */
export type Syndicate = {
    id: string;
    name: string;
    description: string;
    leadUserId: string;
    members: SyndicateMember[];
    investments: SyndicateInvestment[];
    deals: InvestmentDeal[];
    createdAt: Date;
    status?: 'Active' | 'Pending' | 'Closed' | 'Archived';
    totalCommittedCapital?: number;
    totalInvestedCapital?: number;
};

// --- Mock Data ---

// Mock users (assuming these are available globally or fetched)
const MOCK_USERS: User[] = [
    { id: 'user-1', name: 'Alice Wonderland', email: 'alice@example.com', role: 'Investor', profileImageUrl: 'https://i.pravatar.cc/40?img=1' },
    { id: 'user-2', name: 'Bob The Builder', email: 'bob@example.com', role: 'Lead Investor', profileImageUrl: 'https://i.pravatar.cc/40?img=2' },
    { id: 'user-3', name: 'Charlie Chaplin', email: 'charlie@example.com', role: 'Investor', profileImageUrl: 'https://i.pravatar.cc/40?img=3' },
    { id: 'user-4', name: 'Diana Prince', email: 'diana@example.com', role: 'Admin', profileImageUrl: 'https://i.pravatar.cc/40?img=4' },
    { id: 'user-5', name: 'Ethan Hunt', email: 'ethan@example.com', role: 'Investor', profileImageUrl: 'https://i.pravatar.cc/40?img=5' },
];

const MOCK_INVESTMENT_DEALS: InvestmentDeal[] = [
    { id: 'deal-a1', name: 'Quantum Leap AI', industry: 'Artificial Intelligence', targetRaise: 5000000, currentRaise: 2000000, closeDate: addDays(new Date(), 60), status: 'Open', description: 'Cutting-edge AI research and development firm.' },
    { id: 'deal-b2', name: 'Green Energy Solutions', industry: 'Renewable Energy', targetRaise: 10000000, currentRaise: 8500000, closeDate: addDays(new Date(), 30), status: 'Open', description: 'Developing next-generation solar panel technology.' },
    { id: 'deal-c3', name: 'BioTech Innovations', industry: 'Biotechnology', targetRaise: 7500000, currentRaise: 300000, closeDate: addDays(new Date(), 120), status: 'Open', description: 'Pioneering new treatments for rare diseases.' },
    { id: 'deal-d4', name: 'FinTech Disruptors', industry: 'Financial Technology', targetRaise: 3000000, currentRaise: 3000000, closeDate: subDays(new Date(), 10), status: 'Closed', description: 'Revolutionizing mobile payments.' },
];

const generateMockSyndicate = (index: number): Syndicate => {
    const leadUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
    const members: SyndicateMember[] = [];
    const numMembers = Math.floor(Math.random() * 5) + 1; // 1-5 members + lead

    // Add lead investor
    members.push({
        userId: leadUser.id,
        role: 'Lead Investor',
        joinedAt: subDays(new Date(), Math.floor(Math.random() * 30)),
        status: 'Accepted',
        allocatedCapital: Math.floor(Math.random() * 500000) + 100000,
        investedCapital: 0, // Will be updated later
    });

    // Add other members
    const otherUsers = MOCK_USERS.filter(u => u.id !== leadUser.id);
    for (let i = 0; i < numMembers && i < otherUsers.length; i++) {
        const memberUser = otherUsers[i];
        const status = Math.random() > 0.1 ? 'Accepted' : (Math.random() > 0.5 ? 'Invited' : 'Rejected');
        const allocated = Math.floor(Math.random() * 200000) + 50000;
        members.push({
            userId: memberUser.id,
            role: 'Member',
            joinedAt: subDays(new Date(), Math.floor(Math.random() * 60)),
            status: status,
            allocatedCapital: status === 'Accepted' ? allocated : undefined,
            investedCapital: status === 'Accepted' ? Math.floor(allocated * Math.random() * 0.9) : undefined, // Invested less than allocated
        });
    }

    const syndicateDeals = MOCK_INVESTMENT_DEALS.slice(0, Math.floor(Math.random() * MOCK_INVESTMENT_DEALS.length) + 1);
    const investments: SyndicateInvestment[] = [];
    let totalCommitted = 0;
    let totalInvested = 0;

    members.forEach(member => {
        if (member.status === 'Accepted') {
            totalCommitted += member.allocatedCapital || 0;
            let memberInvested = 0;
            syndicateDeals.forEach(deal => {
                const investedAmount = member.investedCapital ? Math.min(deal.currentRaise, Math.floor(member.investedCapital! * (Math.random() * 0.5 + 0.1))) : 0; // Distribute invested capital among deals
                if (investedAmount > 0) {
                    investments.push({
                        id: `inv-${member.userId}-${deal.id}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                        dealId: deal.id,
                        investorId: member.userId,
                        amount: investedAmount,
                        timestamp: addDays(member.joinedAt, Math.floor(Math.random() * 30)),
                        notes: 'Initial investment',
                    });
                    memberInvested += investedAmount;
                    deal.currentRaise += investedAmount; // Update deal's current raise for mock realism
                }
            });
            member.investedCapital = memberInvested; // Set the final invested capital for the member
            totalInvested += memberInvested;
        }
    });

    return {
        id: `syn-${index + 1}-${Date.now()}`,
        name: `Syndicate ${String.fromCharCode(65 + index)} - ${formatDate(new Date(), 'MMM yyyy')}`,
        description: `Focusing on ${syndicateDeals.length > 0 ? syndicateDeals[0].industry : 'various'} opportunities.`,
        leadUserId: leadUser.id,
        members: members,
        investments: investments,
        deals: syndicateDeals,
        createdAt: subDays(new Date(), Math.floor(Math.random() * 365)),
        status: 'Active',
        totalCommittedCapital: totalCommitted,
        totalInvestedCapital: totalInvested,
    };
};

// Generate some mock syndicates
const MOCK_SYNDICATES: Syndicate[] = Array.from({ length: 5 }, (_, i) => generateMockSyndicate(i));

// Utility function to get user name by ID
const getUserName = (userId: string | undefined): string => {
    const user = MOCK_USERS.find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
};

// Utility function to get user by ID
const getUserById = (userId: string | undefined): User | undefined => {
    return MOCK_USERS.find(u => u.id === userId);
};

// Utility function to format date
const formatDate = (dateInput: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy HH:mm'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

// Utility function to format currency
const formatCurrency = (value: number | undefined): string => {
    if (value === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};


// --- State Management ---

interface SyndicateFormationState {
    syndicates: Syndicate[];
    currentSyndicate: Syndicate | null;
    selectedMemberId: string | null;
    selectedDealId: string | null;
    selectedInvestmentId: string | null;
    isCreatingSyndicate: boolean;
    isEditingSyndicate: boolean;
    isAddingMember: boolean;
    isEditingMember: boolean;
    isAddingDeal: boolean;
    isEditingDeal: boolean;
    isAddingInvestment: boolean;
    isEditingInvestment: boolean;
    filters: {
        status: string;
        searchTerm: string;
    };
}

type SyndicateFormationAction =
    | { type: 'SET_SYNDICATES'; payload: Syndicate[] }
    | { type: 'ADD_SYNDICATE'; payload: Syndicate }
    | { type: 'UPDATE_SYNDICATE'; payload: Syndicate }
    | { type: 'DELETE_SYNDICATE'; payload: string }
    | { type: 'SELECT_SYNDICATE'; payload: Syndicate | null }
    | { type: 'SET_CREATING_SYNDICATE'; payload: boolean }
    | { type: 'SET_EDITING_SYNDICATE'; payload: boolean }
    | { type: 'SET_ADDING_MEMBER'; payload: boolean }
    | { type: 'SET_EDITING_MEMBER'; payload: boolean }
    | { type: 'SET_ADDING_DEAL'; payload: boolean }
    | { type: 'SET_EDITING_DEAL'; payload: boolean }
    | { type: 'SET_ADDING_INVESTMENT'; payload: boolean }
    | { type: 'SET_EDITING_INVESTMENT'; payload: boolean }
    | { type: 'SELECT_MEMBER'; payload: string | null }
    | { type: 'SELECT_DEAL'; payload: string | null }
    | { type: 'SELECT_INVESTMENT'; payload: string | null }
    | { type: 'UPDATE_MEMBER_STATUS'; payload: { syndicateId: string; memberId: string; status: SyndicateMember['status'] } }
    | { type: 'ADD_MEMBER'; payload: { syndicateId: string; member: SyndicateMember } }
    | { type: 'UPDATE_MEMBER'; payload: { syndicateId: string; member: SyndicateMember } }
    | { type: 'REMOVE_MEMBER'; payload: { syndicateId: string; memberId: string } }
    | { type: 'ADD_DEAL'; payload: { syndicateId: string; deal: InvestmentDeal } }
    | { type: 'UPDATE_DEAL'; payload: { syndicateId: string; deal: InvestmentDeal } }
    | { type: 'REMOVE_DEAL'; payload: { syndicateId: string; dealId: string } }
    | { type: 'ADD_INVESTMENT'; payload: { syndicateId: string; investment: SyndicateInvestment } }
    | { type: 'UPDATE_INVESTMENT'; payload: { syndicateId: string; investment: SyndicateInvestment } }
    | { type: 'REMOVE_INVESTMENT'; payload: { syndicateId: string; investmentId: string } }
    | { type: 'SET_FILTER'; payload: { key: keyof SyndicateFormationState['filters']; value: string } };

const initialState: SyndicateFormationState = {
    syndicates: MOCK_SYNDICATES,
    currentSyndicate: null,
    selectedMemberId: null,
    selectedDealId: null,
    selectedInvestmentId: null,
    isCreatingSyndicate: false,
    isEditingSyndicate: false,
    isAddingMember: false,
    isEditingMember: false,
    isAddingDeal: false,
    isEditingDeal: false,
    isAddingInvestment: false,
    isEditingInvestment: false,
    filters: {
        status: 'All',
        searchTerm: '',
    },
};

const syndicateReducer = (state: SyndicateFormationState, action: SyndicateFormationAction): SyndicateFormationState => {
    switch (action.type) {
        case 'SET_SYNDICATES':
            return { ...state, syndicates: action.payload };
        case 'ADD_SYNDICATE':
            return { ...state, syndicates: [...state.syndicates, action.payload] };
        case 'UPDATE_SYNDICATE':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.id ? action.payload : s),
                currentSyndicate: state.currentSyndicate?.id === action.payload.id ? action.payload : state.currentSyndicate, // Update current if it's the one being edited
            };
        case 'DELETE_SYNDICATE':
            return {
                ...state,
                syndicates: state.syndicates.filter(s => s.id !== action.payload),
                currentSyndicate: state.currentSyndicate?.id === action.payload ? null : state.currentSyndicate,
            };
        case 'SELECT_SYNDICATE':
            return { ...state, currentSyndicate: action.payload, selectedMemberId: null, selectedDealId: null, selectedInvestmentId: null };
        case 'SET_CREATING_SYNDICATE':
            return { ...state, isCreatingSyndicate: action.payload };
        case 'SET_EDITING_SYNDICATE':
            return { ...state, isEditingSyndicate: action.payload };
        case 'SET_ADDING_MEMBER':
            return { ...state, isAddingMember: action.payload };
        case 'SET_EDITING_MEMBER':
            return { ...state, isEditingMember: action.payload };
        case 'SET_ADDING_DEAL':
            return { ...state, isAddingDeal: action.payload };
        case 'SET_EDITING_DEAL':
            return { ...state, isEditingDeal: action.payload };
        case 'SET_ADDING_INVESTMENT':
            return { ...state, isAddingInvestment: action.payload };
        case 'SET_EDITING_INVESTMENT':
            return { ...state, isEditingInvestment: action.payload };
        case 'SELECT_MEMBER':
            return { ...state, selectedMemberId: action.payload };
        case 'SELECT_DEAL':
            return { ...state, selectedDealId: action.payload };
        case 'SELECT_INVESTMENT':
            return { ...state, selectedInvestmentId: action.payload };
        case 'UPDATE_MEMBER_STATUS':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? {
                        ...s,
                        members: s.members.map(m => m.userId === action.payload.memberId ? { ...m, status: action.payload.status } : m)
                    } : s)
            };
        case 'ADD_MEMBER':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, members: [...s.members, action.payload.member] } : s)
            };
        case 'UPDATE_MEMBER':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, members: s.members.map(m => m.userId === action.payload.member.userId ? action.payload.member : m) } : s),
                 selectedMemberId: state.selectedMemberId === action.payload.member.userId ? action.payload.member.userId : state.selectedMemberId, // Ensure selected is updated
            };
        case 'REMOVE_MEMBER':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, members: s.members.filter(m => m.userId !== action.payload.memberId) } : s),
                selectedMemberId: state.selectedMemberId === action.payload.memberId ? null : state.selectedMemberId,
            };
        case 'ADD_DEAL':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, deals: [...s.deals, action.payload.deal] } : s)
            };
        case 'UPDATE_DEAL':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, deals: s.deals.map(d => d.id === action.payload.deal.id ? action.payload.deal : d) } : s),
                selectedDealId: state.selectedDealId === action.payload.deal.id ? action.payload.deal.id : state.selectedDealId,
            };
        case 'REMOVE_DEAL':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, deals: s.deals.filter(d => d.id !== action.payload.dealId) } : s),
                selectedDealId: state.selectedDealId === action.payload.dealId ? null : state.selectedDealId,
            };
        case 'ADD_INVESTMENT':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, investments: [...s.investments, action.payload.investment] } : s)
            };
        case 'UPDATE_INVESTMENT':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, investments: s.investments.map(inv => inv.id === action.payload.investment.id ? action.payload.investment : inv) } : s),
                selectedInvestmentId: state.selectedInvestmentId === action.payload.investment.id ? action.payload.investment.id : state.selectedInvestmentId,
            };
        case 'REMOVE_INVESTMENT':
            return {
                ...state,
                syndicates: state.syndicates.map(s => s.id === action.payload.syndicateId
                    ? { ...s, investments: s.investments.filter(inv => inv.id !== action.payload.investmentId) } : s),
                selectedInvestmentId: state.selectedInvestmentId === action.payload.investmentId ? null : state.selectedInvestmentId,
            };
        case 'SET_FILTER':
             return { ...state, filters: { ...state.filters, [action.payload.key]: action.payload.value } };
        default:
            return state;
    }
};

const SyndicateContext = React.createContext<
    { state: SyndicateFormationState; dispatch: React.Dispatch<SyndicateFormationAction> } | undefined
>(undefined);

const SyndicateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(syndicateReducer, initialState);

    const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);

    return <SyndicateContext.Provider value={value}>{children}</SyndicateContext.Provider>;
};

const useSyndicates = () => {
    const context = useContext(SyndicateContext);
    if (context === undefined) {
        throw new Error('useSyndicates must be used within a SyndicateProvider');
    }
    return context;
};

// --- Helper Components ---

const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

/** Formats a date, returning 'N/A' if invalid or empty */
const formatNullableDate = (dateInput: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        // Check if date is valid after parsing
        if (isNaN(date.getTime())) return 'Invalid Date';
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

const getSyndicateStatusColor = (status: Syndicate['status']): string => {
    switch (status) {
        case 'Active': return 'bg-green-500';
        case 'Pending': return 'bg-yellow-500';
        case 'Closed': return 'bg-gray-500';
        case 'Archived': return 'bg-purple-500';
        default: return 'bg-gray-400';
    }
};

const getMemberStatusColor = (status: SyndicateMember['status']): string => {
    switch (status) {
        case 'Accepted': return 'bg-green-500';
        case 'Invited': return 'bg-blue-500';
        case 'Rejected': return 'bg-red-500';
        case 'Removed': return 'bg-gray-500';
        default: return 'bg-gray-400';
    }
};

const getDealStatusColor = (status: InvestmentDeal['status']): string => {
    switch (status) {
        case 'Open': return 'bg-blue-500';
        case 'Closed': return 'bg-green-500';
        case 'Archived': return 'bg-gray-500';
        default: return 'bg-gray-400';
    }
};

// --- Modal Components ---

interface SyndicateFormProps {
    syndicate?: Syndicate;
    users: User[];
    onSubmit: (syndicateData: Syndicate) => void;
    onCancel: () => void;
    isSubmitting: boolean;
}

const SyndicateForm: React.FC<SyndicateFormProps> = ({ syndicate, users, onSubmit, onCancel, isSubmitting }) => {
    const [syndicateName, setSyndicateName] = useState(syndicate?.name || '');
    const [description, setDescription] = useState(syndicate?.description || '');
    const [leadUserId, setLeadUserId] = useState(syndicate?.leadUserId || (users.length > 0 ? users[0].id : ''));
    const [status, setStatus] = useState<'Active' | 'Pending' | 'Closed' | 'Archived'>(syndicate?.status || 'Pending');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            ...syndicate!, // Use existing or create new structure
            id: syndicate?.id || `syn-${generateUUID()}`,
            name: syndicateName,
            description,
            leadUserId,
            status,
            createdAt: syndicate?.createdAt || new Date(),
            members: syndicate?.members || [],
            investments: syndicate?.investments || [],
            deals: syndicate?.deals || [],
            totalCommittedCapital: syndicate?.totalCommittedCapital || 0,
            totalInvestedCapital: syndicate?.totalInvestedCapital || 0,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Syndicate Name" value={syndicateName} onChange={(e) => setSyndicateName(e.target.value)} required />
            <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Select label="Lead Investor" value={leadUserId} onChange={(e) => setLeadUserId(e.target.value)} options={users.map(u => ({ value: u.id, label: `${u.name} (${u.email})` }))} required />
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as Syndicate['status'])} options={[
                { value: 'Pending', label: 'Pending' },
                { value: 'Active', label: 'Active' },
                { value: 'Closed', label: 'Closed' },
                { value: 'Archived', label: 'Archived' },
            ]} />

            <div className="flex justify-end gap-2 pt-4">
                <Button onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : (syndicate ? 'Update Syndicate' : 'Create Syndicate')}
                </Button>
            </div>
        </form>
    );
};

interface MemberFormProps {
    member?: SyndicateMember;
    users: User[];
    onSubmit: (memberData: SyndicateMember) => void;
    onCancel: () => void;
    isSubmitting: boolean;
}

const MemberForm: React.FC<MemberFormProps> = ({ member, users, onSubmit, onCancel, isSubmitting }) => {
    const initialMember = member || {
        userId: users.length > 0 ? users[0].id : '',
        role: 'Member',
        joinedAt: new Date(),
        status: 'Invited',
        allocatedCapital: 0,
        investedCapital: 0,
    };

    const [userId, setUserId] = useState(initialMember.userId);
    const [role, setRole] = useState<'Lead Investor' | 'Member' | 'Observer'>(initialMember.role);
    const [status, setStatus] = useState<'Invited' | 'Accepted' | 'Rejected' | 'Removed'>(initialMember.status);
    const [allocatedCapital, setAllocatedCapital] = useState(initialMember.allocatedCapital || 0);
    const [investedCapital, setInvestedCapital] = useState(initialMember.investedCapital || 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            userId,
            role,
            joinedAt: member?.joinedAt || new Date(), // Keep original join date if editing
            status,
            allocatedCapital: allocatedCapital,
            investedCapital: investedCapital,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="User" value={userId} onChange={(e) => setUserId(e.target.value)} options={users.map(u => ({ value: u.id, label: `${u.name} (${u.email})` }))} required />
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as any)} options={[
                { value: 'Lead Investor', label: 'Lead Investor' },
                { value: 'Member', label: 'Member' },
                { value: 'Observer', label: 'Observer' },
            ]} required />
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as any)} options={[
                { value: 'Invited', label: 'Invited' },
                { value: 'Accepted', label: 'Accepted' },
                { value: 'Rejected', label: 'Rejected' },
                { value: 'Removed', label: 'Removed' },
            ]} required />
            <Input label="Allocated Capital" type="number" value={allocatedCapital} onChange={(e) => setAllocatedCapital(parseFloat(e.target.value) || 0)} />
            <Input label="Invested Capital" type="number" value={investedCapital} onChange={(e) => setInvestedCapital(parseFloat(e.target.value) || 0)} />

            <div className="flex justify-end gap-2 pt-4">
                <Button onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : (member ? 'Update Member' : 'Add Member')}
                </Button>
            </div>
        </form>
    );
};

interface DealFormProps {
    deal?: InvestmentDeal;
    syndicateId: string;
    onSubmit: (dealData: InvestmentDeal) => void;
    onCancel: () => void;
    isSubmitting: boolean;
}

const DealForm: React.FC<DealFormProps> = ({ deal, syndicateId, onSubmit, onCancel, isSubmitting }) => {
    const [name, setName] = useState(deal?.name || '');
    const [industry, setIndustry] = useState(deal?.industry || '');
    const [targetRaise, setTargetRaise] = useState(deal?.targetRaise || 0);
    const [currentRaise, setCurrentRaise] = useState(deal?.currentRaise || 0);
    const [closeDate, setCloseDate] = useState<Date | null>(deal?.closeDate || null);
    const [description, setDescription] = useState(deal?.description || '');
    const [status, setStatus] = useState<'Open' | 'Closed' | 'Archived'>(deal?.status || 'Open');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !targetRaise || !closeDate) {
             alert("Please fill in Name, Target Raise, and Close Date."); // Basic validation
             return;
        }
        onSubmit({
            id: deal?.id || `deal-${generateUUID()}`,
            name,
            industry,
            targetRaise,
            currentRaise,
            closeDate: closeDate!,
            description,
            status
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Deal Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
            <Input label="Target Raise" type="number" value={targetRaise} onChange={(e) => setTargetRaise(parseFloat(e.target.value) || 0)} required />
            <Input label="Current Raise" type="number" value={currentRaise} onChange={(e) => setCurrentRaise(parseFloat(e.target.value) || 0)} />
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Close Date</label>
                <DatePicker
                    selected={closeDate}
                    onChange={(date: Date | null) => setCloseDate(date)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                    dateFormat="MMM dd, yyyy"
                    required
                />
            </div>
            <Input label="Status" value={status} onChange={(e) => setStatus(e.target.value as any)} required />
            <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

            <div className="flex justify-end gap-2 pt-4">
                <Button onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : (deal ? 'Update Deal' : 'Add Deal')}
                </Button>
            </div>
        </form>
    );
};

interface InvestmentFormProps {
    investment?: SyndicateInvestment;
    syndicateId: string;
    dealOptions: { value: string; label: string }[];
    memberOptions: { value: string; label: string }[];
    onSubmit: (investmentData: SyndicateInvestment) => void;
    onCancel: () => void;
    isSubmitting: boolean;
}

const InvestmentForm: React.FC<InvestmentFormProps> = ({ investment, syndicateId, dealOptions, memberOptions, onSubmit, onCancel, isSubmitting }) => {
    const initialInvestment = investment || {
        id: `inv-${generateUUID()}`,
        dealId: dealOptions.length > 0 ? dealOptions[0].value : '',
        investorId: memberOptions.length > 0 ? memberOptions[0].value : '',
        amount: 0,
        timestamp: new Date(),
        notes: '',
    };

    const [dealId, setDealId] = useState(initialInvestment.dealId);
    const [investorId, setInvestorId] = useState(initialInvestment.investorId);
    const [amount, setAmount] = useState(initialInvestment.amount);
    const [timestamp, setTimestamp] = useState<Date | null>(initialInvestment.timestamp instanceof Date && !isNaN(initialInvestment.timestamp.getTime()) ? initialInvestment.timestamp : new Date());
    const [notes, setNotes] = useState(initialInvestment.notes || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!dealId || !investorId || !timestamp || amount <= 0) {
            alert("Please fill in all required fields and ensure amount is positive.");
            return;
        }
        onSubmit({
            id: investment?.id || `inv-${generateUUID()}`,
            dealId,
            investorId,
            amount,
            timestamp: timestamp!,
            notes,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Deal" value={dealId} onChange={(e) => setDealId(e.target.value)} options={dealOptions} required />
            <Select label="Investor" value={investorId} onChange={(e) => setInvestorId(e.target.value)} options={memberOptions} required />
            <Input label="Amount" type="number" value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} required min="1" />
             <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Investment Date</label>
                <DatePicker
                    selected={timestamp}
                    onChange={(date: Date | null) => setTimestamp(date)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                    dateFormat="MMM dd, yyyy"
                    required
                />
            </div>
            <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />

            <div className="flex justify-end gap-2 pt-4">
                <Button onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : (investment ? 'Update Investment' : 'Add Investment')}
                </Button>
            </div>
        </form>
    );
};


// --- Main Syndicate Formation Modal ---

export const SyndicateFormationModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    syndicate?: Syndicate; // If editing
    users: User[];
    initialDeals?: InvestmentDeal[]; // Pre-load deals if needed
}> = ({ isOpen, onClose, syndicate, users, initialDeals = [] }) => {
    const { state, dispatch } = useSyndicates();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isEditing = !!syndicate;
    const modalTitle = isEditing ? `Edit Syndicate: ${syndicate.name}` : 'Create New Syndicate';

    // State for managing syndicate details
    const [syndicateDetails, setSyndicateDetails] = useState<Syndicate>(syndicate || {
        id: '', name: '', description: '', leadUserId: users.length > 0 ? users[0].id : '', members: [],
        investments: [], deals: initialDeals, createdAt: new Date(), status: 'Pending',
        totalCommittedCapital: 0, totalInvestedCapital: 0
    });

    // State for managing members, deals, investments within the modal
    const [members, setMembers] = useState<SyndicateMember[]>(syndicate?.members || []);
    const [deals, setDeals] = useState<InvestmentDeal[]>(syndicate?.deals || initialDeals);
    const [investments, setInvestments] = useState<SyndicateInvestment[]>(syndicate?.investments || []);

    // Modal states for forms
    const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<SyndicateMember | null>(null);
    const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
    const [editingDeal, setEditingDeal] = useState<InvestmentDeal | null>(null);
    const [isAddInvestmentModalOpen, setIsAddInvestmentModalOpen] = useState(false);
    const [editingInvestment, setEditingInvestment] = useState<SyndicateInvestment | null>(null);

    const leadUserOptions = users.map(u => ({ value: u.id, label: `${u.name} (${u.email})` }));
    const memberOptions = members.map(m => ({ value: m.userId, label: getUserName(m.userId) }));
    const dealOptions = deals.map(d => ({ value: d.id, label: d.name }));

    const handleSyndicateSubmit = useCallback(async (data: Syndicate) => {
        setIsSubmitting(true);
        // Combine syndicate details with current members, deals, and investments
        const finalSyndicate: Syndicate = {
            ...data,
            members: members,
            deals: deals,
            investments: investments,
            // Calculate totals (can be done here or in reducer)
            totalCommittedCapital: members.reduce((sum, m) => sum + (m.allocatedCapital || 0), 0),
            totalInvestedCapital: members.reduce((sum, m) => sum + (m.investedCapital || 0), 0),
        };

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));

        if (isEditing) {
            dispatch({ type: 'UPDATE_SYNDICATE', payload: finalSyndicate });
        } else {
            dispatch({ type: 'ADD_SYNDICATE', payload: finalSyndicate });
        }
        setIsSubmitting(false);
        onClose();
    }, [isEditing, members, deals, investments, dispatch, onClose]);

    // Member handlers
    const handleAddMember = useCallback((newMember: SyndicateMember) => {
        setMembers(prev => [...prev, newMember]);
        setIsAddMemberModalOpen(false);
    }, []);

    const handleUpdateMember = useCallback((updatedMember: SyndicateMember) => {
        setMembers(prev => prev.map(m => m.userId === updatedMember.userId ? updatedMember : m));
        setEditingMember(null);
        setIsAddMemberModalOpen(false); // Close modal after update
    }, []);

    const handleEditMemberClick = useCallback((member: SyndicateMember) => {
        setEditingMember(member);
        setIsAddMemberModalOpen(true);
    }, []);

    const handleDeleteMember = useCallback((userId: string) => {
        if (window.confirm("Are you sure you want to remove this member?")) {
            setMembers(prev => prev.filter(m => m.userId !== userId));
            // Also remove associated investments if the member is removed
            setInvestments(prev => prev.filter(inv => inv.investorId !== userId));
        }
    }, []);

    // Deal handlers
    const handleAddDeal = useCallback((newDeal: InvestmentDeal) => {
        setDeals(prev => [...prev, newDeal]);
        setIsAddDealModalOpen(false);
    }, []);

    const handleUpdateDeal = useCallback((updatedDeal: InvestmentDeal) => {
        setDeals(prev => prev.map(d => d.id === updatedDeal.id ? updatedDeal : d));
        setEditingDeal(null);
        setIsAddDealModalOpen(false);
    }, []);

    const handleEditDealClick = useCallback((deal: InvestmentDeal) => {
        setEditingDeal(deal);
        setIsAddDealModalOpen(true);
    }, []);

    const handleDeleteDeal = useCallback((dealId: string) => {
        if (window.confirm("Are you sure you want to remove this deal? Associated investments will also be removed.")) {
            setDeals(prev => prev.filter(d => d.id !== dealId));
            setInvestments(prev => prev.filter(inv => inv.dealId !== dealId));
        }
    }, []);

    // Investment handlers
    const handleAddInvestment = useCallback((newInvestment: SyndicateInvestment) => {
        setInvestments(prev => [...prev, newInvestment]);
        setIsAddInvestmentModalOpen(false);
    }, []);

    const handleUpdateInvestment = useCallback((updatedInvestment: SyndicateInvestment) => {
        setInvestments(prev => prev.map(inv => inv.id === updatedInvestment.id ? updatedInvestment : inv));
        setEditingInvestment(null);
        setIsAddInvestmentModalOpen(false);
    }, []);

    const handleEditInvestmentClick = useCallback((investment: SyndicateInvestment) => {
        setEditingInvestment(investment);
        setIsAddInvestmentModalOpen(true);
    }, []);

    const handleDeleteInvestment = useCallback((investmentId: string) => {
        if (window.confirm("Are you sure you want to remove this investment record?")) {
            setInvestments(prev => prev.filter(inv => inv.id !== investmentId));
        }
    }, []);

    // Initial state setup if editing
    useEffect(() => {
        if (syndicate) {
            setSyndicateDetails(syndicate);
            setMembers(syndicate.members);
            setDeals(syndicate.deals);
            setInvestments(syndicate.investments);
        } else {
            // Reset to defaults if not editing
            setSyndicateDetails({
                id: '', name: '', description: '', leadUserId: users.length > 0 ? users[0].id : '', members: [],
                investments: [], deals: [], createdAt: new Date(), status: 'Pending',
                totalCommittedCapital: 0, totalInvestedCapital: 0
            });
            setMembers([]);
            setDeals([]);
            setInvestments([]);
        }
    }, [syndicate, users, initialDeals]);


    return (
        <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} size="2xl">
            <SyndicateForm
                syndicate={syndicateDetails}
                users={users}
                onSubmit={handleSyndicateSubmit}
                onCancel={onClose}
                isSubmitting={isSubmitting}
            />

            {/* Sub-sections for managing members, deals, investments */}
            <div className="mt-8 border-t border-gray-700 pt-6 space-y-6">
                {/* Members Section */}
                <SectionCard
                    title="Syndicate Members"
                    actions={
                        <Button onClick={() => { setEditingMember(null); setIsAddMemberModalOpen(true); }} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                            + Add Member
                        </Button>
                    }
                >
                    {members.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">No members added yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th className="px-4 py-2 text-left">User</th>
                                        <th className="px-4 py-2 text-left">Role</th>
                                        <th className="px-4 py-2 text-left">Status</th>
                                        <th className="px-4 py-2 text-right">Allocated</th>
                                        <th className="px-4 py-2 text-right">Invested</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.map(member => {
                                        const user = getUserById(member.userId);
                                        return (
                                            <tr key={member.userId} className="border-b border-gray-700 hover:bg-gray-700/50">
                                                <td className="px-4 py-2 text-white flex items-center">
                                                    {user?.profileImageUrl && <img src={user.profileImageUrl} alt={user.name} className="w-8 h-8 rounded-full mr-2 object-cover" />}
                                                    {user?.name || getUserName(member.userId)}
                                                </td>
                                                <td className="px-4 py-2">{member.role}</td>
                                                <td className="px-4 py-2">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getMemberStatusColor(member.status)}`}>
                                                        {member.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2 text-right">{formatCurrency(member.allocatedCapital)}</td>
                                                <td className="px-4 py-2 text-right">{formatCurrency(member.investedCapital)}</td>
                                                <td className="px-4 py-2 text-right">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <Button onClick={() => handleEditMemberClick(member)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit Member"><PencilSquareIcon className="h-5 w-5" /></Button>
                                                        <Button onClick={() => handleDeleteMember(member.userId)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Remove Member"><TrashIcon className="h-5 w-5" /></Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>

                {/* Deals Section */}
                <SectionCard
                    title="Investment Deals"
                    actions={
                        <Button onClick={() => { setEditingDeal(null); setIsAddDealModalOpen(true); }} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                            + Add Deal
                        </Button>
                    }
                >
                    {deals.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">No deals added yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                             <table className="min-w-full text-sm">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Deal Name</th>
                                        <th className="px-4 py-2 text-left">Industry</th>
                                        <th className="px-4 py-2 text-right">Target Raise</th>
                                        <th className="px-4 py-2 text-right">Current Raise</th>
                                        <th className="px-4 py-2 text-left">Close Date</th>
                                        <th className="px-4 py-2 text-left">Status</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {deals.map(deal => (
                                        <tr key={deal.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-4 py-2 text-white">{deal.name}</td>
                                            <td className="px-4 py-2">{deal.industry}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(deal.targetRaise)}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(deal.currentRaise)}</td>
                                            <td className="px-4 py-2">{formatNullableDate(deal.closeDate)}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getDealStatusColor(deal.status)}`}>
                                                    {deal.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                 <div className="flex items-center justify-end space-x-2">
                                                    <Button onClick={() => handleEditDealClick(deal)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit Deal"><PencilSquareIcon className="h-5 w-5" /></Button>
                                                    <Button onClick={() => handleDeleteDeal(deal.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Remove Deal"><TrashIcon className="h-5 w-5" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>

                 {/* Investments Section */}
                <SectionCard
                    title="Syndicate Investments"
                    actions={
                        <Button onClick={() => { setEditingInvestment(null); setIsAddInvestmentModalOpen(true); }} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                            + Add Investment
                        </Button>
                    }
                >
                    {investments.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">No investments made yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                             <table className="min-w-full text-sm">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Deal</th>
                                        <th className="px-4 py-2 text-left">Investor</th>
                                        <th className="px-4 py-2 text-right">Amount</th>
                                        <th className="px-4 py-2 text-left">Date</th>
                                        <th className="px-4 py-2 text-left">Notes</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {investments.map(investment => (
                                        <tr key={investment.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-4 py-2 text-white">{dealOptions.find(d => d.value === investment.dealId)?.label || 'Unknown Deal'}</td>
                                            <td className="px-4 py-2">{memberOptions.find(m => m.value === investment.investorId)?.label || 'Unknown Investor'}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(investment.amount)}</td>
                                            <td className="px-4 py-2">{formatNullableDate(investment.timestamp)}</td>
                                            <td className="px-4 py-2">{investment.notes || '-'}</td>
                                            <td className="px-4 py-2 text-right">
                                                 <div className="flex items-center justify-end space-x-2">
                                                    <Button onClick={() => { setEditingInvestment(investment); setIsAddInvestmentModalOpen(true); }} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit Investment"><PencilSquareIcon className="h-5 w-5" /></Button>
                                                    <Button onClick={() => handleDeleteInvestment(investment.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Remove Investment"><TrashIcon className="h-5 w-5" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>
            </div>

            {/* Modals for Add/Edit */}
            <Modal isOpen={isAddMemberModalOpen} onClose={() => { setIsAddMemberModalOpen(false); setEditingMember(null); }} title={editingMember ? 'Edit Member' : 'Add Syndicate Member'} size="md">
                <MemberForm
                    member={editingMember || undefined}
                    users={users}
                    onSubmit={editingMember ? handleUpdateMember : handleAddMember}
                    onCancel={() => { setIsAddMemberModalOpen(false); setEditingMember(null); }}
                    isSubmitting={isSubmitting}
                />
            </Modal>

             <Modal isOpen={isAddDealModalOpen} onClose={() => { setIsAddDealModalOpen(false); setEditingDeal(null); }} title={editingDeal ? 'Edit Deal' : 'Add Investment Deal'} size="lg">
                <DealForm
                    deal={editingDeal || undefined}
                    syndicateId={syndicateDetails.id}
                    onSubmit={editingDeal ? handleUpdateDeal : handleAddDeal}
                    onCancel={() => { setIsAddDealModalOpen(false); setEditingDeal(null); }}
                    isSubmitting={isSubmitting}
                />
            </Modal>

            <Modal isOpen={isAddInvestmentModalOpen} onClose={() => { setIsAddInvestmentModalOpen(false); setEditingInvestment(null); }} title={editingInvestment ? 'Edit Investment' : 'Add Investment'} size="md">
                <InvestmentForm
                    investment={editingInvestment || undefined}
                    syndicateId={syndicateDetails.id}
                    dealOptions={dealOptions}
                    memberOptions={memberOptions}
                    onSubmit={editingInvestment ? handleUpdateInvestment : handleAddInvestment}
                    onCancel={() => { setIsAddInvestmentModalOpen(false); setEditingInvestment(null); }}
                    isSubmitting={isSubmitting}
                />
            </Modal>

        </Modal>
    );
};

// --- Main Syndicate Management View ---

const SyndicateManagementView: React.FC = () => {
    const { state, dispatch } = useSyndicates();
    const { salesDeals } = useContext(DataContext) || { salesDeals: [] }; // Assuming DataContext might hold relevant data
    const [isCreateSyndicateModalOpen, setIsCreateSyndicateModalOpen] = useState(false);
    const [editingSyndicate, setEditingSyndicate] = useState<Syndicate | null>(null);
    const [syndicateToDelete, setSyndicateToDelete] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredSyndicates = useMemo(() => {
        let filtered = state.syndicates;
        if (filterStatus !== 'All') {
            filtered = filtered.filter(s => s.status === filterStatus);
        }
        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(s =>
                s.name.toLowerCase().includes(lowerSearchTerm) ||
                s.description.toLowerCase().includes(lowerSearchTerm) ||
                s.members.some(m => getUserName(m.userId).toLowerCase().includes(lowerSearchTerm))
            );
        }
        return filtered;
    }, [state.syndicates, filterStatus, searchTerm]);

    const handleCreateSyndicate = useCallback((newSyndicate: Syndicate) => {
        dispatch({ type: 'ADD_SYNDICATE', payload: newSyndicate });
        setIsCreateSyndicateModalOpen(false);
    }, [dispatch]);

    const handleUpdateSyndicate = useCallback((updatedSyndicate: Syndicate) => {
        dispatch({ type: 'UPDATE_SYNDICATE', payload: updatedSyndicate });
        setEditingSyndicate(null);
        setIsCreateSyndicateModalOpen(false); // Close edit modal
    }, [dispatch]);

    const handleDeleteSyndicate = useCallback((syndicateId: string) => {
        setSyndicateToDelete(syndicateId);
        // Assuming confirmation modal is handled elsewhere or inline for simplicity
        setTimeout(() => { // Simulate confirmation
            if (syndicateToDelete === syndicateId) {
                dispatch({ type: 'DELETE_SYNDICATE', payload: syndicateId });
                setSyndicateToDelete(null);
            }
        }, 100);
    }, [dispatch, syndicateToDelete]);

    const openEditModal = (syndicate: Syndicate) => {
        setEditingSyndicate(syndicate);
        setIsCreateSyndicateModalOpen(true);
    };

    return (
        <div className="p-6 bg-gray-900 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Syndicate Management</h2>
                <Button onClick={() => { setEditingSyndicate(null); setIsCreateSyndicateModalOpen(true); }} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
                    <PlusIcon className="h-5 w-5 mr-2" /> Create New Syndicate
                </Button>
            </div>

            <Card title="Syndicate List" className="bg-gray-800/70">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <FormSelect
                            label="Status" id="syndicateStatusFilter" value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                            options={[{value: 'All', label: 'All Statuses'}, 'Pending', 'Active', 'Closed', 'Archived'].map(s => ({value: s, label: s}))}
                            className="w-40"
                        />
                        <Input
                            label="Search" id="syndicateSearch" placeholder="Search by name, description..." value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                </div>
                {filteredSyndicates.length === 0 ? (
                     <p className="text-gray-400 text-center py-8">No syndicates found matching your criteria.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th className="px-6 py-3 text-left">Syndicate Name</th>
                                    <th className="px-6 py-3 text-left">Description</th>
                                    <th className="px-6 py-3 text-left">Lead Investor</th>
                                    <th className="px-6 py-3 text-right">Committed</th>
                                    <th className="px-6 py-3 text-right">Invested</th>
                                    <th className="px-6 py-3 text-center">Status</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSyndicates.map(s => (
                                    <tr key={s.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-6 py-4 text-white font-medium">{s.name}</td>
                                        <td className="px-6 py-4 text-gray-300 truncate max-w-xs">{s.description}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                {getUserById(s.leadUserId)?.profileImageUrl && <img src={getUserById(s.leadUserId)!.profileImageUrl!} alt={getUserName(s.leadUserId)} className="w-8 h-8 rounded-full mr-2 object-cover" />}
                                                {getUserName(s.leadUserId)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right font-mono text-cyan-300">{formatCurrency(s.totalCommittedCapital)}</td>
                                        <td className="px-6 py-4 text-right font-mono text-emerald-400">{formatCurrency(s.totalInvestedCapital)}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getSyndicateStatusColor(s.status)}`}>
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <Button onClick={() => openEditModal(s)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit Syndicate"><PencilSquareIcon className="h-5 w-5" /></Button>
                                                <Button onClick={() => handleDeleteSyndicate(s.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Delete Syndicate"><TrashIcon className="h-5 w-5" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <SyndicateFormationModal
                isOpen={isCreateSyndicateModalOpen}
                onClose={() => { setIsCreateSyndicateModalOpen(false); setEditingSyndicate(null); }}
                syndicate={editingSyndicate || undefined}
                users={MOCK_USERS} // Pass mock users
                onSubmit={editingSyndicate ? handleUpdateSyndicate : handleCreateSyndicate}
            />

             {/* Confirmation Modal for Deletion */}
             <Modal isOpen={!!syndicateToDelete} onClose={() => setSyndicateToDelete(null)} title="Confirm Deletion" size="sm">
                <div className="p-6 text-gray-300">
                    <p>Are you sure you want to delete this syndicate? This action cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button onClick={() => setSyndicateToDelete(null)} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                        <Button onClick={() => syndicateToDelete && handleDeleteSyndicate(syndicateToDelete)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// --- Top-level Component Export ---
// This component wraps the main view with necessary context providers.

const SyndicateManagementViewWithProviders: React.FC = () => {
    return (
        <SyndicateProvider>
            <SyndicateManagementView />
        </SyndicateProvider>
    );
};

export default SyndicateManagementViewWithProviders;

// Helper component for section cards within modals/views
const SectionCard: React.FC<{ title: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }> = ({ title, children, actions, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 space-y-4 ${className}`}>
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
            <h4 className="text-xl font-semibold text-white">{title}</h4>
            {actions && <div className="flex space-x-2">{actions}</div>}
        </div>
        {children}
    </div>
);

// Mock Card component (if not globally available)
const Card: React.FC<{ children: React.ReactNode; title?: string; className?: string }> = ({ children, title, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 ${className}`}>
        {title && <h3 className="text-xl font-bold text-white mb-4">{title}</h3>}
        {children}
    </div>
);

// Mock Input component (if not globally available)
const Input: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; placeholder?: string; required?: boolean; className?: string; disabled?: boolean; prefix?: string; min?: string; }> = ({ label, value, onChange, type = 'text', placeholder, required, className, disabled, prefix, min }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex">
            {prefix && <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-600 bg-gray-700 text-gray-400 text-sm">{prefix}</span>}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                min={min}
                className={`w-full p-2 rounded-lg text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 bg-gray-700 ${disabled ? 'bg-gray-700/50 text-gray-500' : ''} ${prefix ? 'rounded-l-none' : 'rounded-l-md'} ${prefix ? 'rounded-r-md' : 'rounded-r-md'}`}
            />
        </div>
    </div>
);

// Mock Select component (if not globally available)
const Select: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: { value: string; label: string }[]; required?: boolean; className?: string; }> = ({ label, value, onChange, options, required, className }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            value={value}
            onChange={onChange}
            required={required}
            className="w-full p-2 rounded-lg text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 bg-gray-700"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

// Mock Button component (if not globally available)
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode; className?: string }> = ({ children, className, ...props }) => (
    <button
        {...props}
        className={`flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
        {children}
    </button>
);

// Mock DatePicker (using react-datepicker for example)
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
// Ensure DatePicker styles are imported correctly in your global CSS or index file

// Mock AI Service (placeholder)
const aiService = {
    generateContent: async (prompt: string): Promise<string> => {
        console.log("AI Prompt:", prompt);
        await new Promise(resolve => setTimeout(resolve, 300)); // Simulate latency
        if (prompt.includes("risk assessment")) {
            return "AI Risk Assessment: Low. Partner shows strong financial stability and positive market indicators.";
        }
        return "AI generated content based on prompt.";
    }
};
```