// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @file This file is the core logic and machine learning model integration for the
 * AI-driven anomaly detection engine within "AegisGuard™ Pro".
 *
 * It implements the logic for feature engineering based on real-time cryptographic events,
 * performs inference using a simulated ML model, and orchestrates immediate security actions
 * (alerting, blocking) based on calculated anomaly scores and configured thresholds.
 *
 * Intellectual Property Statement:
 * The methodology employed here, including contextual feature engineering from cryptographic
 * events, adaptive scoring based on data sensitivity and key history, and the integrated
 * alerting/action pipeline, constitutes proprietary intellectual property.
 */

// --- MOCK DEPENDENCIES (Assume these are imported from crypto-core in the real project) ---
// Note: These definitions are included here for compilation completeness only.
export enum DataSensitivityLevel {
    Public = 'PUBLIC',
    Internal = 'INTERNAL',
    Confidential = 'CONFIDENTIAL',
    Secret = 'SECRET',
    TopSecret = 'TOP_SECRET',
}

export enum CryptoOperationType {
    DeriveKey = 'DERIVE_KEY',
    GenerateKey = 'GENERATE_KEY',
    Encrypt = 'ENCRYPT',
    Decrypt = 'DECRYPT',
    Sign = 'SIGN',
    Verify = 'VERIFY',
    WrapKey = 'WRAP_KEY',
    UnwrapKey = 'UNWRAP_KEY',
    ExportKey = 'EXPORT_KEY',
    ImportKey = 'IMPORT_KEY',
    GenerateSalt = 'GENERATE_SALT',
    Hash = 'HASH',
    Tokenize = 'TOKENIZE',
    DeTokenize = 'DE_TOKENIZE',
    KeyRotation = 'KEY_ROTATION',
    SecureDelete = 'SECURE_DELETE',
    HomomorphicEncrypt = 'HOMOMORPHIC_ENCRYPT',
    HomomorphicDecrypt = 'HOMOMORPHIC_DECRYPT',
    QuantumEncrypt = 'QUANTUM_ENCRYPT',
    QuantumDecrypt = 'QUANTUM_DECRYPT',
    ZeroKnowledgeProofGen = 'ZKP_GENERATE',
    ZeroKnowledgeProofVerify = 'ZKP_VERIFY',
    MultipartyCompute = 'MPC_COMPUTE',
    Other = 'OTHER'
}

export interface CryptographicContext {
    sessionId?: string;
    userId?: string;
    applicationId: string;
    tenantId: string;
    purpose: string;
    sensitivityOverride?: DataSensitivityLevel;
    geoRestriction?: string;
}

export class MonitoringAlertingAdapter {
    private static instance: MonitoringAlertingAdapter;
    public static getInstance(): MonitoringAlertingAdapter { if (!MonitoringAlertingAdapter.instance) MonitoringAlertingAdapter.instance = new MonitoringAlertingAdapter(); return MonitoringAlertingAdapter.instance; }
    async sendAlert(alertType: string, message: string, severity: 'INFO' | 'WARNING' | 'CRITICAL', context: CryptographicContext): Promise<boolean> {
        // console.log(`[MONITORING ALERT/${severity}] ${alertType}: ${message}`, context);
        return true;
    }
}

export class ConfigurationManager {
    private static instance: ConfigurationManager;
    private settings: { [key: string]: any } = {
        'ai.anomaly.threshold.high': 0.85,
        'ai.anomaly.threshold.medium': 0.65,
    };
    public static getInstance(): ConfigurationManager { if (!ConfigurationManager.instance) ConfigurationManager.instance = new ConfigurationManager(); return ConfigurationManager.instance; }
    getSetting<T>(key: string, defaultValue: T): T { return this.settings[key] !== undefined ? this.settings[key] as T : defaultValue; }
    setSetting(key: string, value: any): void { this.settings[key] = value; }
}

