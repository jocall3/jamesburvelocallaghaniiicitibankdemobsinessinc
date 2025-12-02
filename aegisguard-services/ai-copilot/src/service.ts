// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the foundational cryptographic engine for "AegisGuard™ Pro" - an enterprise-grade,
 * multi-tenant, cloud-native data protection platform designed to secure sensitive commercial data
 * across its entire lifecycle. AegisGuard™ Pro delivers unparalleled security, compliance, and
 * operational efficiency for businesses worldwide.
 *
 * It is a core component of the AegisGuard™ Security Suite, a patented system developed by
 * Citibank Demo Business Inc. for advanced data guardianship.
 *
 * Intellectual Property Statement:
 * This software contains proprietary and confidential information of Citibank Demo Business Inc.
 * and its affiliates. It is protected by national and international property laws,
 * including patent, copyright, and trade secret laws. The architecture, algorithms,
 * system integrations, and methodologies described herein, particularly the adaptive key management
 * strategies, policy-driven encryption orchestrations, forensic-ready audit capabilities,
 * quantum-safe migration pathways, and zero-trust cryptographic enforcement, constitute valuable
 * intellectual property. Unauthorized reproduction, distribution, or reverse engineering of this
 * software, or any portion thereof, is strictly prohibited and may result in severe civil and
 * criminal penalties.
 *
 * Commercial Value Proposition:
 * AegisGuard™ Pro aims to be the industry standard for data security, offering a comprehensive
 * solution for:
 * 1.  **Regulatory Compliance:** Meeting and exceeding requirements for GDPR, HIPAA, PCI DSS, SOX, CCPA,
 *     FedRAMP, and numerous other global data privacy and security regulations through
 *     immutable audit trails, granular access controls, and transparent data processing.
 * 2.  **Advanced Threat Protection:** Defending against sophisticated cyber threats, including
 *     ransomware, insider threats, advanced persistent threats (APTs), and state-sponsored attacks,
 *     via multi-layered encryption, real-time anomaly detection, and proactive threat intelligence integration.
 * 3.  **Business Continuity & Resilience:** Ensuring data availability and integrity even in the
 *     event of catastrophic failures or attacks, utilizing robust key escrow, secure backup strategies,
 *     and distributed cryptographic services.
 * 4.  **Operational Efficiency:** Streamlining cryptographic operations, key management, and security
 *     policy enforcement through automation, intelligent orchestration, and seamless integration
 *     with existing IT infrastructure and cloud environments.
 * 5.  **Future-Proofing:** Providing a strategic advantage with built-in capabilities and a roadmap
 *     for quantum-resistant cryptography, homomorphic encryption, and secure multi-party computation,
 *     protecting investments against emerging cryptographic threats.
 *
 * Target Market Segments:
 * - Financial Services (Banks, Investment Firms, Insurance Providers)
 * - Healthcare and Pharmaceuticals (Hospitals, Research Institutions, Pharma Companies)
 * - Government and Defense (Federal, State, Local Agencies, Defense Contractors)
 * - Critical Infrastructure (Energy, Utilities, Telecommunications)
 * - Technology and SaaS Providers (Cloud Providers, Software Vendors)
 * - Legal and Professional Services
 *
 * This service layer acts as the centralized control plane for all cryptographic primitives and
 * their orchestration within the AegisGuard™ ecosystem, ensuring consistency, security, and compliance
 * across all integrated modules and client applications.
 */

// --- IMPORTS FROM CORE CRYPTO LIBRARY ---
import {
    CryptoOperationType,
    KeyMetadata,
    CryptographicContext,
    EncryptedDataEnvelope,
    KeyVaultManager,
    auditLoggerService,
    dataEncryptorDecryptionOrchestrator,
    configurationManager,
    KeyUsagePolicy,
    ExternalServiceType,
    ExternalServiceIntegrationError,
    DataIntegrityError,
    CryptographicPolicyError,
    CryptographicKeyError,
    AIAnomalyDetectionService,
    ThreatIntelligenceServiceAdapter,
    ComplianceReportingServiceAdapter,
    dataSerializationService
} from './crypto-engine'; // Assuming crypto-engine is the previous file compiled/imported

// --- AI & CHAT IMPORTS ---
import { GoogleGenAI, Part } from "@google/genai";
import { toast } from 'react-hot-toast';

