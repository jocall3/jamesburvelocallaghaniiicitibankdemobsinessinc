```tsx
import {
  usePlaidContext,
  AssetReportCreateRequest,
  AssetReportCreateResponse,
  AssetReportGetRequest,
  AssetReportGetResponse,
  AssetReportPDFGetRequest,
  AssetReportPDFGetResponse,
  AssetReportRefreshRequest,
  AssetReportRefreshResponse,
  PlaidError,
  AssetReportRemoveRequest,
  AssetReportRemoveResponse,
  AssetReportFilterRequest,
  AssetReportFilterResponse,
  AssetReportAuditCopyCreateRequest,
  AssetReportAuditCopyCreateResponse,
  AssetReportAuditCopyGetRequest,
  AssetReportAuditCopyPdfGetRequest,
  AssetReportAuditCopyRemoveRequest,
  AssetReportAuditCopyRemoveResponse,
  CraMonitoringInsightsSubscribeRequest,
  CraMonitoringInsightsSubscribeResponse,
  CraMonitoringInsightsUnsubscribeRequest,
  CraMonitoringInsightsUnsubscribeResponse,
  CraMonitoringInsightsGetRequest,
  CraMonitoringInsightsGetResponse,
  CreditAuditCopyTokenUpdateResponse,
  CreditAuditCopyTokenUpdateRequest,
  CraPartnerInsightsGetResponse,
  CraPartnerInsightsGetRequest,
  CraCheckReportIncomeInsightsGetResponse,
  CraCheckReportIncomeInsightsGetRequest,
  CraCheckReportBaseReportGetResponse,
  CraCheckReportBaseReportGetRequest,
  CraCheckReportPDFGetResponse,
  CraCheckReportPDFGetRequest,
  CraCheckReportCreateResponse,
  CraCheckReportCreateRequest,
  CraCheckReportPartnerInsightsGetResponse,
  CraCheckReportPartnerInsightsGetRequest,
  CraCheckReportCashflowInsightsGetResponse,
  CraCheckReportCashflowInsightsGetRequest,
  CraCheckReportLendScoreGetResponse,
  CraCheckReportLendScoreGetRequest,
  CraCheckReportNetworkInsightsGetResponse,
  CraCheckReportNetworkInsightsGetRequest,
  CraCheckReportVerificationGetResponse,
  CraCheckReportVerificationGetRequest,
  CraCheckReportVerificationPdfGetResponse,
  CraCheckReportVerificationPdfGetRequest,
  CraLoansApplicationsRegisterResponse,
  CraLoansApplicationsRegisterRequest,
  CraLoansRegisterResponse,
  CRALoansRegisterRequest,
  CraLoansUpdateResponse,
  CraLoansUpdateRequest,
  CraLoanUnregisterResponse,
  CraLoansUnregisterRequest,
  ConsumerReportPDFGetResponse,
  ConsumerReportPDFGetRequest,
  OAuthTokenRequest,
  OAuthTokenResponse,
  OAuthErrorResponse,
  OAuthIntrospectRequest,
  OAuthIntrospectResponse,
  OAuthRevokeRequest,
  OAuthRevokeResponse,
  StatementsListResponse,
  StatementsListRequest,
  StatementsDownloadResponse,
  StatementsDownloadRequest,
  StatementsRefreshResponse,
  StatementsRefreshRequest,
  ConsentEventsGetResponse,
  ConsentEventsGetRequest,
  ItemActivityListResponse,
  ItemActivityListRequest,
  ItemApplicationListResponse,
  ItemApplicationListRequest,
  ItemApplicationUnlinkResponse,
  ItemApplicationUnlinkRequest,
  ItemApplicationScopesUpdateResponse,
  ItemApplicationScopesUpdateRequest,
  ApplicationGetResponse,
  ApplicationGetRequest,
  ItemGetResponse,
  ItemGetRequest,
  UserAccountSessionGetResponse,
  UserAccountSessionGetRequest,
  ProfileNetworkStatusGetResponse,
  ProfileNetworkStatusGetRequest,
  NetworkStatusGetResponse,
  NetworkStatusGetRequest,
  AuthGetResponse,
  AuthGetRequest,
  AuthVerifyResponse,
  AuthVerifyRequest,
  TransactionsGetResponse,
  TransactionsGetRequest,
  TransactionsRefreshResponse,
  TransactionsRefreshRequest,
  SandboxTransactionsCreateResponse,
  SandboxTransactionsCreateRequest,
  CashflowReportRefreshResponse,
  CashflowReportRefreshRequest,
  CashflowReportGetResponse,
  CashflowReportGetRequest,
  CashflowReportTransactionsGetResponse,
  CashflowReportTransactionsGetRequest,
  CashflowReportInsightsGetResponse,
  CashflowReportInsightsGetRequest,
  TransactionsRecurringGetResponse,
  TransactionsRecurringGetRequest,
  TransactionsSyncResponse,
  TransactionsSyncRequest,
  TransactionsEnrichResponse,
  TransactionsEnrichRequest,
  UserTransactionsRefreshResponse,
  UserTransactionsRefreshRequest,
  UserFinancialDataRefreshResponse,
  UserFinancialDataRefreshRequest,
  InstitutionsGetResponse,
  InstitutionsGetRequest,
  InstitutionsSearchResponse,
  InstitutionsSearchRequest,
  InstitutionsGetByIdResponse,
  InstitutionsGetByIdRequest,
  ItemRemoveResponse,
  ItemRemoveRequest,
  AccountsGetResponse,
  AccountsGetRequest,
  CategoriesGetResponse,
  CategoriesGetRequest,
  SandboxProcessorTokenCreateResponse,
  SandboxProcessorTokenCreateRequest,
  SandboxPublicTokenCreateResponse,
  SandboxPublicTokenCreateRequest,
  SandboxItemFireWebhookResponse,
  SandboxItemFireWebhookRequest,
  AccountsBalanceGetRequest,
  IdentityGetResponse,
  IdentityGetRequest,
  IdentityDocumentsUploadsGetResponse,
  IdentityDocumentsUploadsGetRequest,
  IdentityMatchResponse,
  IdentityMatchRequest,
  IdentityRefreshResponse,
  IdentityRefreshRequest,
} from '~/lib/plaid/types';
import { useState, useEffect } from 'react';
import { DataTable } from '~/components/ui/DataTable';
import { Button } from '~/components/ui/Button';
import { Input } from '~/components/ui/Input';
import { Label } from '~/components/ui/Label';
import { toast } from '~/components/ui/Toast';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';

interface AssetReportData {
  asset_report_token: string;
  asset_report_id: string;
  request_id: string;
}

export function PlaidAssetReportView() {
  const { plaidClient } = usePlaidContext();
  const [accessToken, setAccessToken] = useState<string>('');
  const [daysRequested, setDaysRequested] = useState<number>(0);
  const [assetReports, setAssetReports] = useState<AssetReportData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const columns: ColumnDef<AssetReportData>[] = [
    {
      accessorKey: 'asset_report_id',
      header: 'Asset Report ID',
    },
    {
      accessorKey: 'asset_report_token',
      header: 'Asset Report Token',
    },
    {
      accessorKey: 'request_id',
      header: 'Request ID',
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const report = row.original;

        const handleGetReport = async () => {
          if (!plaidClient) return;
          try {
            const request: AssetReportGetRequest = {
              access_token: accessToken,
              asset_report_token: report.asset_report_token,
            };
            const response = await plaidClient.assetReportGet(request);
            toast.toast({
              title: 'Asset Report Retrieved',
              description: (
                <pre className="text-xs overflow-auto max-h-64">
                  {JSON.stringify(response.data, null, 2)}
                </pre>
              ),
            });
          } catch (error) {
            const plaidError = error as PlaidError;
            toast.toast({
              title: 'Error retrieving asset report',
              description: plaidError.error_message,
              variant: 'destructive',
            });
          }
        };

        const handleGetPdfReport = async () => {
          if (!plaidClient) return;
          try {
            const request: AssetReportPDFGetRequest = {
              asset_report_token: report.asset_report_token,
            };
            const response = await plaidClient.assetReportPdfGet(request);
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${report.asset_report_id}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            toast.toast({
              title: 'Asset Report PDF Downloaded',
            });
          } catch (error) {
            const plaidError = error as PlaidError;
            toast.toast({
              title: 'Error downloading asset report PDF',
              description: plaidError.error_message,
              variant: 'destructive',
            });
          }
        };

        const handleRefreshReport = async () => {
          if (!plaidClient) return;
          try {
            const request: AssetReportRefreshRequest = {
              asset_report_token: report.asset_report_token,
            };
            const response = await plaidClient.assetReportRefresh(request);
            setAssetReports((prevReports) =>
              prevReports.map((r) =>
                r.asset_report_id === report.asset_report_id
                  ? {
                      ...r,
                      asset_report_id: response.data.asset_report_id,
                      asset_report_token: response.data.asset_report_token,
                    }
                  : r,
              ),
            );
            toast.toast({
              title: 'Asset Report Refreshed',
              description: `New Asset Report ID: ${response.data.asset_report_id}`,
            });
          } catch (error) {
            const plaidError = error as PlaidError;
            toast.toast({
              title: 'Error refreshing asset report',
              description: plaidError.error_message,
              variant: 'destructive',
            });
          }
        };

        return (
          <div className="flex space-x-2">
            <Button onClick={handleGetReport} size="sm">
              Get JSON
            </Button>
            <Button onClick={handleGetPdfReport} size="sm" variant="outline">
              Get PDF
            </Button>
            <Button onClick={handleRefreshReport} size="sm" variant="secondary">
              Refresh
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: assetReports,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleCreateAssetReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plaidClient || !accessToken || daysRequested <= 0) {
      toast.toast({
        title: 'Error',
        description: 'Please provide a valid access token and days requested.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const request: AssetReportCreateRequest = {
        access_token: accessToken,
        days_requested: daysRequested,
      };
      const response = await plaidClient.assetReportCreate(request);
      setAssetReports((prevReports) => [
        ...prevReports,
        {
          asset_report_token: response.data.asset_report_token,
          asset_report_id: response.data.asset_report_id,
          request_id: response.data.request_id,
        },
      ]);
      toast.toast({
        title: 'Asset Report Created',
        description: `Asset Report ID: ${response.data.asset_report_id}`,
      });
    } catch (error) {
      const plaidError = error as PlaidError;
      toast.toast({
        title: 'Error creating asset report',
        description: plaidError.error_message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Plaid Asset Report Management</h1>

      <div className="mb-8 p-6 border rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Create New Asset Report</h2>
        <form onSubmit={handleCreateAssetReport} className="flex items-end gap-4">
          <div className="flex-1">
            <Label htmlFor="accessToken">Access Token</Label>
            <Input
              id="accessToken"
              type="text"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="Enter access token"
              required
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="daysRequested">Days Requested</Label>
            <Input
              id="daysRequested"
              type="number"
              value={daysRequested}
              onChange={(e) => setDaysRequested(parseInt(e.target.value, 10))}
              placeholder="e.g., 90"
              required
              min="1"
            />
          </div>
          <Button type="submit" disabled={loading || !plaidClient}>
            {loading ? 'Creating...' : 'Create Asset Report'}
          </Button>
        </form>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Existing Asset Reports</h2>
        {assetReports.length > 0 ? (
          <DataTable table={table} columns={columns} />
        ) : (
          <p className="text-gray-500">No asset reports generated yet.</p>
        )}
      </div>
    </div>
  );
}
```