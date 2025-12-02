import React, { useState, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import Modal from '../../../Modal';
import Input from '../../../Input';
import Select from '../../../Select';
import Button from '../../../Button';
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';
import { GoogleGenAI } from "@google/genai";

// --- Re-exported/Local Type Definitions (Assuming these would be imported in a real setup) ---

/**
 * @typedef {Object} PartnerContactInfo
 * @property {string} mainContactName
 * @property {string} mainContactEmail
 * @property {string} mainContactPhone
 * @property {string} headquartersAddress
 * @property {string} country
 */
export type PartnerContactInfo = {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
};

/**
 * @typedef {Object} PartnerPerformanceMetrics
 * @property {number} dealsClosed
 * @property {number} leadsGenerated
 * @property {number} conversionRate
 * @property {number} customerSatisfaction
 * @property {number} trainingCompletion
 */
export type PartnerPerformanceMetrics = {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
};

/**
 * @typedef {Object} Partner
 * @property {string} id
 * @property {string} name
 * @property {'Platinum' | 'Gold' | 'Silver' | 'Bronze'} tier
 * @property {'Active' | 'Pending Review' | 'Onboarding' | 'Inactive'} status
 * @property {number} revenueGenerated - YTD Revenue
 * @property {'Not Started' | 'In Progress' | 'Completed' | 'Delayed'} onboardingStatus
 * @property {string} joinDate - ISO date string
 * @property {string} lastActivity - ISO date string
 * @property {PartnerContactInfo} contactInfo
 * @property {string} description
 * @property {PartnerPerformanceMetrics} performanceMetrics
 * @property {number} marketingBudget
 * @property {number} supportTickets
 * @property {string} geography
 * @property {string[]} industryFocus
 * @property {string} website
 * @property {number} complianceScore - 0-100
 * @property {number} riskAssessmentScore - 0-100, calculated by AI
 * @property {string} notes
 * @property {string} [logoUrl]
 */
export type Partner = {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number;
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string;
    lastActivity: string;
    contactInfo: PartnerContactInfo;
    description: string;
    performanceMetrics: PartnerPerformanceMetrics;
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number;
    riskAssessmentScore: number;
    notes: string;
    logoUrl?: string;
};

// --- Utility Functions ---

export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

export const formatCurrency = (amount: number): string => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

export const formatDate = (isoString: string, includeTime = false): string => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    return new Date(isoString).toLocaleDateString('en-US', options);
};


// --- Reusable Form Components (Simplified for this file context) ---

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
    step?: string;
    min?: string | number;
    max?: string | number;
    className?: string;
    disabled?: boolean;
}

export const FormInput: React.FC<FormFieldProps> = ({ label, id, value, onChange, type = 'text', placeholder, required = false, step, min, max, className, disabled = false }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={`w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 ${disabled ? 'opacity-70 cursor-not-allowed' : ''}`}
            step={step}
            min={min}
            max={max}
        />
    </div>
);

export const FormSelect: React.FC<FormFieldProps> = ({ label, id, value, onChange, options = [], required = false, className, disabled = false }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            className={`w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 appearance-none ${disabled ? 'opacity-70 cursor-not-allowed' : ''}`}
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
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 resize-y"
        />
    </div>
);

// --- Partner Form Component ---

