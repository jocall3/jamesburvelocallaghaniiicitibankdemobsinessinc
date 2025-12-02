import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';

// region: Core Types and Enums (Copied subset for local dependency satisfaction)
enum AgentStatus { Idle = 'Idle', Working = 'Working' }
enum AIModelProvider { OpenAI = 'OpenAI', Google = 'Google' }
enum AIModelType { LLM = 'LLM', QuantumSimulated = 'QuantumSimulated' }
enum AILogLevel { Info = 'Info', Audit = 'Audit', Critical = 'Critical' }
enum ComplianceStandard { GDPR = 'GDPR', AI_ACT = 'AI_ACT' }

interface QuantumCircuitJob {
    jobId: string;
    circuitDefinition: string;
    status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
    provider: string;
    shots: number;
    results?: any;
    startTime: Date;
    endTime?: Date;
    costEstimate: number;
}

interface AuditLogEntry {
    id: string;
    timestamp: Date;
    actorId: string;
    action: string;
    target: string;
    details: Record<string, any>;
    outcome: 'Success' | 'Failure' | 'Blocked' | 'Warning';
    complianceCheckResults: { standard: ComplianceStandard; passed: boolean; violations?: string[] }[];
}

interface AgentState {
    id: string;
    name: string;
    status: AgentStatus;
}

interface AIContextState {
    quantumComputingJobs: QuantumCircuitJob[];
    auditLog: AuditLogEntry[];
    agents: AgentState[];
    // ... other fields
}

interface IAIContext {
    state: AIContextState;
    executeQuantumCircuit: (circuitDefinition: string, options?: any) => Promise<QuantumCircuitJob>;
    getQuantumJobStatus: (jobId: string) => Promise<QuantumCircuitJob>;
    getAuditLogs: (filters: any) => Promise<AuditLogEntry[]>;
    // ... other methods
}

// endregion: Core Types and Enums

