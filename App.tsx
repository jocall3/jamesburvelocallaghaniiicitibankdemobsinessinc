import React, { useContext, useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TransactionsView from './components/TransactionsView';
import SendMoneyView from './components/SendMoneyView';
import InvestmentsView from './components/InvestmentsView';
import AIAdvisorView from './components/AIAdvisorView';
import SecurityView from './components/SecurityView';
import BudgetsView from './components/BudgetsView';
import VoiceControl from './components/VoiceControl';
import QuantumWeaverView from './components/QuantumWeaverView';
import MarketplaceView from './components/MarketplaceView';
import CorporateCommandView from './components/CorporateCommandView';
import ModernTreasuryView from './components/ModernTreasuryView';
import OpenBankingView from './components/OpenBankingView';
import FinancialDemocracyView from './components/FinancialDemocracyView';
import AIAdStudioView from './components/AIAdStudioView';
import CryptoView from './components/CryptoView';
import FinancialGoalsView from './components/FinancialGoalsView';
import CreditHealthView from './components/CreditHealthView';
import APIIntegrationView from './components/APIIntegrationView';
import SettingsView from './components/SettingsView';
import PlaidDashboardView from './components/PlaidDashboardView';
import StripeDashboardView from './components/StripeDashboardView';
import MarqetaDashboardView from './components/MarqetaDashboardView';
import SSOView from './components/SSOView';
import PersonalizationView from './components/PersonalizationView';
import TheVisionView from './components/TheVisionView';
import LoginView from './components/LoginView';
import AlgoTradingLab from './components/AlgoTradingLab';
import ArtCollectibles from './components/ArtCollectibles';
import CommoditiesExchange from './components/CommoditiesExchange';
import ConciergeService from './components/ConciergeService';
import { DataContext } from './context/DataContext';
import { AuthContext } from './context/AuthContext';
import { View } from './types';

// --- EXPANDED UNIVERSE: Self-Contained Application Modules ---
// These components represent entire sub-applications, fully encapsulated and rendered within the main view.
// This architecture allows for extreme modularity and scalability, defining the future of integrated financial ecosystems.

const ViewContainer = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="bg-black/30 p-6 rounded-2xl shadow-2xl backdrop-blur-2xl border border-cyan-300/20 animate-fadeIn">
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400 mb-6 tracking-tighter">{title}</h1>
        <div className="space-y-4 text-gray-300">{children}</div>
    </div>
);

const HighFrequencyTradingView = () => (
    <ViewContainer title="High-Frequency Trading (HFT) Nexus">
        <p>Deploy autonomous trading agents into global markets. Configure strategies using our proprietary Quantum AI engine, operating at near-light speed.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border border-gray-700 rounded-lg">
            <input type="text" placeholder="Algorithm ID" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <input type="number" placeholder="Max Risk Allocation (%)" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <button className="col-span-1 md:col-span-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg">DEPLOY AGENT</button>
        </div>
    </ViewContainer>
);

const GlobalMacroEngineView = () => (
    <ViewContainer title="Global Macro-Economic Engine">
        <p>Simulate and forecast geopolitical and economic shifts. Our engine processes exabytes of data to provide actionable insights on sovereign risk, supply chain integrity, and market sentiment.</p>
        <p className="text-sm text-cyan-400">Current Simulation: "Post-Scarcity Economic Transition - Year 5"</p>
    </ViewContainer>
);

const DAOManagementSuite = () => (
    <ViewContainer title="DAO Management & Governance Suite">
        <p>Launch, manage, and participate in Decentralized Autonomous Organizations. Automate treasury management, voting, and proposal execution on a multi-chain, quantum-resistant ledger.</p>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Initiate New Governance Proposal</button>
    </ViewContainer>
);

const NeuralLaceInterfaceView = () => (
    <ViewContainer title="Neural Lace Interface">
        <p>Authorize and execute transactions with a thought. This module interfaces directly with your certified neural implant for the ultimate in security and speed. Calibration required.</p>
        <p className="text-yellow-400 text-sm">STATUS: Connected. Latency: 0.02ms. Cognitive Drift: 0.001%.</p>
    </ViewContainer>
);

const InterplanetaryAssetLedgerView = () => (
    <ViewContainer title="Interplanetary Asset Ledger">
        <p>Track and trade assets across the solar system. From Martian real estate to asteroid mining rights, the I.A.L. is the universal source of truth for off-world ownership, synchronized via quantum entanglement.</p>
        <p className="text-green-400">Q-Comms Link: STABLE. Next Sync: 1.2 seconds.</p>
    </ViewContainer>
);

