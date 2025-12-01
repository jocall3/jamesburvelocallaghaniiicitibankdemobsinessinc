import React, { useContext } from 'react';
import { DataContext } from './context/DataContext';
import { AuthContext } from './context/AuthContext';

// --- Comprehensive View Component Imports ---

// Root components/ directory
import Dashboard from './components/Dashboard';
import TransactionsView from './components/TransactionsView';
import SendMoneyView from './components/SendMoneyView';
import InvestmentsView from './components/InvestmentsView';
import AIAdvisorView from './components/AIAdvisorView';
import SecurityView from './components/SecurityView';
import BudgetsView from './components/BudgetsView';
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

// components/citibank/
import CitibankDashboardView from './components/citibank/CitibankDashboardView';
import CitibankTransactionsView from './components/citibank/CitibankTransactionsView';
import CitibankTransferView from './components/citibank/CitibankTransferView';

// components/plaid/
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

// src/views/
import AccountsView from './src/views/AccountsView';
import CardManagementView from './src/views/CardManagementView';
import SrcDashboardView from './src/views/DashboardView';
import HelpSupportView from './src/views/HelpSupportView';
import LoanCenterView from './src/views/LoanCenterView';
import SrcLoginView from './src/views/LoginView';
import ProfileView from './src/views/ProfileView';
import RewardsView from './src/views/RewardsView';
import SrcSettingsView from './src/views/SettingsView';
import SrcTransactionsView from './src/views/TransactionsView';
import TransferView from './src/views/TransferView';

// src/modules/ai/views/
import SrcAIAdvisorView from './src/modules/ai/views/AIAdvisorView';
import AIAgentMarketplaceView from './src/modules/ai/views/AIAgentMarketplaceView';
import AIAgentStudioView from './src/modules/ai/views/AIAgentStudioView';
import AIModelManagerView from './src/modules/ai/views/AIModelManagerView';
import AIPromptLibraryView from './src/modules/ai/views/AIPromptLibraryView';

// src/modules/analytics/views/
import AnalyticsDashboardView from './src/modules/analytics/views/AnalyticsDashboardView';
import DataExportView from './src/modules/analytics/views/DataExportView';
import ReportBuilderView from './src/modules/analytics/views/ReportBuilderView';

// src/modules/auth/views/
import AuthDashboardView from './src/modules/auth/views/AuthDashboardView';
import MFAConfigView from './src/modules/auth/views/MFAConfigView';
import PasswordPolicyView from './src/modules/auth/views/PasswordPolicyView';
import SSOConfigView from './src/modules/auth/views/SSOConfigView';
import UserManagementView from './src/modules/auth/views/UserManagementView';

// src/modules/budgeting/views/
import BudgetSetupView from './src/modules/budgeting/views/BudgetSetupView';
import BudgetTrackerView from './src/modules/budgeting/views/BudgetTrackerView';

// src/modules/cards/views/
import CardDesignView from './src/modules/cards/views/CardDesignView';
import CardIssuingView from './src/modules/cards/views/CardIssuingView';
import CardSettingsView from './src/modules/cards/views/CardSettingsView';

// src/modules/compliance/views/
import ComplianceDashboardView from './src/modules/compliance/views/ComplianceDashboardView';
import KYCView from './src/modules/compliance/views/KYCView';
import TransactionMonitoringView from './src/modules/compliance/views/TransactionMonitoringView';

// src/modules/crypto/views/
import CryptoPortfolioView from './src/modules/crypto/views/CryptoPortfolioView';
import CryptoTradingView from './src/modules/crypto/views/CryptoTradingView';
import StakingView from './src/modules/crypto/views/StakingView';
import WalletView from './src/modules/crypto/views/WalletView';

// src/modules/data/views/
import DataConnectorsView from './src/modules/data/views/DataConnectorsView';
import DataDashboardView from './src/modules/data/views/DataDashboardView';
import DataMappingView from './src/modules/data/views/DataMappingView';

