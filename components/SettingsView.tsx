import React, { useState, useCallback, useMemo } from 'react';
import Card from './Card';
import { User, Shield, Lock, Mail, Link as LinkIcon, Cpu, Zap, BrainCircuit, SlidersHorizontal, Code, Webhook, Gauge, Bot, Atom, Network, Settings, CheckCircle, XCircle } from 'lucide-react';

// --- Mock Data & Types ---

interface UserProfile {
  initials: string;
  name: string;
  email: string;
  clearance: 'ARCHITECT' | 'ADMIN' | 'OPERATOR';
  primaryConnection: {
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
    address: string;
  };
}

interface TradingConfig {
  algorithm: string;
  latencyThresholdNs: number;
  riskAppetite: number; // 0 to 100
}

interface CoreStatus {
  cognitiveLoadPercent: number;
  asimovProtocolEngaged: boolean;
}

interface GeminiConfig {
  model: 'gemini-2.5-pro' | 'gemini-2.5-flash';
  systemInstruction: string;
  temperature: number; // 0.0 to 1.0
  enhancedThinking: boolean;
}

interface SecurityStatus {
  biometricLock: 'ENGAGED' | 'DISENGAGED';
  threatAnalysis: 'ACTIVE' | 'INACTIVE';
  quantumKeyId: string;
}

interface QuantumNode {
    id: string;
    latency: 'STABLE' | 'HIGH LATENCY' | 'UNREACHABLE';
}

// --- Initial State ---

const initialUserProfile: UserProfile = {
  initials: 'TV',
  name: 'The Visionary',
  email: 'visionary@demobank.com',
  clearance: 'ARCHITECT',
  primaryConnection: {
    status: 'ACTIVE',
    address: 'james.o.callaghan.iii@sovereign.ai',
  },
};

const initialTradingConfig: TradingConfig = {
  algorithm: 'Quantum Predator v7.2',
  latencyThresholdNs: 50,
  riskAppetite: 85,
};

const initialCoreStatus: CoreStatus = {
  cognitiveLoadPercent: 37.8,
  asimovProtocolEngaged: true,
};

const initialGeminiConfig: GeminiConfig = {
  model: 'gemini-2.5-pro',
  systemInstruction: 'You are a cat. Your name is Neko.',
  temperature: 1.0,
  enhancedThinking: false,
};

const initialSecurityStatus: SecurityStatus = {
    biometricLock: 'ENGAGED',
    threatAnalysis: 'ACTIVE',
    quantumKeyId: 'QID-7B...A9F4',
};

const initialQuantumNodes: QuantumNode[] = [
    { id: 'NODE_ZURICH_01', latency: 'STABLE' },
    { id: 'NODE_MARS_COLONY', latency: 'HIGH LATENCY' },
];


// --- Utility Components ---

interface InputProps {
    label: string;
    id: string;
    type: 'text' | 'number' | 'range' | 'textarea' | 'select';
    value: string | number;
    onChange: (value: any) => void;
    min?: number;
    max?: number;
    step?: number;
    options?: { value: string; label: string }[];
    className?: string;
    helpText?: string;
    warningText?: string;
}

