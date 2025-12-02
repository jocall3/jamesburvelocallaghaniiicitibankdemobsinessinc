import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';

// --- Type Definitions (copied from overall project goal) ---
// Note: In a real project, these would typically be imported from a shared `types.ts` file.
export interface Partner {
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

export interface PartnerContactInfo {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
}

export interface PartnerPerformanceMetrics {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
}

export interface PartnerDeal {
    id: string;
    partnerId: string;
    dealName: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
    closeDate: string; // ISO date string
    description: string;
    expectedRevenueShare: number;
    dealOwner: string;
    lastUpdate: string; // ISO date string
    priority: 'High' | 'Medium' | 'Low';
    productsInvolved: string[];
}

// --- Utility Functions (copied from overall project goal) ---
// Note: In a real project, these would typically be imported from a shared `utils.ts` file.
export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

// --- Reusable Form Input Components (copied from overall project goal) ---
// Note: In a real project, these would typically be imported from a shared `ui-components.tsx` file.
interface FormFieldProps {
    label: string;
    id: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    options?: { value: string; label: string }[];
    rows?: number;
    step?: string; // For number inputs, e.g., "0.01"
    min?: string | number; // For number inputs
    max?: string | number; // For number inputs
    className?: string; // For custom styling on input component
}

export const FormInput: React.FC<FormFieldProps> = ({ label, id, value, onChange, type = 'text', placeholder, required = false, step, min, max, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
            step={step}
            min={min}
            max={max}
        />
    </div>
);

export const FormSelect: React.FC<FormFieldProps> = ({ label, id, value, onChange, options = [], required = false, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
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

export const FormTextArea: React.FC<FormFieldProps> = ({ label, id, value, onChange, placeholder, required = false, rows = 3, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <textarea
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            rows={rows}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        />
    </div>
);

// --- Button Component (copied from overall project goal) ---
// Note: In a real project, this would typically be imported from a shared `ui-components.tsx` file.
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    className?: string;
    variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ children, className = '', variant = 'primary', ...props }) => {
    let baseStyles = 'inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';
    let variantStyles = '';

    switch (variant) {
        case 'primary':
            variantStyles = 'bg-cyan-600 text-white hover:bg-cyan-700 focus:ring-cyan-500';
            break;
        case 'secondary':
            variantStyles = 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500';
            break;
        case 'danger':
            variantStyles = 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500';
            break;
    }

    return (
        <button className={`${baseStyles} ${variantStyles} ${className}`} {...props}>
            {children}
        </button>
    );
};

// --- DealForm Component ---
interface DealFormProps {
    deal?: PartnerDeal;
    partnerId: string;
    onSave: (deal: PartnerDeal) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export const DealForm: React.FC<DealFormProps> = ({ deal, partnerId, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<PartnerDeal>(
        deal || {
            id: generateUUID(),
            partnerId: partnerId,
            dealName: '',
            value: 0,
            stage: 'Prospecting',
            closeDate: new Date().toISOString(),
            description: '',
            expectedRevenueShare: 0,
            dealOwner: '',
            lastUpdate: new Date().toISOString(),
            priority: 'Medium',
            productsInvolved: [],
        }
    );

    useEffect(() => {
        if (deal) {
            setFormData(deal);
        }
    }, [deal]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'value' || id === 'expectedRevenueShare') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'productsInvolved') {
            setFormData(prev => ({ ...prev, productsInvolved: value.split(',').map(s => s.trim()).filter(s => s) }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleDateChange = (date: Date | null) => {
        setFormData(prev => ({ ...prev, closeDate: date ? date.toISOString() : '' }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const stageOptions = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'].map(s => ({ value: s, label: s }));
    const priorityOptions = ['Low', 'Medium', 'High'].map(p => ({ value: p, label: p }));

    // Convert ISO date string to Date object for DatePicker
    const selectedCloseDate = formData.closeDate ? new Date(formData.closeDate) : null;

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-white">
            <h4 className="text-xl font-bold mb-4">{deal ? 'Edit Deal' : 'Add New Deal'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Deal Name" id="dealName" value={formData.dealName} onChange={handleChange} required />
                <FormInput label="Value" id="value" type="number" step="1000" value={formData.value} onChange={handleChange} required />
                <FormSelect
                    label="Stage" id="stage" value={formData.stage} onChange={handleChange} required
                    options={stageOptions}
                />
                <div>
                    <label htmlFor="closeDate" className="block text-sm font-medium text-gray-300 mb-1">Close Date</label>
                    <DatePicker
                        selected={selectedCloseDate}
                        onChange={handleDateChange}
                        dateFormat="MMM dd, yyyy"
                        className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
                        placeholderText="Select close date"
                    />
                </div>
                <FormInput label="Expected Revenue Share (%)" id="expectedRevenueShare" type="number" step="0.01" value={(formData.expectedRevenueShare * 100).toFixed(2)} onChange={e => {
                    const val = parseFloat(e.target.value) / 100 || 0;
                    setFormData(prev => ({ ...prev, expectedRevenueShare: val }));
                }} />
                <FormInput label="Deal Owner" id="dealOwner" value={formData.dealOwner} onChange={handleChange} />
                <FormSelect
                    label="Priority" id="priority" value={formData.priority} onChange={handleChange}
                    options={priorityOptions}
                />
                <FormInput label="Products Involved (comma-separated)" id="productsInvolved" value={formData.productsInvolved.join(', ')} onChange={handleChange} placeholder="Product A, Service B" />
            </div>
            <FormTextArea label="Description" id="description" value={formData.description} onChange={handleChange} rows={4} />

            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-700">
                <Button type="button" onClick={onCancel} variant="secondary" className="text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Deal'}
                </Button>
            </div>
        </form>
    );
};