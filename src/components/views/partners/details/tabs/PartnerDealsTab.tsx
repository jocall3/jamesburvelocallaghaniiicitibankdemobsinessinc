import React, { useState, useCallback } from 'react';
import {
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
} from '@heroicons/react/24/outline'; // Reusing heroicons from the overall project
import Card from '../../../Card'; // Assuming common Card component
import Modal from '../../../Modal'; // Assuming common Modal component
import Input from '../../../Input'; // Assuming common Input component
import Select from '../../../Select'; // Assuming common Select component
import Button from '../../../Button'; // Assuming common Button component
// NOTE: FormInput, FormSelect, FormTextArea are copied locally below, as they were defined within the monolithic PartnerHubView
// and are tightly coupled to these forms. In a larger refactor, they'd be shared UI components.

// --- Re-defining necessary interfaces, utilities, and helper components from the Overall Project Goal's PartnerHubView.tsx ---
// This ensures this file is self-contained based on the source of truth if types/utilities are not globally exported.

/**
 * @typedef {Object} PartnerDeal
 * @property {string} id - Unique identifier for the deal.
 * @property {string} partnerId - ID of the partner this deal belongs to.
 * @property {string} dealName - Name of the deal.
 * @property {number} value - Monetary value of the deal.
 * @property {'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost'} stage - Current stage of the deal.
 * @property {string} closeDate - ISO date string of the expected close date.
 * @property {string} description - Detailed description of the deal.
 * @property {number} expectedRevenueShare - Expected revenue share percentage (e.g., 0.15 for 15%).
 * @property {string} dealOwner - Name or ID of the sales rep owning the deal.
 * @property {string} lastUpdate - ISO date string of the last update.
 * @property {'High' | 'Medium' | 'Low'} priority - Priority of the deal.
 * @property {string[]} productsInvolved - List of products/services involved.
 */
interface PartnerDeal {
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

/**
 * Utility: Generates a UUID.
 * Copied from the monolithic PartnerHubView.tsx in the Overall Project Goal.
 */
export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

/**
 * Utility: Formats a number to a currency string.
 * Copied from the monolithic PartnerHubView.tsx in the Overall Project Goal.
 */
export const formatCurrency = (amount: number): string => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

/**
 * Utility: Formats an ISO date string into a human-readable date.
 * Copied from the monolithic PartnerHubView.tsx in the Overall Project Goal.
 */
export const formatDate = (isoString: string, includeTime = false): string => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    try {
        return new Date(isoString).toLocaleDateString('en-US', options);
    } catch {
        return 'Invalid Date';
    }
};

/**
 * Utility: Returns Tailwind CSS class for deal stage color.
 * Copied from the monolithic PartnerHubView.tsx in the Overall Project Goal.
 */
export const getDealStageColor = (stage: PartnerDeal['stage']): string => {
    switch (stage) {
        case 'Closed Won': return 'bg-green-600';
        case 'Closed Lost': return 'bg-red-600';
        case 'Negotiation': return 'bg-yellow-600';
        case 'Proposal': return 'bg-blue-600';
        case 'Qualification': return 'bg-indigo-600';
        case 'Prospecting': return 'bg-gray-600';
        default: return 'bg-gray-600';
    }
};

/**
 * Helper Component: SectionCard
 * Copied from the monolithic PartnerHubView.tsx in the Overall Project Goal, as it's a common structural element.
 */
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

// --- Reusable Form Input Components (copied locally as they were internal to PartnerHubView.tsx) ---
// In a real refactor, these would be shared components in a 'ui' folder.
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

// --- Deal Context Imports ---
// Assuming these are exported from a central context file, as is good practice.
// If the original PartnerHubView.tsx is the *only* place they are defined,
// this import path would need to point directly to that file.
import { useDeals } from '../../../../../context/DealContext'; // Hypothetical path

