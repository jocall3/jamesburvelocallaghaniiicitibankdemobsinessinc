import { Injectable } from '@nestjs/common';
import { FinicityApi } from './finicityApi.service';
import {
  ACHDetails,
  AvailableBalance,
  LoanPaymentDetails,
  AccountOwnerHolders,
} from './finicity.interfaces';

/**
 * Service to handle payment-related interactions with the Finicity API.
 * This includes fetching ACH details, available balances, and loan payment details.
 */
@Injectable()
export class PaymentsService {
  constructor(private readonly finicityApi: FinicityApi) {}

  /**
   * /aggregation/v1/customers/{customerId}/accounts/{accountId}/details
   * Return the real account number and routing number details for an ACH payment.
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @returns A promise that resolves to the ACHDetails object.
   */
  async getAccountACHDetails(
    customerId: string,
    accountId: string,
  ): Promise<ACHDetails> {
    const endpoint = `/aggregation/v1/customers/${customerId}/accounts/${accountId}/details`;
    return this.finicityApi.get<ACHDetails>(endpoint);
  }

  /**
   * /aggregation/v1/customers/{customerId}/accounts/{accountId}/availableBalance/live
   * Retrieve the available and cleared account balances for a single account in real-time directly from a financial institution.
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @returns A promise that resolves to the AvailableBalance object.
   */
  async getAvailableBalanceLive(
    customerId: string,
    accountId: string,
  ): Promise<AvailableBalance> {
    const endpoint = `/aggregation/v1/customers/${customerId}/accounts/${accountId}/availableBalance/live`;
    return this.finicityApi.get<AvailableBalance>(endpoint);
  }

  /**
   * /aggregation/v1/customers/{customerId}/accounts/{accountId}/availableBalance
   * Retrieve the latest cached available and cleared account balances for a customer.
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @returns A promise that resolves to the AvailableBalance object.
   */
  async getAvailableBalance(
    customerId: string,
    accountId: string,
  ): Promise<AvailableBalance> {
    const endpoint = `/aggregation/v1/customers/${customerId}/accounts/${accountId}/availableBalance`;
    return this.finicityApi.get<AvailableBalance>(endpoint);
  }

  /**
   * /aggregation/v2/customers/{customerId}/accounts/{accountId}/loanDetails
   * Return the loan payment details of the customer for a loan-type account.
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @returns A promise that resolves to the LoanPaymentDetails object.
   */
  async getLoanPaymentDetails(
    customerId: string,
    accountId: string,
  ): Promise<LoanPaymentDetails> {
    const endpoint = `/aggregation/v2/customers/${customerId}/accounts/${accountId}/loanDetails`;
    return this.finicityApi.get<LoanPaymentDetails>(endpoint);
  }

  /**
   * /aggregation/v3/customers/{customerId}/accounts/{accountId}/owner
   * Retrieves the account details for an account holder from an institution, including owner, addresses, emails, phones, and optionally Identity Insights.
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @param withInsights If this parameter is true, Identity Insights data will be returned along with the account owner information. (Optional)
   * @returns A promise that resolves to the AccountOwnerHolders object.
   */
  async getAccountOwnerDetails(
    customerId: string,
    accountId: string,
    withInsights?: boolean,
  ): Promise<AccountOwnerHolders> {
    let endpoint = `/aggregation/v3/customers/${customerId}/accounts/${accountId}/owner`;

    if (withInsights !== undefined) {
      endpoint += `?withInsights=${withInsights}`;
    }

    return this.finicityApi.get<AccountOwnerHolders>(endpoint);
  }

  /**
   * /aggregation/v1/customers/{customerId}/accounts/{accountId}/owner
   * Retrieve the names and addresses of the account owner from a financial institution. (Deprecated: Use v3 for full details)
   *
   * @param customerId The ID of the customer.
   * @param accountId The ID of the account.
   * @returns A promise that resolves to the AccountOwner object.
   */
  async getAccountOwner(
    customerId: string,
    accountId: string,
  ): Promise<any> { // Using 'any' as schema definition is vague/simple compared to v3
    const endpoint = `/aggregation/v1/customers/${customerId}/accounts/${accountId}/owner`;
    // Note: The OAS specifies this endpoint returns AccountOwner, but implementation detail suggests it might trigger MFA (203).
    // We rely on the core FinicityApi service to handle 203 if implemented there.
    return this.finicityApi.get<any>(endpoint);
  }
}