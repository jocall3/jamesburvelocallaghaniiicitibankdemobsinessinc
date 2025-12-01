```typescript
import { ApiClient } from "./apiClient";
import {
  NewCustomer,
  CreatedCustomer,
  Customer,
  Customers,
  CustomerType,
  CustomerWithAppData,
  CustomerUpdate,
} from "../models";

/**
 * Options for the Get Customers API
 */
export interface GetCustomersOptions {
  /**
   * Username for exact match (will return 0 or 1 record)
   */
  username?: string;
  /**
   * "testing" or "active" to return only customers of that type, or leave empty to return all customers
   */
  type?: CustomerType;
  /**
   * The text you wish to match. Leave this empty if you wish to return all customers. Must be URL-encoded.
   */
  search?: string;
  /**
   * Index of the page of results to return. Default is 1.
   */
  start?: number;
  /**
   * Maximum number of results per page. Default is 25.
   */
  limit?: number;
}

/**
 * Handles all API interactions related to creating, retrieving, and managing Finicity customers.
 */
export class CustomerService {
  /**
   * @param apiClient An instance of the ApiClient class
   */
  constructor(private apiClient: ApiClient) {}

  /**
   * Enroll a testing customer (Test Drive accounts).
   *
   * For using testing customers with FinBank OAuth, you must register a test application with your systems engineer or account manager. Then, use that testing `applicationId` when creating testing customers.
   *
   * Testing Customers can access FinBank profiles (except "FinBank Billable" profiles), and cannot access live financial institutions.
   *
   * @param newCustomer The customer data for the new testing customer.
   * @returns A promise of the created customer.
   */
  async addTestingCustomer(
    newCustomer: NewCustomer
  ): Promise<CreatedCustomer> {
    return this.apiClient.post<CreatedCustomer>(
      "/aggregation/v2/customers/testing",
      newCustomer
    );
  }

  /**
   * Enroll an active customer, which is the actual owner of one or more real-world accounts. This is a billable customer.
   *
   * Active customers must use the "FinBank Billable" profiles for testing purposes.
   *
   * @param newCustomer The customer data for the new active customer.
   * @returns A promise of the created customer.
   */
  async addCustomer(newCustomer: NewCustomer): Promise<CreatedCustomer> {
    return this.apiClient.post<CreatedCustomer>(
      "/aggregation/v2/customers/active",
      newCustomer
    );
  }

  /**
   * Find all customers enrolled by the current partner, where the search text is found in the customer's username or any combination of `firstName` and `lastName` fields. If no search text is provided, all customers will be returned.
   *
   * @param options Query parameters for the request.
   * @returns A promise of the list of customers.
   */
  async getCustomers(options?: GetCustomersOptions): Promise<Customers> {
    const queryParams = { ...options };
    return this.apiClient.get<Customers>("/aggregation/v1/customers", {
      params: queryParams,
    });
  }

  /**
   * Retrieve a customer along with additional details about the OAuth application.
   *
   * @param customerId A customer ID.
   * @returns A promise of the customer with application data.
   */
  async getCustomerWithAppData(
    customerId: string
  ): Promise<CustomerWithAppData> {
    return this.apiClient.get<CustomerWithAppData>(
      `/aggregation/v1/customers/${customerId}/application`
    );
  }

  /**
   * Retrieve a customer by ID.
   *
   * @param customerId A customer ID.
   * @returns A promise of the customer.
   */
  async getCustomer(customerId: string): Promise<Customer> {
    return this.apiClient.get<Customer>(
      `/aggregation/v1/customers/${customerId}`
    );
  }

  /**
   * Modify an enrolled customer by ID.
   *
   * You must specify either `firstName`, `lastName`, or both in the request.
   *
   * @param customerId A customer ID.
   * @param customerUpdate The customer fields to modify.
   * @returns A promise that resolves when the operation is complete.
   */
  async modifyCustomer(
    customerId: string,
    customerUpdate: CustomerUpdate
  ): Promise<void> {
    await this.apiClient.put<void>(
      `/aggregation/v1/customers/${customerId}`,
      customerUpdate
    );
  }

  /**
   * Completely remove a customer from the system. This will remove the customer and all associated accounts and transactions.
   *
   * ⚠️ Use this service carefully! It will not pause for confirmation before performing the operation!
   *
   * @param customerId A customer ID.
   * @returns A promise that resolves when the operation is complete.
   */
  async deleteCustomer(customerId: string): Promise<void> {
    await this.apiClient.delete<void>(
      `/aggregation/v1/customers/${customerId}`
    );
  }
}
```