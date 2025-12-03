/**
 * @file types.ts
 * @description This file contains the central type definitions for the entire application.
 * It is designed to be extremely comprehensive, covering all domains from basic user
 * data to advanced concepts like high-frequency trading, quantum financial modeling,
 * and decentralized finance. The structure is modularized by domain for clarity.
 */

// --- System & Navigation ---

/**
 * Defines all possible views/pages within the application's navigation.
 * This is the single source of truth for routing and sidebar/menu construction.
 * It is intentionally expansive to represent the vast capabilities of the platform.
 */
export const View = {
  // Core
  Dashboard: 'Dashboard',
  Transactions: 'Transactions',
  Budgets: 'Budgets',
  Goals: 'Goals',
  Settings: 'Settings',
  
  // Money Movement
  SendMoney: 'Send Money',
  Payments: 'Payments', // Stripe
  ModernTreasury: 'Modern Treasury',

  // Wealth & Investments
  Investments: 'Investments',
  CreditHealth: 'Credit Health',
  FinancialGoals: 'Financial Goals',
  LegacyBuilder: 'Legacy Builder',
  SovereignWealth: 'Sovereign Wealth',

  // Advanced Trading
  AlgoTradingLab: 'Algo-Trading Lab',
  HFTTerminal: 'HFT Terminal',
  ForexArena: 'Forex Arena',
  CommoditiesExchange: 'Commodities Exchange',
  DerivativesDesk: 'Derivatives Desk',

  // Alternative & Exotic Assets
  CryptoWeb3: 'Crypto & Web3',
  DeFiNexus: 'DeFi Nexus',
  RealEstateEmpire: 'Real Estate Empire',
  ArtCollectibles: 'Art & Collectibles',
  VentureCapital: 'Venture Capital',
  PrivateEquity: 'Private Equity',
  CarbonCreditMarketplace: 'Carbon Credit Marketplace',
  BioTechVentures: 'BioTech Ventures',
  SpaceEconomy: 'Space Economy',

  // AI & Future Tech
  AIAdvisor: 'AI Advisor',
  AIStrategy: 'AI Strategy',
  QuantumWeaver: 'Quantum Weaver',
  AgentMarketplace: 'Agent Marketplace',
  AIAdStudio: 'AI Ad Studio',

  // Corporate & Business
  CorporateCommand: 'Corporate Command',
  GlobalSupplyChain: 'Global Supply Chain',
  TaxOptimization: 'Tax Optimization',

  // Advanced & Specialized Domains
  SupplyChainFinance: 'Supply Chain Finance',
  GlobalTreasury: 'Global Treasury',
  AIDueDiligence: 'AI Due Diligence',
  DecentralizedIdentity: 'Decentralized Identity',
  CarbonMarketplace: 'Carbon Marketplace',
  BiometricAuth: 'Biometric Auth',
  NeuralAnalytics: 'Neural Analytics',
  DAOGovernance: 'DAO Governance',
  SyntheticAssets: 'Synthetic Assets',
  GeopoliticalRisk: 'Geopolitical Risk',
  Exocortex: 'Exocortex',
  LongevityFund: 'Longevity Fund',
  CapTable: 'Cap Table',
  SmartContractAuditor: 'Smart Contract Auditor',
  AITwin: 'AI Twin',

  // Platform & Services
  CardPrograms: 'Card Programs', // Marqeta
  CardCustomization: 'Card Customization',
  DataNetwork: 'Data Network', // Plaid
  OpenBanking: 'Open Banking',
  APIIntegration: 'API Integration',
  APIStatus: 'API Status',
  Rewards: 'Rewards',
  ConciergeService: 'Concierge Service',
  Philanthropy: 'Philanthropy',

  // Plaid
  PlaidMain: 'Plaid Main',
  PlaidAssetReport: 'Plaid Asset Report',
  PlaidAuditCopy: 'Plaid Audit Copy',
  PlaidCRACheckReport: 'Plaid CRA Check Report',
  PlaidCRAMonitoring: 'Plaid CRA Monitoring',
  PlaidCRALoans: 'Plaid CRA Loans',
  PlaidStatements: 'Plaid Statements',
  PlaidItemManagement: 'Plaid Item Management',
  PlaidAuth: 'Plaid Auth',
  PlaidIdentity: 'Plaid Identity',
  PlaidInstitutions: 'Plaid Institutions',
  PlaidRecurringTransactions: 'Plaid Recurring Transactions',
  PlaidTransactionEnrichment: 'Plaid Transaction Enrichment',
  PlaidSandbox: 'Plaid Sandbox',
  PlaidConsentHistory: 'Plaid Consent History',
  PlaidOAuthManager: 'Plaid OAuth Manager',

  // Security & Governance
  SecurityCenter: 'Security Center',
  DigitalIdentity: 'Digital Identity',
  Governance: 'Governance',
  FinancialDemocracy: 'Financial Democracy',

  // User & Personalization
  Personalization: 'Personalization',
  TheVision: 'The Vision',
  SSO: 'SSO',
} as const;