export const aegisGuardLogger = {
    info: (msg: string, ctx?: any) => console.log(`[INFO] ${msg}`, ctx),
    warn: (msg: string, ctx?: any) => console.warn(`[WARN] ${msg}`, ctx),
    error: (msg: string, ctx?: any) => console.error(`[ERROR] ${msg}`, ctx),
    debug: (msg: string, ctx?: any) => console.debug(`[DEBUG] ${msg}`, ctx),
    crit: (msg: string, ctx?: any) => console.error(`[CRITICAL] ${msg}`, ctx),
    audit: (msg: string, event: CryptoOperationType, ctx?: any) => console.log(`[AUDIT:${event}] ${msg}`, ctx),
};
// --- END MOCK DEPENDENCIES ---

// --- Core Data Interfaces ---

/**
 * @interface AnomalyDetectionFeatures
 * Structured input features derived from the cryptographic event and historical context
 * for ML inference.
 */
export interface AnomalyDetectionFeatures {
    timestamp_hour_of_day: number;
    timestamp_day_of_week: number;
    user_id_entropy: number; // Measure of user uniqueness/rarity
    app_id_change_flag: 0 | 1; // Did the accessing application suddenly change?
    operation_type_index: number; // Index representing the CryptoOperationType
    geo_distance_change_km: number; // Distance from previous known location (Impossible Travel)
    key_access_frequency_avg_7d: number; // Average accesses per hour over 7 days for this key
    key_access_frequency_current_minute: number; // Operations for this key in the current minute
    data_sensitivity_level_score: number; // Numeric score for sensitivity (e.g., TopSecret=5)
    is_after_hours: 0 | 1;
    tenant_operation_rate_z_score: number; // How far is the current tenant rate from its mean
    is_first_time_op_for_user: 0 | 1; // Is this the first time this user/app performed this operation
}

/**
 * @interface AnomalyPrediction
 * Output structure from the simulated ML model.
 */
export interface AnomalyPrediction {
    score: number; // Probability of being an anomaly (0.0 to 1.0)
    is_anomaly: boolean;
    reason_codes: string[]; // Explanations for the score (XAI concept)
    recommended_action: 'BLOCK' | 'FLAG' | 'OBSERVE';
}

/**
 * @interface AnomalyDetectionConfig
 * Configuration defining the model version, thresholds, and feature weights.
 */
export interface AnomalyDetectionConfig {
    modelVersion: string;
    thresholds: {
        scoreHigh: number; // >= High threshold: CRITICAL, BLOCK
        scoreMedium: number; // >= Medium threshold: WARNING, FLAG
    };
    featureWeights: { [key in keyof AnomalyDetectionFeatures]?: number };
    geoDistanceToleranceKm: number;
}

/**
 * @interface AnomalyEvent
 * Minimal structure for the event data passed to the detector.
 */
export interface AnomalyEvent {
    operation: CryptoOperationType;
    context: CryptographicContext;
    timestamp: Date;
    keyId?: string;
    ipAddress?: string;
    // Data sensitivity is derived from context.sensitivityOverride or looked up via keyId
}

// --- Mock Service History/State ---
// This class simulates persistence layers (Redis, TimescaleDB) used to store
// historical usage patterns and last known user locations.
class MockHistoricalDataService {
    private userLastLocation: Map<string, { lat: number, lon: number, timestamp: number }> = new Map();
    private keyUsageHistory: Map<string, number[]> = new Map(); // Hourly usage counts (simulated)
    private userOperationSet: Map<string, Set<CryptoOperationType>> = new Map(); // For first-time op check

