import React, { useContext, useMemo, useState, useEffect, useCallback, createContext, useRef } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { FunnelChart, Funnel, Tooltip, ResponsiveContainer, LabelList, PieChart, Pie, Cell, BarChart, XAxis, YAxis, Bar, Legend, CartesianGrid, LineChart, Line } from 'recharts';
import { GoogleGenAI } from "@google/genai";
import type { SalesDeal } from '../../../../types';
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';

// Icon Imports
import {
    ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilSquareIcon, ChartBarIcon, ListBulletIcon, DocumentTextIcon, Cog8ToothIcon, ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon, TrophyIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon, ServerStackIcon, BoltIcon, CloudArrowUpIcon, ShieldExclamationIcon, CpuChipIcon
} from '@heroicons/react/24/outline';

// Assuming standard components exist based on imports (Modal, Input, Select, Button)

// --- Data Fabric Types ---
export type DataModule = {
    id: string;
    name: string;
    category: 'Sales' | 'Marketing' | 'Finance' | 'HR' | 'Operations' | 'Platform' | 'External';
    status: 'Operational' | 'Degraded' | 'Offline' | 'Warning';
    dataVolumePerDay: number; // in GB
    description: string;
    position: { x: number; y: number; }; // Percentage coordinates (0-100)
    icon: React.ElementType;
};

export type DataFlow = {
    id: string;
    sourceId: string;
    targetId: string;
    baseLatencyMs: number;
    currentLatencyMs: number;
    volumeBps: number;
    status: 'High Load' | 'Normal' | 'Slow';
    criticality: 'High' | 'Medium' | 'Low';
};

// --- Mock Data ---
const MODULES: DataModule[] = [
    { id: 'M1', name: 'CRM System (Sales)', category: 'Sales', status: 'Operational', dataVolumePerDay: 120, description: 'Source of truth for all customer interactions and deals.', position: { x: 15, y: 30 }, icon: FunnelIcon },
    { id: 'M2', name: 'Marketing Automation', category: 'Marketing', status: 'Operational', dataVolumePerDay: 80, description: 'Manages campaigns, leads, and engagement scoring.', position: { x: 15, y: 70 }, icon: RocketLaunchIcon },
    { id: 'M3', name: 'ERP/Accounting', category: 'Finance', status: 'Operational', dataVolumePerDay: 250, description: 'Financial transactions, budgeting, and reporting.', position: { x: 50, y: 90 }, icon: CurrencyDollarIcon },
    { id: 'M4', name: 'HRIS/Payroll', category: 'HR', status: 'Operational', dataVolumePerDay: 30, description: 'Employee data management.', position: { x: 85, y: 70 }, icon: UserIcon },
    { id: 'M5', name: 'Data Lake/Fabric Core', category: 'Platform', status: 'Operational', dataVolumePerDay: 500, description: 'Central ingestion and transformation layer.', position: { x: 50, y: 50 }, icon: ServerStackIcon },
    { id: 'M6', name: 'Customer Portal', category: 'Sales', status: 'Warning', dataVolumePerDay: 50, description: 'Frontend customer access to data and documents.', position: { x: 85, y: 30 }, icon: InformationCircleIcon },
    { id: 'M7', name: 'External Market Data', category: 'External', status: 'Degraded', dataVolumePerDay: 10, description: 'Third-party data feed for enrichment.', position: { x: 30, y: 10 }, icon: CloudArrowUpIcon },
    { id: 'M8', name: 'Inventory Management', category: 'Operations', status: 'Offline', dataVolumePerDay: 100, description: 'Real-time stock levels and logistics data.', position: { x: 70, y: 10 }, icon: Cog8ToothIcon },
    { id: 'M9', name: 'AI/ML Engine', category: 'Platform', status: 'Operational', dataVolumePerDay: 60, description: 'Runs predictive models and generates insights.', position: { x: 30, y: 90 }, icon: CpuChipIcon },
];

