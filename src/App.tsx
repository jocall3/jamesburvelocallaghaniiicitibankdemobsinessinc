import React from 'react';
import { BrowserRouter as Router, Route, Routes, Outlet } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Contexts
import { AuthProvider } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';

// Layout
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

// Top-level views from /components
import AIAdStudioView from '../components/AIAdStudioView';
import { default as AIAdvisorView_legacy } from '../components/AIAdvisorView';
import AIDueDiligenceRoom from '../components/AIDueDiligenceRoom';
import AIInsights from '../components/AIInsights';
import { default as AlgoTradingLab_legacy } from '../components/AlgoTradingLab';
import APIIntegrationView from '../components/APIIntegrationView';
import ArtCollectibles from '../components/ArtCollectibles';
import AutomatedCapTableView from '../components/AutomatedCapTableView';
import BiometricAuthenticationHub from '../components/BiometricAuthenticationHub';
import BudgetsView from '../components/BudgetsView';
import CarbonCreditMarketplace from '../components/CarbonCreditMarketplace';
import CommoditiesExchange from '../components/CommoditiesExchange';
import ConciergeService from '../components/ConciergeService';
import CorporateCommandView from '../components/CorporateCommandView';
import CreditHealthView from '../components/CreditHealthView';
import CryptoView from '../components/CryptoView';
import Dashboard from '../components/Dashboard';
import DAOGovernancePortal from '../components/DAOGovernancePortal';
import DecentralizedFinanceView from '../components/DecentralizedFinanceView';
import DecentralizedIdentityVault from '../components/DecentralizedIdentityVault';
import DerivativesDesk from '../components/DerivativesDesk';
import DigitalWalletView from '../components/DigitalWalletView';
import ESGInvestingView from '../components/ESGInvestingView';
import ExocortexDataStream from '../components/ExocortexDataStream';
import FamilyOfficeView from '../components/FamilyOfficeView';
import FinancialDemocracyView from '../components/FinancialDemocracyView';
import FinancialGoalsView from '../components/FinancialGoalsView';
import ForexArena from '../components/ForexArena';
import GeopoliticalRiskMonitor from '../components/GeopoliticalRiskMonitor';
import GlobalMarketMap from '../components/GlobalMarketMap';
import GlobalTreasuryDashboard from '../components/GlobalTreasuryDashboard';
import HedgeFundPortalView from '../components/HedgeFundPortalView';
import ImpactTracker from '../components/ImpactTracker';
import InsurtechView from '../components/InsurtechView';
import InvestmentPortfolio from '../components/InvestmentPortfolio';
import InvestmentsView from '../components/InvestmentsView';
import LegacyBuilder from '../components/LegacyBuilder';
import LoginView from '../components/LoginView';
import LongevityBioAssetFund from '../components/LongevityBioAssetFund';
import LoyaltyProgramsView from '../components/LoyaltyProgramsView';
import MarketplaceView from '../components/MarketplaceView';
import MarqetaDashboardView from '../components/MarqetaDashboardView';
import { default as ModernTreasuryView_legacy } from '../components/ModernTreasuryView';
import NeuralInterfaceAnalytics from '../components/NeuralInterfaceAnalytics';
import OpenBankingView from '../components/OpenBankingView';
import PeerToPeerLendingView from '../components/PeerToPeerLendingView';
import PersonalAITwinConsole from '../components/PersonalAITwinConsole';
import PersonalizationView from '../components/PersonalizationView';
import PhilanthropyHub from '../components/PhilanthropyHub';
import PlaidDashboardView from '../components/PlaidDashboardView';
import PrivateEquityLounge from '../components/PrivateEquityLounge';
import QuantumAssets from '../components/QuantumAssets';
import QuantumWeaverView from '../components/QuantumWeaverView';
import RealEstateEmpire from '../components/RealEstateEmpire';
import RegTechView from '../components/RegTechView';
import RoboAdvisorView from '../components/RoboAdvisorView';
import SecurityView from '../components/SecurityView';
import SendMoneyView from '../components/SendMoneyView';
import SettingsView from '../components/SettingsView';
import SmartContractAuditor from '../components/SmartContractAuditor';
import SovereignWealth from '../components/SovereignWealth';
import SSOView from '../components/SSOView';
import StripeDashboardView from '../components/StripeDashboardView';
import SupplyChainFinanceView from '../components/SupplyChainFinanceView';
import SyntheticAssetForge from '../components/SyntheticAssetForge';
import TaxOptimizationChamber from '../components/TaxOptimizationChamber';
import TheVisionView from '../components/TheVisionView';
import TokenizationPlatformView from '../components/TokenizationPlatformView';
import TradeFinanceView from '../components/TradeFinanceView';
import { default as TransactionsView_legacy } from '../components/TransactionsView';
import VentureCapitalDesk from '../components/VentureCapitalDesk';
import WealthManagementView from '../components/WealthManagementView';
import WealthTimeline from '../components/WealthTimeline';