    // Utility function to calculate distance (Simplified mock)
    private calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
        // Haversine implementation would be complex, simplified high value return for difference
        const diff = Math.abs(lat1 - lat2) + Math.abs(lon1 - lon2);
        return diff * 111.12; // Crude approximation of degrees to km
    }

    // Geocode simulation (highly simplified)
    private mockGeocode(geoRestriction: string): { lat: number, lon: number } {
        switch (geoRestriction) {
            case 'EU-Only': return { lat: 50.0, lon: 10.0 };
            case 'US-West': return { lat: 34.0, lon: -118.0 };
            case 'GLOBAL': return { lat: 40.0, lon: -74.0 };
            case 'ASIA': return { lat: 35.0, lon: 139.0 };
            default: return { lat: 40.0, lon: -74.0 };
        }
    }

    // Sensitivity map for scoring
    private sensitivityScoreMap: { [key in DataSensitivityLevel]: number } = {
        [DataSensitivityLevel.Public]: 1,
        [DataSensitivityLevel.Internal]: 2,
        [DataSensitivityLevel.Confidential]: 3,
        [DataSensitivityLevel.Secret]: 4,
        [DataSensitivityLevel.TopSecret]: 5,
    };

    /**
     * Extracts and engineers features necessary for ML inference.
     * @param event The cryptographic event.
     * @param config The detector configuration.
     * @returns The engineered feature vector.
     */
    async getFeatures(event: AnomalyEvent, config: AnomalyDetectionConfig): Promise<AnomalyDetectionFeatures> {
        const now = event.timestamp.getTime();
        const hour = event.timestamp.getHours();
        const day = event.timestamp.getDay(); // 0 (Sunday) to 6 (Saturday)
        const principalId = event.context.userId || event.context.applicationId;
        const keyId = event.keyId || 'N/A';
        const sensitivity = event.context.sensitivityOverride || DataSensitivityLevel.Confidential;

        // 1. Geo distance (Impossible Travel)
        const currentGeo = this.mockGeocode(event.context.geoRestriction || 'GLOBAL');
        let geoDistanceChange = 0;
        const lastLocation = this.userLastLocation.get(principalId);

        if (lastLocation) {
            geoDistanceChange = this.calculateDistanceKm(
                currentGeo.lat, currentGeo.lon,
                lastLocation.lat, lastLocation.lon
            );
        }
        // Always update last location immediately
        this.userLastLocation.set(principalId, { ...currentGeo, timestamp: now });

        // 2. Key usage frequency (Mock Calculation)
        const keyHistory = this.keyUsageHistory.get(keyId) || Array(60).fill(0); // 60 minutes history
        const currentMinuteIndex = event.timestamp.getMinutes() % 60;
        
        // Use the current slot count for current minute frequency
        const currentMinuteFrequency = keyHistory[currentMinuteIndex];

        // 3. First time operation check
        let isFirstTimeOpForUser = 0;
        let userOps = this.userOperationSet.get(principalId);
        if (!userOps) {
            userOps = new Set<CryptoOperationType>();
            this.userOperationSet.set(principalId, userOps);
            isFirstTimeOpForUser = 1; // First time user entirely
        } else if (!userOps.has(event.operation)) {
            isFirstTimeOpForUser = 1; // First time user performed this specific op
        }
        
        // 4. Update usage history for the next event's calculation
        keyHistory[currentMinuteIndex] += 1; // Increment for this event
        this.keyUsageHistory.set(keyId, keyHistory);
        userOps.add(event.operation);

        // Calculate average access frequency over the last full 7 days (simplified mock)
        const avg7d = keyHistory.reduce((a, b) => a + b, 0) / (keyHistory.length || 1);


        return {
            timestamp_hour_of_day: hour,
            timestamp_day_of_week: day,
            user_id_entropy: (principalId.includes('rogue_insider') || principalId.includes('testing_user')) ? 0.9 : 0.1,
            app_id_change_flag: 0,
            operation_type_index: Object.values(CryptoOperationType).indexOf(event.operation),
            geo_distance_change_km: geoDistanceChange,
            key_access_frequency_avg_7d: avg7d,
            key_access_frequency_current_minute: currentMinuteFrequency,
            data_sensitivity_level_score: this.sensitivityScoreMap[sensitivity],
            is_after_hours: (hour < 8 || hour > 18) ? 1 : 0,
            tenant_operation_rate_z_score: (Math.random() > 0.95 && day > 5) ? 3.5 : 0.5, // Mock high Z-score on weekends randomly
            is_first_time_op_for_user: isFirstTimeOpForUser
        };
    }
}