const ForexArena = () => (
    <ViewContainer title="Forex Arena">
        <p>Engage in the 24/7 global currency markets with unparalleled analytical tools. Leverage our AI to identify arbitrage opportunities and execute complex, multi-leg strategies in real-time.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Live FX Volatility Matrix</div>
    </ViewContainer>
);

const RealEstateEmpire = () => (
    <ViewContainer title="Real Estate Empire">
        <p>Manage your global property portfolio, from physical holdings to tokenized digital twins in the metaverse. Analyze yield, occupancy, and environmental impact from a single, unified dashboard.</p>
        <button className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Acquire New Tokenized Asset</button>
    </ViewContainer>
);

const DerivativesDesk = () => (
    <ViewContainer title="Derivatives Desk">
        <p>Construct and trade complex financial derivatives. Options, futures, swaps, and exotic instruments on any underlying asset, including conceptual and digital assets. Powered by a real-time risk simulation engine.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Real-Time Risk & Greeks Analysis</div>
    </ViewContainer>
);

const VentureCapitalDesk = () => (
    <ViewContainer title="Venture Capital Desk">
        <p>Access exclusive deal flow from pre-seed to pre-IPO stages. Our AI scouts and vets startups defining the next technological paradigm, from quantum computing to synthetic biology.</p>
        <p className="text-sm text-cyan-400">Current Focus: Series A, Decentralized Energy Grids.</p>
    </ViewContainer>
);

const PrivateEquityLounge = () => (
    <ViewContainer title="Private Equity Lounge">
        <p>Participate in leveraged buyouts and corporate restructuring deals. Collaborate with other capital partners in a secure, virtual data room with integrated AI-driven due diligence.</p>
        <button className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Review Active Deals</button>
    </ViewContainer>
);

const TaxOptimizationChamber = () => (
    <ViewContainer title="Tax Optimization Chamber">
        <p>Utilize AI-powered, real-time tax planning across all global jurisdictions. The system continuously models your financial activities to ensure maximum efficiency and compliance, adapting to regulatory changes instantly.</p>
        <p className="text-green-400">Projected Efficiency Gain (YTD): 14.2%</p>
    </ViewContainer>
);

const LegacyBuilder = () => (
    <ViewContainer title="Legacy Builder">
        <p>Design and automate your dynastic wealth transfer strategy. Create intelligent trusts, philanthropic foundations, and succession plans that execute autonomously based on predefined conditions over centuries.</p>
        <p className="text-sm text-indigo-400">Active Trusts: 7 | Projected Terminus: 2452 C.E.</p>
    </ViewContainer>
);

const SovereignWealth = () => (
    <ViewContainer title="Sovereign Wealth Console">
        <p>Manage nation-scale assets with a comprehensive suite of tools for infrastructure investment, currency stabilization, and long-term economic planning. For accredited sovereign entities only.</p>
        <p className="text-yellow-500">WARNING: Actions in this module have significant geopolitical impact.</p>
    </ViewContainer>
);

const PhilanthropyHub = () => (
    <ViewContainer title="Philanthropy Hub">
        <p>Deploy capital to solve humanity's greatest challenges. Track the real-world impact of your contributions in real-time using a network of satellite and on-the-ground IoT sensors. Maximize your positive influence.</p>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Fund New Impact Initiative</button>
    </ViewContainer>
);


