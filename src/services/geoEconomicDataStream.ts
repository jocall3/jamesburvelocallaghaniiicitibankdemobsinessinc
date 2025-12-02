export enum GeoGraphicScope {
    Global = 'Global',
    Regional = 'Regional',
    National = 'National',
    Local = 'Local',
    Custom = 'Custom' // For polygons, etc.
}

export interface GeoCoordinates {
    latitude: number;
    longitude: number;
    elevation?: number; // Optional
    accuracy?: number; // Optional, in meters
}

export enum EconomicMetricType {
    GDP = 'GDP',
    Inflation = 'Inflation',
    UnemploymentRate = 'UnemploymentRate',
    StockIndex = 'StockIndex',
    InterestRate = 'InterestRate',
    TradeBalance = 'TradeBalance',
    ConsumerConfidence = 'ConsumerConfidence',
    HousingPriceIndex = 'HousingPriceIndex',
    EnergyPrice = 'EnergyPrice',
    CommodityPrice = 'CommodityPrice',
    PurchasingPowerParity = 'PurchasingPowerParity',
    ExchangeRate = 'ExchangeRate',
    CarbonEmissions = 'CarbonEmissions', // Socio-economic
    PopulationDensity = 'PopulationDensity',
    InternetPenetration = 'InternetPenetration',
    WealthInequality = 'WealthInequality',
    TourismArrivals = 'TourismArrivals',
    ManufacturingOutput = 'ManufacturingOutput'
}

export interface EconomicIndicator {
    metric: EconomicMetricType;
    value: number;
    unit: string; // e.g., '%', '$', 'USD/barrel'
    source: string; // e.g., 'World Bank', 'FRED', 'Custom Sensor'
    timestamp: Date;
    periodicity?: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'continuous';
}

export interface GeoEconomicDataPoint {
    id: string; // Unique ID for the data point
    location: GeoCoordinates;
    economicIndicators: EconomicIndicator[];
    timestamp: Date;
    regionIdentifier?: string; // e.g., 'US-CA', 'Europe', 'CityX'
    dataPrivacyLevel: DataPrivacyLevel;
    metadata?: Record<string, any>; // Additional context, e.g., 'event': 'natural_disaster'
}

export interface GeoEconomicDataStreamConfig {
    streamId: string;
    name: string;
    description: string;
    updateIntervalMs: number; // How often to fetch/generate new data
    geographicScope: GeoGraphicScope;
    // For Custom scope, might include a polygon definition or other complex geo-filter
    bounds?: {
        minLat: number; maxLat: number;
        minLon: number; maxLon: number;
    };
    economicMetricsToTrack: EconomicMetricType[];
    dataSources: string[]; // Mock API endpoints, internal generators, etc.
    active: boolean;
    dataRetentionHours: number; // How long to keep historical data in memory for in-memory analysis
    privacyLevel: DataPrivacyLevel;
    alertThresholds?: { metric: EconomicMetricType; operator: 'gt' | 'lt' | 'eq'; value: number; severity: 'warning' | 'critical' }[];
    processingPipeline?: {
        normalization?: boolean; // e.g., scale values
        anomalyDetection?: boolean;
        temporalAggregation?: 'average' | 'sum' | 'max' | 'min' | 'median'; // e.g., average over 1h
        aggregationIntervalMs?: number; // relevant if temporalAggregation is enabled
        spatialAggregation?: 'average' | 'sum'; // e.g., average over a grid cell
        spatialGridSizeKm?: number; // relevant if spatialAggregation is enabled
    };
    predictionConfig?: {
        enabled: boolean;
        forecastHorizonSteps?: number; // Number of future data points to predict
        predictionModelId?: string; // If using a specific AI model from AIContext
    };
}