/**
 * @class AnomalyDetector
 * @description The core AI engine for detecting suspicious cryptographic activity.
 */
export class AnomalyDetector {
    private static instance: AnomalyDetector;
    private config: AnomalyDetectionConfig;
    private historicalDataService: MockHistoricalDataService;
    private isInitialized: boolean = false;
    
    private monitoringAdapter = MonitoringAlertingAdapter.getInstance();
    private configManager = ConfigurationManager.getInstance();
    
    // Placeholder for a loaded ML model instance
    private model: { predict: (features: AnomalyDetectionFeatures) => AnomalyPrediction, version: string };

    private constructor() {
        this.historicalDataService = new MockHistoricalDataService();
        this.config = this.loadConfig();
        this.initializeModel();
        this.isInitialized = true;
        aegisGuardLogger.info('AnomalyDetector initialized and ML model loaded.', { modelVersion: this.config.modelVersion });
    }

    public static getInstance(): AnomalyDetector {
        if (!AnomalyDetector.instance) {
            AnomalyDetector.instance = new AnomalyDetector();
        }
        return AnomalyDetector.instance;
    }

    private loadConfig(): AnomalyDetectionConfig {
        return {
            modelVersion: 'AegisGuard-ML-V3.2.0-Contextual',
            thresholds: {
                scoreHigh: this.configManager.getSetting('ai.anomaly.threshold.high', 0.85),
                scoreMedium: this.configManager.getSetting('ai.anomaly.threshold.medium', 0.65),
            },
            featureWeights: {
                geo_distance_change_km: 0.35,
                user_id_entropy: 0.2,
                is_after_hours: 0.15,
                key_access_frequency_current_minute: 0.1,
                data_sensitivity_level_score: 0.1,
                is_first_time_op_for_user: 0.05,
            },
            geoDistanceToleranceKm: 800, // Maximum allowed travel per hour
        };
    }
    
    private initializeModel(): void {
        // In a production environment, this would load the serialized ML model weights
        this.model = {
            predict: (features: AnomalyDetectionFeatures) => this.mockPredict(features),
            version: this.config.modelVersion
        };
    }

    /**
     * @private
     * Simulates the ML model inference, calculating an anomaly score based on weighted features.
     * This function embodies the core detection IP.
     * @param features - Engineered features.
     * @returns The predicted anomaly score and classification.
     */
    private mockPredict(features: AnomalyDetectionFeatures): AnomalyPrediction {
        let score = 0;
        const reasons: string[] = [];

        // Base score calculation based on defined weights
        if (features.geo_distance_change_km > this.config.geoDistanceToleranceKm) {
            score += this.config.featureWeights.geo_distance_change_km || 0;
            reasons.push('IMPOSSIBLE_TRAVEL_DETECTED');
        }

        if (features.user_id_entropy > 0.5) {
            score += this.config.featureWeights.user_id_entropy || 0;
            reasons.push('HIGH_USER_ID_ENTROPY');
        }

        if (features.is_after_hours === 1 && features.data_sensitivity_level_score >= 4) {
            score += (this.config.featureWeights.is_after_hours || 0) * (features.data_sensitivity_level_score / 5);
            reasons.push(`HIGH_SENSITIVITY_ACCESS_AFTER_HOURS (Score: ${features.data_sensitivity_level_score})`);
        }
        
        if (features.is_first_time_op_for_user === 1 && features.data_sensitivity_level_score >= 3) {
             score += (this.config.featureWeights.is_first_time_op_for_user || 0) * 2; // Double weight for high sensitivity first-time ops
             reasons.push('FIRST_TIME_HIGH_SENSITIVITY_OPERATION');
        }

        // Check for massive spike in key access rate
        if (features.key_access_frequency_current_minute > 5 * features.key_access_frequency_avg_7d && features.key_access_frequency_avg_7d > 0) {
             score += 0.25; // Significant weight
             reasons.push('KEY_ACCESS_RATE_SPIKE');
        }
        
        // Critical Z-score (indicating tenant-wide flood)
        if (features.tenant_operation_rate_z_score > 3.0) {
            score += 0.3;
            reasons.push('TENANT_WIDE_RATE_ANOMALY');
        }


        // Final score adjustments and classification
        score = Math.min(1.0, score + (Math.random() * 0.05)); // Add minor noise
        score = Math.max(0.0, score);

        let recommendedAction: AnomalyPrediction['recommended_action'] = 'OBSERVE';
        let isAnomaly = false;

        if (score >= this.config.thresholds.scoreHigh) {
            recommendedAction = 'BLOCK';
            isAnomaly = true;
        } else if (score >= this.config.thresholds.scoreMedium) {
            recommendedAction = 'FLAG';
            isAnomaly = true;
        }

        return {
            score: parseFloat(score.toFixed(4)),
            is_anomaly: isAnomaly,
            reason_codes: reasons.length > 0 ? reasons : ['NORMAL_BEHAVIOR'],
            recommended_action: recommendedAction
        };
    }

