```typescript
import React, { useState, useContext, useCallback, useMemo } from 'react';
import {
    AIContext,
    IAIContext,
    SecurityPolicy,
    EthicalGuideline,
    ComplianceStandard,
    EthicsPrinciple,
} from '../../context/AIContext';

// --- Helper Icon Components ---
const IconPlus: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const IconEdit: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
);

const IconTrash: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
);

// --- Helper UI Components ---
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; className?: string }> = ({ isOpen, onClose, title, children, className = 'max-w-2xl' }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-xl w-full mx-4 ${className} max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <div className="p-6 overflow-y-auto">{children}</div>
            </div>
        </div>
    );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
);

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ children, variant = 'primary', ...props }) => {
    const baseClasses = "px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed";
    const variantClasses = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
        secondary: 'bg-gray-600 text-gray-200 hover:bg-gray-700 focus:ring-gray-500',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    };
    return <button {...props} className={`${baseClasses} ${variantClasses[variant]}`}>{children}</button>;
};

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
    <label className="flex items-center cursor-pointer">
        <div className="relative">
            <input type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
            <div className={`block w-14 h-8 rounded-full ${checked ? 'bg-blue-600' : 'bg-gray-600'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${checked ? 'transform translate-x-6' : ''}`}></div>
        </div>
        <div className="ml-3 text-white font-medium">{label}</div>
    </label>
);

const Card: React.FC<{ title: string, children: React.ReactNode, actions?: React.ReactNode }> = ({ title, children, actions }) => (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 text-gray-300">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <div>{actions}</div>
        </div>
        <div>{children}</div>
    </div>
);


// --- Security Policy Editor Components ---

const SecurityPolicyRuleBuilder: React.FC<{ rules: SecurityPolicy['rules']; onChange: (rules: SecurityPolicy['rules']) => void; }> = ({ rules, onChange }) => {
    const handleRuleChange = (index: number, field: keyof SecurityPolicy['rules'][0], value: string) => {
        const newRules = [...rules];
        newRules[index] = { ...newRules[index], [field]: value };
        onChange(newRules);
    };

    const addRule = () => {
        onChange([...rules, { target: '', action: 'allow', condition: '' }]);
    };

    const removeRule = (index: number) => {
        onChange(rules.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-3">
            {rules.map((rule, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-8 gap-2 items-center bg-gray-900 p-3 rounded-md">
                    <div className="md:col-span-3">
                        <label className="text-xs text-gray-400">Target</label>
                        <Input type="text" placeholder="e.g., data.HighlySensitive" value={rule.target} onChange={e => handleRuleChange(index, 'target', e.target.value)} />
                    </div>
                    <div className="md:col-span-1">
                        <label className="text-xs text-gray-400">Action</label>
                        <Select value={rule.action} onChange={e => handleRuleChange(index, 'action', e.target.value)}>
                            <option value="allow">Allow</option>
                            <option value="deny">Deny</option>
                            <option value="monitor">Monitor</option>
                        </Select>
                    </div>
                    <div className="md:col-span-3">
                        <label className="text-xs text-gray-400">Condition</label>
                        <Input type="text" placeholder="e.g., user.role === 'admin'" value={rule.condition} onChange={e => handleRuleChange(index, 'condition', e.target.value)} />
                    </div>
                    <div className="md:col-span-1 flex items-end justify-end">
                        <Button variant="danger" onClick={() => removeRule(index)}><IconTrash /></Button>
                    </div>
                </div>
            ))}
            <Button onClick={addRule} variant="secondary">
                <span className="flex items-center gap-2"><IconPlus /> Add Rule</span>
            </Button>
        </div>
    );
};

const SecurityPolicyForm: React.FC<{
    policy?: SecurityPolicy;
    onSave: (policy: SecurityPolicy) => void;
    onCancel: () => void;
}> = ({ policy, onSave, onCancel }) => {
    const [formData, setFormData] = useState<SecurityPolicy>(
        policy || {
            id: '',
            name: '',
            description: '',
            rules: [],
            version: 1,
            lastUpdated: new Date(),
            enforcementMode: 'monitor',
            complianceStandards: [],
            priority: 10,
            isActive: true,
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'priority' ? parseInt(value) || 0 : value }));
    };

    const handleComplianceChange = (standard: ComplianceStandard) => {
        setFormData(prev => {
            const standards = prev.complianceStandards.includes(standard)
                ? prev.complianceStandards.filter(s => s !== standard)
                : [...prev.complianceStandards, standard];
            return { ...prev, complianceStandards: standards };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, lastUpdated: new Date(), version: (formData.version || 0) + 1 });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-gray-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label>Policy Name</label>
                    <Input name="name" value={formData.name} onChange={handleChange} required />
                </div>
                <div>
                    <label>Priority</label>
                    <Input name="priority" type="number" value={formData.priority} onChange={handleChange} required />
                </div>
            </div>
            <div>
                <label>Description</label>
                <Textarea name="description" value={formData.description} onChange={handleChange} rows={2} />
            </div>
            <div>
                <label className="font-semibold text-white">Rules</label>
                <SecurityPolicyRuleBuilder rules={formData.rules} onChange={(rules) => setFormData(prev => ({ ...prev, rules }))} />
            </div>
            <div>
                <label className="font-semibold text-white">Settings</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div>
                        <label>Enforcement Mode</label>
                        <Select name="enforcementMode" value={formData.enforcementMode} onChange={handleChange}>
                            <option value="monitor">Monitor</option>
                            <option value="enforce">Enforce</option>
                            <option value="simulation">Simulation</option>
                        </Select>
                    </div>
                    <div>
                        <ToggleSwitch checked={formData.isActive} onChange={isActive => setFormData(prev => ({ ...prev, isActive }))} label="Active" />
                    </div>
                </div>
            </div>
            <div>
                <label className="font-semibold text-white">Compliance Standards</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                    {Object.values(ComplianceStandard).map(standard => (
                        <label key={standard} className="flex items-center space-x-2 bg-gray-700 p-2 rounded-md">
                            <input
                                type="checkbox"
                                className="form-checkbox h-5 w-5 bg-gray-800 border-gray-600 text-blue-500 focus:ring-blue-500"
                                checked={formData.complianceStandards.includes(standard)}
                                onChange={() => handleComplianceChange(standard)}
                            />
                            <span>{standard}</span>
                        </label>
                    ))}
                </div>
            </div>
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit" variant="primary">Save Policy</Button>
            </div>
        </form>
    );
};

const SecurityPolicyEditor: React.FC = () => {
    const context = useContext(AIContext);
    if (!context) throw new Error("SecurityPolicyEditor must be used within AIContextProvider");
    const { state, createSecurityPolicy } = context as IAIContext;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<SecurityPolicy | undefined>(undefined);

    const handleAddNew = () => {
        setEditingPolicy(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (policy: SecurityPolicy) => {
        setEditingPolicy(policy);
        setIsModalOpen(true);
    };

    const handleSave = async (policy: SecurityPolicy) => {
        if (policy.id) {
            // NOTE: The context interface lacks a generic `updateSecurityPolicy`.
            // We'll simulate this by calling createSecurityPolicy, which in a real app would be an update call.
            console.log("Updating policy (simulated via create):", policy);
            await createSecurityPolicy(policy);
        } else {
            await createSecurityPolicy(policy);
        }
        setIsModalOpen(false);
    };

    return (
        <div>
            <Card
                title="Security Policies"
                actions={<Button onClick={handleAddNew}><span className="flex items-center gap-2"><IconPlus /> Add New Policy</span></Button>}
            >
                <div className="space-y-4">
                    {state.securityPolicies.map(policy => (
                        <div key={policy.id} className="bg-gray-900 p-4 rounded-lg flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-lg text-white">{policy.name}</h4>
                                <p className="text-sm">{policy.description}</p>
                                <div className="flex items-center gap-4 mt-2 text-xs">
                                    <span className={`px-2 py-1 rounded-full ${policy.isActive ? 'bg-green-500 text-green-900' : 'bg-gray-600 text-gray-300'}`}>{policy.isActive ? 'Active' : 'Inactive'}</span>
                                    <span>Priority: {policy.priority}</span>
                                    <span>Rules: {policy.rules.length}</span>
                                    <span>Mode: {policy.enforcementMode}</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => handleEdit(policy)}><IconEdit /></Button>
                                <Button variant="danger"><IconTrash /></Button>
                            </div>
                        </div>
                    ))}
                    {state.securityPolicies.length === 0 && <p>No security policies defined.</p>}
                </div>
            </Card>
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingPolicy ? "Edit Security Policy" : "Create New Security Policy"}
                className="max-w-4xl"
            >
                <SecurityPolicyForm
                    policy={editingPolicy}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

// --- Ethical Guideline Editor Components ---
const EthicalGuidelineForm: React.FC<{
    guideline?: EthicalGuideline;
    onSave: (guideline: EthicalGuideline) => void;
    onCancel: () => void;
}> = ({ guideline, onSave, onCancel }) => {
    const [formData, setFormData] = useState<EthicalGuideline>(
        guideline || {
            id: '',
            principle: EthicsPrinciple.Fairness,
            description: '',
            implementationMeasures: [''],
            lastReviewed: new Date(),
            responsibleParty: '',
            complianceStatus: 'under-review',
            riskAssessment: { likelihood: 'low', impact: 'low', mitigationPlan: '' }
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRiskChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, riskAssessment: { ...prev.riskAssessment, [name]: value } }));
    };

    const handleMeasureChange = (index: number, value: string) => {
        const newMeasures = [...formData.implementationMeasures];
        newMeasures[index] = value;
        setFormData(prev => ({ ...prev, implementationMeasures: newMeasures }));
    };
    
    const addMeasure = () => setFormData(prev => ({ ...prev, implementationMeasures: [...prev.implementationMeasures, ''] }));
    const removeMeasure = (index: number) => setFormData(prev => ({ ...prev, implementationMeasures: prev.implementationMeasures.filter((_, i) => i !== index) }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, lastReviewed: new Date() });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-gray-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label>Ethical Principle</label>
                    <Select name="principle" value={formData.principle} onChange={handleChange}>
                        {Object.values(EthicsPrinciple).map(p => <option key={p} value={p}>{p}</option>)}
                    </Select>
                </div>
                <div>
                    <label>Compliance Status</label>
                    <Select name="complianceStatus" value={formData.complianceStatus} onChange={handleChange}>
                        <option value="compliant">Compliant</option>
                        <option value="non-compliant">Non-Compliant</option>
                        <option value="under-review">Under Review</option>
                        <option value="mitigated">Mitigated</option>
                    </Select>
                </div>
            </div>
            <div>
                <label>Description</label>
                <Textarea name="description" value={formData.description} onChange={handleChange} rows={3} required/>
            </div>
            <div>
                <label className="font-semibold text-white">Implementation Measures</label>
                <div className="space-y-2 mt-2">
                    {formData.implementationMeasures.map((measure, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <Input type="text" value={measure} onChange={e => handleMeasureChange(index, e.target.value)} />
                            <Button variant="danger" onClick={() => removeMeasure(index)}><IconTrash /></Button>
                        </div>
                    ))}
                    <Button variant="secondary" onClick={addMeasure}><span className="flex items-center gap-2"><IconPlus /> Add Measure</span></Button>
                </div>
            </div>
            <div>
                <label className="font-semibold text-white">Risk Assessment</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 bg-gray-900 p-4 rounded-md">
                    <div>
                        <label>Likelihood</label>
                        <Select name="likelihood" value={formData.riskAssessment.likelihood} onChange={handleRiskChange}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </Select>
                    </div>
                    <div>
                        <label>Impact</label>
                        <Select name="impact" value={formData.riskAssessment.impact} onChange={handleRiskChange}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </Select>
                    </div>
                    <div className="md:col-span-2">
                        <label>Mitigation Plan</label>
                        <Textarea name="mitigationPlan" value={formData.riskAssessment.mitigationPlan} onChange={handleRiskChange} rows={2}/>
                    </div>
                </div>
            </div>
            <div>
                <label>Responsible Party</label>
                <Input name="responsibleParty" value={formData.responsibleParty} onChange={handleChange} placeholder="e.g., AI Ethics Board" required/>
            </div>
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit" variant="primary">Save Guideline</Button>
            </div>
        </form>
    );
};


const EthicalGuidelineEditor: React.FC = () => {
    const context = useContext(AIContext);
    if (!context) throw new Error("EthicalGuidelineEditor must be used within AIContextProvider");
    const { state, updateEthicalGuideline } = context as IAIContext;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGuideline, setEditingGuideline] = useState<EthicalGuideline | undefined>(undefined);
    
    const handleAddNew = () => {
        setEditingGuideline(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (guideline: EthicalGuideline) => {
        setEditingGuideline(guideline);
        setIsModalOpen(true);
    };

    const handleSave = async (guideline: EthicalGuideline) => {
        if (!guideline.id) {
            guideline.id = `ethic-${Date.now()}`;
        }
        await updateEthicalGuideline(guideline.id, guideline);
        setIsModalOpen(false);
    };
    
    return (
        <div>
            <Card
                title="Ethical Guidelines"
                actions={<Button onClick={handleAddNew}><span className="flex items-center gap-2"><IconPlus /> Add New Guideline</span></Button>}
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {state.ethicalGuidelines.map(guideline => (
                        <div key={guideline.id} className="bg-gray-900 p-4 rounded-lg flex flex-col justify-between">
                            <div>
                                <h4 className="font-bold text-lg text-blue-400">{guideline.principle}</h4>
                                <p className="text-sm mt-2 h-20 overflow-y-auto">{guideline.description}</p>
                                <div className="mt-4 text-xs space-y-1">
                                    <p><span className="font-semibold text-gray-400">Status:</span> {guideline.complianceStatus}</p>
                                    <p><span className="font-semibold text-gray-400">Owner:</span> {guideline.responsibleParty}</p>
                                </div>
                            </div>
                            <div className="flex justify-end mt-4">
                                <Button variant="secondary" onClick={() => handleEdit(guideline)}>Edit</Button>
                            </div>
                        </div>
                    ))}
                     {state.ethicalGuidelines.length === 0 && <p className="col-span-full">No ethical guidelines defined.</p>}
                </div>
            </Card>
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingGuideline ? "Edit Ethical Guideline" : "Create New Ethical Guideline"}
                className="max-w-3xl"
            >
                <EthicalGuidelineForm
                    guideline={editingGuideline}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </div>
    );
};


// --- Main PolicyEditor Component ---

const PolicyEditor: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'security' | 'ethics'>('security');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'security':
                return <SecurityPolicyEditor />;
            case 'ethics':
                return <EthicalGuidelineEditor />;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Governance & Policy Management</h2>
            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('security')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'security' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                    >
                        Security Policies
                    </button>
                    <button
                        onClick={() => setActiveTab('ethics')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'ethics' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                    >
                        Ethical Guidelines
                    </button>
                </nav>
            </div>
            <div>
                {renderTabContent()}
            </div>
        </div>
    );
};

export default PolicyEditor;
```