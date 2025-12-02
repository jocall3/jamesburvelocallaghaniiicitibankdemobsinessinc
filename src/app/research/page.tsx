import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useReducer, useRef } from 'react';

// region: Core Types and Enums
export enum AIModelProvider {
    OpenAI = 'OpenAI',
    Anthropic = 'Anthropic',
    Google = 'Google',
    Mistral = 'Mistral',
    Local = 'Local',
    Custom = 'Custom',
    Azure = 'Azure',
    AWS = 'AWS',
    HuggingFace = 'HuggingFace',
    Groq = 'Groq',
    Cohere = 'Cohere'
}

export enum AIModelType {
    LLM = 'LLM',
    Vision = 'Vision',
    Audio = 'Audio',
    Multimodal = 'Multimodal',
    Embedding = 'Embedding',
    Recommendation = 'Recommendation',
    Predictive = 'Predictive',
    GenerativeDesign = 'GenerativeDesign',
    TimeSeries = 'TimeSeries',
    ReinforcementLearning = 'ReinforcementLearning',
    QuantumSimulated = 'QuantumSimulated', // Simulated quantum capabilities
    NeuroSymbolic = 'NeuroSymbolic', // Combines neural and symbolic AI
    Affective = 'Affective', // Emotional intelligence
    RoboticsControl = 'RoboticsControl',
    ScientificDiscovery = 'ScientificDiscovery',
    MedicalDiagnostic = 'MedicalDiagnostic',
    EnvironmentalMonitoring = 'EnvironmentalMonitoring',
    SecurityAnalysis = 'SecurityAnalysis',
    FinancialForecasting = 'FinancialForecasting'
}

export enum AgentStatus {
    Idle = 'Idle',
    Working = 'Working',
    Paused = 'Paused',
    Error = 'Error',
    Learning = 'Learning',
    Reflecting = 'Reflecting',
    Collaborating = 'Collaborating',
    AwaitingInput = 'AwaitingInput',
    Optimizing = 'Optimizing',
    Debugging = 'Debugging'
}

export enum InteractionMode {
    Text = 'Text',
    Voice = 'Voice',
    Visual = 'Visual',
    Haptic = 'Haptic',
    Gesture = 'Gesture',
    BrainComputerInterface = 'BCI', // Future-proofing for direct neural input
    AugmentedReality = 'AR',
    VirtualReality = 'VR'
}

export enum DataPrivacyLevel {
    Public = 'Public',
    Private = 'Private',
    Confidential = 'Confidential',
    HighlySensitive = 'HighlySensitive',
    Federated = 'Federated', // Data stays on device, only model updates are shared
    Encrypted = 'Encrypted'
}

export enum AILogLevel {
    Debug = 'Debug',
    Info = 'Info',
    Warn = 'Warn',
    Error = 'Error',
    Critical = 'Critical',
    Audit = 'Audit',
    Trace = 'Trace',
    Performance = 'Performance'
}

export enum EthicsPrinciple {
    Fairness = 'Fairness',
    Accountability = 'Accountability',
    Transparency = 'Transparency',
    Privacy = 'Privacy',
    Beneficence = 'Beneficence',
    NonMaleficence = 'NonMaleficence',
    Autonomy = 'Autonomy',
    Sustainability = 'Sustainability',
    HumanOversight = 'HumanOversight'
}

export enum SecurityThreatLevel {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
    Critical = 'Critical',
    Imminent = 'Imminent'
}

export enum ComplianceStandard {
    GDPR = 'GDPR',
    HIPAA = 'HIPAA',
    CCPA = 'CCPA',
    ISO27001 = 'ISO27001',
    PCI_DSS = 'PCI_DSS',
    NIST_CSF = 'NIST_CSF',
    SOC2 = 'SOC2',
    AI_ACT = 'AI_ACT' // Future AI specific regulation
}

export enum UserAuthStatus {
    Authenticated = 'Authenticated',
    Guest = 'PendingVerification',
    Locked = 'Locked',
    MultiFactorRequired = 'MultiFactorRequired',
    BiometricVerified = 'BiometricVerified'
}

export enum SkillCategory {
    Programming = 'Programming',
    DataAnalysis = 'DataAnalysis',
    Writing = 'Writing',
    Research = 'Research',
    Design = 'Design',
    Communication = 'Communication',
    ProblemSolving = 'ProblemSolving',
    DomainSpecific = 'DomainSpecific'
}
// endregion: Core Types and Enums

// region: Advanced Data Structures

export interface AIModelConfig {
    id: string;
    name: string;
    provider: AIModelProvider;
    type: AIModelType;
    version: string;
    parameters: Record<string, any>; // e.g., temperature, top_k, max_tokens, seed
    costPerToken: { input: number; output: number; currency: string };
    maxContextLength: number;
    description?: string;
    isFineTuned: boolean;
    fineTuneDetails?: {
        datasetId: string;
        epochs: number;
        trainedAt: Date;
        fineTuneMetrics: Record<string, any>;
    };
    accessPermissions: string[]; // RBAC roles
    healthStatus: 'healthy' | 'unhealthy' | 'degraded' | 'maintenance';
    lastChecked: Date;
    usageStats: { dailyAverageTokens: number; totalInvocations: number };
    latencyMs: { p50: number; p90: number; p99: number };
    availabilityZone?: string; // For distributed deployments
    tags: string[];
}

