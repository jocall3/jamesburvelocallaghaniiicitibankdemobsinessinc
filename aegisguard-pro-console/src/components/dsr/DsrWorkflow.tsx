import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { DataContext } from '../../context/DataContext';
import { mockApi } from '../../services/mockApi'; // Assuming mockApi contains the data and functions
import {
    ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon, ArrowPathIcon,
    FilterIcon, PlusIcon, EyeIcon, PencilSquareIcon, TrashIcon, ClockIcon,
    ExclamationTriangleIcon, CheckCircleIcon, XCircleIcon, TagIcon,
    DocumentTextIcon, ShieldCheckIcon, CloudArrowUpIcon, CreditCardIcon,
    ReceiptPercentIcon, ScaleIcon, PuzzlePieceIcon, UserCircleIcon
} from '@heroicons/react/24/outline';
import { Modal, Table, Pagination, FilterDropdown, useSort, usePagination, useDebounce } from '../common/UIElements';
import { AuditLogEntry, ConsentRecord, ConsentPolicy, DataSubjectRequest, DataCategoryDefinition, ThirdPartyIntegration } from '../../models/api/DataModels';
import { GoogleGenAI } from "@google/genai";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

// --- MOCK API FUNCTIONS ---
const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export let MOCK_CONSENT_RECORDS_DATA: ConsentRecord[] = []; // To be populated by DataContext
export let MOCK_CONSENT_POLICIES: ConsentPolicy[] = [ // Placeholder for initial data
    { id: 'pol-001', name: 'Marketing Policy', description: 'For marketing comms', dataCategories: ['Email'], legalBasis: 'Consent', retentionPeriod: '1 year', version: 1, isActive: true, createdAt: '2023-01-01T00:00:00Z', updatedAt: '2023-01-01T00:00:00Z', regions: ['EU'], purpose: 'Marketing', thirdPartySharing: true, thirdPartyList: ['MailChimp'], isAutomatedDecisionMaking: false, reviewCycleInDays: 365, lastReviewedAt: '2023-01-01T00:00:00Z', nextReviewAt: '2024-01-01T00:00:00Z' }
];
export let MOCK_DATA_SUBJECT_REQUESTS: DataSubjectRequest[] = [ // Placeholder for initial data
    { id: 'dsr-001', userId: 'user-123', requestType: 'Erasure', status: 'Pending', details: 'Erase all data', submissionDate: '2023-10-26T09:00:00Z', requestedDataCategories: ['All Personal Data'], notes: [], priority: 'High', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'dsr-002', userId: 'user-456', requestType: 'Access', status: 'In Progress', details: 'Provide all data', submissionDate: '2023-10-20T14:30:00Z', requestedDataCategories: ['Account Data'], assignedTo: 'admin', notes: [], priority: 'Medium', dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString() },
];
export let MOCK_AUDIT_LOG: AuditLogEntry[] = [];
export let MOCK_DATA_CATEGORY_DEFINITIONS: DataCategoryDefinition[] = [];
export let MOCK_THIRD_PARTY_INTEGRATIONS: ThirdPartyIntegration[] = [];

