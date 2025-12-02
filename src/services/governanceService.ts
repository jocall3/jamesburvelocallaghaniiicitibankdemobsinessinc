```typescript
import {
    IAIContext,
    SecurityPolicy,
    AuditLogEntry,
    ComplianceStandard,
    EthicalGuideline,
    AIContextState,
} from '../context/AIContextProvider';

// Re-export types for convenience in UI components that use this service
export type { SecurityPolicy, AuditLogEntry, ComplianceStandard, EthicalGuideline };
export type AuditLogFilters = Parameters<IAIContext['getAuditLogs']>[0];
export type BiasReport = AIContextState['biasDetectionReports'][string];
export type ExplainabilityReport = AIContextState['explainabilityReports'][string];
export type ComplianceReport = AIContextState['complianceReports'][string];


/**
 * A client-side service that provides a clean API for components to interact with
 * AI governance functionalities. It acts as a wrapper around the AIContext,
 * centralizing all governance-related logic.
 */
export class GovernanceService {
    private context: IAIContext;

    /**
     * Initializes the service with the AI context.
     * @param context - An instance of the AI context.
     */
    constructor(context: IAIContext) {
        if (!context) {
            throw new Error("GovernanceService must be initialized with a valid AIContext.");
        }
        this.context = context;
    }

    // --- Policy Management ---

    /**
     * Creates a new security or data privacy policy.
     * @param policy - The policy object to create, without system-generated fields.
     * @returns A promise that resolves to the created policy with its new ID and version.
     */
    public async createSecurityPolicy(
        policy: Omit<SecurityPolicy, 'id' | 'version' | 'lastUpdated'>
    ): Promise<SecurityPolicy> {
        return this.context.createSecurityPolicy(policy);
    }

    /**
     * Updates an existing security or data privacy policy.
     * @param policyId - The ID of the policy to update.
     * @param updates - A partial policy object with the fields to update.
     * @returns A promise that resolves to the updated policy.
     */
    public async updateSecurityPolicy(
        policyId: string,
        updates: Partial<SecurityPolicy>
    ): Promise<SecurityPolicy> {
        // The context uses a specific name for this, which we map here for consistency.
        return this.context.configureDataPrivacyPolicy(policyId, updates);
    }

    /**
     * Sets a policy's enforcement mode to 'enforce', making it active.
     * @param policyId - The ID of the policy to enforce.
     * @returns A promise that resolves when the operation is complete.
     */
    public async enforceSecurityPolicy(policyId: string): Promise<void> {
        return this.context.enforceSecurityPolicy(policyId);
    }


    // --- Audit & Compliance ---

    /**
     * Fetches audit logs based on provided filters.
     * @param filters - Optional filters for querying logs (e.g., by actor, action, date range).
     * @returns A promise that resolves to an array of audit log entries.
     */
    public async fetchAuditLogs(
        filters?: AuditLogFilters
    ): Promise<AuditLogEntry[]> {
        return this.context.getAuditLogs(filters);
    }

    /**
     * Runs a compliance assessment against a specific regulatory standard.
     * @param standard - The compliance standard to assess against (e.g., GDPR, HIPAA).
     * @returns A promise that resolves to a compliance report object.
     */
    public async runComplianceAssessment(
        standard: ComplianceStandard
    ): Promise<ComplianceReport> {
        return this.context.assessCompliance(standard);
    }


    // --- Ethical Governance & Review ---

    /**
     * Updates an ethical guideline's description, implementation measures, or risk assessment.
     * @param guidelineId - The ID of the guideline to update.
     * @param updates - A partial guideline object with the fields to update.
     * @returns A promise that resolves to the updated ethical guideline.
     */
    public async updateEthicalGuideline(
        guidelineId: string,
        updates: Partial<EthicalGuideline>
    ): Promise<EthicalGuideline> {
        return this.context.updateEthicalGuideline(guidelineId, updates);
    }

    /**
     * Fetches the current overall ethics compliance score for the system.
     * @returns A promise that resolves to the compliance score (0-100).
     */
    public async fetchEthicsComplianceScore(): Promise<number> {
        return this.context.getEthicsComplianceScore();
    }

    /**
     * Initiates a new ethical review for a feature, model, or agent.
     * @param featureId - The identifier of the feature/model under review.
     * @param description - A description of what is being reviewed and why.
     * @param requestedBy - The ID of the user or agent requesting the review.
     * @returns A promise that resolves to an object containing the new review ID and its initial status.
     */
    public async startEthicalReview(
        featureId: string,
        description: string,
        requestedBy: string
    ): Promise<{ reviewId: string; status: 'pending' }> {
        return this.context.initiateEthicalReview(featureId, description, requestedBy);
    }

    /**
     * Resolves an existing ethical review with a final decision and justification.
     * @param reviewId - The ID of the review to resolve.
     * @param decision - The outcome of the review ('approved', 'rejected', or 'mitigated').
     * @param details - A summary of the reasoning for the decision.
     * @returns A promise that resolves when the review is updated.
     */
    public async completeEthicalReview(
        reviewId: string,
        decision: 'approved' | 'rejected' | 'mitigated',
        details: string
    ): Promise<void> {
        return this.context.resolveEthicalReview(reviewId, decision, details);
    }


    // --- Model Governance (Bias, Fairness, Explainability) ---

    /**
     * Runs a bias detection scan on a given model and dataset.
     * @param modelId - The ID of the model to test.
     * @param datasetId - The ID of the dataset to use for testing.
     * @param fairnessMetrics - Optional array of specific fairness metrics to calculate.
     * @returns A promise that resolves to a bias detection report.
     */
    public async runBiasDetection(
        modelId: string,
        datasetId: string,
        fairnessMetrics?: string[]
    ): Promise<BiasReport> {
        return this.context.detectBiasInModel(modelId, datasetId, fairnessMetrics);
    }

    /**
     * Evaluates the fairness impact of a feature or system, independent of a single model.
     * @param featureId - The identifier for the feature being evaluated.
     * @param datasetId - The ID of the dataset to use for evaluation.
     * @returns A promise that resolves to a fairness impact report.
     */
    public async evaluateFairness(
        featureId: string,
        datasetId: string
    ): Promise<BiasReport> {
        return this.context.evaluateFairnessImpact(featureId, datasetId);
    }

    /**
     * Generates an explainability (XAI) report for a model's prediction.
     * This helps understand why a model made a particular decision.
     * @param modelId - The ID of the model to explain.
     * @param inputData - The input data that led to the prediction.
     * @param targetOutput - The prediction or output that needs explanation.
     * @returns A promise that resolves to an explainability report.
     */
    public async generateXAIReport(
        modelId: string,
        inputData: any,
        targetOutput: any
    ): Promise<ExplainabilityReport> {
        return this.context.generateExplainabilityReport(modelId, inputData, targetOutput);
    }
}

/**
 * Factory function to create an instance of the GovernanceService.
 * This is useful for dependency injection, context-based instantiation, and testing.
 *
 * @param context - The AIContext instance to be used by the service.
 * @returns A new instance of GovernanceService.
 */
export const createGovernanceService = (context: IAIContext): GovernanceService => {
    return new GovernanceService(context);
};
```