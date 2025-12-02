import {
    IAIContext,
    KnowledgeBaseEntry,
    DataPrivacyLevel,
    AIModelType,
    ExternalSystemIntegrations
} from './aiContextTypes'; // Placeholder for context types

// =========================================================================
// 1. INGESTION SPECIFIC TYPES
// =========================================================================

export enum TransformationType {
    Filter = 'Filter',
    Normalize = 'Normalize',
    SchemaMapping = 'SchemaMapping',
    PiiMasking = 'PiiMasking',
    Tokenization = 'Tokenization',
    Embedding = 'Embedding',
    Classification = 'Classification',
    Summarization = 'Summarization',
    Deduplication = 'Deduplication'
}

export interface TransformationStep {
    type: TransformationType;
    config: Record<string, any>; // Configuration specific to the transform
    targetField?: string;
    sourceField?: string;
}

export interface IngestionPipeline {
    id: string;
    name: string;
    integrationId: string;
    sourcePath: string; // e.g., 'API/users', 'S3/docs'
    destination: 'KnowledgeBase' | 'VectorStore' | 'Hybrid';
    transformations: TransformationStep[];
    targetKBId?: string;
    targetVectorIndexId?: string;
    lastRun?: Date;
    status: 'Idle' | 'Running' | 'Error';
    securityContext: {
        enforcePrivacyLevel: DataPrivacyLevel;
        requiredAuthScopes: string[];
    };
}

export interface IngestionJob {
    jobId: string;
    pipelineId: string;
    status: 'Queued' | 'Processing' | 'Completed' | 'Failed';
    startTime: Date;
    endTime?: Date;
    durationMs?: number;
    recordsProcessed: number;
    recordsIngested: number;
    errorDetails?: string;
    triggeredBy: 'Manual' | 'Scheduled' | 'Agent';
    costEstimate?: number; // Cost related to AI processing (embeddings, classification)
}

export interface ScheduledSyncConfig {
    cronExpression: string;
    pipelineId: string;
    lastScheduledRun: Date;
    nextScheduledRun: Date;
    isEnabled: boolean;
}

// =========================================================================
// 2. MOCK SCHEDULER & CONTEXT ACCESS (External to the Service Class)
// =========================================================================

// Mock implementation for cron scheduling (using simple timer for demonstration)
const mockScheduler: Record<string, NodeJS.Timeout> = {};
const mockScheduledConfigs: Record<string, ScheduledSyncConfig> = {};

// =========================================================================
// 3. CENTRALIZED DATA INGESTION MANAGER SERVICE
// =========================================================================

/**
 * Centralized service for managing external data integrations, scheduling sync jobs,
 * and executing complex data ingestion pipelines involving transformations, classification,
 * and embedding generation.
 */
export class DataIngestionManager {
    private pipelines: IngestionPipeline[] = [];
    private jobs: IngestionJob[] = [];
    private context: IAIContext;
    private log: (level: 'info' | 'error' | 'warn', message: string, data?: any) => void;

    constructor(context: IAIContext) {
        this.context = context;
        // Simple logging facade utilizing AIContext's publishEvent
        this.log = (level, message, data) => {
            console.log(`[DIM][${level.toUpperCase()}] ${message}`, data);
            this.context.publishAIEvent(`ingestion_${level}`, { message, data });
        };
        this.loadInitialData();
    }

