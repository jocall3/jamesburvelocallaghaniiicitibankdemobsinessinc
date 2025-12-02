```tsx
'use client';

import React, { useContext, useMemo, useState } from 'react';
import { AIContext, AILogLevel, AuditLogEntry, ComplianceStandard, EthicalGuideline, SecurityPolicy } from '../AIContext';
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Helper components & Icons (self-contained for this file)

const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800/50 border border-gray-700 rounded-lg shadow-lg p-6 ${className}`}>
        <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
        {children}
    </div>
);

const StatBox: React.FC<{ title: string; value: string | number; description: string; icon: React.ReactNode }> = ({ title, value, description, icon }) => (
    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex items-start">
        <div className="p-3 bg-gray-700 rounded-lg mr-4">{icon}</div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-gray-500">{description}</p>
        </div>
    </div>
);

const IconShield = () => <svg className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 019-3.044 11.955 11.955 0 019 3.044 12.02 12.02 0 00-3.382-11.984z" /></svg>;
const IconAlertTriangle = () => <svg className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const IconChecklist = () => <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>;
const IconFileText = () => <svg className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;

const getThreatLevelColor = (level: string) => {
    switch (level) {
        case 'Critical': return 'text-red-500';
        case 'High': return 'text-red-400';
        case 'Medium': return 'text-yellow-400';
        case 'Low': return 'text-green-400';
        default: return 'text-gray-400';
    }
};

const getLogLevelColor = (level: AILogLevel) => {
    switch (level) {
        case AILogLevel.Critical: return 'bg-red-700/50';
        case AILogLevel.Error: return 'bg-red-600/50';
        case AILogLevel.Warn: return 'bg-yellow-600/50';
        case AILogLevel.Audit: return 'bg-blue-600/50';
        default: return 'bg-gray-600/50';
    }
};

const PIE_COLORS = {
    passed: '#22c55e', // green-500
    failed: '#ef4444', // red-500
    partial: '#f59e0b', // amber-500
    pending: '#3b82f6', // blue-500
    'in-review': '#eab308', // yellow-500
    approved: '#10b981', // emerald-500
    rejected: '#f43f5e', // rose-500
};

