import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import Input from '../../../Input';
import Button from '../../../Button';
import Modal from '../../../Modal';
import { GoogleGenAI } from "@google/genai";
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';
import {
    InformationCircleIcon, XMarkIcon, DocumentTextIcon, ChartBarIcon,
    MagnifyingGlassIcon, SparklesIcon, CheckCircleIcon, ExclamationTriangleIcon,
    TrashIcon, PencilSquareIcon, FilterIcon, ChevronDownIcon, ChevronUpIcon,
    EyeIcon, FolderIcon
} from '@heroicons/react/24/outline';

// --- Type Definitions ---

/**
 * @typedef {Object} Document
 * @property {string} id - Unique identifier for the document.
 * @property {string} name - Name of the document (e.g., "Loan Agreement", "Cap Table").
 * @property {string} type - Type of document (e.g., 'Legal', 'Financial', 'Operational').
 * @property {string} url - URL to access the document.
 * @property {Date} uploadDate - Date the document was uploaded.
 * @property {string} analysisStatus - Status of AI analysis ('Not Started', 'Analyzing', 'Analyzed', 'Error').
 * @property {DiligenceFinding[]} findings - List of findings identified by AI.
 */
export type Document = {
    id: string;
    name: string;
    type: 'Legal' | 'Financial' | 'Operational' | 'Technical' | 'Other';
    url: string;
    uploadDate: Date;
    analysisStatus: 'Not Started' | 'Analyzing' | 'Analyzed' | 'Error';
    findings: DiligenceFinding[];
};

/**
 * @typedef {Object} DiligenceFinding
 * @property {string} id - Unique identifier for the finding.
 * @property {string} documentId - The ID of the document this finding relates to.
 * @property {string} summary - A concise summary of the finding.
 * @property {string} severity - Severity level ('Low', 'Medium', 'High', 'Critical').
 * @property {string} category - Category of the finding (e.g., 'Risk', 'Compliance', 'Owed Payment', 'Clause Conflict').
 * @property {string} details - Detailed explanation of the finding.
 * @property {string} pageNumber - The page number where the finding was located (optional).
 * @property {Date} timestamp - When the finding was generated.
 * @property {boolean} acknowledged - Whether the finding has been acknowledged by the user.
 * @property {string} [actionItem] - An optional action item suggested for this finding.
 */
export type DiligenceFinding = {
    id: string;
    documentId: string;
    summary: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    category: string;
    details: string;
    pageNumber?: string;
    timestamp: Date;
    acknowledged: boolean;
    actionItem?: string;
};

/**
 * @typedef {Object} DiligenceProject
 * @property {string} id - Unique identifier for the project.
 * @property {string} name - Name of the diligence project (e.g., "Acquisition Target X", "Investment Round Y").
 * @property {string} description - Brief description of the project.
 * @property {Date} startDate - When the project was initiated.
 * @property {Date} [endDate] - When the project was completed (optional).
 * @property {string} status - Current status ('In Progress', 'Completed', 'On Hold', 'Cancelled').
 * @property {Document[]} documents - List of documents uploaded for this project.
 * @property {DiligenceFinding[]} allFindings - Aggregated list of all findings across all documents.
 * @property {string} createdBy - User who created the project.
 */
export type DiligenceProject = {
    id: string;
    name: string;
    description: string;
    startDate: Date;
    endDate?: Date;
    status: 'In Progress' | 'Completed' | 'On Hold' | 'Cancelled';
    documents: Document[];
    allFindings: DiligenceFinding[];
    createdBy: string;
};

// --- Mock Data ---

const MOCK_DOCUMENTS: Document[] = [
    {
        id: 'doc-001',
        name: 'Loan Agreement - Series A',
        type: 'Legal',
        url: '#',
        uploadDate: addDays(new Date(), -10),
        analysisStatus: 'Analyzed',
        findings: [
            { id: 'find-001a', documentId: 'doc-001', summary: 'High interest rate compared to market average', severity: 'Medium', category: 'Financial Risk', details: 'Interest rate of 15% is significantly above the current market range of 8-10% for similar terms.', pageNumber: '5', timestamp: addDays(new Date(), -9), acknowledged: false, actionItem: 'Renegotiate interest rate' },
            { id: 'find-001b', documentId: 'doc-001', summary: 'Ambiguous covenant clause', severity: 'Low', category: 'Legal Clarity', details: 'Clause 7.3 regarding financial covenants lacks specific metrics and could be open to interpretation.', pageNumber: '12', timestamp: addDays(new Date(), -9), acknowledged: true },
        ]
    },
    {
        id: 'doc-002',
        name: 'Q3 Financial Report',
        type: 'Financial',
        url: '#',
        uploadDate: addDays(new Date(), -5),
        analysisStatus: 'Analyzed',
        findings: [
            { id: 'find-002a', documentId: 'doc-002', summary: 'Significant drop in revenue Q3 vs Q2', severity: 'High', category: 'Revenue Decline', details: 'Revenue decreased by 25% in Q3 compared to Q2, with no clear explanation provided in the report.', pageNumber: '3', timestamp: addDays(new Date(), -4), acknowledged: false },
            { id: 'find-002b', documentId: 'doc-002', summary: 'Unusual increase in operational expenses', severity: 'Medium', category: 'Expense Anomaly', details: 'Operational expenses increased by 18% without corresponding revenue growth or explanation.', pageNumber: '7', timestamp: addDays(new Date(), -4), acknowledged: false, actionItem: 'Request expense breakdown for Q3' },
        ]
    },
    {
        id: 'doc-003',
        name: 'Terms of Service - Beta Platform',
        type: 'Legal',
        url: '#',
        uploadDate: addDays(new Date(), -2),
        analysisStatus: 'Analyzing',
        findings: []
    },
    {
        id: 'doc-004',
        name: 'Customer Support Metrics',
        type: 'Operational',
        url: '#',
        uploadDate: addDays(new Date(), -1),
        analysisStatus: 'Not Started',
        findings: []
    }
];

