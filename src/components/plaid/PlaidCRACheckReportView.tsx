```typescript
import React, { useState, useCallback } from 'react';
import {
  PlaidApi,
  Configuration,
  CraCheckReportCreateRequest,
  CraCheckReportBaseReportGetResponse,
  CraCheckReportIncomeInsightsGetResponse,
  CraCheckReportPartnerInsightsGetResponse,
  CraCheckReportCashflowInsightsGetResponse,
  PlaidError,
  Item,
  AccountBase,
  CraCheckReportBaseReport,
  CraCheckReportIncomeInsights,
  CraCheckReportPartnerInsights,
  CraCheckReportCashflowInsights,
} from 'plaid-link';
import { usePlaidLink } from 'react-plaid-link';

// --- Configuration and API Client Setup (Assuming these are available globally or passed in) ---

// In a real application, these would come from environment variables or a secure configuration service.
const PLAID_CLIENT_ID = 'YOUR_PLAID_CLIENT_ID';
const PLAID_SECRET = 'YOUR_PLAID_SECRET';
const PLAID_ENV = 'sandbox'; // 'sandbox', 'development', or 'production'

const configuration = new Configuration({
  basePath: PLAID_ENV === 'sandbox' ? 'https://sandbox.plaid.com' : PLAID_ENV === 'development' ? 'https://development.plaid.com' : 'https://production.plaid.com',
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID,
      'PLAID-SECRET': PLAID_SECRET,
      'PLAID-VERSION': '2020-09-14_1.674.0',
    },
  },
});

const plaidClient = new PlaidApi(configuration);

// --- Utility Components for Displaying Data ---

interface DataDisplayProps {
  title: string;
  data: any;
  error?: PlaidError | null;
}

const DataDisplay: React.FC<DataDisplayProps> = ({ title, data, error }) => {
  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
        <h3 className="font-bold mb-2">{title} (Error)</h3>
        <pre className="text-xs overflow-auto">{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }
  if (!data) {
    return <div className="p-4 text-gray-500">Loading or no data available for {title}...</div>;
  }

  return (
    <div className="p-4 bg-white shadow rounded-lg border border-gray-200">
      <h3 className="font-bold text-lg mb-2 border-b pb-1">{title}</h3>
      <pre className="text-xs overflow-auto max-h-96">{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

// --- Tabbed Interface Components ---

interface TabProps {
  title: string;
  isActive: boolean;
  onClick: () => void;
}

const Tab: React.FC<TabProps> = ({ title, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-150 ${
      isActive
        ? 'border-blue-600 text-blue-600'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {title}
  </button>
);

// --- Main Component ---

const PlaidCRACheckReportView: React.FC = () => {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'base' | 'income' | 'partner' | 'cashflow'>('create');

  const [createError, setCreateError] = useState<PlaidError | null>(null);
  const [baseReport, setBaseReport] = useState<CraCheckReportBaseReport | null>(null);
  const [baseError, setBaseError] = useState<PlaidError | null>(null);
  const [incomeInsights, setIncomeInsights] = useState<CraCheckReportIncomeInsights | null>(null);
  const [incomeError, setIncomeError] = useState<PlaidError | null>(null);
  const [partnerInsights, setPartnerInsights = useState<CraCheckReportPartnerInsights | null>(null);
  const [partnerError, setPartnerError] = useState<PlaidError | null>(null);
  const [cashflowInsights, setCashflowInsights = useState<CraCheckReportCashflowInsights | null>(null);
  const [cashflowError, setCashflowError] = useState<PlaidError | null>(null);

  const [isCreatingReport, setIsCreatingReport] = useState(false);
  const [isFetchingReport, setIsFetchingReport] = useState(false);

  // 1. Fetch Link Token to initiate Link flow
  const fetchLinkToken = useCallback(async () => {
    try {
      const response = await plaidClient.linkTokenCreate({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        user: {
          client_user_id: `user-${Date.now()}`,
        },
        client_name: 'Plaid CRA Demo',
        products: ['cra_check_report'], // Must include cra_check_report for CRA products
        country_codes: ['US'],
        language: 'en',
        // Specify consumer_report_permissible_purpose if you want the report to start generating automatically
        // consumer_report_permissible_purpose: 'VERIFICATION_OF_ASSETS', 
      });
      setLinkToken(response.data.link_token);
    } catch (error) {
      console.error('Error fetching link token:', error);
      setCreateError(error as PlaidError);
    }
  }, []);

  // 2. Handle successful Link exchange
  const handleOnSuccess = useCallback(async (public_token: string, metadata: any) => {
    try {
      const exchangeResponse = await plaidClient.itemPublicTokenExchange({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        public_token: public_token,
      });
      const newToken = exchangeResponse.data.access_token;
      setAccessToken(newToken);
      console.log('Access Token:', newToken);
      
      // If permissible purpose was set during token creation, the report might already be ready.
      // Otherwise, we proceed to create it manually.
      if (!metadata.consumer_report_permissible_purpose) {
        await createConsumerReport(newToken);
      }
    } catch (error) {
      console.error('Error exchanging public token:', error);
      setCreateError(error as PlaidError);
    }
  }, []);

  // 3. Manually create the Consumer Report if permissible purpose wasn't used
  const createConsumerReport = useCallback(async (accessToken: string) => {
    setIsCreatingReport(true);
    setCreateError(null);
    setReportId(null);
    try {
      const request: CraCheckReportCreateRequest = {
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        access_token: accessToken,
        // For testing, we can optionally specify products here if not done in link_token_create
        // products: ['cra_check_report_base_report', 'cra_check_report_income_insights'], 
      };
      const response = await plaidClient.craCheckReportCreate(request);
      setReportId(response.data.report_id);
      console.log('Report Created. ID:', response.data.report_id);
      setActiveTab('base'); // Move to viewing tabs after creation attempt
    } catch (error) {
      console.error('Error creating CRA Check Report:', error);
      setCreateError(error as PlaidError);
    } finally {
      setIsCreatingReport(false);
    }
  }, []);

  // 4. Fetch Report Data (Base Report)
  const fetchBaseReport = useCallback(async (accessToken: string, reportId: string) => {
    setIsFetchingReport(true);
    setBaseError(null);
    setBaseReport(null);
    try {
      const response = await plaidClient.craCheckReportBaseReportGet({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        access_token: accessToken,
        report_id: reportId,
      });
      setBaseReport(response.data.report);
    } catch (error) {
      console.error('Error fetching Base Report:', error);
      setBaseError(error as PlaidError);
    } finally {
      setIsFetchingReport(false);
    }
  }, []);

  // 5. Fetch Income Insights
  const fetchIncomeInsights = useCallback(async (accessToken: string, reportId: string) => {
    setIsFetchingReport(true);
    setIncomeError(null);
    setIncomeInsights(null);
    try {
      const response = await plaidClient.craCheckReportIncomeInsightsGet({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        access_token: accessToken,
        report_id: reportId,
      });
      setIncomeInsights(response.data.report);
    } catch (error) {
      console.error('Error fetching Income Insights:', error);
      setIncomeError(error as PlaidError);
    } finally {
      setIsFetchingReport(false);
    }
  }, []);

  // 6. Fetch Partner Insights
  const fetchPartnerInsights = useCallback(async (accessToken: string, reportId: string) => {
    setIsFetchingReport(true);
    setPartnerError(null);
    setPartnerInsights(null);
    try {
      const response = await plaidClient.craPartnerInsightsGet({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        access_token: accessToken,
        report_id: reportId,
      });
      setPartnerInsights(response.data.report);
    } catch (error) {
      console.error('Error fetching Partner Insights:', error);
      setPartnerError(error as PlaidError);
    } finally {
      setIsFetchingReport(false);
    }
  }, []);

  // 7. Fetch Cashflow Insights
  const fetchCashflowInsights = useCallback(async (accessToken: string, reportId: string) => {
    setIsFetchingReport(true);
    setCashflowError(null);
    setCashflowInsights(null);
    try {
      const response = await plaidClient.craCheckReportCashflowInsightsGet({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        access_token: accessToken,
        report_id: reportId,
      });
      setCashflowInsights(response.data.report);
    } catch (error) {
      console.error('Error fetching Cashflow Insights:', error);
      setCashflowError(error as PlaidError);
    } finally {
      setIsFetchingReport(false);
    }
  }, []);

  // Effect to trigger data fetching when accessToken or reportId changes and we are on a data tab
  React.useEffect(() => {
    if (accessToken && reportId) {
      if (activeTab === 'base') {
        fetchBaseReport(accessToken, reportId);
      } else if (activeTab === 'income') {
        fetchIncomeInsights(accessToken, reportId);
      } else if (activeTab === 'partner') {
        fetchPartnerInsights(accessToken, reportId);
      } else if (activeTab === 'cashflow') {
        fetchCashflowInsights(accessToken, reportId);
      }
    }
  }, [accessToken, reportId, activeTab, fetchBaseReport, fetchIncomeInsights, fetchPartnerInsights, fetchCashflowInsights]);

  // Link configuration
  const config = {
    token: linkToken,
    onSuccess: handleOnSuccess,
    onExit: (exitError: PlaidError | null, metadata: any) => {
      console.log('Link Exit:', exitError, metadata);
      if (exitError && exitError.error_code !== 'USER_CLOSE_SCREEN') {
        setCreateError(exitError);
      }
    },
    // For CRA products, we often need to ensure the correct products are requested
    product: ['cra_check_report'],
  };

  const { open, ready } = usePlaidLink(config);

  React.useEffect(() => {
    if (!linkToken) {
      fetchLinkToken();
    }
  }, [linkToken, fetchLinkToken]);

  const handleCreateReport = () => {
    if (accessToken) {
      createConsumerReport(accessToken);
    } else {
      // If access token is missing, prompt user to link account first
      open();
    }
  };

  const renderContent = () => {
    if (!accessToken) {
      return (
        <div className="p-6 bg-gray-50 rounded-lg shadow-inner">
          <h2 className="text-xl font-semibold mb-4">1. Link Account to Generate Report</h2>
          <p className="mb-4 text-gray-600">
            Click the button below to open Plaid Link and connect a bank account.
          </p>
          <button
            onClick={() => open()}
            disabled={!ready || isCreatingReport}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400 transition duration-150"
          >
            {isCreatingReport ? 'Processing...' : 'Link Account'}
          </button>
          {createError && <DataDisplay title="Link/Create Error" data={null} error={createError} />}
        </div>
      );
    }

    if (!reportId && !isCreatingReport) {
      return (
        <div className="p-6 bg-yellow-50 rounded-lg shadow-inner border border-yellow-300">
          <h2 className="text-xl font-semibold mb-4 text-yellow-800">2. Create Consumer Report</h2>
          <p className="mb-4 text-gray-700">
            Account linked successfully. Click below to initiate the Consumer Report generation.
          </p>
          <button
            onClick={handleCreateReport}
            disabled={isCreatingReport}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400 transition duration-150"
          >
            {isCreatingReport ? 'Creating Report...' : 'Create Consumer Report'}
          </button>
          {createError && <DataDisplay title="Report Creation Error" data={null} error={createError} />}
        </div>
      );
    }

    if (reportId && !isFetchingReport) {
      return (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-4">3. View Report Components (Report ID: {reportId})</h2>
          <div className="flex border-b border-gray-200 mb-4">
            <Tab
              title="Base Report"
              isActive={activeTab === 'base'}
              onClick={() => setActiveTab('base')}
            />
            <Tab
              title="Income Insights"
              isActive={activeTab === 'income'}
              onClick={() => setActiveTab('income')}
            />
            <Tab
              title="Partner Insights"
              isActive={activeTab === 'partner'}
              onClick={() => setActiveTab('partner')}
            />
            <Tab
              title="Cashflow Insights"
              isActive={activeTab === 'cashflow'}
              onClick={() => setActiveTab('cashflow')}
            />
          </div>
          
          {isFetchingReport && <div className="text-center p-8 text-blue-600">Fetching data for {activeTab} tab...</div>}

          {!isFetchingReport && (
            <>
              {activeTab === 'base' && <DataDisplay title="Base Report" data={baseReport} error={baseError} />}
              {activeTab === 'income' && <DataDisplay title="Income Insights" data={incomeInsights} error={incomeError} />}
              {activeTab === 'partner' && <DataDisplay title="Partner Insights" data={partnerInsights} error={partnerError} />}
              {activeTab === 'cashflow' && <DataDisplay title="Cashflow Insights" data={cashflowInsights} error={cashflowError} />}
            </>
          )}
        </div>
      );
    }
    
    if (isCreatingReport || isFetchingReport) {
        return <div className="text-center p-8 text-lg text-blue-600">Loading/Processing...</div>;
    }

    return null;
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Plaid CRA Check Report Viewer</h1>
      
      <div className="space-y-6 max-w-4xl mx-auto">
        {renderContent()}
      </div>

      {/* Debug/Status Area */}
      <div className="mt-10 p-4 bg-gray-100 rounded-lg shadow-inner">
        <h3 className="font-bold mb-2">Status Debug</h3>
        <p className="text-sm">Link Token: {linkToken ? 'Ready' : 'Fetching...'}</p>
        <p className="text-sm">Access Token: {accessToken ? 'Set' : 'Missing'}</p>
        <p className="text-sm">Report ID: {reportId || 'N/A'}</p>
        <p className="text-sm">Active Tab: {activeTab}</p>
      </div>
    </div>
  );
};

export default PlaidCRACheckReportView;
```