const INITIAL_FLOWS: DataFlow[] = [
    { id: 'F1', sourceId: 'M1', targetId: 'M5', baseLatencyMs: 50, currentLatencyMs: 50, volumeBps: 5000000, status: 'Normal', criticality: 'High' },
    { id: 'F2', sourceId: 'M2', targetId: 'M5', baseLatencyMs: 70, currentLatencyMs: 70, volumeBps: 3000000, status: 'Normal', criticality: 'Medium' },
    { id: 'F3', sourceId: 'M5', targetId: 'M3', baseLatencyMs: 100, currentLatencyMs: 100, volumeBps: 8000000, status: 'Normal', criticality: 'High' },
    { id: 'F4', sourceId: 'M7', targetId: 'M1', baseLatencyMs: 200, currentLatencyMs: 200, volumeBps: 500000, status: 'Slow', criticality: 'Low' },
    { id: 'F5', sourceId: 'M5', targetId: 'M6', baseLatencyMs: 60, currentLatencyMs: 60, volumeBps: 1000000, status: 'Normal', criticality: 'Medium' },
    { id: 'F6', sourceId: 'M3', targetId: 'M8', baseLatencyMs: 40, currentLatencyMs: 40, volumeBps: 4000000, status: 'Normal', criticality: 'High' },
    { id: 'F7', sourceId: 'M5', targetId: 'M9', baseLatencyMs: 80, currentLatencyMs: 80, volumeBps: 2000000, status: 'Normal', criticality: 'Medium' },
    { id: 'F8', sourceId: 'M9', targetId: 'M1', baseLatencyMs: 120, currentLatencyMs: 120, volumeBps: 1500000, status: 'Normal', criticality: 'High' },
];

// --- Utility Functions ---

const getStatusColorClass = (status: DataModule['status'] | DataFlow['status'], type: 'module' | 'flow') => {
    switch (status) {
        case 'Operational':
        case 'Normal':
            return type === 'module' ? 'bg-green-600 ring-green-400' : 'stroke-green-500';
        case 'Warning':
        case 'Slow':
            return type === 'module' ? 'bg-yellow-600 ring-yellow-400' : 'stroke-yellow-500';
        case 'Degraded':
        case 'High Load':
            return type === 'module' ? 'bg-orange-600 ring-orange-400' : 'stroke-orange-500';
        case 'Offline':
            return type === 'module' ? 'bg-red-600 ring-red-400' : 'stroke-red-500';
        default:
            return type === 'module' ? 'bg-gray-600 ring-gray-400' : 'stroke-gray-500';
    }
};

const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B/s';
    const k = 1000;
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s', 'TB/s'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// --- Helper Components ---

const DataDisplay: React.FC<{ label: string; value: string | number | JSX.Element }> = ({ label, value }) => (
    <div className="flex justify-between py-1 border-b border-gray-700/50">
        <span className="text-sm font-medium text-gray-400">{label}</span>
        <span className="text-sm text-white">{value}</span>
    </div>
);

interface ModuleNodeProps {
    module: DataModule;
    onClick: (module: DataModule) => void;
}

const ModuleNode: React.FC<ModuleNodeProps> = ({ module, onClick }) => {
    const statusColor = getStatusColorClass(module.status, 'module');

    return (
        <div
            className={`module-node absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-[1.05] z-10`}
            data-module-id={module.id}
            style={{ left: `${module.position.x}%`, top: `${module.position.y}%` }}
            onClick={() => onClick(module)}
        >
            <div className="flex flex-col items-center p-3 rounded-lg shadow-xl bg-gray-700/90 border border-gray-600 w-32 h-20 text-center relative hover:border-cyan-400">
                <div className={`absolute top-0 right-0 m-1 w-3 h-3 rounded-full ring-2 ${statusColor}`}></div>
                <module.icon className={`h-6 w-6 mb-1 ${statusColor.split(' ')[0].replace('bg-', 'text-')}`} />
                <p className="text-xs font-semibold text-white truncate w-full">{module.name}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{module.category}</p>
            </div>
        </div>
    );
};