export interface GeoEconomicStreamState {
    config: GeoEconomicDataStreamConfig;
    latestData: GeoEconomicDataPoint[]; // A short window of most recent data
    historicalData: GeoEconomicDataPoint[]; // All data retained per config.dataRetentionHours
    subscribers: ((data: GeoEconomicDataPoint[]) => void)[];
    intervalId: NodeJS.Timeout | null;
    lastProcessedTimestamp: Date;
    predictions?: { metric: EconomicMetricType; forecast: number[]; timestamp: Date; modelId: string; confidenceInterval?: number[][] }[];
    throughputKbps: number; // For AIContext.realtimeDataStreams
}

// NOTE: IAIContext, AIModelType, AILogLevel, DataPrivacyLevel must be imported from '../aiContext'
// The actual import is commented out to avoid circular dependency in this file generation context,
// but assume it exists and is correctly structured in a real project.
// import { IAIContext, AIModelType, AILogLevel, DataPrivacyLevel } from '../aiContext';

// Placeholder for IAIContext (to avoid direct circular dependency in this specific file generation)
// In a real project, this would be imported from the aiContext.ts file.
interface IAIContext {
    state: any; // Simplified for this context, assume it has realtimeDataStreams, currentUserPreferences, etc.
    publishAIEvent: (eventType: string, payload: any) => void;
    predictTimeSeries: (data: number[], forecastHorizon: number, options?: Record<string, any>) => Promise<{ prediction: number[]; confidenceInterval: number[][]; modelId: string }>;
    queueStateUpdate: (update: Partial<any>) => void; // Assume a method to update AIContext state
}
enum AIModelType { TimeSeries = 'TimeSeries', LLM = 'LLM' } // Minimal types needed for this service
enum AILogLevel { Info = 'Info', Warn = 'Warn', Error = 'Error', Critical = 'Critical' }
enum DataPrivacyLevel { Public = 'Public', Private = 'Private', Confidential = 'Confidential', HighlySensitive = 'HighlySensitive' }


