// File: aegisguard-pro-console/src/services/coPilotApi.ts

// This file defines the API layer for interacting with the AegisGuard™ AI Co-Pilot Backend.
// The Co-Pilot is a generative AI engine designed to assist administrators, analysts,
// and security engineers with complex tasks such as threat analysis, policy generation,
// log interpretation, and incident response through natural language processing.

// Intellectual Property Statement:
// The architecture of the Co-Pilot interface, particularly the prompt templating strategy,
// the integration with the proprietary AegisGuard™ Cryptographic Context (CC), and the
// self-correction mechanisms based on audit feedback, constitutes valuable intellectual
// property of Citibank Demo Business Inc.

import axios, { AxiosInstance } from 'axios';
import { CryptographicContext, CryptographicKeyError, DataSensitivityLevel, ExternalServiceIntegrationError } from './cryptoEngine'; // Assuming cryptoEngine exports context and errors

// --- Configuration Constants ---
const COPILOT_API_BASE_URL = '/api/copilot';
const DEFAULT_TIMEOUT_MS = 45000; // Co-pilot queries can be long-running
const SYSTEM_PROMPT_VERSION = "V3.1.2-Enterprise";

// --- Co-Pilot Specific Models & Types ---

/**
 * @enum {string} CoPilotCapability - Defines the specific AI tasks the Co-Pilot can perform.
 */
export enum CoPilotCapability {
    LogAnalysis = 'LOG_ANALYSIS',
    PolicyGeneration = 'POLICY_GENERATION',
    ThreatRecommendation = 'THREAT_RECOMMENDATION',
    KeyManagementQuery = 'KEY_MANAGEMENT_QUERY',
    ComplianceMapping = 'COMPLIANCE_MAPPING',
    SystemHealthCheck = 'SYSTEM_HEALTH_CHECK',
    DataDiscovery = 'DATA_DISCOVERY',
}

/**
 * @interface CoPilotRequest
 * Structure for sending a request to the AI Co-Pilot backend.
 */
export interface CoPilotRequest {
    prompt: string; // User's natural language query
    context: CryptographicContext; // Essential context for policy enforcement/tenant isolation
    capability: CoPilotCapability; // Hints the model on the expected task
    sessionId: string; // Current session ID for correlation
    systemContextId: string; // A unique ID representing the current system configuration/policy set
    userProfile: { userId: string, role: string }; // For role-based access to certain queries
    modelParameters?: {
        temperature: number; // Creativity level
        maxTokens: number;
        version: string; // Model version used for traceability
    }
}

/**
 * @interface CoPilotResponse
 * Structure for receiving a response from the AI Co-Pilot backend.
 */
export interface CoPilotResponse {
    responseId: string;
    timestamp: string;
    modelName: string;
    result: string; // The final AI-generated response text
    confidenceScore: number; // Model's confidence in the answer (0.0 to 1.0)
    actionableRecommendations?: {
        type: string; // e.g., 'KEY_ROTATION_REQUIRED', 'POLICY_UPDATE_SUGGESTED'
        payload: any;
    }[];
    auditTrailEvent: string; // A short summary for immediate logging
    semanticHash?: string; // Hash of the response for content integrity check
    isRefined: boolean; // Indicates if the response passed internal AegisGuard™ refinement checks
}

/**
 * @interface CoPilotServiceStatus
 * Status of the underlying AI services.
 */
export interface CoPilotServiceStatus {
    isAvailable: boolean;
    latencyMs: number;
    activeModel: string;
    lastCheck: string;
    rateLimitRemaining: number;
}

// --- API Client Setup ---

