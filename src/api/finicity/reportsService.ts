import { finicityClient } from "./finicityClient";
import { RequestOptions } from "./utils/interfaces";
import { normalizeErrors } from "./utils/errorHandling";

export class ReportsService {
  /**
   * @description Generate a Verification of Assets (VOA) report for all checking,
   * savings, money market, and investment accounts for the given customer.
   * This service retrieves up to twelve months of transaction history for
   * each account and uses this information to generate the VOA report.
   *
   * This is a premium service. The billing rate is the variable rate for
   * Verification of Assets under the current subscription plan. The billable
   * event is the successful generation of a VOA report.
   *
   * Before calling this API, a consumer must be created for the given
   * customer ID (see Consumers APIs).
   *
   * If no account of type checking, savings, money market, or investment is
   * found, the service will return HTTP 400 Bad Request.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOAReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voa`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a Verification of Assets with Income (VOAI) report for all
   * checking, savings, money market, and investment accounts for the given
   * customer. This service retrieves up to 24 months of transaction history
   * for each account and uses this information to generate the VOAI report.
   * The report includes 1 - 6 months of all debit and credit transactions
   * for asset verification. By default, the history is set to 61 days,
   * however, you can change the transaction history in this section by
   * setting the `fromDate` parameter. The report also includes up to 24
   * months of income credit transactions (ordered by account and confidence
   * level) regardless of `fromDate` for income verification.
   *
   * This is a premium service. The billable event is the successful
   * generation of a VOAI report.
   *
   * Before calling this API, a consumer must be created for the given
   * customer ID (see Consumers APIs).
   *
   * If no account of type checking, savings, money market, or investment is
   * found, the service will return HTTP 400 Bad Request.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOAWithIncomeReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voaHistory`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Retrieve all checking, savings, money market, and investment accounts
   * for a consumer. The account, owner information, and the number of
   * insufficient funds (NSFs) for checking accounts are also provided.
   *
   * If no account of type checking, savings, money market, or investment is
   * found, the service will return HTTP 400 Bad Request.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generatePrequalificationCRAReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/preQualVoa`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Retrieve all checking, savings, money market, and investment accounts
   * for a customer. The account, owner information, and the number of
   * insufficient funds (NSFs) for checking accounts are also provided.
   *
   * If no account type of checking, savings, money market, or investment is
   * found, the service will return HTTP 400 Bad Request.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generatePrequalificationNonCRAReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/assetSummary`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a Verification of Income (VOI) report for all checking,
   * savings, and money market accounts for the given customer. This service
   * retrieves up to two years of transaction history for each account and
   * uses this information to generate the VOI report.
   *
   * This is a premium service. The billing rate is the variable rate for
   * Verification of Income under the current subscription plan. The billable
   * event is the successful generation of a VOI report.
   *
   * If no account of type checking, savings, or money market is found, the
   * service will return HTTP 400 Bad Request.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOIReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voi`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate or refresh a VOE - Payroll report. Often used as a
   * complementary report to the VOIE-Payroll report to fulfill the pre-close
   * VOE requirements. It retrieves the customer's employment details and
   * employment status through the payroll source without any income
   * information.
   *
   * This is a premium service. The billable event is the successful
   * generation of a VOE - Payroll report.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOEPayrollReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voePayroll`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Premium Service: A billable event when the API response is successful.
   *
   * MVS-Direct integration developers only.
   *
   * Used as a complimentary report to the VOA with Income and VOIE - Paystub
   * (with TXVerify) reports and used to fulfill the pre-close VOE
   * requirements.
   *
   * Retrieve the latest credit transaction information from the borrower's
   * connected bank accounts and groups them into income streams so that you
   * can view their payment history to ensure a direct deport was made within
   * the expected cadence. The report displays transaction descriptions
   * without any dollar amounts so that income re-verification isn't
   * necessary.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOETransactionsReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voeTransactions`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Pay Statement Extraction Report for the given customer. This
   * service accepts asset IDs of the stored pay statements to generate a Pay
   * Statement Extraction Report.
   *
   * This is a premium service. The billing rate is the variable rate for Pay
   * Statement Extraction Report under the current subscription plan. The
   * billable event is the successful generation of a Pay Statement
   * Extraction Report.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generatePayStatementReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/payStatement`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a VOIE - Paystub (with TXVerify) report for all checking and
   * savings under the given customer. This service retrieves up to two years
   * of transaction history for the given accounts. It then uses this
   * information as well as the provided paystub(s), which are passed into
   * the request body as asset IDs (generated using the Store Customer Pay
   * Statement API) to generate the VOIE - Paystub (with TXVerify) report.
   *
   * Note: if you are using this API to refresh the bank transactions, use
   * the same asset ID from the first report. A new paystub is not required
   * unless the paystub is too old for underwriting requirements. Using the
   * same asset ID that was on the original report and the previously
   * extracted details will be used to speed up report generation response
   * time.
   *
   * This is a premium service. The billing rate is the variable rate for
   * VOIE TXVerify under the current subscription plan. The billable event is
   * the successful generation of a VOIE TXVerify Report.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOIEPaystubWithTXVerifyReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voieTxVerify/withInterview`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a VOIE - Paystub report. This service uses the provided
   * paystub(s), which are passed into the request body as asset IDs
   * (generated using the Store Customer Pay Statement API) to generate the
   * VOIE - Paystub report with digitized paystub details.
   *
   * This is a premium service. The billing rate is the variable rate for
   * VOIE - Paystub under the current subscription plan. The billable event is
   * the successful generation of a VOIE - Paystub Report.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateVOIEPaystubReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voieTxVerify/withStatement`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate or refresh a VOIE - Payroll report. For clients using the
   * product via a consumer permissioning experience via Connect, the
   * original VOIE - Payroll report generates when the consumer completes the
   * Connect experience, and this API is only used for future report
   * refreshes without reengaging the consumer.
   *
   * This is a premium service. The billable event is the successful
   * generation of a VOIE - Payroll report.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async refreshVOIEPayrollReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/voiePayroll`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Retrieve the customer's bank statements in PDF format. Up to 24 months
   * of history is available depending on the financial institution. Since
   * this is a premium service, charges incur per each successful statement
   * retrieved.
   *
   * For certified financial institutions, statements are available for the
   * following account types:
   *
   * * Checking
   * * Savings
   * * Money market
   * * CDs
   * * Investments
   * * Mortgage
   * * Credit cards
   * * Loans
   * * Line of credit
   * * Student Loans
   *
   * Note: setting the timeout to 180 seconds is recommended to allow enough
   * time for a response.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} accountId A customer account ID
   * @param {object} params Query parameters
   * @param {number} params.index Index of the statement to retrieve (1-24). By default, 1 is the most recent statement.
   * @param {string} params.type The type of statement to retrieve
   * @param {object} options Optional request options
   */
  async getCustomerAccountStatement(
    customerId: string,
    accountId: string,
    params: { index?: number; type?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/aggregation/v1/customers/${customerId}/accounts/${accountId}/statement`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a Statement Report for the given accounts under the given
   * customer.
   *
   * This is a premium service. A billable event will be created upon the
   * successful generation of the Statement Report.
   *
   * Before calling this API, a consumer must be created for the given
   * customer ID (see Consumers APIs).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportCallbackUrl A Report Listener URL to receive notifications. The webhook must respond to the Finicity API with a 2xx HTTP status code.
   * @param {object} body Optional request body
   * @param {object} options Optional request options
   */
  async generateStatementReport(
    customerId: string,
    reportCallbackUrl: string,
    body?: object,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/statement`,
        body,
        {
          ...options,
          params: {
            reportCallbackUrl,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get all transactions available for this customer within the given date
   * range, across all accounts. This service supports paging and sorting by
   * `transactionDate` (or `postedDate` if no transaction date is provided),
   * with a maximum of 1000 transactions per request.
   *
   * Standard consumer aggregation provides up to 180 days of transactions
   * prior to the date each account was added to the Finicity system. To
   * access older transactions, you must first call the service Load Historic
   * Transactions for Account.
   *
   * There is no limit for the size of the window between `fromDate` and
   * `toDate`, however, the maximum number of transactions returned on one
   * page is 1000.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {number} fromDate A start date (Unix epoch time in seconds)
   * @param {number} toDate An end date (Unix epoch time in seconds)
   * @param {object} params Query parameters
   * @param {number} params.start The starting index of the search results
   * @param {number} params.limit The maximum number of results per page
   * @param {string} params.sort Sort order. Possible values: "asc", "desc".
   * @param {boolean} params.includePending If pending transactions must be included
   * @param {object} options Optional request options
   */
  async getAllCustomerTransactions(
    customerId: string,
    fromDate: number,
    toDate: number,
    params?: {
      start?: number;
      limit?: number;
      sort?: "asc" | "desc";
      includePending?: boolean;
    },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/aggregation/v3/customers/${customerId}/transactions`,
        {
          ...options,
          params: {
            fromDate,
            toDate,
            ...params,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get details for the given transaction.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} transactionId A transaction ID
   * @param {object} options Optional request options
   */
  async getCustomerTransaction(
    customerId: string,
    transactionId: string,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/aggregation/v2/customers/${customerId}/transactions/${transactionId}`,
        options
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get all transactions available for this customer account within the
   * given date range. This service supports paging and sorting by
   * `transactionDate` (or `postedDate` if no transaction date is provided),
   * with a maximum of 1000 transactions per request.
   *
   * Standard consumer aggregation provides up to 180 days of transactions
   * prior to the date each account was added to the Finicity system. To
   * access older transactions, you must first call the Cash Flow
   * Verification service Load Historic Transactions for Account.
   *
   * There is no limit for the size of the window between `fromDate` and
   * `toDate`, however, the maximum number of transactions returned on one
   * page is 1000.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} accountId A customer account ID
   * @param {number} fromDate A start date (Unix epoch time in seconds)
   * @param {number} toDate An end date (Unix epoch time in seconds)
   * @param {object} params Query parameters
   * @param {number} params.start The starting index of the search results
   * @param {number} params.limit The maximum number of results per page
   * @param {string} params.sort Sort order. Possible values: "asc", "desc".
   * @param {boolean} params.includePending If pending transactions must be included
   * @param {object} options Optional request options
   */
  async getCustomerAccountTransactions(
    customerId: string,
    accountId: string,
    fromDate: number,
    toDate: number,
    params?: {
      start?: number;
      limit?: number;
      sort?: "asc" | "desc";
      includePending?: boolean;
    },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/aggregation/v4/customers/${customerId}/accounts/${accountId}/transactions`,
        {
          ...options,
          params: {
            fromDate,
            toDate,
            ...params,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate a Transaction Report for the given accounts under the given
   * customer. This service retrieves up to 24 months of transaction history
   * for the given customer. It then uses this information to generate the
   * Transaction Report.
   *
   * This is a premium service. A billable event will be created upon the
   * successful generation of the Transactions Report.
   *
   * Before calling this API, a consumer must be created for the given
   * customer ID (see Consumers APIs).
   *
   * There cannot be more than 24 months between `fromDate` and `toDate`.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {number} toDate An end date (Unix epoch time in seconds)
   * @param {object} body Optional request body
   * @param {string} body.accountIds A whitespace-separated list of account IDs to be included in the report (all accounts will be included if not set)
   * @param {boolean} body.includePending If pending transactions must be included
   * @param {number} body.fromDate A start date (Unix epoch time in seconds)
   * @param {object} options Optional request options
   */
  async generateTransactionsReport(
    customerId: string,
    toDate: number,
    body?: {
      accountIds?: string;
      includePending?: boolean;
      fromDate: number;
    },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/decisioning/v2/customers/${customerId}/transactions`,
        body,
        {
          ...options,
          params: {
            toDate,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get a report that has been generated by a previous call to one of the
   * Generate Report services.
   *
   * The report's `status` field contains "inProgress", "failure", or
   * "success". If the status shows "inProgress", the client app should wait
   * 20 seconds and then call this API again.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} reportId A report ID
   * @param {object} params Query parameters
   * @param {string} params.onBehalfOf The name of the entity you are retrieving the report on behalf of
   * @param {string} params.purpose 2-digit code from [Permissible Purpose Codes](https://developer.mastercard.com/open-banking-us/documentation/products/lend/report-handling/permissible-purpose-codes/), specifying the reason for retrieving this report. Required for retrieving some reports.
   * @param {object} options Optional request options
   */
  async getReportByCustomer(
    customerId: string,
    reportId: string,
    params?: { onBehalfOf?: string; purpose?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/decisioning/v3/customers/${customerId}/reports/${reportId}`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get a report that has been generated by a previous call to one of the
   * Generate Report services.
   *
   * The report's `status` field contains "inProgress", "failure", or
   * "success". If the status shows "inProgress", the client app should wait
   * 20 seconds and then call this API again.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} consumerId A consumer ID
   * @param {string} reportId A report ID
   * @param {object} params Query parameters
   * @param {string} params.purpose 2-digit code from [Permissible Purpose Codes](https://developer.mastercard.com/open-banking-us/documentation/products/lend/report-handling/permissible-purpose-codes/), specifying the reason for retrieving this report. Required for retrieving some reports.
   * @param {string} params.onBehalfOf The name of the entity you are retrieving the report on behalf of
   * @param {object} options Optional request options
   */
  async getReportByConsumer(
    consumerId: string,
    reportId: string,
    params?: { purpose?: string; onBehalfOf?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/decisioning/v3/consumers/${consumerId}/reports/${reportId}`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get all reports that have been generated by previous calls to Generate
   * Report services for the given customer.
   *
   * The `status` fields in the returned list contain "inProgress",
   * "failure", or "success". If the status shows "inProgress", the client
   * app should wait 20 seconds and then call this API again.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} params Query parameters
   * @param {string} params.purpose 2-digit code from [Permissible Purpose Codes](https://developer.mastercard.com/open-banking-us/documentation/products/lend/report-handling/permissible-purpose-codes/), specifying the reason for retrieving this report. Required for retrieving some reports.
   * @param {object} options Optional request options
   */
  async getReportsByCustomerId(
    customerId: string,
    params?: { purpose?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/decisioning/v1/customers/${customerId}/reports`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get all reports that have been generated by previous calls to Generate
   * Report services for the given consumer.
   *
   * The `status` fields in the returned list contain "inProgress",
   * "failure", or "success". If the status shows "inProgress", the client
   * app should wait 20 seconds and then call this API again.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} consumerId A consumer ID
   * @param {object} params Query parameters
   * @param {string} params.purpose 2-digit code from [Permissible Purpose Codes](https://developer.mastercard.com/open-banking-us/documentation/products/lend/report-handling/permissible-purpose-codes/), specifying the reason for retrieving this report. Required for retrieving some reports.
   * @param {object} options Optional request options
   */
  async getReportsByConsumerId(
    consumerId: string,
    params?: { purpose?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/decisioning/v1/consumers/${consumerId}/reports`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Retrieve a binary file for the given asset ID.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {string} assetId An asset ID
   * @param {object} options Optional request options
   */
  async getAssetByCustomerID(
    customerId: string,
    assetId: string,
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/aggregation/v1/customers/${customerId}/assets/${assetId}`,
        options
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Balance Analytics
   *
   * Balance Analytics for Business analyzes bank balances over time to
   * report metrics and identify behavior that may indicate risk.
   *
   * Calculated metrics include:
   *
   * * Current/available account balances
   * * Minimum/maximum/average account balances over the requested time
   *   period and broken down by month
   * * Daily ending balance of accounts for each day in the requested time
   *   period
   * * Propensity of the customer's account balances to increase week over
   *   week
   * * Number of days in the requested time period ending with a negative
   *   balance
   *
   * This version of the API is intended for piloting and integration testing
   * your application with the Balance Analytics product. It does not adhere
   * to FCRA requirements, and should not be used for production/lending
   * purposes. See _Generate Balance Analytics - FCRA_ for the FCRA compliant
   * version of this API.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get Balance Analytics
   * Report_ (operation: _GetObbAnalyticsReport_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generateBalanceAnalytics(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/balance/v1/customer/${customerId}`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Balance Analytics - FCRA
   *
   * Balance Analytics for Business analyzes bank balances over time to
   * report metrics and identify behavior that may indicate risk.
   *
   * Calculated metrics include:
   *
   * * Current/available account balances
   * * Minimum/maximum/average account balances over the requested time
   *   period and broken down by month
   * * Daily ending balance of accounts for each day in the requested time
   *   period
   * * Propensity of the customer's account balances to increase week over
   *   week
   * * Number of days in the requested time period ending with a negative
   *   balance
   *
   * This version of the API is intended for production use. It maintains and
   * enforces all compliance with FCRA rules and requirements.
   *
   * *Note:* this is a premium service, billable per every successful API
   * call for non-testing customers.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get Balance Analytics
   * Report - FCRA_ (operation: _GetObbAnalyticsReportFCRA_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generateBalanceAnalyticsFcra(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/balance/v1/customer/${customerId}/fcra`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Cash Flow Analytics
   *
   * Cash Flow Analytics for Business analyzes cash flow over time to report
   * metrics and identify behavior that may indicate risk.
   *
   * Calculated metrics include:
   *
   * * Average transaction value by month over the requested time period
   * * Net cash flow over the requested time period and broken down by month
   * * Count and report of weeks in the requested time period where there
   *   were zero transactions posted to the customer's accounts
   * * Minimum/maximum/average/sum/count of deposits by month
   * * Minimum/maximum/average/sum/count of withdrawals by month
   * * Estimated amount of deposits that can be classified as business
   *   revenue
   * * Number of transactions posted incurring a non-sufficient funds (NSF)
   *   fee, and net amount charged in NSF fees
   *
   * This version of the API is intended for piloting and integration testing
   * your application with the Cash Flow Analytics product. It does not
   * adhere to FCRA requirements, and should not be used for
   * production/lending purposes. See _Generate Cash Flow Analytics - FCRA_
   * for the FCRA compliant version of this API.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get Cash Flow
   * Analytics Report_ (operation: _GetCashFlowAnalyticsReport_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generateCashFlowAnalytics(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/cashflow/v1/customer/${customerId}`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Cash Flow Analytics - FCRA
   *
   * Cash Flow Analytics for Business analyzes cash flow over time to report
   * metrics and identify behavior that may indicate risk.
   *
   * Calculated metrics include:
   *
   * * Average transaction value by month over the requested time period
   * * Net cash flow over the requested time period and broken down by month
   * * Count and report of weeks in the requested time period where there
   *   were zero transactions posted to the customer's accounts
   * * Minimum/maximum/average/sum/count of deposits by month
   * * Minimum/maximum/average/sum/count of withdrawals by month
   * * Estimated amount of deposits that can be classified as business
   *   revenue
   * * Number of transactions posted incurring a non-sufficient funds (NSF)
   *   fee, and net amount charged in NSF fees
   *
   * This version of the API is intended for production use. It maintains and
   * enforces all compliance with FCRA rules and requirements.
   *
   * *Note:* this is a premium service, billable per every successful API
   * call for non-testing customers.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get Cash Flow
   * Analytics Report - FCRA_ (operation: _GetCashFlowAnalyticsReportFCRA_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generateCashFlowAnalyticsFcra(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/cashflow/v1/customer/${customerId}/fcra`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Payment History
   *
   * Payment history report analyzes up to 12-months of transactions and
   * predicts the probability that a SMB will experience a payment risk
   * event, such as NSF/Overdraft or missed recurring payments, in the near
   * future when making a payment. The Risk Score provided in the report is a
   * 2-digit ranking with four levels of risk going from low to high.
   *
   * Some of the highlights of calculated risk present in the report include:
   *
   * * Risk Score representing the likelihood of a missed payment
   *   based on analysis of permissioned open-banking data
   * * Monthly average balance for all accounts by month in the requested
   *   time period
   * * Total deposit amount by month for all accounts in the requested time
   *   period
   * * Total withdrawal amounts by month for all accounts in the requested
   *   time period
   * * Number of NSF counts and aggregate amount per month in the requested
   *   time period
   * * Recurring loan payment amounts per month in the requested time period
   * * Insurance payment amount per month in the requested time period
   * * Tax payment amounts per month in the requested time period
   *
   * This version of the API is intended for piloting and integration testing
   * your application with the Payment History product. It does not adhere to
   * FCRA requirements, and should not be used for production/lending
   * purposes. See _Generate Payment History - FCRA_ for the FCRA compliant
   * version of this API.
   *
   * *Note:* this is a premium service, billable per every successful API
   * call for non-testing customers.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get OBB Analytics
   * Report_ (operation: _GetObbAnalyticsReport_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generatePaymentHistory(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/payment-history/v1/customer/${customerId}`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Generate Payment History - FCRA
   *
   * Payment history report analyzes up to 12-months of transactions and
   * predicts the probability that a SMB will experience a payment risk
   * event, such as NSF/Overdraft or missed recurring payments, in the near
   * future when making a payment. The Risk Score provided in the report is a
   * 2-digit ranking with four levels of risk going from low to high.
   *
   * Some of the highlights of calculated risk present in the report include:
   *
   * * Risk Score representing the likelihood of a missed payment
   *   based on analysis of permissioned open-banking data
   * * Monthly average balance for all accounts by month in the requested
   *   time period
   * * Total deposit amount by month for all accounts in the requested time
   *   period
   * * Total withdrawal amounts by month for all accounts in the requested
   *   time period
   * * Number of NSF counts and aggregate amount per month in the requested
   *   time period
   * * Recurring loan payment amounts per month in the requested time period
   * * Insurance payment amount per month in the requested time period
   * * Tax payment amounts per month in the requested time period
   *
   * This version of the API is intended for production use. It maintains and
   *  enforces all compliance with FCRA rules and requirements.
   *
   * *Note:* this is a premium service, billable per every successful API
   * call for non-testing customers.
   *
   * A successful call to this API will generate analytics and store a report
   * within Finicity. The report can be retrieved via _Get OBB Analytics
   * Report - FCRA_  (operation: _GetObbAnalyticsReportFcra_).
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} customerId A customer ID
   * @param {object} body Optional request body
   * @param {string} body.referenceNumber Partner-provided reference number to correlate reports.
   * @param {object} options Optional request options
   */
  async generatePaymentHistoryFcra(
    customerId: string,
    body?: { referenceNumber?: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.post(
        `/analytics/payment-history/v1/customer/${customerId}/fcra`,
        body,
        {
          ...options,
          params: {
            "reference-number": body?.referenceNumber,
          },
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Retrieve the report saved by _Generate Balance Analytics_, _Generate
   * Cash Flow Analytics_, or _Generate Payment History_. Requires the report
   * ID generated by the previous call.
   *
   * Report data can either be retrieved as a JSON document or PDF file.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} obbReportId Report ID generated and returned by OBB products
   * @param {object} options Optional request options
   */
  async getObbAnalyticsReport(obbReportId: string, options?: RequestOptions) {
    try {
      return await finicityClient.get(
        `/analytics/data/v1/${obbReportId}`,
        options
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }

  /**
   * @description Get OBB Analytics Report - FCRA
   *
   * Retrieve the report saved by _Generate Balance Analytics - FCRA_,
   * _Generate Cash Flow Analytics - FCRA_, or _Generate Payment History -
   * FCRA_. Requires the report ID generated by the previous call.
   *
   * Report data can either be retrieved as a JSON document or PDF file.
   *
   * *Note:* this is a premium service, billable per every successful API
   * call for non-testing customers.
   *
   * _Supported regions_: ![🇺🇸](https://flagcdn.com/20x15/us.png)
   * @param {string} obbReportId Report ID generated and returned by OBB products
   * @param {object} params Query parameters
   * @param {string} params.purpose 2-digit code from [Permissible Purpose Codes](https://developer.mastercard.com/open-banking-us/documentation/products/lend/report-handling/permissible-purpose-codes/), specifying the reason for retrieving this report. Required for retrieving some reports.
   * @param {object} options Optional request options
   */
  async getObbAnalyticsReportFcra(
    obbReportId: string,
    params: { purpose: string },
    options?: RequestOptions
  ) {
    try {
      return await finicityClient.get(
        `/analytics/data/v1/${obbReportId}/fcra`,
        {
          ...options,
          params,
        }
      );
    } catch (error) {
      throw normalizeErrors(error);
    }
  }
}
