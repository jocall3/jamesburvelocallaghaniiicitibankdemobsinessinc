import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../Card';
import Input from '../../Input';
import Select from '../../Select';
import Button from '../../Button';
import Modal from '../../Modal';
import { GoogleGenAI } from "@google/genai";

import {
    ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon,
    ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, BoltIcon, LockClosedIcon,
    LockOpenIcon, CurrencyDollarIcon, ChartPieIcon, FunnelIcon, BeakerIcon, TrendingUpIcon,
    TrendingDownIcon, RefreshIcon, ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { format, parseISO, subDays, addDays, isBefore } from 'date-fns';

// --- Constants ---
const HFT_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY; // Assuming Gemini API key is used for AI

// --- Types ---

/** Competitor information relevant to hedging strategies */
type Competitor = {
    id: string;
    name: string;
    ticker: string; // Stock ticker symbol
    exchange: string; // e.g., NYSE, NASDAQ
    marketCap: number; // In millions USD
    beta: number; // Beta coefficient (volatility relative to market)
    correlationToMarket: number; // -1.0 to 1.0
    publicNewsSentiment: 'positive' | 'neutral' | 'negative';
    riskScore: number; // 0-100, AI-generated
    primaryIndustry: string;
};

/** Represents a hedging strategy for HFT bots */
type HedgingStrategy = {
    id: string;
    name: string;
    description: string;
    baseAsset: string; // The asset the HFT bot trades (e.g., BTC, ETH)
    hedgeAsset: string; // The asset used for hedging (e.g., competitor stock ticker)
    strategyType: 'market_neutral' | 'beta_hedge' | 'correlation_pair' | 'news_event';
    hedgeRatio: number; // e.g., 0.5 means hedging 50% of exposure
    riskLimit: number; // Maximum acceptable loss percentage
    activationThreshold: number; // e.g., market cap change, sentiment shift
    status: 'active' | 'inactive' | 'testing' | 'error';
    createdAt: Date;
    updatedAt: Date;
    aiConfidence: number; // AI confidence score for the strategy's effectiveness
    aiGenerated: boolean;
    notes: string;
};

/** Data structure for competitor analysis results */
type CompetitorAnalysis = {
    competitorId: string;
    analysisDate: Date;
    sentimentScore: number; // e.g., -1 to 1
    volatilityIndex: number; // e.g., 0-100
    hedgePotential: number; // 0-100, AI score
    riskSummary: string; // AI-generated summary
};

/** Parameters for backtesting a strategy */
type BacktestParameters = {
    strategyId: string;
    startDate: Date;
    endDate: Date;
    initialCapital: number;
    slippage: number; // Percentage
    fees: number; // Percentage
};

/** Results of a backtest */
type BacktestResult = {
    strategyId: string;
    runDate: Date;
    startDate: Date;
    endDate: Date;
    initialCapital: number;
    finalCapital: number;
    totalReturn: number; // Percentage
    sharpeRatio: number;
    maxDrawdown: number; // Percentage
    winningTrades: number;
    losingTrades: number;
    tradeCount: number;
};

// --- Mock Data ---

const MOCK_COMPETITORS: Competitor[] = [
    { id: 'comp-001', name: 'Alpha Corp', ticker: 'ALPHA', exchange: 'NYSE', marketCap: 50000, beta: 1.2, correlationToMarket: 0.85, publicNewsSentiment: 'positive', riskScore: 25, primaryIndustry: 'Technology' },
    { id: 'comp-002', name: 'Beta Solutions', ticker: 'BETA', exchange: 'NASDAQ', marketCap: 35000, beta: 0.9, correlationToMarket: 0.70, publicNewsSentiment: 'neutral', riskScore: 30, primaryIndustry: 'Finance' },
    { id: 'comp-003', name: 'Gamma Enterprises', ticker: 'GAMMA', exchange: 'NYSE', marketCap: 75000, beta: 1.1, correlationToMarket: 0.90, publicNewsSentiment: 'negative', riskScore: 45, primaryIndustry: 'Manufacturing' },
    { id: 'comp-004', name: 'Delta Systems', ticker: 'DELTA', exchange: 'NASDAQ', marketCap: 20000, beta: 1.0, correlationToMarket: 0.75, publicNewsSentiment: 'positive', riskScore: 20, primaryIndustry: 'Technology' },
    { id: 'comp-005', name: 'Epsilon Innovations', ticker: 'EPSN', exchange: 'NYSE', marketCap: 60000, beta: 1.3, correlationToMarket: 0.80, publicNewsSentiment: 'neutral', riskScore: 35, primaryIndustry: 'Healthcare' },
];

const generateMockStrategy = (index: number): HedgingStrategy => {
    const types: HedgingStrategy['strategyType'][] = ['market_neutral', 'beta_hedge', 'correlation_pair', 'news_event'];
    const statuses: HedgingStrategy['status'][] = ['active', 'inactive', 'testing', 'error'];
    const baseAssets = ['BTC', 'ETH', 'SOL', 'ADA'];
    const competitor = MOCK_COMPETITORS[index % MOCK_COMPETITORS.length];
    const createdAt = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);

    return {
        id: `strat-${index + 1}-${Math.random().toString(36).substr(2, 9)}`,
        name: `Hedge ${competitor.ticker} against ${baseAssets[index % baseAssets.length]}`,
        description: `Hedge ${baseAssets[index % baseAssets.length]} exposure using ${competitor.name} (${competitor.ticker}) based on ${types[index % types.length]} correlations.`,
        baseAsset: baseAssets[index % baseAssets.length],
        hedgeAsset: competitor.ticker,
        strategyType: types[index % types.length],
        hedgeRatio: parseFloat((Math.random() * 0.6 + 0.1).toFixed(2)), // 0.1 to 0.7
        riskLimit: parseFloat((Math.random() * 3 + 0.5).toFixed(1)),   // 0.5% to 3.5%
        activationThreshold: parseFloat((Math.random() * 5 + 1).toFixed(1)), // 1% to 6% change
        status: statuses[Math.floor(Math.random() * statuses.length)],
        createdAt: createdAt,
        updatedAt: new Date(createdAt.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000),
        aiConfidence: parseFloat((Math.random() * 0.3 + 0.7).toFixed(2)),
        aiGenerated: Math.random() > 0.5,
        notes: 'Initial backtest shows promising results for market neutral scenarios.',
    };
};