// region: Mock Context and Utilities
// Mock Hook for Demonstration (assuming context setup elsewhere)
const useAIContext = (): IAIContext => {
    // Mock Agent Data
    const mockAgents: AgentState[] = [
        { id: 'agent-alpha', name: 'Alpha Agent (Security)', status: AgentStatus.Working },
        { id: 'agent-beta', name: 'Beta Agent (User Support)', status: AgentStatus.Idle },
        { id: 'user-001', name: 'User 001 (Human)', status: AgentStatus.Idle },
        { id: 'user-002', name: 'User 002 (Human)', status: AgentStatus.Idle },
    ];

    // Mock Quantum Job Data
    const initialQuantumJobs: QuantumCircuitJob[] = [
        { jobId: 'QJ-2024-001', circuitDefinition: 'QKD Protocol Init: SC-101', status: 'completed', provider: 'Simulated', shots: 1024, costEstimate: 5.5, startTime: new Date(Date.now() - 3600000), endTime: new Date(Date.now() - 3500000) },
        { jobId: 'QJ-2024-002', circuitDefinition: 'Entanglement Verification: SC-102', status: 'running', provider: 'IBM_Quantum', shots: 512, costEstimate: 12.0, startTime: new Date(Date.now() - 600000) },
    ];

    // Mock Audit Log Data (Comms specific)
    const mockAuditLogs: AuditLogEntry[] = [
        { id: 'AL-1001', timestamp: new Date(Date.now() - 120000), actorId: 'agent-alpha', action: 'ChannelCreate', target: 'SC-101', outcome: 'Success', details: { channel: 'SC-101', participants: ['agent-beta', 'user-001'] }, complianceCheckResults: [{ standard: ComplianceStandard.GDPR, passed: true }] },
        { id: 'AL-1002', timestamp: new Date(Date.now() - 60000), actorId: 'SC-101', action: 'DataTransfer', target: 'SC-101', outcome: 'Success', details: { bytes: 512, encryption: 'QKD' }, complianceCheckResults: [{ standard: ComplianceStandard.AI_ACT, passed: true }] },
        { id: 'AL-1003', timestamp: new Date(Date.now() - 10000), actorId: 'user-001', action: 'KeyGenerationFailure', target: 'QJ-2024-003', outcome: 'Failure', details: { reason: 'Decoherence Error' }, complianceCheckResults: [{ standard: ComplianceStandard.GDPR, passed: false, violations: ['Key rotation failed'] }] },
        { id: 'AL-1004', timestamp: new Date(Date.now() - 5000), actorId: 'agent-beta', action: 'ChannelTerminate', target: 'SC-103', outcome: 'Success', details: { reason: 'Compromise detected' }, complianceCheckResults: [{ standard: ComplianceStandard.AI_ACT, passed: true }] },
    ];

    const [jobs, setJobs] = useState(initialQuantumJobs);
    const [audit, setAudit] = useState(mockAuditLogs);

    const executeQuantumCircuit = useCallback(async (circuitDefinition: string) => {
        const jobId = `QJ-${Date.now()}`;
        const newJob: QuantumCircuitJob = {
            jobId, circuitDefinition, status: 'queued', provider: 'Simulated', shots: 1000, costEstimate: 1.0, startTime: new Date(),
        };
        setJobs(prev => [...prev, newJob]);

        // Simulate job processing and completion
        setTimeout(() => {
            setJobs(prev => prev.map(j => j.jobId === jobId ? { ...j, status: 'completed', endTime: new Date(), results: { success: true, keyRate: 1024 } } : j));
            setAudit(prev => [{ id: `AL-${Date.now()}`, timestamp: new Date(), actorId: 'System', action: 'QECJobCompleted', target: jobId, outcome: 'Success', details: { success: true }, complianceCheckResults: [] }, ...prev]);
        }, 5000);

        return newJob;
    }, []);

    const getQuantumJobStatus = useCallback(async (jobId: string) => {
        return jobs.find(j => j.jobId === jobId)!;
    }, [jobs]);

    const getAuditLogs = useCallback(async (filters: any) => {
        // Simple filtering based on existence of keywords in action
        return audit.filter(log =>
            !filters.actions || filters.actions.some((a: string) => log.action.includes(a))
        );
    }, [audit]);

    return useMemo(() => ({
        state: {
            quantumComputingJobs: jobs,
            auditLog: audit,
            agents: mockAgents,
        } as AIContextState,
        executeQuantumCircuit,
        getQuantumJobStatus,
        getAuditLogs,
    }), [jobs, audit, executeQuantumCircuit, getQuantumJobStatus, getAuditLogs]) as IAIContext;
};

// Mock UI Components (Simplified)
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800 rounded-xl shadow-lg p-6 ${className}`}>
        <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
        <div className="text-gray-300">{children}</div>
    </div>
);

const Modal: React.FC<{ title: string; isOpen: boolean; onClose: () => void; children: React.ReactNode; className?: string }> = ({ title, isOpen, onClose, children, className = '' }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100]" onClick={onClose}>
            <div className={`bg-gray-800 rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto ${className}`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

const Badge: React.FC<{ status: string }> = ({ status }) => {
    let color = 'bg-gray-500';
    if (status === 'Active' || status === 'completed' || status === 'Success' || status === 'healthy') color = 'bg-green-600';
    if (status === 'running' || status === 'Establishing' || status === 'Working' || status === 'queued') color = 'bg-cyan-600';
    if (status === 'Compromised' || status === 'Failure' || status === 'failed') color = 'bg-red-600';
    if (status === 'Warning' || status === 'queued') color = 'bg-yellow-600';
    return <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${color} text-white capitalize`}>{status.replace('_', ' ')}</span>;
};