// Views from /src/views
import AccountsView from './views/AccountsView';
import AIAdvisorView from './views/AIAdvisorView';
import AlgoTradingLabView from './views/AlgoTradingLabView';
import CapitalAllocationView from './views/CapitalAllocationView';
import ComplianceOracleView from './views/ComplianceOracleView';
import ConductorConfigurationView from './views/ConductorConfigurationView';
import CorporateActionsNexusView from './views/CorporateActionsNexusView';
import DeTradeFinanceView from './views/DeTradeFinanceView';
import DeveloperHubView from './views/DeveloperHubView';
import FinancialAnalyticsView from './views/FinancialAnalyticsView';
import GEIN_DashboardView from './views/GEIN_DashboardView';
import GlobalSsiHubView from './views/GlobalSsiHubView';
import ModernTreasuryView from './views/ModernTreasuryView';
import SecurityComplianceView from './views/SecurityComplianceView';
import StripeNexusView from './views/StripeNexusView';
import TransactionsView from './views/TransactionsView';
import VerificationReportsView from './views/VerificationReportsView';

// Stripe-Nexus sub-views
import ApiPlaygroundView from './views/stripe-nexus/ApiPlaygroundView';
import BillingView from './views/stripe-nexus/BillingView';
import IdentityView from './views/stripe-nexus/IdentityView';
import ReportingView from './views/stripe-nexus/ReportingView';
import ResourceGraphView from './views/stripe-nexus/ResourceGraphView';
import TreasuryView from './views/stripe-nexus/TreasuryView';

// Citibank component views
import CitibankAccountProxyView from './components/citibank/CitibankAccountProxyView';
import CitibankAccountsView from './components/citibank/CitibankAccountsView';
import CitibankBillPayView from './components/citibank/CitibankBillPayView';
import CitibankCrossBorderView from './components/citibank/CitibankCrossBorderView';
import CitibankDashboardView from './components/citibank/CitibankDashboardView';
import CitibankDeveloperToolsView from './components/citibank/CitibankDeveloperToolsView';
import CitibankEligibilityView from './components/citibank/CitibankEligibilityView';
import CitibankGlobalTransfersView from './components/citibank/CitibankGlobalTransfersView';
import CitibankMultiTransferView from './components/citibank/CitibankMultiTransferView';
import CitibankPayeeManagementView from './components/citibank/CitibankPayeeManagementView';
import CitibankSEPATransfersView from './components/citibank/CitibankSEPATransfersView';
import CitibankStandingInstructionsView from './components/citibank/CitibankStandingInstructionsView';
import CitibankTransactionsView from './components/citibank/CitibankTransactionsView';
import CitibankTransferView from './components/citibank/CitibankTransferView';
import CitibankUnmaskedDataView from './components/citibank/CitibankUnmaskedDataView';

// Plaid component views
import PlaidAssetReportView from './components/plaid/PlaidAssetReportView';
import PlaidAuthView from './components/plaid/PlaidAuthView';
import PlaidConsentHistoryView from './components/plaid/PlaidConsentHistoryView';
import PlaidCRACheckReportView from './components/plaid/PlaidCRACheckReportView';
import PlaidCRALoansView from './components/plaid/PlaidCRALoansView';
import PlaidCRAMonitoringView from './components/plaid/PlaidCRAMonitoringView';
import PlaidIdentityView from './components/plaid/PlaidIdentityView';
import PlaidInstitutionsExplorer from './components/plaid/PlaidInstitutionsExplorer';
import PlaidItemManagementView from './components/plaid/PlaidItemManagementView';
import PlaidMainDashboard from './components/plaid/PlaidMainDashboard';
import PlaidOAuthManager from './components/plaid/PlaidOAuthManager';
import PlaidRecurringTransactionsView from './components/plaid/PlaidRecurringTransactionsView';
import PlaidSandboxTools from './components/plaid/PlaidSandboxTools';
import PlaidStatementsView from './components/plaid/PlaidStatementsView';
import PlaidTransactionEnrichmentTool from './components/plaid/PlaidTransactionEnrichmentTool';

