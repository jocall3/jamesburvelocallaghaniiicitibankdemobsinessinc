/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useMemo, useCallback, useEffect, useReducer } from 'react';

// --- TYPE DEFINITIONS ---
// Represents a single data source for a synthetic asset.
type Oracle = {
  id: string;
  name: string;
  category: 'Crypto' | 'Stocks' | 'Commodities' | 'Forex' | 'Weather' | 'Custom API';
  currentValue: number;
  symbol: string;
  lastUpdated: string;
  health: 'Healthy' | 'Degraded' | 'Offline';
};

// Represents a component of the synthetic asset's formula.
type OracleWeight = {
  oracleId: string;
  weight: number; // e.g., 0.5 for 50%
};

// Represents the configuration and state of a created synthetic asset.
type SyntheticAsset = {
  id: string;
  name: string;
  symbol: string;
  description: string;
  oracles: OracleWeight[];
  formula: string; // A string representation of the calculation logic
  collateral: {
    minRatio: number; // e.g., 1.5 for 150%
    acceptedTokens: string[]; // e.g., ['USDC', 'ETH']
  };
  fees: {
    mintFee: number; // percentage, e.g., 0.005 for 0.5%
    redeemFee: number; // percentage
  };
  totalSupply: number;
  marketCap: number;
  currentPrice: number;
  creator: string; // Wallet address
  createdAt: string;
  isPaused: boolean;
};

// State for the asset creation wizard.
type WizardState = {
  step: number;
  basicInfo: {
    name: string;
    symbol: string;
    description: string;
  };
  selectedOracles: Oracle[];
  oracleConfiguration: {
    weights: Record<string, number>;
    formula: string;
  };
  collateral: {
    minRatio: number;
    acceptedTokens: string[];
  };
  fees: {
    mintFee: number;
    redeemFee: number;
  };
};

type ChartDataPoint = {
  timestamp: number;
  price: number;
};

// --- MOCK DATA ---
// Simulates a list of available oracles from a registry.
const MOCK_ORACLES: Oracle[] = [
  { id: 'o-001', name: 'Bitcoin/USD', category: 'Crypto', currentValue: 68500.50, symbol: 'BTC', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-002', name: 'Ethereum/USD', category: 'Crypto', currentValue: 3500.75, symbol: 'ETH', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-003', name: 'Apple Inc.', category: 'Stocks', currentValue: 195.30, symbol: 'AAPL', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-004', name: 'NVIDIA Corp.', category: 'Stocks', currentValue: 125.10, symbol: 'NVDA', lastUpdated: new Date().toISOString(), health: 'Degraded' },
  { id: 'o-005', name: 'Gold Ounce', category: 'Commodities', currentValue: 2350.00, symbol: 'XAU', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-006', name: 'Crude Oil (WTI)', category: 'Commodities', currentValue: 80.25, symbol: 'WTI', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-007', name: 'EUR/USD', category: 'Forex', currentValue: 1.08, symbol: 'EURUSD', lastUpdated: new Date().toISOString(), health: 'Offline' },
  { id: 'o-008', name: 'San Francisco Temp', category: 'Weather', currentValue: 18.5, symbol: 'SFO_TEMP_C', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-009', name: 'Global Inflation Index', category: 'Custom API', currentValue: 105.2, symbol: 'GII', lastUpdated: new Date().toISOString(), health: 'Healthy' },
  { id: 'o-010', name: 'Solana/USD', category: 'Crypto', currentValue: 150.45, symbol: 'SOL', lastUpdated: new Date().toISOString(), health: 'Healthy' },
];

// Simulates a list of already created synthetic assets.
const MOCK_INITIAL_ASSETS: SyntheticAsset[] = [
  {
    id: 'syn-001',
    name: 'Blue Chip Crypto Basket',
    symbol: 'sBCC',
    description: 'A basket tracking the weighted average price of Bitcoin (70%) and Ethereum (30%).',
    oracles: [{ oracleId: 'o-001', weight: 0.7 }, { oracleId: 'o-002', weight: 0.3 }],
    formula: '(BTC * 0.7) + (ETH * 0.3)',
    collateral: { minRatio: 1.5, acceptedTokens: ['USDC', 'DAI'] },
    fees: { mintFee: 0.002, redeemFee: 0.003 },
    totalSupply: 150000,
    marketCap: 7245375000,
    currentPrice: 48302.5,
    creator: '0x123...abc',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    isPaused: false,
  },
  {
    id: 'syn-002',
    name: 'Tech Innovation Index',
    symbol: 'sTECH',
    description: 'Tracks leading tech stocks Apple and NVIDIA.',
    oracles: [{ oracleId: 'o-003', weight: 0.6 }, { oracleId: 'o-004', weight: 0.4 }],
    formula: '(AAPL * 0.6) + (NVDA * 0.4)',
    collateral: { minRatio: 2.0, acceptedTokens: ['USDC'] },
    fees: { mintFee: 0.005, redeemFee: 0.005 },
    totalSupply: 50000,
    marketCap: 8359000,
    currentPrice: 167.18,
    creator: '0x456...def',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    isPaused: true,
  },
];

// --- HELPER FUNCTIONS & HOOKS ---
const formatCurrency = (value: number, decimals = 2) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const formatPercentage = (value: number) => {
  return `${(value * 100).toFixed(2)}%`;
};

const simulateApiCall = <T>(data: T, delay = 500): Promise<T> => {
  return new Promise(resolve => setTimeout(() => resolve(data), delay));
};

// A custom hook for managing transactions (mint/redeem/deploy)
const useTransaction = () => {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const execute = async (action: () => Promise<any>, successMessage?: string) => {
    setStatus('pending');
    setError(null);
    try {
      await action();
      setStatus('success');
      // Auto-reset after a few seconds
      setTimeout(() => setStatus('idle'), 3000);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
      setStatus('error');
    }
  };

  const reset = () => {
    setStatus('idle');
    setError(null);
  };

  return { status, error, execute, reset, isPending: status === 'pending' };
};

// --- UI HELPER COMPONENTS ---
// These would typically be in their own files, but are included here to meet the project goal.

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6 ${className}`}>
    {children}
  </div>
);

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ children, className = '', variant = 'primary', ...props }) => {
  const baseClasses = 'px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variantClasses = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500',
    secondary: 'bg-gray-600 text-gray-200 hover:bg-gray-700 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };
  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    <input
      id={id}
      className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      {...props}
    />
  </div>
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <textarea
        id={id}
        rows={3}
        className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        {...props}
      />
    </div>
  );

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode }> = ({ label, id, children, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <select
        id={id}
        className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        {...props}
      >
        {children}
      </select>
    </div>
);

const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
    const sizeClasses = {
        sm: 'h-5 w-5',
        md: 'h-8 w-8',
        lg: 'h-12 w-12',
    };
    return (
        <svg className={`animate-spin text-indigo-400 ${sizeClasses[size]}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    );
};

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4">
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

