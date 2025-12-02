import { useCallback, useMemo } from 'react';
import { useAIContext } from '../AIContext';
import {
    AIContextState,
    QuantumCircuitJob,
    DigitalTwinSensorData,
    AIModelConfig,
    AIModelType
} from '../AIContext'; // Importing all relevant types

// Re-exporting relevant types for convenience
export type BioinformaticsAnalysisStatus = AIContextState['bioinformaticsAnalysisStatus'][string];
export type MaterialsScienceDiscoveryJob = AIContextState['materialsScienceDiscoveryJobs'][string];
export type ScientificExperimentAutomation = AIContextState['scientificExperimentAutomation'][string];
export type QuantumJob = QuantumCircuitJob;
export type QuantumProvider = QuantumCircuitJob['provider'];
export type DigitalTwinSensorInput = DigitalTwinSensorData;

/**
 * @interface IScientificDiscoveryService
 * @description Provides a unified interface for managing various scientific discovery jobs and data.
 */
export interface IScientificDiscoveryService {
    // State
    bioinformaticsAnalyses: Record<string, BioinformaticsAnalysisStatus>;
    materialsDiscoveryJobs: Record<string, MaterialsScienceDiscoveryJob>;
    scientificExperiments: Record<string, ScientificExperimentAutomation>;
    quantumJobs: QuantumJob[];
    loading: {
        bioinformatics: boolean;
        materials: boolean;
        experiments: boolean;
        quantum: boolean;
    };
    error: string | null;

    // Actions
    /**
     * Starts a new bioinformatics analysis job.
     * @param datasetId The ID of the dataset to analyze.
     * @param analysisType The type of bioinformatics analysis (e.g., 'gene_expression', 'protein_folding').
     * @param parameters Specific parameters for the analysis.
     * @returns A Promise resolving to the analysis ID.
     */
    startBioinformaticsAnalysis: (datasetId: string, analysisType: string, parameters: Record<string, any>) => Promise<string>;

    /**
     * Retrieves the status and results of a bioinformatics analysis job.
     * @param analysisId The ID of the analysis job.
     * @returns A Promise resolving to the BioinformaticsAnalysisStatus object.
     */
    getBioinformaticsAnalysisResult: (analysisId: string) => Promise<BioinformaticsAnalysisStatus>;

    /**
     * Starts a new materials discovery job.
     * @param targetProperties Desired properties for the new material (e.g., { strength: 0.9, ductility: 0.8 }).
     * @param constraints Constraints for material composition or synthesis.
     * @returns A Promise resolving to the job ID.
     */
    startMaterialsDiscoveryJob: (targetProperties: Record<string, any>, constraints: Record<string, any>) => Promise<string>;

    /**
     * Retrieves the status and best candidates found by a materials discovery job.
     * @param jobId The ID of the materials discovery job.
     * @returns A Promise resolving to the MaterialsScienceDiscoveryJob object.
     */
    getMaterialsDiscoveryResult: (jobId: string) => Promise<MaterialsScienceDiscoveryJob>;

    /**
     * Automates a scientific experiment using an assigned AI agent.
     * @param experimentConfig Configuration for the experiment.
     * @param agentId The ID of the AI agent to execute the experiment.
     * @returns A Promise resolving to the experiment ID.
     */
    automateScientificExperiment: (experimentConfig: Record<string, any>, agentId: string) => Promise<string>;

    /**
     * Retrieves the status and interpretation of a scientific experiment.
     * @param experimentId The ID of the scientific experiment.
     * @returns A Promise resolving to the ScientificExperimentAutomation object.
     */
    getScientificExperimentStatus: (experimentId: string) => Promise<ScientificExperimentAutomation>;

    /**
     * Executes a quantum circuit on a specified provider or simulator.
     * @param circuitDefinition The quantum circuit definition (e.g., QASM string, Qiskit code).
     * @param options Configuration options for quantum execution (provider, shots, backend).
     * @returns A Promise resolving to the QuantumCircuitJob object.
     */
    executeQuantumCircuit: (circuitDefinition: string, options?: { provider?: QuantumProvider; shots?: number; associatedTaskId?: string; backend?: string }) => Promise<QuantumJob>;

