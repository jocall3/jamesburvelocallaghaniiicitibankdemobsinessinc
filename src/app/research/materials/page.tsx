'use client';

import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { AIContext } from '../../../../context/AIContext'; // Adjust path as needed
import {
    Card,
    ExportedModal,
    ExportedTable,
    formatDate,
    IconPlus,
    IconEye,
    IconXCircle,
    Pagination,
    generatePaginationControls,
} from '../../../../components/ui/marketing/MarketingAutomation'; // Re-using UI components, adjust path

// Assuming MaterialsScienceDiscoveryJob is exported from AIContext
import type { MaterialsScienceDiscoveryJob } from '../../../../context/AIContext';

const pageTitle = "AI-Driven Materials Discovery Lab";

/**
 * MaterialsDiscoveryForm component for initiating new materials discovery jobs.
 */
const MaterialsDiscoveryForm: React.FC<{
    onSave: (jobName: string, targetProperties: Record<string, any>, constraints: Record<string, any>) => Promise<void>;
    onCancel: () => void;
    isLoading: boolean;
}> = ({ onSave, onCancel, isLoading }) => {
    const [jobName, setJobName] = useState('');
    // Initial example target properties and constraints
    const [targetProperties, setTargetProperties] = useState<Record<string, any>>({
        strength: { value: 100, unit: 'MPa' },
        conductivity: { value: 50, unit: 'S/m' },
        density: { value: 7.8, unit: 'g/cm³' },
    });
    const [constraints, setConstraints] = useState<Record<string, any>>({
        maxCostPerKg: { value: 100, unit: 'USD' },
        forbiddenElements: ['Pb', 'Cd'],
        minStabilityDays: 365,
    });

    // States for adding new properties/constraints dynamically
    const [newPropKey, setNewPropKey] = useState('');
    const [newPropValue, setNewPropValue] = useState('');
    const [newPropUnit, setNewPropUnit] = useState(''); // For properties like strength: {value, unit}

    const [newConstKey, setNewConstKey] = useState('');
    const [newConstValue, setNewConstValue] = useState('');
    const [newConstType, setNewConstType] = useState<'string' | 'number' | 'array'>('string'); // For constraints

    const handleAddProperty = () => {
        if (newPropKey && newPropValue) {
            setTargetProperties(prev => ({
                ...prev,
                [newPropKey]: { value: isNaN(Number(newPropValue)) ? newPropValue : Number(newPropValue), unit: newPropUnit || '' }
            }));
            setNewPropKey('');
            setNewPropValue('');
            setNewPropUnit('');
        }
    };

    const handleAddConstraint = () => {
        if (newConstKey && newConstValue) {
            let value: any = newConstValue;
            if (newConstType === 'number') {
                value = Number(newConstValue);
            } else if (newConstType === 'array') {
                value = newConstValue.split(',').map(s => s.trim()).filter(Boolean); // Filter out empty strings
            }
            setConstraints(prev => ({
                ...prev,
                [newConstKey]: value
            }));
            setNewConstKey('');
            setNewConstValue('');
            setNewConstType('string');
        }
    };

    const handleRemoveProperty = (key: string) => {
        setTargetProperties(prev => {
            const newState = { ...prev };
            delete newState[key];
            return newState;
        });
    };

    const handleRemoveConstraint = (key: string) => {
        setConstraints(prev => {
            const newState = { ...prev };
            delete newState[key];
            return newState;
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSave(jobName, targetProperties, constraints);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-gray-300">
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Job Name/Description</label>
                <input
                    type="text"
                    value={jobName}
                    onChange={(e) => setJobName(e.target.value)}
                    placeholder="e.g., High-strength lightweight alloy for aerospace"
                    required
                    className="w-full p-2 bg-gray-700/50 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                />
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Target Properties</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(targetProperties).map(([key, prop]) => (
                        <div key={key} className="flex items-center justify-between p-2 bg-gray-700/70 rounded-md">
                            <span className="text-sm">{key}: <span className="font-medium">{typeof prop === 'object' && 'value' in prop ? `${prop.value} ${prop.unit || ''}` : String(prop)}</span></span>
                            <button type="button" onClick={() => handleRemoveProperty(key)} className="text-red-400 hover:text-red-300 ml-2">
                                <IconXCircle className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="flex flex-wrap items-end gap-2 p-3 bg-gray-700/50 rounded-md">
                    <input
                        type="text"
                        placeholder="Property Key (e.g., strength)"
                        value={newPropKey}
                        onChange={(e) => setNewPropKey(e.target.value)}
                        className="flex-1 min-w-[120px] p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    />
                    <input
                        type="text"
                        placeholder="Value"
                        value={newPropValue}
                        onChange={(e) => setNewPropValue(e.target.value)}
                        className="flex-1 min-w-[80px] p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    />
                    <input
                        type="text"
                        placeholder="Unit (e.g., MPa)"
                        value={newPropUnit}
                        onChange={(e) => setNewPropUnit(e.target.value)}
                        className="flex-1 min-w-[80px] p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    />
                    <button type="button" onClick={handleAddProperty} className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-sm flex items-center space-x-1">
                        <IconPlus className="h-4 w-4" /> <span>Add</span>
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Constraints</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(constraints).map(([key, cons]) => (
                        <div key={key} className="flex items-center justify-between p-2 bg-gray-700/70 rounded-md">
                            <span className="text-sm">{key}: <span className="font-medium">{Array.isArray(cons) ? cons.join(', ') : String(cons)}</span></span>
                            <button type="button" onClick={() => handleRemoveConstraint(key)} className="text-red-400 hover:text-red-300 ml-2">
                                <IconXCircle className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="flex flex-wrap items-end gap-2 p-3 bg-gray-700/50 rounded-md">
                    <input
                        type="text"
                        placeholder="Constraint Key (e.g., maxCostPerKg)"
                        value={newConstKey}
                        onChange={(e) => setNewConstKey(e.target.value)}
                        className="flex-1 min-w-[120px] p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    />
                    <select
                        value={newConstType}
                        onChange={(e) => setNewConstType(e.target.value as typeof newConstType)}
                        className="flex-none w-24 p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    >
                        <option value="string">String</option>
                        <option value="number">Number</option>
                        <option value="array">Array</option>
                    </select>
                    <input
                        type="text"
                        placeholder={newConstType === 'array' ? 'Comma-separated values' : 'Value'}
                        value={newConstValue}
                        onChange={(e) => setNewConstValue(e.target.value)}
                        className="flex-1 min-w-[120px] p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                    />
                    <button type="button" onClick={handleAddConstraint} className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-sm flex items-center space-x-1">
                        <IconPlus className="h-4 w-4" /> <span>Add</span>
                    </button>
                </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">Cancel</button>
                <button type="submit" disabled={isLoading || !jobName.trim()} className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed">
                    {isLoading ? 'Starting...' : 'Start Discovery Job'}
                </button>
            </div>
        </form>
    );
};

/**
 * Main Materials Discovery Lab Page component.
 */
const MaterialsDiscoveryLabPage: React.FC = () => {
    const aiContext = useContext(AIContext);
    if (!aiContext) {
        throw new Error('AIContext is not available. Ensure AIContextProvider wraps this component.');
    }
    const { state, startMaterialsDiscoveryJob, getMaterialsDiscoveryResult, publishAIEvent } = aiContext;

    const { materialsScienceDiscoveryJobs } = state;

    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [isLoadingJob, setIsLoadingJob] = useState(false);
    const [selectedJob, setSelectedJob] = useState<MaterialsScienceDiscoveryJob | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [sortKey, setSortKey] = useState('startTime');
    const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAndSortedJobs = useMemo(() => {
        let sorted = Object.values(materialsScienceDiscoveryJobs); // materialsScienceDiscoveryJobs is a Record<string, MaterialsScienceDiscoveryJob>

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
                // Handle progress for display purposes, assuming progress property directly (AIContext updates it)
                if (sortKey === 'progress') {
                    const progressA = a.status === 'completed' ? 100 : a.progress;
                    const progressB = b.status === 'completed' ? 100 : b.progress;
                    return sortDirection === 'asc' ? progressA - progressB : progressB - progressA;
                }
                return 0;
            });
        }

        if (searchTerm) {
            sorted = sorted.filter(job =>
                job.jobId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (job.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || // Search by job name/description
                JSON.stringify(job.targetProperties).toLowerCase().includes(searchTerm.toLowerCase()) ||
                JSON.stringify(job.constraints).toLowerCase().includes(searchTerm.toLowerCase()) ||
                job.status.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return sorted;
    }, [materialsScienceDiscoveryJobs, sortKey, sortDirection, searchTerm]);

    const paginatedJobs = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredAndSortedJobs.slice(startIndex, startIndex + pageSize);
    }, [filteredAndSortedJobs, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredAndSortedJobs.length / pageSize);
    const pagination: Pagination = { currentPage, totalPages, pageSize, totalItems: filteredAndSortedJobs.length };

    const handlePageChange = (page: number) => setCurrentPage(page);
    const handleSort = (key: string) => {
        if (key === sortKey) {
            setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const handleStartJob = async (jobName: string, targetProperties: Record<string, any>, constraints: Record<string, any>) => {
        setIsLoadingJob(true);
        try {
            await startMaterialsDiscoveryJob(jobName, targetProperties, constraints);
            setFormModalOpen(false);
            publishAIEvent('user_action', { action: 'start_materials_discovery_job', jobName, targetProperties, constraints });
        } catch (error) {
            console.error("Failed to start materials discovery job:", error);
            // TODO: Display error to user
        } finally {
            setIsLoadingJob(false);
        }
    };

    const handleViewDetails = async (job: MaterialsScienceDiscoveryJob) => {
        setSelectedJob(job);
        setDetailModalOpen(true);
        // Fetch latest status/results for the job if it's still running or to get fresh data
        if (job.status !== 'completed' && job.status !== 'failed') {
            try {
                const latestJob = await getMaterialsDiscoveryResult(job.jobId);
                setSelectedJob(latestJob);
            } catch (error) {
                console.error("Failed to fetch latest job details:", error);
            }
        }
    };

    const discoveryColumns = useMemo(() => [
        { key: 'name', label: 'Job Name', sortable: true, render: (job: MaterialsScienceDiscoveryJob) => job.name || job.jobId.substring(0, 10) + '...' },
        { key: 'targetProperties', label: 'Targets', render: (job: MaterialsScienceDiscoveryJob) => Object.keys(job.targetProperties).join(', ') },
        { key: 'status', label: 'Status', sortable: true, render: (job: MaterialsScienceDiscoveryJob) => (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                job.status === 'completed' ? 'bg-green-600 text-white' :
                job.status === 'in-progress' ? 'bg-blue-600 text-white' :
                job.status === 'queued' ? 'bg-yellow-600 text-white' :
                'bg-red-600 text-white'
            }`}>
                {job.status}
            </span>
        )},
        { key: 'progress', label: 'Progress', sortable: true, render: (job: MaterialsScienceDiscoveryJob) => (
            <div className="flex items-center">
                <div className="w-24 bg-gray-600 rounded-full h-2.5">
                    <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${job.progress}%` }}></div>
                </div>
                <span className="text-xs text-gray-400 ml-2">{job.progress.toFixed(0)}%</span>
            </div>
        )},
        { key: 'startTime', label: 'Start Time', sortable: true, render: (job: MaterialsScienceDiscoveryJob) => formatDate(job.startTime) },
        { key: 'bestCandidatesFound', label: 'Candidates', render: (job: MaterialsScienceDiscoveryJob) => job.bestCandidatesFound?.length > 0 ? `${job.bestCandidatesFound.length} found` : 'N/A' },
        {
            key: 'actions',
            label: 'Actions',
            render: (job: MaterialsScienceDiscoveryJob) => (
                <div className="flex space-x-2">
                    <button onClick={() => handleViewDetails(job)} className="text-cyan-500 hover:text-cyan-400"><IconEye /></button>
                </div>
            )
        },
    ], []);

    // Set up a periodic refresh for job statuses (optional but good for 'in-progress' jobs)
    useEffect(() => {
        const interval = setInterval(() => {
            Object.values(materialsScienceDiscoveryJobs).forEach(async (job) => {
                if (job.status === 'in-progress' || job.status === 'queued') {
                    try {
                        // This update will trigger a re-render because AIContext state changes
                        await getMaterialsDiscoveryResult(job.jobId);
                    } catch (error) {
                        console.warn(`Failed to refresh status for job ${job.jobId}:`, error);
                    }
                }
            });
        }, 5000); // Refresh every 5 seconds
        return () => clearInterval(interval);
    }, [materialsScienceDiscoveryJobs, getMaterialsDiscoveryResult]);


    if (aiContext.state.isInitializing) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500"></div>
                <p className="ml-3">Loading AI Context...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6 sm:p-8 lg:p-12 space-y-8">
            <h1 className="text-4xl font-bold text-white mb-6">{pageTitle}</h1>

            <Card title="Materials Discovery Jobs">
                <div className="mb-6 flex justify-between items-center">
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="p-2 rounded bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    <button
                        onClick={() => setFormModalOpen(true)}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center space-x-2"
                    >
                        <IconPlus className="h-4 w-4" />
                        <span>New Discovery Job</span>
                    </button>
                </div>

                <ExportedTable
                    data={paginatedJobs}
                    columns={discoveryColumns}
                    keyField="jobId"
                    pagination={pagination}
                    onPageChange={handlePageChange}
                    onSort={handleSort}
                    currentSortKey={sortKey}
                    sortDirection={sortDirection}
                    isLoading={Object.values(materialsScienceDiscoveryJobs).length === 0 && !isLoadingJob && !state.isInitializing} // Initial load check
                />
            </Card>

            <ExportedModal
                title="Start New Materials Discovery Job"
                isOpen={isFormModalOpen}
                onClose={() => setFormModalOpen(false)}
                className="max-w-4xl"
            >
                <MaterialsDiscoveryForm
                    onSave={handleStartJob}
                    onCancel={() => setFormModalOpen(false)}
                    isLoading={isLoadingJob}
                />
            </ExportedModal>

            {selectedJob && (
                <ExportedModal
                    title={`Job Details: ${selectedJob.name || selectedJob.jobId.substring(0, 10) + '...'}`}
                    isOpen={isDetailModalOpen}
                    onClose={() => setDetailModalOpen(false)}
                    className="max-w-4xl"
                >
                    <div className="space-y-4 text-gray-300">
                        <h3 className="text-xl font-bold text-white mb-2">{selectedJob.name || `Job ID: ${selectedJob.jobId}`}</h3>
                        <p><strong>Status:</strong> {selectedJob.status} <span className="ml-2 text-sm text-gray-400">({selectedJob.progress.toFixed(1)}% complete)</span></p>
                        <p><strong>Start Time:</strong> {formatDate(selectedJob.startTime)}</p>
                        {selectedJob.endTime && <p><strong>End Time:</strong> {formatDate(selectedJob.endTime)}</p>}

                        <div className="bg-gray-800 p-4 rounded-md">
                            <h4 className="font-semibold text-white mb-2">Target Properties:</h4>
                            <ul className="list-disc list-inside space-y-1">
                                {Object.entries(selectedJob.targetProperties).map(([key, value]) => (
                                    <li key={key} className="text-sm">
                                        {key}: {typeof value === 'object' && 'value' in value ? `${value.value} ${value.unit || ''}` : String(value)}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-gray-800 p-4 rounded-md">
                            <h4 className="font-semibold text-white mb-2">Constraints:</h4>
                            <ul className="list-disc list-inside space-y-1">
                                {Object.entries(selectedJob.constraints).map(([key, value]) => (
                                    <li key={key} className="text-sm">
                                        {key}: {Array.isArray(value) ? value.join(', ') : String(value)}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {selectedJob.bestCandidatesFound && selectedJob.bestCandidatesFound.length > 0 && (
                            <div className="bg-gray-800 p-4 rounded-md">
                                <h4 className="font-semibold text-white mb-2">Best Candidates Found:</h4>
                                <div className="space-y-3">
                                    {selectedJob.bestCandidatesFound.map((candidate, index) => (
                                        <div key={index} className="border border-gray-700 p-3 rounded-md">
                                            <p className="font-medium text-cyan-400">{candidate.materialName || `Candidate ${index + 1}`}</p>
                                            <ul className="list-disc list-inside text-sm ml-4 mt-1">
                                                {Object.entries(candidate.properties).map(([propKey, propValue]) => (
                                                    <li key={propKey}>{propKey}: {typeof propValue === 'object' && 'value' in propValue ? `${propValue.value} ${propValue.unit || ''}` : String(propValue)}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {selectedJob.status === 'failed' && selectedJob.error && (
                            <div className="bg-red-900/30 p-4 rounded-md text-red-400">
                                <h4 className="font-semibold text-red-300 mb-2">Error Details:</h4>
                                <p className="text-sm">{selectedJob.error}</p>
                            </div>
                        )}
                    </div>
                </ExportedModal>
            )}
        </div>
    );
};

export default MaterialsDiscoveryLabPage;