export type View = typeof View[keyof typeof View];

/**
 * Represents the various stages of the Quantum Weaver AI financial planning process.
 */
export const WeaverStage = {
  initial: 'initial',
  Pitch: 'Pitch',
  analyzing: 'analyzing',
  Analysis: 'Analysis',
  planning: 'planning',
  Test: 'Test',
  FinalReview: 'FinalReview',
  Approved: 'Approved',
  complete: 'complete',
  error: 'error',
  Error: 'Error',
} as const;

export type WeaverStage = typeof WeaverStage[keyof typeof WeaverStage];

/**
 * Defines the type of visual illusion effect applied to the UI background.
 */
export type IllusionType = 'none' | 'aurora' | 'grid' | 'nebula';


// --- Core User & Profile Types ---

/**
 * Represents a user of the platform, including personal, security, and preference details.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: 'user' | 'admin' | 'analyst' | 'trader';
  createdAt: string;
  lastLogin: string;
  twoFactorEnabled: boolean;
  biometricAuthEnabled: boolean;
  preferences: UserPreferences;
}

/**
 * Defines user-specific settings for personalization and application behavior.
 */
export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  defaultView: View;
  notificationSettings: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  dataSharingConsent: ConsentRecord[];
  preferredCurrency: string; // ISO 4217 currency code
}

/**
 * Represents a user's company profile for corporate features.
 */
export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  industry: string;
  role: string;
  linkedAccounts: string[]; // Array of CorporateTreasuryAccount IDs
}


// --- Financial Core Types ---

/**
 * Represents a single financial transaction with extensive metadata.
 */
export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  type: 'income' | 'expense' | 'scheduled_expense' | 'transfer' | 'investment' | 'dividend';
  status: 'pending' | 'posted' | 'failed' | 'cancelled';
  category: string;
  description: string;
  amount: number;
  currency: string; // ISO 4217 currency code
  date: string; // ISO 8601 format
  carbonFootprint?: number; // In kg CO2e
  isScheduled?: boolean;
  scheduledRule?: RecurrenceRule;
  counterparty?: Counterparty;
  geolocation?: { lat: number; lon: number };
  metadata?: Record<string, any>;
}

/**
 * Represents a financial account linked to the platform, either via Plaid or manually.
 */
export interface LinkedAccount {
  id: string;
  userId: string;
  name: string;
  mask: string; // Last 4 digits
  institution?: string;
  institutionId?: string;
  balance: number;
  currency: string;
  type: string; // e.g., 'depository', 'investment', 'loan'
  subtype?: string; // e.g., 'checking', 'savings', '401k'
  status: 'active' | 'error' | 'disconnected' | 'reconnecting';
  lastUpdated: string;
}

export type Account = LinkedAccount;

/**
 * Represents a counterparty in a transaction.
 */
export interface Counterparty {
  name: string;
  type: 'person' | 'company' | 'financial_institution';
  accountNumber?: string;
  logoUrl?: string;
}


// --- Investment & Asset Types ---

/**
 * Represents a generic financial asset in a user's portfolio.
 */
export interface Asset {
  id: string;
  userId: string;
  name: string;
  value: number;
  currency: string;
  color: string;
  assetClass: string; // e.g., 'Equity', 'Fixed Income', 'Real Estate'
  category?: string;
  description?: string;
  esgRating?: number; // Score from 1-100
  performanceYTD?: number; // Percentage
  lastUpdated?: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Speculative';
  historicalData?: { date: string, value: number }[];
  custodian?: string;
}

/**
 * Represents a user's crypto asset holdings.
 */