const Alert: React.FC<{ type: 'success' | 'error' | 'info'; message: string }> = ({ type, message }) => {
    const typeClasses = {
        success: 'bg-green-900 border-green-500 text-green-200',
        error: 'bg-red-900 border-red-500 text-red-200',
        info: 'bg-blue-900 border-blue-500 text-blue-200',
    };
    return (
        <div className={`p-4 border-l-4 rounded-r-lg ${typeClasses[type]}`} role="alert">
            <p>{message}</p>
        </div>
    );
};

const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => {
    return (
        <div className="relative flex flex-col items-center group">
            {children}
            <div className="absolute bottom-0 flex-col items-center hidden mb-6 group-hover:flex">
                <span className="relative z-10 p-2 text-xs leading-none text-white whitespace-no-wrap bg-gray-600 shadow-lg rounded-md">{content}</span>
                <div className="w-3 h-3 -mt-2 rotate-45 bg-gray-600"></div>
            </div>
        </div>
    );
};

// --- ICONS (SVG placeholders) ---
const PlusCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const ChevronRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>;
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>;

// --- FEATURE: ASSET CREATION WIZARD ---

const wizardReducer = (state: WizardState, action: any): WizardState => {
    switch (action.type) {
        case 'NEXT_STEP':
            return { ...state, step: state.step + 1 };
        case 'PREV_STEP':
            return { ...state, step: state.step - 1 };
        case 'SET_BASIC_INFO':
            return { ...state, basicInfo: { ...state.basicInfo, ...action.payload } };
        case 'ADD_ORACLE':
            if (state.selectedOracles.find(o => o.id === action.payload.id)) return state;
            return { ...state, selectedOracles: [...state.selectedOracles, action.payload] };
        case 'REMOVE_ORACLE':
            return { ...state, selectedOracles: state.selectedOracles.filter(o => o.id !== action.payload) };
        case 'SET_ORACLE_CONFIG':
            return { ...state, oracleConfiguration: { ...state.oracleConfiguration, ...action.payload } };
        case 'SET_COLLATERAL':
            return { ...state, collateral: { ...state.collateral, ...action.payload } };
        case 'SET_FEES':
            return { ...state, fees: { ...state.fees, ...action.payload } };
        case 'RESET':
            return getInitialWizardState();
        default:
            throw new Error('Unhandled wizard action');
    }
};

