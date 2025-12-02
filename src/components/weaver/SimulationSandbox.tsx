```typescript
import React, { useState, useContext, useCallback, useMemo, useEffect } from 'react';
import { AIContext, AIContextState, AgentState, AITask, QuantumCircuitJob, DigitalTwinSensorData, FederatedLearningNodeStatus, AIModelConfig, ToolDescriptor, AIModelType, AgentStatus, SimulationConfig } from './AIContext'; // Assuming AIContext is defined here
import { Card, Input, Button, Select, Checkbox, Toggle } from './UIComponents'; // Mock UI components
import { generateDummyAgent, generateDummyTask, generateDummyQuantumJob, generateDummyDigitalTwin, generateDummyFederatedNode, generateDummyModel, generateDummyTool } from './SimulationUtils'; // Utility for dummy data

interface SandboxState {
    simulationRunning: boolean;
    simulationError: string | null;
    activeTab: 'agents' | 'models' | 'tools' | 'quantum' | 'digital_twins' | 'federated_learning';
    selectedAgentId: string | null;
    selectedModelId: string | null;
    selectedToolId: string | null;
    selectedTwinId: string | null;
    selectedFederatedNodeId: string | null;
    // Inputs for running simulations/tasks
    agentTaskInputs: { agentId: string; goal: string; priority?: number; modelId?: string } | null;
    modelSimInputs: { modelId: string; prompt: string } | null;
    toolSimInputs: { toolId: string; args: Record<string, any> } | null;
    quantumSimInputs: { circuit: string; provider?: QuantumCircuitJob['provider']; shots?: number } | null;
    digitalTwinSimInputs: { twinId: string; config: SimulationConfig } | null;
    federatedLearningSimInputs: { nodeId: string; config?: Record<string, any> } | null;
}

const initialSandboxState: SandboxState = {
    simulationRunning: false,
    simulationError: null,
    activeTab: 'agents',
    selectedAgentId: null,
    selectedModelId: null,
    selectedToolId: null,
    selectedTwinId: null,
    selectedFederatedNodeId: null,
    agentTaskInputs: null,
    modelSimInputs: null,
    toolSimInputs: null,
    quantumSimInputs: null,
    digitalTwinSimInputs: null,
    federatedLearningSimInputs: null,
};

const sandboxReducer = (state: SandboxState, action: { type: string; payload: any }): SandboxState => {
    switch (action.type) {
        case 'SET_TAB':
            return { ...state, activeTab: action.payload, simulationRunning: false, simulationError: null };
        case 'SELECT_AGENT':
            return { ...state, selectedAgentId: action.payload, agentTaskInputs: { agentId: action.payload, goal: 'Default goal', priority: 5 } };
        case 'SELECT_MODEL':
            return { ...state, selectedModelId: action.payload, modelSimInputs: { modelId: action.payload, prompt: 'Generate a creative text.' } };
        case 'SELECT_TOOL':
            return { ...state, selectedToolId: action.payload, toolSimInputs: { toolId: action.payload, args: {} } };
        case 'SELECT_TWIN':
            return { ...state, selectedTwinId: action.payload, digitalTwinSimInputs: { twinId: action.payload, config: { durationHours: 24 } } };
        case 'SELECT_FEDERATED_NODE':
            return { ...state, selectedFederatedNodeId: action.payload, federatedLearningSimInputs: { nodeId: action.payload } };
        case 'UPDATE_SIM_INPUT':
            return { ...state, [action.payload.field]: action.payload.value };
        case 'SET_SIMULATION_STATUS':
            return { ...state, simulationRunning: action.payload.running, simulationError: action.payload.error };
        default:
            return state;
    }
};

const SimulationSandbox: React.FC = () => {
    const aiContext = useContext(AIContext);
    if (!aiContext) throw new Error("SimulationSandbox must be used within an AIContextProvider");

    const {
        state: aiState,
        // Agent functions
        createAgent, getAgentState, updateAgentState, assignTaskToAgent, executeAgentTask,
        // Model functions
        fetchAvailableModels, selectActiveModel, getModelConfig, generateText, generateImage,
        // Tool functions
        registerTool, unregisterTool, callAgentTool,
        // Quantum functions
        executeQuantumCircuit, getQuantumJobStatus,
        // Digital Twin functions
        registerDigitalTwin, updateDigitalTwinSensorData, simulateDigitalTwinBehavior,
        // Federated Learning functions
        enableFederatedLearning, getFederatedLearningNodeStatus,
        // Global context functions
        publishAIEvent
    } = aiContext;

    const [sandboxState, dispatch] = useReducer(sandboxReducer, initialSandboxState);

    // Load initial data for dropdowns and selections
    useEffect(() => {
        fetchAvailableModels().then(models => {
            if (models.length > 0) {
                dispatch({ type: 'SELECT_MODEL', payload: models[0].id });
            }
        });
        // Simulate registering some dummy tools and agents if not already present
        if (aiState.toolRegistry.length === 0) {
            const dummyTools = [generateDummyTool('web_search'), generateDummyTool('code_interpreter')];
            dummyTools.forEach(tool => registerTool(tool));
        }
        if (aiState.agents.length === 0) {
            createAgent('DefaultAgent', { description: 'A general-purpose AI agent', traits: {}, communicationStyle: 'analytical' }, [aiState.availableModels[0]?.id || 'gpt-4-turbo']).then(agent => {
                dispatch({ type: 'SELECT_AGENT', payload: agent.id });
            });
        }
        if (aiState.digitalTwinRegistry['asset-123'] === undefined) {
            registerDigitalTwin('asset-123', 'Turbine', [{ sensorId: 'temp-1', dataType: 'temperature', value: 25, unit: 'C', status: 'normal', thresholds: { warning: 80, critical: 95 } }]);
        }
        if (aiState.federatedLearningStatus.nodes.length === 0) {
            // Simulate some federated nodes
            const dummyNodes = [generateDummyFederatedNode('node-1'), generateDummyFederatedNode('node-2')];
            // In a real scenario, this might come from a `getFederatedLearningNodeStatus` call
            // For simulation, we directly set it in the state (if context allowed direct state mutation or a specific action)
            // For now, it's just illustrative
        }

    }, [fetchAvailableModels, registerTool, createAgent, registerDigitalTwin, aiState.toolRegistry.length, aiState.agents.length, aiState.digitalTwinRegistry, aiState.federatedLearningStatus.nodes.length]);

    // Agent simulation handler
    const handleRunAgentTask = async () => {
        if (!sandboxState.agentTaskInputs || !sandboxState.selectedAgentId) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            await assignTaskToAgent(sandboxState.selectedAgentId, { goal: sandboxState.agentTaskInputs.goal, priority: sandboxState.agentTaskInputs.priority, modelId: sandboxState.agentTaskInputs.modelId });
            const task = aiState.agentTaskQueue.find(t => t.assignedAgentId === sandboxState.selectedAgentId && t.status === 'pending'); // Find the newly assigned task
            if (task) {
                await executeAgentTask(task.id);
                dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
                publishAIEvent('simulation_run_agent_task', { agentId: sandboxState.selectedAgentId, goal: sandboxState.agentTaskInputs.goal, success: true });
            } else {
                throw new Error("Failed to find assigned task.");
            }
        } catch (error: any) {
            console.error("Agent task simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_agent_task', { agentId: sandboxState.selectedAgentId, goal: sandboxState.agentTaskInputs.goal, success: false, error: error.message });
        }
    };

    // Model simulation handler
    const handleRunModelSim = async () => {
        if (!sandboxState.modelSimInputs) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            const { modelId, prompt } = sandboxState.modelSimInputs;
            const modelType = aiState.availableModels.find(m => m.id === modelId)?.type;
            let result: any;

            switch (modelType) {
                case AIModelType.LLM:
                case AIModelType.Multimodal:
                case AIModelType.Embedding:
                    result = await generateText(prompt, { modelId });
                    break;
                case AIModelType.Vision:
                    result = await analyzeImage(prompt, prompt, { modelId }); // Using prompt as image URL for simulation
                    break;
                default:
                    result = await generateText(prompt, { modelId });
            }
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
            publishAIEvent('simulation_run_model', { modelId, prompt: prompt.substring(0, 30), success: true });
            console.log(`Model simulation result:`, result);
        } catch (error: any) {
            console.error("Model simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_model', { modelId: sandboxState.modelSimInputs?.modelId, success: false, error: error.message });
        }
    };

    // Tool simulation handler
    const handleRunToolSim = async () => {
        if (!sandboxState.toolSimInputs || !sandboxState.selectedToolId) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            const { toolId, args } = sandboxState.toolSimInputs;
            const result = await callAgentTool('simulation-agent', toolId, args); // Assume a simulation agent is calling the tool
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
            publishAIEvent('simulation_run_tool', { toolId, args, success: true });
            console.log(`Tool simulation result for ${toolId}:`, result);
        } catch (error: any) {
            console.error("Tool simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_tool', { toolId: sandboxState.selectedToolId, success: false, error: error.message });
        }
    };

    // Quantum simulation handler
    const handleRunQuantumSim = async () => {
        if (!sandboxState.quantumSimInputs) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            const { circuit, provider, shots } = sandboxState.quantumSimInputs;
            const job = await executeQuantumCircuit(circuit, { provider, shots });
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
            publishAIEvent('simulation_run_quantum', { jobId: job.jobId, provider, status: job.status, success: true });
            console.log(`Quantum simulation job submitted: ${job.jobId} (${job.status})`);
        } catch (error: any) {
            console.error("Quantum simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_quantum', { success: false, error: error.message });
        }
    };

    // Digital Twin simulation handler
    const handleRunDigitalTwinSim = async () => {
        if (!sandboxState.digitalTwinSimInputs || !sandboxState.selectedTwinId) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            const { twinId, config } = sandboxState.digitalTwinSimInputs;
            const result = await simulateDigitalTwinBehavior(twinId, config);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
            publishAIEvent('simulation_run_digital_twin', { twinId, outcome: result.outcome.substring(0, 50), success: true });
            console.log(`Digital Twin simulation result for ${twinId}:`, result);
        } catch (error: any) {
            console.error("Digital Twin simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_digital_twin', { twinId: sandboxState.selectedTwinId, success: false, error: error.message });
        }
    };

    // Federated Learning simulation handler
    const handleRunFederatedLearningSim = async () => {
        if (!sandboxState.federatedLearningSimInputs || !sandboxState.selectedFederatedNodeId) return;
        dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: true, error: null } });
        try {
            const { nodeId, config } = sandboxState.federatedLearningSimInputs;
            // For simulation, we might update the node status or log participation
            await enableFederatedLearning(true, { nodeId: nodeId }); // Simplified simulation
            // Update node status in state if possible or just log event
            console.log(`Simulated federated learning participation for node ${nodeId}.`);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false } });
            publishAIEvent('simulation_run_federated_learning', { nodeId, success: true });
        } catch (error: any) {
            console.error("Federated Learning simulation failed:", error);
            dispatch({ type: 'SET_SIMULATION_STATUS', payload: { running: false, error: error.message } });
            publishAIEvent('simulation_run_federated_learning', { nodeId: sandboxState.selectedFederatedNodeId, success: false, error: error.message });
        }
    };

    // Render components based on active tab
    const renderTabContent = () => {
        switch (sandboxState.activeTab) {
            case 'agents':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Agent Behavior</h3>
                        <div className="grid grid-cols-1 md:grid-grid-cols-2 gap-4">
                            <Select
                                label="Select Agent"
                                options={aiState.agents.map(agent => ({ value: agent.id, label: agent.name }))}
                                value={sandboxState.selectedAgentId || ''}
                                onChange={(e) => dispatch({ type: 'SELECT_AGENT', payload: e.target.value })}
                            />
                            {sandboxState.selectedAgentId && (
                                <>
                                    <Input
                                        label="Task Goal"
                                        value={sandboxState.agentTaskInputs?.goal || ''}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'agentTaskInputs', value: { ...sandboxState.agentTaskInputs, goal: e.target.value } } })}
                                    />
                                    <Select
                                        label="Task Priority"
                                        options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(p => ({ value: p, label: p }))}
                                        value={sandboxState.agentTaskInputs?.priority?.toString() || '5'}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'agentTaskInputs', value: { ...sandboxState.agentTaskInputs, priority: parseInt(e.target.value) } } })}
                                    />
                                    <Select
                                        label="Preferred Model (Optional)"
                                        options={[{ value: '', label: 'Default' }].concat(aiState.availableModels.map(model => ({ value: model.id, label: model.name })))}
                                        value={sandboxState.agentTaskInputs?.modelId || ''}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'agentTaskInputs', value: { ...sandboxState.agentTaskInputs, modelId: e.target.value || undefined } } })}
                                    />
                                    <Button onClick={handleRunAgentTask} disabled={!sandboxState.selectedAgentId || sandboxState.simulationRunning}>
                                        {sandboxState.simulationRunning ? 'Running...' : 'Run Agent Task Simulation'}
                                    </Button>
                                    {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                                </>
                            )}
                        </div>
                    </div>
                );
            case 'models':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Model Interaction</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Select Model"
                                options={aiState.availableModels.map(model => ({ value: model.id, label: `${model.name} (${model.type})` }))}
                                value={sandboxState.selectedModelId || ''}
                                onChange={(e) => dispatch({ type: 'SELECT_MODEL', payload: e.target.value })}
                            />
                            {sandboxState.selectedModelId && (
                                <>
                                    <Input
                                        label="Prompt / Input Data"
                                        type="textarea"
                                        value={sandboxState.modelSimInputs?.prompt || ''}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'modelSimInputs', value: { ...sandboxState.modelSimInputs, prompt: e.target.value } } })}
                                    />
                                    <Button onClick={handleRunModelSim} disabled={!sandboxState.selectedModelId || sandboxState.simulationRunning}>
                                        {sandboxState.simulationRunning ? 'Running...' : `Run ${aiState.availableModels.find(m => m.id === sandboxState.selectedModelId)?.type || 'Model'} Simulation`}
                                    </Button>
                                    {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                                </>
                            )}
                        </div>
                    </div>
                );
            case 'tools':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Tool Usage</h3>
                        <div className="grid grid-cols-1 md:grid-grid-cols-2 gap-4">
                            <Select
                                label="Select Tool"
                                options={aiState.toolRegistry.map(tool => ({ value: tool.id, label: tool.name }))}
                                value={sandboxState.selectedToolId || ''}
                                onChange={(e) => dispatch({ type: 'SELECT_TOOL', payload: e.target.value })}
                            />
                            {sandboxState.selectedToolId && (
                                <>
                                    <Input
                                        label="Tool Arguments (JSON)"
                                        type="textarea"
                                        value={JSON.stringify(sandboxState.toolSimInputs?.args || {}, null, 2)}
                                        onChange={(e) => {
                                            try {
                                                dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'toolSimInputs', value: { ...sandboxState.toolSimInputs, args: JSON.parse(e.target.value) } } });
                                            } catch (err) { /* Ignore invalid JSON */ }
                                        }}
                                    />
                                    <Button onClick={handleRunToolSim} disabled={!sandboxState.selectedToolId || sandboxState.simulationRunning}>
                                        {sandboxState.simulationRunning ? 'Running...' : 'Run Tool Simulation'}
                                    </Button>
                                    {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                                </>
                            )}
                        </div>
                    </div>
                );
            case 'quantum':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Quantum Circuit</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Circuit Definition (e.g., QASM)"
                                type="textarea"
                                value={sandboxState.quantumSimInputs?.circuit || 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\nh q[0];\ncx q[0],q[1];\n'}
                                onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'quantumSimInputs', value: { ...sandboxState.quantumSimInputs, circuit: e.target.value } } })}
                            />
                            <Select
                                label="Provider"
                                options={[{ value: 'Simulated', label: 'Simulated' }, { value: 'IBM_Quantum', label: 'IBM Quantum' }, { value: 'Azure_Quantum', label: 'Azure Quantum' }]}
                                value={sandboxState.quantumSimInputs?.provider || 'Simulated'}
                                onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'quantumSimInputs', value: { ...sandboxState.quantumSimInputs, provider: e.target.value } } })}
                            />
                            <Input
                                label="Shots"
                                type="number"
                                value={sandboxState.quantumSimInputs?.shots?.toString() || '1024'}
                                onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'quantumSimInputs', value: { ...sandboxState.quantumSimInputs, shots: parseInt(e.target.value) } } })}
                            />
                            <Button onClick={handleRunQuantumSim} disabled={sandboxState.simulationRunning}>
                                {sandboxState.simulationRunning ? 'Running...' : 'Run Quantum Simulation'}
                            </Button>
                            {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                        </div>
                    </div>
                );
            case 'digital_twins':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Digital Twin Behavior</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Select Digital Twin"
                                options={Object.entries(aiState.digitalTwinRegistry).map(([id, twin]) => ({ value: id, label: `${twin.assetType} - ${twin.twinId}` }))}
                                value={sandboxState.selectedTwinId || ''}
                                onChange={(e) => dispatch({ type: 'SELECT_TWIN', payload: e.target.value })}
                            />
                            {sandboxState.selectedTwinId && (
                                <>
                                    <Input
                                        label="Simulation Duration (Hours)"
                                        type="number"
                                        value={sandboxState.digitalTwinSimInputs?.config?.durationHours?.toString() || '24'}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'digitalTwinSimInputs', value: { ...sandboxState.digitalTwinSimInputs, config: { durationHours: parseInt(e.target.value) } } } })}
                                    />
                                    <Button onClick={handleRunDigitalTwinSim} disabled={!sandboxState.selectedTwinId || sandboxState.simulationRunning}>
                                        {sandboxState.simulationRunning ? 'Running...' : 'Run Digital Twin Simulation'}
                                    </Button>
                                    {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                                </>
                            )}
                        </div>
                    </div>
                );
            case 'federated_learning':
                return (
                    <div className="p-4">
                        <h3 className="text-xl font-semibold mb-3 text-white">Simulate Federated Learning Participation</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Select Federated Node"
                                options={aiState.federatedLearningStatus.nodes.map(node => ({ value: node.nodeId, label: `${node.nodeId} (${node.healthScore}% health)` }))}
                                value={sandboxState.selectedFederatedNodeId || ''}
                                onChange={(e) => dispatch({ type: 'SELECT_FEDERATED_NODE', payload: e.target.value })}
                            />
                            {sandboxState.selectedFederatedNodeId && (
                                <>
                                    <Input
                                        label="Simulation Rounds (Optional)"
                                        type="number"
                                        value={sandboxState.federatedLearningSimInputs?.config?.rounds?.toString() || '5'}
                                        onChange={(e) => dispatch({ type: 'UPDATE_SIM_INPUT', payload: { field: 'federatedLearningSimInputs', value: { ...sandboxState.federatedLearningSimInputs, config: { rounds: parseInt(e.target.value) } } } })}
                                    />
                                    <Button onClick={handleRunFederatedLearningSim} disabled={!sandboxState.selectedFederatedNodeId || sandboxState.simulationRunning}>
                                        {sandboxState.simulationRunning ? 'Running...' : 'Simulate FL Participation'}
                                    </Button>
                                    {sandboxState.simulationError && <p className="text-red-500 col-span-2">Error: {sandboxState.simulationError}</p>}
                                </>
                            )}
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    // Tabs for different simulation types
    const TabButton: React.FC<{ tab: SandboxState['activeTab']; label: string }> = ({ tab, label }) => (
        <button
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab })}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium ${sandboxState.activeTab === tab
                ? 'bg-gray-700 text-white border-t border-l border-r border-gray-600'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
        >
            {label}
        </button>
    );

    return (
        <div className="p-6 bg-gray-900 min-h-screen">
            <h1 className="text-4xl font-bold mb-8 text-white text-center">AI Simulation Sandbox</h1>
            <div className="flex space-x-1 border-b border-gray-600 mb-6">
                <TabButton tab="agents" label="Agents" />
                <TabButton tab="models" label="Models" />
                <TabButton tab="tools" label="Tools" />
                <TabButton tab="quantum" label="Quantum Computing" />
                <TabButton tab="digital_twins" label="Digital Twins" />
                <TabButton tab="federated_learning" label="Federated Learning" />
            </div>

            <Card className="shadow-xl">
                {renderTabContent()}
            </Card>

            {/* Displaying some context state */}
            <div className="mt-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold mb-3 text-white">Current AI Context Snapshot</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
                    <p>Active Model: <span className="font-medium text-white">{aiState.activeModelId || 'None selected'}</span></p>
                    <p>Active Agent: <span className="font-medium text-white">{aiState.activeAgentId ? aiState.agents.find(a => a.id === aiState.activeAgentId)?.name : 'None selected'}</span></p>
                    <p>Autonomous Agents: <span className={`font-medium ${aiState.autonomousAgentsEnabled ? 'text-green-400' : 'text-red-400'}`}>{aiState.autonomousAgentsEnabled ? 'Enabled' : 'Disabled'}</span></p>
                    <p>Total Models: <span className="font-medium text-white">{aiState.availableModels.length}</span></p>
                    <p>Total Agents: <span className="font-medium text-white">{aiState.agents.length}</span></p>
                    <p>Total Tools: <span className="font-medium text-white">{aiState.toolRegistry.length}</span></p>
                    <p>Knowledge Bases: <span className="font-medium text-white">{aiState.knowledgeBases.length}</span></p>
                    <p>Security Policies: <span className="font-medium text-white">{aiState.securityPolicies.length}</span></p>
                    <p>Ethical Score: <span className="font-medium text-white">{aiState.ethicsComplianceScore}%</span></p>
                </div>
            </div>
        </div>
    );
};

export default SimulationSandbox;
```