const MOCK_STRATEGIES: HedgingStrategy[] = Array.from({ length: 20 }, (_, i) => generateMockStrategy(i));

// --- Utility Functions ---
export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

export const formatCurrency = (value: number | undefined, currency = 'USD', fractionDigits = 0): string => {
    if (value === undefined) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(value);
};

export const formatDate = (dateInput: Date | string | null | undefined, formatStr = 'MMM dd, yyyy HH:mm'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const getStatusBadgeClass = (status: HedgingStrategy['status']): string => {
    switch (status) {
        case 'active': return 'bg-green-500';
        case 'inactive': return 'bg-gray-500';
        case 'testing': return 'bg-yellow-500';
        case 'error': return 'bg-red-500';
        default: return 'bg-gray-500';
    }
};

export const getSentimentColorClass = (sentiment: Competitor['publicNewsSentiment']): string => {
    switch (sentiment) {
        case 'positive': return 'text-green-400';
        case 'neutral': return 'text-gray-400';
        case 'negative': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const getStrategyTypeIcon = (type: HedgingStrategy['strategyType']): React.ReactElement => {
    switch (type) {
        case 'market_neutral': return <BoltIcon className="h-5 w-5 text-purple-500" />;
        case 'beta_hedge': return <TrendingUpIcon className="h-5 w-5 text-blue-500" />;
        case 'correlation_pair': return <LockClosedIcon className="h-5 w-5 text-yellow-500" />;
        case 'news_event': return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
        default: return <BeakerIcon className="h-5 w-5 text-gray-500" />;
    }
};

// --- AI Service Mock ---
const aiService = {
    generateContent: async (prompt: string): Promise<string> => {
        console.log("AI Prompt:", prompt); // Log prompt for debugging
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate AI responses based on prompt keywords
                if (prompt.includes("risk assessment")) {
                    resolve(`AI Risk Assessment: The competitor shows moderate volatility (Beta: ${((Math.random() * 0.5) + 0.8).toFixed(2)}). Recent news sentiment is ${['positive', 'neutral', 'negative'][Math.floor(Math.random() * 3)]}. Overall risk score estimated at ${Math.floor(Math.random() * 40) + 20}.`);
                } else if (prompt.includes("hedge potential")) {
                    resolve(`${Math.floor(Math.random() * 40) + 60}`); // Score between 60-100
                } else if (prompt.includes("strategy effectiveness")) {
                    resolve(`${Math.floor(Math.random() * 30) + 70}`); // Score between 70-100
                } else {
                    resolve("Simulated AI response based on input.");
                }
            }, 500 + Math.random() * 500); // Simulate network latency
        });
    },
    // Specific AI functions
    analyzeCompetitorRisk: async (competitor: Competitor): Promise<CompetitorAnalysis> => {
        const sentimentScore = Math.random() < 0.3 ? -1 : (Math.random() < 0.6 ? 0 : 1);
        const riskSummary = await aiService.generateContent(`Generate a brief risk summary for ${competitor.name} (${competitor.ticker}). Focus on volatility, news sentiment, and market cap.`);
        return {
            competitorId: competitor.id,
            analysisDate: new Date(),
            sentimentScore: sentimentScore,
            volatilityIndex: Math.floor(Math.random() * 100),
            hedgePotential: parseFloat(await aiService.generateContent(`Calculate hedge potential score (0-100) for ${competitor.name} based on its beta and market cap.`)),
            riskSummary: riskSummary,
        };
    },
    evaluateStrategyEffectiveness: async (strategy: HedgingStrategy): Promise<number> => {
        const effectiveness = await aiService.generateContent(`Evaluate the potential effectiveness score (0-100) for the strategy "${strategy.name}" (${strategy.strategyType}). Consider hedge ratio, risk limit, and activation threshold.`);
        return parseFloat(effectiveness);
    },
    generateStrategyDescription: async (baseAsset: string, hedgeAssetTicker: string, type: HedgingStrategy['strategyType']): Promise<string> => {
        const description = await aiService.generateContent(`Generate a concise strategy description for hedging ${baseAsset} against ${hedgeAssetTicker} using a ${type} approach.`);
        return description;
    }
};

// --- State Management ---

// Competitor State
interface CompetitorState {
    competitors: Competitor[];
    selectedCompetitorId: string | null;
    // Add filters, sorting if needed
}
type CompetitorAction =
    | { type: 'SET_COMPETITORS'; payload: Competitor[] }
    | { type: 'SELECT_COMPETITOR'; payload: string | null }
    | { type: 'UPDATE_COMPETITOR'; payload: Competitor };

const initialCompetitorState: CompetitorState = {
    competitors: MOCK_COMPETITORS,
    selectedCompetitorId: null,
};

const competitorReducer = (state: CompetitorState, action: CompetitorAction): CompetitorState => {
    switch (action.type) {
        case 'SET_COMPETITORS':
            return { ...state, competitors: action.payload };
        case 'SELECT_COMPETITOR':
            return { ...state, selectedCompetitorId: action.payload };
        case 'UPDATE_COMPETITOR':
            return {
                ...state,
                competitors: state.competitors.map(c => c.id === action.payload.id ? action.payload : c),
            };
        default:
            return state;
    }
};

// Strategy State
interface StrategyState {
    strategies: HedgingStrategy[];
    selectedStrategyId: string | null;
    // Add filters, sorting if needed
}
type StrategyAction =
    | { type: 'SET_STRATEGIES'; payload: HedgingStrategy[] }
    | { type: 'SELECT_STRATEGY'; payload: string | null }
    | { type: 'ADD_STRATEGY'; payload: HedgingStrategy }
    | { type: 'UPDATE_STRATEGY'; payload: HedgingStrategy }
    | { type: 'DELETE_STRATEGY'; payload: string };

const initialStrategyState: StrategyState = {
    strategies: MOCK_STRATEGIES,
    selectedStrategyId: null,
};

const strategyReducer = (state: StrategyState, action: StrategyAction): StrategyState => {
    switch (action.type) {
        case 'SET_STRATEGIES':
            return { ...state, strategies: action.payload };
        case 'SELECT_STRATEGY':
            return { ...state, selectedStrategyId: action.payload };
        case 'ADD_STRATEGY':
            return { ...state, strategies: [...state.strategies, action.payload] };
        case 'UPDATE_STRATEGY':
            return {
                ...state,
                strategies: state.strategies.map(s => s.id === action.payload.id ? action.payload : s),
            };
        case 'DELETE_STRATEGY':
            return {
                ...state,
                strategies: state.strategies.filter(s => s.id !== action.payload),
                selectedStrategyId: state.selectedStrategyId === action.payload ? null : state.selectedStrategyId,
            };
        default:
            return state;
    }
};