    private loadInitialData() {
        // Mock loading previous pipeline definitions
        this.pipelines = [
            {
                id: 'pipe-doc-sync-1',
                name: 'S3 Document Ingestion',
                integrationId: 'ext-sys-1', // Mock ID
                sourcePath: 'S3/customer_docs',
                destination: 'Hybrid',
                transformations: [
                    { type: TransformationType.Summarization, config: { length: 'short' } },
                    { type: TransformationType.Classification, config: { categories: ['Policy', 'Technical'] }, targetField: 'classification' },
                    { type: TransformationType.Embedding, config: { model: 'text-embedding-ada-002' }, targetField: 'content_vector' },
                ],
                targetKBId: 'kb-docs',
                targetVectorIndexId: 'vec-idx-docs',
                status: 'Idle',
                securityContext: { enforcePrivacyLevel: DataPrivacyLevel.Confidential, requiredAuthScopes: ['read:s3'] }
            },
            {
                id: 'pipe-crm-leads-2',
                name: 'CRM Lead Sync (Masked)',
                integrationId: 'ext-sys-crm-2',
                sourcePath: 'API/leads',
                destination: 'KnowledgeBase',
                transformations: [
                    { type: TransformationType.PiiMasking, config: { fields: ['email', 'phone'] } },
                    { type: TransformationType.Filter, config: { condition: 'record.status === "new"' } }
                ],
                targetKBId: 'kb-leads',
                status: 'Idle',
                securityContext: { enforcePrivacyLevel: DataPrivacyLevel.Private, requiredAuthScopes: ['read:crm'] }
            }
        ];
    }

    // --- Integration Management ---

    /**
     * Adds a new external system for integration and data sourcing.
     */
    public async addIntegration(systemName: string, config: Record<string, any>, capabilities: string[]): Promise<ExternalSystemIntegrations> {
        try {
            const integration = await this.context.integrateExternalSystem(systemName, config, capabilities);
            this.log('info', `Successfully added new integration: ${systemName}`, { id: integration.id });
            return integration;
        } catch (error) {
            this.log('error', `Failed to add integration ${systemName}`, error);
            throw error;
        }
    }

    /**
     * Attempts to manually sync data from a registered external system (API call wrapper).
     */
    public async runManualSync(integrationId: string, syncConfig?: Record<string, any>) {
        try {
            const result = await this.context.syncWithExternalDataSource(integrationId, syncConfig || {});
            this.log('info', `Manual sync triggered for ${integrationId}. Status: ${result.status}`, result);
            return result;
        } catch (error) {
            this.log('error', `Manual sync failed for ${integrationId}`, error);
            throw error;
        }
    }

    // --- Pipeline Management ---

    public getPipelines(): IngestionPipeline[] {
        return this.pipelines;
    }

    public getPipelineById(pipelineId: string): IngestionPipeline | undefined {
        return this.pipelines.find(p => p.id === pipelineId);
    }

    public createPipeline(pipeline: Omit<IngestionPipeline, 'id' | 'status'>): IngestionPipeline {
        const newPipeline: IngestionPipeline = {
            ...pipeline,
            id: `pipe-${Date.now()}`,
            status: 'Idle'
        };
        this.pipelines.push(newPipeline);
        this.log('info', `Created new ingestion pipeline: ${newPipeline.name}`, { id: newPipeline.id });
        return newPipeline;
    }

    public updatePipeline(pipelineId: string, updates: Partial<IngestionPipeline>): IngestionPipeline | undefined {
        const index = this.pipelines.findIndex(p => p.id === pipelineId);
        if (index === -1) {
            this.log('error', `Pipeline ${pipelineId} not found for update.`);
            return undefined;
        }
        this.pipelines[index] = { ...this.pipelines[index], ...updates };
        this.log('info', `Updated ingestion pipeline: ${pipelineId}`);
        return this.pipelines[index];
    }

    // --- Scheduling ---

