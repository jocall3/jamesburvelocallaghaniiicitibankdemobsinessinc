import React, { useState, useCallback, useMemo } from 'react';
import { PlusIcon, XMarkIcon, Cog8ToothIcon, RocketLaunchIcon, TagIcon, CurrencyDollarIcon, ArrowRightIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import Card from '../../../Card';
import Button from '../../../Button';
import Input from '../../../Input';
import Select from '../../../Select';
import { useToast } from '../../../ToastContext'; // Assuming ToastContext is available globally

// --- Type Definitions (Local to this component/file for structure) ---

/**
 * Represents a possible condition trigger.
 * Corresponds to deal properties or external events.
 */
export type ConditionField =
    | 'stage'
    | 'value'
    | 'expectedCloseDate'
    | 'leadSource'
    | 'ownerId'
    | 'companyIndustry';

/**
 * Represents an action to be executed when the rule is met.
 */
export type ActionType =
    | 'change_stage'
    | 'update_field'
    | 'send_notification'
    | 'trigger_ai_analysis'
    | 'assign_owner';

/**
 * Defines a single condition (IF part).
 * @property {ConditionField} field - The field being evaluated.
 * @property {'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains'} operator - The comparison operator.
 * @property {string | number | Date} value - The value to compare against.
 */
export type RuleCondition = {
    id: string;
    field: ConditionField;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
    value: string | number | Date;
};

/**
 * Defines a single action (THEN part).
 * @property {ActionType} type - The type of action to perform.
 * @property {any} payload - The data required for the action (e.g., new stage name, owner ID).
 */
export type RuleAction = {
    id: string;
    type: ActionType;
    payload: any;
};

/**
 * Defines a complete automation rule.
 * @property {string} id - Unique rule ID.
 * @property {string} name - User-defined name for the rule.
 * @property {RuleCondition[]} conditions - Array of conditions that must all be true (AND logic).
 * @property {RuleAction[]} actions - Array of actions to execute if conditions are met.
 * @property {boolean} isActive - Whether the rule is currently enabled.
 */
export type AutomationRule = {
    id: string;
    name: string;
    conditions: RuleCondition[];
    actions: RuleAction[];
    isActive: boolean;
    triggerEvent: 'Deal Created' | 'Deal Updated'; // Simplified trigger for now
};

// --- Mock Data for Context ---
const MOCK_SALES_TEAM = [
    { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'AE', avatarUrl: '' },
    { id: 'usr-002', name: 'Bob Smith', email: 'bob@example.com', role: 'AE', avatarUrl: '' },
    { id: 'usr-003', name: 'Charlie Brown', email: 'charlie@example.com', role: 'Manager', avatarUrl: '' },
];
const MOCK_STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
const MOCK_LEAD_SOURCES = ['Website', 'Referral', 'Cold Call', 'Event'];

// --- Utility Functions (Replicated/Simplified) ---
const generateUUID = (): string => Math.random().toString(36).slice(2, 11);

const formatDateForInput = (date: Date | string | null | undefined): string => {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().split('T')[0];
};

// --- Rule Builder Components ---

interface ConditionEditorProps {
    condition: RuleCondition;
    onChange: (updatedCondition: RuleCondition) => void;
    onRemove: () => void;
}

const ConditionEditor: React.FC<ConditionEditorProps> = React.memo(({ condition, onChange, onRemove }) => {
    const availableOperators = useMemo(() => {
        switch (condition.field) {
            case 'stage':
            case 'ownerId':
                return [{ value: 'equals', label: 'equals' }, { value: 'not_equals', label: 'not equals' }];
            case 'value':
                return [{ value: 'greater_than', label: '>' }, { value: 'less_than', label: '<' }, { value: 'equals', label: '=' }];
            case 'leadSource':
                return [{ value: 'equals', label: 'equals' }, { value: 'not_equals', label: 'not equals' }];
            case 'expectedCloseDate':
                return [{ value: 'less_than', label: 'is before' }, { value: 'greater_than', label: 'is after' }, { value: 'equals', label: 'on date' }];
            case 'companyIndustry':
                return [{ value: 'contains', label: 'contains' }];
            default:
                return [];
        }
    }, [condition.field]);

    const handleFieldChange = (newField: ConditionField) => {
        // Reset value and operator when field changes
        onChange({ ...condition, field: newField, operator: availableOperators[0].value, value: '' });
    };

    const handleOperatorChange = (newOperator: string) => {
        onChange({ ...condition, operator: newOperator });
    };

    const handleValueChange = (newValue: string | number | Date) => {
        onChange({ ...condition, value: newValue });
    };

    const getPlaceholder = () => {
        switch (condition.field) {
            case 'stage': return 'Select Stage';
            case 'value': return 'Enter Monetary Value';
            case 'expectedCloseDate': return 'Select Date';
            case 'ownerId': return 'Select Owner';
            case 'leadSource': return 'Select Source';
            default: return 'Enter Value';
        }
    };

    const renderValueInput = () => {
        switch (condition.field) {
            case 'stage':
                return (
                    <Select
                        value={condition.value as string}
                        onChange={(e) => handleValueChange(e.target.value)}
                        options={MOCK_STAGES.map(s => ({ value: s, label: s }))}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'ownerId':
                return (
                    <Select
                        value={condition.value as string}
                        onChange={(e) => handleValueChange(e.target.value)}
                        options={[{ value: '', label: 'None' }, ...MOCK_SALES_TEAM.map(t => ({ value: t.id, label: t.name }))]}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'leadSource':
                return (
                    <Select
                        value={condition.value as string}
                        onChange={(e) => handleValueChange(e.target.value)}
                        options={MOCK_LEAD_SOURCES.map(s => ({ value: s, label: s }))}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'value':
                return (
                    <Input
                        type="number"
                        value={condition.value as number}
                        onChange={(e) => handleValueChange(parseFloat(e.target.value) || 0)}
                        min="0"
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'expectedCloseDate':
                return (
                    <Input
                        type="date"
                        value={formatDateForInput(condition.value as Date | string)}
                        onChange={(e) => handleValueChange(e.target.value)}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            default:
                return (
                    <Input
                        type="text"
                        value={condition.value as string}
                        onChange={(e) => handleValueChange(e.target.value)}
                        placeholder={getPlaceholder()}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
        }
    };

    return (
        <div className="flex items-center gap-2 bg-gray-800 p-3 rounded-lg border border-gray-700 relative">
            <select
                value={condition.field}
                onChange={(e) => handleFieldChange(e.target.value as ConditionField)}
                className="p-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-cyan-500"
            >
                {([
                    { field: 'stage', label: 'Stage' },
                    { field: 'value', label: 'Value' },
                    { field: 'expectedCloseDate', label: 'Expected Close Date' },
                    { field: 'leadSource', label: 'Lead Source' },
                    { field: 'ownerId', label: 'Owner' },
                    { field: 'companyIndustry', label: 'Company Industry' },
                ] as { field: ConditionField, label: string }[]).map(opt => (
                    <option key={opt.field} value={opt.field}>{opt.label}</option>
                ))}
            </select>

            <select
                value={condition.operator}
                onChange={(e) => handleOperatorChange(e.target.value)}
                className="p-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-cyan-500"
            >
                {availableOperators.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>

            <div className="flex-grow">
                {renderValueInput()}
            </div>

            <button
                onClick={onRemove}
                className="p-2 text-red-400 hover:bg-red-900 rounded-full transition-colors"
                aria-label="Remove Condition"
            >
                <XMarkIcon className="h-5 w-5" />
            </button>
        </div>
    );
});

interface ActionEditorProps {
    action: RuleAction;
    onChange: (updatedAction: RuleAction) => void;
    onRemove: () => void;
}

const ActionEditor: React.FC<ActionEditorProps> = React.memo(({ action, onChange, onRemove }) => {
    const handleTypeChange = (newType: ActionType) => {
        let newPayload: any = undefined;
        if (newType === 'change_stage') {
            newPayload = MOCK_STAGES[0];
        } else if (newType === 'assign_owner') {
            newPayload = MOCK_SALES_TEAM[0]?.id || '';
        }
        onChange({ ...action, type: newType, payload: newPayload });
    };

    const renderPayloadInput = () => {
        switch (action.type) {
            case 'change_stage':
                return (
                    <Select
                        value={action.payload as string}
                        onChange={(e) => onChange({ ...action, payload: e.target.value })}
                        options={MOCK_STAGES.map(s => ({ value: s, label: s }))}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'assign_owner':
                return (
                    <Select
                        value={action.payload as string}
                        onChange={(e) => onChange({ ...action, payload: e.target.value })}
                        options={MOCK_SALES_TEAM.map(t => ({ value: t.id, label: t.name }))}
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'send_notification':
                return (
                    <Input
                        type="text"
                        value={action.payload as string}
                        onChange={(e) => onChange({ ...action, payload: e.target.value })}
                        placeholder="Notification message content (e.g., 'Deal value exceeded $50k!')"
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            case 'trigger_ai_analysis':
                return <p className="text-sm text-gray-400 italic">System will automatically trigger standard deal analysis.</p>;
            case 'update_field':
                // Simplified: Let's assume we update 'nextSteps' for this example
                return (
                    <Input
                        type="text"
                        value={action.payload as string}
                        onChange={(e) => onChange({ ...action, payload: e.target.value })}
                        placeholder="Set Next Steps to: 'Review by VP'"
                        className="w-full bg-gray-700 border-gray-600 text-white"
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-stretch gap-2 bg-gray-800 p-3 rounded-lg border border-gray-700">
            <div className="flex-1 min-w-[150px]">
                <select
                    value={action.type}
                    onChange={(e) => handleTypeChange(e.target.value as ActionType)}
                    className="p-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-cyan-500 w-full"
                >
                    <option value="change_stage">Change Stage</option>
                    <option value="assign_owner">Assign Owner</option>
                    <option value="send_notification">Send Internal Notification</option>
                    <option value="trigger_ai_analysis">Trigger AI Analysis</option>
                    <option value="update_field">Update Field (Next Steps)</option>
                </select>
            </div>
            <div className="flex-grow sm:flex-grow-0 sm:w-1/2">
                {renderPayloadInput()}
            </div>
            <button
                onClick={onRemove}
                className="p-2 text-red-400 hover:bg-red-900 rounded-full transition-colors flex-shrink-0 sm:self-center"
                aria-label="Remove Action"
            >
                <XMarkIcon className="h-5 w-5" />
            </button>
        </div>
    );
});

interface RuleEditorProps {
    rule: AutomationRule;
    onRuleChange: (rule: AutomationRule) => void;
    onDelete: (id: string) => void;
}

const RuleEditor: React.FC<RuleEditorProps> = ({ rule, onRuleChange, onDelete }) => {
    const handleGenericChange = (key: keyof AutomationRule, value: any) => {
        onRuleChange({ ...rule, [key]: value });
    };

    const handleConditionChange = (updatedCondition: RuleCondition) => {
        onRuleChange({
            ...rule,
            conditions: rule.conditions.map(c => c.id === updatedCondition.id ? updatedCondition : c)
        });
    };

    const handleActionChange = (updatedAction: RuleAction) => {
        onRuleChange({
            ...rule,
            actions: rule.actions.map(a => a.id === updatedAction.id ? updatedAction : a)
        });
    };

    const addCondition = () => {
        const newCondition: RuleCondition = {
            id: generateUUID(),
            field: 'stage',
            operator: 'equals',
            value: MOCK_STAGES[0]
        };
        onRuleChange({ ...rule, conditions: [...rule.conditions, newCondition] });
    };

    const removeCondition = (id: string) => {
        onRuleChange({ ...rule, conditions: rule.conditions.filter(c => c.id !== id) });
    };

    const addAction = () => {
        const newAction: RuleAction = {
            id: generateUUID(),
            type: 'send_notification',
            payload: 'Default alert text'
        };
        onRuleChange({ ...rule, actions: [...rule.actions, newAction] });
    };

    const removeAction = (id: string) => {
        onRuleChange({ ...rule, actions: rule.actions.filter(a => a.id !== id) });
    };

    return (
        <Card className={`p-5 transition-all duration-300 ${rule.isActive ? 'bg-gray-800 border-l-4 border-cyan-500' : 'bg-gray-900/50 border-l-4 border-gray-600'}`}>
            <div className="flex justify-between items-start mb-4">
                <Input
                    type="text"
                    value={rule.name}
                    onChange={(e) => handleGenericChange('name', e.target.value)}
                    placeholder="Rule Name (e.g., High Value Lead Nurture)"
                    className="flex-grow text-lg font-bold bg-transparent border-none p-0 text-white focus:ring-transparent"
                />
                <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                    <label className="text-sm text-gray-400">Active</label>
                    <Button
                        type="button"
                        onClick={() => handleGenericChange('isActive', !rule.isActive)}
                        className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 ${rule.isActive ? 'bg-green-600' : 'bg-gray-600'}`}
                    >
                        <span className="sr-only">Toggle Active</span>
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${rule.isActive ? 'translate-x-5' : 'translate-x-0'}`}
                        ></span>
                    </Button>
                    <button
                        onClick={() => onDelete(rule.id)}
                        className="p-2 text-red-400 hover:bg-red-800 rounded-lg transition-colors"
                        title="Delete Rule"
                    >
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="mb-4">
                <label className="block text-md font-semibold text-white mb-2 flex items-center gap-2"><TagIcon className="h-5 w-5 text-cyan-400" /> IF Conditions (All Must Be True)</label>
                <div className="space-y-3">
                    {rule.conditions.length === 0 ? (
                        <p className="text-sm text-gray-500 italic p-2 bg-gray-900 rounded-md">No conditions set. Rule will trigger on every update/creation, depending on trigger.</p>
                    ) : (
                        rule.conditions.map(cond => (
                            <ConditionEditor
                                key={cond.id}
                                condition={cond}
                                onChange={handleConditionChange}
                                onRemove={() => removeCondition(cond.id)}
                            />
                        ))
                    )}
                    <Button onClick={addCondition} className="w-full mt-2 py-2 bg-gray-700 hover:bg-gray-600 text-cyan-400 rounded-lg text-sm font-medium flex items-center justify-center">
                        <PlusIcon className="h-4 w-4 mr-1" /> Add Condition
                    </Button>
                </div>
            </div>

            <div className="border-t border-gray-700 pt-4">
                <label className="block text-md font-semibold text-white mb-2 flex items-center gap-2"><RocketLaunchIcon className="h-5 w-5 text-lime-400" /> THEN Actions</label>
                <div className="space-y-3">
                    {rule.actions.length === 0 ? (
                        <p className="text-sm text-gray-500 italic p-2 bg-gray-900 rounded-md">No actions defined.</p>
                    ) : (
                        rule.actions.map(action => (
                            <ActionEditor
                                key={action.id}
                                action={action}
                                onChange={handleActionChange}
                                onRemove={() => removeAction(action.id)}
                            />
                        ))
                    )}
                    <Button onClick={addAction} className="w-full mt-2 py-2 bg-gray-700 hover:bg-gray-600 text-lime-400 rounded-lg text-sm font-medium flex items-center justify-center">
                        <PlusIcon className="h-4 w-4 mr-1" /> Add Action
                    </Button>
                </div>
            </div>

            {/* Example rule execution visualization (optional) */}
            <div className="flex justify-center items-center mt-6 text-gray-400 text-sm">
                <TagIcon className="h-4 w-4 mr-1"/>
                <span className="font-mono text-cyan-400 mr-1">IF</span> (Conditions Met)
                <ArrowRightIcon className="h-4 w-4 mx-2"/>
                <RocketLaunchIcon className="h-4 w-4 mr-1 text-lime-400"/>
                <span className="font-mono text-lime-400 mr-1">THEN</span> (Execute Actions)
            </div>

        </Card>
    );
};


// --- Main Component ---

const initialRules: AutomationRule[] = [
    {
        id: generateUUID(),
        name: "High Value Deal Promotion",
        isActive: true,
        triggerEvent: 'Deal Updated',
        conditions: [
            { id: generateUUID(), field: 'value', operator: 'greater_than', value: 100000 },
            { id: generateUUID(), field: 'stage', operator: 'equals', value: 'Proposal' },
        ],
        actions: [
            { id: generateUUID(), type: 'assign_owner', payload: MOCK_SALES_TEAM[2].id }, // Assign to Manager
            { id: generateUUID(), type: 'send_notification', payload: `High Value Deal ($${100000}+) in Proposal Stage: Check for VP review.` },
            { id: generateUUID(), type: 'trigger_ai_analysis', payload: {} },
        ]
    },
    {
        id: generateUUID(),
        name: "Stale Deal Flagging",
        isActive: true,
        triggerEvent: 'Deal Updated',
        conditions: [
            { id: generateUUID(), field: 'stage', operator: 'not_equals', value: 'Closed Won' },
            { id: generateUUID(), field: 'expectedCloseDate', operator: 'less_than', value: addDays(new Date(), -14) }, // Stale if past 14 days overdue
        ],
        actions: [
            { id: generateUUID(), type: 'update_field', payload: 'Next Steps: Reconfirm Close Date or move to Lost' },
        ]
    }
];


const AutomationRuleBuilder: React.FC = () => {
    const [rules, setRules] = useState<AutomationRule[]>(initialRules);
    const [isSaving, setIsSaving] = useState(false);
    const { showToast, ToastComponent } = useToast();

    const handleRuleChange = useCallback((updatedRule: AutomationRule) => {
        setRules(prev => prev.map(r => (r.id === updatedRule.id ? updatedRule : r)));
    }, []);

    const handleDeleteRule = useCallback((id: string) => {
        if (window.confirm("Are you sure you want to delete this automation rule?")) {
            setRules(prev => prev.filter(r => r.id !== id));
            showToast('Rule deleted.', 'info');
        }
    }, [showToast]);

    const handleAddRule = () => {
        const newRule: AutomationRule = {
            id: generateUUID(),
            name: 'New Automation Rule',
            isActive: false,
            triggerEvent: 'Deal Updated',
            conditions: [
                { id: generateUUID(), field: 'stage', operator: 'equals', value: MOCK_STAGES[0] }
            ],
            actions: [
                { id: generateUUID(), type: 'send_notification', payload: 'New rule executed.' }
            ]
        };
        setRules(prev => [newRule, ...prev]);
    };

    const handleSaveAll = () => {
        setIsSaving(true);
        // Simulate API call to persist all rules
        setTimeout(() => {
            console.log("Saving Rules:", rules);
            setIsSaving(false);
            showToast('All rules saved successfully!', 'success');
        }, 1500);
    };

    const activeRuleCount = rules.filter(r => r.isActive).length;

    return (
        <div className="p-8 min-h-screen bg-gray-900 text-white">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2 flex items-center gap-3">
                <Cog8ToothIcon className="h-9 w-9 text-cyan-400"/> Sales Automation Builder
            </h1>
            <p className="text-gray-400 mb-6">Define 'If-This-Then-That' workflows to automate sales tasks.</p>

            <Card className="p-4 mb-6 bg-gray-800/70 flex justify-between items-center">
                <div className="text-sm text-gray-300">
                    Total Rules: {rules.length} | Active Rules: <span className="font-bold text-green-400">{activeRuleCount}</span>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={handleAddRule}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium flex items-center"
                        disabled={isSaving}
                    >
                        <PlusIcon className="h-4 w-4 mr-2" /> New Rule
                    </Button>
                    <Button
                        onClick={handleSaveAll}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center"
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Saving...
                            </>
                        ) : (
                            <>
                                <RocketLaunchIcon className="h-4 w-4 mr-2" /> Save All Rules
                            </>
                        )}
                    </Button>
                </div>
            </Card>

            <div className="space-y-6">
                {rules.length === 0 ? (
                    <Card className="p-10 text-center bg-gray-800/70">
                        <p className="text-xl text-gray-400">No automation rules configured yet.</p>
                        <p className="text-sm text-gray-500 mt-2">Click "New Rule" to start building your first workflow.</p>
                    </Card>
                ) : (
                    rules.map(rule => (
                        <RuleEditor
                            key={rule.id}
                            rule={rule}
                            onRuleChange={handleRuleChange}
                            onDelete={handleDeleteRule}
                        />
                    ))
                )}
            </div>

            <ToastComponent />
        </div>
    );
};

export default AutomationRuleBuilder;