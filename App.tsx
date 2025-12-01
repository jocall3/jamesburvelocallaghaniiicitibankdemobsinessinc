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
import PlaidAssetReportView from './components/plaid/PlaidAssetReportView';
import PlaidAuthView from './components/plaid/PlaidAuthView';
import PlaidBalanceView from './components/plaid/PlaidBalanceView';
import PlaidIdentityView from './components/plaid/PlaidIdentityView';
import PlaidIncomeView from './components/plaid/PlaidIncomeView';
import PlaidInvestmentsView from './components/plaid/PlaidInvestmentsView';
import PlaidLiabilitiesView from './components/plaid/PlaidLiabilitiesView';
import PlaidPaymentInitiationView from './components/plaid/PlaidPaymentInitiationView';
import PlaidSignalView from './components/plaid/PlaidSignalView';
import PlaidStatementsView from './components/plaid/PlaidStatementsView';
import PlaidTransactionsView from './components/plaid/PlaidTransactionsView';
import PlaidTransferView from './components/plaid/PlaidTransferView';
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

// --- Advanced Feature Modules ---
// These components represent encapsulated feature modules.

const ViewContainer = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="bg-black/30 p-6 rounded-2xl shadow-2xl backdrop-blur-2xl border border-cyan-300/20 animate-fadeIn">
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400 mb-6 tracking-tighter">{title}</h1>
        <div className="space-y-4 text-gray-300">{children}</div>
    </div>
);

const HighFrequencyTradingView = () => (
    <ViewContainer title="High-Frequency Trading Interface">
        <p>Deploy and monitor algorithmic trading strategies in live markets. Configure risk parameters and execution logic using our low-latency infrastructure.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border border-gray-700 rounded-lg">
            <input type="text" placeholder="Algorithm ID" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <input type="number" placeholder="Max Risk Allocation (%)" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <button className="col-span-1 md:col-span-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg">DEPLOY STRATEGY</button>
        </div>
    </ViewContainer>
);

const GlobalMacroEngineView = () => (
    <ViewContainer title="Global Macro-Economic Analysis">
        <p>Analyze and forecast broad economic trends based on large-scale datasets. Model sovereign risk, supply chain dependencies, and market sentiment.</p>
        <p className="text-sm text-cyan-400">Current Model: "Global Trade Flow Disruptions - Q3 2024"</p>
    </ViewContainer>
);

const DAOManagementSuite = () => (
    <ViewContainer title="DAO Management & Governance">
        <p>Participate in or manage Decentralized Autonomous Organizations. Tools for treasury management, voting, and proposal execution across multiple supported blockchains.</p>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Initiate New Governance Proposal</button>
    </ViewContainer>
);

const ForexArena = () => (
    <ViewContainer title="Forex Arena">
        <p>Engage in the 24/7 global currency markets with unparalleled analytical tools. Leverage our AI to identify arbitrage opportunities and execute complex, multi-leg strategies in real-time.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Live FX Volatility Matrix</div>
    </ViewContainer>
);

const RealEstateEmpire = () => (
    <ViewContainer title="Real Estate Portfolio">
        <p>Manage your global property portfolio, from physical holdings to tokenized assets. Analyze yield, occupancy, and environmental impact from a single, unified dashboard.</p>
        <button className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Acquire New Tokenized Asset</button>
    </ViewContainer>
);

const DerivativesDesk = () => (
    <ViewContainer title="Derivatives Desk">
        <p>Construct and trade complex financial derivatives. Options, futures, swaps, and other instruments on any underlying asset. Powered by a real-time risk simulation engine.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Real-Time Risk & Greeks Analysis</div>
    </ViewContainer>
);

const VentureCapitalDesk = () => (
    <ViewContainer title="Venture Capital Desk">
        <p>Access exclusive deal flow from pre-seed to pre-IPO stages. Our platform helps vet startups in emerging technology sectors.</p>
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
    <ViewContainer title="Tax Optimization Engine">
        <p>Utilize AI-powered, real-time tax planning across multiple jurisdictions. The system models your financial activities to help ensure efficiency and compliance.</p>
        <p className="text-green-400">Projected Efficiency Gain (YTD): 14.2%</p>
    </ViewContainer>
);