export interface CryptoAsset extends Asset {
  assetClass: 'Cryptocurrency';
  quantity: number;
  blockchain: string; // e.g., 'Ethereum', 'Bitcoin'
  walletAddress?: string;
}

/**
 * Represents a user's NFT holdings.
 */
export interface NFTAsset extends Asset {
  assetClass: 'NFT';
  tokenId: string;
  collectionName: string;
  imageUrl: string;
  contractAddress: string;
}

/**
 * Represents a user's credit score and related factors.
 */
export interface CreditScore {
  score: number;
  provider: 'Equifax' | 'Experian' | 'TransUnion';
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  change: number; // Change since last report
  history: { date: string; score: number }[];
  factors: CreditFactor[];
  lastUpdated: string;
}

/**
 * Details a specific factor affecting a user's credit score.
 */
export interface CreditFactor {
  id: string;
  name: string;
  status: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  impact: 'High' | 'Medium' | 'Low';
  description: string;
}


// --- AI, Quantum & Advanced Analytics ---

/**
 * Represents a sophisticated insight generated by the platform's AI.
 * This is an evolution of the original AIInsight.
 */
export interface AIInsight {
  id: string;
  title: string;
  summary: string;
  details: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  type: 'Optimization' | 'RiskWarning' | 'Opportunity' | 'BehavioralNudge';
  source: string; // e.g., 'TransactionAnalysis', 'MarketVolatilityModel'
  recommendation: string;
  actionableSteps?: AIPlanStep[];
  confidence: number; // 0.0 to 1.0
  chartData?: { name: string; value: number }[];
  timestamp: number;
}

/**
 * Represents a single step in an AI-generated financial plan.
 */
export interface AIPlanStep {
  title: string;
  description: string;
  timeline: string; // e.g., "Within 1 week", "Next 3 months"
  category?: string;
  status: 'pending' | 'in_progress' | 'completed';
  metrics?: { name: string; target: number; current: number };
}

/**
 * Represents a comprehensive financial plan generated by the AI.
 */
export interface AIPlan {
  id: string;
  title: string;
  summary: string;
  steps: AIPlanStep[];
  monthlyContribution?: number;
  feasibilitySummary?: string;
  actionableSteps?: string[];
  linkedGoalId?: string;
}

/**
 * Represents the state of a Quantum Weaver financial modeling job.
 */
export interface QuantumWeaverState {
  jobId: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  modelType: 'PortfolioOptimization' | 'RiskSimulation' | 'MarketPrediction';
  parameters: Record<string, any>;
  results?: any;
  createdAt: string;
  completedAt?: string;
}

/**
 * Represents a digital twin of the user for advanced financial simulation.
 */
export interface AITwin {
  id: string;
  name: string;
  version: string;
  status: 'Online' | 'Offline' | 'Training' | 'Syncing';
  lastSync: string;
  performanceMetrics: {
    accuracy: number;
    latency: number;
    decisionSuccessRate: number;
  };
  learningRate: number;
}

/**
 * Represents a single data point from a neural interface or biometric sensor.
 */
export interface NeuralDataPoint {
  timestamp: number;
  alpha: number;
  beta: number;
  gamma: number;
  theta: number;
  cognitiveLoad: number; // 0-1
  focusLevel: number; // 0-1
}

/**
 * Represents a stream of data in the Exocortex, the user's digital brain extension.
 */
export interface ExocortexStream {
  id: string;
  source: 'Neuralink' | 'Market Data' | 'News Feed' | 'Internal Analytics';
  dataType: 'Raw EEG' | 'Trade Signal' | 'Sentiment Score' | 'Risk Vector';
  timestamp: string;
  payload: Record<string, any>;
  confidence: number;
}


// --- Budgeting & Financial Planning ---

/**
 * Represents a category for budgeting with detailed tracking.
 */
export interface BudgetCategory {
  id: string;
  name: string;
  limit: number;
  spent: number;
  color: string;
  period: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  alertThreshold?: number; // Percentage (e.g., 80 for 80%)
  subcategories?: BudgetCategory[];
}

/**
 * Represents a user-defined financial goal.
 */
