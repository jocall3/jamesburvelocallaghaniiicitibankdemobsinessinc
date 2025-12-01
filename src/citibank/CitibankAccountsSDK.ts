```typescript
export interface EncryptedAccountRoutingNumber {
  encryptedAccountNumber?: {
    encryptedPayload?: {
      header: {
        zip?: string;
        alg?: string;
        enc?: string;
        kid?: string;
        x5c?: X5Certificates;
        cty?: string;
      };
      encrypted_key?: string;
      iv?: string;
      ciphertext?: string;
      authTag?: string;
      aad?: string;
    };
  };
  routingNumber?: string;
}

export interface Http400Response {
  code?: string;
  type?: string;
  moreInformation?: string;
}

export interface Http404Response {
  httpCode?: string;
  httpMessage?: string;
  moreInformation?: string;
}

export interface Http401Response {
  code?: string;
  type?: string;
  moreInformation?: string;
}

export interface AccountsGroupDetailsList {
  accountGroupDetails?: AccountGroupDetails[];
  customer?: Customer;
}

export interface AccountGroupDetails {
  accountGroup: 'CHECKING' | 'SAVINGS' | 'CREDITCARD' | 'LOAN' | 'LINEOFCREDIT' | 'BROKERAGE' | 'RETIREMENT';
  checkingAccountsDetails?: CheckingAccountDetailsList[];
  savingsAccountsDetails?: SavingsAccountDetailsList[];
  creditCardAccountsDetails?: CreditCardAccountDetailsList[];
  loanAccountsDetails?: LoanAccountDetailsList[];
  lineOfCreditAccountsDetails?: LineOfCreditAccountDetailsList[];
  brokerageAccountsDetails?: BrokerageAccountDetailsList[];
  retirementAccountsDetails?: RetirementAccountDetailsList[];
  totalCurrentBalance?: GroupBalance;
  totalAvailableBalance?: GroupBalance;
}

export interface CreditCardAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'CLOSED';
  balanceType: 'ASSET' | 'LIABILITY';
  accountDescription?: string;
  availableCredit?: number;
  creditLimit?: number;
  purchasesAPR?: number;
  minimumDueAmount?: number;
  paymentDueDate?: string; // date format YYYY-MM-DD
  currentBalance?: number;
  lastStatementBalance?: number;
  lastStatementDate?: string; // date format YYYY-MM-DD
  advancesAPR?: number;
  cashAdvanceLimit?: number;
  cashAdvanceAvailableAmount?: number;
  lastPaymentAmount?: number;
  lastPaymentDate?: string; // date format YYYY-MM-DD
  ctdPurchaseBalanceAmount?: number;
  purchaseSpendLimitAmount?: number;
  remainingPurchaseSpendAmount?: number;
}

export interface CheckingAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'CLOSED';
  balanceType: 'ASSET' | 'LIABILITY';
  accountNickname?: string;
  accountDescription?: string;
  currentBalance?: number;
  availableBalance?: number;
}

export interface SavingsAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'CLOSED';
  balanceType: 'ASSET' | 'LIABILITY';
  accountNickname?: string;
  accountDescription?: string;
  currentBalance?: number;
  availableBalance?: number;
  maturityDate?: string; // date format YYYY-MM-DD
  maturityTerm?: string;
}

export interface LoanAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  balanceType: 'ASSET' | 'LIABILITY';
  accountDescription?: string;
  accountNickname?: string;
  currentBalanceAmount?: number;
  creditAvailableAmount?: number;
  paymentDueAmount?: number;
  paymentDueDate?: string; // date format YYYY-MM-DD
  autoPayFlag?: boolean;
  lastPaymentAmount?: number;
  lastPaymentDate?: string; // date format YYYY-MM-DD
}

export interface LineOfCreditAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  currencyCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'CLOSED';
  balanceType: 'ASSET' | 'LIABILITY';
  accountDescription?: string;
  accountNickname?: string;
  creditAvailableAmount?: number;
  currentBalanceAmount?: number;
  paymentDueAmount?: number;
  lastPaymentAmount?: number;
}

export interface RetirementAccountDetailsList {
  productName: string;
  displayAccountNumber: string;
  accountId: string;
  accountStatus: 'ACTIVE';
  balanceType: 'ASSET' | 'LIABILITY';
  accountDescription?: string;
  accountValue?: number;
  asOfDateTime?: string; // date format YYYY-MM-DD
  retirementPlanComponents?: {
    componentName: string;
    currencyCode: string;
    totalValueAmount: number;
    currentTerms?: string;
    interestPaidYTD?: number;
    nextMaturityDate?: string; // date format YYYY-MM-DD
  }[];
}

export interface BrokerageAccountDetailsList {
  accountId: string;
  accountRegistrationType: 'INDIVDUALINVESTMENTS' | 'TRADITIONALIRA' | 'ROTHIRA' | 'SEPIRA' | 'PLAN529' | 'RETIREMENT' | 'RETAIL' | 'RVP_DVP' | 'RETAIL_THIRD_PARTY_AS_CUSTODIAN' | 'SELF_DIRECTED_401K' | 'UNKNOWN';
  accountTradingCapableFlag: boolean;
  asOfDateTime?: string; // date format yyyy-MM-dd'T'HH:mm:ss.SSSZ
  brokerageAccountTransactionTypes: BrokerageAccountTransactionType[];
  displayAccountNumber: string;
  balanceType: 'ASSET' | 'LIABILITY';
  productName?: string;
  accountDescription?: string;
  accountHoldings?: AccountHolding[];
  totalPortfolioBalanceAmount?: string; // Note: spec says double, example is string. Following example.
}

export interface AccountHolding {
  currencyCode: string;
  cusip: string;
  holdingCategory: 'Fixed Income' | 'Cash, Money Funds, Bank Deposits' | 'Mutual Funds' | 'Equities' | 'Others';
  quantity?: number;
  securityName?: string;
  asOfDateTime?: string; // date format yyyy-MM-dd'T'HH:mm:ss.SSSZ
  assetClass?: 'FIXED INCOME' | 'CASH' | 'MUTUAL FUND' | 'EQUITY' | 'OTHER';
  symbol?: string;
  price?: number;
  totalValueAmount?: number;
  changeInPercent?: number;
  changeInPrice?: number;
  changeInValue?: number;
  previousPrice?: number;
}

export type BrokerageAccountTransactionType = 'CASH' | 'MARGIN' | 'NONE';

export interface GroupBalance {
  localCurrencyCode?: string;
  localCurrencyBalanceAmount?: number;
}

export interface GetAccountTransactionsResp {
  checkingAccountTransactions?: CheckingAccountTransaction[];
  savingsAccountTransactions?: SavingsAccountTransaction[];
  creditCardAccountTransactions?: CreditCardAccountTransaction[];
  loanAccountTransactions?: LoanAccountTransaction[];
  lineOfCreditAccountTransactions?: LineOfCreditAccountTransaction[];
  brokerageAccountTransactions?: BrokerageAccountTransaction[];
}

export interface CheckingAccountTransaction {
  transactionAmount: number;
  transactionDate: string; // date format YYYY-MM-DD
  accountId: string;
  currencyCode: string;
  checkNumber?: number;
  debitCreditMemo?: DebitCreditMemo;
  displayAccountNumber?: string;
  transactionDescription?: string;
  transactionDescriptionExtension?: string;
  transactionId?: string;
  transactionStatus?: 'PENDING' | 'POSTED';
  transactionType?: 'DEPOSIT' | 'PAYMENT' | 'TRANSFER' | 'WITHDRAWAL_OR_DEPOSIT' | 'WITHDRAWAL' | 'DIVIDEND_AND_INTEREST' | 'FEES' | 'ADJUSTMENTS' | 'TRANSACTION_VOID' | 'FEE_WAIVED' | 'OTHER';
}

export interface SavingsAccountTransaction {
  transactionAmount: number;
  transactionDate: string; // date format YYYY-MM-DD
  accountId: string;
  currencyCode: string;
  checkNumber?: number;
  debitCreditMemo?: DebitCreditMemo;
  displayAccountNumber?: string;
  transactionDescription?: string;
  transactionDescriptionExtension?: string;
  transactionId?: string;
  transactionStatus?: 'PENDING' | 'POSTED';
  transactionType?: 'DEPOSIT' | 'PAYMENT' | 'TRANSFER' | 'WITHDRAWAL_OR_DEPOSIT' | 'WITHDRAWAL' | 'DIVIDEND_AND_INTEREST' | 'FEES' | 'ADJUSTMENTS' | 'TRANSACTION_VOID' | 'FEE_WAIVED' | 'OTHER';
}

export interface CreditCardAccountTransaction {
  transactionAmount: number;
  transactionDate: string; // date format YYYY-MM-DD
  transactionStatus: 'PENDING' | 'BILLED' | 'UNBILLED' | 'UNPROCESSED_PAYMENTS';
  transactionType: 'PAYMENT' | 'PURCHASE' | 'CASH_ADVANCES' | 'FEES' | 'INTEREST_CHARGES' | 'ADJUSTMENT' | 'CREDIT';
  accountId: string;
  currencyCode: string;
  debitCreditMemo?: DebitCreditMemo;
  displayAccountNumber?: string;
  foreignCurrency?: number;
  merchantCategory?: string;
  merchantDescription?: string;
  merchantCountry?: string;
  transactionPostingDate?: string; // date format YYYY-MM-DD
  transactionId?: string;
  transactionDescription?: string;
  memberName?: string;
}

export interface LoanAccountTransaction {
  transactionAmount: number;
  transactionDate: string; // date format YYYY-MM-DD
  transactionType: 'PAYMENT' | 'PURCHASE' | 'CASH_ADVANCE' | 'FEE' | 'INTEREST_CHARGED' | 'PURCHASE_CREDIT' | 'CREDIT';
  accountId: string;
  currencyCode: string;
  displayAccountNumber?: string;
  debitCreditMemo?: DebitCreditMemo;
  transactionId?: string;
  transactionDescription?: string;
  transactionDescriptionExtension?: string;
  transactionStatus?: 'PENDING' | 'POSTED';
  transactionPostingDate?: string; // date format YYYY-MM-DD
  checkNumber?: string;
}

export interface LineOfCreditAccountTransaction {
  transactionAmount: number;
  transactionDate: string; // date format YYYY-MM-DD
  transactionType: 'PAYMENT' | 'PURCHASE' | 'CASH_ADVANCE' | 'FEE' | 'INTEREST_CHARGED' | 'PURCHASE_CREDIT' | 'CREDIT';
  accountId: string;
  currencyCode: string;
  displayAccountNumber?: string;
  debitCreditMemo?: DebitCreditMemo;
  transactionId?: string;
  transactionDescription?: string;
  transactionDescriptionExtension?: string;
  transactionStatus?: 'PENDING' | 'POSTED';
  transactionPostingDate?: string; // date format YYYY-MM-DD
  checkNumber?: string;
}

export interface BrokerageAccountTransaction {
  accountId: string;
  currencyCode: string;
  assetClass: string;
  assetType: string;
  longActivityDescription: string;
  shortActivityDescription: string;
  transactionDateTime: string; // date format YYYY-MM-DD
  transactionId: string;
  transactionType: 'PAYMENT' | 'PURCHASE' | 'CASH_ADVANCES' | 'FEES' | 'INTEREST_CHARGES' | 'PURCHASE_CREDIT' | 'CREDIT' | 'WITHDRAWAL_OR_DEPOSIT' | 'SECURITY_TRANSACTION' | 'DIVIDEND_AND_INTEREST' | 'OTHER' | 'COMMON_STOCK_TRANSACTION' | 'PREFERRED_STOCK_TRANSACTION' | 'OPTIONS_TRANSACTION' | 'MUTUAL_FUND_TRANSACTION' | 'BOND_TRANSACTION' | 'CERTIFICATE_OF_DEPOSIT_TRANSACTION' | 'ADJUSTMENTS';
  buySellIndicator: BuySellIndicatorType;
  securityIdentifier: SecurityIdentifier;
  displayAccountNumber?: string;
  netAmount?: number;
  priceAmount?: number;
  principalAmount?: number;
  quantity?: number;
  settlementDate?: string; // date format YYYY-MM-DD
  tradeNumber?: string;
  tradeTransactionFlag?: string; // Note: spec says string, example is boolean. Following spec.
}

export interface SecurityIdentifier {
  symbol?: string;
  cusip?: string;
}

export type BuySellIndicatorType = 'BUY' | 'SELL' | 'NONE';

export type DebitCreditMemo = 'DEBIT' | 'CREDIT';

export interface Customer {
  customerId?: string;
}

export type X5Certificates = string[];

export interface ErrorList {
  errors?: ErrorResponse[];
}

export interface ErrorResponse {
  type: 'error' | 'warn' | 'invalid' | 'fatal';
  code: string;
  details?: string;
  location?: string;
  moreInfo?: string;
}

// --- API Client (SDK) ---
import axios from 'axios';

/**
 * @fileoverview This file defines the Citibank Accounts API client.
 * It provides methods to interact with the Citibank Accounts API.
 */

/**
 * @class AccountsAPI
 * @classdesc A client for interacting with the Citibank Accounts API.
 */
export class AccountsAPI {
  private baseURL: string;
  private client_id: string;

  /**
   * @constructor
   * @param {string} baseURL The base URL for the Citibank Accounts API.
   * @param {string} client_id The client ID for authentication.
   */
  constructor(baseURL: string, client_id: string) {
    this.baseURL = baseURL;
    this.client_id = client_id;
  }

  /**
   * @async
   * @function request
   * @private
   * @param {'GET' | 'POST' | 'PUT' | 'DELETE'} method The HTTP method.
   * @param {string} path The API endpoint path.
   * @param {string} accessToken The access token for authentication.
   * @param {string} uuid A UUID for the request.
   * @param {Record<string, any>} [queryParams] Query parameters for the request.
   * @param {any} [body] The request body.
   * @param {string} [clientDetails] Optional client details header.
   * @returns {Promise<T>} The response data.
   * @throws {Error} If the request fails.
   */
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    accessToken: string,
    uuid: string,
    queryParams?: Record<string, any>,
    body?: any,
    clientDetails?: string // Optional clientDetails header
  ): Promise<T> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      uuid: uuid,
      Accept: 'application/json',
      client_id: this.client_id,
    };

    if (method === 'POST' || method === 'PUT') {
      headers['Content-Type'] = 'application/json';
    }

    if (clientDetails) {
      headers['clientDetails'] = clientDetails;
    }

    const url = new URL(`${this.baseURL}${path}`);
    if (queryParams) {
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] !== undefined && queryParams[key] !== null) {
          url.searchParams.append(key, queryParams[key].toString());
        }
      });
    }

    try {
      const response = await axios({
        method,
        url: url.toString(),
        headers,
        data: body,
      });
      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        console.error(`API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        throw new Error(JSON.stringify(error.response.data));
      }
      console.error(`Network or unexpected error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieve details of all accounts
   * Returns account details for all accounts held by Citi customers who have authorized your app.
   * @param {string} accessToken The most recent Authorization token.
   * @param {string} uuid 128 bit random UUID generated uniquely for every request
   * @param {string} [clientDetails] This field is used to capture device,browser and network information.
   * @returns {Promise<AccountsGroupDetailsList>}
   */
  public async getAccountDetails(
    accessToken: string,
    uuid: string,
    clientDetails?: string
  ): Promise<AccountsGroupDetailsList> {
    const path = `/v2/accounts/details`;
    return this.request<AccountsGroupDetailsList>('GET', path, accessToken, uuid, undefined, undefined, clientDetails);
  }

  /**
   * Retrieve routing number(clear text) and encrypted account number of a specific account
   * @param {string} accountId Encrypted Account token or account guid
   * @param {string} accessToken Oauth Header
   * @param {string} uuid 128 bit random UUID generated uniquely for every request
   * @param {string} [clientDetails] This field is used to capture device,browser and network information.
   * @returns {Promise<EncryptedAccountRoutingNumber>}
   */
  public async getEncryptedAccountRoutingNumber(
    accountId: string,
    accessToken: string,
    uuid: string,
    clientDetails?: string
  ): Promise<EncryptedAccountRoutingNumber> {
    const path = `/v2/accounts/${accountId}/encrypt/accountRoutingNumber`;
    return this.request<EncryptedAccountRoutingNumber>('GET', path, accessToken, uuid, undefined, undefined, clientDetails);
  }

  /**
   * Retrieve transactions
   * Returns an array of transactions for the specified account.
   * @param {string} accountId Temporary unique identifier associated with an account
   * @param {string} transactionFromDate Starting range for transaction date in ISO 8601 date format 'YYYY-MM-DD'.
   * @param {string} accessToken The Authorization Token received in earlier API call.
   * @param {string} uuid A 128 bit universally unique identifier (UUID) that you generate for every request.
   * @param {string} [transactionToDate] End range for transaction date in ISO 8601 date format 'YYYY-MM-DD'.
   * @param {string} [clientDetails] This field is used to capture device,browser and network information.
   * @returns {Promise<GetAccountTransactionsResp>}
   */
  public async getAccountTransactions(
    accountId: string,
    transactionFromDate: string,
    accessToken: string,
    uuid: string,
    transactionToDate?: string,
    clientDetails?: string
  ): Promise<GetAccountTransactionsResp> {
    const path = `/v2/accounts/${accountId}/transactions`;
    const queryParams = {
      transactionFromDate,
      transactionToDate,
    };
    return this.request<GetAccountTransactionsResp>('GET', path, accessToken, uuid, queryParams, undefined, clientDetails);
  }
}
```