// Module views
import AccountsDashboardView from './modules/accounts/views/AccountsDashboardView';
import { default as AlgoTradingLabView_modules } from './modules/algo-trading/views/AlgoTradingLabView';
import ConciergeServiceView from './modules/concierge/views/ConciergeServiceView';
import CounterpartyDashboardView from './modules/counterparties/views/CounterpartyDashboardView';
import MainDashboard from './modules/dashboard/views/MainDashboard';
import InternalAccountsView from './modules/internal-accounts/views/InternalAccountsView';
import { default as LedgerExplorerView_ledger } from './modules/ledger/views/LedgerExplorerView';
import { default as LedgerExplorerView_ledgers } from './modules/ledgers/views/LedgerExplorerView';
import PaymentOrderDetailsView from './modules/payments/views/PaymentOrderDetailsView';
import ReconciliationDashboard from './modules/reconciliation/views/ReconciliationDashboard';
import ReconciliationHubView from './modules/reconciliation/views/ReconciliationHubView';
import FinancialReportingView from './modules/reporting/views/FinancialReportingView';
import VentureCapitalDeskView from './modules/venture-capital/views/VentureCapitalDeskView';
import VirtualAccountsDashboard from './modules/virtual-accounts/views/VirtualAccountsDashboard';

// A simple ErrorBoundary
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    console.error("ErrorBoundary caught an error", error);
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong. Please check the console.</h1>;
    }
    return this.props.children;
  }
}

