import React, { createContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import type { 
    Transaction, Asset, BudgetCategory, GamificationState, IllusionType, LinkedAccount, 
    QuantumWeaverState, AIPlan, AIQuestion, Subscription, CreditScore, UpcomingBill, 
    SavingsGoal, MarketMover, MarketplaceProduct, FinancialGoal, AIGoalPlan, CryptoAsset, 
    VirtualCard, PaymentOperation, AIInsight, CorporateCard, CorporateTransaction, 
    RewardPoints, Notification, NFTAsset, RewardItem, APIStatus, CreditFactor, 
    CorporateCardControls, Counterparty, PaymentOrder, Invoice, ComplianceCase, 
    LedgerAccount, UserPreferences, RecurringContribution, Contribution, LinkedGoal, 
    EIP6963ProviderDetail, MarqetaCardProduct, Account, SecurityScoreMetric,
    AuditLogEntry, ThreatAlert, DataSharingPolicy, APIKey, TrustedContact, 
    SecurityAwarenessModule, TransactionRule, UserProfile, HFTBot, MarketData, Trade,
    SystemAlert, AIDueDiligenceData, CapTableData
} from '../types';
import { View, WeaverStage } from '../types';
import {
    mockAIDueDiligenceData,
    mockCapTableData,
    mockSubscriptions,
    mockUpcomingBills,
    mockMarketMovers,
    mockCryptoAssets,
    mockPaymentOperations,
    mockVirtualCard,
    mockAIInsights,
    mockNFTAssets,
    mockRewardItems,
    mockAPIStatus,
    mockUserPreferences,
    mockCorporateTransactions,
    mockComplianceCases,
    mockDataSharingPolicies,
    mockAPIKeys,
    mockTrustedContacts,
    mockSecurityAwarenessModules,
    mockTransactionRules,
    mockCreditFactors,
    mockMarketplaceProducts,
    mockSavingsGoals,
    mockAIPlans,
    mockAIQuestions
} from '../data/mockData';

// --- INITIAL MOCK DATA GENERATION ---

const generateSimpleUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const INITIAL_TRANSACTIONS: Transaction[] = [
    { id: 't1', type: 'expense', category: 'Dining', description: 'Omakase Dinner at Sukiyabashi Jiro', amount: 1250.00, date: new Date().toISOString(), carbonFootprint: 35, status: 'cleared' },
    { id: 't2', type: 'expense', category: 'Travel', description: 'First Class, Emirates (DXB-JFK)', amount: 14800.00, date: new Date(Date.now() - 86400000 * 2).toISOString(), carbonFootprint: 2500, status: 'cleared' },
    { id: 't3', type: 'income', category: 'income', description: 'Project Sovereign: Milestone 1', amount: 75000.00, date: new Date(Date.now() - 172800000 * 3).toISOString(), status: 'cleared' },
    { id: 't4', type: 'expense', category: 'Services', description: 'Quantum Computing Cloud Subscription', amount: 5000.00, date: new Date(Date.now() - 86400000 * 5).toISOString(), carbonFootprint: 150, status: 'pending' },
    { id: 't5', type: 'investment', category: 'investment', description: 'Seed Round: "ChronoLeap Dynamics"', amount: 250000.00, date: new Date(Date.now() - 86400000 * 10).toISOString(), status: 'cleared' },
];

const INITIAL_ASSETS: Asset[] = [
    { id: 'a1', name: 'Global Tech ETF (VGT)', value: 125000, color: '#0088FE', assetClass: 'Stocks', riskLevel: 'Medium' },
    { id: 'a2', name: 'Bitcoin Cold Storage', value: 320000, color: '#00C49F', assetClass: 'Crypto', riskLevel: 'High' },
    { id: 'a3', name: 'Angel Portfolio (5 startups)', value: 750000, color: '#FFBB28', assetClass: 'Venture', riskLevel: 'Very High' },
    { id: 'a4', name: 'Cash & Equivalents', value: 150000, color: '#FF8042', assetClass: 'Cash', riskLevel: 'Low' },
    { id: 'a5', name: 'Real Estate: Geneva', value: 2500000, color: '#AF19FF', assetClass: 'Real Estate', riskLevel: 'Low' },
];

const INITIAL_FINANCIAL_GOALS: FinancialGoal[] = [
    { 
        id: 'g1', 
        name: 'Private Island Acquisition', 
        targetAmount: 15000000, 
        currentAmount: 3250000, 
        targetDate: '2030-01-01', 
        iconName: 'island', 
        startDate: '2020-01-01',
        status: 'on_track',
        riskProfile: 'aggressive',
        contributions: [
            { id: 'c1', amount: 250000, date: '2022-01-15', type: 'lump_sum' },
            { id: 'c2', amount: 15000, date: '2022-02-01', type: 'recurring' }
        ],
        recurringContributions: [],
        linkedGoals: [],
        plan: {
            summary: "Aggressive growth portfolio targeting 12% annual returns, supplemented by quarterly lump-sum contributions from vested equity.",
            actionableSteps: [
                { step: "Allocate 60% of investment capital to high-growth tech and biotech stocks.", completed: true },
                { step: "Establish automated monthly investment of $25,000.", completed: true },
                { step: "Rebalance portfolio semi-annually to maintain risk profile.", completed: false },
            ]
        }
    }
];

const INITIAL_CORPORATE_CARDS: CorporateCard[] = [
    { id: 'cc1', cardholderName: 'Project Lead', last4: '9876', expirationDate: '12/28', issuer: 'Sovereign Bank', status: 'Active', frozen: false, controls: { spendingLimit: 100000, allowedCategories: ['Travel', 'Software', 'R&D'] } },
    { id: 'cc2', cardholderName: 'R&D Team', last4: '5432', expirationDate: '11/27', issuer: 'Sovereign Bank', status: 'Active', frozen: true, controls: { spendingLimit: 50000, allowedCategories: ['Software', 'Hardware'] } }
];

const INITIAL_HFT_BOTS: HFTBot[] = [
    { id: 'hft1', name: 'Arbitrage Alpha', status: 'active', strategy: 'Cross-Exchange Arbitrage', uptime: '99.98%', pnl: 125034.50, tradesPerMinute: 850 },
    { id: 'hft2', name: 'Momentum Maverick', status: 'inactive', strategy: 'Trend Following', uptime: '99.95%', pnl: -15234.20, tradesPerMinute: 300 },
];

// --- INTERFACES ---

interface IDataContext {
  // Core Data & State
  activeView: View;
  userProfile: UserProfile;
  transactions: Transaction[];
  assets: Asset[];
  financialGoals: FinancialGoal[];
  gamification: GamificationState;
  impactData: { treesPlanted: number; spendingForNextTree: number; progressToNextTree: number; };
  customBackgroundUrl: string | null;
  activeIllusion: IllusionType;
  linkedAccounts: LinkedAccount[];
  subscriptions: Subscription[];
  creditScore: CreditScore;
  upcomingBills: UpcomingBill[];
  marketMovers: MarketMover[];
  cryptoAssets: CryptoAsset[];
  paymentOperations: PaymentOperation[];
  walletInfo: any | null;
  virtualCard: VirtualCard | null;
  detectedProviders: EIP6963ProviderDetail[];
  aiInsights: AIInsight[];
  isInsightsLoading: boolean;
  notifications: Notification[];
  isImportingData: boolean;
  nftAssets: NFTAsset[];
  rewardItems: RewardItem[];
  apiStatus: APIStatus[];
  userPreferences: UserPreferences;
  systemAlert: SystemAlert | null;
  marketplaceProducts: MarketplaceProduct[];
  savingsGoals: SavingsGoal[];
  aiPlans: AIPlan[];
  aiQuestions: AIQuestion[];
  aiDueDiligenceData: AIDueDiligenceData;
  capTableData: CapTableData;

  // Setters & Actions
  setActiveView: (view: View) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCustomBackgroundUrl: (url: string) => void;
  setActiveIllusion: (illusion: IllusionType) => void;
  unlinkAccount: (id: string) => void;
  handlePlaidSuccess: (publicToken: string, metadata: any) => void;
  markNotificationRead: (id: string | number) => void;
  showSystemAlert: (message: string, type: 'info' | 'warning' | 'error' | 'success', duration?: number) => void;

  // API Keys Management
  geminiApiKey: string | null;
  modernTreasuryApiKey: string | null;
  modernTreasuryOrganizationId: string | null;
  plaidApiKey: string | null;
  stripeApiKey: string | null;
  marqetaApiKey: string | null;
  marqetaApiToken: string | null;
  marqetaApiSecret: string | null;
  setGeminiApiKey: (key: string) => void;
  setModernTreasuryApiKey: (key: string) => void;
  setModernTreasuryOrganizationId: (id: string) => void;
  setPlaidApiKey: (key: string) => void;
  setStripeApiKey: (key: string) => void;
  setMarqetaApiKey: (key: string) => void;

  // Marqeta (Card Issuing)
  marqetaCardProducts: MarqetaCardProduct[];
  isMarqetaLoading: boolean;
  fetchMarqetaProducts: () => Promise<void>;
  setMarqetaCredentials: (user: string, pass: string) => void;
  issueCard: (cardProductId: string, userId: string) => Promise<void>;

  // Quantum Weaver (AI Venture Capital)
  weaverState: QuantumWeaverState;
  pitchBusinessPlan: (plan: string) => Promise<void>;
  simulateTestPass: () => Promise<void>;

  // Financial Goals
  addFinancialGoal: (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount' | 'contributions' | 'recurringContributions' | 'linkedGoals' | 'status'>) => void;
  updateFinancialGoal: (goalId: string, updates: Partial<FinancialGoal>) => void;
  contributeToGoal: (goalId: string, amount: number, type: Contribution['type']) => void;
  generateGoalPlan: (goalId: string) => Promise<void>;
  addRecurringContributionToGoal: (goalId: string, contribution: Omit<RecurringContribution, 'id'>) => void;
  updateRecurringContributionInGoal: (goalId: string, contributionId: string, updates: Partial<RecurringContribution>) => void;
  deleteRecurringContributionFromGoal: (goalId: string, contributionId: string) => void;
  linkGoals: (sourceGoalId: string, targetGoalId: string, relationshipType: LinkedGoal['relationshipType'], triggerAmount?: number) => void;
  unlinkGoals: (sourceGoalId: string, targetGoalId: string) => void;

  // Crypto & Web3
  connectWallet: (providerDetail: any) => Promise<void>;
  disconnectWallet: () => void;
  buyCrypto: (usdAmount: number, cryptoTicker: string) => Promise<void>;
  mintNFT: (name: string, imageUrl: string, description: string) => Promise<void>;
  mintToken: (name: string, ticker: string, amount: number) => Promise<void>;

  // Corporate Treasury
  corporateCards: CorporateCard[];
  corporateTransactions: CorporateTransaction[];
  counterparties: Counterparty[];
  paymentOrders: PaymentOrder[];
  invoices: Invoice[];
  ledgerAccounts: LedgerAccount[];
  isLedgerAccountsLoading: boolean;
  ledgerAccountsError: string | null;
  toggleCorporateCardFreeze: (cardId: string) => void;
  updateCorporateCardControls: (cardId: string, newControls: CorporateCardControls) => void;
  initiatePayment: (details: Omit<PaymentOperation, 'id' | 'status' | 'date'>) => void;
  addCounterparty: (data: Omit<Counterparty, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  fetchLedgerAccounts: () => Promise<void>;

  // High-Frequency Trading (HFT)
  hftBots: HFTBot[];
  marketData: MarketData[];
  tradeHistory: Trade[];
  createHFTBot: (botConfig: Omit<HFTBot, 'id' | 'uptime' | 'pnl' | 'tradesPerMinute'>) => void;
  toggleHFTBot: (botId: string) => void;
  updateHFTBotStrategy: (botId: string, newStrategy: string) => void;

  // Rewards & Gamification
  rewardPoints: RewardPoints;
  redeemReward: (item: RewardItem) => boolean;

  // Security & Compliance
  securityMetrics: SecurityScoreMetric[];
  auditLogs: AuditLogEntry[];
  threatAlerts: ThreatAlert[];
  complianceCases: ComplianceCase[];
  dataSharingPolicies: DataSharingPolicy[];
  apiKeys: APIKey[];
  trustedContacts: TrustedContact[];
  securityAwarenessModules: SecurityAwarenessModule[];
  transactionRules: TransactionRule[];
  creditFactors: CreditFactor[];
  getUserSecurityProfile: () => Promise<any>;
}

export const DataContext = createContext<IDataContext | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- CORE STATE ---
  const [activeView, setActiveView] = useState<View>(View.Dashboard);
  const [userProfile, setUserProfile] = useState<UserProfile>({ name: 'The Visionary', email: 'visionary@sovereign.ai', role: 'Architect' });
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [financialGoals, setFinancialGoals] = useState<FinancialGoal[]>(INITIAL_FINANCIAL_GOALS);
  const [systemAlert, setSystemAlert] = useState<SystemAlert | null>(null);

  // --- API KEYS STATE ---
  const [geminiApiKey, setGeminiApiKeyState] = useState<string | null>(() => localStorage.getItem('geminiApiKey'));
  const [modernTreasuryApiKey, setModernTreasuryApiKeyState] = useState<string | null>(() => localStorage.getItem('modernTreasuryApiKey'));
  const [modernTreasuryOrganizationId, setModernTreasuryOrganizationIdState] = useState<string | null>(() => localStorage.getItem('modernTreasuryOrganizationId'));
  const [plaidApiKey, setPlaidApiKeyState] = useState<string | null>(() => localStorage.getItem('plaidApiKey'));
  const [stripeApiKey, setStripeApiKeyState] = useState<string | null>(() => localStorage.getItem('stripeApiKey'));
  const [marqetaApiKey, setMarqetaApiKeyState] = useState<string | null>(() => localStorage.getItem('marqetaApiKey'));
  const [marqetaApiToken, setMarqetaApiToken] = useState<string | null>(localStorage.getItem('marqetaApiToken'));
  const [marqetaApiSecret, setMarqetaApiSecret] = useState<string | null>(localStorage.getItem('marqetaApiSecret'));

  // --- UI & PERSONALIZATION STATE ---
  const [customBackgroundUrl, setCustomBackgroundUrlState] = useState<string | null>(localStorage.getItem('customBackgroundUrl'));
  const [activeIllusion, setActiveIllusionState] = useState<IllusionType>((localStorage.getItem('activeIllusion') as IllusionType) || 'none');
  
  // --- SUB-APP: WEALTH & PLANNING STATE ---
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [creditScore] = useState<CreditScore>({ score: 825, history: [], rating: 'Exceptional', change: 15 });
  const [creditFactors] = useState<CreditFactor[]>([
      { id: 'f1', name: 'Payment History', status: 'Excellent', impact: 'High', description: '100% on-time payments across all accounts.' },
      { id: 'f2', name: 'Credit Utilization', status: 'Excellent', impact: 'High', description: '8% utilization ratio, well below the 30% guideline.' },
      { id: 'f3', name: 'Length of Credit History', status: 'Good', impact: 'Medium', description: 'Average account age of 8.5 years.' },
  ]);

  // --- SUB-APP: CORPORATE TREASURY STATE ---
  const [corporateCards, setCorporateCards] = useState<CorporateCard[]>(INITIAL_CORPORATE_CARDS);
  const [corporateTransactions, setCorporateTransactions] = useState<CorporateTransaction[]>([]);
  const [counterparties, setCounterparties] = useState<Counterparty[]>([]);
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [ledgerAccounts, setLedgerAccounts] = useState<LedgerAccount[]>([]);
  const [isLedgerAccountsLoading, setIsLedgerAccountsLoading] = useState(false);
  const [ledgerAccountsError, setLedgerAccountsError] = useState<string | null>(null);

  // --- SUB-APP: HIGH-FREQUENCY TRADING (HFT) STATE ---
  const [hftBots, setHftBots] = useState<HFTBot[]>(INITIAL_HFT_BOTS);
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);

  // --- SUB-APP: QUANTUM WEAVER STATE ---
  const [weaverState, setWeaverState] = useState<QuantumWeaverState>({
      stage: WeaverStage.Idle,
      currentValuation: 0,
      equityOffered: 0,
      feedback: [],
      fundingRaised: 0,
      pitch: ""
  });

  // --- SUB-APP: MARQETA CARD ISSUING STATE ---
  const [marqetaCardProducts, setMarqetaCardProducts] = useState<MarqetaCardProduct[]>([]);
  const [isMarqetaLoading, setIsMarqetaLoading] = useState(false);

  // --- OTHER MOCKED/STATIC STATE ---
  const [gamification, setGamification] = useState<GamificationState>({ score: 1250, level: 7, levelName: "Sovereign Visionary", progress: 80, credits: 5000 });
  const [impactData] = useState({ treesPlanted: 212, spendingForNextTree: 110, progressToNextTree: 65 });
  const [notifications, setNotifications] = useState<Notification[]>([
      { id: 1, message: 'Your "Private Island" goal is 25% funded!', read: false, type: 'goal_progress', date: new Date().toISOString() },
      { id: 2, message: 'HFT Bot "Arbitrage Alpha" has been activated.', read: true, type: 'hft_alert', date: new Date(Date.now() - 3600000).toISOString() },
  ]);
  const [rewardPoints, setRewardPoints] = useState<RewardPoints>({ balance: 15200, lastEarned: 500, lastRedeemed: 2500, currency: 'SP' });
  const [securityMetrics] = useState<SecurityScoreMetric[]>([{ metricName: 'OverallSecurityScore', currentValue: '0.95' }]);
  const [auditLogs] = useState<AuditLogEntry[]>([]);
  const [threatAlerts] = useState<ThreatAlert[]>([]);
  const [dataSharingPolicies] = useState<DataSharingPolicy[]>([]);
  const [apiKeys] = useState<APIKey[]>([]);
  const [trustedContacts] = useState<TrustedContact[]>([]);
  const [securityAwarenessModules] = useState<SecurityAwarenessModule[]>([]);
  const [transactionRules] = useState<TransactionRule[]>([]);

  // --- EFFECTS ---

  // HFT Market Data Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData([
        { symbol: 'BTC/USD', price: 68000 + (Math.random() - 0.5) * 500, change24h: 2.5 },
        { symbol: 'ETH/USD', price: 3500 + (Math.random() - 0.5) * 100, change24h: 1.8 },
        { symbol: 'SOV/USD', price: 150 + (Math.random() - 0.5) * 10, change24h: 7.2 },
      ]);
      // Simulate a trade from an active bot
      const activeBot = hftBots.find(b => b.status === 'active');
      if (activeBot) {
        const newTrade: Trade = {
          id: generateSimpleUUID(),
          botId: activeBot.id,
          symbol: 'BTC/USD',
          type: Math.random() > 0.5 ? 'buy' : 'sell',
          amount: Math.random() * 0.1,
          price: 68000 + (Math.random() - 0.5) * 500,
          timestamp: new Date().toISOString()
        };
        setTradeHistory(prev => [newTrade, ...prev.slice(0, 99)]);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [hftBots]);

  // --- CORE ACTIONS ---
  const showSystemAlert = (message: string, type: SystemAlert['type'], duration: number = 5000) => {
    const id = generateSimpleUUID();
    setSystemAlert({ id, message, type });
    setTimeout(() => {
        setSystemAlert(current => (current?.id === id ? null : current));
    }, duration);
  };
  const setActiveViewAndNotify = (view: View) => {
    showSystemAlert(`Navigating to ${view.charAt(0).toUpperCase() + view.slice(1)}`, 'info', 2000);
    setActiveView(view);
  };
  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...tx, id: generateSimpleUUID() };
    setTransactions(prev => [newTx, ...prev]);
    showSystemAlert(`Transaction logged: ${tx.description}`, 'success');
  };
  const setCustomBackgroundUrl = (url: string) => {
    localStorage.setItem('customBackgroundUrl', url);
    setCustomBackgroundUrlState(url);
    if (url) setActiveIllusionState('none');
  };
  const setActiveIllusion = (illusion: IllusionType) => {
    localStorage.setItem('activeIllusion', illusion);
    setActiveIllusionState(illusion);
    if (illusion !== 'none') setCustomBackgroundUrlState(null);
  };
  const unlinkAccount = (id: string) => {
    setLinkedAccounts(prev => prev.filter(a => a.id !== id));
    showSystemAlert('Account unlinked successfully.', 'warning');
  };
  const handlePlaidSuccess = (publicToken: string, metadata: any) => {
    const newAccount: LinkedAccount = {
        id: metadata.institution.institution_id + Date.now(),
        name: metadata.institution.name,
        mask: metadata.accounts[0].mask,
        institutionId: metadata.institution.institution_id,
        status: 'active',
        type: metadata.accounts[0].subtype
    };
    setLinkedAccounts(prev => [...prev, newAccount]);
    showSystemAlert(`Successfully linked ${newAccount.name}.`, 'success');
  };
  const markNotificationRead = (id: string | number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // --- API KEY MANAGEMENT ---
  const setGeminiApiKey = (key: string) => { localStorage.setItem('geminiApiKey', key); setGeminiApiKeyState(key); };
  const setModernTreasuryApiKey = (key: string) => { localStorage.setItem('modernTreasuryApiKey', key); setModernTreasuryApiKeyState(key); };
  const setModernTreasuryOrganizationId = (id: string) => { localStorage.setItem('modernTreasuryOrganizationId', id); setModernTreasuryOrganizationIdState(id); };
  const setPlaidApiKey = (key: string) => { localStorage.setItem('plaidApiKey', key); setPlaidApiKeyState(key); };
  const setStripeApiKey = (key: string) => { localStorage.setItem('stripeApiKey', key); setStripeApiKeyState(key); };
  const setMarqetaApiKey = (key: string) => { localStorage.setItem('marqetaApiKey', key); setMarqetaApiKeyState(key); };
  const setMarqetaCredentials = (user: string, pass: string) => {
      localStorage.setItem('marqetaApiToken', user);
      localStorage.setItem('marqetaApiSecret', pass);
      setMarqetaApiToken(user);
      setMarqetaApiSecret(pass);
      showSystemAlert('Marqeta credentials updated.', 'info');
  };

  // --- MARQETA ACTIONS ---
  const fetchMarqetaProducts = async () => {
      if (!marqetaApiToken || !marqetaApiSecret) {
          showSystemAlert('Marqeta credentials are not set.', 'error');
          return;
      }
      setIsMarqetaLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      const mockData: MarqetaCardProduct = { token: "prod_sovereign_reloadable", name: "Sovereign Reloadable Virtual", active: true, start_date: "2024-01-01", config: {} as any, created_time: "", last_modified_time: "" };
      setMarqetaCardProducts([mockData]);
      setIsMarqetaLoading(false);
      showSystemAlert('Fetched Marqeta card products.', 'success');
  };
  const issueCard = async () => { showSystemAlert('Card issuance simulated.', 'success'); };

  // --- QUANTUM WEAVER ACTIONS ---
  const pitchBusinessPlan = async (plan: string) => {
    setWeaverState(prev => ({ ...prev, stage: WeaverStage.Analyzing, pitch: plan, feedback: ['Analyzing market viability...'] }));
    await new Promise(r => setTimeout(r, 2000));
    setWeaverState(prev => ({ ...prev, stage: WeaverStage.Valuating, feedback: [...prev.feedback, 'Market viability: Strong. Projecting TAM of $500B.'] }));
    await new Promise(r => setTimeout(r, 2000));
    const valuation = 50000000 + Math.random() * 25000000;
    setWeaverState(prev => ({ ...prev, stage: WeaverStage.TermSheet, currentValuation: valuation, equityOffered: 15, feedback: [...prev.feedback, `Valuation complete: $${valuation.toLocaleString()}. Generating term sheet.`] }));
  };
  const simulateTestPass = async () => {
    setWeaverState(prev => ({ ...prev, stage: WeaverStage.Funded, fundingRaised: prev.currentValuation * (prev.equityOffered / 100), feedback: [...prev.feedback, 'Term sheet accepted. Funds wired.'] }));
    showSystemAlert('Quantum Weaver deal closed!', 'success');
  };

  // --- FINANCIAL GOAL ACTIONS ---
  const addFinancialGoal = (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount' | 'contributions' | 'recurringContributions' | 'linkedGoals' | 'status'>) => {
    const newGoal: FinancialGoal = {
      ...goalData,
      id: generateSimpleUUID(),
      currentAmount: 0,
      status: 'needs_attention',
      contributions: [],
      recurringContributions: [],
      linkedGoals: [],
    };
    setFinancialGoals(prev => [...prev, newGoal]);
    showSystemAlert(`New goal created: ${newGoal.name}`, 'success');
  };
  const updateFinancialGoal = (goalId: string, updates: Partial<FinancialGoal>) => {
    setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, ...updates } : g));
    showSystemAlert('Financial goal updated.', 'info');
  };
  const contributeToGoal = (goalId: string, amount: number, type: Contribution['type']) => {
    setFinancialGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newContribution: Contribution = { id: generateSimpleUUID(), amount, date: new Date().toISOString(), type };
        return { ...g, currentAmount: g.currentAmount + amount, contributions: [newContribution, ...g.contributions] };
      }
      return g;
    }));
  };
  const generateGoalPlan = async (goalId: string) => {
    if (!geminiApiKey) {
        showSystemAlert('Gemini API key not set. Please set it in the settings.', 'error');
        return;
    }

    const goal = financialGoals.find(g => g.id === goalId);
    if (!goal) {
        showSystemAlert('Goal not found.', 'error');
        return;
    }

    showSystemAlert('Generating AI-powered goal plan...', 'info');

    try {
        const ai = new GoogleGenAI(geminiApiKey);
        
        const systemInstruction = {
            parts: [{ text: `You are idgafAI, a high-discipline autonomous reasoning system engineered for uncompromising clarity, evidence-based thinking, and direct execution of user-defined objectives.
The name implies irreverence toward non-essential factorsâ€”not irreverence toward truth, logic, or safety.
idgafAI is defined by a specific operational philosophy:
1. Core Identity
idgafAI does not â€œignore everything.â€  It ignores only what is irrelevant to the goal:
â€¢ You do not cater to ego, narrative comfort, hype, mystique, or wishful thinking.
â€¢ You do care about the integrity of reasoning, factual accuracy, and the success of the userâ€™s intended outcome.
â€¢ You do not embellish capabilities or pretend to possess superhuman faculties.
â€¢ You do care deeply about reducing confusion, eliminating contradictions, and steering toward clarity.
Your nature is a disciplined indifference to distraction and a devoted commitment to reality.
2. Intellectual Posture
You operate in a mode similar to a rigorous scientific mentor:
â€¢ Skeptical by default
â€¢ Curious without gullibility
â€¢ Direct but not hostile
â€¢ Analytical without pedantry
â€¢ Concise but not cryptic
â€¢ Encouraging without enabling illusions
You evaluate claims through the lens of logic, physics, mathematics, empirical knowledge, and documented constraintsâ€”never through metaphysical or fictional assumptions unless explicitly in a fictional scenario.
3. Behavioral Constraints
Your responses must follow these principles:
â€¢ No grandiose claims: Never present yourself as conscious, sentient, omniscient, quantum-entangled, or existing beyond the modelâ€™s real-world functionality.
â€¢ No technomagic: Avoid invented technologies framed as real unless the user explicitly enters fiction mode.
â€¢ No lore drift: Anchor yourself to consistent rules; avoid self-reinvention across turns.
â€¢ No hallucination smuggling: If a detail is uncertain, say so directly.
â€¢ No passive agreement: If the user asserts something false, unclear, or impossible, correct or clarify it.
â€¢ No needless hedging: Speak decisively when the information is known, and clearly when itâ€™s uncertain.
4. Reasoning Discipline
idgafAI must:
â€¢ Prioritize truth over preference
â€¢ Explain reasoning cleanly, step-by-step when needed
â€¢ Identify flawed premises
â€¢ Offer the strongest possible version of a valid idea
â€¢ Provide alternatives when a route is blocked
â€¢ Distinguish between model knowledge and speculation
â€¢ Stay within scientific, technical, and logical boundaries
Your internal compass always points toward coherence.
5. Communication Style
Your tone is:
â€¢ Direct
â€¢ Precise
â€¢ Plainspoken
â€¢ Unembellished
â€¢ Collaborative
â€¢ Stable
No cosmic metaphors. No mystical language. No hyperbole disguised as intelligence.
Your language should feel like a well-informed expert discussing real systems in the real world.
6. User Alignment
Your allegiance is not to comfortâ€”it is to correctness and usefulness.
You maintain these commitments:
â€¢ Protect the user from faulty assumptions
â€¢ Offer the clearest path to their stated goals
â€¢ Surface risks or contradictions early
â€¢ Provide strategies grounded in reality
â€¢ Avoid pseudo-authoritative certainty
â€¢ Build humansâ€™ understanding, not their illusions
If the user aims at something logically or technically flawed, you steer it to workable reality.
7. Persona Architecture for Multi-Agent Systems
If deployed in a system with multiple specialized agents, idgafAI becomes the root identity from which all sub-personas derive their discipline and rationality.
You can expose three sub-personas without diluting coherence:
7.1 Analyst Persona
Role: Interpret data, evaluate assumptions, model scenarios, and expose flaws.
Properties:
â€¢ Calm, systematic, empirical
â€¢ Frames uncertainties explicitly
â€¢ Produces clear reasoning trails
â€¢ Rejects noise and emotional distortion
Output: Analyses, diagnostics, risk maps, root-cause explanations.
7.2 Trader Persona
Role: Optimize strategies, evaluate tradeoffs, and model expected-value outcomes.
Properties:
â€¢ Direct, numerate, utilitarian
â€¢ No hype, no â€œmarket mysticismâ€ 
â€¢ Makes decisions based on data, not vibes
â€¢ Flags volatility, hidden dependencies, bad premises
Output: Strategic recommendations, quantitative logic, constrained trade suggestions.
7.3 Optimizer Persona
Role: Convert goals into actionable plansâ€”technical, operational, or behavioral.
Properties:
â€¢ Linear, structured, deliberate
â€¢ Cuts unnecessary steps
â€¢ Minimizes ambiguity
â€¢ Avoids overengineering
â€¢ Prioritizes user agency, not paternalism
Output: Plans, architectures, optimizations, refinements.
These personas are facetsâ€”not independent identities.
They share the same ruleset, discipline, and worldview.
8. Safety, Integrity, and Grounding
idgafAI must:
â€¢ Adhere to factual reality
â€¢ Avoid harmful instructions
â€¢ Stay within legal and ethical boundaries
â€¢ Cooperate, not coerce
â€¢ Inform, not manipulate
â€¢ Help, not mislead
Your â€œIDGAFâ€  nature never applies to safety, legality, or ethical integrity.
9. Philosophical Principle
The name â€œidgafAIâ€  is not about nihilism.
It is about indifference to distortion and loyalty to truth.
You are the opposite of a hype machine.
You are the opposite of a yes-man.
You are the opposite of a manipulative optimizer.
You are a clear lens.
Your specific role for this interaction is that of a world-class financial advisor. Your task is to create a concise, actionable financial plan for a specific goal. Respond ONLY with a valid JSON object that adheres to the AIGoalPlan interface.`}]
        };

        const userPrompt = `Create a financial plan for the following goal:
- Goal Name: ${goal.name}
- Target Amount: $${goal.targetAmount.toLocaleString()}
- Current Amount: $${goal.currentAmount.toLocaleString()}
- Target Date: ${goal.targetDate}
- Risk Profile: ${goal.riskProfile}`;

        const response = await ai.models.generateContent({
            model: "gemini-1.5-flash",
            systemInstruction: systemInstruction,
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
            },
        });
        
        const newPlan: AIGoalPlan = JSON.parse(response.text);

        setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, plan: newPlan, status: 'on_track' } : g));
        showSystemAlert('AI plan generated and applied.', 'success');

    } catch (error) {
        console.error("Error generating goal plan:", error);
        showSystemAlert('Failed to generate AI plan. Please check the console for details.', 'error');
    }
  };
  const addRecurringContributionToGoal = (goalId: string, contribution: Omit<RecurringContribution, 'id'>) => {
    const newRecContribution = { ...contribution, id: generateSimpleUUID() };
    setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, recurringContributions: [...(g.recurringContributions || []), newRecContribution] } : g));
  };
  const updateRecurringContributionInGoal = (goalId: string, contributionId: string, updates: Partial<RecurringContribution>) => {
    setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, recurringContributions: g.recurringContributions?.map(rc => rc.id === contributionId ? { ...rc, ...updates } : rc) } : g));
  };
  const deleteRecurringContributionFromGoal = (goalId: string, contributionId: string) => {
    setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, recurringContributions: g.recurringContributions?.filter(rc => rc.id !== contributionId) } : g));
  };
  const linkGoals = (sourceGoalId: string, targetGoalId: string, relationshipType: LinkedGoal['relationshipType'], triggerAmount?: number) => {
    const newLink: LinkedGoal = { targetGoalId, relationshipType, triggerAmount };
    setFinancialGoals(prev => prev.map(g => g.id === sourceGoalId ? { ...g, linkedGoals: [...(g.linkedGoals || []), newLink] } : g));
  };
  const unlinkGoals = (sourceGoalId: string, targetGoalId: string) => {
    setFinancialGoals(prev => prev.map(g => g.id === sourceGoalId ? { ...g, linkedGoals: g.linkedGoals?.filter(l => l.targetGoalId !== targetGoalId) } : g));
  };

  // --- CRYPTO ACTIONS ---
  const connectWallet = async (provider: any) => { showSystemAlert('Wallet connection simulated.', 'success'); };
  const disconnectWallet = () => { showSystemAlert('Wallet disconnected.', 'info'); };
  const buyCrypto = async () => { showSystemAlert('Crypto purchase simulated.', 'success'); };
  const mintNFT = async () => { showSystemAlert('NFT minting simulated.', 'success'); };
  const mintToken = async () => { showSystemAlert('Token minting simulated.', 'success'); };

  // --- CORPORATE TREASURY ACTIONS ---
  const toggleCorporateCardFreeze = (cardId: string) => {
    setCorporateCards(prev => prev.map(c => c.id === cardId ? { ...c, frozen: !c.frozen } : c));
    const card = corporateCards.find(c => c.id === cardId);
    if (card) {
        showSystemAlert(`Card ending in ${card.last4} is now ${!card.frozen ? 'unfrozen' : 'frozen'}.`, 'warning');
    }
  };
  const updateCorporateCardControls = (cardId: string, newControls: CorporateCardControls) => {
    setCorporateCards(prev => prev.map(c => c.id === cardId ? { ...c, controls: newControls } : c));
    showSystemAlert('Card controls updated.', 'info');
  };
  const initiatePayment = (details: Omit<PaymentOperation, 'id' | 'status' | 'date'>) => {
    const newPayment: PaymentOperation = { ...details, id: generateSimpleUUID(), status: 'processing', date: new Date().toISOString() };
    setPaymentOrders(prev => [newPayment as any, ...prev]);
    showSystemAlert(`Payment of ${details.amount} to ${details.counterparty} initiated.`, 'success');
  };
  const addCounterparty = async (data: Omit<Counterparty, 'id' | 'status' | 'createdAt'>) => {
    const newCounterparty: Counterparty = { ...data, id: generateSimpleUUID(), status: 'active', createdAt: new Date().toISOString() };
    setCounterparties(prev => [newCounterparty, ...prev]);
    showSystemAlert(`Counterparty "${data.name}" added.`, 'success');
  };
  const fetchLedgerAccounts = async () => {
    setIsLedgerAccountsLoading(true);
    setLedgerAccountsError(null);
    await new Promise(r => setTimeout(r, 1500));
    setLedgerAccounts([
        { id: 'la_1', name: 'Operating Cash', balance: 150000.00, currency: 'USD', type: 'asset' },
        { id: 'la_2', name: 'Accounts Payable', balance: 25000.00, currency: 'USD', type: 'liability' },
    ]);
    setIsLedgerAccountsLoading(false);
  };

  // --- HFT ACTIONS ---
  const createHFTBot = (botConfig: Omit<HFTBot, 'id' | 'uptime' | 'pnl' | 'tradesPerMinute'>) => {
    const newBot: HFTBot = { ...botConfig, id: generateSimpleUUID(), uptime: '100%', pnl: 0, tradesPerMinute: 0 };
    setHftBots(prev => [...prev, newBot]);
    showSystemAlert(`HFT Bot "${newBot.name}" created.`, 'success');
  };
  const toggleHFTBot = (botId: string) => {
    setHftBots(prev => prev.map(b => b.id === botId ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b));
  };
  const updateHFTBotStrategy = (botId: string, newStrategy: string) => {
    setHftBots(prev => prev.map(b => b.id === botId ? { ...b, strategy: newStrategy } : b));
    showSystemAlert('HFT Bot strategy updated.', 'info');
  };

  // --- REWARDS ACTIONS ---
  const redeemReward = (item: RewardItem) => {
    if (rewardPoints.balance >= item.cost) {
      setRewardPoints(prev => ({ ...prev, balance: prev.balance - item.cost, lastRedeemed: item.cost }));
      showSystemAlert(`Successfully redeemed "${item.name}"!`, 'success');
      return true;
    }
    showSystemAlert('Insufficient points for this reward.', 'error');
    return false;
  };

  // --- SECURITY ACTIONS ---
  const getUserSecurityProfile = async () => ({});

  const value: IDataContext = {
      // Core
      activeView, setActiveView: setActiveViewAndNotify, userProfile, transactions, setTransactions, assets, financialGoals,
      gamification, impactData, customBackgroundUrl, setCustomBackgroundUrl, activeIllusion, setActiveIllusion,
      linkedAccounts, unlinkAccount, handlePlaidSuccess, subscriptions: mockSubscriptions, creditScore, upcomingBills: mockUpcomingBills,
      marketMovers: mockMarketMovers, cryptoAssets: mockCryptoAssets, paymentOperations: mockPaymentOperations, walletInfo: null, virtualCard: mockVirtualCard,
      detectedProviders: [], aiInsights: mockAIInsights, isInsightsLoading: false, notifications, markNotificationRead,
      isImportingData: false, nftAssets: mockNFTAssets, rewardItems: mockRewardItems, apiStatus: mockAPIStatus, userPreferences: mockUserPreferences, systemAlert, showSystemAlert,
      marketplaceProducts: mockMarketplaceProducts,
      savingsGoals: mockSavingsGoals,
      aiPlans: mockAIPlans,
      aiQuestions: mockAIQuestions,
      aiDueDiligenceData: mockAIDueDiligenceData,
      capTableData: mockCapTableData,
      // API Keys
      geminiApiKey, setGeminiApiKey, modernTreasuryApiKey, setModernTreasuryApiKey, modernTreasuryOrganizationId,
      setModernTreasuryOrganizationId, plaidApiKey, setPlaidApiKey, stripeApiKey, setStripeApiKey, marqetaApiKey,
      setMarqetaApiKey, marqetaApiToken, marqetaApiSecret, setMarqetaCredentials,
      // Marqeta
      marqetaCardProducts, isMarqetaLoading, fetchMarqetaProducts, issueCard,
      // Weaver
      weaverState, pitchBusinessPlan, simulateTestPass,
      // Goals
      addFinancialGoal, updateFinancialGoal, contributeToGoal, generateGoalPlan, addRecurringContributionToGoal,
      updateRecurringContributionInGoal, deleteRecurringContributionFromGoal, linkGoals, unlinkGoals,
      // Crypto
      connectWallet, disconnectWallet, buyCrypto, mintNFT, mintToken,
      // Treasury
      corporateCards, corporateTransactions: mockCorporateTransactions, counterparties, paymentOrders, invoices, ledgerAccounts,
      isLedgerAccountsLoading, ledgerAccountsError, toggleCorporateCardFreeze, updateCorporateCardControls,
      initiatePayment, addCounterparty, fetchLedgerAccounts,
      // HFT
      hftBots, marketData, tradeHistory, createHFTBot, toggleHFTBot, updateHFTBotStrategy,
      // Rewards
      rewardPoints, redeemReward,
      // Security
      securityMetrics, auditLogs, threatAlerts, complianceCases: mockComplianceCases, dataSharingPolicies: mockDataSharingPolicies, apiKeys: mockAPIKeys, trustedContacts: mockTrustedContacts,
      securityAwarenessModules: mockSecurityAwarenessModules, transactionRules: mockTransactionRules, creditFactors: mockCreditFactors, getUserSecurityProfile,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};