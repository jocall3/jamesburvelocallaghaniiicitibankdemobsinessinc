import React, { useState, useEffect, useReducer, useCallback, useMemo } from 'react';
import {
    PlayIcon, PauseIcon, StopIcon, ArrowPathIcon, PlusIcon, TrashIcon, PencilIcon, DocumentDuplicateIcon,
    ChevronDownIcon, ChevronUpIcon, ChartBarIcon, ListBulletIcon, Cog6ToothIcon, ClockIcon, InformationCircleIcon,
    BeakerIcon, ServerIcon, ExclamationTriangleIcon, CheckCircleIcon
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Card from '../ui/Card'; // Assuming a generic Card component exists
import Button from '../ui/Button'; // Assuming a generic Button component exists
import Input from '../ui/Input'; // Assuming a generic Input component exists
import Select from '../ui/Select'; // Assuming a generic Select component exists

// --- TYPE DEFINITIONS ---

type SimulationStatus = 'idle' | 'running' | 'paused' | 'finished' | 'error';

interface SimulationParameters {
    duration: number; // in seconds
    timeStep: number; // in seconds
    coolantFlowRate: number; // L/min
    ambientTemperature: number; // Celsius
    initialWorkload: number; // %
}

interface Scenario {
    id: string;
    name: string;
    description: string;
    lastModified: string;
    parameters: SimulationParameters;
}

interface TimeSeriesData {
    time: number;
    temperature: number;
    pressure: number;
    powerConsumption: number;
    efficiency: number;
}

interface SimulationKPIs {
    avgTemperature: number;
    peakTemperature: number;
    totalPowerConsumed: number;
    avgEfficiency: number;
    timeAboveThreshold: number;
}

interface SimulationResult {
    kpis: SimulationKPIs;
    timeSeries: TimeSeriesData[];
    events: { time: number; message: string }[];
}

interface SimulationState {
    status: SimulationStatus;
    progress: number;
    elapsedTime: number;
    results: SimulationResult | null;
    error?: string;
}

type ScenarioAction =
    | { type: 'ADD'; payload: Scenario }
    | { type: 'UPDATE'; payload: Scenario }
    | { type: 'DELETE'; payload: string }
    | { type: 'LOAD'; payload: Scenario[] };

// --- UTILITY & MOCK DATA ---

const generateUUID = (): string => `scn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const initialParameters: SimulationParameters = {
    duration: 300, // 5 minutes
    timeStep: 5,
    coolantFlowRate: 20,
    ambientTemperature: 25,
    initialWorkload: 50,
};

const MOCK_SCENARIOS: Scenario[] = [
    {
        id: generateUUID(),
        name: 'Baseline Operation',
        description: 'Standard operating conditions with moderate workload.',
        lastModified: new Date().toISOString(),
        parameters: { ...initialParameters },
    },
    {
        id: generateUUID(),
        name: 'High Workload Stress Test',
        description: 'Simulates a peak demand period to test system limits.',
        lastModified: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        parameters: { ...initialParameters, initialWorkload: 95, duration: 600 },
    },
    {
        id: generateUUID(),
        name: 'Hot Day Scenario',
        description: 'Evaluates performance with high ambient temperature.',
        lastModified: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        parameters: { ...initialParameters, ambientTemperature: 40 },
    },
];

// --- MOCK SIMULATION ENGINE ---
// In a real application, this would be a WebWorker or a backend service call.
const simulationEngine = {
    _interval: null as NodeJS.Timeout | null,
    _state: {} as any,
    run: (
        params: SimulationParameters,
        onProgress: (progress: number, elapsedTime: number, dataPoint: TimeSeriesData) => void,
        onComplete: (result: SimulationResult) => void,
        onError: (error: string) => void
    ) => {
        let time = 0;
        let temperature = params.ambientTemperature + 5;
        let pressure = 100;
        let workload = params.initialWorkload;

        const timeSeries: TimeSeriesData[] = [];
        const events: { time: number; message: string }[] = [];

        simulationEngine._state = {
            params,
            time,
            temperature,
            pressure,
            workload,
            timeSeries,
            events,
            onProgress,
            onComplete,
            onError
        };

        // Add a random event
        const eventTime = Math.floor(Math.random() * (params.duration / params.timeStep)) * params.timeStep;

        simulationEngine._interval = setInterval(() => {
            const state = simulationEngine._state;
            state.time += state.params.timeStep;

            // Simulate workload fluctuations
            state.workload += (Math.random() - 0.5) * 5;
            state.workload = Math.max(20, Math.min(100, state.workload));

            // Simulate temperature changes
            const tempChange = (state.workload / 20) - (state.params.coolantFlowRate / 10) + ((state.params.ambientTemperature - 20) / 10);
            state.temperature += tempChange * Math.random();
            state.temperature = Math.max(state.params.ambientTemperature, state.temperature);

            // Simulate pressure changes
            state.pressure = 100 + (state.workload / 10) + (state.temperature / 20);

            if (state.time === eventTime) {
                state.events.push({ time: state.time, message: 'Minor coolant leak detected and patched.' });
                state.pressure *= 0.95; // Pressure drop
            }
            if (state.temperature > 90 && !state.events.some(e => e.message.includes('overheating'))) {
                 state.events.push({ time: state.time, message: 'Warning: System overheating.' });
            }

            const powerConsumption = 50 + state.workload * 1.5 + (state.params.coolantFlowRate / 2);
            const efficiency = (state.workload / powerConsumption) * 100;

            const dataPoint: TimeSeriesData = {
                time: state.time,
                temperature: parseFloat(state.temperature.toFixed(2)),
                pressure: parseFloat(state.pressure.toFixed(2)),
                powerConsumption: parseFloat(powerConsumption.toFixed(2)),
                efficiency: parseFloat(efficiency.toFixed(2)),
            };
            state.timeSeries.push(dataPoint);
            
            const progress = (state.time / state.params.duration) * 100;
            state.onProgress(progress, state.time, dataPoint);

            if (state.time >= state.params.duration) {
                clearInterval(simulationEngine._interval!);
                
                const totalTemp = state.timeSeries.reduce((sum, dp) => sum + dp.temperature, 0);
                const peakTemp = Math.max(...state.timeSeries.map(dp => dp.temperature));
                const totalPower = state.timeSeries.reduce((sum, dp) => sum + dp.powerConsumption, 0) * (state.params.timeStep / 3600); // kWh
                const totalEfficiency = state.timeSeries.reduce((sum, dp) => sum + dp.efficiency, 0);
                const timeAboveThreshold = state.timeSeries.filter(dp => dp.temperature > 85).length * state.params.timeStep;

                const finalResult: SimulationResult = {
                    timeSeries: state.timeSeries,
                    events: state.events,
                    kpis: {
                        avgTemperature: parseFloat((totalTemp / state.timeSeries.length).toFixed(2)),
                        peakTemperature: parseFloat(peakTemp.toFixed(2)),
                        totalPowerConsumed: parseFloat(totalPower.toFixed(2)),
                        avgEfficiency: parseFloat((totalEfficiency / state.timeSeries.length).toFixed(2)),
                        timeAboveThreshold
                    },
                };
                state.onComplete(finalResult);
            }
        }, 200); // Speed up simulation for demo purposes
    },
    pause: () => {
        if (simulationEngine._interval) {
            clearInterval(simulationEngine._interval);
            simulationEngine._interval = null;
        }
    },
    resume: () => {
         if (!simulationEngine._interval && simulationEngine._state.time < simulationEngine._state.params.duration) {
             const state = simulationEngine._state;
             // Re-start the interval
             simulationEngine.run(state.params, state.onProgress, state.onComplete, state.onError);
         }
    },
    stop: () => {
        simulationEngine.pause();
        simulationEngine._state = {};
    }
};

// --- STATE MANAGEMENT ---

const scenariosReducer = (state: Scenario[], action: ScenarioAction): Scenario[] => {
    switch (action.type) {
        case 'ADD':
            return [...state, action.payload];
        case 'UPDATE':
            return state.map(s => s.id === action.payload.id ? action.payload : s);
        case 'DELETE':
            return state.filter(s => s.id !== action.payload);
        case 'LOAD':
            return action.payload;
        default:
            return state;
    }
};

// --- REUSABLE UI COMPONENTS ---

const KPIBox: React.FC<{ title: string; value: string | number; unit?: string; icon: React.ReactNode }> = ({ title, value, unit, icon }) => (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex items-center space-x-4">
        <div className="bg-gray-700 p-3 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-xl font-bold text-white">
                {value} <span className="text-base font-normal text-gray-400">{unit}</span>
            </p>
        </div>
    </div>
);

// --- SCENARIO & SIMULATION COMPONENTS ---

const ScenarioEditor: React.FC<{
    scenario: Scenario | null;
    onSave: (scenario: Scenario) => void;
    onCancel: () => void;
}> = ({ scenario, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Scenario | null>(scenario);

    useEffect(() => {
        setFormData(scenario);
    }, [scenario]);

    if (!formData) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handleParamChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                parameters: {
                    ...prev.parameters,
                    [name]: Number(value)
                }
            };
        });
    };

    const handleSave = () => {
        onSave({ ...formData, lastModified: new Date().toISOString() });
    };

    return (
        <Card title={formData.id.startsWith('new-') ? "Create New Scenario" : "Edit Scenario"} className="flex-shrink-0">
            <div className="space-y-4 p-4">
                <Input label="Scenario Name" name="name" value={formData.name} onChange={handleChange} />
                <Input as="textarea" label="Description" name="description" value={formData.description} onChange={handleChange} />

                <h3 className="text-lg font-semibold text-white pt-4 border-t border-gray-700">Simulation Parameters</h3>
                <div className="grid grid-cols-2 gap-4">
                    <Input label="Duration (s)" type="number" name="duration" value={formData.parameters.duration} onChange={handleParamChange} />
                    <Input label="Time Step (s)" type="number" name="timeStep" value={formData.parameters.timeStep} onChange={handleParamChange} />
                    <Input label="Coolant Flow (L/min)" type="number" name="coolantFlowRate" value={formData.parameters.coolantFlowRate} onChange={handleParamChange} />
                    <Input label="Ambient Temp (°C)" type="number" name="ambientTemperature" value={formData.parameters.ambientTemperature} onChange={handleParamChange} />
                    <Input label="Initial Workload (%)" type="number" name="initialWorkload" value={formData.parameters.initialWorkload} onChange={handleParamChange} />
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                    <Button onClick={onCancel} variant="secondary">Cancel</Button>
                    <Button onClick={handleSave}>Save Scenario</Button>
                </div>
            </div>
        </Card>
    );
};

const ResultsViewer: React.FC<{ results: SimulationResult | null }> = ({ results }) => {
    if (!results) {
        return (
            <Card title="Simulation Results">
                <div className="h-96 flex items-center justify-center text-gray-500">
                    <InformationCircleIcon className="h-8 w-8 mr-2" />
                    <p>Run a simulation to see results here.</p>
                </div>
            </Card>
        );
    }
    
    const kpis = [
        { title: 'Avg Temperature', value: results.kpis.avgTemperature, unit: '°C', icon: <BeakerIcon className="h-6 w-6 text-yellow-400"/> },
        { title: 'Peak Temperature', value: results.kpis.peakTemperature, unit: '°C', icon: <ExclamationTriangleIcon className="h-6 w-6 text-red-400"/> },
        { title: 'Total Power Consumed', value: results.kpis.totalPowerConsumed, unit: 'kWh', icon: <ServerIcon className="h-6 w-6 text-blue-400"/> },
        { title: 'Avg Efficiency', value: results.kpis.avgEfficiency, unit: '%', icon: <CheckCircleIcon className="h-6 w-6 text-green-400"/> },
        { title: 'Time Above Threshold (>85°C)', value: results.kpis.timeAboveThreshold, unit: 's', icon: <ClockIcon className="h-6 w-6 text-orange-400"/> },
    ];

    return (
        <Card title="Simulation Results" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {kpis.map(kpi => <KPIBox key={kpi.title} {...kpi}/>)}
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-2">System Performance Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={results.timeSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                        <XAxis dataKey="time" unit="s" stroke="#cbd5e0" />
                        <YAxis yAxisId="left" label={{ value: 'Temp (°C) / Pressure (kPa)', angle: -90, position: 'insideLeft', fill: '#cbd5e0' }} stroke="#cbd5e0"/>
                        <YAxis yAxisId="right" orientation="right" label={{ value: 'Efficiency (%)', angle: 90, position: 'insideRight', fill: '#cbd5e0' }} stroke="#cbd5e0" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#4a5568' }} />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#facc15" name="Temperature" dot={false} />
                        <Line yAxisId="left" type="monotone" dataKey="pressure" stroke="#f87171" name="Pressure" dot={false} />
                        <Line yAxisId="right" type="monotone" dataKey="efficiency" stroke="#4ade80" name="Efficiency" dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            
            {results.events.length > 0 && (
                <div>
                     <h3 className="text-lg font-semibold text-white mb-2">Simulation Events</h3>
                     <ul className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-2 max-h-40 overflow-y-auto">
                        {results.events.map(event => (
                            <li key={event.time} className="text-sm text-gray-300">
                                <span className="font-semibold text-cyan-400">T+{event.time}s:</span> {event.message}
                            </li>
                        ))}
                     </ul>
                </div>
            )}
        </Card>
    );
};


// --- MAIN COMPONENT ---

const ScenarioModeler: React.FC = () => {
    const [scenarios, dispatch] = useReducer(scenariosReducer, MOCK_SCENARIOS);
    const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
    const [simulationState, setSimulationState] = useState<SimulationState>({
        status: 'idle',
        progress: 0,
        elapsedTime: 0,
        results: null,
    });

    const handleRun = useCallback(() => {
        if (!activeScenario) return;

        setSimulationState({
            status: 'running',
            progress: 0,
            elapsedTime: 0,
            results: null, // Clear previous results
        });
        
        simulationEngine.run(
            activeScenario.parameters,
            (progress, elapsedTime) => {
                 setSimulationState(prev => ({ ...prev, progress, elapsedTime }));
            },
            (finalResult) => {
                 setSimulationState(prev => ({ ...prev, status: 'finished', progress: 100, results: finalResult }));
            },
            (error) => {
                setSimulationState(prev => ({ ...prev, status: 'error', error }));
            }
        );
    }, [activeScenario]);

    const handlePause = () => {
        simulationEngine.pause();
        setSimulationState(prev => ({ ...prev, status: 'paused' }));
    };

    const handleResume = () => {
        simulationEngine.resume();
        setSimulationState(prev => ({ ...prev, status: 'running' }));
    };

    const handleStop = () => {
        simulationEngine.stop();
        setSimulationState({
            status: 'idle',
            progress: 0,
            elapsedTime: 0,
            results: simulationState.results // Keep results after stopping
        });
    };

    const handleSaveScenario = (scenario: Scenario) => {
        if (scenario.id.startsWith('new-')) {
            dispatch({ type: 'ADD', payload: { ...scenario, id: generateUUID() } });
        } else {
            dispatch({ type: 'UPDATE', payload: scenario });
        }
        setActiveScenario(null);
    };
    
    const handleNewScenario = () => {
        setActiveScenario({
            id: `new-${Date.now()}`,
            name: 'New Scenario',
            description: '',
            lastModified: new Date().toISOString(),
            parameters: initialParameters,
        });
    };

    const handleDuplicateScenario = (scenario: Scenario) => {
         const newScenario = {
             ...scenario,
             id: `new-${Date.now()}`,
             name: `${scenario.name} (Copy)`,
         };
         setActiveScenario(newScenario);
    };
    
    const handleDeleteScenario = (id: string) => {
        if(window.confirm('Are you sure you want to delete this scenario?')) {
            dispatch({ type: 'DELETE', payload: id });
            if(activeScenario?.id === id) {
                setActiveScenario(null);
            }
        }
    };


    const isSimulationActive = useMemo(() => ['running', 'paused'].includes(simulationState.status), [simulationState.status]);

    return (
        <div className="p-6 bg-gray-900 text-white min-h-screen font-sans">
            <header className="mb-6">
                <h1 className="text-3xl font-bold">Digital Twin Scenario Modeler</h1>
                <p className="text-gray-400">Define, run, and analyze simulation scenarios for your system.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Scenarios & Editor */}
                <div className="lg:col-span-1 space-y-6">
                    <Card title="Scenario Library" actions={<Button onClick={handleNewScenario}><PlusIcon className="h-5 w-5 mr-2"/> New</Button>}>
                         <ul className="space-y-2 p-4 max-h-64 overflow-y-auto">
                            {scenarios.map(s => (
                                <li key={s.id} className={`p-3 rounded-lg border-l-4 cursor-pointer hover:bg-gray-700/50 ${activeScenario?.id === s.id ? 'bg-gray-700 border-cyan-500' : 'bg-gray-800 border-gray-600'}`}>
                                    <div className="flex justify-between items-start">
                                        <div onClick={() => setActiveScenario(s)}>
                                            <p className="font-semibold text-white">{s.name}</p>
                                            <p className="text-xs text-gray-400">Modified: {new Date(s.lastModified).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex space-x-1 flex-shrink-0">
                                            <Button size="sm" variant="ghost" onClick={() => handleDuplicateScenario(s)} title="Duplicate"><DocumentDuplicateIcon className="h-4 w-4"/></Button>
                                            <Button size="sm" variant="ghost" onClick={() => setActiveScenario(s)} title="Edit"><PencilIcon className="h-4 w-4"/></Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDeleteScenario(s.id)} title="Delete"><TrashIcon className="h-4 w-4 text-red-400"/></Button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                         </ul>
                    </Card>
                    
                    {activeScenario && (
                        <ScenarioEditor
                            scenario={activeScenario}
                            onSave={handleSaveScenario}
                            onCancel={() => setActiveScenario(null)}
                        />
                    )}

                </div>

                {/* Right Column: Simulation & Results */}
                <div className="lg:col-span-2 space-y-6">
                     <Card title="Simulation Control">
                        <div className="p-4 space-y-4">
                             <div className="flex items-center justify-between">
                                <span className="text-lg font-medium">Scenario: <span className="text-cyan-400">{activeScenario?.name || 'None Selected'}</span></span>
                                 <div className="flex space-x-2">
                                     <Button onClick={handleRun} disabled={!activeScenario || isSimulationActive}><PlayIcon className="h-5 w-5 mr-2"/> Run</Button>
                                     {simulationState.status === 'running' && <Button onClick={handlePause} variant="secondary"><PauseIcon className="h-5 w-5 mr-2"/> Pause</Button>}
                                     {simulationState.status === 'paused' && <Button onClick={handleResume} variant="secondary"><PlayIcon className="h-5 w-5 mr-2"/> Resume</Button>}
                                     <Button onClick={handleStop} disabled={!isSimulationActive} variant="danger"><StopIcon className="h-5 w-5 mr-2"/> Stop</Button>
                                 </div>
                             </div>
                             {isSimulationActive || simulationState.status === 'finished' ? (
                                <>
                                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                                        <div className="bg-cyan-600 h-2.5 rounded-full" style={{ width: `${simulationState.progress}%` }}></div>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-400">
                                        <span>Status: <span className="font-semibold text-white capitalize">{simulationState.status}</span></span>
                                        <span>Elapsed Time: <span className="font-semibold text-white">{simulationState.elapsedTime}s / {activeScenario?.parameters.duration}s</span></span>
                                    </div>
                                </>
                             ): (
                                <p className="text-center text-gray-500 py-4">Select a scenario and click 'Run' to start a simulation.</p>
                             )}
                        </div>
                     </Card>
                     
                     <ResultsViewer results={simulationState.results} />
                </div>
            </div>
        </div>
    );
};

export default ScenarioModeler;