// src/modules/investments/views/
import InvestmentPortfolioView from './src/modules/investments/views/InvestmentPortfolioView';
import MarketDataView from './src/modules/investments/views/MarketDataView';
import StockTradingView from './src/modules/investments/views/StockTradingView';

// src/modules/loans/views/
import LoanApplicationView from './src/modules/loans/views/LoanApplicationView';
import LoanDashboardView from './src/modules/loans/views/LoanDashboardView';
import LoanRepaymentView from './src/modules/loans/views/LoanRepaymentView';

// src/modules/notifications/views/
import NotificationPreferencesView from './src/modules/notifications/views/NotificationPreferencesView';
import NotificationTemplatesView from './src/modules/notifications/views/NotificationTemplatesView';

// src/modules/plaid/views/
import PlaidLinkView from './src/modules/plaid/views/PlaidLinkView';
import PlaidTestView from './src/modules/plaid/views/PlaidTestView';

// src/modules/rewards/views/
import RewardsAdminView from './src/modules/rewards/views/RewardsAdminView';
import RewardsCatalogView from './src/modules/rewards/views/RewardsCatalogView';

// src/modules/stripe/views/
import StripeConnectView from './src/modules/stripe/views/StripeConnectView';
import SrcStripeDashboardView from './src/modules/stripe/views/StripeDashboardView';

// src/modules/support/views/
import SupportTicketView from './src/modules/support/views/SupportTicketView';
import SupportTicketsView from './src/modules/support/views/SupportTicketsView';

// src/modules/transfers/views/
import InternationalTransferView from './src/modules/transfers/views/InternationalTransferView';
import P2PTransferView from './src/modules/transfers/views/P2PTransferView';
import ScheduledTransferView from './src/modules/transfers/views/ScheduledTransferView';


const ViewWrapper = ({ title, path, children }: { title: string, path: string, children: React.ReactNode }) => (
    <div className="mb-8 border border-cyan-300/20 rounded-2xl bg-black/30 backdrop-blur-lg shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-gray-900/50 px-4 py-2 border-b border-cyan-300/20">
            <h2 className="text-xl font-bold text-cyan-300 tracking-tighter">{title}</h2>
            <p className="text-xs text-gray-400 font-mono">{path}</p>
        </div>
        <div className="p-6 text-gray-300">
            {children}
        </div>
    </div>
);

// --- Advanced Feature Modules ---
// These components represent encapsulated feature modules.

const HighFrequencyTradingView = () => (
    <>
        <p>Deploy and monitor algorithmic trading strategies in live markets. Configure risk parameters and execution logic using our low-latency infrastructure.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border border-gray-700 rounded-lg">
            <input type="text" placeholder="Algorithm ID" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <input type="number" placeholder="Max Risk Allocation (%)" className="bg-gray-800 border border-gray-600 rounded p-2 focus:ring-cyan-400 focus:border-cyan-400" />
            <button className="col-span-1 md:col-span-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg">DEPLOY STRATEGY</button>
        </div>
    </>
);

const GlobalMacroEngineView = () => (
    <>
        <p>Analyze and forecast broad economic trends based on large-scale datasets. Model sovereign risk, supply chain dependencies, and market sentiment.</p>
        <p className="text-sm text-cyan-400">Current Model: "Global Trade Flow Disruptions - Q3 2024"</p>
    </>
);

const DAOManagementSuite = () => (
    <>
        <p>Participate in or manage Decentralized Autonomous Organizations. Tools for treasury management, voting, and proposal execution across multiple supported blockchains.</p>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Initiate New Governance Proposal</button>
    </>
);

const ForexArena = () => (
    <>
        <p>Engage in the 24/7 global currency markets with unparalleled analytical tools. Leverage our AI to identify arbitrage opportunities and execute complex, multi-leg strategies in real-time.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Live FX Volatility Matrix</div>
    </>
);