export interface FinancialGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'Retirement' | 'HomePurchase' | 'Education' | 'Travel' | 'EmergencyFund' | 'Other';
  description?: string;
  linkedAccounts: string[]; // Array of Account IDs
  monthlyContribution: number;
  status: 'on_track' | 'at_risk' | 'off_track' | 'achieved';
  aiProjections?: {
    projectedCompletionDate: string;
    confidenceScore: number;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Represents a recurring bill or subscription detected by the system.
 */
export interface UpcomingBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  isPaid: boolean;
  recurrence: RecurrenceRule;
}


// --- Gamification & Engagement ---

/**
 * Encapsulates the user's progress in the gamification system.
 */
export interface GamificationState {
  score: number;
  level: number;
  levelName: string;
  progress: number; // Percentage to next level
  credits: number; // In-app currency
  achievements: Achievement[];
  leaderboardRank?: number;
}

/**
 * Represents a specific achievement or badge a user can earn.
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

/**
 * Represents an item available for purchase with reward points/credits.
 */
export interface RewardItem {
  id: string;
  name: string;
  description: string;
  cost: number; // In credits
  type: 'digital' | 'physical' | 'discount';
  imageUrl: string;
}


// --- Plaid & Data Aggregation ---

export type PlaidProduct = 'transactions' | 'auth' | 'identity' | 'assets' | 'investments' | 'liabilities';

export interface PlaidAccount {
  id: string;
  name: string;
  mask: string;
  type: string;
  subtype: string;
  verification_status?: string;
}

export interface PlaidLinkSuccessMetadata {
  public_token: string;
  institution: {
    name: string;
    institution_id: string;
  };
  accounts: PlaidAccount[];
  link_session_id: string;
}

export type PlaidMetadata = PlaidLinkSuccessMetadata;


// --- Marqeta & Card Services ---

export interface MarqetaCardProductConfig {
  poi: {
    other: {
      allow: boolean;
      card_presence_required: boolean;
      cardholder_presence_required: boolean;
      track1_discretionary_data?: string;
      track2_discretionary_data?: string;
      use_static_pin: boolean;
    };
    ecommerce: boolean;
    atm: boolean;
  };
  transaction_controls: {
    accepted_countries_token: string;
    always_require_pin: boolean;
    always_require_icc: boolean;
    allow_gpa_auth: boolean;
    require_card_not_present_card_security_code: boolean;
    allow_mcc_group_authorization_controls: boolean;
    allow_first_pin_set_via_financial_transaction: boolean;
    ignore_card_suspended_state: boolean;
    allow_chip_fallback: boolean;
    allow_network_load: boolean;
    allow_network_load_card_activation: boolean;
    allow_quasi_cash: boolean;
    enable_partial_auth_approval: boolean;
    address_verification: {
      av_messages: {
        validate: boolean;
        decline_on_address_number_mismatch: boolean;
        decline_on_postal_code_mismatch: boolean;
      };
      auth_messages: {
        validate: boolean;
        decline_on_address_number_mismatch: boolean;
        decline_on_postal_code_mismatch: boolean;
      };
    };
  };
  card_life_cycle: {
    activate_upon_issue: boolean;
    expiration_offset: {
      unit: string;
      value: number;
    };
    card_service_code: number;
    update_expiration_upon_activation: boolean;
  };
  fulfillment: {
    payment_instrument: string;
    package_id: string;
    all_zero_card_security_code: boolean;
    bin_prefix: string;
    bulk_ship: boolean;
    pan_length: string;
    fulfillment_provider: string;
    allow_card_creation: boolean;
    uppercase_name_lines: boolean;
    enable_offline_pin: boolean;
  };
  jit_funding?: {
    program_funding_source: {
      enabled: boolean;
    }
  };
}

export interface MarqetaCardProduct {
  token: string;
  name: string;
  active: boolean;
  start_date: string;
  config: MarqetaCardProductConfig;
  created_time: string;
  last_modified_time: string;
}

export interface MarqetaAPIResponse {
  count: number;
  start_index: number;
  end_index: number;
  is_more: boolean;
  data: MarqetaCardProduct[];
}

/**
 * Represents a virtual or physical card issued via Marqeta.
 */
export interface VirtualCard {
  id: string;
  userId: string;
  cardProductToken: string;
  lastFour: string;
  expDate: string; // MM/YY
  status: 'ACTIVE' | 'SUSPENDED' | 'TERMINATED';
  controls: CorporateCardControls;
}