interface PartnerFormProps {
    partner?: Partner;
    onSave: (partner: Partner) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const PartnerForm: React.FC<PartnerFormProps> = ({ partner, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<Partner>(
        partner || {
            id: generateUUID(),
            name: '',
            tier: 'Bronze',
            status: 'Pending Review',
            revenueGenerated: 0,
            onboardingStatus: 'Not Started',
            joinDate: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            contactInfo: {
                mainContactName: '',
                mainContactEmail: '',
                mainContactPhone: '',
                headquartersAddress: '',
                country: '',
            },
            description: '',
            performanceMetrics: {
                dealsClosed: 0,
                leadsGenerated: 0,
                conversionRate: 0,
                customerSatisfaction: 0,
                trainingCompletion: 0,
            },
            marketingBudget: 0,
            supportTickets: 0,
            geography: '',
            industryFocus: [],
            website: '',
            complianceScore: 0,
            riskAssessmentScore: 0,
            notes: '',
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id.startsWith('contactInfo.')) {
            const contactKey = id.split('.')[1] as keyof PartnerContactInfo;
            setFormData(prev => ({
                ...prev,
                contactInfo: { ...prev.contactInfo, [contactKey]: value },
            }));
        } else if (id.startsWith('performanceMetrics.')) {
            const metricKey = id.split('.')[1] as keyof PartnerPerformanceMetrics;
            setFormData(prev => ({
                ...prev,
                performanceMetrics: { ...prev.performanceMetrics, [metricKey]: parseFloat(value) || 0 },
            }));
        } else if (id === 'revenueGenerated' || id === 'marketingBudget' || id === 'supportTickets' || id === 'complianceScore' || id === 'riskAssessmentScore') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        }
        else if (id === 'industryFocus') {
            setFormData(prev => ({ ...prev, industryFocus: value.split(',').map(s => s.trim()).filter(s => s.length > 0) }));
        }
        else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Ensure dates are ISO strings if they were modified
        const finalData: Partner = {
            ...formData,
            joinDate: formData.joinDate || new Date().toISOString(),
            lastActivity: formData.lastActivity || new Date().toISOString(),
        };
        onSave(finalData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{partner ? 'Edit Partner' : 'Add New Partner'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Partner Name" id="name" value={formData.name} onChange={handleChange} required />
                <FormSelect
                    label="Tier" id="tier" value={formData.tier} onChange={handleChange} required
                    options={['Bronze', 'Silver', 'Gold', 'Platinum'].map(t => ({ value: t, label: t }))}
                />
                <FormSelect
                    label="Status" id="status" value={formData.status} onChange={handleChange} required
                    options={['Pending Review', 'Onboarding', 'Active', 'Inactive'].map(s => ({ value: s, label: s }))}
                />
                <FormSelect
                    label="Onboarding Status" id="onboardingStatus" value={formData.onboardingStatus} onChange={handleChange} required
                    options={['Not Started', 'In Progress', 'Completed', 'Delayed'].map(s => ({ value: s, label: s }))}
                />
                <FormInput label="Revenue Generated (YTD)" id="revenueGenerated" type="number" step="1000" value={formData.revenueGenerated} onChange={handleChange} />
                <FormInput
                    label="Join Date"
                    id="joinDate"
                    type="date"
                    value={formData.joinDate ? formData.joinDate.split('T')[0] : ''}
                    onChange={e => setFormData(prev => ({ ...prev, joinDate: new Date(e.target.value).toISOString() }))}
                    required
                />
                <FormInput label="Website" id="website" type="url" value={formData.website} onChange={handleChange} placeholder="https://www.example.com" />
                <FormInput label="Marketing Budget" id="marketingBudget" type="number" step="1000" value={formData.marketingBudget} onChange={handleChange} />
                <FormInput label="Support Tickets" id="supportTickets" type="number" value={formData.supportTickets} onChange={handleChange} />
                <FormInput label="Geography (Primary Country)" id="geography" value={formData.geography} onChange={handleChange} />
                <FormInput label="Industry Focus (comma-separated)" id="industryFocus" value={formData.industryFocus.join(', ')} onChange={handleChange} />
            </div>

            <h5 className="text-lg font-bold text-white mt-6 mb-2 border-b border-gray-700 pb-1">Contact Information</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Main Contact Name" id="contactInfo.mainContactName" value={formData.contactInfo.mainContactName} onChange={handleChange} required />
                <FormInput label="Main Contact Email" id="contactInfo.mainContactEmail" type="email" value={formData.contactInfo.mainContactEmail} onChange={handleChange} required />
                <FormInput label="Main Contact Phone" id="contactInfo.mainContactPhone" type="tel" value={formData.contactInfo.mainContactPhone} onChange={handleChange} />
                <FormInput label="Headquarters Address" id="contactInfo.headquartersAddress" value={formData.contactInfo.headquartersAddress} onChange={handleChange} />
                <FormInput label="Country" id="contactInfo.country" value={formData.contactInfo.country} onChange={handleChange} />
            </div>

            <h5 className="text-lg font-bold text-white mt-6 mb-2 border-b border-gray-700 pb-1">Performance Metrics (Internal)</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Deals Closed" id="performanceMetrics.dealsClosed" type="number" value={formData.performanceMetrics.dealsClosed} onChange={handleChange} />
                <FormInput label="Leads Generated" id="performanceMetrics.leadsGenerated" type="number" value={formData.performanceMetrics.leadsGenerated} onChange={handleChange} />
                <FormInput label="Conversion Rate (%)" id="performanceMetrics.conversionRate" type="number" step="0.01" value={(formData.performanceMetrics.conversionRate * 100).toFixed(2)} onChange={e => {
                    const val = parseFloat(e.target.value) / 100 || 0;
                    setFormData(prev => ({ ...prev, performanceMetrics: { ...prev.performanceMetrics, conversionRate: val } }));
                }} />
                <FormInput label="Customer Satisfaction (1-5)" id="performanceMetrics.customerSatisfaction" type="number" value={formData.performanceMetrics.customerSatisfaction} onChange={handleChange} min="1" max="5" />
                <FormInput label="Training Completion (%)" id="performanceMetrics.trainingCompletion" type="number" value={formData.performanceMetrics.trainingCompletion} onChange={handleChange} min="0" max="100" />
                <FormInput label="Compliance Score (0-100)" id="complianceScore" type="number" value={formData.complianceScore} onChange={handleChange} min="0" max="100" />
                <FormInput label="AI Risk Score (0-100)" id="riskAssessmentScore" type="number" value={formData.riskAssessmentScore} onChange={handleChange} min="0" max="100" />
            </div>

            <FormTextArea label="Description (Public Facing)" id="description" value={formData.description} onChange={handleChange} rows={3} />
            <FormTextArea label="Internal Notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} />

            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-700">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : (partner ? 'Update Partner' : 'Create Partner')}
                </Button>
            </div>
        </form>
    );
};

export default PartnerForm;