// Helper for dummy data generation
let geoEconomicDataIdCounter = 0;
const generateDummyGeoEconomicDataPoint = (config: GeoEconomicDataStreamConfig, lastPoint?: GeoEconomicDataPoint): GeoEconomicDataPoint => {
    const now = new Date();
    const prevLat = lastPoint?.location.latitude || (config.bounds ? (config.bounds.minLat + config.bounds.maxLat) / 2 : 0);
    const prevLon = lastPoint?.location.longitude || (config.bounds ? (config.bounds.minLon + config.bounds.maxLon) / 2 : 0);

    // Simulate slight movement within bounds, or random if no bounds
    const latDelta = (Math.random() - 0.5) * (config.bounds ? (config.bounds.maxLat - config.bounds.minLat) * 0.005 : 0.1);
    const lonDelta = (Math.random() - 0.5) * (config.bounds ? (config.bounds.maxLon - config.bounds.minLon) * 0.005 : 0.1);

    let newLat = prevLat + latDelta;
    let newLon = prevLon + lonDelta;

    if (config.bounds) {
        newLat = Math.max(config.bounds.minLat, Math.min(config.bounds.maxLat, newLat));
        newLon = Math.max(config.bounds.minLon, Math.min(config.bounds.maxLon, newLon));
    }

    const economicIndicators: EconomicIndicator[] = config.economicMetricsToTrack.map(metric => {
        let value: number;
        let unit: string;
        // Simple random walk for values, slightly influenced by last value
        const lastValue = lastPoint?.economicIndicators.find(i => i.metric === metric)?.value || 0;

        switch (metric) {
            case EconomicMetricType.GDP:
                value = (lastValue > 0 ? lastValue : 1000) * (1 + (Math.random() - 0.5) * 0.001); // in billions
                unit = 'USD Bn';
                break;
            case EconomicMetricType.Inflation:
                value = (lastValue > 0 ? lastValue : 2) * (1 + (Math.random() - 0.5) * 0.01); // %
                unit = '%';
                break;
            case EconomicMetricType.UnemploymentRate:
                value = (lastValue > 0 ? lastValue : 3) * (1 + (Math.random() - 0.5) * 0.015); // %
                unit = '%';
                break;
            case EconomicMetricType.StockIndex:
                value = (lastValue > 0 ? lastValue : 20000) * (1 + (Math.random() - 0.5) * 0.005);
                unit = 'Points';
                break;
            case EconomicMetricType.InterestRate:
                value = (lastValue > 0 ? lastValue : 0.5) * (1 + (Math.random() - 0.5) * 0.02);
                unit = '%';
                break;
            case EconomicMetricType.HousingPriceIndex:
                value = (lastValue > 0 ? lastValue : 150) * (1 + (Math.random() - 0.5) * 0.003); // Base 100
                unit = 'Index';
                break;
            case EconomicMetricType.CarbonEmissions:
                value = (lastValue > 0 ? lastValue : 50) * (1 + (Math.random() - 0.5) * 0.002); // Tonnes
                unit = 'Tonnes';
                break;
            case EconomicMetricType.PopulationDensity:
                value = (lastValue > 0 ? lastValue : 500) * (1 + (Math.random() - 0.5) * 0.0001); // people/sq km
                unit = 'people/km²';
                break;
            case EconomicMetricType.InternetPenetration:
                value = (lastValue > 0 ? lastValue : 60) * (1 + (Math.random() - 0.5) * 0.001); // %
                unit = '%';
                break;
            case EconomicMetricType.WealthInequality:
                value = (lastValue > 0 ? lastValue : 0.3) * (1 + (Math.random() - 0.5) * 0.005); // Gini coefficient
                unit = 'Gini';
                break;
            case EconomicMetricType.TourismArrivals:
                value = (lastValue > 0 ? lastValue : 1000) * (1 + (Math.random() - 0.5) * 0.01); // Number of arrivals
                unit = 'Arrivals';
                break;
            case EconomicMetricType.ManufacturingOutput:
                value = (lastValue > 0 ? lastValue : 500) * (1 + (Math.random() - 0.5) * 0.005); // Index
                unit = 'Index';
                break;
            default:
                value = Math.random() * 100;
                unit = 'N/A';
        }
        return { metric, value: parseFloat(value.toFixed(2)), unit, source: config.dataSources[0] || 'Simulated', timestamp: now, periodicity: 'continuous' };
    });
    geoEconomicDataIdCounter++;
    return {
        id: `ge-${geoEconomicDataIdCounter}`,
        location: { latitude: parseFloat(newLat.toFixed(6)), longitude: parseFloat(newLon.toFixed(6)), elevation: Math.random() * 500 + 10, accuracy: Math.random() * 10 + 1 },
        economicIndicators,
        timestamp: now,
        regionIdentifier: config.name.split(' ')[0],
        dataPrivacyLevel: config.privacyLevel,
        metadata: { streamId: config.streamId }
    };
};

export class GeoEconomicDataStreamService {
    private aiContext: IAIContext;
    private activeStreams: Map<string, GeoEconomicStreamState> = new Map();

    constructor(aiContext: IAIContext) {
        this.aiContext = aiContext;
    }

    public async init(): Promise<void> {
        console.log("GeoEconomicDataStreamService: Initializing...");
        // Optionally, load persisted stream configurations or default streams here
        this.aiContext.publishAIEvent('geo_economic_service_initialized', { success: true });
    }