    /**
     * Schedules a pipeline to run based on a cron expression.
     * NOTE: Actual cron parsing/handling is mocked here with a simple interval.
     */
    public schedulePipeline(pipelineId: string, cronExpression: string): ScheduledSyncConfig {
        const pipeline = this.getPipelineById(pipelineId);
        if (!pipeline) throw new Error(`Pipeline ${pipelineId} not found.`);

        if (mockScheduler[pipelineId]) {
            clearInterval(mockScheduler[pipelineId]);
        }

        const runIntervalMs = 60000; // Run every 60 seconds (Mock)
        
        const now = new Date();
        const nextRun = new Date(now.getTime() + runIntervalMs);

        const config: ScheduledSyncConfig = {
            cronExpression,
            pipelineId,
            lastScheduledRun: new Date(0),
            nextScheduledRun: nextRun,
            isEnabled: true
        };

        mockScheduledConfigs[pipelineId] = config;

        mockScheduler[pipelineId] = setInterval(() => {
            this.log('info', `[SCHEDULER] Running scheduled job for pipeline: ${pipelineId}`);
            this.executePipeline(pipelineId, 'Scheduled');

            const nextNextRun = new Date(Date.now() + runIntervalMs);
            mockScheduledConfigs[pipelineId] = {
                ...mockScheduledConfigs[pipelineId],
                lastScheduledRun: new Date(),
                nextScheduledRun: nextNextRun
            };
        }, runIntervalMs) as any as NodeJS.Timeout;

        this.log('info', `Pipeline ${pipelineId} scheduled to run via cron expression: ${cronExpression}`);
        return config;
    }

    public getScheduledConfig(pipelineId: string): ScheduledSyncConfig | undefined {
        return mockScheduledConfigs[pipelineId];
    }

    public disableScheduling(pipelineId: string): boolean {
        if (mockScheduler[pipelineId]) {
            clearInterval(mockScheduler[pipelineId]);
            delete mockScheduler[pipelineId];
            if (mockScheduledConfigs[pipelineId]) {
                mockScheduledConfigs[pipelineId].isEnabled = false;
            }
            this.log('warn', `Scheduling disabled for pipeline ${pipelineId}`);
            return true;
        }
        return false;
    }

    // --- Ingestion Execution ---

    /**
     * Executes a full ingestion pipeline: Fetch -> Transform -> Ingest.
     */
    public async executePipeline(pipelineId: string, triggeredBy: IngestionJob['triggeredBy'] = 'Manual'): Promise<IngestionJob> {
        const pipeline = this.getPipelineById(pipelineId);
        if (!pipeline) {
            const errorMsg = `Pipeline ${pipelineId} not found.`;
            this.log('error', errorMsg);
            throw new Error(errorMsg);
        }

        const jobId = `job-${Date.now()}`;
        const startTime = new Date();
        const newJob: IngestionJob = { jobId, pipelineId, status: 'Processing', startTime, recordsProcessed: 0, recordsIngested: 0, triggeredBy };

        this.jobs.push(newJob);
        this.updatePipeline(pipelineId, { status: 'Running' });
        this.log('info', `Starting ingestion job ${jobId} for pipeline ${pipelineId}`, { triggeredBy });

        try {
            // 1. Fetch Data (Mock)
            // Simulating API call latency
            await new Promise(resolve => setTimeout(resolve, 300));
            const mockRawData = this.mockFetchData(pipeline.integrationId, pipeline.sourcePath);
            newJob.recordsProcessed = mockRawData.length;
            this.log('info', `Fetched ${mockRawData.length} records from source.`, { integration: pipeline.integrationId });

            // 2. Transform and Process Data
            const results = await this.transformAndIngestData(mockRawData, pipeline);
            newJob.recordsIngested = results.ingestedCount;

            // 3. Finalize
            newJob.status = 'Completed';
            newJob.endTime = new Date();
            newJob.durationMs = newJob.endTime.getTime() - startTime.getTime();
            newJob.costEstimate = results.totalCost;
            this.log('info', `Job ${jobId} completed successfully. Ingested ${newJob.recordsIngested} records.`, { results });

        } catch (error: any) {
            newJob.status = 'Failed';
            newJob.endTime = new Date();
            newJob.durationMs = newJob.endTime.getTime() - startTime.getTime();
            newJob.errorDetails = error.message;
            this.log('error', `Job ${jobId} failed: ${error.message}`, error);
            // Re-throw if the caller needs to handle the failure (e.g., UI notification)
            throw error;
        } finally {
            this.updatePipeline(pipelineId, { status: 'Idle', lastRun: newJob.endTime });
            // Update the job list (using map for safety)
            this.jobs = this.jobs.map(j => j.jobId === jobId ? newJob : j);
        }
        return newJob;
    }

