```typescript
// --- TYPE DEFINITIONS (based on OpenAPI spec) ---

/**
 * Represents a physical address.
 */
interface Address {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  line1: string | null;
  line2: string | null;
  locality: string | null;
  region: string | null;
  postal_code: string | null;
  country: string | null;
}

/**
 * Represents account number details.
 */
interface AccountDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe: string;
}

/**
 * Represents routing number details.
 */
interface RoutingDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  routing_number: string;
  routing_number_type: 'aba' | 'au_bsb' | 'br_codigo' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'swift';
  payment_type: string | null;
  bank_name: string;
  bank_address: Address | null;
}

/**
 * Represents contact details for a party.
 */
interface ContactDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  contact_identifier: string;
  contact_identifier_type: 'email' | 'phone_number' | 'website';
}

/**
 * Represents an external account associated with a counterparty.
 */
interface CounterpartyAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
  party_type: 'business' | 'individual' | null;
  party_address: Address | null;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: { [key: string]: string; };
  party_name: string;
  contact_details: ContactDetail[];
  verification_status: 'pending_verification' | 'unverified' | 'verified';
}

/**
 * Represents a counterparty in the system.
 */
export interface Counterparty {
  id: string;
  object: 'counterparty';
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string | null;
  accounts: CounterpartyAccount[];
  email: string | null;
  metadata: { [key: string]: string; };
  send_remittance_advice: boolean;
}

/**
 * Parameters for listing counterparties.
 */
export interface ListCounterpartiesParams {
  after_cursor?: string;
  per_page?: number;
  name?: string;
  email?: string;
  metadata?: { [key: string]: string; };
  created_at_lower_bound?: string;
  created_at_upper_bound?: string;
}

// Request DTOs
interface AddressRequest {
    line1?: string | null;
    line2?: string | null;
    locality?: string | null;
    region?: string | null;
    postal_code?: string | null;
    country?: string | null;
}

interface ContactDetailCreateRequest {
    contact_identifier: string;
    contact_identifier_type: 'email' | 'phone_number' | 'website';
}

interface CounterpartyAccountCreateRequest {
    account_type?: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
    party_type?: 'business' | 'individual' | null;
    party_address?: AddressRequest;
    name?: string | null;
    account_details?: {
        account_number: string;
        account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
    }[];
    routing_details?: {
        routing_number: string;
        routing_number_type: 'aba' | 'swift' | 'au_bsb' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'br_codigo';
        payment_type?: string;
    }[];
    metadata?: { [key: string]: string; };
    party_name?: string;
    party_identifier?: string;
    plaid_processor_token?: string;
    contact_details?: ContactDetailCreateRequest[];
}

export interface CreateCounterpartyDTO {
  name: string | null;
  accounts?: CounterpartyAccountCreateRequest[];
  email?: string | null;
  metadata?: { [key:string]: string; };
  send_remittance_advice?: boolean;
  accounting?: {
      type: 'customer' | 'vendor';
  };
  ledger_type?: 'customer' | 'vendor';
  taxpayer_identifier?: string;
}

export interface UpdateCounterpartyDTO {
  name?: string;
  email?: string;
  metadata?: { [key: string]: string; };
  send_remittance_advice?: boolean;
  taxpayer_identifier?: string;
}

export interface CollectAccountDetailsDTO {
    direction: 'credit' | 'debit';
    send_email?: boolean;
    fields?: (
        | 'name'
        | 'nameOnAccount'
        | 'taxpayerIdentifier'
        | 'accountType'
        | 'accountNumber'
        | 'ibanNumber'
        | 'clabeNumber'
        | 'walletAddress'
        | 'panNumber'
        | 'routingNumber'
        | 'abaWireRoutingNumber'
        | 'swiftCode'
        | 'auBsb'
        | 'caCpa'
        | 'cnaps'
        | 'gbSortCode'
        | 'inIfsc'
        | 'myBranchCode'
        | 'brCodigo'
        | 'routingNumberType'
        | 'address'
    )[];
    custom_redirect?: string;
}

export interface CollectAccountDetailsResponse {
    id: string;
    is_resend: boolean;
    form_link: string;
}


// --- SERVICE CLASS ---

/**
 * Service to handle business logic for Counterparty operations.
 * This class would typically interact with an API client or a data access layer.
 * For demonstration purposes, it returns mocked data.
 */
export class CounterpartyService {
    
    /**
     * Retrieves a paginated list of all counterparties.
     * @param params - Query parameters for filtering and pagination.
     * @returns A promise that resolves to an array of Counterparty objects.
     */
    async list(params: ListCounterpartiesParams): Promise<Counterparty[]> {
        console.log('Listing counterparties with params:', params);
        // In a real application, this would make an API call to GET /api/counterparties
        // e.g., return this.apiClient.get('/api/counterparties', { params });
        return Promise.resolve([mockCounterparty]);
    }

    /**
     * Creates a new counterparty.
     * @param data - The data for the new counterparty.
     * @returns A promise that resolves to the newly created Counterparty object.
     */
    async create(data: CreateCounterpartyDTO): Promise<Counterparty> {
        console.log('Creating counterparty with data:', data);
        // In a real application, this would make an API call to POST /api/counterparties
        // e.g., return this.apiClient.post('/api/counterparties', data);
        const newCounterparty: Counterparty = {
            ...mockCounterparty,
            id: `cp_${Math.random().toString(36).substring(2, 15)}`,
            name: data.name || 'New Counterparty',
            email: data.email || null,
            metadata: data.metadata || {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        return Promise.resolve(newCounterparty);
    }

    /**
     * Retrieves details for a single counterparty.
     * @param id - The ID of the counterparty to retrieve.
     * @returns A promise that resolves to the Counterparty object.
     */
    async getById(id: string): Promise<Counterparty> {
        console.log(`Getting counterparty by ID: ${id}`);
        // In a real application, this would make an API call to GET /api/counterparties/{id}
        // e.g., return this.apiClient.get(`/api/counterparties/${id}`);
        if (id === mockCounterparty.id) {
            return Promise.resolve(mockCounterparty);
        }
        // Simulate a not found error
        return Promise.reject(new Error('Counterparty not found'));
    }

    /**
     * Updates a given counterparty with new information.
     * @param id - The ID of the counterparty to update.
     * @param data - The data to update the counterparty with.
     * @returns A promise that resolves to the updated Counterparty object.
     */
    async update(id: string, data: UpdateCounterpartyDTO): Promise<Counterparty> {
        console.log(`Updating counterparty ${id} with data:`, data);
        // In a real application, this would make an API call to PATCH /api/counterparties/{id}
        // e.g., return this.apiClient.patch(`/api/counterparties/${id}`, data);
        const updatedCounterparty: Counterparty = {
            ...mockCounterparty,
            ...data,
            id,
            updated_at: new Date().toISOString(),
        };
        return Promise.resolve(updatedCounterparty);
    }

    /**
     * Deletes a given counterparty.
     * @param id - The ID of the counterparty to delete.
     * @returns A promise that resolves when the deletion is successful.
     */
    async delete(id: string): Promise<void> {
        console.log(`Deleting counterparty with ID: ${id}`);
        // In a real application, this would make an API call to DELETE /api/counterparties/{id}
        // e.g., return this.apiClient.delete(`/api/counterparties/${id}`);
        return Promise.resolve();
    }

    /**
     * Sends an email requesting account details from a counterparty.
     * @param id - The ID of the counterparty.
     * @param data - The details for the account collection request.
     * @returns A promise that resolves to the collection response.
     */
    async collectAccountDetails(id: string, data: CollectAccountDetailsDTO): Promise<CollectAccountDetailsResponse> {
        console.log(`Collecting account details for counterparty ${id} with data:`, data);
        // In a real application, this would make an API call to POST /api/counterparties/{id}/collect_account
        // e.g., return this.apiClient.post(`/api/counterparties/${id}/collect_account`, data);
        const response: CollectAccountDetailsResponse = {
            id,
            is_resend: false,
            form_link: `https://app.moderntreasury.com/collect-accounts/${id}/${Math.random().toString(36).substring(2)}`,
        };
        return Promise.resolve(response);
    }
}

// --- MOCK DATA ---
const mockCounterparty: Counterparty = {
    id: "cp_123456789",
    object: 'counterparty',
    live_mode: false,
    created_at: "2023-01-01T12:00:00Z",
    updated_at: "2023-01-01T12:00:00Z",
    discarded_at: null,
    name: "Test Corp",
    accounts: [],
    email: "test@testcorp.com",
    metadata: {
        "internal_id": "user_abc_123"
    },
    send_remittance_advice: true
};

// Export a singleton instance of the service
export const counterpartyService = new CounterpartyService();
```