interface DataFlowEdgeProps {
    flow: DataFlow;
    modules: DataModule[];
    containerRef: React.RefObject<HTMLDivElement>;
    onFlowClick: (flow: DataFlow) => void;
}

const DataFlowEdge: React.FC<DataFlowEdgeProps> = ({ flow, modules, containerRef, onFlowClick }) => {
    const [start, setStart] = useState({ x: 0, y: 0 });
    const [end, setEnd] = useState({ x: 0, y: 0 });

    const sourceModule = modules.find(m => m.id === flow.sourceId);
    const targetModule = modules.find(m => m.id === flow.targetId);

    const updateCoordinates = useCallback(() => {
        if (containerRef.current && sourceModule && targetModule) {
            const containerRect = containerRef.current.getBoundingClientRect();

            const getDomPos = (moduleId: string) => {
                const node = containerRef.current!.querySelector(`.module-node[data-module-id="${moduleId}"]`);
                if (node) {
                    const rect = node.getBoundingClientRect();
                    return {
                        x: rect.left + rect.width / 2 - containerRect.left,
                        y: rect.top + rect.height / 2 - containerRect.top,
                    };
                }
                const mod = modules.find(m => m.id === moduleId);
                if (mod) {
                    return {
                        x: (mod.position.x / 100) * containerRect.width,
                        y: (mod.position.y / 100) * containerRect.height,
                    };
                }
                return { x: 0, y: 0 };
            };

            setStart(getDomPos(sourceModule.id));
            setEnd(getDomPos(targetModule.id));
        }
    }, [containerRef, sourceModule, targetModule, modules]);

    useEffect(() => {
        const handler = setTimeout(updateCoordinates, 50);
        window.addEventListener('resize', updateCoordinates);
        return () => {
            clearTimeout(handler);
            window.removeEventListener('resize', updateCoordinates);
        };
    }, [updateCoordinates, flow.currentLatencyMs, modules]);

    const flowColor = getStatusColorClass(flow.status, 'flow');
    const flowClass = flow.status === 'High Load' ? 'animate-pulse' : (flow.status === 'Slow' ? 'slow-flow' : '');

    const centerX = (start.x + end.x) / 2;
    const centerY = (start.y + end.y) / 2;
    
    const length = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));

    return (
        <>
            <style jsx global>{`
                .slow-flow {
                    stroke-dasharray: 8;
                    animation: dash 5s linear infinite;
                }
                @keyframes dash {
                    to {
                        stroke-dashoffset: ${length}px;
                    }
                }
            `}</style>
            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                className={`${flowColor} ${flowClass} transition-stroke duration-500`}
                strokeWidth="2"
                markerEnd={`url(#${flow.status === 'High Load' ? 'arrowhead-active' : 'arrowhead'})`}
                style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                onClick={() => onFlowClick(flow)}
            />
             <text
                x={centerX}
                y={centerY - 8}
                textAnchor="middle"
                className="text-[10px] fill-white pointer-events-auto cursor-pointer"
                style={{ filter: 'drop-shadow(0 0 1px #1f2937)', zIndex: 50 }}
                onClick={() => onFlowClick(flow)}
            >
                {flow.currentLatencyMs}ms
            </text>
        </>
    );
};

interface StatusPanelProps {
    selectedModule: DataModule | null;
    selectedFlow: DataFlow | null;
    onClose: () => void;
    totalFlows: DataFlow[];
}