// 4. Secure Channel Type & Mock Data
interface SecureChannel {
    id: string;
    name: string;
    participants: { id: string; name: string; type: 'User' | 'Agent' }[];
    encryptionProtocol: 'QuantumKeyDistribution' | 'PostQuantumCrypto' | 'StandardAES';
    status: 'Active' | 'Establishing' | 'Compromised' | 'Closed';
    lastActivity: Date;
    quantumJobId?: string;
    integrityScore: number;
}

const initialChannels: SecureChannel[] = [
    { id: 'SC-101', name: 'Alpha Agent - User 001 Secure Link', participants: [{ id: 'agent-alpha', name: 'Alpha Agent', type: 'Agent' }, { id: 'user-001', name: 'User 001', type: 'User' }], encryptionProtocol: 'QuantumKeyDistribution', status: 'Active', lastActivity: new Date(Date.now() - 5000), quantumJobId: 'QJ-2024-001', integrityScore: 98 },
    { id: 'SC-102', name: 'Agent Collaboration Channel', participants: [{ id: 'agent-beta', name: 'Beta Agent', type: 'Agent' }, { id: 'agent-alpha', name: 'Alpha Agent', type: 'Agent' }], encryptionProtocol: 'PostQuantumCrypto', status: 'Active', lastActivity: new Date(Date.now() - 600000), integrityScore: 85 },
    { id: 'SC-103', name: 'Legacy Backup Link', participants: [{ id: 'user-002', name: 'User 002', type: 'User' }], encryptionProtocol: 'StandardAES', status: 'Closed', lastActivity: new Date(Date.now() - 7200000), integrityScore: 30 },
];

// 5. Utility Functions
const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};

const formatCost = (cost: number) => `$${cost.toFixed(2)}`;

// endregion: Mock Context and Utilities

// -----------------------------------------------------------
// Component Implementations
// -----------------------------------------------------------