export interface AIToolDescriptor {
    id: string;
    name: string;
    description: string;
    schema: any; // JSON Schema for tool input (OpenAPI spec fragment)
    functionRef: string; // Identifier for the actual function implementation (e.g., 'searchWeb', 'executeCode', 'accessCRM')
    accessRequired: string[]; // Permissions needed to use this tool
    rateLimit?: { requests: number; perSeconds: number };
    usageCount: number;
    lastUsed: Date;
    isLocal: boolean; // Is it an internal function or external API?
    apiEndpoint?: string; // For external tools
    securityContext: { requiresMFA: boolean; auditLevel: AILogLevel };
    version: string;
    capabilities: string[]; // e.g., 'read_data', 'write_data', 'execute_external_api'
}

export interface AgentMemoryEntry {
    id: string;
    timestamp: Date;
    type: 'episodic' | 'semantic' | 'declarative' | 'procedural' | 'sensory' | 'emotional';
    content: string | object; // Text, embeddings, structured data, emotional state
    embeddingId?: string; // Reference to vector store
    associatedGoalId?: string;
    relevanceScore?: number;
    sourceAgentId?: string; // Which agent recorded this memory
    accessControl?: string[]; // Permissions for this memory
    decayFactor: number; // How quickly this memory fades, for short-term/long-term memory
    sentiment?: 'positive' | 'negative' | 'neutral';
    confidenceScore?: number;
}

export interface AgentSkill {
    id: string;
    name: string;
    description: string;
    category: SkillCategory;
    proficiency: number; // 0-100, AI's self-assessed proficiency
    requiredTools: string[]; // IDs of tools needed for this skill
    trainingDataSources: string[];
    lastPracticed: Date;
    isAutonomous: boolean; // Can the agent decide to use this skill on its own?
}

export interface AgentState {
    id: string;
    name: string;
    status: AgentStatus;
    modelConfigIds: string[]; // Which models this agent uses
    assignedTasks: { taskId: string; priority: number; status: AITask['status'] }[];
    currentGoal: string | null;
    memoryStreamIds: string[]; // References to memory components
    toolsAvailable: string[]; // IDs of tools this agent can use
    persona: {
        description: string;
        traits: Record<string, any>; // e.g., 'curiosity': 0.8, 'riskAversion': 0.3
        communicationStyle: 'formal' | 'informal' | 'empathetic' | 'analytical';
        emotionalState: Record<string, number>; // e.g., { happiness: 0.7, stress: 0.2 }
    };
    skills: AgentSkill[];
    learningProgress: number; // 0-100%
    lastActive: Date;
    collaborationPartners: string[]; // Other agents or user IDs
    version: string; // Version of agent logic/config
    resourceConsumption: { cpu: number; memory: number; network: number }; // Real-time resource usage
    selfCorrectionLoops: number; // Count of self-correction iterations
    subordinates: string[]; // For hierarchical agent systems
    supervisorId?: string;
}

export interface KnowledgeGraphNode {
    id: string;
    type: string; // e.g., 'Concept', 'Entity', 'Event', 'Person', 'Organization'
    label: string;
    properties: Record<string, any>; // JSON-LD compatible properties
    createdAt: Date;
    updatedAt: Date;
    accessControl: string[];
    sourceSystem: string;
    confidenceScore?: number;
    embeddingId?: string;
}

export interface KnowledgeGraphEdge {
    id: string;
    source: string; // Node ID
    target: string; // Node ID
    type: string; // e.g., 'IS_A', 'HAS_PROPERTY', 'RELATED_TO', 'CAUSES', 'PRECEDES'
    properties: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    confidenceScore?: number;
}

export interface KnowledgeBaseEntry {
    id: string;
    title: string;
    content: string; // Raw text or structured data (e.g., Markdown, HTML, JSON)
    tags: string[];
    embeddingId?: string; // Reference to vector store
    sourceUrl?: string;
    authorId?: string;
    createdAt: Date;
    updatedAt: Date;
    privacyLevel: DataPrivacyLevel;
    versionHistory: { version: number; contentHash: string; changedBy: string; changedAt: Date; changeSummary: string }[];
    classification: string[]; // e.g., 'Technical Document', 'Policy', 'User Guide', 'Research Paper'
    linkedGraphNodes?: string[]; // IDs of related knowledge graph nodes
    reviewStatus: 'pending' | 'approved' | 'rejected' | 'draft';
    summary?: string; // AI-generated summary
}

export interface UserProfileAIPreferences {
    preferredModels: { [type in AIModelType]?: string }; // e.g., { LLM: 'gpt-4-turbo', Vision: 'gemini-pro-vision' }
    interactionMode: InteractionMode[];
    privacySettings: Record<string, DataPrivacyLevel>; // Granular privacy controls
    ethicalBiasMitigationEnabled: boolean;
    personalizationLevel: 'none' | 'basic' | 'advanced' | 'hyper-adaptive';
    feedbackFrequency: 'never' | 'occasional' | 'frequent' | 'always';
    voiceSettings: {
        voiceId: string; // e.g., 'azure-neural-en-US