    public async startStream(config: GeoEconomicDataStreamConfig): Promise<boolean> {
        if (this.activeStreams.has(config.streamId)) {
            console.warn(`GeoEconomicDataStreamService: Stream ${config.streamId} already active.`);
            this.aiContext.publishAIEvent('geo_economic_stream_start_failed', { streamId: config.streamId, reason: 'Already active' });
            return false;
        }

        console.log(`GeoEconomicDataStreamService: Starting stream ${config.name} (${config.streamId})`);

        const streamState: GeoEconomicStreamState = {
            config,
            latestData: [],
            historicalData: [],
            subscribers: [],
            intervalId: null,
            lastProcessedTimestamp: new Date(0),
            predictions: [],
            throughputKbps: 0
        };
        this.activeStreams.set(config.streamId, streamState);

        // Register the stream with AIContext's realtimeDataStreams
        this.aiContext.queueStateUpdate({
            realtimeDataStreams: {
                ...(this.aiContext.state.realtimeDataStreams || {}),
                [config.streamId]: {
                    isActive: true,
                    lastUpdate: new Date(),
                    dataType: 'GeoEconomicDataPoint[]',
                    source: 'GeoEconomicDataStreamService',
                    throughputKbps: 0 // Will update dynamically
                }
            }
        });

        const interval = setInterval(async () => {
            await this.fetchAndProcessData(config.streamId);
        }, config.updateIntervalMs);

        streamState.intervalId = interval;

        this.aiContext.publishAIEvent('geo_economic_stream_started', { streamId: config.streamId, name: config.name });
        return true;
    }

    public async stopStream(streamId: string): Promise<boolean> {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) {
            console.warn(`GeoEconomicDataStreamService: Stream ${streamId} not found.`);
            this.aiContext.publishAIEvent('geo_economic_stream_stop_failed', { streamId, reason: 'Not found' });
            return false;
        }

        console.log(`GeoEconomicDataStreamService: Stopping stream ${streamId}`);
        if (streamState.intervalId) {
            clearInterval(streamState.intervalId);
        }
        this.activeStreams.delete(streamId);

        // Update AIContext's realtimeDataStreams status
        this.aiContext.queueStateUpdate({
            realtimeDataStreams: {
                ...(this.aiContext.state.realtimeDataStreams || {}),
                [streamId]: {
                    ...(this.aiContext.state.realtimeDataStreams?.[streamId] || {}), // Maintain other info
                    isActive: false,
                    lastUpdate: new Date()
                }
            }
        });