    // --- Private Data Flow & Transformation Logic ---

    private mockFetchData(integrationId: string, sourcePath: string): Record<string, any>[] {
        // Simulate fetching structured documents/records
        const count = Math.floor(Math.random() * 5) + 5; // 5 to 10 records
        return Array.from({ length: count }).map((_, i) => ({
            id: `${integrationId}-${sourcePath}-${i}-${Date.now()}`,
            title: `Document Title ${i}`,
            content: `This is the detailed content for document ${i}. It discusses security, compliance, and user data. This is potentially highly sensitive information.`,
            email: `user${i}@example.com`,
            phone: `555-010${i}`,
            status: i % 2 === 0 ? 'new' : 'old',
            metadata: {
                source: integrationId,
                path: sourcePath,
                created: new Date(),
                author: `user-${i}`,
                tags: ['external-sync', 'document']
            }
        }));
    }

    private async transformAndIngestData(
        rawData: Record<string, any>[],
        pipeline: IngestionPipeline
    ): Promise<{ ingestedCount: number; totalCost: number }> {
        let totalCost = 0;
        let ingestedCount = 0;

        for (const record of rawData) {
            let processedContent = record.content;
            let embeddings: number[] | undefined = undefined;
            let classification: string[] = record.metadata.classification || [];
            let currentRecord = { ...record }; // Copy to allow masking/transformation on fields

            // 0. Initial Sensitivity Classification (for Audit/Privacy enforcement)
            const initialPrivacyLevel = await this.context.classifyDataSensitivity(record);

            if (initialPrivacyLevel > pipeline.securityContext.enforcePrivacyLevel) {
                this.log('warn', `Record skipped due to high sensitivity (${initialPrivacyLevel}).`, { recordId: record.id });
                continue;
            }

            // Apply Transformations Sequentially
            for (const step of pipeline.transformations) {
                try {
                    // Check filter before proceeding with expensive operations
                    if (step.type === TransformationType.Filter) {
                        // NOTE: Simplified JS eval for mock demonstration; dangerous in production.
                        const context = { record: currentRecord, processedContent };
                        const conditionResult = eval(step.config.condition);
                        if (!conditionResult) {
                            this.log('info', `Record filtered out by pipeline rule.`, { recordId: record.id });
                            throw new Error('Filtered'); // Use error to break transformation for this record
                        }
                        continue;
                    }

                    switch (step.type) {
                        case TransformationType.Summarization:
                            const summaryResult = await this.context.generateText(`Summarize the following content in a ${step.config.length} format: ${processedContent}`, { modelId: 'gpt-4-turbo' });
                            processedContent = summaryResult.text;
                            totalCost += summaryResult.tokensUsed * 0.00003;
                            break;

                        case TransformationType.Classification:
                            const analysis = await this.context.analyzeImage('', `Classify this text based on categories: ${step.config.categories.join(', ')}. Text: ${processedContent}`);
                            classification = Array.from(new Set([...classification, ...analysis.labels]));
                            if (step.targetField) currentRecord[step.targetField] = classification;
                            break;

                        case TransformationType.Embedding:
                            const embeddingResult = await this.context.getEmbeddings(processedContent, { modelId: step.config.model || 'text-embedding-ada-002' });
                            embeddings = embeddingResult.embeddings;
                            totalCost += embeddingResult.tokens * 0.0000001;
                            if (step.targetField) currentRecord[step.targetField] = embeddings;
                            break;

                        case TransformationType.PiiMasking:
                            const maskedData = await this.context.anonymizeData(currentRecord, step.config.fields || [], 'mask');
                            currentRecord = maskedData; // Update the record with masked PII
                            processedContent = currentRecord.content || processedContent;
                            break;
                            
                        // Add cases for other transformations (e.g., Normalize, SchemaMapping, Deduplication logic)
                    }
                } catch (e: any) {
                    if (e.message === 'Filtered') break;
                    this.log('error', `Transformation step failed for record ${record.id} (${step.type}): ${e.message}`);
                    // Continue to next step or fail record based on configuration (here, we break)
                    break;
                }
            }

            // 4. Ingestion into Destination(s) (if not filtered/failed)
            if (currentRecord.id === record.id) { // Check if the record was processed successfully
                if (pipeline.destination === 'KnowledgeBase' || pipeline.destination === 'Hybrid') {
                    const kbEntry: Partial<KnowledgeBaseEntry> = {
                        title: currentRecord.title,
                        content: processedContent,
                        tags: [...currentRecord.metadata.tags || [], ...classification],
                        privacyLevel: initialPrivacyLevel,
                        classification: classification,
                        sourceUrl: currentRecord.metadata.path,
                        summary: processedContent.substring(0, 200) + '...'
                    };
                    await this.context.addKnowledgeBaseEntry(kbEntry);
                    ingestedCount++;
                }

                if ((pipeline.destination === 'VectorStore' || pipeline.destination === 'Hybrid') && embeddings && pipeline.targetVectorIndexId) {
                    await this.context.addVectorsToIndex(pipeline.targetVectorIndexId, [{
                        id: currentRecord.id,
                        vector: embeddings,
                        metadata: { title: currentRecord.title, privacy: initialPrivacyLevel, source: currentRecord.metadata.source }
                    }]);
                    ingestedCount++;
                }
            }
        }

        return { ingestedCount, totalCost };
    }