const StatusPanel: React.FC<StatusPanelProps> = ({ selectedModule, selectedFlow, onClose, totalFlows }) => {
    const isModuleSelected = !!selectedModule;
    const isFlowSelected = !!selectedFlow;

    const data = isModuleSelected ? selectedModule : selectedFlow;
    
    let title = 'GEIN Data Fabric';
    if (isModuleSelected) {
        title = selectedModule!.name;
    } else if (isFlowSelected) {
        title = `Flow: ${selectedFlow!.sourceId} -> ${selectedFlow!.targetId}`;
    }

    const getModuleFlows = (moduleId: string) => {
        return totalFlows.filter(f => f.sourceId === moduleId || f.targetId === moduleId);
    };
    
    const totalLatency = totalFlows.reduce((sum, f) => sum + f.currentLatencyMs, 0);
    const avgLatency = totalFlows.length > 0 ? (totalLatency / totalFlows.length).toFixed(0) : 'N/A';
    
    const operationalModules = MODULES.filter(m => m.status === 'Operational').length;

    if (!data) {
        return (
            <div className="p-6 h-full bg-gray-800 border-l border-gray-700 w-80 flex flex-col justify-between">
                <div>
                    <h4 className="text-xl font-bold text-cyan-400">GEIN Data Fabric Health</h4>
                    <p className="text-sm text-gray-400 mt-2">Overall system status and core metrics.</p>
                    <div className="mt-6 space-y-3">
                        <DataDisplay label="Total Modules" value={MODULES.length} />
                        <DataDisplay label="Operational Modules" value={<span className="text-green-400">{operationalModules}</span>} />
                        <DataDisplay label="Critical Flows" value={totalFlows.filter(f => f.criticality === 'High').length} />
                        <DataDisplay label="Offline Systems" value={<span className="text-red-400">{MODULES.filter(m => m.status === 'Offline').length}</span>} />
                        <DataDisplay label="Average Latency" value={`${avgLatency} ms`} />
                    </div>
                    
                    <h5 className="text-md font-semibold text-cyan-400 pt-6 border-t border-gray-700 mt-6">AI Health Check Summary</h5>
                    <p className="text-xs text-gray-500 mt-2">AI suggests the current fabric risk level is:</p>
                    <p className="text-lg font-bold text-yellow-400">Medium Risk</p>
                    <ul className="text-xs text-gray-400 list-disc list-inside mt-2">
                        <li>Detected degradation in External Data (M7).</li>
                        <li>High Load warnings on 2 critical flows.</li>
                    </ul>
                </div>
                <p className="text-xs text-gray-500">Click a node or flow to drill down.</p>
            </div>
        );
    }

    const currentStatus = isModuleSelected ? (selectedModule!.status) : (selectedFlow!.status);
    const statusColor = getStatusColorClass(currentStatus, 'module').split(' ')[0].replace('bg-', 'text-');

    return (
        <div className="p-6 h-full bg-gray-800 border-l border-gray-700 w-80 overflow-y-auto">
            <div className="flex justify-between items-start border-b border-gray-700 pb-4 mb-4">
                <div>
                    <h4 className="text-xl font-bold text-white">{title}</h4>
                    <p className={`text-sm font-semibold mt-1 ${statusColor}`}>
                        Status: {currentStatus}
                    </p>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <XMarkIcon className="h-6 w-6" />
                </button>
            </div>

            {isModuleSelected && (
                <div className="space-y-4">
                    <DataDisplay label="ID" value={selectedModule.id} />
                    <DataDisplay label="Category" value={selectedModule.category} />
                    <DataDisplay label="Data Volume (24h)" value={`${selectedModule.dataVolumePerDay} GB`} />
                    <p className="text-sm text-gray-300 pt-3">{selectedModule.description}</p>

                    <h5 className="text-md font-semibold text-cyan-400 pt-3 border-t border-gray-700">Associated Flows ({getModuleFlows(selectedModule.id).length})</h5>
                    <ul className="space-y-2 text-xs">
                        {getModuleFlows(selectedModule.id).map(f => (
                            <li key={f.id} className="text-gray-300 p-2 bg-gray-700 rounded border border-gray-600">
                                <span className="font-mono text-cyan-300 mr-2">{f.sourceId} &rarr; {f.targetId}</span>
                                <span className={`text-xs font-medium ${getStatusColorClass(f.status, 'module').split(' ')[0].replace('bg-', 'text-')}`}>({f.status})</span>
                                <p className="text-gray-500 mt-1">L: {f.currentLatencyMs}ms | V: {formatBytes(f.volumeBps)}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {isFlowSelected && (
                <div className="space-y-4">
                    <DataDisplay label="Flow ID" value={selectedFlow.id} />
                    <DataDisplay label="Source Module" value={selectedFlow.sourceId} />
                    <DataDisplay label="Target Module" value={selectedFlow.targetId} />
                    <DataDisplay label="Criticality" value={<span className={`font-semibold ${selectedFlow.criticality === 'High' ? 'text-red-400' : selectedFlow.criticality === 'Medium' ? 'text-orange-400' : 'text-gray-400'}`}>{selectedFlow.criticality}</span>} />
                    <DataDisplay label="Current Latency" value={<span className={selectedFlow.status === 'High Load' ? 'text-orange-400 font-bold' : 'text-white'}>{selectedFlow.currentLatencyMs} ms</span>} />
                    <DataDisplay label="Baseline Latency" value={`${selectedFlow.baseLatencyMs} ms`} />
                    <DataDisplay label="Current Volume" value={formatBytes(selectedFlow.volumeBps)} />
                    
                    {selectedFlow.currentLatencyMs > selectedFlow.baseLatencyMs * 1.5 && (
                        <div className="p-3 bg-red-900/50 border border-red-700 rounded text-sm text-red-300 flex items-center mt-4">
                            <ShieldExclamationIcon className="h-5 w-5 mr-2" />
                            Latency Deviation Detected. High priority review.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


// --- Main Component ---
const GEINDataFabricView: React.FC = () => {
    const [modules, setModules] = useState<DataModule[]>(MODULES);
    const [flows, setFlows] = useState<DataFlow[]>(INITIAL_FLOWS);

    const [selectedModule, setSelectedModule] = useState<DataModule | null>(null);
    const [selectedFlow, setSelectedFlow] = useState<DataFlow | null>(null);

    const visualizationContainerRef = useRef<HTMLDivElement>(null);

    // --- Simulation Effect ---
    useEffect(() => {
        const SIMULATION_INTERVAL = 3000;

        const updateSimulation = () => {
            let updatedFlows: DataFlow[] = [];
            
            // 1. Update Flows and determine new statuses
            updatedFlows = flows.map(flow => {
                const baseFluctuation = (Math.random() * 0.4 - 0.2) * flow.baseLatencyMs;
                let newLatency = Math.max(10, flow.baseLatencyMs + baseFluctuation);

                // Introduce specific degradation for M7 (External) flow F4
                if (flow.id === 'F4' && Math.random() < 0.7) { 
                    newLatency *= 3; 
                }
                // Introduce periodic high load on F1 (CRM -> DW, critical)
                if (flow.id === 'F1' && new Date().getSeconds() % 15 < 5) {
                    newLatency *= 1.8;
                }
                
                let newStatus: DataFlow['status'] = 'Normal';
                if (newLatency > flow.baseLatencyMs * 1.8) {
                    newStatus = 'High Load';
                } else if (newLatency > flow.baseLatencyMs * 1.2) {
                    newStatus = 'Slow';
                }
                
                return {
                    ...flow,
                    currentLatencyMs: Math.round(newLatency),
                    status: newStatus,
                };
            });
            setFlows(updatedFlows);

            // 2. Update Modules based on Flow status
            setModules(prevModules => prevModules.map(module => {
                if (module.id === 'M8') return { ...module, status: 'Offline' };

                const affectedCriticalFlows = updatedFlows.filter(f => 
                    (f.sourceId === module.id || f.targetId === module.id) && 
                    f.criticality === 'High' && 
                    (f.status === 'High Load' || f.status === 'Slow')
                );
                
                let newStatus: DataModule['status'] = 'Operational';
                if (affectedCriticalFlows.length > 0) {
                    if (affectedCriticalFlows.some(f => f.status === 'High Load')) {
                        newStatus = 'Degraded';
                    } else {
                        newStatus = 'Warning';
                    }
                }

                const coreFlowStatus = updatedFlows.find(f => f.id === 'F5')?.status;
                if (module.id === 'M6' && coreFlowStatus === 'High Load') {
                    newStatus = 'Degraded';
                }
                
                return { ...module, status: newStatus };
            }));
        };

        const intervalId = setInterval(updateSimulation, SIMULATION_INTERVAL);
        return () => clearInterval(intervalId);
    }, [flows]); 

    const handleNodeClick = useCallback((module: DataModule) => {
        setSelectedModule(module);
        setSelectedFlow(null);
    }, []);

    const handleFlowClick = useCallback((flow: DataFlow) => {
        setSelectedFlow(flow);
        setSelectedModule(null);
    }, []);

    const handleClosePanel = useCallback(() => {
        setSelectedModule(null);
        setSelectedFlow(null);
    }, []);

    const handleRecalculate = useCallback(() => {
        setFlows(prev => [...prev]);
    }, []);

    useEffect(() => {
        window.addEventListener('resize', handleRecalculate);
        return () => window.removeEventListener('resize', handleRecalculate);
    }, [handleRecalculate]);


    return (
        <Card className="p-0 h-[85vh] overflow-hidden bg-gray-900 shadow-2xl">
            <div className="flex h-full">
                {/* Left Side: Visualization Map */}
                <div className="flex-1 relative overflow-hidden" ref={visualizationContainerRef}>
                    <h3 className="absolute top-4 left-4 text-2xl font-extrabold text-cyan-400 z-20">GEIN Data Fabric Map</h3>

                    {/* SVG Overlay for Connections */}
                    <svg className="absolute inset-0 w-full h-full z-0" style={{ pointerEvents: 'none' }}>
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="8" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" className="fill-gray-600 transition-fill duration-500" />
                            </marker>
                            <marker id="arrowhead-active" markerWidth="10" markerHeight="7" refX="8" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" className="fill-orange-400 transition-fill duration-500" />
                            </marker>
                        </defs>
                        <g style={{ pointerEvents: 'auto' }}>
                            {flows.map(flow => (
                                <DataFlowEdge
                                    key={flow.id}
                                    flow={flow}
                                    modules={modules}
                                    containerRef={visualizationContainerRef}
                                    onFlowClick={handleFlowClick}
                                />
                            ))}
                        </g>
                    </svg>

                    {/* Modules (Nodes) */}
                    {modules.map(module => (
                        <ModuleNode key={module.id} module={module} onClick={handleNodeClick} />
                    ))}

                    {/* Central visual effect (M5) */}
                    <div className="absolute transform -translate-x-1/2 -translate-y-1/2 z-0 opacity-5" style={{ left: '50%', top: '50%' }}>
                        <ServerStackIcon className="w-96 h-96 text-cyan-400 animate-pulse-slow" />
                    </div>
                    
                    {/* Visual Legend */}
                    <div className="absolute bottom-4 left-4 p-3 bg-gray-700/80 rounded-lg text-xs space-y-1 border border-gray-600 z-10 backdrop-blur-sm">
                        <p className="font-semibold text-white">Status Legend</p>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-green-600 mr-2"></div> Operational/Normal</div>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-yellow-600 mr-2"></div> Warning/Slow</div>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-orange-600 mr-2"></div> Degraded/High Load</div>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-red-600 mr-2"></div> Offline</div>
                        <div className="pt-1 text-gray-500">
                             <p className="slow-flow">Example Slow Flow</p>
                        </div>
                    </div>

                </div>

                {/* Right Side: Status Panel */}
                <div className="flex-none">
                    <StatusPanel 
                        selectedModule={selectedModule} 
                        selectedFlow={selectedFlow} 
                        onClose={handleClosePanel} 
                        totalFlows={flows}
                    />
                </div>
            </div>
            <style jsx global>{`
                /* Slow Pulse animation for central component */
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.05; }
                    50% { opacity: 0.15; }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
            `}</style>
        </Card>
    );
};

export default GEINDataFabricView;