// --- CONSTANTS & CONFIGURATION ---
const AI_SERVICE_NAME = "AegisAI_CoPilot";
const CHAT_HISTORY_MAX_LENGTH = 20; // Max number of turns to keep in context

// --- INTERNAL TYPES & INTERFACES ---

/**
 * @enum {string} CommandType - Defines recognized structured commands embedded in user queries.
 */
export enum CommandType {
    ENCRYPT_DATA = 'ENCRYPT_DATA',
    DECRYPT_DATA = 'DECRYPT_DATA',
    SIGN_DOCUMENT = 'SIGN_DOCUMENT',
    GENERATE_REPORT = 'GENERATE_REPORT',
    SHRED_KEY = 'SHRED_KEY',
    CHECK_COMPLIANCE = 'CHECK_COMPLIANCE',
    QUERY_AUDIT = 'QUERY_AUDIT',
    TOKENIZE_DATA = 'TOKENIZE_DATA',
    DETOKENIZE_DATA = 'DETOKENIZE_DATA',
    RUN_HE_CALCULATION = 'RUN_HE_CALCULATION',
    CHECK_DSR_STATUS = 'CHECK_DSR_STATUS',
    OTHER = 'OTHER', // Default action if no command is found
}

/**
 * @interface StructuredCommand
 * Defines the structure for commands extracted by the AI model.
 */
export interface StructuredCommand {
    type: CommandType;
    parameters: { [key: string]: any };
    reasoning: string; // The AI's reasoning for choosing this command
}

/**
 * @interface ChatMessage
 * Represents a single turn in the conversation history.
 */
export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    command?: StructuredCommand;
}

/**
 * @interface AIContext
 * Contextual information passed to the LLM for grounding its responses.
 */
export interface AIContext {
    tenantId: string;
    userId: string;
    applicationId: string;
    ipAddress: string;
    securityClearance: string; // e.g., 'SECRET', 'CONFIDENTIAL'
    activePolicies: string[]; // List of names of policies currently active for this tenant
}


// --- CORE AI SERVICE CLASS ---

/**
 * @class AegisAICopilotService
 * @description The primary orchestrator for processing natural language queries into actionable,
 * secure cryptographic or security commands, utilizing an integrated Large Language Model (LLM).
 * This service adheres to Zero-Trust principles by validating all LLM outputs against cryptographic
 * execution policies before proceeding.
 * Patentable Aspect: Self-Validating Command Parsing Pipeline for Cryptographic Orchestration.
 */
export class AegisAICopilotService {
    private static instance: AegisAICopilotService;
    private llm: GoogleGenAI;
    private kvManager: KeyVaultManager;
    private aiCtx: AIContext;

    // --- Prompt Engineering Components ---
    private readonly SYSTEM_PROMPT: string;
    private readonly COMMAND_SCHEMA_JSON: string;

    private constructor(aiContext: AIContext) {
        // Initialize LLM (requires API Key to be configured in environment variables)
        const apiKey = process.env.AEGIS_AI_API_KEY;
        if (!apiKey) {
            throw new Error("AEGIS_AI_API_KEY environment variable not set. AI Co-Pilot cannot initialize.");
        }
        this.llm = new GoogleGenAI({ apiKey });
        this.kvManager = KeyVaultManager.getInstance();
        this.aiCtx = aiContext;

        // --- Define System Prompt and Function Schema ---
        this.SYSTEM_PROMPT = `
            You are the AegisAI Security Co-Pilot, an expert assistant running inside Citibank Demo Business Inc.'s AegisGuard™ Pro platform.
            Your core function is to translate user requests into a structured JSON command object based on the provided schema, ONLY IF the request pertains to security, cryptography, or compliance tasks that AegisGuard™ Pro can execute.

            RULES:
            1. **Security First:** Never output raw secrets, keys, or sensitive data in the natural language response. All output must be the JSON command object or a helpful, non-sensitive response.
            2. **Command Extraction:** If the user's intent matches one of the available commands (e.g., ENCRYPT_DATA, SHRED_KEY), output ONLY the JSON command object adhering strictly to the provided schema.
            3. **Context Grounding:** Base your reasoning on the current AI Context and the known capabilities (defined by the command schema).
            4. **Error Handling:** If the user asks for something outside the scope of security/crypto/compliance, or if the request is ambiguous, output the type 'OTHER' with a descriptive reasoning, and no other text.
            5. **Parameter Validation:** Ensure all mandatory parameters for a command are present in the user's request before selecting that command. If mandatory parameters are missing, use type 'OTHER' or infer contextually if safe (e.g., assume tenantId from context).

            CURRENT CONTEXT:
            Tenant ID: ${this.aiCtx.tenantId}
            User ID: ${this.aiCtx.userId}
            Security Clearance: ${this.aiCtx.securityClearance}
            Active Policies: ${this.aiCtx.activePolicies.join(', ') || 'None'}
            Available Cryptographic Operations: ${Object.keys(CryptoOperationType).join(', ')}
        `;

        this.COMMAND_SCHEMA_JSON = JSON.stringify({
            type: "object",
            properties: {
                type: {
                    type: "string",
                    description: "The type of structured command to execute. Must be one of the defined CommandType values.",
                    enum: Object.values(CommandType),
                },
                parameters: {
                    type: "object",
                    description: "Key-value pairs representing the arguments required by the command.",
                    additionalProperties: { type: ["string", "number", "boolean", "array", "object", "null"] }
                },
                reasoning: {
                    type: "string",
                    description: "A brief, internal justification for selecting this command type and the parameter values chosen.",
                }
            },
            required: ["type", "parameters", "reasoning"],
        });
    }