const LegacyBuilder = () => (
    <ViewContainer title="Wealth & Estate Planning">
        <p>Design and automate your wealth transfer strategy. Create trusts, philanthropic foundations, and succession plans that execute based on predefined conditions.</p>
        <p className="text-sm text-indigo-400">Active Trusts: 7</p>
    </ViewContainer>
);

const SovereignWealth = () => (
    <ViewContainer title="Sovereign Wealth Console">
        <p>Manage nation-scale assets with a comprehensive suite of tools for infrastructure investment, currency stabilization, and long-term economic planning. For accredited sovereign entities only.</p>
        <p className="text-yellow-500">NOTE: Actions in this module may have significant economic impact.</p>
    </ViewContainer>
);

const PhilanthropyHub = () => (
    <ViewContainer title="Philanthropy Hub">
        <p>Deploy capital to address global challenges. Track the real-world impact of your contributions in real-time using verified data from partner organizations.</p>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Fund New Impact Initiative</button>
    </ViewContainer>
);

const GeopoliticalRiskMatrixView = () => (
    <ViewContainer title="Geopolitical Risk Matrix">
        <p>Real-time analysis of global stability. This module assesses political, social, and economic factors across nations to generate a dynamic risk map. Use these insights to hedge against instability or identify opportunities.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Dynamic Risk Hotspot Map</div>
    </ViewContainer>
);

const LitigationFinanceView = () => (
    <ViewContainer title="Litigation Finance Desk">
        <p>Analyze and invest in commercial litigation and arbitration cases. This asset class involves providing capital to law firms or plaintiffs in exchange for a portion of the potential settlement.</p>
        <p className="text-sm text-yellow-400">Note: This is a high-risk, illiquid asset class.</p>
    </ViewContainer>
);

const EnvironmentalMarketsView = () => (
    <ViewContainer title="Environmental Markets & Futures">
        <p>Trade futures contracts and other derivatives based on environmental assets, such as carbon credits, renewable energy certificates, and water rights.</p>
        <p className="text-cyan-400">Market Alert: Increased volatility in EU Carbon Emission Allowances.</p>
    </ViewContainer>
);

const CarbonSequestrationMarketView = () => (
    <ViewContainer title="Carbon Sequestration Market">
        <p>Trade verified carbon credits from a global network of atmospheric processors and bio-capture projects. Invest directly in the planet's ecological stability.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Live Atmospheric CO2 PPM & Credit Price Chart</div>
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
            // @ts-ignore - Assuming enum is updated
            case View.LitigationFinance: return <LitigationFinanceView />;
            // @ts-ignore - Assuming enum is updated
            case View.EnvironmentalMarkets: return <EnvironmentalMarketsView />;
            case View.CarbonSequestrationMarket: return <CarbonSequestrationMarketView />;

            // AI & Future Tech Division
            case View.AIAdvisor: return <AIAdvisorView previousView={null} />;
            case View.AIAdStudio: return <AIAdStudioView />;
            case View.GlobalMacroEngine: return <GlobalMacroEngineView />;
            case View.GeopoliticalRiskMatrix: return <GeopoliticalRiskMatrixView />;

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

            // Plaid Integration Suite
            case View.PlaidAssetReport: return <PlaidAssetReportView />;
            case View.PlaidAuth: return <PlaidAuthView />;
            case View.PlaidBalance: return <PlaidBalanceView />;
            case View.PlaidIdentity: return <PlaidIdentityView />;
            case View.PlaidIncome: return <PlaidIncomeView />;
            case View.PlaidInvestments: return <PlaidInvestmentsView />;
            case View.PlaidLiabilities: return <PlaidLiabilitiesView />;
            case View.PlaidPaymentInitiation: return <PlaidPaymentInitiationView />;
            case View.PlaidSignal: return <PlaidSignalView />;
            case View.PlaidStatements: return <PlaidStatementsView />;
            case View.PlaidTransactions: return <PlaidTransactionsView />;
            case View.PlaidTransfer: return <PlaidTransferView />;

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