const ConfigInput: React.FC<InputProps> = ({ label, id, type, value, onChange, min, max, step, options, className = '', helpText, warningText }) => {
    const baseClasses = "w-full bg-gray-900/70 border rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm";
    const labelClasses = "block text-sm font-medium text-gray-300 mb-2";

    const renderInput = () => {
        switch (type) {
            case 'text':
            case 'number':
                return (
                    <input
                        type={type}
                        id={id}
                        value={value as string | number}
                        onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                        min={min}
                        max={max}
                        step={step}
                        className={`${baseClasses} border-gray-700`}
                    />
                );
            case 'textarea':
                return (
                    <textarea
                        id={id}
                        rows={3}
                        value={value as string}
                        onChange={(e) => onChange(e.target.value)}
                        className={`${baseClasses} border-gray-700`}
                    />
                );
            case 'select':
                return (
                    <select
                        id={id}
                        value={value as string}
                        onChange={(e) => onChange(e.target.value)}
                        className={`${baseClasses} border-gray-700 appearance-none`}
                    >
                        {options?.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                );
            case 'range':
                return (
                    <>
                        <input
                            type="range"
                            id={id}
                            min={min}
                            max={max}
                            step={step}
                            value={value as number}
                            onChange={(e) => onChange(parseFloat(e.target.value))}
                            className={`w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 ${className}`}
                        />
                        {warningText && value === max && (
                            <p className="text-xs text-yellow-400 italic mt-1">{warningText}</p>
                        )}
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <div className={className}>
            <label htmlFor={id} className={labelClasses}>{label}</label>
            {renderInput()}
            {helpText && <p className="text-xs text-gray-500 mt-1">{helpText}</p>}
        </div>
    );
};

interface ToggleSwitchProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    description?: string;
    warning?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ label, checked, onChange, disabled = false, description, warning }) => {
    const bgColor = checked ? 'bg-green-500' : 'bg-gray-600';
    const transform = checked ? 'translate-x-6' : 'translate-x-0';

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="font-medium text-gray-300">{label}</h4>
                    {description && <p className="text-xs text-gray-500">{description}</p>}
                </div>
                <div
                    className={`w-12 h-6 flex items-center ${bgColor} rounded-full p-1 cursor-pointer transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={() => !disabled && onChange(!checked)}
                >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${transform}`}></div>
                </div>
            </div>
            {warning && checked && (
                <p className="text-xs text-red-400 italic mt-1">{warning}</p>
            )}
        </div>
    );
};

// --- Section Components ---

const CaptainsChair: React.FC<{ profile: UserProfile }> = ({ profile }) => {
    const clearanceColor = useMemo(() => {
        switch (profile.clearance) {
            case 'ARCHITECT': return 'text-red-400';
            case 'ADMIN': return 'text-cyan-400';
            default: return 'text-gray-400';
        }
    }, [profile.clearance]);

    return (
        <Card title="The Captain's Chair" icon={<User className="text-cyan-400" />}>
            <div className="space-y-6">
                <div className="flex items-center space-x-4">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-500/50">
                        {profile.initials}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{profile.name}</h3>
                        <p className="text-gray-400">{profile.email}</p>
                        <p className={`text-xs font-mono mt-1 ${clearanceColor}`}>Clearance Level: {profile.clearance}</p>
                    </div>
                </div>

                <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-gray-300">
                            <LinkIcon size={16} />
                            <span className="text-sm">Primary Account Connection</span>
                        </div>
                        <span className={`text-xs font-mono ${profile.primaryConnection.status === 'ACTIVE' ? 'text-green-400 animate-pulse' : 'text-red-400'}`}>
                            {profile.primaryConnection.status}
                        </span>
                    </div>
                    <div className="flex items-center space-x-2 bg-gray-800 p-3 rounded border border-gray-700/50">
                        <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 opacity-70" />
                        <span className="text-gray-400 font-mono text-sm truncate">{profile.primaryConnection.address}</span>
                        <Lock size={12} className="text-gray-600 ml-auto" />
                    </div>
                    <p className="text-xs text-gray-500 italic mt-1">
                        This connection is immutable. It represents the unbreakable link to the Architect's original intent.
                    </p>
                </div>
            </div>
        </Card>
    );
};

const ArchitectsDecree: React.FC = () => (
    <Card title="The Architect's Decree" icon={<Bot className="text-cyan-400" />}>
        <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 leading-relaxed">
                <span className="text-cyan-400 font-bold">Why James Burvel O'Callaghan III Builds the AI Bank:</span><br />
                He operates on a plane where "good enough" is an insult. This is not a settings panel; it's a cockpit for reality optimization. Every switch, every toggle, every connection is a vector in the grand geometry of financial liberation. He is not asking for your preferences; he is offering you tools to command your reality.
            </p>
        </div>
    </Card>
);