        this.aiContext.publishAIEvent('geo_economic_stream_stopped', { streamId });
        return true;
    }

    private async fetchAndProcessData(streamId: string): Promise<void> {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) return;

        const { config } = streamState;
        const now = new Date();
        const lastPoint = streamState.latestData[streamState.latestData.length - 1] || streamState.historicalData[streamState.historicalData.length - 1];

        try {
            // Simulate fetching raw data (can be replaced with actual API calls)
            const rawData = generateDummyGeoEconomicDataPoint(config, lastPoint);

            // Apply core processing (normalization, cleaning)
            let processedData = this.processRawData(rawData, config);

            // Apply advanced processing pipeline steps
            if (config.processingPipeline) {
                if (config.processingPipeline.anomalyDetection) {
                    const isAnomaly = this.detectAnomaly(processedData, streamState.historicalData);
                    if (isAnomaly) {
                        this.aiContext.publishAIEvent('geo_economic_anomaly_detected', { streamId, dataPoint: processedData, severity: 'warning' }, AILogLevel.Warn);
                        processedData.metadata = { ...(processedData.metadata || {}), isAnomaly: true, anomalySeverity: 'warning' };
                    }
                }
                if (config.processingPipeline.temporalAggregation && config.processingPipeline.aggregationIntervalMs) {
                    // In a real-time system, this would involve buffering data for a period
                    // and then releasing an aggregated point. For this mock, we'll just log.
                    // console.log(`GeoEconomicDataStreamService: Temporal aggregation for ${streamId}`);
                }
                if (config.processingPipeline.spatialAggregation && config.processingPipeline.spatialGridSizeKm) {
                    // Similar to temporal, but based on spatial proximity.
                    // console.log(`GeoEconomicDataStreamService: Spatial aggregation for ${streamId}`);
                }
            }

            // Update data stores
            streamState.latestData = [processedData]; // Keep only the very latest for 'latestData'
            streamState.historicalData.push(processedData);

            // Trim historical data based on retention policy
            const retentionCutoff = new Date(now.getTime() - config.dataRetentionHours * 60 * 60 * 1000);
            streamState.historicalData = streamState.historicalData.filter(dp => dp.timestamp > retentionCutoff);

            streamState.lastProcessedTimestamp = now;
            streamState.throughputKbps = 1; // Simulate small throughput per update

            // Perform prediction if configured
            if (config.predictionConfig?.enabled) {
                await this.performPrediction(streamId, config, processedData);
            }

            // Notify subscribers
            streamState.subscribers.forEach(callback => callback(streamState.latestData));

            // Update AIContext's realtimeDataStreams status
            this.aiContext.queueStateUpdate({
                realtimeDataStreams: {
                    ...(this.aiContext.state.realtimeDataStreams || {}),
                    [config.streamId]: {
                        ...(this.aiContext.state.realtimeDataStreams?.[config.streamId] || {}),
                        lastUpdate: now,
                        throughputKbps: streamState.throughputKbps
                    }
                }
            });

            this.aiContext.publishAIEvent('geo_economic_data_updated', { streamId, timestamp: now, latestPoint: processedData.id });

        } catch (error) {
            console.error(`GeoEconomicDataStreamService: Error fetching/processing data for stream ${streamId}:`, error);
            this.aiContext.publishAIEvent('geo_economic_data_processing_failed', { streamId, error: (error as Error).message }, AILogLevel.Error);
        }
    }

    private processRawData(rawData: GeoEconomicDataPoint, config: GeoEconomicDataStreamConfig): GeoEconomicDataPoint {
        // Apply normalization if enabled
        if (config.processingPipeline?.normalization) {
            return {
                ...rawData,
                economicIndicators: rawData.economicIndicators.map(indicator => ({
                    ...indicator,
                    value: parseFloat((indicator.value / 100).toFixed(4)) // Example: scale values down
                }))
            };
        }
        return rawData;
    }

    private detectAnomaly(currentPoint: GeoEconomicDataPoint, historicalData: GeoEconomicDataPoint[]): boolean {
        if (historicalData.length < 50) return false; // Need sufficient history for meaningful std dev

        const recentHistory = historicalData.slice(-100); // Look at last 100 points
        for (const currentIndicator of currentPoint.economicIndicators) {
            const historicalValues = recentHistory
                .map(dp => dp.economicIndicators.find(ind => ind.metric === currentIndicator.metric)?.value)
                .filter((v): v is number => v !== undefined);

            if (historicalValues.length < 20) continue; // Not enough history for this specific metric

            const mean = historicalValues.reduce((sum, val) => sum + val, 0) / historicalValues.length;
            const variance = historicalValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historicalValues.length;
            const stdDev = Math.sqrt(variance);

            // Using a dynamic threshold based on recent volatility or a fixed 3-sigma rule
            // For demo, a simple 3-sigma rule
            const thresholdMultiplier = 3;
            if (currentIndicator.value > mean + thresholdMultiplier * stdDev || currentIndicator.value < mean - thresholdMultiplier * stdDev) {
                return true;
            }
        }
        return false;
    }

    private async performPrediction(streamId: string, config: GeoEconomicDataStreamConfig, latestPoint: GeoEconomicDataPoint): Promise<void> {
        if (!config.predictionConfig?.enabled || !config.predictionConfig.forecastHorizonSteps) {
            return;
        }

        const horizon = config.predictionConfig.forecastHorizonSteps;
        const predictionModelId = config.predictionConfig.predictionModelId || this.aiContext.state.currentUserPreferences?.preferredModels?.[AIModelType.TimeSeries] || 'prophet-v1';

        for (const indicator of latestPoint.economicIndicators) {
            const historicalValues = this.activeStreams.get(streamId)?.historicalData
                .filter(dp => dp.timestamp >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) // Last 7 days of data for forecasting
                .map(dp => dp.economicIndicators.find(ind => ind.metric === indicator.metric)?.value)
                .filter((v): v is number => v !== undefined);

            if (!historicalValues || historicalValues.length < 50) { // Need sufficient data for a good forecast
                // console.warn(`GeoEconomicDataStreamService: Not enough historical data for ${indicator.metric} in stream ${streamId} to predict.`);
                continue;
            }

            try {
                const predictionResult = await this.aiContext.predictTimeSeries(historicalValues, horizon, { modelId: predictionModelId });
                const forecast = predictionResult.prediction;
                const confidenceInterval = predictionResult.confidenceInterval;

                const streamState = this.activeStreams.get(streamId);
                if (streamState) {
                    streamState.predictions = streamState.predictions?.filter(p => p.metric !== indicator.metric) || [];
                    streamState.predictions.push({
                        metric: indicator.metric,
                        forecast,
                        timestamp: new Date(),
                        modelId: predictionModelId,
                        confidenceInterval
                    });
                    this.aiContext.publishAIEvent('geo_economic_prediction_generated', { streamId, metric: indicator.metric, forecast: forecast.slice(0, 5) });
                }
            } catch (error) {
                console.error(`GeoEconomicDataStreamService: Failed to predict time series for ${indicator.metric} in stream ${streamId}:`, error);
                this.aiContext.publishAIEvent('geo_economic_prediction_failed', { streamId, metric: indicator.metric, error: (error as Error).message }, AILogLevel.Error);
            }
        }
    }


    public getLatestData(streamId: string, limit: number = 1): GeoEconomicDataPoint[] | undefined {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) return undefined;
        return streamState.latestData.slice(-limit);
    }

    public getHistoricalData(streamId: string, limit?: number): GeoEconomicDataPoint[] | undefined {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) return undefined;
        return limit ? streamState.historicalData.slice(-limit) : streamState.historicalData;
    }

    public getStreamPredictions(streamId: string): GeoEconomicStreamState['predictions'] | undefined {
        return this.activeStreams.get(streamId)?.predictions;
    }

    public subscribeToStream(streamId: string, callback: (data: GeoEconomicDataPoint[]) => void): () => void {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) {
            throw new Error(`GeoEconomicDataStreamService: Stream ${streamId} not found for subscription.`);
        }
        streamState.subscribers.push(callback);
        console.log(`GeoEconomicDataStreamService: Subscriber added to stream ${streamId}. Total: ${streamState.subscribers.length}`);
        this.aiContext.publishAIEvent('geo_economic_stream_subscribed', { streamId, subscriberCount: streamState.subscribers.length });

        return () => {
            if (this.activeStreams.has(streamId)) {
                const currentStreamState = this.activeStreams.get(streamId)!;
                currentStreamState.subscribers = currentStreamState.subscribers.filter(sub => sub !== callback);
                console.log(`GeoEconomicDataStreamService: Subscriber removed from stream ${streamId}. Total: ${currentStreamState.subscribers.length}`);
                this.aiContext.publishAIEvent('geo_economic_stream_unsubscribed', { streamId, subscriberCount: currentStreamState.subscribers.length });
            }
        };
    }

    public getStreamStatus(streamId?: string): Map<string, GeoEconomicStreamState> | GeoEconomicStreamState | undefined {
        if (streamId) {
            return this.activeStreams.get(streamId);
        }
        return this.activeStreams;
    }

    public async analyzeGeoEconomicTrends(streamId: string, period: '1h' | '24h' | '7d' | '30d'): Promise<any> {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) {
            throw new Error(`GeoEconomicDataStreamService: Stream ${streamId} not found for trend analysis.`);
        }

        const now = new Date();
        let startTime: Date;
        if (period === '1h') startTime = new Date(now.getTime() - 60 * 60 * 1000);
        else if (period === '24h') startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        else if (period === '7d') startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        else if (period === '30d') startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        else throw new Error('Invalid period for trend analysis.');

        const relevantData = streamState.historicalData.filter(dp => dp.timestamp >= startTime);

        if (relevantData.length === 0) return { message: 'No data for specified period.' };

        const trends: Record<string, { latest: number; average: number; min: number; max: number; changePercent: number; volatility: number }> = {};
        for (const metric of streamState.config.economicMetricsToTrack) {
            const metricValues = relevantData
                .map(dp => dp.economicIndicators.find(ind => ind.metric === metric)?.value)
                .filter((v): v is number => v !== undefined);

            if (metricValues.length === 0) continue;

            const latest = metricValues[metricValues.length - 1];
            const first = metricValues[0];
            const sum = metricValues.reduce((s, val) => s + val, 0);
            const average = sum / metricValues.length;
            const min = Math.min(...metricValues);
            const max = Math.max(...metricValues);
            const changePercent = first !== 0 ? ((latest - first) / first) * 100 : 0;
            const variance = metricValues.reduce((s, val) => s + Math.pow(val - average, 2), 0) / metricValues.length;
            const volatility = Math.sqrt(variance); // Standard deviation as volatility

            trends[metric] = {
                latest,
                average: parseFloat(average.toFixed(2)),
                min: parseFloat(min.toFixed(2)),
                max: parseFloat(max.toFixed(2)),
                changePercent: parseFloat(changePercent.toFixed(2)),
                volatility: parseFloat(volatility.toFixed(2))
            };
        }

        this.aiContext.publishAIEvent('geo_economic_trends_analyzed', { streamId, period, trends: Object.keys(trends) });
        return { trends, dataPointsConsidered: relevantData.length };
    }

    public async predictFutureGeoEconomicData(streamId: string, forecastHorizon: number): Promise<{ predictions: { metric: EconomicMetricType; forecast: number[] }[]; modelId: string } | undefined> {
        const streamState = this.activeStreams.get(streamId);
        if (!streamState) {
            throw new Error(`GeoEconomicDataStreamService: Stream ${streamId} not found for prediction.`);
        }

        if (!this.aiContext || !this.aiContext.predictTimeSeries) {
            throw new Error('AIContext or predictTimeSeries method not available.');
        }

        const allPredictions: { metric: EconomicMetricType; forecast: number[] }[] = [];
        const predictionModelId = streamState.config.predictionConfig?.predictionModelId || this.aiContext.state.currentUserPreferences?.preferredModels?.[AIModelType.TimeSeries] || 'prophet-v1';

        for (const metric of streamState.config.economicMetricsToTrack) {
            const historicalValues = streamState.historicalData
                .filter(dp => dp.timestamp >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) // Last 7 days of data for forecasting
                .map(dp => dp.economicIndicators.find(ind => ind.metric === metric)?.value)
                .filter((v): v is number => v !== undefined);

            if (historicalValues.length < 50) { // Need sufficient data for a good forecast
                console.warn(`GeoEconomicDataStreamService: Not enough historical data for ${metric} in stream ${streamId} to predict.`);
                continue;
            }

            try {
                const predictionResult = await this.aiContext.predictTimeSeries(historicalValues, forecastHorizon, { modelId: predictionModelId });
                allPredictions.push({ metric, forecast: predictionResult.prediction.map(v => parseFloat(v.toFixed(2))) });
            } catch (error) {
                console.error(`GeoEconomicDataStreamService: Error during prediction for ${metric} in stream ${streamId}:`, error);
                this.aiContext.publishAIEvent('geo_economic_prediction_failed', { streamId, metric, error: (error as Error).message }, AILogLevel.Error);
            }
        }
        this.aiContext.publishAIEvent('geo_economic_future_predicted', { streamId, forecastHorizon, predictedMetrics: allPredictions.map(p => p.metric) });
        return { predictions: allPredictions, modelId: predictionModelId };
    }

    public getActiveStreamIds(): string[] {
        return Array.from(this.activeStreams.keys());
    }

    public dispose(): void {
        console.log("GeoEconomicDataStreamService: Disposing all active streams.");
        this.activeStreams.forEach((_, streamId) => {
            this.stopStream(streamId);
        });
        this.activeStreams.clear();
        this.aiContext.publishAIEvent('geo_economic_service_disposed', { success: true });
    }
}