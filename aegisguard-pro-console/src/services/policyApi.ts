import { ConsentPolicy, AuditLogEntry, MOCK_CONSENT_POLICIES, MOCK_AUDIT_LOG } from '../app/dashboard/compliance/ConsentManagementView';

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * @file This file is a frontend service for interacting with the backend ConfigurationManager to manage policies.
 * It simulates API calls for Consent Policies for the AegisGuard™ Pro Compliance Management module.
 * In a production environment, these functions would make actual HTTP requests to a backend API.
 * The mock data is shared directly from the ConsentManagementView for demonstration purposes.
 */
export const policyApi = {

    /**
     * Fetches a list of consent policies, with optional filtering.
     * @param filters - An object containing filters like `search` and `isActive`.
     * @returns A promise resolving to an object containing the filtered policies and their total count.
     */
    fetchPolicies: async (filters: any = {}): Promise<{ data: ConsentPolicy[]; total: number }> => {
        await mockDelay(600); // Simulate API delay
        let policies: ConsentPolicy[] = [...MOCK_CONSENT_POLICIES];

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            policies = policies.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.description.toLowerCase().includes(searchTerm) ||
                p.legalBasis.toLowerCase().includes(searchTerm) ||
                p.purpose.toLowerCase().includes(searchTerm) ||
                p.regions.some(r => r.toLowerCase().includes(searchTerm))
            );
        }
        if (filters.isActive !== undefined && filters.isActive !== 'All') {
            policies = policies.filter(p => p.isActive === filters.isActive);
        }
        return { data: policies, total: policies.length };
    },

    /**
     * Fetches a single consent policy by its ID.
     * @param id - The ID of the policy to fetch.
     * @returns A promise resolving to the ConsentPolicy object.
     * @throws Error if the policy is not found.
     */
    getPolicyById: async (id: string): Promise<ConsentPolicy> => {
        await mockDelay(300); // Simulate API delay
        const policy = MOCK_CONSENT_POLICIES.find(p => p.id === id);
        if (!policy) {
            throw new Error('Policy not found');
        }
        return policy;
    },

    /**
     * Creates a new consent policy.
     * @param policyData - The data for the new policy (excluding auto-generated fields).
     * @returns A promise resolving to the newly created ConsentPolicy object.
     */
    createPolicy: async (policyData: Omit<ConsentPolicy, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'lastReviewedAt' | 'nextReviewAt'>): Promise<ConsentPolicy> => {
        await mockDelay(400); // Simulate API delay
        const newPolicy: ConsentPolicy = {
            ...policyData,
            id: `pol-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            version: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastReviewedAt: new Date().toISOString(),
            nextReviewAt: new Date(Date.now() + policyData.reviewCycleInDays * 24 * 60 * 60 * 1000).toISOString(),
        };
        MOCK_CONSENT_POLICIES.push(newPolicy);

        // Log audit event for policy creation
        MOCK_AUDIT_LOG.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            userId: 'admin_user', // Mock user who performed the action
            action: 'POLICY_CREATED',
            entityType: 'ConsentPolicy',
            entityId: newPolicy.id,
            details: `New consent policy "${newPolicy.name}" created.`,
        });

        return newPolicy;
    },

    /**
     * Updates an existing consent policy.
     * @param id - The ID of the policy to update.
     * @param updates - Partial data for the policy to update.
     * @returns A promise resolving to the updated ConsentPolicy object.
     * @throws Error if the policy is not found.
     */
    updatePolicy: async (id: string, updates: Partial<ConsentPolicy>): Promise<ConsentPolicy> => {
        await mockDelay(400); // Simulate API delay
        const index = MOCK_CONSENT_POLICIES.findIndex(p => p.id === id);
        if (index === -1) {
            throw new Error('Policy not found for update');
        }
        const oldPolicy = MOCK_CONSENT_POLICIES[index];
        const updatedPolicy = {
            ...oldPolicy,
            ...updates,
            updatedAt: new Date().toISOString(),
            version: oldPolicy.version + 1, // Increment version on update
            // Recalculate nextReviewAt if reviewCycleInDays is updated
            nextReviewAt: updates.reviewCycleInDays
                ? new Date(Date.now() + (updates.reviewCycleInDays || oldPolicy.reviewCycleInDays) * 24 * 60 * 60 * 1000).toISOString()
                : oldPolicy.nextReviewAt,
            lastReviewedAt: updates.isActive === true ? new Date().toISOString() : oldPolicy.lastReviewedAt, // Update review date if reactivated
        };
        MOCK_CONSENT_POLICIES[index] = updatedPolicy;

        // Log audit event for policy update
        MOCK_AUDIT_LOG.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            userId: 'admin_user', // Mock user
            action: 'POLICY_UPDATED',
            entityType: 'ConsentPolicy',
            entityId: id,
            details: `Consent policy "${updatedPolicy.name}" updated to version ${updatedPolicy.version}.`,
            affectedFields: Object.keys(updates), // Include changed fields for auditing
            oldValue: oldPolicy,
            newValue: updatedPolicy,
        });

        return updatedPolicy;
    },

    /**
     * Deletes a consent policy by its ID.
     * @param id - The ID of the policy to delete.
     * @returns A promise resolving to a success object.
     * @throws Error if the policy is not found for deletion.
     */
    deletePolicy: async (id: string): Promise<{ success: boolean; message: string }> => {
        await mockDelay(300); // Simulate API delay
        const initialLength = MOCK_CONSENT_POLICIES.length;
        const policyToDelete = MOCK_CONSENT_POLICIES.find(p => p.id === id);
        MOCK_CONSENT_POLICIES = MOCK_CONSENT_POLICIES.filter(p => p.id !== id);

        if (MOCK_CONSENT_POLICIES.length === initialLength) {
            throw new Error('Policy not found for deletion.');
        }

        // Log audit event for policy deletion
        MOCK_AUDIT_LOG.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            userId: 'admin_user', // Mock user
            action: 'POLICY_DELETED',
            entityType: 'ConsentPolicy',
            entityId: id,
            details: `Consent policy "${policyToDelete?.name || id}" deleted.`,
        });

        return { success: true, message: 'Policy deleted.' };
    },

    /**
     * Fetches only active consent policies. Useful for selection dropdowns where only active policies are relevant.
     * @returns A promise resolving to an array of active ConsentPolicy objects.
     */
    fetchActivePolicies: async (): Promise<ConsentPolicy[]> => {
        await mockDelay(300); // Simulate API delay
        return MOCK_CONSENT_POLICIES.filter(p => p.isActive);
    }
};