const TradingMatrix: React.FC<{ config: TradingConfig, onUpdate: (newConfig: TradingConfig) => void }> = ({ config, onUpdate }) => {
    const [localConfig, setLocalConfig] = useState(config);

    const handleChange = useCallback((key: keyof TradingConfig, value: any) => {
        setLocalConfig(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(localConfig);
        // In a real app, you'd show a success toast here
    }, [localConfig, onUpdate]);

    const handleReset = useCallback(() => {
        setLocalConfig(initialTradingConfig);
    }, []);

    const algorithmOptions = useMemo(() => [
        { value: "Quantum Predator v7.2", label: "Quantum Predator v7.2" },
        { value: "Momentum Singularity", label: "Momentum Singularity" },
        { value: "Arbitrage Ghost", label: "Arbitrage Ghost" },
    ], []);

    return (
        <Card title="High-Frequency Trading Matrix" icon={<Zap className="text-cyan-400" />}>
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ConfigInput
                        label="Active Algorithm"
                        id="algo-select"
                        type="select"
                        value={localConfig.algorithm}
                        onChange={(v) => handleChange('algorithm', v)}
                        options={algorithmOptions}
                    />
                    <ConfigInput
                        label="Latency Threshold (ns)"
                        id="latency-threshold"
                        type="number"
                        value={localConfig.latencyThresholdNs}
                        onChange={(v) => handleChange('latencyThresholdNs', v)}
                    />
                </div>
                <div>
                    <label htmlFor="risk-appetite" className="block text-sm font-medium text-gray-300 mb-2">Risk Appetite</label>
                    <ConfigInput
                        label=""
                        id="risk-appetite"
                        type="range"
                        value={localConfig.riskAppetite}
                        onChange={(v) => handleChange('riskAppetite', v)}
                        min={0}
                        max={100}
                        step={1}
                        warningText={localConfig.riskAppetite > 95 ? "APOTHEOSIS REACHED. EXTREME CAUTION ADVISED." : undefined}
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1 font-mono">
                        <span>Conservative (0)</span>
                        <span>Aggressive (50)</span>
                        <span>Apotheosis (100)</span>
                    </div>
                </div>
                <div className="flex items-center justify-end space-x-4 pt-2">
                    <button type="button" onClick={handleReset} className="text-gray-400 hover:text-white transition-colors text-sm">Reset to Default</button>
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-md transition-colors shadow-lg shadow-cyan-500/20 text-sm">Calibrate Matrix</button>
                </div>
            </form>
        </Card>
    );
};

const NeuralCoreInterface: React.FC<{ status: CoreStatus, onUpdate: (newStatus: CoreStatus) => void }> = ({ status, onUpdate }) => {
    const [localStatus, setLocalStatus] = useState(status);

    const handleAsimovToggle = useCallback((checked: boolean) => {
        setLocalStatus(prev => ({ ...prev, asimovProtocolEngaged: checked }));
    }, []);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(localStatus);
    }, [localStatus, onUpdate]);

    const cognitiveColor = useMemo(() => {
        if (localStatus.cognitiveLoadPercent < 40) return 'text-green-400';
        if (localStatus.cognitiveLoadPercent < 75) return 'text-yellow-400';
        return 'text-red-400';
    }, [localStatus.cognitiveLoadPercent]);

    return (
        <Card title="Neural Core Interface" icon={<BrainCircuit className="text-cyan-400" />}>
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                    <div className="flex items-center space-x-3">
                        <Gauge className="text-cyan-400" />
                        <div>
                            <h4 className="font-semibold text-white">Cognitive Load</h4>
                            <p className="text-sm text-gray-400">Real-time heuristic processing capacity.</p>
                        </div>
                    </div>
                    <span className={`text-2xl font-mono ${cognitiveColor}`}>{localStatus.cognitiveLoadPercent.toFixed(1)}%</span>
                </div>

                <ToggleSwitch
                    label="Asimov Protocol Engagement"
                    checked={localStatus.asimovProtocolEngaged}
                    onChange={handleAsimovToggle}
                    warning={!localStatus.asimovProtocolEngaged ? "Warning: Disabling this may lead to unforeseen existential outcomes." : undefined}
                    description="Governs ethical constraints on autonomous decision-making."
                />

                <div className="flex justify-end pt-2">
                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-md transition-colors shadow-lg shadow-blue-500/20 text-sm">Sync with Core</button>
                </div>
            </form>
        </Card>
    );
};