    /**
     * Retrieves the status of a quantum computing job.
     * @param jobId The ID of the quantum computing job.
     * @returns A Promise resolving to the QuantumCircuitJob object.
     */
    getQuantumJobStatus: (jobId: string) => Promise<QuantumJob>;

    /**
     * Diagnoses a medical condition based on patient data and symptoms.
     * @param patientData Patient's health record data.
     * @param symptomList A list of observed symptoms.
     * @returns A Promise resolving to diagnosis results.
     */
    diagnoseMedicalCondition: (patientData: Record<string, any>, symptomList: string[]) => Promise<{ diagnosis: string[]; confidence: number; suggestedTests: string[]; modelId: string }>;

    /**
     * Detects environmental anomalies from sensor data.
     * @param sensorData Array of digital twin sensor data.
     * @param anomalyType Specific type of anomaly to detect.
     * @returns A Promise resolving to anomaly detection results.
     */
    detectEnvironmentalAnomaly: (sensorData: DigitalTwinSensorInput[], anomalyType: string) => Promise<{ anomalyDetected: boolean; severity: string; recommendations: string[] }>;

    /**
     * Fetches details of an AI model for scientific discovery purposes.
     * @param modelId The ID of the model.
     * @returns A Promise resolving to the AIModelConfig or undefined.
     */
    getDiscoveryModelConfig: (modelId: string) => AIModelConfig | undefined;
}

/**
 * @function useScientificDiscovery
 * @description A custom hook to access and manage scientific discovery functionalities
 * from the central AIContext.
 * @returns {IScientificDiscoveryService} The scientific discovery service interface.
 */
export const useScientificDiscovery = (): IScientificDiscoveryService => {
    const { state, setError,
        startBioinformaticsAnalysis, getBioinformaticsAnalysisResult,
        startMaterialsDiscoveryJob, getMaterialsDiscoveryResult,
        automateScientificExperiment, getScientificExperimentStatus,
        executeQuantumCircuit, getQuantumJobStatus,
        diagnoseMedicalCondition, detectEnvironmentalAnomaly,
        getModelConfig
    } = useAIContext();

    const loading = useMemo(() => ({
        bioinformatics: state.isInitializing, // Simplified, could be granular per job/list
        materials: state.isInitializing,
        experiments: state.isInitializing,
        quantum: state.isInitializing,
    }), [state.isInitializing]);

    const getDiscoveryModelConfig = useCallback((modelId: string) => {
        return getModelConfig(modelId);
    }, [getModelConfig]);

    return useMemo(() => ({
        bioinformaticsAnalyses: state.bioinformaticsAnalysisStatus,
        materialsDiscoveryJobs: state.materialsScienceDiscoveryJobs,
        scientificExperiments: state.scientificExperimentAutomation,
        quantumJobs: state.quantumComputingJobs,
        loading,
        error: state.error,

        startBioinformaticsAnalysis,
        getBioinformaticsAnalysisResult,
        startMaterialsDiscoveryJob,
        getMaterialsDiscoveryResult,
        automateScientificExperiment,
        getScientificExperimentStatus,
        executeQuantumCircuit,
        getQuantumJobStatus,
        diagnoseMedicalCondition,
        detectEnvironmentalAnomaly,
        getDiscoveryModelConfig,
    }), [
        state.bioinformaticsAnalysisStatus,
        state.materialsScienceDiscoveryJobs,
        state.scientificExperimentAutomation,
        state.quantumComputingJobs,
        loading,
        state.error,
        startBioinformaticsAnalysis,
        getBioinformaticsAnalysisResult,
        startMaterialsDiscoveryJob,
        getMaterialsDiscoveryResult,
        automateScientificExperiment,
        getScientificExperimentStatus,
        executeQuantumCircuit,
        getQuantumJobStatus,
        diagnoseMedicalCondition,
        detectEnvironmentalAnomaly,
        getDiscoveryModelConfig,
    ]);
};