import React, { useState, useCallback, useMemo, useEffect } from 'react';

// NOTE: In a real environment, these types and context would be imported from the
// AIContext file (which the user provided definitions for). Here, we mock/define
// the necessary pieces to make the component functional and illustrative.

// --- Mocking necessary types and context ---

enum LegalEntityType {
    LLC = 'LLC',
    Corporation = 'Corporation',
    Trust = 'Trust',
    Partnership = 'Partnership',
    DAO = 'DAO',
    Foundation = 'Foundation',
    VentureFund = 'VentureFund'
}

const ComplianceStandard = {
    GDPR: 'GDPR',
    HIPAA: 'HIPAA',
    CCPA: 'CCPA',
    ISO27001: 'ISO27001',
    AI_ACT: 'AI_ACT',
    NIST_CSF: 'NIST_CSF'
} as const;
type ComplianceStandard = typeof ComplianceStandard[keyof typeof ComplianceStandard];

interface EquityComponent {
    id: number;
    name: string;
    shareType: 'Common' | 'Preferred' | 'Warrant';
    percentage: number;
    vestingSchedule: string;
    jurisdiction: string;
}

interface LegalFramework {
    frameworkId: string;
    name: string;
    entityType: LegalEntityType;
    jurisdiction: string;
    purpose: string;
    components: EquityComponent[];
    ipAssignmentMethod: 'Founder_Assignment' | 'Work_For_Hire' | 'Automatic_Assignment' | 'Unknown';
    complianceStandardsChecked: ComplianceStandard[];
}

interface SimulationResult {
    riskAssessment: {
        legalRiskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
        summary: string;
        policyViolations: string[];
    };
    financialForecast: {
        taxImplications: number; // Simulated tax liability percentage (0.0 to 1.0)
        liabilityExposure: number; // Simulated maximum financial liability in USD
        complianceCostEstimate: number;
    };
    aiRecommendations: string;
}

const useAIContext = () => {
    // Simulated function for LLM generation
    const generateText = async (prompt: string) => {
        await new Promise(r => setTimeout(r, 1500));
        return { text: `AI Insight: ${prompt.length > 100 ? prompt.substring(0, 100) + '...' : prompt}\n\n[End of detailed, AI-generated legal analysis.]` };
    };

    // Simulated function for calling a complex specialized predictive model
    const callAdvancedAIAPI = async (endpoint: string, payload: any) => {
        await new Promise(r => setTimeout(r, 2000));
        if (endpoint === '/legal/simulate-framework') {
            const riskLevel = ['Low', 'Medium', 'High', 'Critical'][Math.floor(Math.random() * 4)];
            const tax = parseFloat((0.15 + Math.random() * 0.1).toFixed(2));
            const liability = Math.floor(Math.random() * 500000 + 100000);
            
            return {
                riskAssessment: {
                    legalRiskLevel: riskLevel,
                    summary: `Simulated legal exposure for ${payload.name} in ${payload.jurisdiction} is classified as ${riskLevel}. Potential compliance gaps identified in ${payload.ipAssignmentMethod} assignment method and exposure due to high Common share percentage.`,
                    policyViolations: riskLevel === 'High' || riskLevel === 'Critical' ? ['GDPR_DATA_LACKING', 'AI_ACT_HIGH_RISK_BREACH', 'LACK_OF_IP_WATERMARKING'] : []
                },
                financialForecast: {
                    taxImplications: tax,
                    liabilityExposure: liability,
                    complianceCostEstimate: Math.floor(Math.random() * 5000 + 500)
                },
            };
        }
        return {};
    };

    // Simulated function for checking compliance standards
    const assessCompliance = async (standard: ComplianceStandard) => {
        await new Promise(r => setTimeout(r, 800));
        const status = Math.random() > 0.15 ? 'passed' : 'failed'; // 15% fail rate
        return { status, violations: status === 'failed' ? [`Missing documentation for ${standard}`, `Non-compliant data handling protocol (${standard})`] : [] };
    };

    return { generateText, callAdvancedAIAPI, assessCompliance, state: { activeModelId: 'gemini-1.5-pro' } };
};

// --- Helper Components ---