const getInitialWizardState = (): WizardState => ({
    step: 1,
    basicInfo: { name: '', symbol: '', description: '' },
    selectedOracles: [],
    oracleConfiguration: { weights: {}, formula: '' },
    collateral: { minRatio: 1.5, acceptedTokens: ['USDC'] },
    fees: { mintFee: 0.005, redeemFee: 0.005 },
});

const AssetCreationWizard: React.FC<{ onAssetCreate: (asset: SyntheticAsset) => void }> = ({ onAssetCreate }) => {
    const [state, dispatch] = useReducer(wizardReducer, getInitialWizardState());
    const transaction = useTransaction();

    const handleDeploy = () => {
        transaction.execute(async () => {
            await simulateApiCall({}, 1500); // Simulate blockchain deployment
            const newAsset: SyntheticAsset = {
                id: `syn-${Date.now()}`,
                name: state.basicInfo.name,
                symbol: state.basicInfo.symbol,
                description: state.basicInfo.description,
                oracles: Object.entries(state.oracleConfiguration.weights).map(([oracleId, weight]) => ({ oracleId, weight })),
                formula: state.oracleConfiguration.formula,
                collateral: state.collateral,
                fees: state.fees,
                totalSupply: 0,
                marketCap: 0,
                currentPrice: 0, // Will be calculated on first update
                creator: '0x...YOU',
                createdAt: new Date().toISOString(),
                isPaused: false,
            };
            onAssetCreate(newAsset);
            dispatch({ type: 'RESET' });
        });
    };

    const STEPS = [
        { number: 1, name: 'Basic Info' },
        { number: 2, name: 'Oracles' },
        { number: 3, name: 'Formula & Weighting' },
        { number: 4, name: 'Collateral' },
        { number: 5, name: 'Fees' },
        { number: 6, name: 'Review & Deploy' },
    ];

    return (
        <Card className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-2">Create New Synthetic Asset</h2>
            <p className="text-gray-400 mb-6">Follow the steps to define and deploy your custom asset.</p>

            {/* Stepper UI */}
            <div className="flex items-center justify-between mb-8">
                {STEPS.map((step, index) => (
                    <React.Fragment key={step.number}>
                        <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${state.step >= step.number ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
                                {state.step > step.number ? <CheckCircleIcon /> : step.number}
                            </div>
                            <span className={`ml-2 ${state.step >= step.number ? 'text-white' : 'text-gray-400'}`}>{step.name}</span>
                        </div>
                        {index < STEPS.length - 1 && <div className="flex-1 h-0.5 bg-gray-700 mx-4"></div>}
                    </React.Fragment>
                ))}
            </div>

            {/* Wizard Content */}
            <div className="min-h-[400px]">
                {state.step === 1 && <WizardStep1 state={state} dispatch={dispatch} />}
                {state.step === 2 && <WizardStep2 state={state} dispatch={dispatch} />}
                {state.step === 3 && <WizardStep3 state={state} dispatch={dispatch} />}
                {state.step === 4 && <WizardStep4 state={state} dispatch={dispatch} />}
                {state.step === 5 && <WizardStep5 state={state} dispatch={dispatch} />}
                {state.step === 6 && <WizardStep6 state={state} onDeploy={handleDeploy} transactionStatus={transaction.status} />}
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-4 border-t border-gray-700">
                <Button variant="secondary" onClick={() => dispatch({ type: 'PREV_STEP' })} disabled={state.step === 1 || transaction.isPending}>
                    Back
                </Button>
                {state.step < STEPS.length ? (
                    <Button onClick={() => dispatch({ type: 'NEXT_STEP' })} disabled={transaction.isPending}>
                        Next
                    </Button>
                ) : (
                    <Button onClick={handleDeploy} disabled={transaction.isPending}>
                        {transaction.isPending ? <Spinner size="sm" /> : 'Deploy Asset'}
                    </Button>
                )}
            </div>
            {transaction.status === 'success' && <Alert type="success" message="Asset deployed successfully!" />}
            {transaction.error && <Alert type="error" message={transaction.error} />}
        </Card>
    );
};

// --- WIZARD STEPS ---
const WizardStep1: React.FC<{ state: WizardState; dispatch: React.Dispatch<any> }> = ({ state, dispatch }) => (
    <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Asset Details</h3>
        <Input label="Asset Name" id="assetName" placeholder="e.g., Global Tech Index" value={state.basicInfo.name} onChange={e => dispatch({ type: 'SET_BASIC_INFO', payload: { name: e.target.value } })} />
        <Input label="Asset Symbol" id="assetSymbol" placeholder="e.g., sGTI" value={state.basicInfo.symbol} onChange={e => dispatch({ type: 'SET_BASIC_INFO', payload: { symbol: e.target.value.toUpperCase() } })} />
        <Textarea label="Description" id="assetDescription" placeholder="A brief description of what this asset tracks." value={state.basicInfo.description} onChange={e => dispatch({ type: 'SET_BASIC_INFO', payload: { description: e.target.value } })} />
    </div>
);

const WizardStep2: React.FC<{ state: WizardState; dispatch: React.Dispatch<any> }> = ({ state, dispatch }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const availableOracles = useMemo(() => {
        return MOCK_ORACLES.filter(o =>
            o.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (categoryFilter === 'All' || o.category === categoryFilter)
        );
    }, [searchTerm, categoryFilter]);

    return (
        <div>
            <h3 className="text-lg font-semibold text-white mb-4">Select Oracles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Available Oracles */}
                <div>
                    <h4 className="text-md font-medium text-gray-300 mb-2">Available Oracles</h4>
                    <div className="flex gap-2 mb-4">
                        <Input label="" id="searchOracle" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="flex-grow" />
                        <Select label="" id="categoryFilter" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                            <option>All</option>
                            {[...new Set(MOCK_ORACLES.map(o => o.category))].map(c => <option key={c}>{c}</option>)}
                        </Select>
                    </div>
                    <div className="h-64 overflow-y-auto border border-gray-700 rounded-md p-2 space-y-2">
                        {availableOracles.map(oracle => (
                            <div key={oracle.id} className="flex items-center justify-between bg-gray-700 p-2 rounded">
                                <div>
                                    <p className="font-semibold">{oracle.name} ({oracle.symbol})</p>
                                    <p className="text-sm text-gray-400">{oracle.category} - {formatCurrency(oracle.currentValue)}</p>
                                </div>
                                <Button onClick={() => dispatch({ type: 'ADD_ORACLE', payload: oracle })} size="sm" variant="secondary">
                                    <PlusCircleIcon />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Selected Oracles */}
                <div>
                    <h4 className="text-md font-medium text-gray-300 mb-2">Selected Oracles ({state.selectedOracles.length})</h4>
                    <div className="h-72 overflow-y-auto border border-gray-700 rounded-md p-2 space-y-2">
                        {state.selectedOracles.length === 0 ? (
                            <p className="text-gray-500 text-center p-4">No oracles selected.</p>
                        ) : (
                            state.selectedOracles.map(oracle => (
                                <div key={oracle.id} className="flex items-center justify-between bg-gray-900 p-2 rounded">
                                    <div>
                                        <p className="font-semibold">{oracle.name} ({oracle.symbol})</p>
                                        <p className="text-sm text-gray-400">{oracle.category}</p>
                                    </div>
                                    <Button onClick={() => dispatch({ type: 'REMOVE_ORACLE', payload: oracle.id })} size="sm" variant="danger">
                                        <TrashIcon />
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const WizardStep3: React.FC<{ state: WizardState; dispatch: React.Dispatch<any> }> = ({ state, dispatch }) => {
    const handleWeightChange = (oracleId: string, weight: number) => {
        const newWeights = { ...state.oracleConfiguration.weights, [oracleId]: weight };
        dispatch({ type: 'SET_ORACLE_CONFIG', payload: { weights: newWeights } });
    };

    const totalWeight = useMemo(() => {
        return Object.values(state.oracleConfiguration.weights).reduce((sum, w) => sum + (w || 0), 0);
    }, [state.oracleConfiguration.weights]);

    useEffect(() => {
        // Auto-generate a simple weighted formula
        const formula = state.selectedOracles
            .map(o => `(${o.symbol} * ${state.oracleConfiguration.weights[o.id] || 0})`)
            .join(' + ');
        dispatch({ type: 'SET_ORACLE_CONFIG', payload: { formula } });
    }, [state.selectedOracles, state.oracleConfiguration.weights, dispatch]);

    return (
        <div>
            <h3 className="text-lg font-semibold text-white mb-4">Configure Formula & Weighting</h3>
            <div className="space-y-4 mb-6">
                {state.selectedOracles.map(oracle => (
                    <div key={oracle.id} className="flex items-center gap-4">
                        <span className="w-1/3 text-gray-300">{oracle.name}</span>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={state.oracleConfiguration.weights[oracle.id] || 0}
                            onChange={e => handleWeightChange(oracle.id, parseFloat(e.target.value))}
                            className="w-2/3"
                        />
                        <span>{formatPercentage(state.oracleConfiguration.weights[oracle.id] || 0)}</span>
                    </div>
                ))}
            </div>
            <div className={`p-2 rounded text-center font-mono ${totalWeight.toFixed(2) !== '1.00' ? 'bg-yellow-900 text-yellow-200' : 'bg-green-900 text-green-200'}`}>
                Total Weight: {formatPercentage(totalWeight)} {totalWeight.toFixed(2) !== '1.00' && "(Should be 100%)"}
            </div>
            <div className="mt-6">
                <Textarea
                    label="Asset Price Formula"
                    id="assetFormula"
                    value={state.oracleConfiguration.formula}
                    onChange={e => dispatch({ type: 'SET_ORACLE_CONFIG', payload: { formula: e.target.value } })}
                    rows={4}
                    className="font-mono"
                />
                <p className="text-sm text-gray-500 mt-1">
                    Advanced users can edit the formula directly. Use oracle symbols like {state.selectedOracles.map(o => o.symbol).join(', ')}.
                </p>
            </div>
        </div>
    );
};

const WizardStep4: React.FC<{ state: WizardState; dispatch: React.Dispatch<any> }> = ({ state, dispatch }) => {
    const acceptedTokens = ['USDC', 'DAI', 'ETH', 'WBTC'];
    
    const handleTokenToggle = (token: string) => {
        const currentTokens = state.collateral.acceptedTokens;
        const newTokens = currentTokens.includes(token)
            ? currentTokens.filter(t => t !== token)
            : [...currentTokens, token];
        dispatch({ type: 'SET_COLLATERAL', payload: { acceptedTokens: newTokens } });
    };

    return (
        <div>
            <h3 className="text-lg font-semibold text-white mb-4">Collateralization Settings</h3>
            <div className="space-y-6">
                <div>
                    <label htmlFor="minRatio" className="block text-sm font-medium text-gray-300 mb-1">Minimum Collateralization Ratio</label>
                    <div className="flex items-center gap-4">
                        <input
                            type="range"
                            id="minRatio"
                            min="1.1"
                            max="3.0"
                            step="0.05"
                            value={state.collateral.minRatio}
                            onChange={e => dispatch({ type: 'SET_COLLATERAL', payload: { minRatio: parseFloat(e.target.value) } })}
                            className="w-full"
                        />
                        <span className="font-semibold text-lg text-indigo-400">{formatPercentage(state.collateral.minRatio)}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">The minimum value of collateral required to back each synthetic token. Higher is safer.</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Accepted Collateral Tokens</label>
                    <div className="flex flex-wrap gap-2">
                        {acceptedTokens.map(token => (
                            <button
                                key={token}
                                onClick={() => handleTokenToggle(token)}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                    state.collateral.acceptedTokens.includes(token)
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {token}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const WizardStep5: React.FC<{ state: WizardState; dispatch: React.Dispatch<any> }> = ({ state, dispatch }) => (
    <div>
        <h3 className="text-lg font-semibold text-white mb-4">Fee Structure</h3>
        <div className="space-y-6">
            <div>
                <label htmlFor="mintFee" className="block text-sm font-medium text-gray-300 mb-1">Minting Fee</label>
                <div className="flex items-center gap-4">
                    <input
                        type="range"
                        id="mintFee"
                        min="0"
                        max="0.05"
                        step="0.0005"
                        value={state.fees.mintFee}
                        onChange={e => dispatch({ type: 'SET_FEES', payload: { mintFee: parseFloat(e.target.value) } })}
                        className="w-full"
                    />
                    <span className="font-semibold text-lg text-indigo-400">{formatPercentage(state.fees.mintFee)}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">A percentage fee charged when new tokens are minted.</p>
            </div>
            <div>
                <label htmlFor="redeemFee" className="block text-sm font-medium text-gray-300 mb-1">Redemption Fee</label>
                <div className="flex items-center gap-4">
                    <input
                        type="range"
                        id="redeemFee"
                        min="0"
                        max="0.05"
                        step="0.0005"
                        value={state.fees.redeemFee}
                        onChange={e => dispatch({ type: 'SET_FEES', payload: { redeemFee: parseFloat(e.target.value) } })}
                        className="w-full"
                    />
                    <span className="font-semibold text-lg text-indigo-400">{formatPercentage(state.fees.redeemFee)}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">A percentage fee charged when tokens are redeemed for collateral.</p>
            </div>
        </div>
    </div>
);

const WizardStep6: React.FC<{ state: WizardState; onDeploy: () => void; transactionStatus: string }> = ({ state, onDeploy, transactionStatus }) => {
    const { basicInfo, selectedOracles, oracleConfiguration, collateral, fees } = state;
    return (
        <div>
            <h3 className="text-lg font-semibold text-white mb-4">Review and Deploy</h3>
            <div className="space-y-4 bg-gray-900 p-4 rounded-md">
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Name</div>
                    <div className="col-span-2 text-white font-semibold">{basicInfo.name} ({basicInfo.symbol})</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Description</div>
                    <div className="col-span-2 text-white">{basicInfo.description}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Oracles</div>
                    <div className="col-span-2 text-white">{selectedOracles.map(o => `${o.name} (${formatPercentage(oracleConfiguration.weights[o.id] || 0)})`).join(', ')}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Formula</div>
                    <div className="col-span-2 text-indigo-400 font-mono text-sm">{oracleConfiguration.formula}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Collateral Ratio</div>
                    <div className="col-span-2 text-white">{formatPercentage(collateral.minRatio)}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Accepted Collateral</div>
                    <div className="col-span-2 text-white">{collateral.acceptedTokens.join(', ')}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 text-gray-400">Fees</div>
                    <div className="col-span-2 text-white">Mint: {formatPercentage(fees.mintFee)}, Redeem: {formatPercentage(fees.redeemFee)}</div>
                </div>
            </div>
            {transactionStatus === 'pending' && (
                <div className="mt-6 flex flex-col items-center justify-center text-center">
                    <Spinner />
                    <p className="mt-2 text-lg text-indigo-300">Deploying to network...</p>
                    <p className="text-sm text-gray-400">Please confirm the transaction in your wallet.</p>
                </div>
            )}
        </div>
    );
};


// --- FEATURE: ASSET DASHBOARD ---

const AssetDashboard: React.FC<{ assets: SyntheticAsset[]; onUpdateAsset: (asset: SyntheticAsset) => void }> = ({ assets, onUpdateAsset }) => {
    const [selectedAsset, setSelectedAsset] = useState<SyntheticAsset | null>(assets[0] || null);
    const [filter, setFilter] = useState('');

    const filteredAssets = useMemo(() => {
        return assets.filter(a =>
            a.name.toLowerCase().includes(filter.toLowerCase()) ||
            a.symbol.toLowerCase().includes(filter.toLowerCase())
        );
    }, [assets, filter]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Asset List */}
            <div className="lg:col-span-1">
                <Card>
                    <h2 className="text-xl font-bold text-white mb-4">My Synthetic Assets</h2>
                    <Input label="" id="assetFilter" placeholder="Filter assets..." value={filter} onChange={e => setFilter(e.target.value)} className="mb-4" />
                    <div className="max-h-[70vh] overflow-y-auto space-y-2">
                        {filteredAssets.map(asset => (
                            <div
                                key={asset.id}
                                onClick={() => setSelectedAsset(asset)}
                                className={`p-3 rounded-lg cursor-pointer transition-colors ${selectedAsset?.id === asset.id ? 'bg-indigo-900 border border-indigo-500' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <p className="font-bold">{asset.name} ({asset.symbol})</p>
                                    {asset.isPaused && <span className="text-xs bg-yellow-600 text-white px-2 py-1 rounded-full">Paused</span>}
                                </div>
                                <p className="text-lg font-mono text-green-400">{formatCurrency(asset.currentPrice)}</p>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Asset Detail View */}
            <div className="lg:col-span-2">
                {selectedAsset ? (
                    <DashboardDetailView asset={selectedAsset} onUpdateAsset={onUpdateAsset} />
                ) : (
                    <Card className="flex items-center justify-center h-full">
                        <p className="text-gray-400">Select an asset to view details.</p>
                    </Card>
                )}
            </div>
        </div>
    );
};

const DashboardDetailView: React.FC<{ asset: SyntheticAsset; onUpdateAsset: (asset: SyntheticAsset) => void }> = ({ asset, onUpdateAsset }) => {
    const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
    const [timeframe, setTimeframe] = useState('1M');
    const [isManageModalOpen, setManageModalOpen] = useState(false);
    const transaction = useTransaction();

    useEffect(() => {
        // Mock fetching chart data
        const generateData = () => {
            const data = [];
            let price = asset.currentPrice;
            for (let i = 30; i >= 0; i--) {
                data.push({
                    timestamp: Date.now() - i * 24 * 60 * 60 * 1000,
                    price: price * (1 + (Math.random() - 0.5) * 0.1),
                });
                price *= (1 + (Math.random() - 0.5) * 0.02);
            }
            setChartData(data);
        };
        generateData();
    }, [asset, timeframe]);

    const handleTogglePause = () => {
        transaction.execute(async () => {
            await simulateApiCall({}, 800);
            onUpdateAsset({ ...asset, isPaused: !asset.isPaused });
            setManageModalOpen(false);
        });
    };

    const oraclesWithDetails = useMemo(() => {
        return asset.oracles.map(o => {
            const oracleDetail = MOCK_ORACLES.find(mo => mo.id === o.oracleId);
            return { ...o, ...oracleDetail };
        });
    }, [asset.oracles]);

    return (
        <div className="space-y-6">
            <Card>
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-bold text-white">{asset.name} ({asset.symbol})</h2>
                        <p className="text-gray-400">{asset.description}</p>
                    </div>
                    <Button variant="secondary" onClick={() => setManageModalOpen(true)}>Manage</Button>
                </div>
                <div className="mt-4">
                    <span className="text-4xl font-mono text-green-400">{formatCurrency(asset.currentPrice)}</span>
                    {/* Placeholder for 24h change */}
                    <span className="ml-4 text-lg text-red-400">-2.5%</span>
                </div>
            </Card>

            <Card>
                <h3 className="text-xl font-bold text-white mb-4">Price Chart</h3>
                {/* This is a placeholder for a real charting library like Recharts or Chart.js */}
                <div className="h-64 bg-gray-900 rounded-md flex items-center justify-center">
                    <p className="text-gray-500">Chart Placeholder</p>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-xl font-bold text-white mb-4">Key Metrics</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between"><span className="text-gray-400">Market Cap</span><span className="font-mono">{formatCurrency(asset.marketCap, 0)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Total Supply</span><span className="font-mono">{asset.totalSupply.toLocaleString()} {asset.symbol}</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Collateral Ratio</span><span className="font-mono">{formatPercentage(asset.collateral.minRatio)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Mint Fee</span><span className="font-mono">{formatPercentage(asset.fees.mintFee)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Redeem Fee</span><span className="font-mono">{formatPercentage(asset.fees.redeemFee)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Status</span><span>{asset.isPaused ? 'Paused' : 'Active'}</span></div>
                    </div>
                </Card>
                <Card>
                    <h3 className="text-xl font-bold text-white mb-4">Oracle Breakdown</h3>
                    <div className="space-y-3">
                        {oraclesWithDetails.map(o => (
                            <div key={o.id} className="flex justify-between items-center">
                                <div>
                                    <p>{o.name} ({formatPercentage(o.weight)})</p>
                                    <p className={`text-sm ${o.health === 'Healthy' ? 'text-green-400' : o.health === 'Degraded' ? 'text-yellow-400' : 'text-red-400'}`}>{o.health}</p>
                                </div>
                                <span className="font-mono">{formatCurrency(o.currentValue || 0)}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            <Modal isOpen={isManageModalOpen} onClose={() => setManageModalOpen(false)} title={`Manage ${asset.symbol}`}>
                <div className="space-y-4">
                    <p className="text-gray-300">Perform administrative actions on this synthetic asset. These actions may require DAO approval.</p>
                    <Button
                        variant={asset.isPaused ? 'primary' : 'danger'}
                        onClick={handleTogglePause}
                        disabled={transaction.isPending}
                        className="w-full"
                    >
                        {transaction.isPending ? <Spinner size="sm" /> : asset.isPaused ? `Resume Minting for ${asset.symbol}` : `Pause Minting for ${asset.symbol}`}
                    </Button>
                    {/* More management actions can be added here */}
                    <Button variant="secondary" disabled className="w-full">Update Fee Structure (Coming Soon)</Button>
                    <Button variant="secondary" disabled className="w-full">Propose Delisting (Coming Soon)</Button>
                    {transaction.error && <Alert type="error" message={transaction.error} />}
                </div>
            </Modal>
        </div>
    );
};


// --- FEATURE: MINT & REDEEM INTERFACE ---

const MintRedeemInterface: React.FC<{ assets: SyntheticAsset[]; onUpdateAsset: (asset: SyntheticAsset) => void }> = ({ assets, onUpdateAsset }) => {
    const [mode, setMode] = useState<'mint' | 'redeem'>('mint');
    const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || '');
    const [amount, setAmount] = useState('');
    const transaction = useTransaction();

    const selectedAsset = useMemo(() => assets.find(a => a.id === selectedAssetId), [assets, selectedAssetId]);

    const collateralRequired = useMemo(() => {
        if (!selectedAsset || !amount || mode !== 'mint') return 0;
        return parseFloat(amount) * selectedAsset.currentPrice * selectedAsset.collateral.minRatio;
    }, [selectedAsset, amount, mode]);

    const collateralReturned = useMemo(() => {
        if (!selectedAsset || !amount || mode !== 'redeem') return 0;
        return parseFloat(amount) * selectedAsset.currentPrice * (1 - selectedAsset.fees.redeemFee);
    }, [selectedAsset, amount, mode]);

    const handleSubmit = () => {
        if (!selectedAsset || !amount) return;

        transaction.execute(async () => {
            await simulateApiCall({}, 1200);
            const numericAmount = parseFloat(amount);
            const updatedAsset = { ...selectedAsset };

            if (mode === 'mint') {
                updatedAsset.totalSupply += numericAmount;
                updatedAsset.marketCap = updatedAsset.totalSupply * updatedAsset.currentPrice;
            } else {
                updatedAsset.totalSupply -= numericAmount;
                updatedAsset.marketCap = updatedAsset.totalSupply * updatedAsset.currentPrice;
            }
            onUpdateAsset(updatedAsset);
            setAmount('');
        });
    };

    return (
        <Card className="max-w-lg mx-auto">
            <div className="flex border-b border-gray-700 mb-6">
                <button onClick={() => setMode('mint')} className={`flex-1 py-3 text-lg font-semibold transition-colors ${mode === 'mint' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}>
                    Mint
                </button>
                <button onClick={() => setMode('redeem')} className={`flex-1 py-3 text-lg font-semibold transition-colors ${mode === 'redeem' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}>
                    Redeem
                </button>
            </div>

            <div className="space-y-6">
                <Select label="Select Asset" id="assetSelect" value={selectedAssetId} onChange={e => setSelectedAssetId(e.target.value)}>
                    {assets.map(asset => <option key={asset.id} value={asset.id}>{asset.name} ({asset.symbol})</option>)}
                </Select>

                {selectedAsset && (
                    <>
                        <Input
                            label={`Amount of ${selectedAsset.symbol} to ${mode}`}
                            id="mintRedeemAmount"
                            type="number"
                            placeholder="0.0"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                        />

                        <div className="bg-gray-900 p-4 rounded-md space-y-3">
                            {mode === 'mint' && (
                                <>
                                    <div className="flex justify-between"><span className="text-gray-400">Required Collateral</span><span className="font-mono">{formatCurrency(collateralRequired)}</span></div>
                                    <Select label="Collateral Type" id="collateralType">
                                        {selectedAsset.collateral.acceptedTokens.map(token => <option key={token}>{token}</option>)}
                                    </Select>
                                </>
                            )}
                            {mode === 'redeem' && (
                                <div className="flex justify-between"><span className="text-gray-400">Collateral to Receive</span><span className="font-mono">{formatCurrency(collateralReturned)}</span></div>
                            )}
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Fee</span>
                                <span className="font-mono">{formatPercentage(mode === 'mint' ? selectedAsset.fees.mintFee : selectedAsset.fees.redeemFee)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Current Price</span>
                                <span className="font-mono">{formatCurrency(selectedAsset.currentPrice)}</span>
                            </div>
                        </div>

                        <Button onClick={handleSubmit} disabled={!amount || transaction.isPending || selectedAsset.isPaused} className="w-full text-lg">
                            {transaction.isPending ? <Spinner size="sm" /> : selectedAsset.isPaused ? 'Minting Paused' : `Confirm ${mode.charAt(0).toUpperCase() + mode.slice(1)}`}
                        </Button>

                        {transaction.status === 'success' && <Alert type="success" message={`Successfully ${mode}ed ${amount} ${selectedAsset.symbol}!`} />}
                        {transaction.error && <Alert type="error" message={transaction.error} />}
                    </>
                )}
            </div>
        </Card>
    );
};


// --- MAIN COMPONENT ---

type View = 'dashboard' | 'create' | 'mint_redeem';

const SyntheticAssetForge: React.FC = () => {
    const [activeView, setActiveView] = useState<View>('dashboard');
    const [assets, setAssets] = useState<SyntheticAsset[]>(MOCK_INITIAL_ASSETS);

    const handleAssetCreate = (newAsset: SyntheticAsset) => {
        setAssets(prev => [...prev, newAsset]);
        setActiveView('dashboard');
    };

    const handleUpdateAsset = (updatedAsset: SyntheticAsset) => {
        setAssets(prev => prev.map(a => a.id === updatedAsset.id ? updatedAsset : a));
    };

    const TABS: { id: View; label: string }[] = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'create', label: 'Create Asset' },
        { id: 'mint_redeem', label: 'Mint / Redeem' },
    ];

    return (
        <div className="bg-gray-900 text-white min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold tracking-tight text-white">Synthetic Asset Forge</h1>
                    <p className="mt-2 text-lg text-gray-400">Your all-in-one platform for creating, managing, and trading custom synthetic assets.</p>
                </header>

                {/* Main Navigation Tabs */}
                <div className="border-b border-gray-700 mb-8">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveView(tab.id)}
                                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeView === tab.id
                                        ? 'border-indigo-500 text-indigo-400'
                                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content Area */}
                <main>
                    {activeView === 'dashboard' && <AssetDashboard assets={assets} onUpdateAsset={handleUpdateAsset} />}
                    {activeView === 'create' && <AssetCreationWizard onAssetCreate={handleAssetCreate} />}
                    {activeView === 'mint_redeem' && <MintRedeemInterface assets={assets} onUpdateAsset={handleUpdateAsset} />}
                </main>
            </div>
        </div>
    );
};

export default SyntheticAssetForge;