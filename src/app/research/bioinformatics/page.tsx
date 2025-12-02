'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Card from '../../components/Card'; // Adjust path if needed
import {
    useAIContext,
    BioinformaticsAnalysisStatus,
    ExportedModal,
    ExportedTable,
    formatDate,
    Pagination,
    IconPlus, IconEye, IconPlay
} from '../../providers/AIProvider'; // Adjust path, assuming AIProvider exports these utilities and interfaces

const BioinformaticsAnalysisPage: React.FC = () => {
    const { state, startBioinformaticsAnalysis } = useAIContext();
    const { bioinformaticsAnalysisStatus } = state;

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [newAnalysisData, setNewAnalysisData] = useState({
        datasetId: '',
        analysisType: 'Genomic Sequencing' as BioinformaticsAnalysisStatus['analysisType'],
        parameters: '{}', // Stringified JSON
    });
    const [isStartingAnalysis, setIsStartingAnalysis] = useState(false);
    const [selectedAnalysisForResults, setSelectedAnalysisForResults] = useState<BioinformaticsAnalysisStatus | null>(null);
    const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);

    // Pagination & Sorting
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [sortKey, setSortKey] = useState('lastUpdate');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [searchTerm, setSearchTerm] = useState('');

    const analysisTypeOptions = useMemo(() => ([
        'Genomic Sequencing', 'Protein Folding', 'Gene Expression', 'Variant Calling', 'Transcriptomics', 'Metabolomics', 'Proteomics'
    ]), []);

    const filteredAndSortedAnalyses = useMemo(() => {
        let sorted = Object.values(bioinformaticsAnalysisStatus);

        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            sorted = sorted.filter(a =>
                a.analysisId.toLowerCase().includes(lowerCaseSearchTerm) ||
                a.datasetId.toLowerCase().includes(lowerCaseSearchTerm) ||
                a.analysisType.toLowerCase().includes(lowerCaseSearchTerm) ||
                a.status.toLowerCase().includes(lowerCaseSearchTerm)
            );
        }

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
        return sorted;
    }, [bioinformaticsAnalysisStatus, sortKey, sortDirection, searchTerm]);

    const paginatedAnalyses = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredAndSortedAnalyses.slice(startIndex, startIndex + pageSize);
    }, [filteredAndSortedAnalyses, currentPage, pageSize]);

    const totalAnalyses = filteredAndSortedAnalyses.length;
    const totalPages = Math.ceil(totalAnalyses / pageSize);
    const pagination: Pagination = { currentPage, totalPages, pageSize, totalItems: totalAnalyses };

    const handlePageChange = (page: number) => setCurrentPage(page);
    const handleSort = (key: string) => {
        if (key === sortKey) {
            setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const handleNewAnalysisChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewAnalysisData(prev => ({ ...prev, [name]: value }));
    };

    const handleStartAnalysis = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsStartingAnalysis(true);
        try {
            const parsedParams = JSON.parse(newAnalysisData.parameters);
            await startBioinformaticsAnalysis(
                newAnalysisData.datasetId,
                newAnalysisData.analysisType,
                parsedParams
            );
            setIsFormModalOpen(false);
            setNewAnalysisData({ datasetId: '', analysisType: analysisTypeOptions[0], parameters: '{}' });
        } catch (error) {
            console.error('Failed to start bioinformatics analysis:', error);
            alert('Failed to start analysis. Please ensure Dataset ID is valid and Parameters are correct JSON.');
        } finally {
            setIsStartingAnalysis(false);
        }
    };

    const handleViewResults = useCallback((analysisId: string) => {
        const analysis = Object.values(bioinformaticsAnalysisStatus).find(a => a.analysisId === analysisId);
        if (analysis) {
            setSelectedAnalysisForResults(analysis);
            setIsResultsModalOpen(true);
        }
    }, [bioinformaticsAnalysisStatus]);

    const analysisColumns = useMemo(() => [
        { key: 'analysisId', label: 'ID', sortable: true },
        { key: 'datasetId', label: 'Dataset', sortable: true },
        { key: 'analysisType', label: 'Type', sortable: true },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (item: BioinformaticsAnalysisStatus) => (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    item.status === 'completed' ? 'bg-green-600 text-white' :
                    item.status === 'in-progress' ? 'bg-blue-600 text-white animate-pulse' :
                    item.status === 'pending' ? 'bg-yellow-600 text-white' :
                    item.status === 'failed' ? 'bg-red-600 text-white' :
                    'bg-gray-600 text-white'
                }`}>
                    {item.status.toUpperCase()}
                </span>
            ),
        },
        {
            key: 'progress',
            label: 'Progress',
            sortable: true,
            render: (item: BioinformaticsAnalysisStatus) => (
                <div className="flex items-center w-28">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${item.progress || 0}%` }}></div>
                    </div>
                    <span className="text-xs text-gray-400 ml-2">{item.progress?.toFixed(0) || 0}%</span>
                </div>
            ),
        },
        { key: 'lastUpdate', label: 'Last Update', sortable: true, render: (item: BioinformaticsAnalysisStatus) => formatDate(item.lastUpdate) },
        {
            key: 'actions',
            label: 'Actions',
            render: (item: BioinformaticsAnalysisStatus) => (
                <div className="flex space-x-2">
                    {item.status === 'completed' && item.result && (
                        <button
                            onClick={() => handleViewResults(item.analysisId)}
                            className="text-cyan-500 hover:text-cyan-400"
                            title="View Results"
                        >
                            <IconEye />
                        </button>
                    )}
                    {/* Placeholder for additional actions like 'Cancel' or 'Delete' if implemented in AIProvider */}
                </div>
            ),
        },
    ], [handleViewResults]);

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold text-white mb-6">Bioinformatics Analysis Platform</h1>

            <Card title="Current Analyses">
                <div className="mb-4 flex justify-between items-center">
                    <input
                        type="text"
                        placeholder="Search analyses..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="p-2 rounded bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    <button
                        onClick={() => {
                            setNewAnalysisData({ datasetId: '', analysisType: analysisTypeOptions[0], parameters: '{}' });
                            setIsFormModalOpen(true);
                        }}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center space-x-2"
                    >
                        <IconPlus /> <span>Start New Analysis</span>
                    </button>
                </div>

                <ExportedTable
                    data={paginatedAnalyses}
                    columns={analysisColumns}
                    keyField="analysisId"
                    pagination={pagination}
                    onPageChange={handlePageChange}
                    onSort={handleSort}
                    currentSortKey={sortKey}
                    sortDirection={sortDirection}
                    isLoading={state.isInitializing} // General context loading indicator
                />
            </Card>

            {/* Modal for Starting New Analysis */}
            <ExportedModal
                title="Start New Bioinformatics Analysis"
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                className="max-w-xl"
            >
                <form onSubmit={handleStartAnalysis} className="space-y-4 text-gray-300">
                    <div>
                        <label htmlFor="datasetId" className="block text-sm font-medium text-gray-400">Dataset ID</label>
                        <input
                            type="text"
                            name="datasetId"
                            id="datasetId"
                            value={newAnalysisData.datasetId}
                            onChange={handleNewAnalysisChange}
                            required
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="analysisType" className="block text-sm font-medium text-gray-400">Analysis Type</label>
                        <select
                            name="analysisType"
                            id="analysisType"
                            value={newAnalysisData.analysisType}
                            onChange={handleNewAnalysisChange}
                            required
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                        >
                            {analysisTypeOptions.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="parameters" className="block text-sm font-medium text-gray-400">Parameters (JSON)</label>
                        <textarea
                            name="parameters"
                            id="parameters"
                            value={newAnalysisData.parameters}
                            onChange={handleNewAnalysisChange}
                            rows={6}
                            required
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md font-mono text-sm focus:ring-cyan-500 focus:border-cyan-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Example: <code>{`{ "assembly_version": "GRCh38", "min_read_depth": 10 }`}</code></p>
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setIsFormModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isStartingAnalysis}
                            className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 justify-center"
                        >
                            {isStartingAnalysis ? (
                                <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> <span>Starting...</span></>
                            ) : (
                                <><IconPlay /> <span>Start Analysis</span></>
                            )}
                        </button>
                    </div>
                </form>
            </ExportedModal>

            {/* Modal for Viewing Results */}
            <ExportedModal
                title={`Results for ${selectedAnalysisForResults?.analysisId || 'Analysis'}`}
                isOpen={isResultsModalOpen}
                onClose={() => setIsResultsModalOpen(false)}
                className="max-w-2xl"
            >
                {selectedAnalysisForResults ? (
                    <div className="space-y-4">
                        <p><span className="font-semibold text-gray-400">Dataset ID:</span> {selectedAnalysisForResults.datasetId}</p>
                        <p><span className="font-semibold text-gray-400">Analysis Type:</span> {selectedAnalysisForResults.analysisType}</p>
                        <p><span className="font-semibold text-gray-400">Status:</span> {selectedAnalysisForResults.status.toUpperCase()}</p>
                        <p><span className="font-semibold text-gray-400">Last Update:</span> {formatDate(selectedAnalysisForResults.lastUpdate)}</p>
                        <div className="bg-gray-700/50 p-4 rounded-md">
                            <h4 className="font-semibold text-gray-400 mb-2">Analysis Result:</h4>
                            {selectedAnalysisForResults.result ? (
                                <pre className="whitespace-pre-wrap break-all font-mono text-sm text-gray-200 bg-gray-800 p-3 rounded-md max-h-96 overflow-auto">
                                    {JSON.stringify(selectedAnalysisForResults.result, null, 2)}
                                </pre>
                            ) : (
                                <p className="text-gray-400">No results available yet for this analysis.</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <p className="text-red-400">Analysis details not found.</p>
                )}
            </ExportedModal>
        </div>
    );
};

export default BioinformaticsAnalysisPage;