// Main Governance Page Component
export default function GovernancePage() {
    const context = useContext(AIContext);
    const [isLoadingScan, setIsLoadingScan] = useState(false);
    const [isLoadingAssess, setIsLoadingAssess] = useState<ComplianceStandard | null>(null);

    const handleRunScan = async () => {
        if (!context) return;
        setIsLoadingScan(true);
        try {
            await context.runThreatDetectionScan();
        } catch (error) {
            console.error("Failed to run threat scan:", error);
            context.setError("Failed to run threat scan.");
        } finally {
            setIsLoadingScan(false);
        }
    };
    
    const handleRunAssessment = async (standard: ComplianceStandard) => {
        if (!context) return;
        setIsLoadingAssess(standard);
        try {
            await context.assessCompliance(standard);
        } catch (error) {
            console.error(`Failed to run ${standard} assessment:`, error);
            context.setError(`Failed to run ${standard} assessment.`);
        } finally {
            setIsLoadingAssess(null);
        }
    };

    if (!context || context.state.isInitializing) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-cyan-400"></div>
            </div>
        );
    }

    const { state } = context;

    const complianceSummary = useMemo(() => {
        const summary = { passed: 0, failed: 0, partial: 0, not_run: 0 };
        const standards = Object.values(ComplianceStandard);
        standards.forEach(std => {
            const report = state.complianceReports[std];
            if (!report) {
                summary.not_run++;
            } else {
                summary[report.status]++;
            }
        });
        return [
            { name: 'Passed', value: summary.passed },
            { name: 'Failed', value: summary.failed },
            { name: 'Partial', value: summary.partial },
        ];
    }, [state.complianceReports]);
    
    const ethicalReviewSummary = useMemo(() => {
        const summary = state.ethicalReviewQueue.reduce((acc, review) => {
            acc[review.status] = (acc[review.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(summary).map(([name, value]) => ({ name, value }));
    }, [state.ethicalReviewQueue]);

    const recentCriticalLogs = useMemo(() => {
        return state.auditLog
            .filter(log => log.logLevel === AILogLevel.Critical || log.logLevel === AILogLevel.Error)
            .slice(0, 5);
    }, [state.auditLog]);

    return (
        <div className="p-6 space-y-8 text-gray-300">
            <header>
                <h1 className="text-4xl font-bold text-white">Governance Center</h1>
                <p className="text-lg text-gray-400 mt-2">Overseeing ethics, security, and compliance for the AI ecosystem.</p>
            </header>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatBox
                    title="Ethics Compliance Score"
                    value={`${state.ethicsComplianceScore}%`}
                    description="Overall adherence to ethical guidelines."
                    icon={<IconShield />}
                />
                <StatBox
                    title="Current Threat Level"
                    value={state.threatDetectionStatus.overallLevel}
                    description={`Last Scan: ${new Date(state.threatDetectionStatus.lastScan).toLocaleTimeString()}`}
                    icon={<IconAlertTriangle />}
                />
                <StatBox
                    title="Compliance Status"
                    value={`${complianceSummary.find(c => c.name === 'Passed')?.value || 0} / ${Object.keys(ComplianceStandard).length}`}
                    description="Major standards passed."
                    icon={<IconChecklist />}
                />
                <StatBox
                    title="Active Policies"
                    value={state.securityPolicies.length + state.dataPrivacyPolicies.length}
                    description="Security & Data Privacy policies enforced."
                    icon={<IconFileText />}
                />
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Ethics Overview */}
                <Card title="Ethics & Responsible AI">
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-white">Ethical Guidelines</h4>
                            <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                                {state.ethicalGuidelines.map(g => (
                                    <li key={g.id}><span className="font-medium text-cyan-400">{g.principle}:</span> {g.description.substring(0, 60)}...</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white">Ethical Review Queue</h4>
                             <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={ethicalReviewSummary} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <XAxis type="number" stroke="#9ca3af" />
                                    <YAxis type="category" dataKey="name" stroke="#9ca3af" width={80} />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                    <Bar dataKey="value" fill="#8884d8" barSize={20}>
                                        {ethicalReviewSummary.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={(PIE_COLORS as any)[entry.name.toLowerCase().replace('-', '')] || '#8884d8'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Card>

                {/* Security Posture */}
                <Card title="Security Posture">
                     <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <h4 className="font-semibold text-white">Threat Status</h4>
                                <p className={`text-2xl font-bold ${getThreatLevelColor(state.threatDetectionStatus.overallLevel)}`}>
                                    {state.threatDetectionStatus.overallLevel}
                                </p>
                                <p className="text-xs text-gray-500">{state.threatDetectionStatus.activeThreats.length} active threats detected.</p>
                            </div>
                            <button 
                                onClick={handleRunScan}
                                disabled={isLoadingScan}
                                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-wait"
                            >
                                {isLoadingScan ? 'Scanning...' : 'Run Threat Scan'}
                            </button>
                        </div>
                         <div>
                             <h4 className="font-semibold text-white">Encryption Status</h4>
                             <div className="flex space-x-4 text-sm mt-2">
                                 <p>Data at Rest: <span className={state.dataEncryptionStatus.atRest ? 'text-green-400' : 'text-red-400'}>{state.dataEncryptionStatus.atRest ? 'Enabled' : 'Disabled'}</span></p>
                                 <p>Data in Transit: <span className={state.dataEncryptionStatus.inTransit ? 'text-green-400' : 'text-red-400'}>{state.dataEncryptionStatus.inTransit ? 'Enabled' : 'Disabled'}</span></p>
                             </div>
                         </div>
                        <div>
                             <h4 className="font-semibold text-white">Recent Critical Audit Logs</h4>
                             <ul className="mt-2 space-y-2 text-xs">
                                 {recentCriticalLogs.length > 0 ? recentCriticalLogs.map((log: AuditLogEntry) => (
                                     <li key={log.id} className={`p-2 rounded-md ${getLogLevelColor(log.logLevel)}`}>
                                         <span className="font-bold">{new Date(log.timestamp).toLocaleTimeString()}:</span> {log.action} by {log.actorId} - Outcome: {log.outcome}
                                     </li>
                                 )) : <p className="text-gray-500">No critical logs found.</p>}
                             </ul>
                        </div>
                    </div>
                </Card>

                {/* Compliance Overview */}
                <Card title="Compliance Overview" className="lg:col-span-2">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <h4 className="font-semibold text-white text-center">Compliance Summary</h4>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={complianceSummary} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                         {complianceSummary.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={(PIE_COLORS as any)[entry.name.toLowerCase()]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }}/>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="md:col-span-2">
                             <h4 className="font-semibold text-white">Standard Details</h4>
                            <div className="space-y-3 mt-4">
                                {Object.values(ComplianceStandard).map(std => {
                                    const report = state.complianceReports[std];
                                    const status = report ? report.status : 'not_run';
                                    const color = status === 'passed' ? 'text-green-400' : status === 'failed' ? 'text-red-400' : status === 'partial' ? 'text-yellow-400' : 'text-gray-500';
                                    return (
                                        <div key={std} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
                                            <div>
                                                <p className="font-medium text-white">{std}</p>
                                                <p className={`text-sm capitalize ${color}`}>{status.replace('_', ' ')}</p>
                                            </div>
                                            <button 
                                                onClick={() => handleRunAssessment(std)}
                                                disabled={isLoadingAssess === std}
                                                className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-medium disabled:opacity-50 disabled:cursor-wait"
                                            >
                                               {isLoadingAssess === std ? 'Assessing...' : 'Run Assessment'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </Card>
                
                {/* Policy Management */}
                <Card title="Policy Management" className="lg:col-span-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold text-white">Active Security Policies</h4>
                            <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                                {state.securityPolicies.filter(p => p.isActive).map((policy: SecurityPolicy) => (
                                    <li key={policy.id} className="truncate" title={policy.description}>{policy.name} (v{policy.version})</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                             <h4 className="font-semibold text-white">Active Data Privacy Policies</h4>
                             <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                                {state.dataPrivacyPolicies.filter(p => p.isActive).map((policy: SecurityPolicy) => (
                                    <li key={policy.id} className="truncate" title={policy.description}>{policy.name} (v{policy.version})</li>
                                ))}
                             </ul>
                        </div>
                    </div>
                    <div className="mt-6 text-right">
                        <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium">
                            Go to Policy Editor &rarr;
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
```