// --- Reusable UI Components (Simplified for context) ---
export const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-lg p-6 ${className || ''}`}>
        <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
        {children}
    </div>
);

// --- Main ConsentManagementView ---
const TABS = {
    DASHBOARD: 'Dashboard',
    RECORDS: 'Consent Records',
    POLICIES: 'Consent Policies',
    DSRS: 'DSR Requests',
    AUDIT: 'Audit Log',
    REPORTS: 'Reports',
    DATA_CATEGORIES: 'Data Categories',
    THIRD_PARTIES: 'Third-Parties',
} as const;

type TabKey = typeof TABS[keyof typeof TABS];

const ConsentManagementView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ConsentManagementView must be within DataProvider");

    const { consentRecords } = context;
    const [activeTab, setActiveTab] = useState<TabKey>(TABS.DASHBOARD);
    const [isAssessorOpen, setAssessorOpen] = useState(false);
    const [aiPrompt, setAiPrompt] = useState("Collecting user location data for fraud prevention.");
    const [aiAssessment, setAiAssessment] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    // Update MOCK_CONSENT_RECORDS_DATA with the actual context records
    useEffect(() => {
        MOCK_CONSENT_RECORDS_DATA = consentRecords;
    }, [consentRecords]);

    const chartData = useMemo(() => ([
        { name: 'Marketing', value: consentRecords.filter(r => r.consentType === 'Marketing' && r.status === 'Granted').length },
        { name: 'Data Sharing', value: consentRecords.filter(r => r.consentType === 'Data Sharing' && r.status === 'Granted').length },
        { name: 'Analytics', value: consentRecords.filter(r => r.consentType === 'Analytics' && r.status === 'Granted').length },
        { name: 'Essential', value: consentRecords.filter(r => r.consentType === 'Essential' && r.status === 'Granted').length },
    ].filter(item => item.value > 0)), [consentRecords]);

    const COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b']; // Cyan, Purple, Green, Amber

    const handleAssess = async (promptText: string) => {
        setIsLoadingAI(true); setAiAssessment('');
        try {
            // This part is hypothetical, assuming NEXT_PUBLIC_API_KEY is set for GenAI
            // For actual use, ensure the environment variable is correctly configured
            if (!process.env.NEXT_PUBLIC_API_KEY) {
                throw new Error("API Key not configured for AI Assessment.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_API_KEY });
            const model = ai.getGenerativeModel({ model: "gemini-1.5-flash-latest" }); // Use a specific Flash model
            const result = await model.generateContent(promptText);
            const response = await result.response;
            setAiAssessment(response.text());
        } catch (err: any) {
            console.error("AI assessment error:", err);
            setAiAssessment("Error performing AI assessment. Please check API configuration and try again. " + (err.message || err));
        } finally { setIsLoadingAI(false); }
    };

    const handleClearAIAssessment = useCallback(() => {
        setAiAssessment('');
        setAiPrompt("Collecting user location data for fraud prevention.");
    }, []);

    return (
        <div className="space-y-6">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-wider mb-4 sm:mb-0">Consent Management Dashboard</h2>
                <button onClick={() => setAssessorOpen(true)} className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">
                    AI Privacy Impact Assessment
                </button>
            </div>
            <nav className="flex space-x-1 sm:space-x-2 border-b border-gray-700 text-sm overflow-x-auto pb-2 -mb-2">
                {Object.values(TABS).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-t-lg font-medium ${activeTab === tab ? 'bg-gray-700 text-white border-b-2 border-cyan-500' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
                    >
                        {tab}
                    </button>
                ))}
            </nav>

            <div className="pt-4">
                {activeTab === TABS.DASHBOARD && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title="Current Consent Rates">
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                                            {chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                        </Pie>
                                        <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ paddingLeft: '20px', color: '#fff' }} />
                                        <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '4px' }} itemStyle={{ color: '#cbd5e0' }} labelStyle={{ color: '#fff' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-gray-400 text-center py-4">No consent data available.</p>
                            )}
                        </Card>
                        <Card title="Recent Consent Changes">
                            {consentRecords.length > 0 ? (
                                <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
                                    {consentRecords.slice(0, 10).map(r => (
                                        <p key={r.id} className="text-sm text-gray-300">
                                            <span className="font-semibold">{r.userId}</span> {r.status} <span className="font-semibold">{r.consentType}</span> consent. <span className="text-gray-500 text-xs">({new Date(r.timestamp).toLocaleString()})</span>
                                        </p>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-400 text-center py-4">No recent consent changes.</p>
                            )}
                        </Card>
                        <Card title="Data Subject Request Summary" className="col-span-1">
                            <div className="space-y-3 text-gray-300">
                                <p><strong>Total DSRs:</strong> {MOCK_DATA_SUBJECT_REQUESTS.length}</p>
                                <p><strong>Pending:</strong> {MOCK_DATA_SUBJECT_REQUESTS.filter(d => d.status === 'Pending').length}</p>
                                <p><strong>In Progress:</strong> {MOCK_DATA_SUBJECT_REQUESTS.filter(d => d.status === 'In Progress').length}</p>
                                <p><strong>Completed:</strong> {MOCK_DATA_SUBJECT_REQUESTS.filter(d => d.status === 'Completed').length}</p>
                                <p><strong>Overdue:</strong> {MOCK_DATA_SUBJECT_REQUESTS.filter(d => new Date(d.dueDate) < new Date() && d.status !== 'Completed' && d.status !== 'Rejected').length}</p>
                            </div>
                            <div className="mt-4">
                                <button onClick={() => setActiveTab(TABS.DSRS)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium w-full transition-colors duration-200">
                                    View All DSRs
                                </button>
                            </div>
                        </Card>
                        <Card title="Policy Overview" className="col-span-1">
                            <div className="space-y-3 text-gray-300">
                                <p><strong>Total Policies:</strong> {MOCK_CONSENT_POLICIES.length}</p>
                                <p><strong>Active Policies:</strong> {MOCK_CONSENT_POLICIES.filter(p => p.isActive).length}</p>
                                <p><strong>Policies with Third-Party Sharing:</strong> {MOCK_CONSENT_POLICIES.filter(p => p.thirdPartySharing).length}</p>
                                <p><strong>Policies Due for Review:</strong> {MOCK_CONSENT_POLICIES.filter(p => p.nextReviewAt && (new Date(p.nextReviewAt).getTime() - new Date().getTime()) < 30 * 24 * 60 * 60 * 1000 && new Date(p.nextReviewAt) > new Date()).length}</p>
                            </div>
                            <div className="mt-4">
                                <button onClick={() => setActiveTab(TABS.POLICIES)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium w-full transition-colors duration-200">
                                    Manage Policies
                                </button>
                            </div>
                        </Card>
                    </div>
                )}
                {activeTab === TABS.RECORDS && <ConsentRecordsManagement />}
                {activeTab === TABS.POLICIES && <ConsentPoliciesManagement />}
                {activeTab === TABS.DSRS && <DataSubjectRequestsManagement />}
                {activeTab === TABS.AUDIT && <AuditLogViewer />}
                {activeTab === TABS.REPORTS && <ComplianceReporting />}
                {activeTab === TABS.DATA_CATEGORIES && <DataCategoryManagement />}
                {activeTab === TABS.THIRD_PARTIES && <ThirdPartyIntegrationManagement />}
            </div>

            <Modal isOpen={isAssessorOpen} onClose={() => setAssessorOpen(false)} title="AI Privacy Impact Assessment" size="2xl">
                <AIComplianceAssistant
                    onAssess={handleAssess}
                    isLoading={isLoadingAI}
                    assessment={aiAssessment}
                    onClear={handleClearAIAssessment}
                />
            </Modal>
        </div>
    );
};

// --- Placeholder Components (to be implemented or imported) ---
// ConsentRecordsManagement, ConsentPoliciesManagement, DataSubjectRequestsManagement, AuditLogViewer, ComplianceReporting, DataCategoryManagement, ThirdPartyIntegrationManagement
// These would typically be separate files. For this example, they are included within the same file as the main view.

// Mock implementations of the above components and their hooks/helpers are needed for this file to compile.
// Assuming these are available within the `../common` or related directories.
// If these are meant to be defined inline for the sake of completeness in this file, they should be added.

// Dummy implementations for necessary components/hooks to avoid build errors in this snippet:
// In a real project, these would be proper imports or inline definitions.
// Assume usePagination, useSort, useDebounce, FilterDropdown, Modal, Card are defined elsewhere or imported.
// Assume mockApi functions are available.
// Assume DataContext is provided.
// Assume GoogleGenAI is correctly imported and configured.

// --- Re-exporting the main view ---
export default ConsentManagementView;
```