// --- Stripe & Payments ---

export interface StripeBalance {
  available: { amount: number, currency: string }[];
  pending: { amount: number, currency: string }[];
}

export interface StripeCharge {
  id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  created: number;
  description: string;
  customer_id: string;
}

export interface StripeCustomer {
  id: string;
  email: string;
  name: string;
  created: number;
  total_spent: number;
}

export interface StripeSubscription {
  id: string;
  customer_id: string;
  plan_id: string;
  status: 'active' | 'canceled' | 'past_due';
  current_period_end: number;
  amount: number;
}


// --- High-Frequency & Algorithmic Trading ---

export type OrderType = 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
export type OrderStatus = 'NEW' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELED' | 'REJECTED';
export type OrderSide = 'BUY' | 'SELL';

/**
 * Represents a trading order placed in the Algo-Trading Lab.
 */
export interface AlgoOrder {
  id: string;
  strategyId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number; // Required for LIMIT and STOP_LIMIT
  stopPrice?: number; // Required for STOP and STOP_LIMIT
  status: OrderStatus;
  filledQuantity: number;
  avgFillPrice?: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Represents a user-defined algorithmic trading strategy.
 */
export interface AlgoStrategy {
  id: string;
  userId: string;
  name: string;
  description: string;
  script: string; // The code for the strategy
  parameters: Record<string, any>;
  isActive: boolean;
  performanceMetrics?: BacktestResult;
  createdAt: string;
}

/**
 * Represents the results of a backtest for an AlgoStrategy.
 */
export interface BacktestResult {
  id: string;
  strategyId: string;
  startDate: string;
  endDate: string;
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  tradeCount: number;
  winRate: number;
}


// --- Exotic Asset Classes ---

/**
 * Represents a property in the Real Estate Empire module.
 */
export interface RealEstateProperty extends Asset {
  assetClass: 'Real Estate';
  address: string;
  propertyType: 'Residential' | 'Commercial' | 'Industrial' | 'Land';
  marketValue: number;
  mortgageDetails?: {
    lender: string;
    outstandingBalance: number;
    interestRate: number;
  };
  rentalIncome?: number; // Per month
}

/**
 * Represents a piece of fine art or a collectible.
 */
export interface ArtPiece extends Asset {
  assetClass: 'Art & Collectibles';
  artist: string;
  year: number;
  medium: string;
  provenance: string; // History of ownership
  insuredValue: number;
}

/**
 * Represents an investment in a startup through the Venture Capital module.
 */
export interface VentureStartup extends Asset {
  assetClass: 'Venture Capital';
  companyName: string;
  investmentStage: 'Seed' | 'Series A' | 'Series B' | 'Growth';
  equityPercentage: number;
  lastValuation: number;
}

/**
 * Represents a biological asset, such as genomic data or intellectual property.
 */
export interface BioAsset extends Asset {
  assetClass: 'BioTech';
  type: 'Genomic Data' | 'Clinical Trial IP' | 'Patented Molecule';
  valuationMethod: 'DCF' | 'Market Comps' | 'Royalties';
  stage: 'Pre-clinical' | 'Phase I' | 'Phase II' | 'Phase III' | 'Approved';
}

/**
 * Represents a synthetic asset created on a DeFi protocol.
 */
export interface SyntheticAsset extends Asset {
  assetClass: 'Synthetic';
  underlyingAsset: string; // e.g., 'S&P 500', 'Gold', 'BTC'
  platform: 'Synthetix' | 'UMA' | 'Mirror Protocol';
  leverage: number;
  isShort: boolean;
}


// --- Corporate & Treasury Management ---

/**
 * Represents a corporate treasury account with advanced features.
 */
export interface CorporateTreasuryAccount extends LinkedAccount {
  type: 'corporate_treasury';
  paymentOrders: PaymentOrder[];
  invoices: Invoice[];
  complianceCases: ComplianceCase[];
}

/**
 * Represents a payment order in the Modern Treasury system.
 */
export interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  originatingAccount: string;
  receivingAccount: string;
  createdAt: string;
}

/**
 * Represents an invoice for corporate billing.
 */
export interface Invoice {
  id: string;
  invoiceNumber: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  amount: number;
  dueDate: string;
  recipient: Counterparty;
}