// Backtest State (simplified for this example)
interface BacktestState {
    results: BacktestResult[];
}
type BacktestAction = { type: 'ADD_BACKTEST_RESULT', payload: BacktestResult };

const initialBacktestState: BacktestState = { results: [] };

const backtestReducer = (state: BacktestState, action: BacktestAction): BacktestState => {
    switch (action.type) {
        case 'ADD_BACKTEST_RESULT':
            return { ...state, results: [...state.results, action.payload] };
        default:
            return state;
    }
};

// Combined Context
type HFTContextType = {
    competitorState: CompetitorState;
    competitorDispatch: React.Dispatch<CompetitorAction>;
    strategyState: StrategyState;
    strategyDispatch: React.Dispatch<StrategyAction>;
    backtestState: BacktestState;
    backtestDispatch: React.Dispatch<BacktestAction>;
    currentCompetitor: Competitor | undefined;
    currentStrategy: HedgingStrategy | undefined;
    selectedStrategyForBacktest: HedgingStrategy | null;
    setSelectedStrategyForBacktest: React.Dispatch<React.SetStateAction<HedgingStrategy | null>>;
    runBacktest: (params: BacktestParameters) => Promise<void>;
    analyzeCompetitor: (competitorId: string) => Promise<void>;
    refreshStrategyAI: (strategy: HedgingStrategy) => Promise<void>;
};

const HFTContext = React.createContext<HFTContextType | undefined>(undefined);

export const HFTProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [competitorState, competitorDispatch] = useReducer(competitorReducer, initialCompetitorState);
    const [strategyState, strategyDispatch] = useReducer(strategyReducer, initialStrategyState);
    const [backtestState, backtestDispatch] = useReducer(backtestReducer, initialBacktestState);
    const [selectedStrategyForBacktest, setSelectedStrategyForBacktest] = useState<HedgingStrategy | null>(null);

    const currentCompetitor = useMemo(() =>
        competitorState.selectedCompetitorId ? competitorState.competitors.find(c => c.id === competitorState.selectedCompetitorId) : undefined,
        [competitorState.selectedCompetitorId, competitorState.competitors]
    );

    const currentStrategy = useMemo(() =>
        strategyState.selectedStrategyId ? strategyState.strategies.find(s => s.id === strategyState.selectedStrategyId) : undefined,
        [strategyState.selectedStrategyId, strategyState.strategies]
    );

    const runBacktest = useCallback(async (params: BacktestParameters) => {
        const strategy = strategyState.strategies.find(s => s.id === params.strategyId);
        if (!strategy) {
            console.error("Strategy not found for backtest:", params.strategyId);
            return;
        }
        console.log("Starting backtest for strategy:", strategy.name, "from", params.startDate, "to", params.endDate);

        // Simulate backtest execution
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay

        const finalCapital = params.initialCapital * (1 + (Math.random() - 0.5) * 0.2 * (params.endDate.getTime() - params.startDate.getTime()) / (365 * 24 * 60 * 60 * 1000)); // Simulate some return/loss
        const totalReturn = ((finalCapital - params.initialCapital) / params.initialCapital) * 100;
        const tradeCount = Math.floor(Math.random() * 1000) + 50;
        const winningTrades = Math.floor(tradeCount * (0.5 + Math.random() * 0.4)); // 50-90% win rate

        const result: BacktestResult = {
            ...params,
            runDate: new Date(),
            finalCapital: parseFloat(finalCapital.toFixed(2)),
            totalReturn: parseFloat(totalReturn.toFixed(2)),
            sharpeRatio: parseFloat((totalReturn / 10 + Math.random() * 0.5 - 0.25).toFixed(2)), // Simplified Sharpe ratio simulation
            maxDrawdown: parseFloat((- (Math.random() * 15)).toFixed(2)), // Simulate drawdown
            winningTrades: winningTrades,
            losingTrades: tradeCount - winningTrades,
            tradeCount: tradeCount,
        };

        backtestDispatch({ type: 'ADD_BACKTEST_RESULT', payload: result });
        console.log("Backtest completed:", result);
    }, [strategyState.strategies, backtestDispatch]);

    const analyzeCompetitor = useCallback(async (competitorId: string) => {
        const competitor = competitorState.competitors.find(c => c.id === competitorId);
        if (!competitor) return;

        console.log("Analyzing competitor:", competitor.name);
        try {
            const analysis = await aiService.analyzeCompetitorRisk(competitor);
            console.log("Competitor analysis result:", analysis);
            // In a real app, this might update competitor data or store analysis separately
            // For now, just log it
        } catch (error) {
            console.error("Failed to analyze competitor:", error);
        }
    }, [competitorState.competitors]);

    const refreshStrategyAI = useCallback(async (strategy: HedgingStrategy) => {
        console.log("Refreshing AI for strategy:", strategy.name);
        try {
            const confidence = await aiService.evaluateStrategyEffectiveness(strategy);
            strategyDispatch({
                type: 'UPDATE_STRATEGY',
                payload: {
                    ...strategy,
                    aiConfidence: confidence,
                    updatedAt: new Date(),
                }
            });
            console.log(`AI confidence updated for ${strategy.name} to ${confidence}`);
        } catch (error) {
            console.error("Failed to refresh AI for strategy:", error);
        }
    }, [strategyDispatch]);

    const value = {
        competitorState, competitorDispatch,
        strategyState, strategyDispatch,
        backtestState, backtestDispatch,
        currentCompetitor, currentStrategy,
        selectedStrategyForBacktest, setSelectedStrategyForBacktest,
        runBacktest, analyzeCompetitor, refreshStrategyAI
    };

    return <HFTContext.Provider value={value}>{children}</HFTContext.Provider>;
};

export const useHFT = () => {
    const context = React.useContext(HFTContext);
    if (context === undefined) {
        throw new Error('useHFT must be used within a HFTProvider');
    }
    return context;
};

// --- Components ---