const App: React.FC = () => {
    const dataContext = useContext(DataContext);
    const authContext = useContext(AuthContext);

    if (!dataContext || !authContext) {
        return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading Context...</div>;
    }
    const { isAuthenticated } = authContext;
    const { customBackgroundUrl, activeIllusion, activeView, setActiveView } = dataContext;
    
    const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Default to open for expansive view

    const renderActiveView = () => {
        switch (activeView) {
            // Core Financial Suite
            case View.Dashboard: return <Dashboard setActiveView={setActiveView} />;
            case View.Transactions: return <TransactionsView />;
            case View.SendMoney: return <SendMoneyView setActiveView={setActiveView} />;
            case View.Budgets: return <BudgetsView />;
            case View.FinancialGoals: return <FinancialGoalsView />;
            case View.CreditHealth: return <CreditHealthView />;

            // Investment & Trading Platforms
            case View.Investments: return <InvestmentsView />;
            case View.CryptoWeb3: return <CryptoView />;
            case View.AlgoTradingLab: return <AlgoTradingLab />;
            case View.HighFrequencyTrading: return <HighFrequencyTradingView />;
            case View.ForexArena: return <ForexArena />;
            case View.CommoditiesExchange: return <CommoditiesExchange />;
            case View.RealEstateEmpire: return <RealEstateEmpire />;
            case View.ArtCollectibles: return <ArtCollectibles />;
            case View.DerivativesDesk: return <DerivativesDesk />;
            case View.VentureCapital: return <VentureCapitalDesk />;
            case View.PrivateEquity: return <PrivateEquityLounge />;

            // AI & Future Tech Division
            case View.AIAdvisor: return <AIAdvisorView previousView={null} />;
            case View.QuantumWeaver: return <QuantumWeaverView />;
            case View.AIAdStudio: return <AIAdStudioView />;
            case View.GlobalMacroEngine: return <GlobalMacroEngineView />;
            case View.NeuralLaceInterface: return <NeuralLaceInterfaceView />;

            // Corporate & Enterprise Solutions
            case View.CorporateCommand: return <CorporateCommandView setActiveView={setActiveView} />;
            case View.ModernTreasury: return <ModernTreasuryView />;
            case View.DAOManagement: return <DAOManagementSuite />;
            case View.SovereignWealth: return <SovereignWealth />;

            // Wealth & Legacy Management
            case View.TaxOptimization: return <TaxOptimizationChamber />;
            case View.LegacyBuilder: return <LegacyBuilder />;
            case View.Philanthropy: return <PhilanthropyHub />;
            case View.ConciergeService: return <ConciergeService />;
            
            // Platform & Ecosystem
            case View.AgentMarketplace: return <MarketplaceView />;
            case View.OpenBanking: return <OpenBankingView />;
            case View.FinancialDemocracy: return <FinancialDemocracyView />;
            case View.InterplanetaryAssetLedger: return <InterplanetaryAssetLedgerView />;
            case View.TheVision: return <TheVisionView />;

            // Settings & Security
            case View.SecurityCenter: return <SecurityView />;
            case View.Personalization: return <PersonalizationView />;
            case View.CardCustomization: return <div>Card Customization Component</div>; // Placeholder
            case View.Settings: return <SettingsView />;
            case View.SSO: return <SSOView />;

            // API Dashboards
            case View.APIStatus: return <APIIntegrationView />;
            case View.DataNetwork: return <PlaidDashboardView />;
            case View.Payments: return <StripeDashboardView />;
            case View.CardPrograms: return <MarqetaDashboardView />;

            default: return <Dashboard setActiveView={setActiveView} />;
        }
    };

    const backgroundStyle: React.CSSProperties = customBackgroundUrl ? { backgroundImage: `url(${customBackgroundUrl})` } : {};
    
    if (!isAuthenticated) {
        return <LoginView />;
    }

    return (
        <div id="app-container" style={backgroundStyle} className={`bg-cover bg-center bg-fixed ${activeIllusion === 'aurora' ? 'aurora-bg' : ''} h-screen w-full overflow-hidden`}>
             <div className={`flex h-full bg-gray-950/90 text-gray-200 backdrop-blur-2xl`}>
                <Sidebar activeView={activeView} setActiveView={setActiveView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
                <div className="flex-1 flex flex-col overflow-hidden relative">
                    <Header onMenuClick={() => setIsSidebarOpen(prev => !prev)} setActiveView={setActiveView} />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 relative z-0">
                        {renderActiveView()}
                    </main>
                </div>
                <VoiceControl setActiveView={setActiveView} />
            </div>
            {activeIllusion === 'aurora' && (
                <style>{`
                .aurora-bg { background: #030712; position: relative; }
                .aurora-bg::before, .aurora-bg::after { content: ''; position: absolute; width: 800px; height: 800px; border-radius: 50%; filter: blur(150px); opacity: 0.3; mix-blend-mode: screen; animation: aurora-flow 20s infinite linear; pointer-events: none; }
                .aurora-bg::before { background: radial-gradient(circle, #06b6d4, transparent); top: -20%; left: -20%; }
                .aurora-bg::after { background: radial-gradient(circle, #4f46e5, transparent); bottom: -20%; right: -20%; animation-delay: -10s; }
                @keyframes aurora-flow { 0% { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(100px, 100px) rotate(180deg); } 100% { transform: translate(0, 0) rotate(360deg); } }
                .animate-fadeIn { animation: fadeIn 0.5s ease-in-out; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                `}</style>
            )}
        </div>
    );
};

export default App;