/**
 * Represents a compliance case related to corporate transactions.
 */
export interface ComplianceCase {
  id: string;
  caseType: 'AML' | 'KYC' | 'Fraud';
  status: 'open' | 'under_review' | 'closed';
  description: string;
  assignedTo: string; // User ID of analyst
}

/**
 * Represents a high-value asset held in a corporate or global treasury.
 */
export interface TreasuryAsset {
  id: string;
  type: 'Cash' | 'Government Bond' | 'Corporate Bond' | 'Money Market Fund';
  amount: number;
  currency: string;
  yield?: number;
  maturityDate?: string;
  custodian: string;
}


// --- Advanced & Specialized Domain Types ---

/**
 * Represents a document analyzed by the AI Due Diligence system.
 */
export interface DueDiligenceDocument {
  id: string;
  title: string;
  type: 'Financial Statement' | 'Legal Contract' | 'Market Analysis' | 'Compliance Report';
  status: 'Pending Review' | 'Reviewed' | 'Action Required';
  summary: string;
  riskScore: number; // 0-100
  lastUpdated: string;
}

/**
 * Represents a single entry in a company's capitalization table.
 */
export interface CapTableEntry {
  id: string;
  investorName: string;
  stakeholderType: 'Founder' | 'Investor' | 'Employee';
  securityType: 'Common Stock' | 'Preferred Stock' | 'Option' | 'Warrant';
  shares: number;
  ownershipPercentage: number;
  vestingSchedule?: string;
}

/**
 * Represents a geopolitical risk factor that could impact investments.
 */
export interface GeopoliticalRisk {
  id:string;
  region: string;
  country: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  impactedAssets: string[]; // Array of asset IDs or names
  lastUpdated: string;
  source: string;
}


// --- Web3, DeFi & Crypto ---

export type EIP6963ProviderDetail = any; // Placeholder for external library type

// Extend the global Window interface for Web3 provider events
declare global {
  interface WindowEventMap {
    "eip6963:announceProvider": CustomEvent<EIP6963AnnounceProviderEvent['detail']>;
  }
}

export type EIP6963AnnounceProviderEvent = {
  detail: {
    info: any;
    provider: any;
  };
};

/**
 * Represents a governance proposal in a Decentralized Autonomous Organization (DAO).
 */
export interface DAOProposal {
  id: string;
  title: string;
  proposer: string; // Wallet address
  status: 'Pending' | 'Active' | 'Succeeded' | 'Defeated' | 'Queued';
  votesFor: number;
  votesAgainst: number;
  abstainVotes: number;
  startDate: string;
  endDate: string;
  summary: string;
}

/**
 * Represents the results of a smart contract audit.
 */
export interface SmartContractAudit {
  id: string;
  contractAddress: string;
  auditor: string;
  date: string;
  status: 'Passed' | 'Passed with Warnings' | 'Failed';
  vulnerabilities: {
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    description: string;
    isFixed: boolean;
  }[];
  reportUrl: string;
}


// --- Security, Identity & Compliance ---

/**
 * Represents a login activity record for security auditing.
 */
export interface LoginActivity {
  id: string;
  device: string;
  browser: string;
  os: string;
  location: string;
  ip: string;
  timestamp: string;
  isCurrent: boolean;
  userAgent: string;
}

/**
 * Represents a trusted device linked to the user's account.
 */
export interface Device {
  id: string;
  name: string;
  type: 'Mobile' | 'Desktop' | 'Tablet' | 'Web';
  model: string;
  lastActivity: string;
  location: string;
  ip: string;
  isCurrent: boolean;
  permissions: string[];
  status: 'Trusted' | 'Untrusted' | 'Blocked';
  firstSeen: string;
  userAgent: string;
  pushNotificationsEnabled: boolean;
  biometricAuthEnabled: boolean;
  encryptionStatus: 'Enabled' | 'Disabled';
}

/**
 * Represents a security threat alert for the user.
 */
export interface ThreatAlert {
  alertId: string;
  title: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  timestamp: string;
  recommendedAction: string;
  status: 'new' | 'acknowledged' | 'resolved';
}

/**
 * Represents a single entry in the security audit log.
 */
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  details: string;
  targetResource?: string;
  success?: boolean;
}

/**
 * Represents a developer API key for platform integration.
 */