// Competitor Management Components
const CompetitorList: React.FC = () => {
    const { competitorState, competitorDispatch, analyzeCompetitor } = useHFT();
    const [isAnalysisLoading, setIsAnalysisLoading] = useState<{ [competitorId: string]: boolean }>({});

    const handleSelectCompetitor = (id: string | null) => {
        competitorDispatch({ type: 'SELECT_COMPETITOR', payload: id });
    };

    const handleAnalysis = async (competitorId: string) => {
        setIsAnalysisLoading({ ...isAnalysisLoading, [competitorId]: true });
        await analyzeCompetitor(competitorId);
        setIsAnalysisLoading({ ...isAnalysisLoading, [competitorId]: false });
        // TODO: Display analysis results, maybe in a tooltip or separate modal
    };

    return (
        <Card title="Public Competitors" className="min-h-[300px]">
            <div className="mb-4">
                <Input placeholder="Search competitors..." className="w-full" />
            </div>
            <ul className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                {competitorState.competitors.map(comp => (
                    <li
                        key={comp.id}
                        className={`p-3 rounded-lg border flex justify-between items-center cursor-pointer transition-colors ${
                            competitorState.selectedCompetitorId === comp.id
                                ? 'bg-cyan-600/30 border-cyan-500'
                                : 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                        }`}
                        onClick={() => handleSelectCompetitor(comp.id)}
                    >
                        <div>
                            <p className="font-medium text-white flex items-center">
                                {getStrategyTypeIcon(comp.primaryIndustry.toLowerCase() as any)} {/* Using primaryIndustry as mock type */}
                                {comp.name} ({comp.ticker})
                            </p>
                            <p className="text-xs text-gray-400">Market Cap: {formatCurrency(comp.marketCap * 1e6)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAnalysis(comp.id); }}
                                disabled={isAnalysisLoading[comp.id]}
                                className="text-blue-400 hover:text-blue-300 disabled:text-gray-500 disabled:cursor-not-allowed text-xs p-1 rounded-md hover:bg-gray-700"
                                title="Analyze Competitor"
                            >
                                {isAnalysisLoading[comp.id] ? <RefreshIcon className="h-4 w-4 animate-spin" /> : <ChartBarIcon className="h-4 w-4" />}
                            </button>
                            <span className={`text-xs font-semibold ${getSentimentColorClass(comp.publicNewsSentiment)}`}>
                                {comp.publicNewsSentiment.toUpperCase()}
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
             {/* Add Competitor Button */}
             <div className="mt-4">
                <Button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium">
                    <PlusIcon className="h-5 w-5 mr-2" /> Add Competitor
                </Button>
            </div>
        </Card>
    );
};

const CompetitorDetailView: React.FC = () => {
    const { currentCompetitor, competitorDispatch } = useHFT();

    if (!currentCompetitor) return null;

    return (
        <Card title={`Details: ${currentCompetitor.name}`} className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <DataDisplay label="Ticker" value={currentCompetitor.ticker} />
                <DataDisplay label="Exchange" value={currentCompetitor.exchange} />
                <DataDisplay label="Market Cap" value={formatCurrency(currentCompetitor.marketCap * 1e6)} />
                <DataDisplay label="Beta" value={currentCompetitor.beta.toFixed(2)} />
                <DataDisplay label="Correlation to Market" value={currentCompetitor.correlationToMarket.toFixed(2)} />
                <DataDisplay label="News Sentiment" value={<span className={`${getSentimentColorClass(currentCompetitor.publicNewsSentiment)} font-medium`}>{currentCompetitor.publicNewsSentiment.toUpperCase()}</span>} />
                <DataDisplay label="Risk Score" value={`${currentCompetitor.riskScore}/100`} />
                <DataDisplay label="Industry" value={currentCompetitor.primaryIndustry} />
            </div>
             <div className="mt-4 flex justify-end space-x-2">
                <Button className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded-md text-xs">Edit</Button>
                <Button className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs" onClick={() => { /* handle delete */ }}>Delete</Button>
            </div>
        </Card>
    );
};

const DataDisplay: React.FC<{ label: string; value: string | number | JSX.Element }> = ({ label, value }) => (
    <div>
        <span className="text-xs text-gray-400 uppercase">{label}</span>
        <p className="text-base font-medium text-white">{value}</p>
    </div>
);

// Strategy Management Components
const StrategyForm: React.FC<{
    strategy?: HedgingStrategy;
    competitors: Competitor[];
    onSave: (strategy: HedgingStrategy) => void;
    onCancel: () => void;
    isLoading: boolean;
    isAIEnabled?: boolean;
}> = ({ strategy, competitors, onSave, onCancel, isLoading, isAIEnabled = true }) => {
    const [formData, setFormData] = useState<HedgingStrategy>(
        strategy || {
            id: generateUUID(),
            name: '',
            description: '',
            baseAsset: 'BTC',
            hedgeAsset: competitors.length > 0 ? competitors[0].ticker : '',
            strategyType: 'market_neutral',
            hedgeRatio: 0.5,
            riskLimit: 1.0,
            activationThreshold: 2.0,
            status: 'testing',
            createdAt: new Date(),
            updatedAt: new Date(),
            aiConfidence: 0,
            aiGenerated: false,
            notes: '',
        }
    );

    const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'hedgeRatio' || name === 'riskLimit' || name === 'activationThreshold' || name === 'hedgeAsset' || name === 'aiConfidence' ? parseFloat(value) : value }));
    };

    const handleDateChange = (date: Date | null, field: keyof HedgingStrategy) => {
        setFormData(prev => ({ ...prev, [field]: date }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.hedgeAsset || !formData.baseAsset) {
            alert('Please fill in Name, Base Asset, and Hedge Asset.');
            return;
        }
        onSave({ ...formData, updatedAt: new Date() });
    };

    const handleGenerateDescription = async () => {
        setIsGeneratingDesc(true);
        try {
            const desc = await aiService.generateStrategyDescription(formData.baseAsset, formData.hedgeAsset, formData.strategyType);
            setFormData(prev => ({ ...prev, description: desc, aiGenerated: true }));
        } catch (error) {
            console.error("Error generating description:", error);
            alert("Failed to generate description.");
        } finally {
            setIsGeneratingDesc(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{strategy ? 'Edit Strategy' : 'Add New Strategy'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Strategy Name" name="name" value={formData.name} onChange={handleInputChange} required />
                <Select label="Base Asset" name="baseAsset" value={formData.baseAsset} onChange={handleInputChange} options={['BTC', 'ETH', 'SOL', 'ADA'].map(a => ({ value: a, label: a }))} required />
                <Select label="Hedge Asset (Competitor)" name="hedgeAsset" value={formData.hedgeAsset} onChange={handleInputChange} options={competitors.map(c => ({ value: c.ticker, label: `${c.name} (${c.ticker})` }))} required />
                <Select label="Strategy Type" name="strategyType" value={formData.strategyType} onChange={handleInputChange} options={['market_neutral', 'beta_hedge', 'correlation_pair', 'news_event'].map(t => ({ value: t, label: t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
                <Input label="Hedge Ratio (%)" name="hedgeRatio" type="number" value={formData.hedgeRatio} onChange={handleInputChange} step="0.01" min="0" max="1" suffix="%" />
                <Input label="Risk Limit (%)" name="riskLimit" type="number" value={formData.riskLimit} onChange={handleInputChange} step="0.01" min="0" max="10" suffix="%" />
                <Input label="Activation Threshold (%)" name="activationThreshold" type="number" value={formData.activationThreshold} onChange={handleInputChange} step="0.01" min="0" max="10" suffix="%" />
                <Select label="Status" name="status" value={formData.status} onChange={handleInputChange} options={['active', 'inactive', 'testing', 'error'].map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
                {isAIEnabled && (
                    <Input label="AI Confidence Score" name="aiConfidence" type="number" value={formData.aiConfidence} onChange={handleInputChange} min="0" max="100" suffix="%" disabled={!formData.aiGenerated} />
                )}
                 <Input label="Created At" name="createdAt" value={strategy?.createdAt ? format(strategy.createdAt, 'MMM dd, yyyy HH:mm') : ''} disabled />
            </div>

            <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                     <Button type="button" onClick={handleGenerateDescription} disabled={isGeneratingDesc || !isAIEnabled} className="bg-purple-600 hover:bg-purple-700 text-white rounded-md px-3 py-1 text-sm">
                         {isGeneratingDesc ? 'Generating...' : 'Generate Desc (AI)'}
                     </Button>
                      {formData.aiGenerated && <span className="text-xs text-green-400">AI Generated</span>}
                 </div>
                <Button type="button" onClick={() => handleDateChange(new Date(), 'updatedAt')} className="bg-gray-600 hover:bg-gray-700 text-white rounded-md px-3 py-1 text-sm">Refresh Timestamp</Button>
            </div>

            <div className="w-full">
                <textarea
                    rows={4}
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Strategy Description..."
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500 resize-y"
                />
            </div>
            <div className="w-full">
                 <textarea
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Internal Notes..."
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500 resize-y"
                />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isLoading} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isLoading ? 'Saving...' : 'Save Strategy'}
                </Button>
            </div>
        </form>
    );
};

const StrategyList: React.FC = () => {
    const { strategyState, strategyDispatch, currentStrategy, selectedStrategyForBacktest, setSelectedStrategyForBacktest, runBacktest, refreshStrategyAI } = useHFT();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isBacktestModalOpen, setIsBacktestModalOpen] = useState(false);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const [strategyToEdit, setStrategyToEdit] = useState<HedgingStrategy | null>(null);
    const [strategyToDelete, setStrategyToDelete] = useState<string | null>(null);
    const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);


    const handleAddStrategy = (newStrategy: HedgingStrategy) => {
        strategyDispatch({ type: 'ADD_STRATEGY', payload: newStrategy });
        setIsAddModalOpen(false);
    };

    const handleUpdateStrategy = (updatedStrategy: HedgingStrategy) => {
        strategyDispatch({ type: 'UPDATE_STRATEGY', payload: updatedStrategy });
        setIsEditModalOpen(false);
        setStrategyToEdit(null);
    };

    const handleDeleteStrategy = (id: string) => {
        setStrategyToDelete(id);
        setIsConfirmDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (strategyToDelete) {
            strategyDispatch({ type: 'DELETE_STRATEGY', payload: strategyToDelete });
            setIsConfirmDeleteOpen(false);
            setStrategyToDelete(null);
            setSelectedStrategyForBacktest(null); // Deselect if deleted
        }
    };

     const handleRefreshAI = async (strategy: HedgingStrategy) => {
        setIsLoadingAI(true);
        await refreshStrategyAI(strategy);
        setIsLoadingAI(false);
    };

    return (
        <Card title="HFT Hedging Strategies">
            <div className="mb-4 flex justify-end">
                <Button onClick={() => setIsAddModalOpen(true)} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                    <PlusIcon className="h-5 w-5 mr-2" /> New Strategy
                </Button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                        <tr>
                            <th className="px-4 py-2 text-left">Name</th>
                            <th className="px-4 py-2 text-left">Type</th>
                            <th className="px-4 py-2 text-left">Base Asset</th>
                            <th className="px-4 py-2 text-left">Hedge Asset</th>
                            <th className="px-4 py-2 text-center">Hedge Ratio</th>
                            <th className="px-4 py-2 text-center">Risk Limit</th>
                            <th className="px-4 py-2 text-center">Status</th>
                            <th className="px-4 py-2 text-center">AI Confidence</th>
                            <th className="px-4 py-2 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {strategyState.strategies.map(strat => (
                            <tr key={strat.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                <td className="px-4 py-2 text-white">
                                     <div className="flex items-center">
                                        {getStrategyTypeIcon(strat.strategyType)}
                                        <span className="ml-2">{strat.name}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-2">{strat.strategyType.replace('_', ' ')}</td>
                                <td className="px-4 py-2">{strat.baseAsset}</td>
                                <td className="px-4 py-2">{strat.hedgeAsset}</td>
                                <td className="px-4 py-2 text-center">{strat.hedgeRatio * 100}%</td>
                                <td className="px-4 py-2 text-center">{strat.riskLimit}%</td>
                                <td className="px-4 py-2 text-center">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusBadgeClass(strat.status)}`}>
                                        {strat.status}
                                    </span>
                                </td>
                                <td className="px-4 py-2 text-center">
                                    {strat.aiGenerated ? (
                                        <span className={`font-semibold ${strat.aiConfidence > 80 ? 'text-green-400' : strat.aiConfidence > 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                                            {strat.aiConfidence.toFixed(1)}%
                                        </span>
                                    ) : (
                                        <Button onClick={() => handleRefreshAI(strat)} disabled={isLoadingAI} className="text-xs text-cyan-400 hover:underline p-1 rounded-md">
                                            {isLoadingAI ? <RefreshIcon className="h-4 w-4 animate-spin"/> : 'Get Score'}
                                        </Button>
                                    )}
                                </td>
                                <td className="px-4 py-2 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <Button onClick={() => { setStrategyToEdit(strat); setIsEditModalOpen(true); }} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit"><PencilSquareIcon className="h-5 w-5" /></Button>
                                        <Button onClick={() => handleDeleteStrategy(strat.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Delete"><TrashIcon className="h-5 w-5" /></Button>
                                        <Button onClick={() => { setSelectedStrategyForBacktest(strat); setIsBacktestModalOpen(true); }} className="text-yellow-400 hover:text-yellow-300 p-1 rounded-md hover:bg-gray-700" title="Backtest"><ChartBarIcon className="h-5 w-5" /></Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modals */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Hedging Strategy" size="xl">
                <StrategyForm competitors={competitorState.competitors} onSave={handleAddStrategy} onCancel={() => setIsAddModalOpen(false)} isLoading={false} />
            </Modal>
            <Modal isOpen={isEditModalOpen} onClose={() => { setIsEditModalOpen(false); setStrategyToEdit(null); }} title="Edit Strategy" size="xl">
                {strategyToEdit && <StrategyForm strategy={strategyToEdit} competitors={competitorState.competitors} onSave={handleUpdateStrategy} onCancel={() => { setIsEditModalOpen(false); setStrategyToEdit(null); }} isLoading={false} />}
            </Modal>
            <Modal isOpen={isConfirmDeleteOpen} onClose={() => setIsConfirmDeleteOpen(false)} title="Confirm Deletion" size="sm">
                <div className="p-4">
                    <p className="text-gray-300">Are you sure you want to delete this strategy? This cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-4">
                        <Button onClick={() => setIsConfirmDeleteOpen(false)} className="bg-gray-600 hover:bg-gray-700">Cancel</Button>
                        <Button onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">Delete</Button>
                    </div>
                </div>
            </Modal>
             <Modal isOpen={isBacktestModalOpen} onClose={() => setIsBacktestModalOpen(false)} title="Run Backtest" size="lg">
                {selectedStrategyForBacktest ? (
                    <BacktestRunner strategy={selectedStrategyForBacktest} competitors={competitorState.competitors} onRun={runBacktest} onClose={() => setIsBacktestModalOpen(false)} />
                ) : (
                    <p className="text-gray-400">Select a strategy to backtest.</p>
                )}
            </Modal>
        </Card>
    );
};

const BacktestRunner: React.FC<{
    strategy: HedgingStrategy;
    competitors: Competitor[];
    onRun: (params: BacktestParameters) => Promise<void>;
    onClose: () => void;
}> = ({ strategy, competitors, onRun, onClose }) => {
    const [params, setParams] = useState<BacktestParameters>({
        strategyId: strategy.id,
        startDate: subDays(new Date(), 180), // Default to last 6 months
        endDate: new Date(),
        initialCapital: 100000,
        slippage: 0.05, // 0.05%
        fees: 0.02, // 0.02%
    });
    const [isRunning, setIsRunning] = useState(false);
    const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null);

    const handleParamChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setParams(prev => ({ ...prev, [name]: name === 'initialCapital' || name === 'slippage' || name === 'fees' ? parseFloat(value) : value }));
    };

    const handleDateChange = (date: Date | null, field: 'startDate' | 'endDate') => {
        setParams(prev => ({ ...prev, [field]: date }));
    };

    const handleRun = async () => {
        setIsRunning(true);
        setBacktestResult(null);
        try {
            await onRun(params);
            // On successful run, the result is added to global state via context.
            // We simulate showing a simplified result here.
            const simulatedResult: BacktestResult = {
                ...params,
                runDate: new Date(),
                finalCapital: params.initialCapital * (1 + (Math.random() - 0.5) * 0.2 * (params.endDate.getTime() - params.startDate.getTime()) / (365 * 24 * 60 * 60 * 1000)),
                totalReturn: 0, // Will be calculated based on finalCapital
                sharpeRatio: 0,
                maxDrawdown: 0,
                winningTrades: 0,
                losingTrades: 0,
                tradeCount: 0,
            };
             simulatedResult.totalReturn = ((simulatedResult.finalCapital - params.initialCapital) / params.initialCapital) * 100;
             simulatedResult.tradeCount = Math.floor(Math.random() * 1000) + 50;
             simulatedResult.winningTrades = Math.floor(simulatedResult.tradeCount * (0.5 + Math.random() * 0.4));
             simulatedResult.losingTrades = simulatedResult.tradeCount - simulatedResult.winningTrades;
             simulatedResult.sharpeRatio = parseFloat((simulatedResult.totalReturn / 10 + Math.random() * 0.5 - 0.25).toFixed(2));
             simulatedResult.maxDrawdown = parseFloat((- (Math.random() * 15)).toFixed(2));

            setBacktestResult(simulatedResult);

        } catch (error) {
            console.error("Backtest failed:", error);
            alert("Backtest failed. Please check console for details.");
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <form onSubmit={(e) => { e.preventDefault(); handleRun(); }} className="space-y-4">
            <h4 className="text-lg font-bold text-white mb-4">Backtest Parameters for: {strategy.name}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Strategy Name" value={strategy.name} disabled />
                <Input label="Hedge Asset" value={strategy.hedgeAsset} disabled />
                <Input label="Base Asset" value={strategy.baseAsset} disabled />
                <Input label="Strategy Type" value={strategy.strategyType.replace('_', ' ')} disabled />

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
                    <DatePicker
                        selected={params.startDate}
                        onChange={(date: Date | null) => handleDateChange(date!, 'startDate')}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">End Date</label>
                    <DatePicker
                        selected={params.endDate}
                        onChange={(date: Date | null) => handleDateChange(date!, 'endDate')}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
                <Input label="Initial Capital" name="initialCapital" type="number" value={params.initialCapital} onChange={handleParamChange} prefix="$" />
                <Input label="Slippage (%)" name="slippage" type="number" value={(params.slippage * 100).toFixed(2)} onChange={(e) => setParams(prev => ({...prev, slippage: parseFloat(e.target.value) / 100}))} suffix="%" />
                <Input label="Fees (%)" name="fees" type="number" value={(params.fees * 100).toFixed(2)} onChange={(e) => setParams(prev => ({...prev, fees: parseFloat(e.target.value) / 100}))} suffix="%" />
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <Button onClick={onClose} className="bg-gray-600 hover:bg-gray-700">Cancel</Button>
                <Button type="submit" disabled={isRunning} className="bg-cyan-600 hover:bg-cyan-700">
                    {isRunning ? 'Running...' : 'Run Backtest'}
                </Button>
            </div>

            {backtestResult && (
                <Card title="Backtest Results" className="mt-6">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <DataDisplay label="Run Date" value={formatDate(backtestResult.runDate)} />
                        <DataDisplay label="Period" value={`${formatDate(backtestResult.startDate)} - ${formatDate(backtestResult.endDate)}`} />
                        <DataDisplay label="Initial Capital" value={formatCurrency(backtestResult.initialCapital)} />
                        <DataDisplay label="Final Capital" value={formatCurrency(backtestResult.finalCapital)} />
                        <DataDisplay label="Total Return" value={<span className={backtestResult.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}>{backtestResult.totalReturn.toFixed(2)}%</span>} />
                        <DataDisplay label="Sharpe Ratio" value={backtestResult.sharpeRatio.toFixed(2)} />
                        <DataDisplay label="Max Drawdown" value={<span className="text-red-400">{backtestResult.maxDrawdown.toFixed(2)}%</span>} />
                        <DataDisplay label="Trade Count" value={backtestResult.tradeCount} />
                        <DataDisplay label="Winning Trades" value={<span className="text-green-400">{backtestResult.winningTrades}</span>} />
                        <DataDisplay label="Losing Trades" value={<span className="text-red-400">{backtestResult.losingTrades}</span>} />
                    </div>
                </Card>
            )}
        </form>
    );
};


// Main Strategy Builder Component
const StrategyBuilder: React.FC = () => {
    const {
        competitorState, strategyState, strategyDispatch,
        currentCompetitor, currentStrategy,
        selectedStrategyForBacktest, setSelectedStrategyForBacktest,
        runBacktest
    } = useHFT();

    const [activeTab, setActiveTab] = useState<'competitors' | 'strategies' | 'backtest'>('competitors');
    const [isAddStrategyModalOpen, setIsAddStrategyModalOpen] = useState(false);
    const [isEditStrategyModalOpen, setIsEditStrategyModalOpen] = useState(false);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const [strategyToEdit, setStrategyToEdit] = useState<HedgingStrategy | null>(null);
    const [strategyToDelete, setStrategyToDelete] = useState<string | null>(null);
    const [isCompetitorAnalysisModalOpen, setIsCompetitorAnalysisModalOpen] = useState(false);
    const [competitorToAnalyze, setCompetitorToAnalyze] = useState<Competitor | null>(null);

    const handleAddStrategy = (newStrategy: HedgingStrategy) => {
        strategyDispatch({ type: 'ADD_STRATEGY', payload: newStrategy });
    };

    const handleUpdateStrategy = (updatedStrategy: HedgingStrategy) => {
        strategyDispatch({ type: 'UPDATE_STRATEGY', payload: updatedStrategy });
        setIsEditStrategyModalOpen(false);
        setStrategyToEdit(null);
    };

    const handleDeleteStrategy = (id: string) => {
        setStrategyToDelete(id);
        setIsConfirmDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (strategyToDelete) {
            strategyDispatch({ type: 'DELETE_STRATEGY', payload: strategyToDelete });
            setIsConfirmDeleteOpen(false);
            setStrategyToDelete(null);
            if (currentStrategy && currentStrategy.id === strategyToDelete) {
                strategyDispatch({ type: 'SELECT_STRATEGY', payload: null });
            }
        }
    };

    const handleSelectCompetitorForDetail = (comp: Competitor | null) => {
        competitorDispatch({ type: 'SELECT_COMPETITOR', payload: comp ? comp.id : null });
    };

    const handleAnalyzeCompetitor = (comp: Competitor) => {
        setCompetitorToAnalyze(comp);
        setIsCompetitorAnalysisModalOpen(true);
    };

    // Pre-select competitor if one is available when opening strategy editor
    useEffect(() => {
        if (isAddStrategyModalOpen && currentCompetitor) {
             // No direct way to set default hedge asset in StrategyForm yet, requires refactor
        }
    }, [isAddStrategyModalOpen, currentCompetitor]);


    return (
        <div className="flex flex-col h-full p-6 bg-gray-900 text-white">
             <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">HFT Strategy Builder</h1>

             <div className="flex flex-wrap gap-6 mb-6">
                <Button onClick={() => setActiveTab('competitors')} className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'competitors' ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                    <FunnelIcon className="h-5 w-5 mr-2" /> Competitor Analysis
                </Button>
                 <Button onClick={() => setActiveTab('strategies')} className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'strategies' ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                    <BoltIcon className="h-5 w-5 mr-2" /> Hedging Strategies
                </Button>
                <Button onClick={() => setActiveTab('backtest')} className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'backtest' ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                    <ChartBarIcon className="h-5 w-5 mr-2" /> Backtest History
                </Button>
            </div>

            <div className="flex-1 overflow-auto">
                 {activeTab === 'competitors' && (
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                         <div className="lg:col-span-1">
                             <CompetitorList />
                             {currentCompetitor && <CompetitorDetailView />}
                         </div>
                         <div className="lg:col-span-2 p-6 rounded-lg bg-gray-800/70 border border-gray-700">
                            <h3 className="text-2xl font-bold mb-4">Competitor Insights</h3>
                             {currentCompetitor ? (
                                 <CompetitorAnalysisView competitor={currentCompetitor} onAnalyze={handleAnalyzeCompetitor} />
                             ) : (
                                 <div className="flex items-center justify-center h-full text-gray-400">
                                     Select a competitor from the list to view details and analysis.
                                 </div>
                             )}
                         </div>
                     </div>
                 )}

                 {activeTab === 'strategies' && (
                    <StrategyList />
                 )}

                 {activeTab === 'backtest' && (
                    <BacktestHistory />
                 )}
            </div>

            {/* Modals */}
            <Modal isOpen={isAddStrategyModalOpen} onClose={() => setIsAddStrategyModalOpen(false)} title="Add New Hedging Strategy" size="xl">
                <StrategyForm competitors={competitorState.competitors} onSave={handleAddStrategy} onCancel={() => setIsAddStrategyModalOpen(false)} isLoading={false} />
            </Modal>
            <Modal isOpen={isEditStrategyModalOpen} onClose={() => { setIsEditStrategyModalOpen(false); setStrategyToEdit(null); }} title="Edit Strategy" size="xl">
                {strategyToEdit && <StrategyForm strategy={strategyToEdit} competitors={competitorState.competitors} onSave={handleUpdateStrategy} onCancel={() => { setIsEditStrategyModalOpen(false); setStrategyToEdit(null); }} isLoading={false} />}
            </Modal>
            <Modal isOpen={isConfirmDeleteOpen} onClose={() => setIsConfirmDeleteOpen(false)} title="Confirm Deletion" size="sm">
                <div className="p-4">
                    <p className="text-gray-300">Are you sure you want to delete this strategy? This cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-4">
                        <Button onClick={() => setIsConfirmDeleteOpen(false)} className="bg-gray-600 hover:bg-gray-700">Cancel</Button>
                        <Button onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">Delete</Button>
                    </div>
                </div>
            </Modal>
            <Modal isOpen={isCompetitorAnalysisModalOpen} onClose={() => setIsCompetitorAnalysisModalOpen(false)} title="Competitor AI Analysis" size="lg">
                {competitorToAnalyze ? <CompetitorAnalysisView competitor={competitorToAnalyze} onAnalyze={() => {}} /> : null}
            </Modal>
        </div>
    );
};


const CompetitorAnalysisView: React.FC<{ competitor: Competitor; onAnalyze: (competitorId: string) => Promise<void> }> = ({ competitor, onAnalyze }) => {
    const [analysis, setAnalysis] = useState<CompetitorAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const fetchAnalysis = async () => {
        setIsLoading(true);
        await onAnalyze(competitor.id);
        // Simulate fetching analysis result
        setTimeout(() => {
            setAnalysis({
                competitorId: competitor.id,
                analysisDate: new Date(),
                sentimentScore: Math.random() < 0.3 ? -1 : (Math.random() < 0.6 ? 0 : 1),
                volatilityIndex: Math.floor(Math.random() * 100),
                hedgePotential: parseFloat(competitor.beta.toFixed(2)) + Math.random()*10 , // Simplified relation to beta
                riskSummary: `Simulated AI analysis for ${competitor.name}: High correlation (${competitor.correlationToMarket.toFixed(2)}) suggests potential for pair trading. Beta (${competitor.beta.toFixed(2)}) indicates higher sensitivity to market movements. Public sentiment is currently ${competitor.publicNewsSentiment}.`,
            });
            setIsLoading(false);
        }, 800);
    };

    useEffect(() => {
        fetchAnalysis();
    }, [competitor.id]); // Re-fetch if competitor changes

    return (
        <div>
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-white">AI Analysis for {competitor.name} ({competitor.ticker})</h3>
                <Button onClick={() => fetchAnalysis()} disabled={isLoading} className="bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-1 rounded-md text-sm">
                    {isLoading ? <RefreshIcon className="h-4 w-4 animate-spin mr-2"/> : <RefreshIcon className="h-4 w-4 mr-2"/>} Refresh Analysis
                </Button>
            </div>
            {isLoading ? (
                <div className="flex items-center justify-center h-40 text-gray-400">Loading analysis...</div>
            ) : analysis ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DataDisplay label="Analysis Date" value={formatDate(analysis.analysisDate)} />
                    <DataDisplay label="Sentiment Score" value={<span className={getSentimentColorClass(analysis.sentimentScore === 1 ? 'positive' : analysis.sentimentScore === -1 ? 'negative' : 'neutral')}>{analysis.sentimentScore === 1 ? 'Positive' : analysis.sentimentScore === -1 ? 'Negative' : 'Neutral'}</span>} />
                    <DataDisplay label="Volatility Index" value={`${analysis.volatilityIndex}/100`} />
                    <DataDisplay label="Hedge Potential Score" value={`${analysis.hedgePotential.toFixed(0)}/100`} />
                    <div className="md:col-span-2">
                        <DataDisplay label="AI Risk Summary" value={analysis.riskSummary} />
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center h-40 text-gray-400">No analysis available yet.</div>
            )}
        </div>
    );
};

const BacktestHistory: React.FC = () => {
    const { backtestState } = useHFT();

    return (
        <Card title="Backtest History">
             <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                        <tr>
                            <th className="px-4 py-2 text-left">Strategy</th>
                            <th className="px-4 py-2 text-left">Period</th>
                            <th className="px-4 py-2 text-center">Initial Capital</th>
                            <th className="px-4 py-2 text-center">Final Capital</th>
                            <th className="px-4 py-2 text-center">Total Return</th>
                            <th className="px-4 py-2 text-center">Sharpe Ratio</th>
                            <th className="px-4 py-2 text-center">Max Drawdown</th>
                            <th className="px-4 py-2 text-center">Run Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {backtestState.results.length === 0 ? (
                             <tr>
                                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">No backtests run yet.</td>
                            </tr>
                        ) : (
                            backtestState.results.map(res => (
                                <tr key={res.runDate.toISOString() + res.strategyId} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white">{res.strategyId.split('-')[1] || res.strategyId}</td> {/* Display partial ID */}
                                    <td className="px-4 py-2">{formatDate(res.startDate, 'yy-MM-dd')} - {formatDate(res.endDate, 'yy-MM-dd')}</td>
                                    <td className="px-4 py-2 text-center">{formatCurrency(res.initialCapital)}</td>
                                    <td className="px-4 py-2 text-center">{formatCurrency(res.finalCapital)}</td>
                                    <td className={`px-4 py-2 text-center font-medium ${res.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>{res.totalReturn.toFixed(2)}%</td>
                                    <td className="px-4 py-2 text-center">{res.sharpeRatio.toFixed(2)}</td>
                                    <td className="px-4 py-2 text-center text-red-400">{res.maxDrawdown.toFixed(2)}%</td>
                                    <td className="px-4 py-2 text-center text-gray-400">{formatDate(res.runDate)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};


// --- Main Component Export ---
const HFTStrategyBuilderV2: React.FC = () => {
    return (
        <HFTProvider>
            <StrategyBuilder />
        </HFTProvider>
    );
};

export default HFTStrategyBuilderV2;