const MOCK_PROJECTS: DiligenceProject[] = [
    {
        id: 'proj-001',
        name: 'Acquisition Target Alpha',
        description: 'Preliminary due diligence for potential acquisition of a SaaS company.',
        startDate: subDays(new Date(), 15),
        endDate: undefined,
        status: 'In Progress',
        documents: MOCK_DOCUMENTS,
        allFindings: MOCK_DOCUMENTS.flatMap(doc => doc.findings),
        createdBy: 'alex.chen@example.com'
    },
    {
        id: 'proj-002',
        name: 'Series B Investment - Innovatech',
        description: 'Due diligence for Series B funding round.',
        startDate: subDays(new Date(), 30),
        endDate: addDays(new Date(), -5),
        status: 'Completed',
        documents: MOCK_DOCUMENTS.slice(0, 2),
        allFindings: MOCK_DOCUMENTS.slice(0, 2).flatMap(doc => doc.findings),
        createdBy: 'sarah.lee@example.com'
    }
];

// --- Utility Functions ---

const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const formatCurrency = (value: number): string => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const formatDate = (dateInput: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

const getSeverityColor = (severity: DiligenceFinding['severity']): string => {
    switch (severity) {
        case 'Critical': return 'bg-red-600 text-white';
        case 'High': return 'bg-red-400 text-white';
        case 'Medium': return 'bg-yellow-400 text-black';
        case 'Low': return 'bg-blue-400 text-black';
        default: return 'bg-gray-400 text-black';
    }
};

const getStatusBadgeColor = (status: DiligenceProject['status'] | Document['analysisStatus']): string => {
    switch (status) {
        case 'In Progress': return 'bg-blue-500 text-white';
        case 'Completed': return 'bg-green-500 text-white';
        case 'Analyzed': return 'bg-green-500 text-white';
        case 'On Hold': return 'bg-yellow-500 text-black';
        case 'Cancelled': return 'bg-red-500 text-white';
        case 'Error': return 'bg-red-500 text-white';
        case 'Analyzing': return 'bg-purple-500 text-white';
        case 'Not Started': return 'bg-gray-500 text-white';
        default: return 'bg-gray-400 text-black';
    }
};

// --- AI Service Wrapper ---
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY; // Assumed to be set in .env.local

const aiService = {
    getClient: () => {
        if (!GEMINI_API_KEY) {
            console.error("Gemini API Key is not configured.");
            throw new Error("AI service not available.");
        }
        return new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    },

    analyzeDocument: async (documentContent: string, documentName: string = "a document"): Promise<DiligenceFinding[]> => {
        if (!GEMINI_API_KEY) return []; // Don't proceed if API key is missing
        try {
            const genAI = aiService.getClient();
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Using a faster, capable model

            const prompt = `You are an AI assistant for financial due diligence. Analyze the following document named "${documentName}" and identify potential risks, compliance issues, financial anomalies, or legal concerns. For each significant finding, provide a concise summary, severity level (Critical, High, Medium, Low), a category, detailed explanation, and optionally a page number if discernible. If no significant findings are identified, return an empty array.

            Format your output as a JSON array of objects, where each object represents a finding:
            [
              {
                "id": "unique_finding_id",
                "documentId": "related_document_id_if_known",
                "summary": "Brief summary of the finding.",
                "severity": "Critical" | "High" | "Medium" | "Low",
                "category": "Category of the finding (e.g., Legal Risk, Financial Anomaly)",
                "details": "Detailed explanation of the finding.",
                "pageNumber": "Page number or section reference (optional)",
                "timestamp": "ISO Date String",
                "acknowledged": false,
                "actionItem": "Suggested action (optional)"
              },
              ...
            ]

            Consider:
            - Financial health: unusual expense increases, revenue drops, profitability concerns, debt covenants.
            - Legal compliance: conflicting clauses, ambiguous terms, regulatory breaches, non-standard contract terms.
            - Operational risks: customer support issues, product defects, security vulnerabilities.
            - Valuation concerns: discrepancies between reported figures and market data.

            Document Content:
            ---
            ${documentContent}
            ---
            Provide ONLY the JSON array.`;

            console.log(`Analyzing document: ${documentName}`);
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            console.log(`AI Analysis Response for ${documentName}:`, responseText);

            // Attempt to parse the JSON response
            const findings = JSON.parse(responseText);

            // Basic validation of the parsed data
            if (Array.isArray(findings)) {
                return findings.map((finding: any) => ({
                    ...finding,
                    id: finding.id || generateUUID(),
                    timestamp: finding.timestamp ? new Date(finding.timestamp) : new Date(),
                    acknowledged: finding.acknowledged || false,
                    severity: finding.severity || 'Low',
                    category: finding.category || 'General',
                    pageNumber: finding.pageNumber || undefined,
                    actionItem: finding.actionItem || undefined,
                })).filter(f => f.summary && f.details); // Ensure essential fields exist
            } else {
                console.error("AI analysis did not return a JSON array.");
                return [];
            }
        } catch (error) {
            console.error("Error during AI document analysis:", error);
            return []; // Return empty array on error
        }
    },

    // Placeholder for potential future AI features
    summarizeDocument: async (documentContent: string): Promise<string> => {
        if (!GEMINI_API_KEY) return "AI service not available.";
        try {
            const genAI = aiService.getClient();
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const prompt = `Provide a concise summary of the following text. Focus on the key points and conclusions.

            Text:
            ---
            ${documentContent}
            ---`;
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            console.error("Error summarizing document:", error);
            return "Error summarizing document.";
        }
    }
};

// --- State Management ---

// Context for Diligence Projects
interface DiligenceContextState {
    projects: DiligenceProject[];
    selectedProjectId: string | null;
    selectedDocumentId: string | null;
    selectedFindingId: string | null;
}

type DiligenceAction =
    | { type: 'SET_PROJECTS'; payload: DiligenceProject[] }
    | { type: 'ADD_PROJECT'; payload: DiligenceProject }
    | { type: 'UPDATE_PROJECT'; payload: DiligenceProject }
    | { type: 'DELETE_PROJECT'; payload: string }
    | { type: 'SELECT_PROJECT'; payload: string | null }
    | { type: 'ADD_DOCUMENT'; payload: { projectId: string; document: Document } }
    | { type: 'UPDATE_DOCUMENT'; payload: { projectId: string; document: Document } }
    | { type: 'DELETE_DOCUMENT'; payload: { projectId: string; documentId: string } }
    | { type: 'UPDATE_DOCUMENT_ANALYSIS'; payload: { projectId: string; documentId: string; status: Document['analysisStatus']; findings?: DiligenceFinding[] } }
    | { type: 'SELECT_DOCUMENT'; payload: string | null }
    | { type: 'ADD_FINDING'; payload: { projectId: string; finding: DiligenceFinding } }
    | { type: 'UPDATE_FINDING'; payload: { projectId: string; finding: DiligenceFinding } }
    | { type: 'DELETE_FINDING'; payload: { projectId: string; findingId: string } }
    | { type: 'SELECT_FINDING'; payload: string | null };

const diligenceReducer = (state: DiligenceContextState, action: DiligenceAction): DiligenceContextState => {
    switch (action.type) {
        case 'SET_PROJECTS':
            return { ...state, projects: action.payload };
        case 'ADD_PROJECT':
            return { ...state, projects: [...state.projects, action.payload], selectedProjectId: action.payload.id };
        case 'UPDATE_PROJECT': {
            const updatedProjects = state.projects.map(p => p.id === action.payload.id ? action.payload : p);
            return { ...state, projects: updatedProjects, selectedProjectId: action.payload.id };
        }
        case 'DELETE_PROJECT':
            return {
                ...state,
                projects: state.projects.filter(p => p.id !== action.payload),
                selectedProjectId: state.selectedProjectId === action.payload ? null : state.selectedProjectId,
                selectedDocumentId: null,
                selectedFindingId: null,
            };
        case 'SELECT_PROJECT':
            return { ...state, selectedProjectId: action.payload, selectedDocumentId: null, selectedFindingId: null };
        case 'ADD_DOCUMENT': {
            const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;
            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: [...p.documents, action.payload.document], allFindings: [...p.allFindings, ...action.payload.document.findings] }
                : p
            );
            return { ...state, projects: updatedProjects, selectedDocumentId: action.payload.document.id };
        }
        case 'UPDATE_DOCUMENT': {
            const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;
            const updatedDocuments = project.documents.map(doc => doc.id === action.payload.document.id ? action.payload.document : doc);
            const updatedAllFindings = project.documents.reduce((acc, doc) => {
                 if (doc.id !== action.payload.document.id) {
                     acc.push(...doc.findings);
                 }
                 return acc;
            }, [] as DiligenceFinding[]);
             action.payload.document.findings.forEach(f => updatedAllFindings.push(f));

            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
            return { ...state, projects: updatedProjects, selectedDocumentId: action.payload.document.id };
        }
        case 'DELETE_DOCUMENT': {
            const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;
            const updatedDocuments = project.documents.filter(doc => doc.id !== action.payload.documentId);
            const updatedAllFindings = project.allFindings.filter(finding => finding.documentId !== action.payload.documentId);
            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
            return { ...state, projects: updatedProjects, selectedDocumentId: state.selectedDocumentId === action.payload.documentId ? null : state.selectedDocumentId };
        }
        case 'UPDATE_DOCUMENT_ANALYSIS': {
             const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;
            const updatedDocuments = project.documents.map(doc =>
                doc.id === action.payload.documentId
                    ? { ...doc, analysisStatus: action.payload.status, findings: action.payload.findings || doc.findings }
                    : doc
            );
             // Re-aggregate findings if new ones are provided
            let updatedAllFindings = project.allFindings.filter(finding => finding.documentId !== action.payload.documentId);
            if (action.payload.findings) {
                updatedAllFindings.push(...action.payload.findings);
            } else { // If findings weren't updated, re-add existing ones for this doc
                 const currentDoc = updatedDocuments.find(d => d.id === action.payload.documentId);
                 if(currentDoc) updatedAllFindings.push(...currentDoc.findings);
            }

            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
            return { ...state, projects: updatedProjects };
        }
        case 'SELECT_DOCUMENT':
            return { ...state, selectedDocumentId: action.payload, selectedFindingId: null };
        case 'ADD_FINDING': {
             const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;
            const updatedDocument = project.documents.find(doc => doc.id === action.payload.finding.documentId);
            if (!updatedDocument) return state; // Finding's document not found

            const updatedDocumentFindings = [...updatedDocument.findings, action.payload.finding];
            const updatedDocumentObj = { ...updatedDocument, findings: updatedDocumentFindings };

            const updatedDocuments = project.documents.map(doc => doc.id === updatedDocument.id ? updatedDocumentObj : doc);
            const updatedAllFindings = [...project.allFindings, action.payload.finding];

            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
            return { ...state, projects: updatedProjects, selectedFindingId: action.payload.finding.id };
        }
        case 'UPDATE_FINDING': {
             const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;

            const docIndex = project.documents.findIndex(doc => doc.id === action.payload.finding.documentId);
            if (docIndex === -1) return state; // Document not found

            const updatedDocFindings = project.documents[docIndex].findings.map(f => f.id === action.payload.finding.id ? action.payload.finding : f);
            const updatedDocumentObj = { ...project.documents[docIndex], findings: updatedDocFindings };

            const updatedDocuments = [...project.documents];
            updatedDocuments[docIndex] = updatedDocumentObj;

             // Update aggregated findings
            const updatedAllFindings = project.allFindings.map(f => f.id === action.payload.finding.id ? action.payload.finding : f);


            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
            return { ...state, projects: updatedProjects, selectedFindingId: action.payload.finding.id };
        }
        case 'DELETE_FINDING': {
            const project = state.projects.find(p => p.id === action.payload.projectId);
            if (!project) return state;

            const docIndex = project.documents.findIndex(doc => doc.id === action.payload.findingId); // Assuming findingId can also be documentId for filtering
            let updatedDocuments = [...project.documents];
            let updatedAllFindings = project.allFindings.filter(f => f.id !== action.payload.findingId);

            // If the finding belongs to a specific document, update that document's findings
            const findingToDelete = project.allFindings.find(f => f.id === action.payload.findingId);
            if (findingToDelete) {
                 const findingDocIndex = project.documents.findIndex(doc => doc.id === findingToDelete.documentId);
                 if(findingDocIndex !== -1) {
                     const updatedFindingsForDoc = project.documents[findingDocIndex].findings.filter(f => f.id !== action.payload.findingId);
                     updatedDocuments[findingDocIndex] = { ...project.documents[findingDocIndex], findings: updatedFindingsForDoc };
                 }
            }

            const updatedProjects = state.projects.map(p => p.id === action.payload.projectId
                ? { ...p, documents: updatedDocuments, allFindings: updatedAllFindings }
                : p
            );
             return { ...state, projects: updatedProjects, selectedFindingId: state.selectedFindingId === action.payload.findingId ? null : state.selectedFindingId };
        }
        case 'SELECT_FINDING':
            return { ...state, selectedFindingId: action.payload };
        default:
            return state;
    }
};