const RealEstateEmpire = () => (
    <>
        <p>Manage your global property portfolio, from physical holdings to tokenized assets. Analyze yield, occupancy, and environmental impact from a single, unified dashboard.</p>
        <button className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Acquire New Tokenized Asset</button>
    </>
);

const DerivativesDesk = () => (
    <>
        <p>Construct and trade complex financial derivatives. Options, futures, swaps, and other instruments on any underlying asset. Powered by a real-time risk simulation engine.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Real-Time Risk & Greeks Analysis</div>
    </>
);

const VentureCapitalDesk = () => (
    <>
        <p>Access exclusive deal flow from pre-seed to pre-IPO stages. Our platform helps vet startups in emerging technology sectors.</p>
        <p className="text-sm text-cyan-400">Current Focus: Series A, Decentralized Energy Grids.</p>
    </>
);

const PrivateEquityLounge = () => (
    <>
        <p>Participate in leveraged buyouts and corporate restructuring deals. Collaborate with other capital partners in a secure, virtual data room with integrated AI-driven due diligence.</p>
        <button className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Review Active Deals</button>
    </>
);

const TaxOptimizationChamber = () => (
    <>
        <p>Utilize AI-powered, real-time tax planning across multiple jurisdictions. The system models your financial activities to help ensure efficiency and compliance.</p>
        <p className="text-green-400">Projected Efficiency Gain (YTD): 14.2%</p>
    </>
);

const LegacyBuilder = () => (
    <>
        <p>Design and automate your wealth transfer strategy. Create trusts, philanthropic foundations, and succession plans that execute based on predefined conditions.</p>
        <p className="text-sm text-indigo-400">Active Trusts: 7</p>
    </>
);

const SovereignWealth = () => (
    <>
        <p>Manage nation-scale assets with a comprehensive suite of tools for infrastructure investment, currency stabilization, and long-term economic planning. For accredited sovereign entities only.</p>
        <p className="text-yellow-500">NOTE: Actions in this module may have significant economic impact.</p>
    </>
);

const PhilanthropyHub = () => (
    <>
        <p>Deploy capital to address global challenges. Track the real-world impact of your contributions in real-time using verified data from partner organizations.</p>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg mt-2">Fund New Impact Initiative</button>
    </>
);

const GeopoliticalRiskMatrixView = () => (
    <>
        <p>Real-time analysis of global stability. This module assesses political, social, and economic factors across nations to generate a dynamic risk map. Use these insights to hedge against instability or identify opportunities.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Dynamic Risk Hotspot Map</div>
    </>
);

const LitigationFinanceView = () => (
    <>
        <p>Analyze and invest in commercial litigation and arbitration cases. This asset class involves providing capital to law firms or plaintiffs in exchange for a portion of the potential settlement.</p>
        <p className="text-sm text-yellow-400">Note: This is a high-risk, illiquid asset class.</p>
    </>
);

const EnvironmentalMarketsView = () => (
    <>
        <p>Trade futures contracts and other derivatives based on environmental assets, such as carbon credits, renewable energy certificates, and water rights.</p>
        <p className="text-cyan-400">Market Alert: Increased volatility in EU Carbon Emission Allowances.</p>
    </>
);

const CarbonSequestrationMarketView = () => (
    <>
        <p>Trade verified carbon credits from a global network of atmospheric processors and bio-capture projects. Invest directly in the planet's ecological stability.</p>
        <div className="h-64 bg-gray-800/50 rounded-lg mt-4 flex items-center justify-center text-gray-500">Live Atmospheric CO2 PPM & Credit Price Chart</div>
    </>
);