const EntityTypeBadge: React.FC<{ type: LegalEntityType }> = React.memo(({ type }) => {
    const color = useMemo(() => {
        switch (type) {
            case LegalEntityType.Corporation: return 'bg-red-500';
            case LegalEntityType.LLC: return 'bg-blue-500';
            case LegalEntityType.Trust: return 'bg-green-500';
            case LegalEntityType.DAO: return 'bg-purple-500';
            default: return 'bg-gray-500';
        }
    }, [type]);
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${color}`}>{type}</span>;
});

const RiskBadge: React.FC<{ level: SimulationResult['riskAssessment']['legalRiskLevel'] }> = React.memo(({ level }) => {
    const color = useMemo(() => {
        switch (level) {
            case 'Low': return 'bg-green-600';
            case 'Medium': return 'bg-yellow-600';
            case 'High': return 'bg-orange-600';
            case 'Critical': return 'bg-red-600';
            default: return 'bg-gray-600';
        }
    }, [level]);
    return <span className={`px-3 py-1 text-sm font-bold rounded text-white ${color}`}>{level} Risk</span>;
});


// --- Main Component ---

const initialFramework: LegalFramework = {
    frameworkId: `VNT-${Date.now()}`,
    name: 'New Digital Venture',
    entityType: LegalEntityType.LLC,
    jurisdiction: 'Delaware, USA',
    purpose: 'To develop and market a decentralized AI platform.',
    components: [
        { id: 1, name: 'Founder A', shareType: 'Common', percentage: 50, vestingSchedule: '4 years, 1 year cliff', jurisdiction: 'California, USA' },
        { id: 2, name: 'Investor Fund X', shareType: 'Preferred', percentage: 30, vestingSchedule: 'N/A', jurisdiction: 'Cayman Islands' }
    ],
    ipAssignmentMethod: 'Founder_Assignment',
    complianceStandardsChecked: [ComplianceStandard.GDPR, ComplianceStandard.AI_ACT]
};

const FrameworkModeler: React.FC = () => {
    const { generateText, callAdvancedAIAPI, assessCompliance, state } = useAIContext();
    const [framework, setFramework] = useState<LegalFramework>(initialFramework);
    const [newEquityComponent, setNewEquityComponent] = useState<Omit<EquityComponent, 'id'>>({
        name: '', shareType: 'Common', percentage: 0, vestingSchedule: '', jurisdiction: 'USA'
    });
    const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
    const [complianceReports, setComplianceReports] = useState<Record<ComplianceStandard, { status: string; violations: string[] }>>({} as any);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'design' | 'components' | 'simulate' | 'results'>('design');

    // --- Handlers for Framework Definition ---

    const handleFrameworkChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFramework(prev => ({ ...prev, [name]: value as any }));
    }, []);

    const handleComponentChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setNewEquityComponent(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value,
        }));
    }, []);

    const handleAddComponent = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        
        const totalPercentage = framework.components.reduce((sum, c) => sum + c.percentage, 0) + newEquityComponent.percentage;
        if (totalPercentage > 100.01) { // Allow for tiny floating point errors
            alert(`Total equity exceeds 100%. Current total: ${totalPercentage - newEquityComponent.percentage}%`);
            return;
        }
        if (!newEquityComponent.name || newEquityComponent.percentage <= 0) {
            alert("Name and percentage are required and must be positive.");
            return;
        }

        const componentToAdd: EquityComponent = {
            ...newEquityComponent,
            id: framework.components.length + 1,
            percentage: parseFloat(newEquityComponent.percentage.toFixed(2))
        };
        setFramework(prev => ({
            ...prev,
            components: [...prev.components, componentToAdd]
        }));
        setNewEquityComponent({ name: '', shareType: 'Common', percentage: 0, vestingSchedule: '', jurisdiction: 'USA' });
    }, [framework.components, newEquityComponent]);

    const handleRemoveComponent = useCallback((id: number) => {
        setFramework(prev => ({
            ...prev,
            components: prev.components.filter(c => c.id !== id)
        }));
    }, []);

    const handleToggleCompliance = useCallback((standard: ComplianceStandard) => {
        setFramework(prev => {
            const isChecked = prev.complianceStandardsChecked.includes(standard);
            if (isChecked) {
                return { ...prev, complianceStandardsChecked: prev.complianceStandardsChecked.filter(s => s !== standard) };
            } else {
                return { ...prev, complianceStandardsChecked: [...prev.complianceStandardsChecked, standard] };
            }
        });
    }, []);

    const totalEquity = useMemo(() => framework.components.reduce((sum, c) => sum + c.percentage, 0).toFixed(2), [framework.components]);

    // --- AI Simulation and Analysis ---

    const runSimulation = useCallback(async () => {
        if (parseFloat(totalEquity) !== 100) {
            alert(`Equity must total exactly 100%. Current total: ${totalEquity}%`);
            return;
        }
        if (framework.ipAssignmentMethod === 'Unknown') {
            alert("Please select an IP Assignment Method.");
            return;
        }

        setIsLoading(true);
        setSimulationResult(null);
        setComplianceReports({} as any);
        setActiveTab('results');

        try {
            // 1. Run Legal/Financial Simulation (Advanced API Call)
            const rawSimulationData = await callAdvancedAIAPI('/legal/simulate-framework', framework);
            setSimulationResult(rawSimulationData as SimulationResult);

            // 2. Run Compliance Checks (Dedicated AI Function)
            const reports: Record<ComplianceStandard, { status: string; violations: string[] }> = {} as any;
            for (const standard of framework.complianceStandardsChecked) {
                const report = await assessCompliance(standard);
                reports[standard] = report;
            }
            setComplianceReports(reports);

            // 3. Request AI Insight on Structure Optimization (LLM Call)
            const currentTotalEquity = framework.components.reduce((sum, c) => sum + c.percentage, 0).toFixed(2);
            const insightPrompt = `Analyze the following legal structure:
                Entity Type: ${framework.entityType},
                Jurisdiction: ${framework.jurisdiction},
                IP Assignment: ${framework.ipAssignmentMethod}.
                Total Equity Split: ${currentTotalEquity}%.
                Components: ${framework.components.map(c => `${c.name} (${c.percentage}%, ${c.shareType} Shares, Jurisdiction: ${c.jurisdiction})`).join('; ')}.
                Simulation Summary: ${rawSimulationData.riskAssessment?.summary || 'N/A'}.
                Compliance Status (Partial): ${Object.entries(reports).map(([s, r]) => `${s}: ${r.status}`).join(', ')}.
                
                Based on this, provide a concise, actionable legal and financial optimization plan focusing on risk mitigation, tax efficiency, and international jurisdiction management. Propose alternative structures or specific document clauses that could improve the outcome.`;

            const insight = await generateText(insightPrompt);
            setSimulationResult(prev => {
                if (!prev) return null;
                return { ...prev, aiRecommendations: insight.text };
            });

        } catch (error) {
            console.error("Simulation failed:", error);
            setSimulationResult({
                riskAssessment: { legalRiskLevel: 'Critical', summary: 'Simulation failed due to API error or model instability.', policyViolations: ['SIMULATION_ERROR'] },
                financialForecast: { taxImplications: 0, liabilityExposure: 0, complianceCostEstimate: 0 },
                aiRecommendations: 'Error during AI processing. Please check network connection and API key status.'
            } as SimulationResult);
        } finally {
            setIsLoading(false);
        }
    }, [framework, callAdvancedAIAPI, assessCompliance, generateText, totalEquity]);

    // --- Rendering Functions ---

    const renderDesignTab = () => (
        <div className="space-y-6">
            <h3 className="text-xl font-semibold text-white border-b border-gray-700 pb-2">Venture Details</h3>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400">Framework Name</label>
                    <input type="text" name="name" value={framework.name} onChange={handleFrameworkChange}
                           className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400">Legal Entity Type</label>
                    <select name="entityType" value={framework.entityType} onChange={handleFrameworkChange}
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md">
                        {Object.values(LegalEntityType).map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400">Primary Jurisdiction</label>
                    <input type="text" name="jurisdiction" value={framework.jurisdiction} onChange={handleFrameworkChange}
                           className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400">IP Assignment Method</label>
                    <select name="ipAssignmentMethod" value={framework.ipAssignmentMethod} onChange={handleFrameworkChange}
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md">
                        <option value="Unknown">Select Method</option>
                        <option value="Founder_Assignment">Founder Assignment (Standard)</option>
                        <option value="Work_For_Hire">Work For Hire (Contractor Model)</option>
                        <option value="Automatic_Assignment">Automatic Assignment (via Contract)</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Purpose/Mission Statement</label>
                <textarea name="purpose" value={framework.purpose} onChange={handleFrameworkChange} rows={3}
                          className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md"></textarea>
            </div>

            <h3 className="text-xl font-semibold text-white border-b border-gray-700 pb-2 pt-4">Compliance Targets</h3>
            <p className="text-sm text-gray-500 mb-3">Select the critical regulatory environments the entity must comply with for simulation accuracy.</p>
            <div className="grid grid-cols-3 gap-4">
                {Object.values(ComplianceStandard).map((standard) => (
                    <div key={standard} className="flex items-center">
                        <input
                            id={standard}
                            type="checkbox"
                            checked={framework.complianceStandardsChecked.includes(standard)}
                            onChange={() => handleToggleCompliance(standard)}
                            className="h-4 w-4 text-cyan-600 bg-gray-800 border-gray-600 rounded focus:ring-cyan-500"
                        />
                        <label htmlFor={standard} className="ml-2 text-sm text-gray-300">
                            {standard}
                        </label>
                    </div>
                ))}
            </div>

            <button onClick={() => setActiveTab('components')} className="mt-6 w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg">
                2. Define Equity Structure &rarr;
            </button>
        </div>
    );

    const renderComponentsTab = () => (
        <div className="space-y-6">
            <h3 className="text-xl font-semibold text-white border-b border-gray-700 pb-2">Equity & Ownership Structure</h3>

            <div className="bg-gray-700 p-4 rounded-lg">
                <h4 className="text-lg font-medium text-white mb-3">Add New Stakeholder/Component</h4>
                <form onSubmit={handleAddComponent} className="grid grid-cols-7 gap-3 items-end">
                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-400">Name/Entity</label>
                        <input type="text" name="name" value={newEquityComponent.name} onChange={handleComponentChange}
                               className="mt-1 block w-full bg-gray-800 p-2 border border-gray-600 rounded-md" placeholder="e.g., Founder B, Seed Investor" required />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-400">Type</label>
                        <select name="shareType" value={newEquityComponent.shareType} onChange={handleComponentChange}
                                className="mt-1 block w-full bg-gray-800 p-2 border border-gray-600 rounded-md">
                            <option value="Common">Common</option>
                            <option value="Preferred">Preferred</option>
                            <option value="Warrant">Warrant</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-400">Share (%)</label>
                        <input type="number" name="percentage" value={newEquityComponent.percentage} onChange={handleComponentChange} min="0" max="100" step="0.01"
                               className="mt-1 block w-full bg-gray-800 p-2 border border-gray-600 rounded-md" required />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-xs font-medium text-gray-400">Vesting</label>
                        <input type="text" name="vestingSchedule" value={newEquityComponent.vestingSchedule} onChange={handleComponentChange}
                               className="mt-1 block w-full bg-gray-800 p-2 border border-gray-600 rounded-md" placeholder="e.g., 4yr/1yr cliff" />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-xs font-medium text-gray-400">Jurisdiction</label>
                        <input type="text" name="jurisdiction" value={newEquityComponent.jurisdiction} onChange={handleComponentChange}
                               className="mt-1 block w-full bg-gray-800 p-2 border border-gray-600 rounded-md" placeholder="e.g., USA, BVI" required />
                    </div>
                    <button type="submit" className="py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md">Add</button>
                </form>
            </div>

            <div className="mt-6">
                <h4 className="text-lg font-medium text-white mb-2">Current Components <span className={`font-bold ${totalEquity === '100.00' ? 'text-green-400' : 'text-red-400'}`}>(Total: {totalEquity}%)</span></h4>
                <div className="overflow-x-auto rounded-lg border border-gray-700">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300">Type</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300">Share (%)</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300">Vesting</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300">Jurisdiction</th>
                                <th className="px-4 py-3 text-xs font-medium text-gray-300 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {framework.components.map(c => (
                                <tr key={c.id}>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-white">{c.name}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-cyan-400">{c.shareType}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-yellow-400">{c.percentage.toFixed(2)}%</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{c.vestingSchedule || 'N/A'}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{c.jurisdiction}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-center">
                                        <button onClick={() => handleRemoveComponent(c.id)} className="text-red-500 hover:text-red-300">Remove</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="flex justify-between mt-6">
                <button onClick={() => setActiveTab('design')} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">
                    &larr; 1. Back to Details
                </button>
                <button onClick={() => setActiveTab('simulate')} disabled={framework.components.length === 0 || totalEquity !== '100.00'}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50">
                    3. Run Simulation & Analysis &rarr;
                </button>
            </div>
        </div>
    );

    const renderSimulationResults = () => {
        if (isLoading) {
            return (
                <div className="text-center p-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-cyan-500 mx-auto"></div>
                    <p className="mt-4 text-lg text-gray-300">Running AI Simulation and Compliance Checks...</p>
                    <p className="text-sm text-gray-500">Using model {state.activeModelId}. Analyzing {framework.components.length} equity components across {framework.complianceStandardsChecked.length} regulatory standards.</p>
                </div>
            );
        }

        if (!simulationResult) {
            return (
                <div className="p-12 text-center">
                    <p className="text-gray-400 text-lg">Simulation is ready to run.</p>
                    <button onClick={() => setActiveTab('simulate')} className="mt-4 px-6 py-2 bg-cyan-600 rounded-lg text-white">Go to Simulation</button>
                </div>
            );
        }

        const { riskAssessment, financialForecast, aiRecommendations } = simulationResult;
        const totalComplianceStandards = framework.complianceStandardsChecked.length;
        const failedCompliance = Object.values(complianceReports).filter(r => r.status === 'failed').length;

        return (
            <div className="space-y-8">
                <h3 className="text-2xl font-bold text-white border-b border-gray-700 pb-2">Simulation Complete</h3>

                {/* KPI Cards */}
                <div className="grid grid-cols-4 gap-6">
                    <div className="bg-gray-700 p-4 rounded-lg shadow-lg">
                        <p className="text-sm text-gray-400">Legal Risk Level</p>
                        <RiskBadge level={riskAssessment.legalRiskLevel} />
                    </div>
                    <div className="bg-gray-700 p-4 rounded-lg shadow-lg">
                        <p className="text-sm text-gray-400">Max Liability Exposure</p>
                        <p className="text-xl font-bold text-red-400">${financialForecast.liabilityExposure.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-700 p-4 rounded-lg shadow-lg">
                        <p className="text-sm text-gray-400">Estimated Annual Tax Rate</p>
                        <p className="text-xl font-bold text-green-400">{(financialForecast.taxImplications * 100).toFixed(2)}%</p>
                    </div>
                    <div className="bg-gray-700 p-4 rounded-lg shadow-lg">
                        <p className="text-sm text-gray-400">Compliance Status</p>
                        <p className={`text-xl font-bold ${failedCompliance > 0 ? 'text-orange-400' : 'text-green-400'}`}>
                            {totalComplianceStandards - failedCompliance}/{totalComplianceStandards} Passed
                        </p>
                    </div>
                </div>

                {/* Detailed Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Risk & Compliance Summary */}
                    <div className="space-y-4">
                        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                            <h4 className="font-semibold text-lg text-white mb-2">Legal Risk Summary</h4>
                            <p className="text-gray-400 text-sm">{riskAssessment.summary}</p>
                            {riskAssessment.policyViolations.length > 0 && (
                                <div className="mt-3 p-2 bg-red-900/50 rounded text-red-300 text-xs">
                                    <p className="font-semibold">Critical Policy Violations Detected:</p>
                                    <ul className="list-disc list-inside ml-2">
                                        {riskAssessment.policyViolations.map((v, i) => <li key={i}>{v}</li>)}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                            <h4 className="font-semibold text-lg text-white mb-2">Compliance Report Detail</h4>
                            {totalComplianceStandards === 0 ? (
                                <p className="text-gray-500 text-sm">No compliance standards selected for check.</p>
                            ) : (
                                <div className="space-y-2">
                                    {Object.entries(complianceReports).map(([standard, report]) => (
                                        <div key={standard} className="flex justify-between items-center text-sm">
                                            <span className="text-gray-400">{standard}</span>
                                            <span className={`font-semibold ${report.status === 'passed' ? 'text-green-500' : 'text-red-500'}`}>
                                                {report.status.toUpperCase()}
                                                {report.violations.length > 0 && (
                                                    <span className="ml-2 text-xs text-red-400">({report.violations.length})</span>
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                    <p className="text-xs text-gray-500 pt-2 border-t border-gray-700 mt-2">Est. Annual Compliance Management Cost: ${financialForecast.complianceCostEstimate.toLocaleString()}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* AI Recommendations */}
                    <div className="bg-gray-800 p-4 rounded-lg border border-cyan-600/50">
                        <h4 className="font-semibold text-lg text-cyan-400 mb-2 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6 1.11l-.422.245M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7.414 2.586a2 2 0 112.828 0m-8.485 2.121H17.5" /></svg>
                            AI Structure Optimization Insights
                        </h4>
                        <div className="whitespace-pre-wrap text-gray-300 text-sm p-2 bg-gray-900 rounded h-72 overflow-y-auto">
                            {aiRecommendations}
                        </div>
                        <p className="text-xs text-gray-500 mt-3">Generated by: {state.activeModelId} (LLM)</p>
                    </div>
                </div>

                <div className="flex justify-between mt-6">
                    <button onClick={() => setActiveTab('components')} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">
                        &larr; Back to Equity
                    </button>
                    <button onClick={() => setActiveTab('design')} className="px-4 py-2 text-sm font-medium bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg">
                        Start Refinement (New Iteration)
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="p-6 bg-gray-900 min-h-screen text-gray-300">
            <header className="mb-8">
                <h1 className="text-4xl font-extrabold text-white">Legal Framework Modeler</h1>
                <p className="text-gray-500">Design, analyze, and simulate new entity structures using AI-powered predictive models and compliance checks.</p>
                <div className="mt-4 p-3 bg-gray-800 rounded-lg flex justify-between items-center text-sm border-l-4 border-cyan-500">
                    <div>
                        <span className="text-cyan-400 font-medium text-lg">{framework.name}</span>
                        <p className="text-xs text-gray-500 mt-1">ID: {framework.frameworkId}</p>
                    </div>
                    <div className="flex space-x-3 items-center">
                        <EntityTypeBadge type={framework.entityType} />
                        <span className="text-gray-400"> | </span>
                        <span className="text-sm text-gray-400">{framework.jurisdiction}</span>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="border-b border-gray-700 mb-6">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    {['design', 'components', 'simulate', 'results'].map((tab, index) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`
                                whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm capitalize transition-colors
                                ${activeTab === tab ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                                ${index < (['design', 'components'].indexOf(activeTab) + 1) ? 'text-green-500' : ''}
                            `}
                        >
                            {index + 1}. {tab === 'design' ? 'Core Details' : tab === 'components' ? 'Equity Structure' : tab === 'simulate' ? 'Run Analysis' : 'Analysis Results'}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="bg-gray-800 p-8 rounded-xl shadow-2xl">
                {activeTab === 'design' && renderDesignTab()}
                {activeTab === 'components' && renderComponentsTab()}
                {activeTab === 'simulate' && (
                    <div className="space-y-8">
                        <h3 className="text-2xl font-semibold text-white">3. Final Review & Simulation Execution</h3>
                        <div className="p-5 bg-gray-700/50 rounded-lg space-y-3 border-l-4 border-yellow-500">
                            <p className="text-lg text-white font-medium">Ready to Analyze: {framework.name}</p>
                            <p className="text-sm text-gray-400">Entity: <span className="text-cyan-400">{framework.entityType} in {framework.jurisdiction}</span></p>
                            <p className="text-sm text-gray-400">Equity: <span className={`${totalEquity === '100.00' ? 'text-green-400' : 'text-red-400'}`}>{totalEquity}% allocated across {framework.components.length} components.</span></p>
                            <p className="text-sm text-gray-400">IP Method: <span className="text-cyan-400">{framework.ipAssignmentMethod}</span> | Compliance Checks: <span className="text-cyan-400">{framework.complianceStandardsChecked.join(', ')}</span></p>
                        </div>
                        
                        <p className="text-gray-400">Executing the simulation initiates complex AI models (Financial, Legal Risk, Compliance) to generate predictive outcomes and optimization recommendations. This process cannot be reversed once started.</p>

                        <button
                            onClick={runSimulation}
                            disabled={isLoading || framework.components.length === 0 || totalEquity !== '100.00' || framework.ipAssignmentMethod === 'Unknown'}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-lg font-bold rounded-lg disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <span>Running AI Analysis...</span>
                                </>
                            ) : (
                                <span>Execute Predictive Legal Simulation</span>
                            )}
                        </button>
                    </div>
                )}
                {activeTab === 'results' && renderSimulationResults()}
            </div>
        </div>
    );
};

export default FrameworkModeler;
```