// --- Deal Forms (copied locally as they were internal to PartnerHubView.tsx) ---
// In a real refactor, these would be in a dedicated 'modals' or 'forms' directory.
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'value' || id === 'expectedRevenueShare') {
            setFormData(prev => ({ ...prev, [id]: parseFloat(value) || 0 }));
        } else if (id === 'productsInvolved') {
            setFormData(prev => ({ ...prev, productsInvolved: value.split(',').map(s => s.trim()) }));
        } else if (id === 'closeDate') {
            setFormData(prev => ({ ...prev, closeDate: new Date(value).toISOString() }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xl font-bold text-white mb-4">{deal ? 'Edit Deal' : 'Add New Deal'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Deal Name" id="dealName" value={formData.dealName} onChange={handleChange} required />
                <FormInput label="Value" id="value" type="number" step="1000" value={formData.value} onChange={handleChange} required />
                <FormSelect
                    label="Stage" id="stage" value={formData.stage} onChange={handleChange} required
                    options={['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'].map(s => ({ value: s, label: s }))}
                />
                <FormInput label="Close Date" id="closeDate" type="date" value={formData.closeDate.split('T')[0]} onChange={handleChange} />
                <FormInput label="Expected Revenue Share (%)" id="expectedRevenueShare" type="number" step="0.01" value={(formData.expectedRevenueShare * 100).toFixed(2)} onChange={e => {
                    const val = parseFloat(e.target.value) / 100 || 0;
                    setFormData(prev => ({ ...prev, expectedRevenueShare: val }));
                }} />
                <FormInput label="Deal Owner" id="dealOwner" value={formData.dealOwner} onChange={handleChange} />
                <FormSelect
                    label="Priority" id="priority" value={formData.priority} onChange={handleChange}
                    options={['Low', 'Medium', 'High'].map(p => ({ value: p, label: p }))}
                />
                <FormInput label="Products Involved (comma-separated)" id="productsInvolved" value={formData.productsInvolved.join(', ')} onChange={handleChange} />
            </div>
            <FormTextArea label="Description" id="description" value={formData.description} onChange={handleChange} rows={4} />

            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Deal'}
                </button>
            </div>
        </form>
    );
};

export const AddDealModal: React.FC<{ isOpen: boolean; onClose: () => void; partnerId: string }> = ({ isOpen, onClose, partnerId }) => {
    const { dispatch } = useDeals();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newDeal: PartnerDeal) => {
        setIsSubmitting(true);
        setTimeout(() => {
            dispatch({ type: 'ADD_DEAL', payload: newDeal });
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Deal" size="lg">
            <DealForm onSave={handleSave} onCancel={onClose} partnerId={partnerId} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditDealModal: React.FC<{ isOpen: boolean; onClose: () => void; deal: PartnerDeal }> = ({ isOpen, onClose, deal }) => {
    const { dispatch } = useDeals();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedDeal: PartnerDeal) => {
        setIsSubmitting(true);
        setTimeout(() => {
            dispatch({ type: 'UPDATE_DEAL', payload: updatedDeal });
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Deal: ${deal.dealName}`} size="lg">
            <DealForm deal={deal} onSave={handleSave} onCancel={onClose} partnerId={deal.partnerId} isSubmitting={isSubmitting} />
        </Modal>
    );
};

// --- PartnerDealsTab Component Definition ---
export const PartnerDealsTab: React.FC<{ partnerId: string }> = ({ partnerId }) => {
    const { getDealsForPartner, dispatch: dealDispatch } = useDeals();
    const deals = getDealsForPartner(partnerId);
    const [isAddDealModalOpen, setAddDealModalOpen] = useState(false);
    const [isEditDealModalOpen, setEditDealModalOpen] = useState(false);
    const [selectedDeal, setSelectedDeal] = useState<PartnerDeal | null>(null);

    const handleEditDeal = (deal: PartnerDeal) => {
        setSelectedDeal(deal);
        setEditDealModalOpen(true);
    };

    const handleDeleteDeal = useCallback((dealId: string) => {
        if (window.confirm("Are you sure you want to delete this deal? This action cannot be undone.")) {
            dealDispatch({ type: 'DELETE_DEAL', payload: dealId });
        }
    }, [dealDispatch]);

    return (
        <SectionCard
            title="Deals"
            actions={
                <Button onClick={() => setAddDealModalOpen(true)} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-medium">
                    <PlusIcon className="h-4 w-4 mr-1 inline-block" /> Add Deal
                </Button>
            }
        >
            {deals.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No deals found for this partner.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th className="px-4 py-2 text-left">Deal Name</th>
                                <th className="px-4 py-2 text-left">Value</th>
                                <th className="px-4 py-2 text-left">Stage</th>
                                <th className="px-4 py-2 text-left">Close Date</th>
                                <th className="px-4 py-2 text-left">Owner</th>
                                <th className="px-4 py-2 text-left">Priority</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deals.map(deal => (
                                <tr key={deal.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white">{deal.dealName}</td>
                                    <td className="px-4 py-2">{formatCurrency(deal.value)}</td>
                                    <td className="px-4 py-2">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getDealStageColor(deal.stage)}`}>
                                            {deal.stage}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2">{formatDate(deal.closeDate)}</td>
                                    <td className="px-4 py-2">{deal.dealOwner}</td>
                                    <td className="px-4 py-2">{deal.priority}</td>
                                    <td className="px-4 py-2 text-right whitespace-nowrap">
                                        <Button onClick={() => handleEditDeal(deal)} className="text-blue-400 hover:text-blue-500 mr-2 p-1 rounded-md hover:bg-gray-700">
                                            <PencilSquareIcon className="h-5 w-5" />
                                        </Button>
                                        <Button onClick={() => handleDeleteDeal(deal.id)} className="text-red-400 hover:text-red-500 p-1 rounded-md hover:bg-gray-700">
                                            <TrashIcon className="h-5 w-5" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <AddDealModal isOpen={isAddDealModalOpen} onClose={() => setAddDealModalOpen(false)} partnerId={partnerId} />
            {selectedDeal && (
                <EditDealModal isOpen={isEditDealModalOpen} onClose={() => { setEditDealModalOpen(false); setSelectedDeal(null); }} deal={selectedDeal} />
            )}
        </SectionCard>
    );
};

export default PartnerDealsTab;