    /**
     * @public
     * Processes a cryptographic event, generates features, runs the ML model, and triggers alerts/actions.
     * This method is the entry point for real-time detection.
     * @param event The cryptographic event details.
     * @returns A promise resolving to the anomaly prediction.
     */
    public async processEvent(event: AnomalyEvent): Promise<AnomalyPrediction> {
        if (!this.isInitialized) {
            aegisGuardLogger.warn('AnomalyDetector not initialized, skipping event processing.', { event });
            return { score: 0, is_anomaly: false, reason_codes: ['DETECTOR_UNINITIALIZED'], recommended_action: 'OBSERVE' };
        }

        aegisGuardLogger.debug(`Processing event for anomaly detection: ${event.operation}`, { tenantId: event.context.tenantId, userId: event.context.userId });

        // Step 1: Feature Engineering
        const features = await this.historicalDataService.getFeatures(event, this.config);
        
        // Step 2: Prediction
        const prediction = this.model.predict(features);

        // Step 3: Action and Alerting
        if (prediction.is_anomaly) {
            const severity = prediction.score >= this.config.thresholds.scoreHigh ? 'CRITICAL' : 'WARNING';
            
            aegisGuardLogger.crit(`ANOMALY DETECTED [${severity}]: ${event.operation} by ${event.context.userId || event.context.applicationId}`, { 
                prediction, 
                features, 
                context: event.context 
            });

            // Trigger immediate monitoring alert (via adapter)
            this.monitoringAdapter.sendAlert(
                'AI_CRYPTO_ANOMALY',
                `${prediction.recommended_action}: Score ${prediction.score}. Reasons: ${prediction.reason_codes.join(', ')}`,
                severity,
                event.context
            ).catch(e => aegisGuardLogger.error('Failed to send monitoring alert', e));
        } else {
            aegisGuardLogger.debug(`Event processed. No anomaly detected. Score: ${prediction.score}`, { prediction });
        }
        
        return prediction;
    }

    /**
     * @public
     * Allows dynamic adjustment of model sensitivity thresholds (requires high privilege).
     * @param scoreHigh New high score threshold.
     * @param scoreMedium New medium score threshold.
     */
    public updateThresholds(scoreHigh: number, scoreMedium: number): void {
        this.config.thresholds.scoreHigh = scoreHigh;
        this.config.thresholds.scoreMedium = scoreMedium;
        this.configManager.setSetting('ai.anomaly.threshold.high', scoreHigh);
        this.configManager.setSetting('ai.anomaly.threshold.medium', scoreMedium);
        aegisGuardLogger.audit('Anomaly detection thresholds updated.', CryptoOperationType.Other, { scoreHigh, scoreMedium });
    }
}

export const anomalyDetector = AnomalyDetector.getInstance();
```