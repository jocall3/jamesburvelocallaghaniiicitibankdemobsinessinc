import React, { useState, useCallback, useMemo, useContext, useEffect } from 'react';
// Assuming AIContext, IAIContext, and related types are imported from a centralized path
import {
    AIContext,
    ComplianceStandard,
    AIModelType,
    AIContextProvider,
    AIContextState,
    SecurityPolicy
} from '../../../../context/AIContext';

// Placeholder Icons (Using simple text/emoji for rapid development)
const IconLaw = () => <span className="text-2xl text-yellow-500">⚖️</span>;
const IconContract = () => <span className="text-xl text-cyan-400">📜</span>;
const IconCompliance = () => <span className="text-xl text-green-400">✅</span>;
const IconCode = () => <span className="text-xl text-indigo-400">💻</span>;
const IconLightBulb = () => <span className="text-xl text-yellow-400">💡</span>;
const IconLoading = () => <span className="animate-spin text-cyan-400">🔄</span>;

// Simple Card Component
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-700/50 ${className}`}>
        <h3 className="text-xl font-bold border-b border-gray-700 pb-3 mb-4 text-white flex items-center space-x-2">
            {title}
        </h3>
        {children}
    </div>
);

// Internal Hook Definition (Crucial for context usage)
const useAIContext = () => {
    const context = useContext(AIContext);
    if (!context) {
        throw new Error('useAIContext must be used within an AIContextProvider');
    }
    return context;
};

// --- A. Document Generation Tool ---
const DocumentGenerator: React.FC = () => {
    const { state, generateText } = useAIContext();
    const [docType, setDocType] = useState('NDA');
    const [partyA, setPartyA] = useState('My Corporation Inc.');
    const [partyB, setPartyB] = useState('Contractor Services LLC');
    const [jurisdiction, setJurisdiction] = useState('Delaware, USA');
    const [purpose, setPurpose] = useState('Discussing potential acquisition of IP assets.');
    const [generatedContent, setGeneratedContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = useCallback(async () => {
        if (!partyA || !partyB || !jurisdiction) return;
        setIsLoading(true);
        setGeneratedContent('');

        const prompt = `
            Act as a Senior Legal Counsel AI. Generate a comprehensive draft of a ${docType} legal document.
            Details:
            1. Document Type: ${docType}
            2. Party A (Disclosing): ${partyA}
            3. Party B (Receiving): ${partyB}
            4. Governing Jurisdiction: ${jurisdiction}
            5. Purpose/Scope: ${purpose}
            6. Output the complete draft in a structured text format (Markdown). Include all standard clauses for ${docType} (e.g., term, exclusions, remedies).
        `;

        try {
            const result = await generateText(prompt, { modelId: state.activeModelId || 'gpt-4-turbo', creative: false });
            setGeneratedContent(result.text);
        } catch (error) {
            setGeneratedContent('Error generating document. Check AI Model status and API key.');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [docType, partyA, partyB, jurisdiction, purpose, generateText, state.activeModelId]);

    return (
        <Card title="Legal Document Generator">
            <div className="grid grid-cols-2 gap-4 mb-6 text-gray-300">
                <div>
                    <label className="block text-sm font-medium text-gray-400">Document Type</label>
                    <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-cyan-500 focus:border-cyan-500"
                    >
                        <option value="NDA">Non-Disclosure Agreement (NDA)</option>
                        <option value="ToS">Terms of Service (ToS)</option>
                        <option value="Employment">Employment Contract</option>
                        <option value="DataPrivacyPolicy">Data Privacy Policy (GDPR/CCPA)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400">Governing Jurisdiction</label>
                    <input
                        type="text"
                        value={jurisdiction}
                        onChange={(e) => setJurisdiction(e.target.value)}
                        placeholder="e.g., UK, California, Texas"
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
                <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-400">Party A (Disclosing)</label>
                    <input
                        type="text"
                        value={partyA}
                        onChange={(e) => setPartyA(e.target.value)}
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
                <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-400">Party B (Receiving)</label>
                    <input
                        type="text"
                        value={partyB}
                        onChange={(e) => setPartyB(e.target.value)}
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-400">Purpose/Scope</label>
                    <textarea
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        rows={3}
                        placeholder="Describe the context of the agreement..."
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
            </div>

            <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700 transition duration-150 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold"
            >
                {isLoading ? <><IconLoading /> <span>Generating Draft...</span></> : <><IconLightBulb /> <span>Generate Legal Draft</span></>}
            </button>

            {generatedContent && (
                <div className="mt-6">
                    <h4 className="text-lg font-medium text-white mb-2">Generated {docType} Draft:</h4>
                    <pre className="whitespace-pre-wrap p-4 bg-gray-900 border border-gray-700 rounded text-sm text-green-300 max-h-96 overflow-y-auto font-mono">
                        {generatedContent}
                    </pre>
                </div>
            )}
        </Card>
    );
};

// --- B. Smart Contract Tool ---
const SmartContractTool: React.FC = () => {
    const { runAutomatedTests, generateText, state } = useAIContext();
    const [contractCode, setContractCode] = useState('pragma solidity ^0.8.0;\n\n// Add your contract code here for audit...');
    const [analysisResult, setAnalysisResult] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [mode, setMode] = useState<'audit' | 'generate'>('audit');
    const [generateType, setGenerateType] = useState('ERC-20 Token');

    const handleAudit = useCallback(async () => {
        setIsProcessing(true);
        setAnalysisResult('');

        try {
            // 1. Run simulated security/fuzzing test
            const testReport = await runAutomatedTests('smart-contract-security-scan', 'SmartContract', 'security');
            let resultText = `--- Automated Security & Fuzzing Report ---\n`;
            resultText += `Status: ${testReport.status.toUpperCase()}\n`;
            resultText += `Duration: ${testReport.durationMs}ms\n`;
            resultText += `Failed Assertions: ${testReport.failedAssertions}/${testReport.totalAssertions}\n\n`;

            if (testReport.status === 'failed') {
                resultText += "CRITICAL: Potential Re-entrancy or Integer Overflow detected. IMMEDIATE REVIEW REQUIRED.\n";
            } else {
                resultText += "Passed all standard security checks. No immediate critical flaws found.\n";
            }

            // 2. Use LLM to provide legal interpretation
            const prompt = `
                Act as a specialized Smart Contract Auditor AI. Review the following Solidity code snippet for legal and compliance risks (e.g., unauthorized access, data privacy implications, jurisdictional legality of function purpose).
                Code: ${contractCode}
                Provide a summary interpretation and list 3 main legal risks, if any, based on typical contract law assumptions.
            `;
            const legalInterpretation = await generateText(prompt, { modelId: state.activeModelId, creative: false });

            resultText += "\n--- AI Legal Interpretation ---\n";
            resultText += legalInterpretation.text;

            setAnalysisResult(resultText);

        } catch (error) {
            setAnalysisResult('Error during smart contract audit. Check AI Model status and logs.');
        } finally {
            setIsProcessing(false);
        }
    }, [contractCode, runAutomatedTests, generateText, state.activeModelId]);

    const handleGenerate = useCallback(async () => {
        setIsProcessing(true);
        setAnalysisResult('');

        const prompt = `
            Act as a specialized Smart Contract Engineer AI. Generate production-ready Solidity code for a basic ${generateType} token adhering to relevant standards (e.g., ERC-20, ERC-721).
            Include standard safety checks and clear SPDX license identifiers.
            Output ONLY the clean, runnable code block without any conversational filler, explanation, or markdown formatting (just the code).
        `;
        try {
            const generationResult = await generateText(prompt, { modelId: state.activeModelId, creative: false });
            setContractCode(generationResult.text);
            setAnalysisResult(`Code for "${generateType}" generated successfully. Now switch to Audit Mode to verify the security!`);
        } catch (error) {
            setAnalysisResult('Error generating contract code.');
        } finally {
            setIsProcessing(false);
        }
    }, [generateType, generateText, state.activeModelId]);

    return (
        <Card title="Smart Contract Architect">
            <div className="flex space-x-4 mb-4">
                <button
                    onClick={() => { setMode('audit'); setAnalysisResult(''); }}
                    className={`px-4 py-2 rounded text-sm font-semibold transition ${mode === 'audit' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                    Audit Existing Contract
                </button>
                <button
                    onClick={() => { setMode('generate'); setAnalysisResult(''); }}
                    className={`px-4 py-2 rounded text-sm font-semibold transition ${mode === 'generate' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                    Generate New Contract
                </button>
            </div>
            {mode === 'audit' && (
                <div className="text-gray-300">
                    <label className="block text-sm font-medium text-gray-400">Solidity Code to Audit</label>
                    <textarea
                        value={contractCode}
                        onChange={(e) => setContractCode(e.target.value)}
                        rows={10}
                        placeholder="Paste your Solidity code here..."
                        className="w-full mt-1 p-2 bg-gray-900 border border-gray-700 rounded font-mono text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button
                        onClick={handleAudit}
                        disabled={isProcessing}
                        className="w-full mt-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold"
                    >
                        {isProcessing ? <><IconLoading /> <span>Auditing...</span></> : <><IconCode /> <span>Run AI Audit & Interpretation</span></>}
                    </button>
                </div>
            )}
            {mode === 'generate' && (
                <div className="text-gray-300">
                    <label className="block text-sm font-medium text-gray-400">Target Contract Type/Description</label>
                    <input
                        type="text"
                        value={generateType}
                        onChange={(e) => setGenerateType(e.target.value)}
                        placeholder="e.g., ERC-721 NFT with royalty split"
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-yellow-500 focus:border-yellow-500"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isProcessing}
                        className="w-full mt-4 py-2 bg-yellow-600 text-gray-900 rounded hover:bg-yellow-700 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold"
                    >
                        {isProcessing ? <><IconLoading /> <span>Generating Code...</span></> : <><IconCode /> <span>Generate Contract Code</span></>}
                    </button>
                </div>
            )}
            {analysisResult && (
                <div className="mt-6">
                    <h4 className="text-lg font-medium text-white mb-2">Report / Output:</h4>
                    <pre className={`whitespace-pre-wrap p-4 bg-gray-900 border border-gray-700 rounded text-sm ${mode === 'audit' ? 'text-yellow-200' : 'text-green-300'} max-h-96 overflow-y-auto font-mono`}>
                        {analysisResult}
                    </pre>
                </div>
            )}
        </Card>
    );
};

// --- C. Compliance and Audit Tool ---
const ComplianceAuditor: React.FC = () => {
    const { state, assessCompliance, configureDataPrivacyPolicy, createSecurityPolicy } = useAIContext();
    const [selectedStandard, setSelectedStandard] = useState<ComplianceStandard>(ComplianceStandard.GDPR);
    const [complianceReport, setComplianceReport] = useState<AIContextState['complianceReports'][string] | null>(null);
    const [isAuditing, setIsAuditing] = useState(false);
    const [newPolicyName, setNewPolicyName] = useState('');
    const [newPolicyRule, setNewPolicyRule] = useState('');

    const handleRunCompliance = useCallback(async () => {
        setIsAuditing(true);
        setComplianceReport(null);
        try {
            const report = await assessCompliance(selectedStandard);
            setComplianceReport(report);
        } catch (error) {
            console.error(error);
        } finally {
            setIsAuditing(false);
        }
    }, [selectedStandard, assessCompliance]);

    const handleCreatePolicy = useCallback(async () => {
        if (!newPolicyName || !newPolicyRule) return;

        const newPolicy: Omit<SecurityPolicy, 'id' | 'version' | 'lastUpdated'> = {
            name: newPolicyName,
            description: `Auto-generated policy for ${newPolicyName}`,
            rules: [{ target: 'data.all', action: 'monitor', condition: newPolicyRule }],
            enforcementMode: 'monitor',
            complianceStandards: [ComplianceStandard.AI_ACT],
            priority: 10,
            isActive: true
        };

        try {
            await createSecurityPolicy(newPolicy);
            setNewPolicyName('');
            setNewPolicyRule('');
            alert('New Policy Created and set to monitor mode.');
        } catch (error) {
            console.error("Failed to create policy:", error);
        }
    }, [newPolicyName, newPolicyRule, createSecurityPolicy]);

    // Simple Audit Log Viewer
    const recentAuditLogs = useMemo(() => {
        return state.auditLog.filter(log => log.action.includes('Policy') || log.action.includes('Access') || log.action.includes('Compliance')).slice(0, 5);
    }, [state.auditLog]);

    return (
        <Card title="Compliance & Governance Auditor" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Compliance Check */}
                <Card title="Run Compliance Check" className="!p-4 bg-gray-900/50">
                    <div className="space-y-3 text-gray-300">
                        <p className="text-sm text-gray-400">Ensure your system meets global regulatory frameworks.</p>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Select Standard</label>
                            <select
                                value={selectedStandard}
                                onChange={(e) => setSelectedStandard(e.target.value as ComplianceStandard)}
                                className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-blue-500 focus:border-blue-500"
                            >
                                {Object.values(ComplianceStandard).map(std => (
                                    <option key={std} value={std}>{std}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={handleRunCompliance}
                            disabled={isAuditing}
                            className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold"
                        >
                            {isAuditing ? <><IconLoading /> <span>Running Audit...</span></> : <><IconCompliance /> <span>Audit {selectedStandard}</span></>}
                        </button>

                        {complianceReport && (
                            <div className={`mt-3 p-3 rounded text-sm font-medium ${complianceReport.status === 'passed' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                                <p className="font-bold">Result: {complianceReport.status.toUpperCase()}</p>
                                {complianceReport.violations.length > 0 && (
                                    <div className='mt-2'>
                                        <p className="font-semibold">Violations Detected:</p>
                                        <ul className="list-disc list-inside ml-2">
                                            {complianceReport.violations.map((v, i) => <li key={i}>{v}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </Card>

                {/* Policy Creator */}
                <Card title="Create New Security Policy" className="!p-4 bg-gray-900/50">
                    <div className="space-y-3 text-gray-300">
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Policy Name</label>
                            <input
                                type="text"
                                value={newPolicyName}
                                onChange={(e) => setNewPolicyName(e.target.value)}
                                placeholder="e.g., PII Access Lockout"
                                className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Rule Condition (AI Schema Syntax)</label>
                            <input
                                type="text"
                                value={newPolicyRule}
                                onChange={(e) => setNewPolicyRule(e.target.value)}
                                placeholder="e.g., user.role !== 'compliance_officer'"
                                className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded font-mono text-xs focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">If condition is TRUE, action is DENY/MONITOR.</p>
                        </div>
                        <button
                            onClick={handleCreatePolicy}
                            disabled={!newPolicyName || !newPolicyRule}
                            className="w-full py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 text-sm font-semibold"
                        >
                            Create & Deploy (Monitor Mode)
                        </button>
                    </div>
                </Card>

                {/* Audit Log Snippet */}
                <Card title="Recent Audit Logs" className="!p-4 bg-gray-900/50">
                    {recentAuditLogs.length === 0 ? (
                        <p className="text-gray-500 text-sm">No recent audit actions found.</p>
                    ) : (
                        <ul className="space-y-3 text-xs">
                            {recentAuditLogs.map((log, index) => (
                                <li key={index} className="pb-1 border-b border-gray-700">
                                    <div className="flex justify-between font-mono">
                                        <span className="text-yellow-400">{log.timestamp.toLocaleTimeString()}</span>
                                        <span className={`font-bold ${log.outcome === 'Failure' || log.outcome === 'Blocked' ? 'text-red-400' : 'text-green-400'}`}>{log.outcome}</span>
                                    </div>
                                    <p className="text-gray-300 mt-1">{log.action}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </Card>
    );
};


// --- Main Page Component ---
const LegalArchitectView: React.FC = () => {
    // Note: We intentionally avoid calling initializeAIContext here if the expectation is the provider handles initial load,
    // but include a check for the initializing state.
    const context = useContext(AIContext);
    if (!context) {
        // Fallback if provider is completely missing (shouldn't happen with the wrapper below)
        return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-red-500">Error: AI Context not available.</div>;
    }

    const { state } = context;
    const [activeTab, setActiveTab] = useState('documents');

    if (state.isInitializing) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
                <div className="text-center p-8">
                    <IconLoading />
                    <p className="mt-4 text-xl font-semibold">AI Legal Core Initializing...</p>
                    <p className="text-sm text-gray-400">Awaiting synchronization of models and legal frameworks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 p-8 md:p-12 space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-700 pb-4">
                <h1 className="text-4xl font-extrabold text-white tracking-wide flex items-center space-x-3 mb-4 md:mb-0">
                    <IconLaw />
                    <span>AI Legal Architect</span>
                </h1>
                <div className="text-right text-sm text-gray-400 bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <p>Core Model: <span className="text-cyan-400 font-mono">{state.activeModelId || 'N/A'}</span></p>
                    <p>Context Latency: <span className="text-green-500">{state.telemetryDashboard.averageLatency}ms</span></p>
                    <p>Last Update: <span className="text-yellow-500">{state.lastUpdate.toLocaleTimeString()}</span></p>
                </div>
            </header>

            {/* Tab Navigation */}
            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('documents')}
                        className={`py-3 px-1 font-medium text-sm border-b-2 transition duration-150 flex items-center space-x-2 ${activeTab === 'documents' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'}`}
                    >
                        <IconContract /> <span>Document Drafting</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('smartcontracts')}
                        className={`py-3 px-1 font-medium text-sm border-b-2 transition duration-150 flex items-center space-x-2 ${activeTab === 'smartcontracts' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'}`}
                    >
                        <IconCode /> <span>Smart Contract Architect</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('compliance')}
                        className={`py-3 px-1 font-medium text-sm border-b-2 transition duration-150 flex items-center space-x-2 ${activeTab === 'compliance' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'}`}
                    >
                        <IconCompliance /> <span>Compliance & Governance</span>
                    </button>
                </nav>
            </div>

            {/* Content Display */}
            <div className="pt-6 min-h-[60vh]">
                {activeTab === 'documents' && <DocumentGenerator />}
                {activeTab === 'smartcontracts' && <SmartContractTool />}
                {activeTab === 'compliance' && <ComplianceAuditor />}
            </div>

            <div className="mt-8 pt-8 border-t border-gray-800 text-xs text-gray-600">
                <p>Disclaimer: AI-generated legal documents require human review by a licensed attorney. This platform provides architectural drafting and analysis tools only. (AI Legal Architect v1.2)</p>
            </div>
        </div>
    );
};

// Export the main component wrapped in the provider
const LegalArchitectPage: React.FC = () => (
    <AIContextProvider>
        <LegalArchitectView />
    </AIContextProvider>
);

export default LegalArchitectPage;