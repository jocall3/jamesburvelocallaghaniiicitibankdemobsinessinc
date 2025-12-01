```typescript
import { OpenAPICall } from '@finicity/open-api';
import {
  CreateTokenRequest,
  ModifyPartnerSecretRequest,
  GenerateConnectUrlRequest,
  GenerateLiteConnectUrlRequest,
  GenerateFixConnectUrlRequest,
  SendConnectEmailRequest,
  GenerateJointBorrowerConnectUrlRequest,
  MicroEntryVerifyRequest,
  SendJointBorrowerConnectEmailRequest,
  AddCustomerRequest,
  ModifyCustomerRequest,
  CreateConsumerRequest,
  ModifyConsumerRequest,
  RegisterAppRequest,
  ModifyAppRegistrationRequest,
  GeneratePayrollReportRequest,
  GeneratePayStatementReportRequest,
  GenerateCashFlowReportRequest,
  GenerateTransactionsReportRequest,
  GenerateVOAReportRequest,
  GenerateVOAWithIncomeReportRequest,
  GeneratePrequalificationReportRequest,
  GenerateVOIReportRequest,
  GenerateVOIEPaystubWithTXVerifyReportRequest,
  GenerateVOIEPaystubReportRequest,
  StoreCustomerPayStatementRequest,
  GenerateVOETransactionsReportRequest,
  GenerateStatementReportRequest,
  CreateTxPushTestTransactionRequest,
  SubscribeToTxPushNotificationsRequest,
  GenerateBalanceAnalyticsRequest,
  GenerateCashFlowAnalyticsRequest,
  InitiateMicroAmountDepositsRequest,
  VerifyMicroAmountDepositsRequest,
  GenerateThirdPartyAccessKeyRequest,
  UpdateThirdPartyAccessKeyRequest,
} from './types';

export class RequestManager {
  private openAPICall: OpenAPICall;

  constructor(openAPICall: OpenAPICall) {
    this.openAPICall = openAPICall;
  }

  async createToken(requestBody: CreateTokenRequest) {
    return this.openAPICall.post('/aggregation/v2/partners/authentication', requestBody);
  }

  async modifyPartnerSecret(requestBody: ModifyPartnerSecretRequest) {
    return this.openAPICall.put('/aggregation/v2/partners/authentication', requestBody);
  }

  async generateConnectUrl(requestBody: GenerateConnectUrlRequest) {
    return this.openAPICall.post('/connect/v2/generate', requestBody);
  }

  async generateLiteConnectUrl(requestBody: GenerateLiteConnectUrlRequest) {
    return this.openAPICall.post('/connect/v2/generate/lite', requestBody);
  }

  async generateFixConnectUrl(requestBody: GenerateFixConnectUrlRequest) {
    return this.openAPICall.post('/connect/v2/generate/fix', requestBody);
  }

  async sendConnectEmail(requestBody: SendConnectEmailRequest) {
    return this.openAPICall.post('/connect/v2/send/email', requestBody);
  }

  async generateJointBorrowerConnectUrl(requestBody: GenerateJointBorrowerConnectUrlRequest) {
    return this.openAPICall.post('/connect/v2/generate/jointBorrower', requestBody);
  }

  async verifyMicroEntryMicrodeposit(requestBody: MicroEntryVerifyRequest) {
    return this.openAPICall.post('/connect/v2/generate/microentry/verify', requestBody);
  }

  async sendJointBorrowerConnectEmail(requestBody: SendJointBorrowerConnectEmailRequest) {
    return this.openAPICall.post('/connect/v2/send/email/jointBorrower', requestBody);
  }

  async addTestingCustomer(requestBody: AddCustomerRequest) {
    return this.openAPICall.post('/aggregation/v2/customers/testing', requestBody);
  }

  async addCustomer(requestBody: AddCustomerRequest) {
    return this.openAPICall.post('/aggregation/v2/customers/active', requestBody);
  }

  async getCustomers(
    customerUsername?: string,
    customerType?: string,
    customerSearch?: string,
    start?: number,
    limit?: number
  ) {
    const params = {
      customerUsername,
      customerType,
      customerSearch,
      start,
      limit,
    };
    return this.openAPICall.get('/aggregation/v1/customers', params);
  }

  async getCustomerWithAppData(customerId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/application`);
  }

  async getCustomer(customerId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}`);
  }

  async modifyCustomer(customerId: string, requestBody: ModifyCustomerRequest) {
    return this.openAPICall.put(`/aggregation/v1/customers/${customerId}`, requestBody);
  }

  async deleteCustomer(customerId: string) {
    return this.openAPICall.delete(`/aggregation/v1/customers/${customerId}`);
  }

  async createConsumer(customerId: string, requestBody: CreateConsumerRequest) {
    return this.openAPICall.post(`/decisioning/v1/customers/${customerId}/consumer`, requestBody);
  }

  async getConsumerForCustomer(customerId: string) {
    return this.openAPICall.get(`/decisioning/v1/customers/${customerId}/consumer`);
  }

  async getConsumer(consumerId: string) {
    return this.openAPICall.get(`/decisioning/v1/consumers/${consumerId}`);
  }

  async modifyConsumer(consumerId: string, requestBody: ModifyConsumerRequest) {
    return this.openAPICall.put(`/decisioning/v1/consumers/${consumerId}`, requestBody);
  }

  async getCustomerAccountsByInstitutionLogin(customerId: string, institutionLoginId: string) {
    return this.openAPICall.get(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`
    );
  }

  async refreshCustomerAccountsByInstitutionLogin(customerId: string, institutionLoginId: string) {
    return this.openAPICall.post(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`
    );
  }
  async refreshCustomerAccountsByInstitutionLoginV2(customerId: string, institutionLoginId: string) {
    return this.openAPICall.post(
      `/aggregation/v2/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`
    );
  }

  async deleteCustomerAccountsByInstitutionLogin(customerId: string, institutionLoginId: string) {
    return this.openAPICall.delete(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}`
    );
  }

  async getCustomerAccount(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v2/customers/${customerId}/accounts/${accountId}`);
  }

  async deleteCustomerAccount(customerId: string, accountId: string) {
    return this.openAPICall.delete(`/aggregation/v1/customers/${customerId}/accounts/${accountId}`);
  }

  async getCustomerAccounts(customerId: string, accountStatus?: string, accountType?: string) {
    const params = {
      accountStatus,
      accountType,
    };
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts`, params);
  }

  async refreshCustomerAccounts(customerId: string) {
    return this.openAPICall.post(`/aggregation/v1/customers/${customerId}/accounts`);
  }
  async refreshCustomerAccountsV2(customerId: string) {
    return this.openAPICall.post(`/aggregation/v2/customers/${customerId}/accounts`);
  }

  async getCustomerAccountsByInstitution(customerId: string, institutionId: string) {
    return this.openAPICall.get(
      `/aggregation/v1/customers/${customerId}/institutions/${institutionId}/accounts`
    );
  }

  async getCustomerAccountsByInstitutionSimple(customerId: string, institutionId: string) {
    return this.openAPICall.get(
      `/aggregation/v1/customers/${customerId}/institutions/${institutionId}/accounts/simple`
    );
  }

  async getCustomerAccountsByInstitutionLoginSimple(customerId: string, institutionLoginId: string) {
    return this.openAPICall.get(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts/simple`
    );
  }

  async getCustomerAccountSimple(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/simple`);
  }

  async getCustomerAccountsSimple(customerId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/simple`);
  }

  async loadHistoricTransactionsForCustomerAccount(customerId: string, accountId: string, force?: boolean) {
    const requestBody = force ? { force } : {};
    return this.openAPICall.post(
      `/aggregation/v1/customers/${customerId}/accounts/${accountId}/transactions/historic`,
      requestBody
    );
  }

  async getAccountOwner(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/owner`);
  }

  async getAccountOwnerDetails(customerId: string, accountId: string, withInsights?: boolean) {
    const params = {
      withInsights,
    };
    return this.openAPICall.get(`/aggregation/v3/customers/${customerId}/accounts/${accountId}/owner`, params);
  }

  async registerApp(requestBody: RegisterAppRequest) {
    return this.openAPICall.post('/aggregation/v1/partners/applications', requestBody);
  }

  async modifyAppRegistration(preAppId: string, requestBody: ModifyAppRegistrationRequest) {
    return this.openAPICall.put(`/aggregation/v1/partners/applications/${preAppId}`, requestBody);
  }

  async getAppRegistrationStatus(
    preAppId?: string,
    applicationId?: string,
    appRegistrationStatus?: string,
    applicationName?: string,
    submittedDate?: number,
    modifiedDate?: number,
    resultPage?: number,
    resultPageSize?: number
  ) {
    const params = {
      preAppId,
      applicationId,
      appRegistrationStatus,
      applicationName,
      submittedDate,
      modifiedDate,
      resultPage,
      resultPageSize,
    };
    return this.openAPICall.get('/aggregation/v2/partners/applications', params);
  }

  async setCustomerAppID(customerId: string, applicationId: string) {
    return this.openAPICall.put(`/aggregation/v1/customers/${customerId}/applications/${applicationId}`);
  }

  async migrateInstitutionLoginAccounts(customerId: string, institutionLoginId: string) {
    return this.openAPICall.put(
      `/aggregation/v2/customers/${customerId}/institutionLogins/${institutionLoginId}/migration`
    );
  }

  async getCertifiedInstitutionsWithRSSD(
    search?: string,
    start?: number,
    limit?: number,
    productType?: string,
    supportedCountries?: string[]
  ) {
    const params = {
      search,
      start,
      limit,
      productType,
      supportedCountries,
    };
    return this.openAPICall.get('/institution/v2/certifiedInstitutions/rssd', params);
  }

  async getInstitutions(
    search?: string,
    start?: number,
    limit?: number,
    productType?: string,
    supportedCountries?: string[]
  ) {
    const params = {
      search,
      start,
      limit,
      productType,
      supportedCountries,
    };
    return this.openAPICall.get('/institution/v2/institutions', params);
  }

  async getCertifiedInstitutions(
    search?: string,
    start?: number,
    limit?: number,
    productType?: string,
    supportedCountries?: string[]
  ) {
    const params = {
      search,
      start,
      limit,
      productType,
      supportedCountries,
    };
    return this.openAPICall.get('/institution/v2/certifiedInstitutions', params);
  }

  async getInstitution(institutionId: string) {
    return this.openAPICall.get(`/institution/v2/institutions/${institutionId}`);
  }

  async getInstitutionBranding(institutionId: string) {
    return this.openAPICall.get(`/institution/v2/institutions/${institutionId}/branding`);
  }

  async generateVOAReport(customerId: string, reportCallbackUrl?: string, requestBody?: GenerateVOAReportRequest) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voa`, requestBody, params);
  }

  async generateVOAWithIncomeReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateVOAWithIncomeReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voaHistory`, requestBody, params);
  }

  async generatePrequalificationCRAReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GeneratePrequalificationReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/preQualVoa`, requestBody, params);
  }

  async generatePrequalificationNonCRAReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GeneratePrequalificationReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/assetSummary`, requestBody, params);
  }

  async generateVOIReport(customerId: string, reportCallbackUrl?: string, requestBody?: GenerateVOIReportRequest) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voi`, requestBody, params);
  }

  async generateVOEPayrollReport(customerId: string, reportCallbackUrl?: string, requestBody?: GeneratePayrollReportRequest) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voePayroll`, requestBody, params);
  }

  async refreshVOIEPayrollReport(customerId: string, reportCallbackUrl?: string, requestBody?: GeneratePayrollReportRequest) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voiePayroll`, requestBody, params);
  }

  async generateVOETransactionsReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateVOETransactionsReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voeTransactions`, requestBody, params);
  }

  async generatePayStatementReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GeneratePayStatementReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/payStatement`, requestBody, params);
  }

  async generateVOIEPaystubWithTXVerifyReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateVOIEPaystubWithTXVerifyReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voieTxVerify/withInterview`, requestBody, params);
  }

  async generateVOIEPaystubReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateVOIEPaystubReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/voieTxVerify/withStatement`, requestBody, params);
  }

  async getCustomerAccountStatement(
    customerId: string,
    accountId: string,
    statementIndex?: number,
    statementType?: string
  ) {
    const params = {
      index: statementIndex,
      type: statementType,
    };
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/statement`, params);
  }

  async generateStatementReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateStatementReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/statement`, requestBody, params);
  }

  async getAllCustomerTransactions(
    customerId: string,
    fromDate: number,
    toDate: number,
    start?: number,
    limit?: number,
    sort?: string,
    includePending?: boolean
  ) {
    const params = {
      fromDate,
      toDate,
      start,
      limit,
      sort,
      includePending,
    };
    return this.openAPICall.get(`/aggregation/v3/customers/${customerId}/transactions`, params);
  }

  async getCustomerTransaction(customerId: string, transactionId: string) {
    return this.openAPICall.get(`/aggregation/v2/customers/${customerId}/transactions/${transactionId}`);
  }

  async getCustomerAccountTransactions(
    customerId: string,
    accountId: string,
    fromDate: number,
    toDate: number,
    start?: number,
    limit?: number,
    sort?: string,
    includePending?: boolean
  ) {
    const params = {
      fromDate,
      toDate,
      start,
      limit,
      sort,
      includePending,
    };
    return this.openAPICall.get(`/aggregation/v4/customers/${customerId}/accounts/${accountId}/transactions`, params);
  }

  async generateTransactionsReport(
    customerId: string,
    reportCallbackUrl?: string,
    toDate?: number,
    includePending?: boolean,
    requestBody?: GenerateTransactionsReportRequest
  ) {
    const params = {
      reportCallbackUrl,
      toDate,
      includePending,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/transactions`, requestBody, params);
  }

  async storeCustomerPayStatement(customerId: string, requestBody: StoreCustomerPayStatementRequest) {
    return this.openAPICall.post(`/aggregation/v1/customers/${customerId}/payStatements`, requestBody);
  }

  async getLoanPaymentDetails(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v2/customers/${customerId}/accounts/${accountId}/loanDetails`);
  }

  async getPortfolioByCustomer(customerId: string, portfolioId: string) {
    return this.openAPICall.get(`/decisioning/v1/customers/${customerId}/portfolios/${portfolioId}`);
  }
  async getPortfolioByConsumer(consumerId: string, portfolioId: string) {
    return this.openAPICall.get(`/decisioning/v1/consumers/${consumerId}/portfolios/${portfolioId}`);
  }

  async subscribeToTxPushNotifications(
    customerId: string,
    accountId: string,
    requestBody: SubscribeToTxPushNotificationsRequest
  ) {
    return this.openAPICall.post(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/txpush`, requestBody);
  }

  async disableTxPushNotifications(customerId: string, accountId: string) {
    return this.openAPICall.delete(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/txpush`);
  }

  async createTxPushTestTransaction(
    customerId: string,
    accountId: string,
    requestBody: CreateTxPushTestTransactionRequest
  ) {
    return this.openAPICall.post(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/transactions`, requestBody);
  }

  async deleteTxPushSubscription(customerId: string, subscriptionId: string) {
    return this.openAPICall.delete(`/aggregation/v1/customers/${customerId}/subscriptions/${subscriptionId}`);
  }

  async getAccountACHDetails(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/details`);
  }

  async getReportByCustomer(
    customerId: string,
    reportId: string,
    onBehalfOf?: string,
    purpose?: string
  ) {
    const params = {
      onBehalfOf,
      purpose,
    };
    return this.openAPICall.get(`/decisioning/v3/customers/${customerId}/reports/${reportId}`, params);
  }
  async getReportByConsumer(
    consumerId: string,
    reportId: string,
    onBehalfOf?: string,
    purpose?: string
  ) {
    const params = {
      purpose,
      onBehalfOf,
    };
    return this.openAPICall.get(`/decisioning/v3/consumers/${consumerId}/reports/${reportId}`, params);
  }

  async getReportsByCustomerId(customerId: string, purpose?: string) {
    const params = {
      purpose,
    };
    return this.openAPICall.get(`/decisioning/v1/customers/${customerId}/reports`, params);
  }
  async getReportsByConsumerId(consumerId: string, purpose?: string) {
    const params = {
      purpose,
    };
    return this.openAPICall.get(`/decisioning/v1/consumers/${consumerId}/reports`, params);
  }

  async getAssetByCustomerID(customerId: string, assetId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/assets/${assetId}`);
  }

  async getAvailableBalanceLive(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/availableBalance/live`);
  }

  async getAvailableBalance(customerId: string, accountId: string) {
    return this.openAPICall.get(`/aggregation/v1/customers/${customerId}/accounts/${accountId}/availableBalance`);
  }

  async generateCashFlowBusinessReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateCashFlowReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/cashFlowBusiness`, requestBody, params);
  }

  async generateCashFlowPersonalReport(
    customerId: string,
    reportCallbackUrl?: string,
    requestBody?: GenerateCashFlowReportRequest
  ) {
    const params = {
      reportCallbackUrl,
    };
    return this.openAPICall.post(`/decisioning/v2/customers/${customerId}/cashFlowPersonal`, requestBody, params);
  }

  async initiateMicroAmountDeposits(customerId: string, requestBody: InitiateMicroAmountDepositsRequest) {
    return this.openAPICall.post(`/microentry/v1/customers/${customerId}`, requestBody);
  }

  async verifyMicroAmountDeposits(customerId: string, accountId: string, requestBody: VerifyMicroAmountDepositsRequest) {
    return this.openAPICall.post(`/microentry/v1/customers/${customerId}/accounts/${accountId}/amounts`, requestBody);
  }

  async getMicroDepositsDetails(customerId: string, accountId: string) {
    return this.openAPICall.get(`/microentry/v1/customers/${customerId}/accounts/${accountId}`);
  }

  async generateBalanceAnalytics(customerId: string, referenceNumber?: string, requestBody?: GenerateBalanceAnalyticsRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/balance/v1/customer/${customerId}`, requestBody, params);
  }

  async generateBalanceAnalyticsFcra(customerId: string, referenceNumber?: string, requestBody?: GenerateBalanceAnalyticsRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/balance/v1/customer/${customerId}/fcra`, requestBody, params);
  }

  async generateCashFlowAnalytics(customerId: string, referenceNumber?: string, requestBody?: GenerateCashFlowAnalyticsRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/cashflow/v1/customer/${customerId}`, requestBody, params);
  }

  async generateCashFlowAnalyticsFcra(customerId: string, referenceNumber?: string, requestBody?: GenerateCashFlowAnalyticsRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/cashflow/v1/customer/${customerId}/fcra`, requestBody, params);
  }
  async generatePaymentHistory(customerId: string, referenceNumber?: string, requestBody?: GenerateTransactionsReportRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/payment-history/v1/customer/${customerId}`, requestBody, params);
  }
  async generatePaymentHistoryFcra(customerId: string, referenceNumber?: string, requestBody?: GenerateTransactionsReportRequest) {
    const params = {
      'reference-number': referenceNumber,
    };
    return this.openAPICall.post(`/analytics/payment-history/v1/customer/${customerId}/fcra`, requestBody, params);
  }

  async getObbAnalyticsReport(obbReportId: string) {
    return this.openAPICall.get(`/analytics/data/v1/${obbReportId}`);
  }
  async getObbAnalyticsReportFcra(obbReportId: string, purpose: string) {
    const params = {
      purpose,
    };
    return this.openAPICall.get(`/analytics/data/v1/${obbReportId}/fcra`, params);
  }

  async generateThirdPartyAccessKey(requestBody: GenerateThirdPartyAccessKeyRequest) {
    return this.openAPICall.post(`/aggregation/v1/partners/accessKey`, requestBody);
  }

  async updateThirdPartyAccessKey(consentReceiptId: string, requestBody: UpdateThirdPartyAccessKeyRequest) {
    return this.openAPICall.put(`/aggregation/v1/partners/accessKey/${consentReceiptId}`, requestBody);
  }

  async revokeThirdPartyAccessKey(consentReceiptId: string) {
    return this.openAPICall.delete(`/aggregation/v1/partners/accessKey/${consentReceiptId}`);
  }
}
```