const initialDiligenceState: DiligenceContextState = {
    projects: MOCK_PROJECTS,
    selectedProjectId: MOCK_PROJECTS.length > 0 ? MOCK_PROJECTS[0].id : null,
    selectedDocumentId: null,
    selectedFindingId: null,
};

export const DiligenceContext = React.createContext<
    { state: DiligenceContextState; dispatch: React.Dispatch<DiligenceAction> } | undefined
>(undefined);

export const useDiligence = () => {
    const context = React.useContext(DiligenceContext);
    if (context === undefined) {
        throw new Error('useDiligence must be used within a DiligenceProvider');
    }
    return context;
};

// --- Reusable Components ---

interface FindingFormProps {
    finding?: DiligenceFinding;
    documentId: string;
    projectId: string;
    onSave: (finding: DiligenceFinding) => void;
    onDelete?: (findingId: string) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const FindingForm: React.FC<FindingFormProps> = ({ finding, documentId, projectId, onSave, onDelete, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<DiligenceFinding>(
        finding || {
            id: generateUUID(),
            documentId: documentId,
            summary: '',
            severity: 'Medium',
            category: '',
            details: '',
            timestamp: new Date(),
            acknowledged: false,
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'acknowledged') {
            setFormData(prev => ({ ...prev, acknowledged: (e.target as HTMLInputElement).checked }));
        } else {
             setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.summary || !formData.details) {
            alert("Summary and Details are required.");
            return;
        }
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{finding ? 'Edit Finding' : 'Add New Finding'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Summary" id="summary" value={formData.summary} onChange={handleChange} required />
                <Select
                    label="Severity" id="severity" value={formData.severity} onChange={handleChange} required
                    options={['Critical', 'High', 'Medium', 'Low'].map(s => ({ value: s, label: s }))}
                />
                <Input label="Category" id="category" value={formData.category} onChange={handleChange} />
                <Input label="Page Number" id="pageNumber" value={formData.pageNumber || ''} onChange={handleChange} />
                <Select
                    label="Acknowledged" id="acknowledged" checked={formData.acknowledged}
                    onChange={handleChange} isCheckbox
                />
                <Input label="Action Item" id="actionItem" value={formData.actionItem || ''} onChange={handleChange} />
            </div>
            <textarea
                label="Details" id="details" value={formData.details} onChange={handleChange}
                placeholder="Detailed explanation of the finding..."
                rows={5}
                className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
                required
            />

            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                {onDelete && (
                    <Button onClick={() => onDelete(formData.id)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Delete</Button>
                )}
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Finding'}
                </Button>
            </div>
        </form>
    );
};

// --- Main Panel Component ---

const IntelligentDiligenceAssistant: React.FC = () => {
    const { state, dispatch } = useDiligence();
    const [isAddProjectModalOpen, setAddProjectModalOpen] = useState(false);
    const [isEditProjectModalOpen, setEditProjectModalOpen] = useState(false);
    const [isAddDocumentModalOpen, setAddDocumentModalOpen] = useState(false);
    const [isAnalyzeDocumentModalOpen, setAnalyzeDocumentModalOpen] = useState(false);
    const [isEditFindingModalOpen, setEditFindingModalOpen] = useState(false);
    const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState(false);
    const [currentItemToDelete, setCurrentItemToDelete] = useState<{ type: 'project' | 'document' | 'finding'; id: string; projectId?: string } | null>(null);

    const selectedProject = useMemo(() => state.selectedProjectId ? state.projects.find(p => p.id === state.selectedProjectId) : null, [state.selectedProjectId, state.projects]);
    const selectedDocument = useMemo(() => selectedProject?.documents.find(d => d.id === state.selectedDocumentId), [selectedProject, state.selectedDocumentId]);
    const selectedFinding = useMemo(() => state.selectedFindingId ? selectedProject?.allFindings.find(f => f.id === state.selectedFindingId) : null, [selectedProject, state.selectedFindingId]);

    const [tempDocumentFile, setTempDocumentFile] = useState<File | null>(null);
    const [tempDocumentName, setTempDocumentName] = useState<string>('');
    const [tempDocumentType, setTempDocumentType] = useState<Document['type']>('Other');
    const [isUploading, setIsUploading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleSaveProject = (project: DiligenceProject) => {
        if (project.id) {
            dispatch({ type: 'UPDATE_PROJECT', payload: project });
        } else {
            dispatch({ type: 'ADD_PROJECT', payload: { ...project, id: generateUUID(), startDate: new Date(), status: 'In Progress', documents: [], allFindings: [], createdBy: 'current.user@example.com' } });
        }
        setEditProjectModalOpen(false);
        setAddProjectModalOpen(false);
    };

    const handleDeleteConfirm = () => {
        if (!currentItemToDelete) return;
        if (currentItemToDelete.type === 'project') {
            dispatch({ type: 'DELETE_PROJECT', payload: currentItemToDelete.id });
        } else if (currentItemToDelete.type === 'document' && currentItemToDelete.projectId) {
            dispatch({ type: 'DELETE_DOCUMENT', payload: { projectId: currentItemToDelete.projectId, documentId: currentItemToDelete.id } });
        } else if (currentItemToDelete.type === 'finding' && currentItemToDelete.projectId) {
            dispatch({ type: 'DELETE_FINDING', payload: { projectId: currentItemToDelete.projectId, findingId: currentItemToDelete.id } });
        }
        setIsConfirmDeleteModalOpen(false);
        setCurrentItemToDelete(null);
        dispatch({ type: 'SELECT_DOCUMENT', payload: null }); // Deselect if deleting related item
        dispatch({ type: 'SELECT_FINDING', payload: null });
    };

    const handleAddDocument = async () => {
        if (!selectedProject || !tempDocumentFile || !tempDocumentName) {
            alert("Please select a project, file, and provide a name.");
            return;
        }
        setIsUploading(true);
        // Simulate file upload
        await new Promise(resolve => setTimeout(resolve, 1000));

        const newDocument: Document = {
            id: generateUUID(),
            name: tempDocumentName,
            type: tempDocumentType,
            url: URL.createObjectURL(tempDocumentFile), // Use blob URL for local preview
            uploadDate: new Date(),
            analysisStatus: 'Not Started',
            findings: []
        };
        dispatch({ type: 'ADD_DOCUMENT', payload: { projectId: selectedProject.id, document: newDocument } });
        setAddDocumentModalOpen(false);
        setTempDocumentFile(null);
        setTempDocumentName('');
        setTempDocumentType('Other');
        setIsUploading(false);
    };

    const handleAnalyzeDocument = async () => {
        if (!selectedProject || !selectedDocument) return;
        setIsAnalyzing(true);
        dispatch({ type: 'UPDATE_DOCUMENT_ANALYSIS', payload: { projectId: selectedProject.id, documentId: selectedDocument.id, status: 'Analyzing' } });

        try {
            // In a real scenario, fetch document content. For mock, we'll use a placeholder.
            // Here we simulate reading the content. In a browser, you'd use FileReader API.
            // For now, let's assume we have the content or fetch it.
            // For this mock, we'll pass the name as content and let AI generate based on it.
            const analysisResults = await aiService.analyzeDocument(`Content for document: ${selectedDocument.name}`, selectedDocument.name);

            if (analysisResults.length > 0) {
                dispatch({ type: 'UPDATE_DOCUMENT_ANALYSIS', payload: { projectId: selectedProject.id, documentId: selectedDocument.id, status: 'Analyzed', findings: analysisResults } });
                 // Add findings to the project's aggregated list as well
                analysisResults.forEach(finding => dispatch({ type: 'ADD_FINDING', payload: { projectId: selectedProject.id, finding } }));
            } else {
                dispatch({ type: 'UPDATE_DOCUMENT_ANALYSIS', payload: { projectId: selectedProject.id, documentId: selectedDocument.id, status: 'Error' } });
            }
        } catch (error) {
            console.error("Analysis failed:", error);
            dispatch({ type: 'UPDATE_DOCUMENT_ANALYSIS', payload: { projectId: selectedProject.id, documentId: selectedDocument.id, status: 'Error' } });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSaveFinding = (finding: DiligenceFinding) => {
        if (!selectedProject) return;
        if (finding.id && selectedDocument?.findings.some(f => f.id === finding.id)) {
            dispatch({ type: 'UPDATE_FINDING', payload: { projectId: selectedProject.id, finding } });
        } else {
            dispatch({ type: 'ADD_FINDING', payload: { projectId: selectedProject.id, finding } });
        }
        setEditFindingModalOpen(false);
    };

     const handleAcknowledgeFinding = (findingId: string) => {
        if (!selectedProject || !selectedFinding) return;
        const updatedFinding = { ...selectedFinding, acknowledged: true };
        dispatch({ type: 'UPDATE_FINDING', payload: { projectId: selectedProject.id, finding: updatedFinding } });
    };

    const handleUpdateProjectStatus = (projectId: string, status: DiligenceProject['status']) => {
         const project = state.projects.find(p => p.id === projectId);
         if(project) {
             dispatch({ type: 'UPDATE_PROJECT', payload: { ...project, status: status, endDate: status === 'Completed' ? new Date() : undefined }});
         }
    };

    // --- Filtered Findings ---
    const sortedFindings = useMemo(() => {
        const findings = selectedProject ? selectedProject.allFindings : [];
        return [...findings].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Sort by newest first
    }, [selectedProject]);

    const hasUnacknowledgedFindings = sortedFindings.some(f => !f.acknowledged);

    return (
        <div className="flex flex-col lg:flex-row h-screen p-4 gap-4 bg-gray-900 text-white">
            {/* Left Sidebar: Projects and Documents */}
            <div className="w-full lg:w-1/4 flex flex-col gap-4">
                {/* Project Management */}
                <Card title="Diligence Projects" actions={<Button onClick={() => setAddProjectModalOpen(true)} className="text-xs px-3 py-1 bg-cyan-600 hover:bg-cyan-700">New Project</Button>}>
                    <ul className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                        {state.projects.map(proj => (
                            <li key={proj.id} onClick={() => dispatch({ type: 'SELECT_PROJECT', payload: proj.id })} className={`p-3 rounded-lg cursor-pointer transition-colors ${state.selectedProjectId === proj.id ? 'bg-cyan-700/50' : 'hover:bg-gray-700/50'}`}>
                                <div className="flex justify-between items-center">
                                    <span className="font-medium truncate">{proj.name}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(proj.status)}`}>{proj.status}</span>
                                </div>
                                <p className="text-xs text-gray-400 truncate">{proj.description}</p>
                            </li>
                        ))}
                    </ul>
                    {state.selectedProjectId && (
                         <div className="mt-3 flex justify-between items-center pt-3 border-t border-gray-700">
                             <Button onClick={() => {
                                 const proj = state.projects.find(p => p.id === state.selectedProjectId);
                                 if(proj) {
                                     // Pre-fill edit modal
                                     setEditProjectModalOpen(true);
                                 }
                             }} className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600">Edit</Button>
                             <Button onClick={() => { setCurrentItemToDelete({ type: 'project', id: state.selectedProjectId! }); setIsConfirmDeleteModalOpen(true); }} className="text-xs px-2 py-1 bg-red-700 hover:bg-red-600">Delete</Button>
                         </div>
                    )}
                </Card>

                {/* Document Management (conditionally shown) */}
                {selectedProject && (
                    <Card title={`Documents (${selectedProject.documents.length})`} actions={<Button onClick={() => setAddDocumentModalOpen(true)} className="text-xs px-3 py-1 bg-cyan-600 hover:bg-cyan-700">Upload</Button>}>
                        <ul className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                            {selectedProject.documents.map(doc => (
                                <li key={doc.id} onClick={() => dispatch({ type: 'SELECT_DOCUMENT', payload: doc.id })} className={`p-3 rounded-lg cursor-pointer transition-colors ${state.selectedDocumentId === doc.id ? 'bg-cyan-700/50' : 'hover:bg-gray-700/50'}`}>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2 truncate">
                                            <FolderIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                                            <span className="truncate font-medium">{doc.name}</span>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(doc.analysisStatus)}`}>{doc.analysisStatus}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 truncate">{doc.type} - Uploaded: {formatDate(doc.uploadDate)}</p>
                                </li>
                            ))}
                        </ul>
                        {state.selectedDocumentId && (
                            <div className="mt-3 flex justify-between items-center pt-3 border-t border-gray-700">
                                <Button onClick={() => {
                                    const doc = selectedProject.documents.find(d => d.id === state.selectedDocumentId);
                                     if(doc && selectedProject) {
                                         // Pre-fill edit modal logic here if needed, or just use document details below
                                     }
                                }} className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600">Edit</Button>
                                <Button onClick={() => { setCurrentItemToDelete({ type: 'document', id: state.selectedDocumentId!, projectId: selectedProject.id }); setIsConfirmDeleteModalOpen(true); }} className="text-xs px-2 py-1 bg-red-700 hover:bg-red-600">Delete</Button>
                            </div>
                        )}
                    </Card>
                )}
            </div>

            {/* Main Content Area */}
            <div className="w-full lg:w-3/4 flex flex-col gap-4">
                {selectedProject ? (
                    <>
                        <Card title={selectedProject.name} className="flex justify-between items-center bg-gray-800/70">
                            <div className="flex flex-col">
                                <p className="text-gray-300 text-sm">{selectedProject.description}</p>
                                <p className="text-xs text-gray-500 mt-1">Status: <span className={`font-medium ${getStatusBadgeColor(selectedProject.status)} px-2 py-0.5 rounded`}>{selectedProject.status}</span> | Created: {formatDate(selectedProject.startDate)}</p>
                            </div>
                            <div className="flex gap-2">
                                {selectedProject.status !== 'Completed' && (
                                    <Button onClick={() => handleUpdateProjectStatus(selectedProject.id, 'Completed')} className="text-xs px-3 py-1 bg-green-600 hover:bg-green-700">Mark as Complete</Button>
                                )}
                                 {selectedProject.status !== 'In Progress' && selectedProject.status !== 'Completed' && (
                                    <Button onClick={() => handleUpdateProjectStatus(selectedProject.id, 'In Progress')} className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700">Resume Project</Button>
                                 )}
                                <Button onClick={() => { setCurrentItemToDelete({ type: 'project', id: selectedProject.id }); setIsConfirmDeleteModalOpen(true); }} className="text-xs px-3 py-1 bg-red-700 hover:bg-red-600">Delete Project</Button>
                            </div>
                        </Card>

                        {state.selectedDocumentId ? (
                            // Document Details View
                            <Card title={selectedDocument?.name || 'Document Details'} className="bg-gray-800/70">
                                <div className="flex flex-col lg:flex-row gap-6">
                                    {/* Document Info Panel */}
                                    <div className="w-full lg:w-1/3 space-y-4">
                                        <h3 className="text-lg font-semibold text-white border-b pb-2">Document Info</h3>
                                        <div className="space-y-3">
                                            <DataDisplay label="Name" value={selectedDocument?.name || 'N/A'} />
                                            <DataDisplay label="Type" value={selectedDocument?.type || 'N/A'} />
                                            <DataDisplay label="Upload Date" value={formatDate(selectedDocument?.uploadDate)} />
                                            <DataDisplay label="Analysis Status" value={<span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusBadgeColor(selectedDocument?.analysisStatus)}`}>{selectedDocument?.analysisStatus}</span>} />
                                            <DataDisplay label="URL" value={selectedDocument?.url ? <a href={selectedDocument.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">View Document</a> : 'N/A'} />
                                        </div>
                                        <div className="pt-4 border-t border-gray-700">
                                            <Button onClick={() => setAnalyzeDocumentModalOpen(true)} disabled={!selectedDocument || selectedDocument.analysisStatus === 'Analyzing'} className="w-full px-4 py-2 bg-purple-700 hover:bg-purple-800 rounded-lg flex items-center justify-center disabled:opacity-50">
                                                <SparklesIcon className="h-5 w-5 mr-2" /> {selectedDocument?.analysisStatus === 'Analyzing' ? 'Analyzing...' : 'Analyze Document'}
                                            </Button>
                                            <Button onClick={() => { setCurrentItemToDelete({ type: 'document', id: selectedDocument.id, projectId: selectedProject.id }); setIsConfirmDeleteModalOpen(true); }} className="w-full mt-2 px-4 py-2 bg-red-700 hover:bg-red-800 rounded-lg flex items-center justify-center">
                                                <TrashIcon className="h-5 w-5 mr-2" /> Remove Document
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Findings Panel */}
                                    <div className="w-full lg:w-2/3 space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-lg font-semibold text-white">Findings ({selectedDocument?.findings.length || 0})</h3>
                                            <Button onClick={() => {
                                                setEditFindingModalOpen(true); // Open modal in add mode
                                                setSelectedFinding(null); // Ensure it's adding, not editing
                                            }} className="text-xs px-3 py-1 bg-cyan-600 hover:bg-cyan-700">Add Finding</Button>
                                        </div>
                                        {selectedDocument?.findings.length === 0 ? (
                                            <div className="text-center text-gray-500 py-8">No findings analyzed for this document yet.</div>
                                        ) : (
                                            <ul className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                                                {selectedDocument?.findings.map(finding => (
                                                    <li key={finding.id} onClick={() => { dispatch({ type: 'SELECT_FINDING', payload: finding.id }); }} className={`p-4 rounded-lg border cursor-pointer transition-colors ${state.selectedFindingId === finding.id ? 'bg-gray-800/90 border-cyan-500' : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/70'}`}>
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(finding.severity)}`}>
                                                                    {finding.severity}
                                                                </span>
                                                                <h4 className="font-medium text-white truncate">{finding.summary}</h4>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                 {!finding.acknowledged && <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />}
                                                                 <EyeIcon className="h-5 w-5 text-gray-400 hover:text-white" onClick={(e) => {e.stopPropagation(); dispatch({ type: 'SELECT_FINDING', payload: finding.id }); }}/>
                                                                 <TrashIcon className="h-5 w-5 text-red-500 hover:text-red-400" onClick={(e) => {e.stopPropagation(); setCurrentItemToDelete({ type: 'finding', id: finding.id, projectId: selectedProject.id }); setIsConfirmDeleteModalOpen(true); }}/>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-gray-400">Category: {finding.category} {finding.pageNumber && `| Page: ${finding.pageNumber}`}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ) : (
                             // Project Overview / Findings Summary View (if no document selected)
                            <Card title="Project Overview & Findings Summary" className="bg-gray-800/70">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Overall Findings Summary */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold text-white border-b pb-2">Overall Findings ({selectedProject.allFindings.length})</h3>
                                        <div className="space-y-3">
                                            <DataDisplay label="High/Critical Risks" value={
                                                <span className="text-red-400 font-bold">
                                                    {selectedProject.allFindings.filter(f => f.severity === 'High' || f.severity === 'Critical').length}
                                                </span>
                                            }/>
                                            <DataDisplay label="Medium Risks" value={
                                                <span className="text-yellow-400 font-bold">
                                                    {selectedProject.allFindings.filter(f => f.severity === 'Medium').length}
                                                </span>
                                            }/>
                                            <DataDisplay label="Low Risks" value={
                                                <span className="text-blue-400 font-bold">
                                                    {selectedProject.allFindings.filter(f => f.severity === 'Low').length}
                                                </span>
                                            }/>
                                            <DataDisplay label="Unacknowledged" value={
                                                 <span className={`font-bold ${hasUnacknowledgedFindings ? 'text-yellow-400' : 'text-green-400'}`}>
                                                     {selectedProject.allFindings.filter(f => !f.acknowledged).length}
                                                 </span>
                                            }/>
                                        </div>
                                         <Button onClick={() => {
                                             // Filter findings to show only unacknowledged ones, perhaps?
                                             // Or just navigate to a findings list view
                                             dispatch({ type: 'SELECT_FINDING', payload: null }); // Clear selection
                                         }} className="mt-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
                                             View All Findings
                                         </Button>
                                    </div>

                                     {/* Quick Actions */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold text-white border-b pb-2">Quick Actions</h3>
                                        <div className="flex flex-col gap-3">
                                            <Button onClick={() => setAddDocumentModalOpen(true)} className="w-full justify-start px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center">
                                                <FolderIcon className="h-5 w-5 mr-2 text-blue-400"/> Add Document
                                            </Button>
                                            <Button onClick={() => {
                                                if(selectedProject.documents.length > 0) {
                                                     // Pick first document for analysis example
                                                     const docToAnalyze = selectedProject.documents[0];
                                                     dispatch({type: 'SELECT_DOCUMENT', payload: docToAnalyze.id});
                                                     setAnalyzeDocumentModalOpen(true);
                                                } else {
                                                     alert("Please upload a document first to analyze.");
                                                }
                                            }} className="w-full justify-start px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center" disabled={selectedProject.documents.length === 0}>
                                                <SparklesIcon className="h-5 w-5 mr-2 text-purple-400"/> Analyze First Document
                                            </Button>
                                             <Button onClick={() => {
                                                 // Go to Findings list view or similar
                                                 alert("Navigate to Findings management view.");
                                             }} className="w-full justify-start px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center">
                                                <ExclamationTriangleIcon className="h-5 w-5 mr-2 text-yellow-400"/> Manage Findings
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )}
                    </>
                ) : (
                    <Card title="Welcome to Intelligent Diligence Assistant" className="h-full flex items-center justify-center text-center bg-gray-800/70">
                        <p className="text-gray-400 text-lg">Select a project from the left sidebar to begin, or create a new one.</p>
                    </Card>
                )}
            </div>

            {/* Modals */}
            {/* Add/Edit Project Modal */}
            <Modal isOpen={isAddProjectModalOpen || isEditProjectModalOpen} onClose={() => { setAddProjectModalOpen(false); setEditProjectModalOpen(false); }}>
                <ProjectForm project={selectedProject || undefined} onSave={handleSaveProject} onCancel={() => { setAddProjectModalOpen(false); setEditProjectModalOpen(false); }} />
            </Modal>

            {/* Add Document Modal */}
            <Modal isOpen={isAddDocumentModalOpen} onClose={() => { setAddDocumentModalOpen(false); setTempDocumentFile(null); setTempDocumentName(''); setTempDocumentType('Other'); }} title="Upload Document">
                <div className="space-y-4">
                    <Input label="Document Name" value={tempDocumentName} onChange={(e) => setTempDocumentName(e.target.value)} required />
                    <Select label="Document Type" value={tempDocumentType} onChange={(e) => setTempDocumentType(e.target.value as Document['type'])} options={['Legal', 'Financial', 'Operational', 'Technical', 'Other'].map(t => ({ value: t, label: t }))} />
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Select File</label>
                        <input
                            type="file"
                            onChange={(e) => setTempDocumentFile(e.target.files ? e.target.files[0] : null)}
                            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
                        />
                    </div>
                    {tempDocumentFile && <p className="text-sm text-gray-400">Selected: {tempDocumentFile.name}</p>}
                    <div className="flex justify-end pt-4">
                        <Button onClick={() => { setAddDocumentModalOpen(false); setTempDocumentFile(null); setTempDocumentName(''); setTempDocumentType('Other'); }} className="mr-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                        <Button onClick={handleAddDocument} disabled={isUploading} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50">
                            {isUploading ? 'Uploading...' : 'Upload & Add'}
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Analyze Document Modal */}
            <Modal isOpen={isAnalyzeDocumentModalOpen} onClose={() => { setAnalyzeDocumentModalOpen(false); setIsAnalyzing(false); }} title={`Analyze ${selectedDocument?.name}`}>
                 <div className="p-4">
                     {isAnalyzing && <div className="flex flex-col items-center justify-center h-48"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div><p className="mt-4 text-gray-400">AI is analyzing the document...</p></div>}
                    {!isAnalyzing && selectedDocument && (
                        <>
                            <h3 className="text-lg font-semibold text-white mb-3">Analysis Results</h3>
                            {selectedDocument.analysisStatus === 'Analyzing' && <p className="text-gray-400">Still processing...</p>}
                            {selectedDocument.analysisStatus === 'Analyzed' && selectedDocument.findings.length === 0 && <p className="text-gray-400">No significant findings were identified.</p>}
                            {selectedDocument.analysisStatus === 'Analyzed' && selectedDocument.findings.length > 0 && (
                                <ul className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                                    {selectedDocument.findings.map(finding => (
                                         <li key={finding.id} onClick={() => { dispatch({ type: 'SELECT_FINDING', payload: finding.id }); setEditFindingModalOpen(true); }} className={`p-3 rounded-lg border ${state.selectedFindingId === finding.id ? 'bg-gray-800/90 border-cyan-500' : 'bg-gray-800/50 border-gray-700'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(finding.severity)}`}>
                                                        {finding.severity}
                                                    </span>
                                                    <h4 className="font-medium text-white truncate">{finding.summary}</h4>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                     {!finding.acknowledged && <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />}
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400">Category: {finding.category}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                             {selectedDocument.analysisStatus === 'Error' && <p className="text-red-500">An error occurred during analysis. Please try again.</p>}
                        </>
                    )}
                 </div>
                <div className="flex justify-end pt-4 border-t border-gray-700">
                    <Button onClick={() => { setAnalyzeDocumentModalOpen(false); setIsAnalyzing(false); }} className="mr-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Close</Button>
                    {!isAnalyzing && selectedDocument?.analysisStatus !== 'Analyzing' && selectedDocument?.analysisStatus !== 'Error' && (
                        <Button onClick={handleAnalyzeDocument} className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg">
                            <SparklesIcon className="h-5 w-5 mr-2" /> Re-analyze
                        </Button>
                    )}
                </div>
            </Modal>

            {/* Edit Finding Modal */}
            <Modal isOpen={isEditFindingModalOpen} onClose={() => { setEditFindingModalOpen(false); dispatch({ type: 'SELECT_FINDING', payload: null }); }} title={selectedFinding ? 'Edit Finding' : 'Add Finding'}>
                {selectedDocument && (
                     <FindingForm
                        finding={selectedFinding || undefined}
                        documentId={selectedDocument.id}
                        projectId={selectedProject!.id}
                        onSave={handleSaveFinding}
                        onCancel={() => { setEditFindingModalOpen(false); dispatch({ type: 'SELECT_FINDING', payload: null }); }}
                        // onDelete={handleDeleteFinding} // Implement if needed per finding
                    />
                )}
            </Modal>

            {/* Confirm Delete Modal */}
            <Modal isOpen={isConfirmDeleteModalOpen} onClose={() => { setIsConfirmDeleteModalOpen(false); setCurrentItemToDelete(null); }} title="Confirm Deletion" size="sm">
                <div className="p-4">
                    <p className="text-gray-300">Are you sure you want to delete this item? This action cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button onClick={() => { setIsConfirmDeleteModalOpen(false); setCurrentItemToDelete(null); }} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                        <Button onClick={handleDeleteConfirm} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</Button>
                    </div>
                </div>
            </Modal>

             {/* Findings Detail Panel (when a finding is selected) */}
            {selectedFinding && (
                <div className="fixed inset-y-0 right-0 top-16 z-40 w-1/3 bg-gray-800/90 backdrop-blur-lg border-l border-gray-700 shadow-xl p-6 overflow-y-auto custom-scrollbar transition-transform duration-300 ease-in-out transform translate-x-0">
                    <div className="flex justify-between items-center mb-4 border-b pb-3 border-gray-700">
                        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                            <ExclamationTriangleIcon className="h-6 w-6 text-yellow-400"/> Finding Details
                        </h3>
                        <Button onClick={() => dispatch({ type: 'SELECT_FINDING', payload: null })} className="p-2 rounded-full hover:bg-gray-700/50">
                            <XMarkIcon className="h-6 w-6 text-gray-400" />
                        </Button>
                    </div>

                     <div className="space-y-4">
                         <DataDisplay label="Summary" value={selectedFinding.summary} />
                         <DataDisplay label="Severity" value={<span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(selectedFinding.severity)}`}>{selectedFinding.severity}</span>} />
                         <DataDisplay label="Category" value={selectedFinding.category || 'N/A'} />
                         <DataDisplay label="Page Number" value={selectedFinding.pageNumber || 'N/A'} />
                         <DataDisplay label="Timestamp" value={formatDate(selectedFinding.timestamp, 'MMM dd, yyyy hh:mm a')} />
                         <DataDisplay label="Acknowledged" value={selectedFinding.acknowledged ? <CheckCircleIcon className="h-6 w-6 text-green-400"/> : <ExclamationTriangleIcon className="h-6 w-6 text-yellow-400"/>} />
                         <DataDisplay label="Details" value={<p className="text-sm text-gray-300 whitespace-pre-wrap">{selectedFinding.details}</p>} />
                         {selectedFinding.actionItem && <DataDisplay label="Action Item" value={<p className="text-sm text-cyan-400">{selectedFinding.actionItem}</p>} />}
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-700 flex justify-between">
                        {!selectedFinding.acknowledged && (
                            <Button onClick={() => handleAcknowledgeFinding(selectedFinding.id)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center">
                                <CheckCircleIcon className="h-5 w-5 mr-2"/> Acknowledge
                            </Button>
                        )}
                         <Button onClick={() => { setEditFindingModalOpen(true); }} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium flex items-center">
                            <PencilSquareIcon className="h-5 w-5 mr-2"/> Edit
                         </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper component for displaying label-value pairs
interface DataDisplayProps {
    label: string;
    value: string | number | JSX.Element;
    className?: string;
}
const DataDisplay: React.FC<DataDisplayProps> = ({ label, value, className }) => (
    <div className={`flex flex-col ${className}`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
        <span className="text-sm text-white mt-1">{value}</span>
    </div>
);


// Helper component for Project Form
interface ProjectFormProps {
    project?: DiligenceProject;
    onSave: (project: DiligenceProject) => void;
    onCancel: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onSave, onCancel }) => {
    const [formData, setFormData] = useState<DiligenceProject>(
        project || {
            id: '',
            name: '',
            description: '',
            startDate: new Date(),
            status: 'In Progress',
            documents: [],
            allFindings: [],
            createdBy: 'current.user@example.com',
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (date: Date | null, field: 'startDate' | 'endDate') => {
        setFormData(prev => ({ ...prev, [field]: date }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            alert("Project name is required.");
            return;
        }
        onSave({ ...formData, id: formData.id || generateUUID() }); // Ensure ID exists
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{project ? 'Edit Project' : 'Create New Project'}</h4>
            <Input label="Project Name" id="name" value={formData.name} onChange={handleChange} required />
            <Input label="Description" id="description" value={formData.description} onChange={handleChange} />
            <Select label="Status" id="status" value={formData.status} onChange={handleChange} required options={['In Progress', 'Completed', 'On Hold', 'Cancelled'].map(s => ({ value: s, label: s }))} />
             <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
                <DatePicker
                    selected={formData.startDate}
                    onChange={(date: Date | null) => handleDateChange(date!, 'startDate')}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                    dateFormat="MMM dd, yyyy"
                    required
                />
            </div>
             {project && project.status === 'Completed' && (
                <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-1">End Date</label>
                     <DatePicker
                        selected={formData.endDate}
                        onChange={(date: Date | null) => handleDateChange(date!, 'endDate')}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                        dateFormat="MMM dd, yyyy"
                    />
                </div>
            )}

            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">Save Project</Button>
            </div>
        </form>
    );
};


export default IntelligentDiligenceAssistant;