const AppLayout = () => {
  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#121212', color: 'white' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header />
        <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const theme = createTheme({
  palette: {
    mode: 'dark',
  },
});

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
              <Routes>
                <Route path="/login" element={<LoginView />} />
                <Route path="/sso" element={<SSOView />} />
                <Route element={<AppLayout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  
                  {/* Routes from /components */}
                  <Route path="/ai-ad-studio" element={<AIAdStudioView />} />
                  <Route path="/ai-due-diligence" element={<AIDueDiligenceRoom />} />
                  <Route path="/ai-insights" element={<AIInsights />} />
                  <Route path="/api-integration" element={<APIIntegrationView />} />
                  <Route path="/art-collectibles" element={<ArtCollectibles />} />
                  <Route path="/automated-cap-table" element={<AutomatedCapTableView />} />
                  <Route path="/biometric-auth" element={<BiometricAuthenticationHub />} />
                  <Route path="/budgets" element={<BudgetsView />} />
                  <Route path="/carbon-credits-trading" element={<CarbonCreditMarketplace />} />
                  <Route path="/commodities-exchange" element={<CommoditiesExchange />} />
                  <Route path="/concierge-service" element={<ConciergeService />} />
                  <Route path="/corporate-command" element={<CorporateCommandView />} />
                  <Route path="/credit-health" element={<CreditHealthView />} />
                  <Route path="/crypto" element={<CryptoView />} />
                  <Route path="/dao-governance" element={<DAOGovernancePortal />} />
                  <Route path="/decentralized-finance" element={<DecentralizedFinanceView />} />
                  <Route path="/decentralized-identity" element={<DecentralizedIdentityVault />} />
                  <Route path="/derivatives-desk" element={<DerivativesDesk />} />
                  <Route path="/digital-wallet" element={<DigitalWalletView />} />
                  <Route path="/esg-investing" element={<ESGInvestingView />} />
                  <Route path="/exocortex-stream" element={<ExocortexDataStream />} />
                  <Route path="/family-office" element={<FamilyOfficeView />} />
                  <Route path="/financial-democracy" element={<FinancialDemocracyView />} />
                  <Route path="/financial-goals" element={<FinancialGoalsView />} />
                  <Route path="/forex-arena" element={<ForexArena />} />
                  <Route path="/geopolitical-risk" element={<GeopoliticalRiskMonitor />} />
                  <Route path="/global-market-map" element={<GlobalMarketMap />} />
                  <Route path="/global-treasury" element={<GlobalTreasuryDashboard />} />
                  <Route path="/hedge-fund-portal" element={<HedgeFundPortalView />} />
                  <Route path="/impact-tracker" element={<ImpactTracker />} />
                  <Route path="/insurtech" element={<InsurtechView />} />
                  <Route path="/investment-portfolio" element={<InvestmentPortfolio />} />
                  <Route path="/investments" element={<InvestmentsView />} />
                  <Route path="/legacy-builder" element={<LegacyBuilder />} />
                  <Route path="/longevity-bio-asset-fund" element={<LongevityBioAssetFund />} />
                  <Route path="/loyalty-programs" element={<LoyaltyProgramsView />} />
                  <Route path="/marketplace" element={<MarketplaceView />} />
                  <Route path="/marqeta-dashboard" element={<MarqetaDashboardView />} />
                  <Route path="/neural-interface-analytics" element={<NeuralInterfaceAnalytics />} />
                  <Route path="/open-banking" element={<OpenBankingView />} />
                  <Route path="/peer-to-peer-lending" element={<PeerToPeerLendingView />} />
                  <Route path="/personal-ai-twin" element={<PersonalAITwinConsole />} />
                  <Route path="/personalization" element={<PersonalizationView />} />
                  <Route path="/philanthropy-hub" element={<PhilanthropyHub />} />
                  <Route path="/plaid-dashboard" element={<PlaidDashboardView />} />
                  <Route path="/private-equity-lounge" element={<PrivateEquityLounge />} />
                  <Route path="/quantum-assets" element={<QuantumAssets />} />
                  <Route path="/quantum-weaver" element={<QuantumWeaverView />} />
                  <Route path="/real-estate-empire" element={<RealEstateEmpire />} />
                  <Route path="/reg-tech" element={<RegTechView />} />
                  <Route path="/robo-advisor" element={<RoboAdvisorView />} />
                  <Route path="/security" element={<SecurityView />} />
                  <Route path="/send-money" element={<SendMoneyView />} />
                  <Route path="/settings" element={<SettingsView />} />
                  <Route path="/smart-contract-auditor" element={<SmartContractAuditor />} />
                  <Route path="/sovereign-wealth" element={<SovereignWealth />} />
                  <Route path="/stripe-dashboard" element={<StripeDashboardView />} />
                  <Route path="/supply-chain-finance" element={<SupplyChainFinanceView />} />
                  <Route path="/synthetic-asset-forge" element={<SyntheticAssetForge />} />
                  <Route path="/tax-optimization-chamber" element={<TaxOptimizationChamber />} />
                  <Route path="/the-vision" element={<TheVisionView />} />
                  <Route path="/tokenization-platform" element={<TokenizationPlatformView />} />
                  <Route path="/trade-finance" element={<TradeFinanceView />} />
                  <Route path="/venture-capital-desk" element={<VentureCapitalDesk />} />
                  <Route path="/wealth-management" element={<WealthManagementView />} />
                  <Route path="/wealth-timeline" element={<WealthTimeline />} />
                  <Route path="/legacy/ai-advisor" element={<AIAdvisorView_legacy />} />
                  <Route path="/legacy/algo-trading-lab" element={<AlgoTradingLab_legacy />} />
                  <Route path="/legacy/modern-treasury" element={<ModernTreasuryView_legacy />} />
                  <Route path="/legacy/transactions" element={<TransactionsView_legacy />} />

                  {/* Routes from /src/views */}
                  <Route path="/accounts" element={<AccountsView />} />
                  <Route path="/ai-advisor" element={<AIAdvisorView />} />
                  <Route path="/algo-trading-lab" element={<AlgoTradingLabView />} />
                  <Route path="/capital-allocation" element={<CapitalAllocationView />} />
                  <Route path="/compliance-oracle" element={<ComplianceOracleView />} />
                  <Route path="/conductor-configuration" element={<ConductorConfigurationView />} />
                  <Route path="/corporate-actions-nexus" element={<CorporateActionsNexusView />} />
                  <Route path="/de-trade-finance" element={<DeTradeFinanceView />} />
                  <Route path="/developer-hub" element={<DeveloperHubView />} />
                  <Route path="/financial-analytics" element={<FinancialAnalyticsView />} />
                  <Route path="/gein-dashboard" element={<GEIN_DashboardView />} />
                  <Route path="/global-ssi-hub" element={<GlobalSsiHubView />} />
                  <Route path="/modern-treasury" element={<ModernTreasuryView />} />
                  <Route path="/security-compliance" element={<SecurityComplianceView />} />
                  <Route path="/stripe-nexus" element={<StripeNexusView />} />
                  <Route path="/transactions" element={<TransactionsView />} />
                  <Route path="/verification-reports" element={<VerificationReportsView />} />
                  
                  {/* Stripe-Nexus sub-routes */}
                  <Route path="/stripe-nexus/api-playground" element={<ApiPlaygroundView />} />
                  <Route path="/stripe-nexus/billing" element={<BillingView />} />
                  <Route path="/stripe-nexus/identity" element={<IdentityView />} />
                  <Route path="/stripe-nexus/reporting" element={<ReportingView />} />
                  <Route path="/stripe-nexus/resource-graph" element={<ResourceGraphView />} />
                  <Route path="/stripe-nexus/treasury" element={<TreasuryView />} />
                  
                  {/* Citibank routes */}
                  <Route path="/citibank/dashboard" element={<CitibankDashboardView />} />
                  <Route path="/citibank/account-proxy" element={<CitibankAccountProxyView />} />
                  <Route path="/citibank/accounts" element={<CitibankAccountsView />} />
                  <Route path="/citibank/bill-pay" element={<CitibankBillPayView />} />
                  <Route path="/citibank/cross-border" element={<CitibankCrossBorderView />} />
                  <Route path="/citibank/developer-tools" element={<CitibankDeveloperToolsView />} />
                  <Route path="/citibank/eligibility" element={<CitibankEligibilityView />} />
                  <Route path="/citibank/global-transfers" element={<CitibankGlobalTransfersView />} />
                  <Route path="/citibank/multi-transfer" element={<CitibankMultiTransferView />} />
                  <Route path="/citibank/payee-management" element={<CitibankPayeeManagementView />} />
                  <Route path="/citibank/sepa-transfers" element={<CitibankSEPATransfersView />} />
                  <Route path="/citibank/standing-instructions" element={<CitibankStandingInstructionsView />} />
                  <Route path="/citibank/transactions" element={<CitibankTransactionsView />} />
                  <Route path="/citibank/transfer" element={<CitibankTransferView />} />
                  <Route path="/citibank/unmasked-data" element={<CitibankUnmaskedDataView />} />
                  
                  {/* Plaid routes */}
                  <Route path="/plaid/main-dashboard" element={<PlaidMainDashboard />} />
                  <Route path="/plaid/asset-report" element={<PlaidAssetReportView />} />
                  <Route path="/plaid/auth" element={<PlaidAuthView />} />
                  <Route path="/plaid/consent-history" element={<PlaidConsentHistoryView />} />
                  <Route path="/plaid/cra-check-report" element={<PlaidCRACheckReportView />} />
                  <Route path="/plaid/cra-loans" element={<PlaidCRALoansView />} />
                  <Route path="/plaid/cra-monitoring" element={<PlaidCRAMonitoringView />} />
                  <Route path="/plaid/identity" element={<PlaidIdentityView />} />
                  <Route path="/plaid/institutions-explorer" element={<PlaidInstitutionsExplorer />} />
                  <Route path="/plaid/item-management" element={<PlaidItemManagementView />} />
                  <Route path="/plaid/oauth-manager" element={<PlaidOAuthManager />} />
                  <Route path="/plaid/recurring-transactions" element={<PlaidRecurringTransactionsView />} />
                  <Route path="/plaid/sandbox-tools" element={<PlaidSandboxTools />} />
                  <Route path="/plaid/statements" element={<PlaidStatementsView />} />
                  <Route path="/plaid/transaction-enrichment" element={<PlaidTransactionEnrichmentTool />} />

                  {/* Module routes */}
                  <Route path="/modules/dashboard" element={<MainDashboard />} />
                  <Route path="/modules/accounts/dashboard" element={<AccountsDashboardView />} />
                  <Route path="/modules/algo-trading/lab" element={<AlgoTradingLabView_modules />} />
                  <Route path="/modules/concierge/service" element={<ConciergeServiceView />} />
                  <Route path="/modules/counterparties/dashboard" element={<CounterpartyDashboardView />} />
                  <Route path="/modules/internal-accounts" element={<InternalAccountsView />} />
                  <Route path="/modules/ledger/explorer" element={<LedgerExplorerView_ledger />} />
                  <Route path="/modules/ledgers/explorer" element={<LedgerExplorerView_ledgers />} />
                  <Route path="/modules/payments/order-details" element={<PaymentOrderDetailsView />} />
                  <Route path="/modules/reconciliation/dashboard" element={<ReconciliationDashboard />} />
                  <Route path="/modules/reconciliation/hub" element={<ReconciliationHubView />} />
                  <Route path="/modules/reporting/financial" element={<FinancialReportingView />} />
                  <Route path="/modules/venture-capital/desk" element={<VentureCapitalDeskView />} />
                  <Route path="/modules/virtual-accounts/dashboard" element={<VirtualAccountsDashboard />} />
                  
                  {/* Fallback route */}
                  <Route path="*" element={<Dashboard />} />
                </Route>
              </Routes>
            </Router>
          </ThemeProvider>
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;