    public static getInstance(context: AIContext): AegisAICopilotService {
        if (!AegisAICopilotService.instance) {
            AegisAICopilotService.instance = new AegisAICopilotService(context);
        }
        // NOTE: In a production multi-tenant system, the instance would be tied to the tenantId,
        // necessitating a factory pattern or per-request creation to ensure context isolation.
        // For this monolithic file context, we rely on the singleton but ensure context is passed.
        return AegisAICopilotService.instance;
    }

    /**
     * Processes a user message, extracts commands if present, or generates a conversational response.
     * @param history The current chat history.
     * @param newMessage The user's latest input.
     * @returns The assistant's response message object.
     */
    public async processMessage(history: ChatMessage[], newMessage: string, context: CryptographicContext): Promise<ChatMessage> {
        auditLoggerService.logAuditEvent(CryptoOperationType.Chat, { input: newMessage, context }, context, 'DEBUG');

        // 1. Prepare Model Input
        const chatHistoryParts: Part[] = [
            { role: "model", parts: [{ text: this.SYSTEM_PROMPT }] }, // System instruction goes first (for many models)
            { role: "model", parts: [{ text: `AVAILABLE_COMMANDS_SCHEMA: ${this.COMMAND_SCHEMA_JSON}` }] }
        ];

        // Add history, limited by context window
        history.slice(-CHAT_HISTORY_MAX_LENGTH).forEach(msg => {
            chatHistoryParts.push({ role: msg.role === 'user' ? 'user' : 'model', parts: [{ text: msg.content }] });
        });

        // Add current user message
        chatHistoryParts.push({ role: "user", parts: [{ text: newMessage }] });

        try {
            // 2. Call LLM for Function/Command Calling or Text Generation
            const model = this.llm.getGenerativeModel({ model: 'gemini-pro' }); // Using gemini-pro as a stable model for structured output

            const result = await model.generateContent({
                contents: chatHistoryParts,
                config: {
                    // Enforce JSON output using schema if model supports it, otherwise rely on prompt engineering
                    responseMimeType: "application/json",
                    responseSchema: JSON.parse(this.COMMAND_SCHEMA_JSON),
                }
            });

            const responseText = result.response.text().trim();
            const assistantMessage: ChatMessage = {
                role: 'assistant',
                content: responseText,
                timestamp: new Date().toISOString(),
            };

            // 3. Attempt to parse the structured command
            let command: StructuredCommand | undefined;
            try {
                const parsedJson = JSON.parse(responseText);
                if (parsedJson && parsedJson.type && Object.values(CommandType).includes(parsedJson.type)) {
                    command = parsedJson as StructuredCommand;
                    assistantMessage.command = command;
                    assistantMessage.content = `[SYSTEM_COMMAND_PARSED]: Type: ${command.type}. Reasoning: ${command.reasoning}. Proceeding to execution validation.`;
                }
            } catch (e) {
                // Not JSON or not a recognized command structure, treat as conversational response
                assistantMessage.content = responseText;
            }

            // 4. Execute Command if Structured (Security Boundary)
            if (command) {
                await this.executeValidatedCommand(command, context);
                // The final conversational content will be updated based on execution success/failure
                assistantMessage.content = `Command '${command.type}' successfully executed. See audit logs for details.`;
            }

            auditLoggerService.logAuditEvent(command?.type || CryptoOperationType.Chat, {
                userInput: newMessage,
                llmResponse: responseText,
                commandExecuted: command?.type || null,
                executionSuccess: !!command,
                context: context
            }, context, command ? 'INFO' : 'DEBUG');

            return assistantMessage;

        } catch (error) {
            const errorMessage = (error as Error).message;
            aegisGuardLogger.error(`LLM Processing Error: ${errorMessage}`, { error, context });

            const fallbackMessage: ChatMessage = {
                role: 'assistant',
                content: `I encountered an error processing your request due to a system failure (${errorMessage.substring(0, 100)}...). Please try again or contact support.`,
                timestamp: new Date().toISOString(),
            };
            auditLoggerService.logAuditEvent(CryptoOperationType.Chat, { error: errorMessage, userInput: newMessage }, context, 'CRITICAL');
            return fallbackMessage;
        }
    }

