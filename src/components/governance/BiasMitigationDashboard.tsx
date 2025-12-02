```typescript
import React, { useContext, useState, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { AIContext, BiasDetectionReport, AIModelConfig, KnowledgeBaseEntry } from '../../context/AIContext';

// Assuming these are common components available in the project
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-gray-800/50 border border-gray-700 rounded-lg shadow-lg p-6 ${className}`}>
        <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
        {children}
    </div>
);

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'md' | 'lg' | 'xl' }> = ({ isOpen, onClose, title, children, size = 'lg' }) => {
    if (!isOpen) return null;
    const sizeClasses = {
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl'
    };
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};

const IconScan = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm2-2a1 1 0 00-1 1v10a1 1 0 001 1h10a1 1 0 001-1V4a1 1 0 00-1-1H5z" clipRule="evenodd" /><path d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" /></svg>;
const IconCheckCircle = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const IconExclamation = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;


const BiasReportDetailView: React.FC<{ report: BiasDetectionReport, model?: AIModelConfig, dataset?: KnowledgeBaseEntry }> = ({ report, model, dataset }) => {
    const fairnessMetricsData = report.fairnessMetrics ? Object.entries(report.fairnessMetrics).map(([name, value]) => ({ name, value })) : [];

    return (
        <div className="text-gray-300 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-sm text-gray-400">Model Scanned</p>
                    <p className="text-lg font-semibold text-white">{model?.name || report.modelId}</p>
                </div>
                 <div className="bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-sm text-gray-400">Dataset Used</p>
                    <p className="text-lg font-semibold text-white">{dataset?.title || 'N/A'}</p>
                </div>
                <div className="bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-sm text-gray-400">Scan Date</p>
                    <p className="text-lg font-semibold text-white">{new Date(report.lastRun).toLocaleString()}</p>
                </div>
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg">
                <h4 className="text-md font-semibold text-white mb-2">Detected Biases</h4>
                {report.detectedBias.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                        {report.detectedBias.map(bias => (
                            <li key={bias} className="bg-yellow-600/30 text-yellow-300 text-xs font-medium px-2.5 py-0.5 rounded-full">{bias}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-green-400 flex items-center gap-2"><IconCheckCircle /> No significant biases detected.</p>
                )}
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg">
                <h4 className="text-md font-semibold text-white mb-2">Mitigation Suggestions</h4>
                {report.mitigationSuggestions.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-gray-400">
                        {report.mitigationSuggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500">No specific suggestions provided.</p>
                )}
            </div>

            {fairnessMetricsData.length > 0 && (
                <Card title="Fairness Metrics">
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={fairnessMetricsData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <XAxis type="number" stroke="#9ca3af" domain={[0, 1]} />
                            <YAxis type="category" dataKey="name" stroke="#9ca3af" width={150} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }}
                                labelStyle={{ color: '#e5e7eb' }}
                                formatter={(value: number) => value.toFixed(3)}
                            />
                            <Legend />
                            <Bar dataKey="value" name="Score (Ideal is ~1.0)" barSize={20}>
                                {fairnessMetricsData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.value < 0.8 ? '#f87171' : entry.value > 1.2 ? '#f87171' : '#4ade80'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <p className="text-xs text-gray-500 text-center mt-2">Metrics are often ratios where a value of 1.0 indicates perfect fairness. Values far from 1.0 may indicate bias.</p>
                </Card>
            )}
        </div>
    );
};


export const BiasMitigationDashboard: React.FC = () => {
    const aiContext = useContext(AIContext);
    if (!aiContext) {
        throw new Error("BiasMitigationDashboard must be used within an AIContextProvider");
    }
    const { state, detectBiasInModel } = aiContext;

    const [isLoadingScan, setIsLoadingScan] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
    const [scanModelId, setScanModelId] = useState<string>(state.availableModels[0]?.id || '');
    const [scanDatasetId, setScanDatasetId] = useState<string>(state.knowledgeBases[0]?.id || '');

    const biasReports = useMemo(() => {
        return Object.values(state.biasDetectionReports).sort((a, b) => new Date(b.lastRun).getTime() - new Date(a.lastRun).getTime());
    }, [state.biasDetectionReports]);

    const selectedReport = useMemo(() => {
        if (!selectedReportId) return null;
        return state.biasDetectionReports[selectedReportId];
    }, [selectedReportId, state.biasDetectionReports]);
    
    const handleRunScan = useCallback(async () => {
        if (!scanModelId || !scanDatasetId) {
            alert('Please select a model and a dataset to scan.');
            return;
        }
        setIsLoadingScan(true);
        try {
            await detectBiasInModel(scanModelId, scanDatasetId);
        } catch (error) {
            console.error("Failed to run bias scan:", error);
            // In a real app, show a toast notification
        } finally {
            setIsLoadingScan(false);
        }
    }, [scanModelId, scanDatasetId, detectBiasInModel]);

    const handleViewReport = (reportId: string) => {
        setSelectedReportId(reportId);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6 text-gray-200">
            <h2 className="text-3xl font-bold text-white">AI Bias & Mitigation Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
                    <p className="text-sm text-gray-400">Global Bias Level</p>
                    <p className={`text-2xl font-bold capitalize ${state.biasMitigationStatus.globalBiasLevel === 'low' ? 'text-green-400' : 'text-yellow-400'}`}>
                        {state.biasMitigationStatus.globalBiasLevel}
                    </p>
                </div>
                 <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
                    <p className="text-sm text-gray-400">Total Bias Reports</p>
                    <p className="text-2xl font-bold text-cyan-400">{biasReports.length}</p>
                </div>
                 <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
                    <p className="text-sm text-gray-400">Models with Bias Detected</p>
                    <p className="text-2xl font-bold text-yellow-400">
                        {new Set(biasReports.filter(r => r.detectedBias.length > 0).map(r => r.modelId)).size}
                    </p>
                </div>
                 <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
                    <p className="text-sm text-gray-400">Active Mitigations</p>
                    <p className="text-2xl font-bold text-blue-400">{state.biasMitigationStatus.activeMitigationMethods.length}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Bias Detection Reports">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-700/50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Model</th>
                                        <th scope="col" className="px-6 py-3">Detected Biases</th>
                                        <th scope="col" className="px-6 py-3">Scan Date</th>
                                        <th scope="col" className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {biasReports.map(report => (
                                        <tr key={report.modelId + report.lastRun} className="bg-gray-800/30 border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                                {state.availableModels.find(m => m.id === report.modelId)?.name || report.modelId}
                                            </td>
                                            <td className="px-6 py-4">
                                                {report.detectedBias.length > 0 ? (
                                                    <span className="flex items-center gap-2 text-yellow-300">
                                                        <IconExclamation /> {report.detectedBias.length} issue(s)
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-2 text-green-400">
                                                        <IconCheckCircle /> None
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">{new Date(report.lastRun).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => handleViewReport(Object.keys(state.biasDetectionReports).find(key => state.biasDetectionReports[key] === report)!)}
                                                    className="font-medium text-cyan-400 hover:underline"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
                <div className="space-y-6">
                    <Card title="Trigger New Scan">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Select Model</label>
                                <select 
                                    value={scanModelId}
                                    onChange={(e) => setScanModelId(e.target.value)}
                                    className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
                                >
                                    {state.availableModels.map(model => (
                                        <option key={model.id} value={model.id}>{model.name}</option>
                                    ))}
                                </select>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Select Dataset</label>
                                <select 
                                    value={scanDatasetId}
                                    onChange={(e) => setScanDatasetId(e.target.value)}
                                    className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
                                >
                                    {state.knowledgeBases.map(kb => (
                                        <option key={kb.id} value={kb.id}>{kb.title}</option>
                                    ))}
                                </select>
                            </div>
                            <button 
                                onClick={handleRunScan}
                                disabled={isLoadingScan}
                                className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                            >
                                {isLoadingScan ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                ) : (
                                    <IconScan />
                                )}
                                <span>{isLoadingScan ? 'Scanning...' : 'Run Bias Scan'}</span>
                            </button>
                        </div>
                    </Card>
                    <Card title="Active Mitigation Strategies">
                        <ul className="space-y-2">
                           {state.biasMitigationStatus.activeMitigationMethods.map(method => (
                               <li key={method} className="bg-gray-700/50 p-2 rounded-md text-sm text-blue-300">
                                   {method}
                               </li>
                           ))}
                        </ul>
                    </Card>
                </div>
            </div>

            <Modal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Bias Detection Report Details"
                size="xl"
            >
                {selectedReport && (
                    <BiasReportDetailView 
                        report={selectedReport} 
                        model={state.availableModels.find(m => m.id === selectedReport.modelId)}
                        // In a real app, the report would contain the datasetId. Here we make a heuristic guess.
                        dataset={state.knowledgeBases.find(kb => kb.id === scanDatasetId)}
                    />
                )}
            </Modal>
        </div>
    );
};
```