const App: React.FC = () => {
    const dataContext = useContext(DataContext);
    const authContext = useContext(AuthContext);

    if (!dataContext || !authContext) {
        return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading Context...</div>;
    }
    const { isAuthenticated } = authContext;
    const { customBackgroundUrl, activeIllusion } = dataContext;
    
    const backgroundStyle: React.CSSProperties = customBackgroundUrl ? { backgroundImage: `url(${customBackgroundUrl})` } : {};
    
    if (!isAuthenticated) {
        return <LoginView />;
    }

    return (
        <div id="app-container" style={backgroundStyle} className={`bg-cover bg-center bg-fixed ${activeIllusion === 'aurora' ? 'aurora-bg' : ''} h-screen w-full overflow-hidden`}>
             <div className={`h-full bg-gray-950/90 text-gray-200 backdrop-blur-2xl`}>
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 relative z-0">
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400 mb-8 tracking-tighter">Component Showcase</h1>
                    
                    {/* --- Local Components --- */}
                    <ViewWrapper title="HighFrequencyTradingView" path="App.tsx (Local)"><HighFrequencyTradingView /></ViewWrapper>
                    <ViewWrapper title="GlobalMacroEngineView" path="App.tsx (Local)"><GlobalMacroEngineView /></ViewWrapper>
                    <ViewWrapper title="DAOManagementSuite" path="App.tsx (Local)"><DAOManagementSuite /></ViewWrapper>
                    <ViewWrapper title="ForexArena" path="App.tsx (Local)"><ForexArena /></ViewWrapper>
                    <ViewWrapper title="RealEstateEmpire" path="App.tsx (Local)"><RealEstateEmpire /></ViewWrapper>
                    <ViewWrapper title="DerivativesDesk" path="App.tsx (Local)"><DerivativesDesk /></ViewWrapper>
                    <ViewWrapper title="VentureCapitalDesk" path="App.tsx (Local)"><VentureCapitalDesk /></ViewWrapper>
                    <ViewWrapper title="PrivateEquityLounge" path="App.tsx (Local)"><PrivateEquityLounge /></ViewWrapper>
                    <ViewWrapper title="TaxOptimizationChamber" path="App.tsx (Local)"><TaxOptimizationChamber /></ViewWrapper>
                    <ViewWrapper title="LegacyBuilder" path="App.tsx (Local)"><LegacyBuilder /></ViewWrapper>
                    <ViewWrapper title="SovereignWealth" path="App.tsx (Local)"><SovereignWealth /></ViewWrapper>
                    <ViewWrapper title="PhilanthropyHub" path="App.tsx (Local)"><PhilanthropyHub /></ViewWrapper>
                    <ViewWrapper title="GeopoliticalRiskMatrixView" path="App.tsx (Local)"><GeopoliticalRiskMatrixView /></ViewWrapper>
                    <ViewWrapper title="LitigationFinanceView" path="App.tsx (Local)"><LitigationFinanceView /></ViewWrapper>
                    <ViewWrapper title="EnvironmentalMarketsView" path="App.tsx (Local)"><EnvironmentalMarketsView /></ViewWrapper>
                    <ViewWrapper title="CarbonSequestrationMarketView" path="App.tsx (Local)"><CarbonSequestrationMarketView /></ViewWrapper>

                    {/* --- Imported Components from ./components/ --- */}
                    <ViewWrapper title="Dashboard" path="./components/Dashboard.tsx"><Dashboard setActiveView={() => {}} /></ViewWrapper>
                    <ViewWrapper title="TransactionsView" path="./components/TransactionsView.tsx"><TransactionsView /></ViewWrapper>
                    <ViewWrapper title="SendMoneyView" path="./components/SendMoneyView.tsx"><SendMoneyView setActiveView={() => {}} /></ViewWrapper>
                    <ViewWrapper title="InvestmentsView" path="./components/InvestmentsView.tsx"><InvestmentsView /></ViewWrapper>
                    <ViewWrapper title="AIAdvisorView" path="./components/AIAdvisorView.tsx"><AIAdvisorView previousView={null} /></ViewWrapper>
                    <ViewWrapper title="SecurityView" path="./components/SecurityView.tsx"><SecurityView /></ViewWrapper>
                    <ViewWrapper title="BudgetsView" path="./components/BudgetsView.tsx"><BudgetsView /></ViewWrapper>
                    <ViewWrapper title="MarketplaceView" path="./components/MarketplaceView.tsx"><MarketplaceView /></ViewWrapper>
                    <ViewWrapper title="CorporateCommandView" path="./components/CorporateCommandView.tsx"><CorporateCommandView setActiveView={() => {}} /></ViewWrapper>
                    <ViewWrapper title="ModernTreasuryView" path="./components/ModernTreasuryView.tsx"><ModernTreasuryView /></ViewWrapper>
                    <ViewWrapper title="OpenBankingView" path="./components/OpenBankingView.tsx"><OpenBankingView /></ViewWrapper>
                    <ViewWrapper title="FinancialDemocracyView" path="./components/FinancialDemocracyView.tsx"><FinancialDemocracyView /></ViewWrapper>
                    <ViewWrapper title="AIAdStudioView" path="./components/AIAdStudioView.tsx"><AIAdStudioView /></ViewWrapper>
                    <ViewWrapper title="CryptoView" path="./components/CryptoView.tsx"><CryptoView /></ViewWrapper>
                    <ViewWrapper title="FinancialGoalsView" path="./components/FinancialGoalsView.tsx"><FinancialGoalsView /></ViewWrapper>
                    <ViewWrapper title="CreditHealthView" path="./components/CreditHealthView.tsx"><CreditHealthView /></ViewWrapper>
                    <ViewWrapper title="APIIntegrationView" path="./components/APIIntegrationView.tsx"><APIIntegrationView /></ViewWrapper>
                    <ViewWrapper title="SettingsView" path="./components/SettingsView.tsx"><SettingsView /></ViewWrapper>
                    <ViewWrapper title="PlaidDashboardView" path="./components/PlaidDashboardView.tsx"><PlaidDashboardView /></ViewWrapper>
                    <ViewWrapper title="StripeDashboardView" path="./components/StripeDashboardView.tsx"><StripeDashboardView /></ViewWrapper>
                    <ViewWrapper title="MarqetaDashboardView" path="./components/MarqetaDashboardView.tsx"><MarqetaDashboardView /></ViewWrapper>
                    <ViewWrapper title="SSOView" path="./components/SSOView.tsx"><SSOView /></ViewWrapper>
                    <ViewWrapper title="PersonalizationView" path="./components/PersonalizationView.tsx"><PersonalizationView /></ViewWrapper>
                    <ViewWrapper title="TheVisionView" path="./components/TheVisionView.tsx"><TheVisionView /></ViewWrapper>
                    <ViewWrapper title="LoginView" path="./components/LoginView.tsx"><LoginView /></ViewWrapper>
                    <ViewWrapper title="AlgoTradingLab" path="./components/AlgoTradingLab.tsx"><AlgoTradingLab /></ViewWrapper>
                    <ViewWrapper title="ArtCollectibles" path="./components/ArtCollectibles.tsx"><ArtCollectibles /></ViewWrapper>
                    <ViewWrapper title="CommoditiesExchange" path="./components/CommoditiesExchange.tsx"><CommoditiesExchange /></ViewWrapper>
                    <ViewWrapper title="ConciergeService" path="./components/ConciergeService.tsx"><ConciergeService /></ViewWrapper>

                    {/* --- Imported Components from ./components/citibank/ --- */}
                    <ViewWrapper title="CitibankDashboardView" path="./components/citibank/CitibankDashboardView.tsx"><CitibankDashboardView /></ViewWrapper>
                    <ViewWrapper title="CitibankTransactionsView" path="./components/citibank/CitibankTransactionsView.tsx"><CitibankTransactionsView /></ViewWrapper>
                    <ViewWrapper title="CitibankTransferView" path="./components/citibank/CitibankTransferView.tsx"><CitibankTransferView /></ViewWrapper>

                    {/* --- Imported Components from ./components/plaid/ --- */}
                    <ViewWrapper title="PlaidAssetReportView" path="./components/plaid/PlaidAssetReportView.tsx"><PlaidAssetReportView /></ViewWrapper>
                    <ViewWrapper title="PlaidAuthView" path="./components/plaid/PlaidAuthView.tsx"><PlaidAuthView /></ViewWrapper>
                    <ViewWrapper title="PlaidBalanceView" path="./components/plaid/PlaidBalanceView.tsx"><PlaidBalanceView /></ViewWrapper>
                    <ViewWrapper title="PlaidIdentityView" path="./components/plaid/PlaidIdentityView.tsx"><PlaidIdentityView /></ViewWrapper>
                    <ViewWrapper title="PlaidIncomeView" path="./components/plaid/PlaidIncomeView.tsx"><PlaidIncomeView /></ViewWrapper>
                    <ViewWrapper title="PlaidInvestmentsView" path="./components/plaid/PlaidInvestmentsView.tsx"><PlaidInvestmentsView /></ViewWrapper>
                    <ViewWrapper title="PlaidLiabilitiesView" path="./components/plaid/PlaidLiabilitiesView.tsx"><PlaidLiabilitiesView /></ViewWrapper>
                    <ViewWrapper title="PlaidPaymentInitiationView" path="./components/plaid/PlaidPaymentInitiationView.tsx"><PlaidPaymentInitiationView /></ViewWrapper>
                    <ViewWrapper title="PlaidSignalView" path="./components/plaid/PlaidSignalView.tsx"><PlaidSignalView /></ViewWrapper>
                    <ViewWrapper title="PlaidStatementsView" path="./components/plaid/PlaidStatementsView.tsx"><PlaidStatementsView /></ViewWrapper>
                    <ViewWrapper title="PlaidTransactionsView" path="./components/plaid/PlaidTransactionsView.tsx"><PlaidTransactionsView /></ViewWrapper>
                    <ViewWrapper title="PlaidTransferView" path="./components/plaid/PlaidTransferView.tsx"><PlaidTransferView /></ViewWrapper>

                    {/* --- Imported Components from ./src/views/ --- */}
                    <ViewWrapper title="AccountsView" path="./src/views/AccountsView.tsx"><AccountsView /></ViewWrapper>
                    <ViewWrapper title="CardManagementView" path="./src/views/CardManagementView.tsx"><CardManagementView /></ViewWrapper>
                    <ViewWrapper title="SrcDashboardView" path="./src/views/DashboardView.tsx"><SrcDashboardView /></ViewWrapper>
                    <ViewWrapper title="HelpSupportView" path="./src/views/HelpSupportView.tsx"><HelpSupportView /></ViewWrapper>
                    <ViewWrapper title="LoanCenterView" path="./src/views/LoanCenterView.tsx"><LoanCenterView /></ViewWrapper>
                    <ViewWrapper title="SrcLoginView" path="./src/views/LoginView.tsx"><SrcLoginView /></ViewWrapper>
                    <ViewWrapper title="ProfileView" path="./src/views/ProfileView.tsx"><ProfileView /></ViewWrapper>
                    <ViewWrapper title="RewardsView" path="./src/views/RewardsView.tsx"><RewardsView /></ViewWrapper>
                    <ViewWrapper title="SrcSettingsView" path="./src/views/SettingsView.tsx"><SrcSettingsView /></ViewWrapper>
                    <ViewWrapper title="SrcTransactionsView" path="./src/views/TransactionsView.tsx"><SrcTransactionsView /></ViewWrapper>
                    <ViewWrapper title="TransferView" path="./src/views/TransferView.tsx"><TransferView /></ViewWrapper>

                    {/* --- Imported Components from ./src/modules/ --- */}
                    <ViewWrapper title="SrcAIAdvisorView" path="./src/modules/ai/views/AIAdvisorView.tsx"><SrcAIAdvisorView /></ViewWrapper>
                    <ViewWrapper title="AIAgentMarketplaceView" path="./src/modules/ai/views/AIAgentMarketplaceView.tsx"><AIAgentMarketplaceView /></ViewWrapper>
                    <ViewWrapper title="AIAgentStudioView" path="./src/modules/ai/views/AIAgentStudioView.tsx"><AIAgentStudioView /></ViewWrapper>
                    <ViewWrapper title="AIModelManagerView" path="./src/modules/ai/views/AIModelManagerView.tsx"><AIModelManagerView /></ViewWrapper>
                    <ViewWrapper title="AIPromptLibraryView" path="./src/modules/ai/views/AIPromptLibraryView.tsx"><AIPromptLibraryView /></ViewWrapper>
                    <ViewWrapper title="AnalyticsDashboardView" path="./src/modules/analytics/views/AnalyticsDashboardView.tsx"><AnalyticsDashboardView /></ViewWrapper>
                    <ViewWrapper title="DataExportView" path="./src/modules/analytics/views/DataExportView.tsx"><DataExportView /></ViewWrapper>
                    <ViewWrapper title="ReportBuilderView" path="./src/modules/analytics/views/ReportBuilderView.tsx"><ReportBuilderView /></ViewWrapper>
                    <ViewWrapper title="AuthDashboardView" path="./src/modules/auth/views/AuthDashboardView.tsx"><AuthDashboardView /></ViewWrapper>
                    <ViewWrapper title="MFAConfigView" path="./src/modules/auth/views/MFAConfigView.tsx"><MFAConfigView /></ViewWrapper>
                    <ViewWrapper title="PasswordPolicyView" path="./src/modules/auth/views/PasswordPolicyView.tsx"><PasswordPolicyView /></ViewWrapper>
                    <ViewWrapper title="SSOConfigView" path="./src/modules/auth/views/SSOConfigView.tsx"><SSOConfigView /></ViewWrapper>
                    <ViewWrapper title="UserManagementView" path="./src/modules/auth/views/UserManagementView.tsx"><UserManagementView /></ViewWrapper>
                    <ViewWrapper title="BudgetSetupView" path="./src/modules/budgeting/views/BudgetSetupView.tsx"><BudgetSetupView /></ViewWrapper>
                    <ViewWrapper title="BudgetTrackerView" path="./src/modules/budgeting/views/BudgetTrackerView.tsx"><BudgetTrackerView /></ViewWrapper>
                    <ViewWrapper title="CardDesignView" path="./src/modules/cards/views/CardDesignView.tsx"><CardDesignView /></ViewWrapper>
                    <ViewWrapper title="CardIssuingView" path="./src/modules/cards/views/CardIssuingView.tsx"><CardIssuingView /></ViewWrapper>
                    <ViewWrapper title="CardSettingsView" path="./src/modules/cards/views/CardSettingsView.tsx"><CardSettingsView /></ViewWrapper>
                    <ViewWrapper title="ComplianceDashboardView" path="./src/modules/compliance/views/ComplianceDashboardView.tsx"><ComplianceDashboardView /></ViewWrapper>
                    <ViewWrapper title="KYCView" path="./src/modules/compliance/views/KYCView.tsx"><KYCView /></ViewWrapper>
                    <ViewWrapper title="TransactionMonitoringView" path="./src/modules/compliance/views/TransactionMonitoringView.tsx"><TransactionMonitoringView /></ViewWrapper>
                    <ViewWrapper title="CryptoPortfolioView" path="./src/modules/crypto/views/CryptoPortfolioView.tsx"><CryptoPortfolioView /></ViewWrapper>
                    <ViewWrapper title="CryptoTradingView" path="./src/modules/crypto/views/CryptoTradingView.tsx"><CryptoTradingView /></ViewWrapper>
                    <ViewWrapper title="StakingView" path="./src/modules/crypto/views/StakingView.tsx"><StakingView /></ViewWrapper>
                    <ViewWrapper title="WalletView" path="./src/modules/crypto/views/WalletView.tsx"><WalletView /></ViewWrapper>
                    <ViewWrapper title="DataConnectorsView" path="./src/modules/data/views/DataConnectorsView.tsx"><DataConnectorsView /></ViewWrapper>
                    <ViewWrapper title="DataDashboardView" path="./src/modules/data/views/DataDashboardView.tsx"><DataDashboardView /></ViewWrapper>
                    <ViewWrapper title="DataMappingView" path="./src/modules/data/views/DataMappingView.tsx"><DataMappingView /></ViewWrapper>
                    <ViewWrapper title="InvestmentPortfolioView" path="./src/modules/investments/views/InvestmentPortfolioView.tsx"><InvestmentPortfolioView /></ViewWrapper>
                    <ViewWrapper title="MarketDataView" path="./src/modules/investments/views/MarketDataView.tsx"><MarketDataView /></ViewWrapper>
                    <ViewWrapper title="StockTradingView" path="./src/modules/investments/views/StockTradingView.tsx"><StockTradingView /></ViewWrapper>
                    <ViewWrapper title="LoanApplicationView" path="./src/modules/loans/views/LoanApplicationView.tsx"><LoanApplicationView /></ViewWrapper>
                    <ViewWrapper title="LoanDashboardView" path="./src/modules/loans/views/LoanDashboardView.tsx"><LoanDashboardView /></ViewWrapper>
                    <ViewWrapper title="LoanRepaymentView" path="./src/modules/loans/views/LoanRepaymentView.tsx"><LoanRepaymentView /></ViewWrapper>
                    <ViewWrapper title="NotificationPreferencesView" path="./src/modules/notifications/views/NotificationPreferencesView.tsx"><NotificationPreferencesView /></ViewWrapper>
                    <ViewWrapper title="NotificationTemplatesView" path="./src/modules/notifications/views/NotificationTemplatesView.tsx"><NotificationTemplatesView /></ViewWrapper>
                    <ViewWrapper title="PlaidLinkView" path="./src/modules/plaid/views/PlaidLinkView.tsx"><PlaidLinkView /></ViewWrapper>
                    <ViewWrapper title="PlaidTestView" path="./src/modules/plaid/views/PlaidTestView.tsx"><PlaidTestView /></ViewWrapper>
                    <ViewWrapper title="RewardsAdminView" path="./src/modules/rewards/views/RewardsAdminView.tsx"><RewardsAdminView /></ViewWrapper>
                    <ViewWrapper title="RewardsCatalogView" path="./src/modules/rewards/views/RewardsCatalogView.tsx"><RewardsCatalogView /></ViewWrapper>
                    <ViewWrapper title="StripeConnectView" path="./src/modules/stripe/views/StripeConnectView.tsx"><StripeConnectView /></ViewWrapper>
                    <ViewWrapper title="SrcStripeDashboardView" path="./src/modules/stripe/views/StripeDashboardView.tsx"><SrcStripeDashboardView /></ViewWrapper>
                    <ViewWrapper title="SupportTicketView" path="./src/modules/support/views/SupportTicketView.tsx"><SupportTicketView /></ViewWrapper>
                    <ViewWrapper title="SupportTicketsView" path="./src/modules/support/views/SupportTicketsView.tsx"><SupportTicketsView /></ViewWrapper>
                    <ViewWrapper title="InternationalTransferView" path="./src/modules/transfers/views/InternationalTransferView.tsx"><InternationalTransferView /></ViewWrapper>
                    <ViewWrapper title="P2PTransferView" path="./src/modules/transfers/views/P2PTransferView.tsx"><P2PTransferView /></ViewWrapper>
                    <ViewWrapper title="ScheduledTransferView" path="./src/modules/transfers/views/ScheduledTransferView.tsx"><ScheduledTransferView /></ViewWrapper>
                </main>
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