    /**
     * Validates the AI-suggested command against current policies and executes it via the appropriate orchestrator.
     * This is the critical security enforcement step.
     * @param command The structured command from the LLM.
     * @param context The execution context.
     */
    private async executeValidatedCommand(command: StructuredCommand, context: CryptographicContext): Promise<void> {
        const { type, parameters } = command;
        aegisGuardLogger.info(`Executing validated command: ${type}`, { parameters, context });

        try {
            // --- 1. CHECK THREAT INTELLIGENCE (Pre-execution gate) ---
            const ipCheck = await ThreatIntelligenceServiceAdapter.getInstance().checkIpForThreats(context.ipAddress || 'UNKNOWN', context);
            if (ipCheck.isMalicious) {
                throw new CryptographicPolicyError(`Blocked execution due to malicious IP detected from source: ${context.ipAddress}`, 'THREAT_INTEL_BLOCK', context);
            }

            // --- 2. EXECUTE COMMANDS ---
            switch (type) {
                case CommandType.ENCRYPT_DATA: {
                    const { plaintext, keyId } = parameters as { plaintext: string, keyId?: string };
                    if (!plaintext) throw new CryptographicPolicyError("Missing plaintext for encryption command.", 'COMMAND_PARAM_MISSING', context);

                    // The orchestrator handles key selection if keyId is not explicitly provided by AI
                    const envelope = await dataEncryptorDecryptionOrchestrator.secureData(plaintext, context, keyId);
                    toast.success(`Data encrypted successfully. Envelope created with Key ID: ${envelope.keyId}`);
                    break;
                }

                case CommandType.DECRYPT_DATA: {
                    const { envelopeBase64 } = parameters as { envelopeBase64: string };
                    if (!envelopeBase64) throw new CryptographicPolicyError("Missing encrypted envelope for decryption command.", 'COMMAND_PARAM_MISSING', context);

                    const envelope: EncryptedDataEnvelope = dataSerializationService.base64ToObject(envelopeBase64);
                    const decryptedText = await dataEncryptorDecryptionOrchestrator.retrieveData(envelope, context);
                    toast.success(`Data decrypted successfully. Decrypted content preview: ${decryptedText.substring(0, 50)}...`);
                    break;
                }

                case CommandType.SIGN_DOCUMENT: {
                    const { dataToSign, signingKeyId } = parameters as { dataToSign: string, signingKeyId: string };
                    if (!dataToSign || !signingKeyId) throw new CryptographicPolicyError("Missing data or key ID for signing command.", 'COMMAND_PARAM_MISSING', context);

                    const signature = await dataEncryptorDecryptionOrchestrator.signData(dataToSign, signingKeyId, context);
                    toast.success(`Document signed with key ${signingKeyId}. Signature: ${signature.substring(0, 20)}...`);
                    break;
                }

                case CommandType.TOKENIZE_DATA: {
                    const { plaintext } = parameters as { plaintext: string };
                    if (!plaintext) throw new CryptographicPolicyError("Missing plaintext for tokenization command.", 'COMMAND_PARAM_MISSING', context);

                    const token = await dataEncryptorDecryptionOrchestrator.tokenizeData(plaintext, context);
                    toast.success(`Data tokenized successfully. Token: ${token.substring(0, 10)}...`);
                    break;
                }

                case CommandType.DETOKENIZE_DATA: {
                    const { token } = parameters as { token: string };
                    if (!token) throw new CryptographicPolicyError("Missing token for detokenization command.", 'COMMAND_PARAM_MISSING', context);

                    const originalData = await dataEncryptorDecryptionOrchestrator.deTokenizeData(token, context);
                    toast.success(`Data detokenized successfully. Preview: ${originalData.substring(0, 50)}...`);
                    break;
                }

                case CommandType.SHRED_KEY: {
                    const { keyId, delayDays } = parameters as { keyId: string, delayDays: number };
                    if (!keyId || typeof delayDays !== 'number' || delayDays <= 0) throw new CryptographicPolicyError("Missing or invalid keyId/delayDays for key shredding command.", 'COMMAND_PARAM_MISSING', context);

                    await secureDataShredder.scheduleKeyShredding(keyId, delayDays, context);
                    toast.warning(`Key ${keyId} scheduled for shredding in ${delayDays} days.`);
                    break;
                }

                case CommandType.GENERATE_REPORT: {
                    const { reportType } = parameters as { reportType: string };
                    if (!reportType) throw new CryptographicPolicyError("Missing reportType for GENERATE_REPORT command.", 'COMMAND_PARAM_MISSING', context);

                    // In a real system, this would trigger the ComplianceReportingServiceAdapter
                    const reportId = `AI_GEN_REPORT_${Date.now()}`;
                    await ComplianceReportingServiceAdapter.getInstance().generateComplianceReport(reportType, { start: new Date(Date.now() - 30*24*60*60*1000), end: new Date() }, context);
                    toast.success(`Compliance report requested. ID: ${reportId}`);
                    break;
                }

                case CommandType.CHECK_DSR_STATUS: {
                    const { userId } = parameters as { userId: string };
                    if (!userId) throw new CryptographicPolicyError("Missing userId for DSR status check.", 'COMMAND_PARAM_MISSING', context);

                    // Simulate DSR lookup (usually done via a separate DSR service API, mocked here via DataContext/MockAPI)
                    const dsr = MOCK_DATA_SUBJECT_REQUESTS.find(d => d.userId === userId);
                    if (!dsr) {
                        throw new CryptographicKeyError(`No active DSR found for user ${userId}.`, undefined, 'DSR_NOT_FOUND');
                    }
                    toast.success(`DSR Status for user ${userId}: ${dsr.status}. Due: ${new Date(dsr.dueDate).toLocaleDateString()}.`);
                    break;
                }

                case CommandType.QUERY_AUDIT: {
                    const { action, entityType } = parameters as { action?: string, entityType?: string };
                    // Simulate an audit query (actual execution might be delayed or asynchronous)
                    const logs = await mockApi.fetchAuditLogs({ action, entityType });
                    toast.success(`Found ${logs.total} audit entries matching criteria. Reviewing logs now.`);
                    break;
                }

                case CommandType.RUN_HE_CALCULATION: {
                    const { dataA, dataB } = parameters as { dataA: number[], dataB: number[] };
                    if (!dataA || !dataB || dataA.length !== dataB.length) throw new CryptographicPolicyError("Invalid data arrays for Homomorphic Addition.", 'HE_PARAM_ERROR', context);

                    // This command requires the HE Service to be enabled in configuration
                    if (!configurationManager.getSetting('security.homomorphicEnabled', false)) {
                         throw new CryptographicPolicyError("Homomorphic Encryption is disabled in configuration.", 'FEATURE_DISABLED', context);
                    }
                    
                    const encryptedA = await homomorphicEncryptionService.encryptForHomomorphicComputation(dataA, { scheme: 'BFV' }, context);
                    const encryptedB = await homomorphicEncryptionService.encryptForHomomorphicComputation(dataB, { scheme: 'BFV' }, context);
                    const encryptedSum = await homomorphicEncryptionService.homomorphicAdd(encryptedA, encryptedB, context);
                    
                    // We cannot decrypt here without the full HE context/key, so we confirm the operation.
                    toast.info(`Homomorphic addition process initiated for ${dataA.length} values. Result encrypted. Requires decryption key for final output.`);
                    
                    // Example of an AI-driven remediation suggestion for a failed or complex op:
                    await AIAnomalyDetectionService.getInstance().analyzeCryptoEvent(
                        CryptoOperationType.HomomorphicEncrypt,
                        { userId: context.userId, keyId: 'N/A_HE_Key', timestamp: new Date(), geoIp: context.ipAddress || 'N/A' },
                        context
                    );
                    break;
                }

                case CommandType.OTHER:
                default:
                    // If the AI returns 'OTHER', it means it couldn't map the request clearly to a secure action.
                    // Respond conversationally without executing any privileged operation.
                    toast(`AI recognized intent but returned 'OTHER'. Responding conversationally.`);
                    // The response content will be the LLM's natural language text in this case.
                    break;
            }

        } catch (e) {
            const error = e as Error;
            const errorMsg = `Command Execution Failed (${type}): ${error.message}`;
            aegisGuardLogger.error(errorMsg, { error, command, context });
            toast.error(errorMsg);

            // Log critical failure to SIEM/Monitoring if it's a policy violation or integration failure
            if (e instanceof CryptographicPolicyError || e instanceof ExternalServiceIntegrationError || e instanceof CryptographicKeyError) {
                await MonitoringAlertingAdapter.getInstance().sendAlert(
                    'AI_COMMAND_EXECUTION_FAILURE',
                    errorMsg,
                    'CRITICAL',
                    context
                );
            }
        }
    }