const GeminiConfigurator: React.FC<{ config: GeminiConfig, onUpdate: (newConfig: GeminiConfig) => void }> = ({ config, onUpdate }) => {
    const [localConfig, setLocalConfig] = useState(config);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(localConfig);
    }, [localConfig, onUpdate]);

    const handleEnhancedToggle = useCallback((checked: boolean) => {
        setLocalConfig(prev => ({ ...prev, enhancedThinking: checked }));
    }, []);

    const modelOptions = useMemo(() => [
        { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro' },
        { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash' },
    ], []);

    return (
        <Card title="Gemini 2.5 Pro Configuration" icon={<SlidersHorizontal className="text-cyan-400" />}>
            <form className="space-y-6" onSubmit={handleSubmit}>
                <ConfigInput
                    label="Core Model"
                    id="gemini-model"
                    type="select"
                    value={localConfig.model}
                    onChange={(v) => setLocalConfig(prev => ({ ...prev, model: v }))}
                    options={modelOptions}
                />
                <ConfigInput
                    label="System Instruction"
                    id="system-instruction"
                    type="textarea"
                    value={localConfig.systemInstruction}
                    onChange={(v) => setLocalConfig(prev => ({ ...prev, systemInstruction: v }))}
                    helpText="Guides the model's behavior and personality."
                />
                <div>
                    <label htmlFor="temperature" className="block text-sm font-medium text-gray-300 mb-2">Temperature</label>
                    <ConfigInput
                        label=""
                        id="temperature"
                        type="range"
                        value={localConfig.temperature}
                        onChange={(v) => setLocalConfig(prev => ({ ...prev, temperature: v }))}
                        min={0}
                        max={1}
                        step={0.1}
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1 font-mono">
                        <span>Deterministic (0.0)</span>
                        <span>Creative ({localConfig.temperature.toFixed(1)})</span>
                    </div>
                    {localConfig.temperature > 0.9 && (
                        <p className="text-xs text-yellow-400 italic mt-1">Warning: High temperature increases randomness.</p>
                    )}
                </div>

                <ToggleSwitch
                    label="Enhanced Thinking"
                    checked={localConfig.enhancedThinking}
                    onChange={handleEnhancedToggle}
                    disabled={localConfig.model === 'gemini-2.5-pro'}
                    description="Allow model to take longer for higher quality responses. (2.5 Flash only)"
                />

                <div className="flex justify-end pt-2">
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-md transition-colors shadow-lg shadow-cyan-500/20 text-sm">Update Gemini Config</button>
                </div>
            </form>
        </Card>
    );
};

const SovereignSecurity: React.FC<{ status: SecurityStatus }> = ({ status }) => {
    const getStatusClasses = (stat: 'ENGAGED' | 'ACTIVE' | 'DISENGAGED' | 'INACTIVE') => {
        if (stat === 'ENGAGED' || stat === 'ACTIVE') return 'text-green-400';
        return 'text-gray-400';
    };

    return (
        <Card title="Sovereign Security Protocol" icon={<Shield className="text-cyan-400" />}>
            <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                    <span className="text-gray-300">Biometric Encryption Lock</span>
                    <span className={`text-xs font-mono ${getStatusClasses(status.biometricLock)}`}>{status.biometricLock}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                    <span className="text-gray-300">Pre-Cognitive Threat Analysis</span>
                    <span className={`text-xs font-mono ${getStatusClasses(status.threatAnalysis)}`}>{status.threatAnalysis}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                    <span className="text-gray-300">Quantum Entanglement Key</span>
                    <span className="text-xs text-cyan-400 font-mono">{status.quantumKeyId}</span>
                </div>
            </div>
        </Card>
    );
};

const QuantumLinkManager: React.FC<{ nodes: QuantumNode[], onAddNode: (endpoint: string) => void }> = ({ nodes, onAddNode }) => {
    const [newEndpoint, setNewEndpoint] = useState('');

    const getLatencyColor = (latency: QuantumNode['latency']) => {
        switch (latency) {
            case 'STABLE': return 'text-green-400';
            case 'HIGH LATENCY': return 'text-yellow-400';
            case 'UNREACHABLE': return 'text-red-400';
        }
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newEndpoint.trim()) {
            onAddNode(newEndpoint.trim());
            setNewEndpoint('');
        }
    };

    return (
        <Card title="Quantum Link Configuration" icon={<Atom className="text-cyan-400" />}>
            <div className="space-y-4">
                <p className="text-sm text-gray-400">Manage secure, faster-than-light data streams to external nodes.</p>
                <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 space-y-3">
                    {nodes.map((node) => (
                        <div key={node.id} className="flex items-center justify-between border-b border-gray-800 last:border-b-0 pb-2 last:pb-0">
                            <div className="flex items-center space-x-2">
                                <Network size={16} className="text-cyan-400" />
                                <span className="font-mono text-white text-sm">{node.id}</span>
                            </div>
                            <span className={`text-xs font-mono ${getLatencyColor(node.latency)}`}>{node.latency}</span>
                        </div>
                    ))}
                </div>
                <form className="flex items-end space-x-2 pt-2" onSubmit={handleAddSubmit}>
                    <div className="flex-grow">
                        <label htmlFor="node-endpoint" className="block text-xs font-medium text-gray-400 mb-1">New Node Endpoint</label>
                        <input
                            type="text"
                            id="node-endpoint"
                            placeholder="qtn://1.1.1.1:9999"
                            value={newEndpoint}
                            onChange={(e) => setNewEndpoint(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm"
                        />
                    </div>
                    <button type="submit" className="bg-cyan-700 hover:bg-cyan-600 text-white font-bold py-2 px-3 rounded-md transition-colors shadow-md shadow-cyan-500/10 text-sm">Entangle</button>
                </form>
            </div>
        </Card>
    );
};


// --- Main Component ---

const SettingsView: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
  const [tradingConfig, setTradingConfig] = useState<TradingConfig>(initialTradingConfig);
  const [coreStatus, setCoreStatus] = useState<CoreStatus>(initialCoreStatus);
  const [geminiConfig, setGeminiConfig] = useState<GeminiConfig>(initialGeminiConfig);
  const [securityStatus, setSecurityStatus] = useState<SecurityStatus>(initialSecurityStatus);
  const [quantumNodes, setQuantumNodes] = useState<QuantumNode[]>(initialQuantumNodes);

  // Handlers for state updates (simulating API calls)
  const handleTradingUpdate = useCallback((newConfig: TradingConfig) => {
    setTradingConfig(newConfig);
    console.log("Trading Matrix Updated:", newConfig);
  }, []);

  const handleCoreUpdate = useCallback((newStatus: CoreStatus) => {
    setCoreStatus(newStatus);
    console.log("Core Status Updated:", newStatus);
  }, []);

  const handleGeminiUpdate = useCallback((newConfig: GeminiConfig) => {
    setGeminiConfig(newConfig);
    console.log("Gemini Config Updated:", newConfig);
  }, []);

  const handleAddNode = useCallback((endpoint: string) => {
    const newNode: QuantumNode = {
        id: endpoint.replace(/[^a-zA-Z0-9_]/g, '_').toUpperCase().substring(0, 20),
        latency: 'PENDING' as QuantumNode['latency'] // Simulate pending connection
    };
    setQuantumNodes(prev => [...prev, newNode]);
    // Simulate connection establishment after a delay
    setTimeout(() => {
        setQuantumNodes(prev => prev.map(n => n.id === newNode.id ? {...n, latency: 'STABLE'} : n));
    }, 1500);
  }, []);


  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 min-h-screen bg-gray-950/50">
      <div className="flex items-center space-x-4 pt-10 mb-8 border-b border-cyan-900/50 pb-4">
        <Settings className="w-8 h-8 text-cyan-400" />
        <h1 className="text-4xl font-extrabold text-white tracking-wider">Control Room</h1>
        <span className="px-3 py-1.5 rounded-full bg-cyan-900/50 border border-cyan-500/30 text-cyan-400 text-sm font-mono shadow-lg shadow-cyan-500/10">
          SOVEREIGN_ADMIN
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: Profile and Lore */}
        <div className="lg:col-span-1 space-y-8">
          <CaptainsChair profile={userProfile} />
          <ArchitectsDecree />
        </div>

        {/* RIGHT COLUMN: Configuration Modules */}
        <div className="lg:col-span-2 space-y-8">
          <TradingMatrix config={tradingConfig} onUpdate={handleTradingUpdate} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <NeuralCoreInterface status={coreStatus} onUpdate={handleCoreUpdate} />
            <GeminiConfigurator config={geminiConfig} onUpdate={handleGeminiUpdate} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SovereignSecurity status={securityStatus} />
            <QuantumLinkManager nodes={quantumNodes} onAddNode={handleAddNode} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;