    // --- Monitoring and Logging ---

    public getIngestionJobs(pipelineId?: string, limit: number = 20): IngestionJob[] {
        let jobs = [...this.jobs].sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
        if (pipelineId) {
            jobs = jobs.filter(j => j.pipelineId === pipelineId);
        }
        return jobs.slice(0, limit);
    }

    /**
     * Retrieves the current health status of all data pipelines and integrations.
     */
    public async getIngestionHealthStatus(): Promise<{
        overallStatus: 'Healthy' | 'Degraded' | 'Critical';
        pipelineHealth: Record<string, { lastRunSuccess: boolean; lastRunTime: Date | undefined; errorCount: number }>;
        integrationStatus: Record<string, 'connected' | 'disconnected' | 'error'>;
        pendingJobs: number;
    }> {
        const pipelineHealth: Record<string, any> = {};
        const errorJobs = this.jobs.filter(j => j.status === 'Failed');
        const pendingJobs = this.jobs.filter(j => j.status === 'Processing' || j.status === 'Queued').length;

        for (const pipeline of this.pipelines) {
            const lastJob = this.jobs.filter(j => j.pipelineId === pipeline.id).sort((a, b) => b.startTime.getTime() - a.startTime.getTime())[0];
            pipelineHealth[pipeline.id] = {
                lastRunSuccess: lastJob ? lastJob.status === 'Completed' : true,
                lastRunTime: lastJob?.endTime,
                errorCount: errorJobs.filter(j => j.pipelineId === pipeline.id).length
            };
        }

        const integrationStatus: Record<string, string> = {};
        // Use the state data from the context
        const integrations = Object.values(this.context.state.externalSystemIntegrations);
        integrations.forEach(i => {
            integrationStatus[i.id] = i.connectionStatus;
        });

        const overallStatus = errorJobs.length > 5 || integrations.some(i => i.connectionStatus === 'error') ? 'Critical' : (errorJobs.length > 0 ? 'Degraded' : 'Healthy');

        return {
            overallStatus,
            pipelineHealth,
            integrationStatus: integrationStatus as Record<string, 'connected' | 'disconnected' | 'error'>,
            pendingJobs
        };
    }
}