const QuantumJobManager: React.FC = () => {
    const { state, executeQuantumCircuit } = useAIContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [circuitDefinition, setCircuitDefinition] = useState('Generate QKD Initial Key Pair Protocol');
    const [isLoading, setIsLoading] = useState(false);

    const handleExecuteJob = async () => {
        if (isLoading) return;
        setIsLoading(true);
        try {
            await executeQuantumCircuit(circuitDefinition);
            setIsModalOpen(false);
            setCircuitDefinition('Generate QKD Initial Key Pair Protocol');
        } catch (error) {
            console.error("Failed to execute quantum circuit:", error);
            alert("Failed to execute quantum circuit.");
        } finally {
            setIsLoading(false);
        }
    };

    const jobs = state.quantumComputingJobs.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

    return (
        <Card title="Quantum Encryption Jobs (QEC)">
            <div className="flex justify-end mb-4">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition duration-150"
                >
                    + New QEC Job
                </button>
            </div>

            <div className="space-y-3">
                <div className="grid grid-cols-6 gap-4 text-sm font-bold text-gray-400 border-b border-gray-700 pb-2">
                    <span className="col-span-1">Job ID</span>
                    <span className="col-span-2">Definition</span>
                    <span>Status</span>
                    <span>Provider</span>
                    <span>Cost</span>
                </div>
                {jobs.slice(0, 10).map(job => (
                    <div key={job.jobId} className="grid grid-cols-6 gap-4 items-center hover:bg-gray-700/50 p-2 rounded">
                        <span className="col-span-1 text-xs">{job.jobId}</span>
                        <span className="col-span-2 truncate text-sm">{job.circuitDefinition}</span>
                        <Badge status={job.status} />
                        <span className="text-sm">{job.provider}</span>
                        <span className="text-sm font-mono">{formatCost(job.costEstimate)}</span>
                    </div>
                ))}
            </div>
            {jobs.length === 0 && <p className="text-center text-gray-500 pt-4">No recent quantum jobs.</p>}

            <Modal title="Execute New Quantum Circuit" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <form onSubmit={(e) => { e.preventDefault(); handleExecuteJob(); }} className="space-y-4">
                    <p className="text-sm text-gray-400">Initiate quantum-resistant cryptography protocols, typically for key generation (QKD) or verification (Entanglement).</p>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Circuit Definition / Protocol</label>
                        <textarea
                            value={circuitDefinition}
                            onChange={(e) => setCircuitDefinition(e.target.value)}
                            rows={3}
                            className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-md text-white focus:ring-cyan-500 focus:border-cyan-500"
                            placeholder="e.g., BB84 Key Exchange Protocol Initialization"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-2">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-gray-400 border border-gray-600 rounded-lg hover:bg-gray-700">Cancel</button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                        >
                            {isLoading ? 'Submitting...' : 'Execute Job'}
                        </button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
};

const ChannelManager: React.FC = () => {
    const { state } = useAIContext();
    const [channels, setChannels] = useState<SecureChannel[]>(initialChannels);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newChannel, setNewChannel] = useState<{ name: string; protocol: SecureChannel['encryptionProtocol']; participants: string[] }>({
        name: '',
        protocol: 'QuantumKeyDistribution',
        participants: []
    });

    const participants = state.agents.map(a => ({ id: a.id, name: a.name, type: a.id.startsWith('user') ? 'User' : 'Agent' as 'User' | 'Agent' }));

    const handleCreateChannel = (e: React.FormEvent) => {
        e.preventDefault();
        if (newChannel.participants.length < 1) {
            alert("Select at least one participant.");
            return;
        }

        const newParticipants = newChannel.participants.map(id => participants.find(p => p.id === id)!).filter(p => p);
        const createdChannel: SecureChannel = {
            id: `SC-${Date.now()}`,
            name: newChannel.name || `${newParticipants.map(p => p.name).join(' & ')} Channel`,
            participants: newParticipants,
            encryptionProtocol: newChannel.protocol,
            status: 'Establishing',
            lastActivity: new Date(),
            integrityScore: 70,
            quantumJobId: newChannel.protocol === 'QuantumKeyDistribution' ? `QJ-TEMP-${Date.now()}` : undefined
        };

        setChannels(prev => [createdChannel, ...prev]);
        setIsModalOpen(false);
        setNewChannel({ name: '', protocol: 'QuantumKeyDistribution', participants: [] });

        // Simulate QKD completion and status update
        if (createdChannel.encryptionProtocol === 'QuantumKeyDistribution') {
            setTimeout(() => {
                setChannels(prev => prev.map(c => c.id === createdChannel.id ? { ...c, status: 'Active', integrityScore: 99, quantumJobId: 'QJ-2024-003' } : c));
            }, 4000);
        } else {
            setChannels(prev => prev.map(c => c.id === createdChannel.id ? { ...c, status: 'Active', integrityScore: 90 } : c));
        }
    };

    const handleTerminate = (id: string) => {
        if (window.confirm(`Are you sure you want to terminate channel ${id}? This action is audited.`)) {
            setChannels(prev => prev.map(c => c.id === id ? { ...c, status: 'Closed', integrityScore: 0 } : c));
        }
    };

    const handleReKey = (id: string) => {
        setChannels(prev => prev.map(c => c.id === id ? { ...c, status: 'Establishing', integrityScore: 70 } : c));
        // In a real app, this would trigger executeQuantumCircuit('ReKey Protocol for ' + id)
        setTimeout(() => {
            setChannels(prev => prev.map(c => c.id === id ? { ...c, status: 'Active', integrityScore: 95 } : c));
        }, 3000);
    };

    return (
        <Card title="Secure Channels" className="col-span-2">
            <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-400">{channels.filter(c => c.status === 'Active').length} Active Channels</p>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition duration-150"
                >
                    + New Secure Channel
                </button>
            </div>
            <div className="space-y-3 overflow-x-auto">
                <div className="grid grid-cols-10 gap-4 text-sm font-bold text-gray-400 border-b border-gray-700 pb-2 min-w-[700px]">
                    <span className="col-span-2">Channel Name</span>
                    <span className="col-span-2">Participants</span>
                    <span className="col-span-2">Protocol</span>
                    <span>Status</span>
                    <span>Integrity</span>
                    <span className="col-span-2">Actions</span>
                </div>
                {channels.map(channel => (
                    <div key={channel.id} className="grid grid-cols-10 gap-4 items-center hover:bg-gray-700/50 p-2 rounded text-sm min-w-[700px]">
                        <span className="col-span-2 truncate">{channel.name}</span>
                        <span className="col-span-2 truncate text-xs text-gray-400">{channel.participants.map(p => p.name).join(', ')}</span>
                        <span className="col-span-2 text-xs font-mono">{channel.encryptionProtocol.replace('KeyDistribution', ' QKD').replace('Crypto', ' PQC')}</span>
                        <Badge status={channel.status} />
                        <span className={`font-bold text-xs ${channel.integrityScore > 90 ? 'text-green-400' : channel.integrityScore < 50 ? 'text-red-400' : 'text-yellow-400'}`}>
                            {channel.integrityScore}%
                        </span>
                        <div className="col-span-2 flex space-x-2">
                            {channel.status !== 'Closed' && (
                                <>
                                    <button onClick={() => handleReKey(channel.id)} className="text-purple-500 hover:text-purple-400 text-xs disabled:opacity-50" disabled={channel.status === 'Establishing'}>Re-Key</button>
                                    <button onClick={() => handleTerminate(channel.id)} className="text-red-500 hover:text-red-400 text-xs">Terminate</button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <Modal title="Create Secure Channel" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-3xl">
                <form onSubmit={handleCreateChannel} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Channel Name (Optional)</label>
                        <input
                            type="text"
                            value={newChannel.name}
                            onChange={(e) => setNewChannel(p => ({ ...p, name: e.target.value }))}
                            className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-md text-white"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Encryption Protocol</label>
                            <select
                                value={newChannel.protocol}
                                onChange={(e) => setNewChannel(p => ({ ...p, protocol: e.target.value as SecureChannel['encryptionProtocol'] }))}
                                className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-md text-white"
                            >
                                <option value="QuantumKeyDistribution">Quantum Key Distribution (QKD)</option>
                                <option value="PostQuantumCrypto">Post-Quantum Crypto (PQC)</option>
                                <option value="StandardAES">Standard AES (Legacy/Backup)</option>
                            </select>
                            <p className="text-xs text-gray-500 mt-1">QKD initiates a dedicated QEC job for key negotiation.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Participants</label>
                            <select
                                multiple
                                value={newChannel.participants}
                                onChange={(e) => setNewChannel(p => ({ ...p, participants: Array.from(e.target.selectedOptions, option => option.value) }))}
                                className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-md text-white h-24"
                                required
                            >
                                {participants.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.type})</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end pt-2">
                        <button type="submit" className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
                            Establish Channel
                        </button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
};

const CommsAuditLog: React.FC = () => {
    const { getAuditLogs } = useAIContext();
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        // Filter for comms related actions
        // In a real scenario, logs would be filtered server-side
        getAuditLogs({ actions: ['Channel', 'Key', 'DataTransfer'] }).then(data => {
            setLogs(data.slice(0, 10)); // Limit display
            setIsLoading(false);
        });
    }, [getAuditLogs]);

    return (
        <Card title="Communication Audit Log">
            {isLoading ? (
                <div className="text-center p-4">Loading logs...</div>
            ) : (
                <div className="space-y-3 overflow-x-auto">
                    <div className="grid grid-cols-12 gap-4 text-sm font-bold text-gray-400 border-b border-gray-700 pb-2 min-w-[900px]">
                        <span className="col-span-1">Time</span>
                        <span className="col-span-2">Actor ID</span>
                        <span className="col-span-3">Action/Target</span>
                        <span className="col-span-4">Compliance Check</span>
                        <span className="col-span-2">Outcome</span>
                    </div>
                    {logs.map(log => (
                        <div key={log.id} className="grid grid-cols-12 gap-4 items-center text-xs hover:bg-gray-700/50 p-2 rounded min-w-[900px]">
                            <span className="col-span-1">{formatTimeAgo(log.timestamp)}</span>
                            <span className="col-span-2 truncate">{log.actorId}</span>
                            <span className="col-span-3 truncate">{log.action} ({log.target})</span>
                            <span className="col-span-4">
                                {log.complianceCheckResults.map(res => (
                                    <span key={res.standard} className={`mr-2 font-mono ${res.passed ? 'text-green-500' : 'text-red-500'}`}>
                                        [{res.standard.substring(0, 4)}: {res.passed ? 'PASS' : 'FAIL'}]
                                    </span>
                                ))}
                            </span>
                            <Badge status={log.outcome} />
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};

const KeyMetrics: React.FC = () => {
    const { state } = useAIContext();

    const activeChannels = initialChannels.filter(c => c.status === 'Active').length;
    const totalQuantumJobs = state.quantumComputingJobs.length;
    const runningQJobs = state.quantumComputingJobs.filter(j => j.status === 'running').length;

    const IntegrityBar: React.FC<{ score: number }> = ({ score }) => (
        <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div
                className={`h-2.5 rounded-full transition-all duration-1000 ${score > 90 ? 'bg-green-500' : score < 70 ? 'bg-red-500' : 'bg-yellow-500'}`}
                style={{ width: `${score}%` }}
            ></div>
        </div>
    );

    const averageIntegrity = useMemo(() => {
        const active = initialChannels.filter(c => c.status === 'Active');
        if (active.length === 0) return 0;
        return active.reduce((sum, c) => sum + c.integrityScore, 0) / active.length;
    }, [initialChannels]);


    const metrics = [
        { title: 'Active Channels', value: activeChannels, color: 'text-cyan-400' },
        { title: 'QEC Jobs Running', value: runningQJobs, color: 'text-purple-400' },
        { title: 'Total Agents/Users', value: state.agents.length, color: 'text-blue-400' },
        { title: 'Avg. Channel Integrity', value: `${averageIntegrity.toFixed(1)}%`, color: 'text-yellow-400', customRender: () => <IntegrityBar score={averageIntegrity} /> },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
                <Card key={index} title={metric.title} className="p-4">
                    <div className="flex flex-col h-full justify-between">
                        <p className="text-4xl font-extrabold text-white">{metric.value}</p>
                        {metric.customRender && <div className="mt-4">{metric.customRender()}</div>}
                    </div>
                </Card>
            ))}
        </div>
    );
};


const CommsDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'channels' | 'jobs' | 'audit'>('channels');

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 space-y-8">
            <h1 className="text-4xl font-extrabold pb-2 text-cyan-400">
                Sovereign Communications Network
            </h1>
            <p className="text-gray-400">
                Resilient, multi-protocol communication framework ensuring high-integrity data transfer for autonomous agents.
            </p>

            <KeyMetrics />

            {/* Main Content Tabs */}
            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('channels')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-lg ${activeTab === 'channels' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}>
                        Secure Channel Management
                    </button>
                    <button onClick={() => setActiveTab('jobs')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-lg ${activeTab === 'jobs' ? 'border-purple-500 text-purple-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}>
                        Quantum Encryption Jobs
                    </button>
                    <button onClick={() => setActiveTab('audit')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-lg ${activeTab === 'audit' ? 'border-green-500 text-green-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}>
                        Security & Audit Logs
                    </button>
                </nav>
            </div>

            <div className="mt-6 space-y-6">
                {activeTab === 'channels' && <ChannelManager />}
                {activeTab === 'jobs' && <QuantumJobManager />}
                {activeTab === 'audit' && <CommsAuditLog />}
            </div>
        </div>
    );
};

export default CommsDashboard;