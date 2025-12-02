```typescript
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../Card'; // Assuming Card is in the parent directory
import { ExportedModal, ExportedTable, Pagination, generatePaginationControls, formatDate } from '../data/AIContext'; // Assuming these utilities/components are exported from AIContext or a common UI file
import { useAIContext } from '../data/AIContext'; // Import the AI context hook
import { AgentState, ScientificExperimentAutomation } from '../data/AIContext'; // Import necessary types

// Re-assuming the icons are either available globally or imported here for self-containment
const IconPlus = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const IconEdit = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>;
const IconEye = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
const IconPlay = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconStop = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10h6v4H9z" /></svg>;
const IconTerminal = () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h6M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;

// --- Sub-component for Experiment Form ---
interface ExperimentFormProps {
    experiment?: ScientificExperimentAutomation;
    availableAgents: AgentState[];
    onSave: (experimentConfig: Record<string, any>, agentId: string) => Promise<void>;
    onCancel: () => void;
    isLoading: boolean;
}

const ExperimentForm: React.FC<ExperimentFormProps> = ({ experiment, availableAgents, onSave, onCancel, isLoading }) => {
    const [experimentName, setExperimentName] = useState(experiment?.experimentId || '');
    const [description, setDescription] = useState('');
    const [selectedAgentId, setSelectedAgentId] = useState(experiment?.agentExecuting || '');
    const [config, setConfig] = useState<string>('{}'); // JSON string for experiment config

    useEffect(() => {
        if (experiment) {
            setExperimentName(experiment.experimentId); // Using ID as name for display in form
            setDescription(experiment.currentPhase || 'No description');
            setSelectedAgentId(experiment.agentExecuting);
            // Assuming config is part of experimentConfig or can be inferred
            // For simplicity, we'll keep it as a basic string for initial setup.
            setConfig(JSON.stringify({
                initialPhase: experiment.currentPhase,
                dataPointsTarget: 1000,
                safetyLimits: { temperature: '100C', pressure: '100atm' }
            }, null, 2));
        } else {
            // Reset form for new experiment
            setExperimentName('');
            setDescription('');
            setSelectedAgentId(availableAgents[0]?.id || '');
            setConfig(JSON.stringify({
                dataPointsTarget: 1000,
                safetyLimits: { temperature: '100C', pressure: '100atm' },
                initialPhase: "Setup"
            }, null, 2));
        }
    }, [experiment, availableAgents]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAgentId || !experimentName) {
            alert('Please provide an experiment name and select an agent.');
            return;
        }
        try {
            const parsedConfig = JSON.parse(config);
            await onSave({ ...parsedConfig, name: experimentName, description: description }, selectedAgentId);
        } catch (error) {
            console.error('Invalid JSON configuration:', error);
            alert('Invalid JSON configuration. Please check the "Experiment Configuration" field.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-gray-300">
            <div>
                <label className="block text-sm font-medium text-gray-400">Experiment Name</label>
                <input
                    type="text"
                    value={experimentName}
                    onChange={(e) => setExperimentName(e.target.value)}
                    required
                    className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Experiment Description</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Agent to Execute</label>
                <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    required
                    className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                >
                    <option value="">Select an Agent</option>
                    {availableAgents.map((agent) => (
                        <option key={agent.id} value={agent.id}>{agent.name} ({agent.status})</option>
                    ))}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Experiment Configuration (JSON)</label>
                <textarea
                    value={config}
                    onChange={(e) => setConfig(e.target.value)}
                    rows={8}
                    className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md font-mono text-sm focus:ring-cyan-500 focus:border-cyan-500"
                    placeholder={`{\n  "initialPhase": "Setup",\n  "dataPointsTarget": 1000,\n  "safetyLimits": {\n    "temperature": "100C",\n    "pressure": "100atm"\n  }\n}`}
                />
                <p className="text-xs text-gray-500 mt-1">Provide experiment-specific parameters in JSON format.</p>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed">
                    {isLoading ? 'Initiating...' : (experiment ? 'Update Experiment' : 'Initiate Experiment')}
                </button>
            </div>
        </form>
    );
};

// --- Sub-component for Experiment Detail View ---
const ExperimentDetailView: React.FC<{ experiment: ScientificExperimentAutomation }> = ({ experiment }) => {
    const { state } = useAIContext();
    const agent = state.agents.find(a => a.id === experiment.agentExecuting);

    return (
        <div className="space-y-4 text-gray-300">
            <h3 className="text-xl font-bold text-white mb-2">Experiment: {experiment.experimentId}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <p className="text-sm font-medium text-gray-400">Status:</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        experiment.status === 'running' ? 'bg-green-600' :
                        experiment.status === 'paused' ? 'bg-yellow-600' :
                        experiment.status === 'completed' ? 'bg-blue-600' :
                        'bg-red-600'
                    } text-white`}>
                        {experiment.status.charAt(0).toUpperCase() + experiment.status.slice(1)}
                    </span>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">Current Phase:</p>
                    <p className="text-white">{experiment.currentPhase}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">Agent Executing:</p>
                    <p className="text-white">{agent ? `${agent.name} (${agent.id})` : experiment.agentExecuting}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">Data Points Collected:</p>
                    <p className="text-white">{experiment.dataPointsCollected.toLocaleString()}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">Start Time:</p>
                    <p className="text-white">{formatDate(new Date(experiment.startTime))}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">End Time:</p>
                    <p className="text-white">{experiment.endTime ? formatDate(new Date(experiment.endTime)) : 'N/A'}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-400">Progress:</p>
                    <div className="w-full bg-gray-600 rounded-full h-2.5">
                        <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${experiment.progress}%` }}></div>
                    </div>
                    <p className="text-white text-xs mt-1">{experiment.progress.toFixed(1)}%</p>
                </div>
            </div>
            {experiment.resultInterpretation && (
                <div className="pt-4 border-t border-gray-700">
                    <p className="text-sm font-medium text-gray-400">Result Interpretation:</p>
                    <p className="bg-gray-700/50 p-3 rounded-md text-white whitespace-pre-line">{experiment.resultInterpretation}</p>
                </div>
            )}
            {experiment.result && (
                <div className="pt-4 border-t border-gray-700">
                    <p className="text-sm font-medium text-gray-400">Raw Results:</p>
                    <pre className="bg-gray-700/50 p-3 rounded-md text-white text-xs overflow-auto max-h-48">{JSON.stringify(experiment.result, null, 2)}</pre>
                </div>
            )}
        </div>
    );
};


// --- Main Component ---
const ExperimentAutomationControl: React.FC = () => {
    const { state, automateScientificExperiment, getScientificExperimentStatus } = useAIContext();
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedExperiment, setSelectedExperiment] = useState<ScientificExperimentAutomation | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [sortKey, setSortKey] = useState('startTime');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [searchTerm, setSearchTerm] = useState('');

    const experiments = useMemo(() => Object.values(state.scientificExperimentAutomation), [state.scientificExperimentAutomation]);
    const availableAgents = useMemo(() => state.agents.filter(a => a.status !== 'Error' && a.status !== 'Locked'), [state.agents]);

    const filteredAndSortedExperiments = useMemo(() => {
        let sorted = [...experiments];
        if (sortKey) {
            sorted.sort((a, b) => {
                const aVal = (a as any)[sortKey];
                const bVal = (b as any)[sortKey];

                if (typeof aVal === 'string' && typeof bVal === 'string') {
                    return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                if (typeof aVal === 'number' && typeof bVal === 'number') {
                    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
                }
                if (aVal instanceof Date && bVal instanceof Date) {
                    return sortDirection === 'asc' ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime();
                }
                return 0;
            });
        }

        if (searchTerm) {
            sorted = sorted.filter(exp =>
                exp.experimentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                exp.currentPhase.toLowerCase().includes(searchTerm.toLowerCase()) ||
                exp.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
                exp.agentExecuting.toLowerCase().includes(searchTerm.toLowerCase()) ||
                exp.resultInterpretation?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return sorted;
    }, [experiments, sortKey, sortDirection, searchTerm]);

    const paginatedExperiments = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredAndSortedExperiments.slice(startIndex, startIndex + pageSize);
    }, [filteredAndSortedExperiments, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredAndSortedExperiments.length / pageSize);
    const pagination: Pagination = { currentPage, totalPages, pageSize, totalItems: filteredAndSortedExperiments.length };

    const handlePageChange = (page: number) => setCurrentPage(page);
    const handleSort = (key: string) => {
        if (key === sortKey) {
            setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const handleAddExperiment = () => {
        setSelectedExperiment(undefined);
        setFormModalOpen(true);
    };

    const handleInitiateExperiment = async (experimentConfig: Record<string, any>, agentId: string) => {
        setIsLoading(true);
        try {
            await automateScientificExperiment(experimentConfig, agentId);
            setFormModalOpen(false);
        } catch (error) {
            console.error('Failed to initiate experiment:', error);
            alert(`Failed to initiate experiment: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewExperiment = (exp: ScientificExperimentAutomation) => {
        setSelectedExperiment(exp);
        setDetailModalOpen(true);
    };

    // No direct "edit" functionality for running experiments, perhaps control (pause/stop) or view only
    const handleControlExperiment = async (expId: string, action: 'pause' | 'stop' | 'resume') => {
        // This would require a `controlScientificExperiment` function in the AIContext
        // For now, simulate by updating state directly if no such function exists.
        console.warn(`Simulating ${action} for experiment ${expId}. A real implementation would call an AIContext method.`);
        setIsLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
            // In a real scenario, the AIContext's update mechanism would push the new state
            // For this mock, we'll manually queue an update if direct control isn't exposed.
            // (Assuming direct state manipulation in AIContext is generally discouraged, this would be an exposed API call)
            // queueStateUpdate(prevState => ({
            //     scientificExperimentAutomation: {
            //         ...prevState.scientificExperimentAutomation,
            //         [expId]: { ...prevState.scientificExperimentAutomation[expId], status: action === 'stop' ? 'completed' : action }
            //     }
            // }));
            // Instead, we just let the auto-update of state.scientificExperimentAutomation handle this if it's already running a timer
            // or if automateScientificExperiment has a mock timer that progresses/completes.
        } finally {
            setIsLoading(false);
        }
    };


    const experimentColumns = useMemo(() => [
        { key: 'experimentId', label: 'Experiment ID', sortable: true },
        { key: 'status', label: 'Status', sortable: true, render: (exp: ScientificExperimentAutomation) => (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                exp.status === 'running' ? 'bg-green-600' :
                exp.status === 'paused' ? 'bg-yellow-600' :
                exp.status === 'completed' ? 'bg-blue-600' :
                'bg-red-600'
            } text-white`}>
                {exp.status.charAt(0).toUpperCase() + exp.status.slice(1)}
            </span>
        )},
        { key: 'currentPhase', label: 'Phase' },
        { key: 'dataPointsCollected', label: 'Data Points', sortable: true, render: (exp: ScientificExperimentAutomation) => exp.dataPointsCollected.toLocaleString() },
        { key: 'progress', label: 'Progress', sortable: true, render: (exp: ScientificExperimentAutomation) => `${exp.progress.toFixed(1)}%` },
        { key: 'agentExecuting', label: 'Agent', sortable: true, render: (exp: ScientificExperimentAutomation) => {
            const agent = state.agents.find(a => a.id === exp.agentExecuting);
            return agent ? agent.name : exp.agentExecuting;
        }},
        { key: 'startTime', label: 'Started At', sortable: true, render: (exp: ScientificExperimentAutomation) => formatDate(new Date(exp.startTime)) },
        {
            key: 'actions',
            label: 'Actions',
            render: (exp: ScientificExperimentAutomation) => (
                <div className="flex space-x-2">
                    <button onClick={() => handleViewExperiment(exp)} className="text-cyan-500 hover:text-cyan-400" title="View Details"><IconEye /></button>
                    {/* Add control buttons if applicable based on status */}
                    {exp.status === 'running' && (
                        <>
                            {/* <button onClick={() => handleControlExperiment(exp.experimentId, 'pause')} className="text-yellow-500 hover:text-yellow-400" title="Pause"><IconStop /></button> */}
                            {/* <button onClick={() => handleControlExperiment(exp.experimentId, 'stop')} className="text-red-500 hover:text-red-400" title="Stop"><IconStop /></button> */}
                        </>
                    )}
                    {exp.status === 'paused' && (
                        <>
                            {/* <button onClick={() => handleControlExperiment(exp.experimentId, 'resume')} className="text-green-500 hover:text-green-400" title="Resume"><IconPlay /></button> */}
                        </>
                    )}
                </div>
            )
        },
    ], [state.agents]);

    return (
        <Card title="Scientific Experiment Automation">
            <div className="mb-4 flex justify-between items-center">
                <input
                    type="text"
                    placeholder="Search experiments..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    className="p-2 rounded bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                />
                <button onClick={handleAddExperiment} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center space-x-2">
                    <IconPlus /> <span>Initiate New Experiment</span>
                </button>
            </div>
            <ExportedTable
                data={paginatedExperiments}
                columns={experimentColumns}
                keyField="experimentId"
                pagination={pagination}
                onPageChange={handlePageChange}
                onSort={handleSort}
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                isLoading={false} // Loading state is managed internally by useAIContext, but for the table itself, it's considered loaded
            />

            <ExportedModal
                title={selectedExperiment ? "Experiment Details" : "Initiate New Scientific Experiment"}
                isOpen={isFormModalOpen || isDetailModalOpen}
                onClose={() => { setFormModalOpen(false); setDetailModalOpen(false); }}
                className="max-w-4xl"
            >
                {isFormModalOpen && (
                    <ExperimentForm
                        experiment={selectedExperiment}
                        availableAgents={availableAgents}
                        onSave={handleInitiateExperiment}
                        onCancel={() => setFormModalOpen(false)}
                        isLoading={isLoading}
                    />
                )}
                {isDetailModalOpen && selectedExperiment && (
                    <ExperimentDetailView experiment={selectedExperiment} />
                )}
            </ExportedModal>
        </Card>
    );
};

export default ExperimentAutomationControl;
```