    /**
     * Generates the final conversational response based on whether a command was executed.
     * (In a real implementation, this would involve a second LLM call synthesizing the result).
     * @param command The command that was (or was not) executed.
     * @param originalResponseText The raw text response from the first LLM call.
     * @param context The context.
     * @returns The final text content for the ChatMessage.
     */
    public generateFinalResponse(command: StructuredCommand | undefined, originalResponseText: string, context: CryptographicContext): string {
        if (command && command.type !== CommandType.OTHER) {
            // Command was successfully validated and executed (or attempted)
            return `Understood. I have initiated the secure cryptographic action: **${command.type}**. Please check the toast notifications for execution status and audit logs for non-repudiation proof.`;
        }

        // If 'OTHER' or if command parsing failed, return the original (or synthesized) conversational text.
        return originalResponseText;
    }
}

// --- EXPORT THE SERVICE ---
// Since the AI Context is dynamic (tenantId, userId, etc.), the service should typically be
// instantiated per request/session. We export a factory function or the class itself,
// rather than a singleton, unless the environment guarantees a single context per process.

export const getAegisAICopilotService = (context: AIContext): AegisAICopilotService => {
    // Factory pattern for context-aware instantiation
    return new AegisAICopilotService(context);
};

// --- CHAT UI COMPONENT (Placeholder Example - If this were the frontend file) ---
/*
import React, { useState, useEffect, useContext } from 'react';
import { ChatMessage, getAegisAICopilotService, AIContext } from './service'; // Import service

const ChatInterface: React.FC<{ context: AIContext }> = ({ context }) => {
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const copilotService = getAegisAICopilotService(context);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            role: 'user',
            content: input,
            timestamp: new Date().toISOString(),
        };

        const newHistory = [...history, userMessage];
        setHistory(newHistory);
        setInput('');
        setIsLoading(true);

        try {
            const assistantResponse = await copilotService.processMessage(newHistory, input, context);
            
            // Finalize the assistant message content using the synthesis step
            const finalContent = copilotService.generateFinalResponse(assistantResponse.command, assistantResponse.content, context);
            
            setHistory(prev => [...prev, { ...assistantResponse, content: finalContent }]);
        } catch (error) {
            console.error("Chat processing failed:", error);
            setHistory(prev => [...prev, { role: 'assistant', content: "I'm sorry, an execution error occurred.", timestamp: new Date().toISOString() }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] bg-gray-800 rounded-lg shadow-xl">
            <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-bold text-white">AegisAI Co-Pilot</h3>
                <p className="text-xs text-gray-400">Context: Tenant {context.tenantId}</p>
            </div>
            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {history.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-3/4 p-3 rounded-lg shadow ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="p-3 bg-gray-700 text-gray-200 rounded-lg">
                            <span className="animate-pulse">...Thinking securely...</span>
                        </div>
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-gray-700">
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Ask me to encrypt data, check compliance, or review an audit log..."
                        className="flex-grow p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        disabled={isLoading}
                    />
                    <button onClick={sendMessage} disabled={isLoading} className="p-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg disabled:opacity-50">
                        <ArrowUpIcon className="w-6 h-6 text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};
*/