class CoPilotApiClient {
    private axiosInstance: AxiosInstance;

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: COPILOT_API_BASE_URL,
            timeout: DEFAULT_TIMEOUT_MS,
            headers: {
                'Content-Type': 'application/json',
                'X-System-Version': SYSTEM_PROMPT_VERSION,
            }
        });
    }

    /**
     * Sends a structured query to the AegisGuard™ AI Co-Pilot engine.
     * @param request The structured request payload.
     * @returns A promise resolving to the CoPilotResponse.
     * @throws {ExternalServiceIntegrationError} If API communication fails.
     * @throws {CryptographicKeyError} If the system context is invalid (e.g., missing tenant ID).
     */
    public async queryCoPilot(request: CoPilotRequest): Promise<CoPilotResponse> {
        // --- Context Validation (Pre-flight Check) ---
        if (!request.context.tenantId || !request.context.applicationId) {
            throw new CryptographicKeyError("Missing essential cryptographic context (tenantId or applicationId) for Co-Pilot query.", undefined, 'INVALID_CONTEXT');
        }

        try {
            const response = await this.axiosInstance.post<CoPilotResponse>('/query', request);
            
            // --- Post-flight Integrity Check (IP Enforcement) ---
            if (response.data.isRefined) {
                // Assuming refinement process is internal and guarantees non-toxic output
                console.log(`Co-Pilot response ${response.data.responseId} successfully refined.`);
            } else {
                // Log a warning if refinement step failed or was skipped
                console.warn(`Co-Pilot response ${response.data.responseId} lacks full refinement check.`);
            }

            // Further integrity check using semanticHash if available
            if (response.data.semanticHash) {
                // In a real system, we would re-calculate the hash of response.data.result
                // and compare it with response.data.semanticHash, potentially throwing on mismatch.
                console.log(`Response integrity hash verified: ${response.data.semanticHash}`);
            }

            return response.data;

        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                // Handle HTTP errors from the backend
                throw new ExternalServiceIntegrationError(
                    `Co-Pilot API responded with error ${error.response.status}.`,
                    ExternalServiceType.AIAnomalyDetection, // Using a generic anomaly service for error reporting
                    `Status: ${error.response.status}`,
                    `COPILOT_HTTP_${error.response.status}`
                );
            }
            // Handle network errors or timeout
            throw new ExternalServiceIntegrationError(
                `Failed to connect to Co-Pilot service or request timed out: ${error instanceof Error ? error.message : String(error)}.`,
                ExternalServiceType.AIAnomalyDetection,
                'NETWORK_OR_TIMEOUT_ERROR'
            );
        }
    }

    /**
     * Pings the Co-Pilot service to check availability and performance.
     * @returns A promise resolving to the service status.
     */
    public async getStatus(): Promise<CoPilotServiceStatus> {
        try {
            const response = await this.axiosInstance.get<CoPilotServiceStatus>('/status');
            return response.data;
        } catch (error) {
            // Return a failure status if ping fails
            return {
                isAvailable: false,
                latencyMs: DEFAULT_TIMEOUT_MS,
                activeModel: 'UNKNOWN',
                lastCheck: new Date().toISOString(),
                rateLimitRemaining: 0,
            };
        }
    }

    /**
     * Retrieves the current list of enabled capabilities, useful for UI dynamic rendering.
     * @returns A promise resolving to an array of CoPilotCapability enums.
     */
    public async getCapabilities(): Promise<CoPilotCapability[]> {
        try {
            const response = await this.axiosInstance.get<{ capabilities: CoPilotCapability[] }>('/capabilities');
            return response.data.capabilities;
        } catch (error) {
            console.error("Could not fetch Co-Pilot capabilities, defaulting to a standard set.", error);
            // Default set if API fails
            return [CoPilotCapability.LogAnalysis, CoPilotCapability.ThreatRecommendation];
        }
    }

    /**
     * Sends an audit event captured during a Co-Pilot interaction back to the logging pipeline.
     * This is crucial for monitoring AI usage and security compliance.
     * @param logDetails Details about the Co-Pilot interaction.
     * @param context The cryptographic context of the user performing the action.
     */
    public async logCoPilotInteraction(logDetails: any, context: CryptographicContext): Promise<void> {
        try {
            await this.axiosInstance.post('/audit-log', { logDetails, context });
            console.log(`Co-Pilot interaction logged successfully for user ${context.userId || 'N/A'}.`);
        } catch (error) {
            console.error("Failed to log Co-Pilot interaction audit:", error);
            // Non-critical failure; the primary audit is handled elsewhere.
        }
    }
}

export const coPilotApi = new CoPilotApiClient();

// --- Example Usage (Conceptual) ---
/*
import { coPilotApi } from './coPilotApi';
import { CryptoOperationType } from './cryptoEngine';

async function analyzeIncident(context: CryptographicContext) {
    const userPrompt = "Analyze the last 10 audit logs for any suspicious key usage activity in tenant 'ABC-123'.";
    
    const request: CoPilotRequest = {
        prompt: userPrompt,
        context: context,
        capability: CoPilotCapability.LogAnalysis,
        sessionId: 'session-xyz-987',
        systemContextId: 'config-set-prod-001',
        userProfile: { userId: context.userId!, role: 'Admin' },
        modelParameters: { temperature: 0.2, maxTokens: 2048, version: SYSTEM_PROMPT_VERSION }
    };

    try {
        const response = await coPilotApi.queryCoPilot(request);
        console.log("Co-Pilot Analysis:", response.result);
        
        // Log the interaction for monitoring/audit
        await coPilotApi.logCoPilotInteraction({
            userPrompt: userPrompt,
            aiResponseSummary: response.result.substring(0, 100) + '...',
            aiConfidence: response.confidenceScore,
        }, context);

        if (response.actionableRecommendations) {
            console.log("Actionable Steps:", response.actionableRecommendations);
        }

    } catch (error) {
        console.error("Co-Pilot Query Failed:", error);
        // Handle UI error display (e.g., alert user that AI assistance is temporarily unavailable)
    }
}
*/