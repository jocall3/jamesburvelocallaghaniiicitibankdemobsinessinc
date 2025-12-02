import React, { useState } from 'react';

// --- Type Definitions (copied from Overall Project Goal for self-containment) ---
interface PartnerContactInfo {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
}

interface PartnerPerformanceMetrics {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
}

interface Partner {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number; // YTD Revenue
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string; // ISO date string
    lastActivity: string; // ISO date string
    contactInfo: PartnerContactInfo;
    description: string;
    performanceMetrics: PartnerPerformanceMetrics;
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number; // 0-100
    riskAssessmentScore: number; // 0-100, calculated by AI
    notes: string;
    logoUrl?: string;
}

interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    status: 'Pending' | 'In Progress' | 'Completed' | 'Skipped';
    dueDate?: string; // ISO date string
    assignedTo: string;
    documentsRequired: string[];
}

// --- Utility Functions (copied from Overall Project Goal for self-containment) ---
export const formatDate = (isoString: string, includeTime = false): string => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    try {
        return new Date(isoString).toLocaleDateString('en-US', options);
    } catch (e) {
        return 'Invalid Date';
    }
};

export const getOnboardingStatusColor = (status: OnboardingStep['status']): string => {
    switch (status) {
        case 'Completed': return 'text-green-400';
        case 'In Progress': return 'text-blue-400';
        case 'Pending': return 'text-yellow-400';
        case 'Not Started': return 'text-gray-400';
        // 'Delayed' and 'Skipped' might be more for overall partner status,
        // but included here for completeness if step can also reflect this.
        case 'Delayed': return 'text-orange-400';
        case 'Skipped': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

// --- Mock Data Generation (copied from Overall Project Goal for self-containment) ---
const mockOnboardingStepGen = (id: number): OnboardingStep => {
    const titles = ['Contract Signing', 'Document Submission', 'System Access Setup', 'Initial Training', 'Marketing Kit Review', 'First Deal Registration'];
    const descriptions = [
        'Review and sign the partner agreement.',
        'Upload all required legal and financial documents.',
        'Set up access to partner portal and CRM systems.',
        'Complete mandatory product and sales training modules.',
        'Review and approve marketing materials and brand guidelines.',
        'Register your first potential deal through the partner portal.',
    ];
    const statuses: OnboardingStep['status'][] = ['Pending', 'In Progress', 'Completed', 'Skipped'];
    const assignedTo = ['Admin', 'Partner Contact', 'Legal Dept'];
    const documents = ['NDA', 'Reseller Agreement', 'W-9 Form', 'Bank Details'];
    const dueDate = Math.random() > 0.5 ? new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : undefined;

    return {
        id: `onboard-${id}`,
        title: titles[id % titles.length],
        description: descriptions[id % descriptions.length],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        dueDate: dueDate,
        assignedTo: assignedTo[Math.floor(Math.random() * assignedTo.length)],
        documentsRequired: [documents[Math.floor(Math.random() * documents.length)]],
    };
};
// Use a fixed number of mock steps for consistency within this component
const MOCK_ONBOARDING_STEPS: OnboardingStep[] = Array.from({ length: 6 }, (_, i) => mockOnboardingStepGen(i + 1));

// --- Reusable UI Components (copied from Overall Project Goal for self-containment) ---
interface SectionCardProps {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, children, actions, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 space-y-4 ${className}`}>
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
            <h4 className="text-xl font-semibold text-white">{title}</h4>
            {actions && <div className="flex space-x-2">{actions}</div>}
        </div>
        {children}
    </div>
);

interface FormFieldProps { // Minimal props required for FormSelect
    label?: string;
    id: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options?: { value: string; label: string }[];
    required?: boolean;
    className?: string;
}

export const FormSelect: React.FC<FormFieldProps> = ({ label, id, value, onChange, options = [], required = false, className }) => (
    <div className={className}>
        {label && <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

// --- PartnerOnboardingTab Component ---
export const PartnerOnboardingTab: React.FC<{ partner: Partner; onUpdatePartner: (partner: Partner) => void }> = ({ partner, onUpdatePartner }) => {
    // In a real application, these steps would be fetched specifically for the given `partner.id`
    // and ideally have their initial statuses reflect the actual partner's progress.
    const [onboardingSteps, setOnboardingSteps] = useState<OnboardingStep[]>(MOCK_ONBOARDING_STEPS);

    const handleStepStatusChange = (stepId: string, newStatus: OnboardingStep['status']) => {
        const updatedSteps = onboardingSteps.map(step =>
            step.id === stepId ? { ...step, status: newStatus } : step
        );
        setOnboardingSteps(updatedSteps);

        // Logic to derive overall partner onboarding status from individual steps
        const numCompleted = updatedSteps.filter(s => s.status === 'Completed').length;
        const numTotal = updatedSteps.length;
        const numInProgress = updatedSteps.filter(s => s.status === 'In Progress').length;
        const numPending = updatedSteps.filter(s => s.status === 'Pending').length;
        // Assuming 'Delayed' is a status an individual step can have, or derived from other factors
        const numDelayedSteps = updatedSteps.filter(s => s.status === 'Delayed').length;

        let newPartnerOnboardingStatus: Partner['onboardingStatus'];

        if (numTotal === 0) {
            newPartnerOnboardingStatus = 'Not Started'; // Or 'N/A' if no steps defined
        } else if (numCompleted === numTotal) {
            newPartnerOnboardingStatus = 'Completed';
        } else if (numDelayedSteps > 0) {
            newPartnerOnboardingStatus = 'Delayed';
        } else if (numInProgress > 0 || numCompleted > 0) { // If some steps are in progress or some are completed but not all
            newPartnerOnboardingStatus = 'In Progress';
        } else if (numPending === numTotal) { // All steps are pending, none started
            newPartnerOnboardingStatus = 'Not Started';
        } else {
            newPartnerOnboardingStatus = 'Not Started'; // Fallback
        }

        // Only update the parent partner object if the onboarding status has actually changed
        if (partner.onboardingStatus !== newPartnerOnboardingStatus) {
            onUpdatePartner({ ...partner, onboardingStatus: newPartnerOnboardingStatus });
        }
    };

    return (
        <SectionCard title="Onboarding Workflow">
            {onboardingSteps.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No onboarding steps defined.</p>
            ) : (
                <ul className="space-y-4">
                    {onboardingSteps.map((step, index) => (
                        <li key={step.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div className="flex-1 mb-2 md:mb-0">
                                <h5 className="text-white font-semibold text-base">{index + 1}. {step.title}</h5>
                                <p className="text-gray-400 text-sm">{step.description}</p>
                                <div className="text-xs text-gray-500 mt-1">
                                    <p><strong>Assigned To:</strong> {step.assignedTo}</p>
                                    {step.dueDate && <p><strong>Due Date:</strong> {formatDate(step.dueDate)}</p>}
                                    {step.documentsRequired.length > 0 && <p><strong>Docs:</strong> {step.documentsRequired.join(', ')}</p>}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2 mt-2 md:mt-0">
                                {/* Status badge */}
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOnboardingStatusColor(step.status).replace('text-', 'bg-')} text-white`}>
                                    {step.status}
                                </span>
                                {/* Dropdown to change status */}
                                <FormSelect
                                    label="" // Label is intentionally empty as it's displayed within the list item
                                    id={`status-${step.id}`}
                                    value={step.status}
                                    onChange={(e) => handleStepStatusChange(step.id, e.target.value as OnboardingStep['status'])}
                                    options={[
                                        { value: 'Pending', label: 'Pending' },
                                        { value: 'In Progress', label: 'In Progress' },
                                        { value: 'Completed', label: 'Completed' },
                                        { value: 'Skipped', label: 'Skipped' },
                                        // If 'Delayed' can also be an individual step status, add it here:
                                        // { value: 'Delayed', label: 'Delayed' },
                                    ]}
                                    className="w-36"
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </SectionCard>
    );
};

export default PartnerOnboardingTab;