```typescript
import { apiClient } from '../apiClient'
import {
  AccountStatus,
  CustomerAccount,
  CustomerAccounts,
  CustomerAccountsSimple,
  CustomerAccountSimple,
} from '../models'

/**
 * Fetch or refresh customer accounts
 */
export const AccountsService = {
  /**
   * Get all accounts associated with the given institution login. All
   * accounts returned are accessible by a single set of credentials on a
   * single institution.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise of the customer accounts
   */
  getCustomerAccountsByInstitutionLogin(
    customerId: string,
    institutionLoginId: string,
  ): Promise<CustomerAccounts> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`,
    )
  },

  /**
   * Refresh account and transaction data for all accounts associated with a
   * given `institutionLoginId` with a connection to the institution.
   *
   * The recommended timeout setting for this request is 120 seconds in order
   * to receive a response. However, you can terminate the connection after
   * making the call the operation will still complete. You will have to pull
   * the account records to check for an updated aggregation attempt date to
   * know when the refresh is complete.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise of the refreshed customer accounts
   */
  refreshCustomerAccountsByInstitutionLogin(
    customerId: string,
    institutionLoginId: string,
  ): Promise<CustomerAccounts> {
    return apiClient.post(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`,
    )
  },

  /**
   * Refresh account and transaction data for all accounts associated with a
   * given 'institutionLoginId` with a connection to the institution. Client
   * apps are not permitted to automate calls to the Refresh services. Active
   * accounts are automatically refreshed by Finicity once per day.
   *
   * Note: This service will be used for dynamic billing tiers ASD, AFD and
   * ATD.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise that resolves when the operation is complete
   */
  refreshCustomerAccountsByInstitutionLoginV2(
    customerId: string,
    institutionLoginId: string,
  ): Promise<void> {
    return apiClient.post(
      `/aggregation/v2/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts`,
    )
  },

  /**
   * Remove from Finicity aggregation the set of accounts matching the
   * institution login ID.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise that resolves when the operation is complete
   */
  deleteCustomerAccountsByInstitutionLogin(
    customerId: string,
    institutionLoginId: string,
  ): Promise<void> {
    return apiClient.delete(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}`,
    )
  },

  /**
   * Get a customer account by ID.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param accountId The account ID
   * @returns A promise of the customer account
   */
  getCustomerAccount(
    customerId: string,
    accountId: string,
  ): Promise<CustomerAccount> {
    return apiClient.get(
      `/aggregation/v2/customers/${customerId}/accounts/${accountId}`,
    )
  },

  /**
   * Remove the given account from Finicity aggregation.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param accountId The account ID
   * @returns A promise that resolves when the operation is complete
   */
  deleteCustomerAccount(customerId: string, accountId: string): Promise<void> {
    return apiClient.delete(
      `/aggregation/v1/customers/${customerId}/accounts/${accountId}`,
    )
  },

  /**
   * Get all accounts owned by the given customer.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param params Query parameters
   * @returns A promise of the customer accounts
   */
  getCustomerAccounts(
    customerId: string,
    params?: {
      status?: AccountStatus
      account_type?: string
    },
  ): Promise<CustomerAccounts> {
    return apiClient.get(`/aggregation/v1/customers/${customerId}/accounts`, {
      params,
    })
  },

  /**
   * Refresh account and transaction data for all accounts associated with
   * the  given `customerId` with a connection to the institution.
   *
   * The recommended timeout setting for this request is 120 seconds in order
   * to receive a response. However, you can terminate the connection after
   * making the call the operation will still complete. You will have to pull
   * the account records to check for an updated aggregation attempt date to
   * know when the refresh is complete.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @returns A promise of the refreshed customer accounts
   */
  refreshCustomerAccounts(customerId: string): Promise<CustomerAccounts> {
    return apiClient.post(`/aggregation/v1/customers/${customerId}/accounts`)
  },

  /**
   * Refresh account and transaction data for all accounts associated with
   * the given `customerId` with a connection to the institution.
   *
   * Note: This service will be used for dynamic billing tiers ASD, AFD and
   * ATD.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @returns A promise that resolves when the operation is complete
   */
  refreshCustomerAccountsV2(customerId: string): Promise<void> {
    return apiClient.post(`/aggregation/v2/customers/${customerId}/accounts`)
  },

  /**
   * Get all active accounts owned by the given customer at the given
   * institution.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionId The institution ID
   * @returns A promise of the customer accounts
   */
  getCustomerAccountsByInstitution(
    customerId: string,
    institutionId: number,
  ): Promise<CustomerAccounts> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/institutions/${institutionId}/accounts`,
    )
  },

  /**
   * This API is a lighter version of Get Customer Accounts by Institution
   * ID, returning only basic information of active accounts owned by the
   * given customer at the given institution.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionId The institution ID
   * @returns A promise of the simple customer accounts
   */
  getCustomerAccountsByInstitutionSimple(
    customerId: string,
    institutionId: number,
  ): Promise<CustomerAccountsSimple> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/institutions/${institutionId}/accounts/simple`,
    )
  },

  /**
   * This API is a lighter version of Get Customer Accounts by Institution
   * Login ID, returning only basic information of all active accounts owned
   * by the given customer at the given institution login ID.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise of the simple customer accounts
   */
  getCustomerAccountsByInstitutionLoginSimple(
    customerId: string,
    institutionLoginId: string,
  ): Promise<CustomerAccountsSimple> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/institutionLogins/${institutionLoginId}/accounts/simple`,
    )
  },

  /**
   * This API is a lighter version of Get Customer Accounts by ID, returning
   * only basic information of a customer account.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param accountId The account ID
   * @returns A promise of the simple customer account
   */
  getCustomerAccountSimple(
    customerId: string,
    accountId: string,
  ): Promise<CustomerAccountSimple> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/accounts/${accountId}/simple`,
    )
  },

  /**
   * This API is a lighter version of Get Customer Accounts, returning only
   * basic information of all active customer accounts.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @returns A promise of the simple customer accounts
   */
  getCustomerAccountsSimple(
    customerId: string,
  ): Promise<CustomerAccountsSimple> {
    return apiClient.get(
      `/aggregation/v1/customers/${customerId}/accounts/simple`,
    )
  },

  /**
   * Connect to the account's financial institution and load up to 24 months
   * of historic transactions for the account. Length of history varies by
   * institution.
   *
   * The recommended timeout setting for this request is 180 seconds in order
   * to receive a response. However, you can terminate the connection after
   * making the call the operation will still complete. You will have to pull
   * the account records to check for an updated aggregation attempt date to
   * know when the refresh is complete.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param accountId The account ID
   * @param body Optional request body
   * @returns A promise that resolves when the operation is complete
   */
  loadHistoricTransactionsForCustomerAccount(
    customerId: string,
    accountId: string,
    body?: { force?: boolean },
  ): Promise<void> {
    return apiClient.post(
      `/aggregation/v1/customers/${customerId}/accounts/${accountId}/transactions/historic`,
      body,
    )
  },

  /**
   * The `institutionLoginId` parameter uses Finicity's internal FI mapping
   * to move accounts from the current FI legacy connection to the new OAuth
   * FI connection.
   *
   * This API returns a list of accounts for the given institution login ID.
   *
   * _Supported regions_: ![ðŸ‡ºðŸ‡¸](https://flagcdn.com/20x15/us.png)
   * @param customerId A customer ID
   * @param institutionLoginId The institution login ID
   * @returns A promise of the migrated customer accounts
   */
  migrateInstitutionLoginAccounts(
    customerId: string,
    institutionLoginId: string,
  ): Promise<CustomerAccounts> {
    return apiClient.put(
      `/aggregation/v2/customers/${customerId}/institutionLogins/${institutionLoginId}/migration`,
    )
  },
}
```