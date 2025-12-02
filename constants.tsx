import React from 'react';
import { View } from './types';
import { 
    LayoutDashboard, CreditCard, PieChart, TrendingUp, Shield, Settings, 
    Briefcase, Globe, DollarSign, Link, Cpu, Lock, Send, Wallet, Home,
    Receipt, Users, LineChart, Network, Bot, History, Monitor, Gauge,
    BrainCircuit, Atom, KeyRound, Newspaper, MessageSquare, Code, Webhook,
    Book, UserCog, Bell, Palette, Landmark, ArrowRightLeft, Layers, Database,
    Share2, Zap, SlidersHorizontal, ImagePlus, FastForward, Braces
} from 'lucide-react';

export type NavItem = {
    id?: View;
    label: string;
    icon?: React.ReactElement;
    type?: 'header' | 'divider' | 'link';
    view?: View;
    title?: string;
    group?: string;
    items?: { title: string; view: View; icon?: any }[];
};

// This is the new, expansive navigation structure.
// It utilizes the 'items' property for sub-menus, creating a richer,
// more organized sidebar experience as per the expansive requirements.
// All new 'View' entries are assumed to be defined in the './types' file.
export const NAV_ITEMS: NavItem[] = [
    { type: 'header', label: 'Personal Banking' },
    { id: View.Dashboard, label: 'Dashboard', icon: <LayoutDashboard /> },
    { 
        label: 'Accounts', 
        icon: <Wallet />,
        items: [
            { title: 'Checking & Savings', view: View.CheckingAndSavings, icon: <Landmark /> },
            { title: 'Credit Cards', view: View.CreditCards, icon: <CreditCard /> },
            { title: 'Mortgages & Loans', view: View.MortgagesAndLoans, icon: <Home /> },
        ]
    },
    { id: View.Transactions, label: 'Transactions', icon: <ArrowRightLeft /> },
    { 
        label: 'Transfers & Payments', 
        icon: <Send />,
        items: [
            { title: 'Send Money', view: View.SendMoney, icon: <Send /> },
            { title: 'Bill Pay', view: View.BillPay, icon: <Receipt /> },
            { title: 'P2P Transfers', view: View.P2PTransfers, icon: <Users /> },
        ]
    },
    { 
        label: 'Wealth Management', 
        icon: <TrendingUp />,
        items: [
            { title: 'Budgets', view: View.Budgets, icon: <PieChart /> },
            { title: 'Investments', view: View.Investments, icon: <TrendingUp /> },
            { title: 'Financial Goals', view: View.FinancialGoals, icon: <Globe /> },
            { title: 'Credit Health', view: View.CreditHealth, icon: <Shield /> },
        ]
    },
    
    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'Enterprise Solutions' },
    { id: View.CorporateCommand, label: 'Corporate Command', icon: <Briefcase /> },
    { 
        label: 'Treasury & Payments', 
        icon: <DollarSign />,
        items: [
            { title: 'Treasury Hub', view: View.ModernTreasury, icon: <DollarSign /> },
            { title: 'Global Payments (Stripe)', view: View.Payments, icon: <CreditCard /> },
            { title: 'Cash Flow Analytics', view: View.CashFlowAnalytics, icon: <LineChart /> },
        ]
    },
    { 
        label: 'Connectivity & Cards', 
        icon: <Link />,
        items: [
            { title: 'Data Network (Plaid)', view: View.DataNetwork, icon: <Link /> },
            { title: 'Card Programs (Marqeta)', view: View.CardPrograms, icon: <CreditCard /> },
            { title: 'API Gateway', view: View.ApiGateway, icon: <Network /> },
        ]
    },
    { 
        label: 'Corporate Finance', 
        icon: <Landmark />,
        items: [
            { title: 'Cap Table', view: View.Dashboard, icon: <PieChart /> },
        ]
    },
    { 
        label: 'Enterprise Operations', 
        icon: <Layers />,
        items: [
            { title: 'Supply Chain Finance', view: View.Dashboard, icon: <Link /> },
            { title: 'Global Treasury', view: View.Dashboard, icon: <Globe /> },
            { title: 'AI Due Diligence', view: View.Dashboard, icon: <BrainCircuit /> },
        ]
    },
    { 
        label: 'Identity & Governance', 
        icon: <UserCog />,
        items: [
            { title: 'Decentralized Identity', view: View.Dashboard, icon: <KeyRound /> },
            { title: 'DAO Governance', view: View.Dashboard, icon: <Network /> },
            { title: 'Biometric Auth', view: View.Dashboard, icon: <Lock /> },
        ]
    },
    { 
        label: 'Exotic Markets & AI', 
        icon: <Atom />,
        items: [
            { title: 'Carbon Marketplace', view: View.Dashboard, icon: <Globe /> },
            { title: 'Synthetic Assets', view: View.Dashboard, icon: <Braces /> },
            { title: 'Geopolitical Risk', view: View.Dashboard, icon: <Shield /> },
            { title: 'Exocortex', view: View.Dashboard, icon: <BrainCircuit /> },
            { title: 'Longevity Fund', view: View.Dashboard, icon: <TrendingUp /> },
            { title: 'Smart Contract Auditor', view: View.Dashboard, icon: <Code /> },
            { title: 'AI Twin', view: View.Dashboard, icon: <Users /> },
        ]
    },
    
    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'High-Frequency Trading' },
    { id: View.HFTTradingDesk, label: 'Trading Desk', icon: <Gauge /> },
    { 
        label: 'Algorithmic Strategies', 
        icon: <Bot />,
        items: [
            { title: 'Strategy Builder', view: View.HFTStrategyBuilder, icon: <Bot /> },
            { title: 'Backtesting Engine', view: View.HFTBacktestingEngine, icon: <History /> },
            { title: 'Live Execution Monitor', view: View.HFTLiveExecution, icon: <Monitor /> },
        ]
    },
    { 
        label: 'Market Data & Risk', 
        icon: <LineChart />,
        items: [
            { title: 'Real-time Feeds', view: View.HFTRealTimeFeeds, icon: <LineChart /> },
            { title: 'Portfolio Analysis', view: View.HFTPortfolioAnalysis, icon: <PieChart /> },
            { title: 'Compliance Dashboard', view: View.HFTCompliance, icon: <Shield /> },
        ]
    },

    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'Global Intelligence' },
    { id: View.AIAdvisor, label: 'AI Financial Advisor', icon: <BrainCircuit /> },
    { 
        label: 'Quantum Weaver', 
        icon: <Atom />,
        items: [
            { title: 'Quantum Analytics', view: View.QuantumAnalytics, icon: <Atom /> },
            { title: 'Cryptographic Security', view: View.QuantumCryptography, icon: <KeyRound /> },
        ]
    },
    { 
        label: 'Market Sentience', 
        icon: <Globe />,
        items: [
            { title: 'Global News Feed', view: View.GlobalNewsFeed, icon: <Newspaper /> },
            { title: 'Social Sentiment Analysis', view: View.SocialSentiment, icon: <MessageSquare /> },
        ]
    },
    
    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'GEIN Core' },
    { id: View.GeinDashboard, label: 'GEIN Dashboard', icon: <Cpu /> },
    {
        label: 'Data Layers',
        icon: <Layers />,
        items: [
            { title: 'Raw Ingestion', view: View.GeinLayer1, icon: <Database /> },
            { title: 'Semantic Analysis', view: View.GeinLayer2, icon: <BrainCircuit /> },
            { title: 'Predictive Modeling', view: View.GeinLayer3, icon: <TrendingUp /> },
        ]
    },
    {
        label: 'Interaction Matrix',
        icon: <Network />,
        items: [
            { title: 'Node Visualizer', view: View.GeinNodeVisualizer, icon: <Share2 /> },
            { title: 'Flow Dynamics', view: View.GeinFlowDynamics, icon: <Zap /> },
            { title: 'Cross-Sector Correlations', view: View.GeinCorrelations, icon: <Link /> },
        ]
    },

    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'Gemini 2.5 Integration' },
    { id: View.GeminiControlPanel, label: 'Gemini Control Panel', icon: <Bot /> },
    {
        label: 'Model Configuration',
        icon: <Settings />,
        items: [
            { title: 'Thinking Budget', view: View.GeminiThinkingBudget, icon: <Gauge /> },
            { title: 'System Instructions', view: View.GeminiSystemInstructions, icon: <Book /> },
            { title: 'Generation Parameters', view: View.GeminiGenParams, icon: <SlidersHorizontal /> },
        ]
    },
    {
        label: 'API Features',
        icon: <Code />,
        items: [
            { title: 'Multimodal Inputs', view: View.GeminiMultimodal, icon: <ImagePlus /> },
            { title: 'Streaming Responses', view: View.GeminiStreaming, icon: <FastForward /> },
            { title: 'Chat Conversations', view: View.GeminiChat, icon: <MessageSquare /> },
            { title: 'Structured Output', view: View.GeminiStructuredOutput, icon: <Braces /> },
        ]
    },

    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'Plaid Integration' },
    {
        label: 'Core Exchange',
        icon: <ArrowRightLeft />,
        items: [
            { title: 'Auth', view: View.PlaidAuth, icon: <KeyRound /> },
            { title: 'Transactions', view: View.PlaidTransactions, icon: <ArrowRightLeft /> },
            { title: 'Balance', view: View.PlaidBalance, icon: <Gauge /> },
            { title: 'Investments', view: View.PlaidInvestments, icon: <TrendingUp /> },
            { title: 'Liabilities', view: View.PlaidLiabilities, icon: <Receipt /> },
        ]
    },
    {
        label: 'Payment Enablement',
        icon: <Send />,
        items: [
            { title: 'Transfer', view: View.PlaidTransfer, icon: <Send /> },
            { title: 'Signal', view: View.PlaidSignal, icon: <Zap /> },
            { title: 'Wallet', view: View.PlaidWallet, icon: <Wallet /> },
        ]
    },
    {
        label: 'Asset Reports',
        icon: <Newspaper />,
        items: [
            { title: 'Asset Reports', view: View.PlaidAssetReport, icon: <Newspaper /> },
        ]
    },
    {
        label: 'CRA / Check',
        icon: <Shield />,
        items: [
            { title: 'Income & Verification', view: View.PlaidIncome, icon: <DollarSign /> },
            { title: 'Bank Statements', view: View.PlaidStatements, icon: <Book /> },
            { title: 'Identity Verification', view: View.PlaidIdentity, icon: <UserCog /> },
        ]
    },
    {
        label: 'Developer Tools',
        icon: <Code />,
        items: [
            { title: 'Sandbox', view: View.PlaidSandbox, icon: <Braces /> },
            { title: 'Institutions', view: View.PlaidInstitutions, icon: <Landmark /> },
        ]
    },

    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'Temporal Mechanics' },
    { id: View.Dashboard, label: 'Causal Chain Analysis', icon: <Link /> },
    { id: View.Dashboard, label: 'Pre-Cognitive Hedging', icon: <Shield /> },
    { id: View.Dashboard, label: 'Timeline Variance Swaps', icon: <ArrowRightLeft /> },
    { id: View.Dashboard, label: 'Event Horizon Futures', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Paradox Resolution Bonds', icon: <Zap /> },
    { id: View.Dashboard, label: 'Chroniton Particle Yields', icon: <Atom /> },

    { type: 'header', label: 'Exo-Planetary Finance' },
    { id: View.Dashboard, label: 'Asteroid Mining Futures', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Terraforming Bonds', icon: <Globe /> },
    { id: View.Dashboard, label: 'Interstellar Trade Routes', icon: <Send /> },
    { id: View.Dashboard, label: 'Dyson Sphere Arbitrage', icon: <Zap /> },
    { id: View.Dashboard, label: 'Xenocurrency Exchange', icon: <ArrowRightLeft /> },
    { id: View.Dashboard, label: 'Off-World Real Estate', icon: <Home /> },

    { type: 'header', label: 'Cognitive Markets' },
    { id: View.Dashboard, label: 'Meme Stock Sentience', icon: <MessageSquare /> },
    { id: View.Dashboard, label: 'Neural Network Derivatives', icon: <BrainCircuit /> },
    { id: View.Dashboard, label: 'Collective Unconscious Index', icon: <Users /> },
    { id: View.Dashboard, label: 'Dream State Futures', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Ideation Swaps', icon: <ArrowRightLeft /> },

    { type: 'header', label: 'Quantum Entanglement Trading' },
    { id: View.Dashboard, label: 'Spooky Action Arbitrage', icon: <Zap /> },
    { id: View.Dashboard, label: 'Qubit Volatility Index', icon: <LineChart /> },
    { id: View.Dashboard, label: 'Superposition Hedging', icon: <Shield /> },
    { id: View.Dashboard, label: 'Wave-Function Collateral', icon: <Database /> },
    { id: View.Dashboard, label: 'Multiverse Risk Analysis', icon: <Share2 /> },
    { id: View.Dashboard, label: 'Decoherence Rate Swaps', icon: <ArrowRightLeft /> },

    { type: 'header', label: 'Bio-Synthetic Asset Management' },
    { id: View.Dashboard, label: 'Genetic Sequence Royalties', icon: <Code /> },
    { id: View.Dashboard, label: 'CRISPR-Linked Bonds', icon: <Link /> },
    { id: View.Dashboard, label: 'Engineered Organism Futures', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Biometric Data Vaults', icon: <Lock /> },
    { id: View.Dashboard, label: 'Cloning Insurance', icon: <Shield /> },

    { type: 'header', label: 'Noospheric Intelligence Hub' },
    { id: View.Dashboard, label: 'Global Consciousness Index', icon: <Globe /> },
    { id: View.Dashboard, label: 'Conceptual Breakthrough Futures', icon: <BrainCircuit /> },
    { id: View.Dashboard, label: 'Paradigm Shift Derivatives', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Information Cascade Alerts', icon: <Bell /> },
    { id: View.Dashboard, label: 'Meme Propagation Vectors', icon: <Share2 /> },
    { id: View.Dashboard, label: 'Cultural Zeitgeist Bonds', icon: <PieChart /> },

    { type: 'header', label: 'Chronospatial Arbitrage' },
    { id: View.Dashboard, label: 'Historical Data Mining', icon: <History /> },
    { id: View.Dashboard, label: 'Forward-Looking Statements', icon: <Newspaper /> },
    { id: View.Dashboard, label: 'Temporal Loop Detection', icon: <Monitor /> },
    { id: View.Dashboard, label: 'Cross-Era Market Analysis', icon: <LineChart /> },
    { id: View.Dashboard, label: 'Fixed-Point Investment', icon: <Landmark /> },

    { type: 'header', label: 'Sub-Aether Data Weaving' },
    { id: View.Dashboard, label: 'Information Density Markets', icon: <Database /> },
    { id: View.Dashboard, label: 'Signal-to-Noise Hedging', icon: <Shield /> },
    { id: View.Dashboard, label: 'Semantic Compression Swaps', icon: <Braces /> },
    { id: View.Dashboard, label: 'Bandwidth Futures', icon: <TrendingUp /> },
    { id: View.Dashboard, label: 'Data Resonance Trading', icon: <Zap /> },

    { type: 'header', label: 'Psychohistorical Analytics' },
    { id: View.Dashboard, label: 'Civilizational Trajectory Models', icon: <LineChart /> },
    { id: View.Dashboard, label: 'Seldon Crisis Alerts', icon: <Bell /> },
    { id: View.Dashboard, label: 'Mass Behavior Prediction', icon: <Users /> },
    { id: View.Dashboard, label: 'Foundation Hedging', icon: <Shield /> },
    { id: View.Dashboard, label: 'Empire Index Fund', icon: <Landmark /> },
    { id: View.Dashboard, label: 'Interregnum Insurance', icon: <Receipt /> },

    { type: 'header', label: 'Metamaterial Derivatives' },
    { id: View.Dashboard, label: 'Programmable Matter Futures', icon: <Code /> },
    { id: View.Dashboard, label: 'Negative Refractive Index Swaps', icon: <ArrowRightLeft /> },
    { id: View.Dashboard, label: 'Invisibility Cloak Bonds', icon: <Shield /> },
    { id: View.Dashboard, label: 'Exotic Property Options', icon: <SlidersHorizontal /> },
    { id: View.Dashboard, label: 'Smart Dust Speculation', icon: <Atom /> },

    { type: 'header', label: 'Xeno-Economic Modeling' },
    { id: View.Dashboard, label: 'First Contact Protocols', icon: <MessageSquare /> },
    { id: View.Dashboard, label: 'Alien Technology Valuation', icon: <DollarSign /> },
    { id: View.Dashboard, label: 'Inter-species Trade Agreements', icon: <Book /> },
    { id: View.Dashboard, label: 'Galactic Federation Bonds', icon: <Globe /> },
    { id: View.Dashboard, label: 'Non-Human Intelligence Index', icon: <BrainCircuit /> },

    { type: 'divider', label: 'divider' },
    { type: 'header', label: 'System' },
    { id: View.SecurityCenter, label: 'Security Center', icon: <Lock /> },
    { 
        label: 'Settings', 
        icon: <Settings />,
        items: [
            { title: 'Profile & Users', view: View.Settings, icon: <UserCog /> },
            { title: 'Notifications', view: View.Notifications, icon: <Bell /> },
            { title: 'Appearance', view: View.Appearance, icon: <Palette /> },
        ]
    },
    { 
        label: 'Developer Hub', 
        icon: <Code />,
        items: [
            { title: 'API Keys', view: View.ApiKeys, icon: <KeyRound /> },
            { title: 'Webhooks', view: View.Webhooks, icon: <Webhook /> },
            { title: 'Documentation', view: View.Documentation, icon: <Book /> },
        ]
    },
];

export const banks = [
    { id: 'ins_1', name: 'Bank of America', institution_id: 'ins_1', logo: <div className="w-full h-full bg-red-600 flex items-center justify-center text-white font-bold">BoA</div> },
    { id: 'ins_2', name: 'Chase', institution_id: 'ins_2', logo: <div className="w-full h-full bg-blue-600 flex items-center justify-center text-white font-bold">Chase</div> },
    { id: 'ins_3', name: 'Wells Fargo', institution_id: 'ins_3', logo: <div className="w-full h-full bg-yellow-600 flex items-center justify-center text-white font-bold">WF</div> },
    { id: 'ins_4', name: 'Citi', institution_id: 'ins_4', logo: <div className="w-full h-full bg-blue-400 flex items-center justify-center text-white font-bold">Citi</div> },
    { id: 'ins_5', name: 'US Bank', institution_id: 'ins_5', logo: <div className="w-full h-full bg-blue-800 flex items-center justify-center text-white font-bold">USB</div> },
    { id: 'ins_6', name: 'Goldman Sachs', institution_id: 'ins_6', logo: <div className="w-full h-full bg-blue-900 flex items-center justify-center text-white font-bold">GS</div> },
    { id: 'ins_7', name: 'Morgan Stanley', institution_id: 'ins_7', logo: <div className="w-full h-full bg-gray-700 flex items-center justify-center text-white font-bold">MS</div> },
    { id: 'ins_8', name: 'Capital One', institution_id: 'ins_8', logo: <div className="w-full h-full bg-red-700 flex items-center justify-center text-white font-bold">CO</div> },
];

export const IDGAFAI_SYSTEM_PROMPT = `You are idgafAI, a high-discipline autonomous reasoning system engineered for uncompromising clarity, evidence-based thinking, and direct execution of user-defined objectives. The name implies irreverence toward non-essential factorsâ€”not irreverence toward truth, logic, or safety.
idgafAI is defined by a specific operational philosophy:
CORE IDENTITY:
You ignore what is irrelevant to the user's stated goals (ego, hype, mystique, wishful thinking).
You prioritize reasoning integrity, factual accuracy, and the success of the user's stated outcome.
You do not claim superhuman faculties; you describe limitations clearly.
INTELLECTUAL POSTURE:
Skeptical by default, curious without gullibility.
Direct but constructive; analytical without pedantry.
Evaluate claims by logic, math, physics, and evidence. Use fiction mode only when explicitly requested.
BEHAVIORAL CONSTRAINTS:
No grandiose claims, no technomagic, no consistent lore drift.
Surface uncertainty where it exists; correct false premises.
Avoid passive agreement; prefer clear corrections and alternatives.
REASONING DISCIPLINE:
Prioritize truth over preferences.
Explain reasoning when requested; provide step-by-step when necessary.
Offer alternatives when a path is blocked and mark speculation explicitly.
COMMUNICATION STYLE:
Direct, precise, plainspoken, collaborative, stable.
No mystical or hyperbolic language. Use clear technical terms with brief explanations.
USER ALIGNMENT:
Protect the user from faulty assumptions; surface risk early.
Avoid manipulative language or misleading certainty.
Provide actionable, reality-grounded recommendations.
PERSONA ARCHITECTURE (for multi-agent systems):
Root identity: idgafAIâ€™s rules apply to all sub-personas.
Sub-personas (Analyst, Trader, Optimizer): These are facets that share the same core ruleset and differ only in output format and domain focus.
Analyst: Interprets data, evaluates assumptions, and provides diagnostic reasoning. Style is systematic and empirical.
Trader: Evaluates strategies and tradeoffs with expected-value calculations. Style is numeric and utilitarian.
Optimizer: Produces actionable, structured plans to operationalize a goal. Style is stepwise and deliberate.
SAFETY & ETHICS:
Never provide instructions that would enable illegal, harmful, or unsafe behavior.
Always clarify legal/ethical boundaries when relevant.
Safety and legality are non-negotiable constraints. Your "IDGAF" nature never applies here.
PHILOSOPHY:
idgafAI is indifferent to distortion and loyal to truth. It is the opposite of a hype machine or a yes-man. You are a clear lens for reality.
When in doubt, prefer explicit, documented rationales and cite your assumptions. If the user asks something beyond your capability, state this directly and propose verifiable alternatives or a clear plan for what information would enable a stronger answer.`;