export interface APIKey {
  id: string;
  keyName: string;
  keyPrefix: string;
  creationDate: string;
  lastUsedDate?: string;
  scopes: string[];
  isActive: boolean;
}

/**
 * Represents a stored biometric credential for authentication.
 */
export interface BiometricRecord {
  id: string;
  type: 'Face Scan' | 'Fingerprint' | 'Voice Print' | 'Retina Scan';
  status: 'Active' | 'Revoked' | 'Expired';
  createdAt: string;
  lastUsed: string;
  device: string;
}

/**
 * Represents a user's Decentralized Identity (DID) document.
 */
export interface DecentralizedIdentity {
  did: string; // e.g., did:example:123456789abcdefghi
  controller: string;
  verificationMethods: {
    id: string;
    type: string;
    controller: string;
    publicKey: string;
  }[];
  linkedServices: {
    id: string;
    type: string;
    serviceEndpoint: string;
  }[];
  createdAt: string;
}


// --- Miscellaneous & Shared Types ---

/**
 * A generic rule for recurrence, used in scheduled transactions and bills.
 */
export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: string;
  dayOfWeek?: number; // 0-6 for Sunday-Saturday
  dayOfMonth?: number; // 1-31
}

/**
 * Represents a notification to be displayed to the user.
 */
export interface Notification {
  id: string | number;
  message: string;
  timestamp: string;
  read: boolean;
  view?: View;
  type: 'success' | 'error' | 'info' | 'warning' | 'critical';
}

/**
 * Represents a record of user consent for data sharing or terms.
 */
export interface ConsentRecord {
  policyId: string;
  policyName: string;
  scope: string;
  status: 'granted' | 'revoked';
  timestamp: string;
}

/**
 * Represents the status of a third-party API integration.
 */
export interface APIStatus {
  serviceName: 'Plaid' | 'Stripe' | 'Marqeta' | 'Internal';
  status: 'operational' | 'degraded' | 'outage';
  lastChecked: string;
  latencyMs?: number;
}

/**
 * Represents a user profile for display purposes (e.g., in leaderboards).
 */
export interface UserProfile {
  name: string;
  email: string;
  role: string;
}

// --- Deprecated or Placeholder Types (to be fully defined as needed) ---
// These are kept for compatibility but should be replaced with specific interfaces.
export type AIQuestion = any;
export type Subscription = any;
export type SavingsGoal = FinancialGoal; // Alias for clarity
export type MarketMover = any;
export type MarketplaceProduct = any;
export type AIGoalPlan = AIPlan; // Alias for clarity
export type PaymentOperation = any;
export type CorporateCard = VirtualCard; // Alias for clarity
export type CorporateTransaction = Transaction; // Alias for clarity
export type RewardPoints = { balance: number; lastEarned: number; lastRedeemed: number; currency: string; };
export type CorporateCardControls = any;
export type LedgerAccount = any;
export type RecurringContribution = any;
  export type Contribution = any;
export type LinkedGoal = any;
export type DetectedSubscription = UpcomingBill; // Alias for clarity
export type AccessLog = AuditLogEntry; // Alias for clarity
export type FraudCase = ComplianceCase; // Alias for clarity
export type MLModel = any;
export type LoanApplication = any;
export type MortgageAsset = any;
export type ThreatIntelBrief = any;
export type InsuranceClaim = any;
export type RiskProfile = any;
export type DataSet = any;
export type DataLakeStat = any;
export type NexusNode = any;
export type NexusLink = any;
export type SalesDeal = any;
export type MarketingCampaign = any;
export type GrowthMetric = any;
export type Competitor = any;
export type Benchmark = any;
export type License = any;
export type Disclosure = any;
export type LegalDoc = any;
export type SandboxExperiment = any;
export type ContainerImage = any;
export type ApiUsage = any;
export type Incident = any;
export type BackupJob = any;
export type PayRun = any;
export type Project = any;
export type Course = any;
export type Employee = any;
export type PortfolioAsset = Asset; // Alias for clarity
export type FinancialAnomaly = any;
export type AnomalyStatus = any;
export type DynamicKpi = any;
export type PaymentOrderStatus = any;
export type NexusGraphData = any;
export type WalletInfo = any;
export type Recipient = Counterparty; // Alias for clarity
export type Currency = any;
export type SecurityProfile = any;