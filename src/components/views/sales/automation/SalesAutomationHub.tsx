import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// Reusing components and types from the overall project context
import Modal from '../../../Modal';
import { FormInput, FormSelect, FormTextArea } from '../../megadashboard/ecosystem/PartnerHubView'; // Reusing these for consistency
import Button from '../../../Button';

import {
    PlusIcon, PencilSquareIcon, TrashIcon, RocketLaunchIcon, Cog8ToothIcon,
    SparklesIcon, BoltIcon, ClipboardDocumentCheckIcon, EnvelopeIcon, BellAlertIcon,
    ChevronDownIcon, ChevronUpIcon, InformationCircleIcon,
} from '@heroicons/react/24/outline';

// Import relevant types from the main project goal description
import type { SalesDealExtended, SalesContact, ActivityLogEntry, SalesTeamMember } from '../../../types'; // Assuming types are in a shared 'types' file or generated

// Utility functions (assuming these are available globally or need to be defined here)
// For simplicity, defining mock ones if not explicitly imported from the overall project
const generateUUID = () => 'auto-' + Date.now() + Math.random().toString(36).substr(2, 9);
const formatDate = (date: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy HH:mm'): string => {
    if (!date) return 'N/A';
    try {
        const d = typeof date === 'string' ? new Date(date) : date;
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
        return 'Invalid Date';
    }
};

// --- Sales Automation Specific Type Definitions ---

/**
 * @typedef {Object} AutomationTrigger
 * Describes what event initiates a workflow.
 * @property {'deal_stage_change' | 'deal_value_change' | 'new_activity' | 'deal_idle' | 'ai_probability_drop' | 'custom_event'} eventType - Type of event.
 * @property {string} [targetField] - The field relevant to the event (e.g., 'stage', 'value', 'aiProbability').
 * @property {string} [operator] - Comparison operator (e.g., 'equals', 'greater_than', 'less_than', 'changes_to', 'drops_by', 'is_added').
 * @property {string | number | boolean} [value] - The value to compare against or threshold.
 * @property {number} [timeframeDays] - For 'deal_idle' or 'drops_by', number of days/percentage.
 */
export type AutomationTrigger = {
    eventType: 'deal_stage_change' | 'deal_value_change' | 'new_activity' | 'deal_idle' | 'ai_probability_drop' | 'custom_event';
    targetField?: keyof SalesDealExtended | keyof ActivityLogEntry | 'aiProbability'; // e.g., 'stage', 'value', 'type'
    operator?: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'changes_to' | 'drops_by' | 'increases_by' | 'is_added' | 'for_days';
    value?: string | number | boolean;
    timeframeDays?: number; // For 'deal_idle'
};

/**
 * @typedef {Object} AutomationCondition
 * Optional criteria that must be met for the workflow actions to execute after the trigger.
 * @property {keyof SalesDealExtended | keyof SalesContact | string} field - The field to check (e.g., 'deal.value', 'deal.ownerId', 'contact.title').
 * @property {'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'starts_with' | 'ends_with'} operator - Comparison operator.
 * @property {string | number | boolean | string[]} value - The value to compare against.
 */
export type AutomationCondition = {
    field: keyof SalesDealExtended | 'owner.name'; // Simplified for now
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
    value: string | number | boolean;
};

/**
 * @typedef {Object} AutomationAction
 * What the workflow does when triggered and conditions met.
 * @property {'send_email' | 'create_task' | 'update_deal_field' | 'send_notification' | 'ai_generate_email' | 'ai_suggest_next_steps' | 'ai_reassess_risk'} actionType - Type of action.
 * @property {string} [recipientField] - For emails/notifications, a field on deal/contact for recipient email/ID.
 * @property {string} [subjectTemplate] - Template for email subject or notification title.
 * @property {string} [bodyTemplate] - Template for email body, task description, or notification message.
 * @property {keyof SalesDealExtended} [fieldToUpdate] - For 'update_deal_field', the field to update.
 * @property {string | number | boolean} [updateValue] - The new value for the field.
 * @property {string} [assigneeField] - For 'create_task', who the task is assigned to.
 * @property {number} [probabilityDelta] - For 'ai_reassess_risk', indicates the change needed to retrigger.
 */
export type AutomationAction = {
    actionType: 'send_email' | 'create_task' | 'update_deal_field' | 'send_notification' | 'ai_generate_email' | 'ai_suggest_next_steps' | 'ai_reassess_risk';
    recipientField?: 'owner' | 'contact'; // Reference to deal owner or a contact
    subjectTemplate?: string; // Can use placeholders like {deal.name}, {contact.name}
    bodyTemplate?: string;
    fieldToUpdate?: keyof SalesDealExtended;
    updateValue?: string | number | boolean;
    assigneeField?: 'owner' | 'current_user';
    probabilityDelta?: number; // for AI reassess risk
};

/**
 * @typedef {Object} AutomationWorkflow
 * The complete definition of an automation rule.
 * @property {string} id - Unique identifier.
 * @property {string} name - Name of the workflow.
 * @property {string} description - Detailed description.
 * @property {boolean} isActive - Whether the workflow is currently active.
 * @property {AutomationTrigger} trigger - The event that starts the workflow.
 * @property {AutomationCondition[]} [conditions] - Optional array of conditions.
 * @property {AutomationAction[]} actions - Array of actions to perform.
 * @property {boolean} aiEnabled - True if any action or trigger explicitly uses AI logic.
 * @property {string} createdBy - User who created the workflow.
 * @property {string} createdAt - ISO date string.
 * @property {string} lastModified - ISO date string.
 */
export type AutomationWorkflow = {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    trigger: AutomationTrigger;
    conditions?: AutomationCondition[];
    actions: AutomationAction[];
    aiEnabled: boolean;
    createdBy: string;
    createdAt: string;
    lastModified: string;
};

// --- Mock Data for Sales Automation ---

// Mock team members (simplified from overall project for direct use)
const MOCK_SALES_TEAM_MEMBERS: SalesTeamMember[] = [
    { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=1' },
    { id: 'usr-002', name: 'Bob Smith', email: 'bob@example.com', role: 'Sales Manager', avatarUrl: 'https://i.pravatar.cc/150?img=2' },
];

const MOCK_AUTOMATION_WORKFLOWS: AutomationWorkflow[] = [
    {
        id: generateUUID(),
        name: "Stage Change: Prospecting to Qualification",
        description: "Automatically creates a follow-up task when a deal moves from Prospecting to Qualification stage.",
        isActive: true,
        trigger: {
            eventType: 'deal_stage_change',
            targetField: 'stage',
            operator: 'changes_to',
            value: 'Qualification',
        },
        conditions: [
            { field: 'value', operator: 'greater_than', value: 10000 },
        ],
        actions: [
            {
                actionType: 'create_task',
                subjectTemplate: "Prepare initial discovery call for {deal.name}",
                bodyTemplate: "Review company profile, identify key stakeholders, and prepare opening questions for discovery call.",
                assigneeField: 'owner',
            },
            {
                actionType: 'send_notification',
                recipientField: 'owner',
                subjectTemplate: "Deal {deal.name} moved to Qualification!",
                bodyTemplate: "A new task has been created for you. Check deal details for {deal.name}."
            }
        ],
        aiEnabled: false,
        createdBy: MOCK_SALES_TEAM_MEMBERS[0].name,
        createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        lastModified: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    },
    {
        id: generateUUID(),
        name: "AI-Driven Low Probability Alert",
        description: "Alerts the deal owner when AI predicts the probability of closing drops below 50%.",
        isActive: true,
        trigger: {
            eventType: 'ai_probability_drop',
            targetField: 'aiProbability',
            operator: 'less_than',
            value: 50,
            timeframeDays: 7, // If probability drops below 50% in last 7 days (simplified for mock)
        },
        conditions: [
            { field: 'status', operator: 'equals', value: 'Open' },
            { field: 'stage', operator: 'not_equals', value: 'Closed Lost' },
        ],
        actions: [
            {
                actionType: 'send_email',
                recipientField: 'owner',
                subjectTemplate: "Urgent: Deal {deal.name} Probability Dropped!",
                bodyTemplate: "The AI-predicted probability for deal '{deal.name}' has dropped to {deal.aiProbability}%. Review the deal and consider AI suggested actions.",
            },
            {
                actionType: 'ai_suggest_next_steps',
                bodyTemplate: "AI suggests: Review recent activity, identify potential blockers, and schedule a check-in call with the primary contact."
            }
        ],
        aiEnabled: true,
        createdBy: MOCK_SALES_TEAM_MEMBERS[1].name,
        createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
        lastModified: new Date().toISOString(),
    },
    {
        id: generateUUID(),
        name: "Deal Idle Follow-up",
        description: "Sends a reminder to the owner if no activity logged for 5 days.",
        isActive: true,
        trigger: {
            eventType: 'deal_idle',
            timeframeDays: 5,
        },
        conditions: [
            { field: 'status', operator: 'equals', value: 'Open' },
            { field: 'stage', operator: 'not_equals', value: 'Closed Won' },
            { field: 'stage', operator: 'not_equals', value: 'Closed Lost' },
        ],
        actions: [
            {
                actionType: 'send_notification',
                recipientField: 'owner',
                subjectTemplate: "Reminder: Deal {deal.name} has been idle for 5 days!",
                bodyTemplate: "It's time to re-engage with deal '{deal.name}'. Consider reaching out to {contact.name} at {contact.email}."
            },
            {
                actionType: 'create_task',
                subjectTemplate: "Follow up on idle deal {deal.name}",
                bodyTemplate: "Plan next steps to re-engage the client for deal {deal.name}.",
                assigneeField: 'owner',
            }
        ],
        aiEnabled: false,
        createdBy: MOCK_SALES_TEAM_MEMBERS[0].name,
        createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
        lastModified: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    },
    {
        id: generateUUID(),
        name: "New High-Value Lead AI Email Draft",
        description: "When a new deal with value >$50k enters Prospecting, AI drafts an initial outreach email.",
        isActive: false,
        trigger: {
            eventType: 'deal_stage_change',
            targetField: 'stage',
            operator: 'changes_to',
            value: 'Prospecting'
        },
        conditions: [
            { field: 'value', operator: 'greater_than', value: 50000 }
        ],
        actions: [
            {
                actionType: 'ai_generate_email',
                recipientField: 'owner', // AI drafts email for owner to review and send
                subjectTemplate: "Draft: Introduction for {deal.company} - {deal.name}",
                bodyTemplate: "Please draft an introductory email to the main contact of {deal.company} for deal {deal.name}, focusing on {deal.productsServices.0} and its benefits for {deal.industry} clients.",
            }
        ],
        aiEnabled: true,
        createdBy: MOCK_SALES_TEAM_MEMBERS[1].name,
        createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
        lastModified: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    }
];

// --- AI Service Wrapper (re-using from PartnerHubView or defining locally if not easily importable) ---
// In a real project, this AI service would likely be a global singleton or context provider.
// For this file, let's assume aiService is globally available from the context.
// If not, we'd need to mock it or import it similarly to how it was done in PartnerHubView.

// Assuming aiService is available or a simple mock:
const aiService = {
    generateContent: async (prompt: string, model: string = 'gemini-pro'): Promise<string> => {
        try {
            // Placeholder for actual GoogleGenAI integration
            // In a real app, you would initialize GoogleGenAI here or import an initialized instance
            // const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
            // const modelInstance = ai.getGenerativeModel({ model });
            // const result = await modelInstance.generateContent(prompt);
            // return result.response.text();
            console.warn("AI Service: Using mock generation. Prompt:", prompt);
            if (prompt.includes("draft an introductory email")) {
                return "Subject: Enhancing your operations with our solutions\n\nHi [Contact Name],\n\nHope you're well. I'm reaching out from [Your Company] regarding {deal.name} for {deal.company}. We believe our {deal.productsServices.0} can significantly benefit your {deal.industry} operations by [...].\n\nWould you be open to a brief chat next week?\n\nBest,\n[Your Name]";
            }
            if (prompt.includes("suggest next steps")) {
                return "Suggested Next Steps for {deal.name}:\n- Re-evaluate client's current pain points.\n- Schedule a follow-up call to present revised solution.\n- Send a relevant case study on a similar {deal.industry} client.";
            }
            if (prompt.includes("reassess deal risk")) {
                return "AI reassessment: Deal risk remains Medium. Key factor: slow response from client. Suggested: Proactive engagement on open questions.";
            }
            return `Mock AI response for: "${prompt.substring(0, 50)}..."`;
        } catch (err) {
            console.error("AI Generation Error:", err);
            return "Error generating AI content.";
        }
    },
    // Mock for specialized AI functions that might be called by automation actions
    generateEmailContent: async (dealName: string, company: string, recipient: string, purpose: string): Promise<string> => {
        const prompt = `Draft an email for ${recipient} about deal '${dealName}' with ${company}. Purpose: ${purpose}.`;
        return aiService.generateContent(prompt);
    },
    suggestNextSteps: async (dealName: string, currentStage: string): Promise<string> => {
        const prompt = `Suggest next steps for deal '${dealName}' currently in '${currentStage}' stage.`;
        return aiService.generateContent(prompt);
    },
    reassessDealRisk: async (dealId: string): Promise<string> => {
        const prompt = `Perform a quick reassessment of deal risk for deal ID ${dealId}.`;
        return aiService.generateContent(prompt);
    }
};

// --- Automation Workflow Form Components ---

interface TriggerFormProps {
    trigger: AutomationTrigger;
    onChange: (trigger: AutomationTrigger) => void;
}

const TriggerForm: React.FC<TriggerFormProps> = ({ trigger, onChange }) => {
    const commonOperators = [
        { value: 'equals', label: 'Equals' },
        { value: 'not_equals', label: 'Does Not Equal' },
    ];

    const dealFieldOptions = [
        { value: 'stage', label: 'Deal Stage' },
        { value: 'value', label: 'Deal Value' },
        { value: 'ownerId', label: 'Deal Owner' },
        { value: 'status', label: 'Deal Status' },
        { value: 'aiProbability', label: 'AI Probability' },
    ];

    const activityFieldOptions = [
        { value: 'type', label: 'Activity Type' },
        { value: 'description', label: 'Activity Description' },
    ];

    return (
        <div className="space-y-3 p-4 border border-gray-700 rounded-lg bg-gray-800">
            <h5 className="text-md font-semibold text-white">Trigger Event</h5>
            <FormSelect
                label="Event Type"
                id="eventType"
                value={trigger.eventType}
                onChange={e => onChange({ ...trigger, eventType: e.target.value as AutomationTrigger['eventType'] })}
                options={[
                    { value: 'deal_stage_change', label: 'Deal Stage Changes' },
                    { value: 'deal_value_change', label: 'Deal Value Changes' },
                    { value: 'new_activity', label: 'New Activity Logged' },
                    { value: 'deal_idle', label: 'Deal Idle For' },
                    { value: 'ai_probability_drop', label: 'AI Probability Drops' },
                    // { value: 'custom_event', label: 'Custom Event' }, // More advanced
                ]}
            />

            {(trigger.eventType === 'deal_stage_change' || trigger.eventType === 'deal_value_change' || trigger.eventType === 'ai_probability_drop') && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormSelect
                        label="Target Field"
                        id="targetField"
                        value={trigger.targetField || ''}
                        onChange={e => onChange({ ...trigger, targetField: e.target.value as AutomationTrigger['targetField'] })}
                        options={dealFieldOptions}
                    />
                    <FormSelect
                        label="Operator"
                        id="operator"
                        value={trigger.operator || ''}
                        onChange={e => onChange({ ...trigger, operator: e.target.value as AutomationTrigger['operator'] })}
                        options={
                            trigger.eventType === 'ai_probability_drop' ? [
                                { value: 'less_than', label: 'Less Than' },
                                { value: 'drops_by', label: 'Drops By (%)' },
                            ] : trigger.targetField === 'value' ? [
                                ...commonOperators,
                                { value: 'greater_than', label: 'Greater Than' },
                                { value: 'less_than', label: 'Less Than' },
                                { value: 'increases_by', label: 'Increases By (%)' },
                            ] : [
                                ...commonOperators,
                                { value: 'changes_to', label: 'Changes To' },
                            ]
                        }
                    />
                    <FormInput
                        label="Value"
                        id="triggerValue"
                        type={trigger.targetField === 'value' || trigger.targetField === 'aiProbability' || trigger.operator?.includes('drops_by') || trigger.operator?.includes('increases_by') ? 'number' : 'text'}
                        value={trigger.value || ''}
                        onChange={e => onChange({ ...trigger, value: e.target.value })}
                        placeholder={trigger.targetField === 'stage' ? 'e.g., Qualification' : 'e.g., 50000'}
                    />
                </div>
            )}

            {trigger.eventType === 'new_activity' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormSelect
                        label="Activity Field"
                        id="activityTargetField"
                        value={trigger.targetField || ''}
                        onChange={e => onChange({ ...trigger, targetField: e.target.value as AutomationTrigger['targetField'] })}
                        options={activityFieldOptions}
                    />
                    <FormInput
                        label="Contains Value"
                        id="activityValue"
                        value={trigger.value || ''}
                        onChange={e => onChange({ ...trigger, value: e.target.value })}
                        placeholder="e.g., 'call' or 'meeting'"
                    />
                </div>
            )}

            {trigger.eventType === 'deal_idle' && (
                <FormInput
                    label="Idle For (Days)"
                    id="timeframeDays"
                    type="number"
                    value={trigger.timeframeDays || ''}
                    onChange={e => onChange({ ...trigger, timeframeDays: parseInt(e.target.value) || 0 })}
                    min="1"
                />
            )}
        </div>
    );
};

interface ConditionsFormProps {
    conditions: AutomationCondition[];
    onChange: (conditions: AutomationCondition[]) => void;
}

const ConditionsForm: React.FC<ConditionsFormProps> = ({ conditions, onChange }) => {
    const dealFields = [
        { value: 'name', label: 'Deal Name' },
        { value: 'value', label: 'Deal Value' },
        { value: 'stage', label: 'Deal Stage' },
        { value: 'status', label: 'Deal Status' },
        { value: 'company', label: 'Company' },
        { value: 'industry', label: 'Industry' },
        { value: 'owner.name', label: 'Owner Name' }, // Example of nested field
        { value: 'leadSource', label: 'Lead Source' },
        { value: 'aiProbability', label: 'AI Probability' },
    ];

    const addCondition = () => {
        onChange([...conditions, { field: 'name', operator: 'equals', value: '' }]);
    };

    const updateCondition = (index: number, key: keyof AutomationCondition, value: any) => {
        const newConditions = [...conditions];
        newConditions[index] = { ...newConditions[index], [key]: value };
        onChange(newConditions);
    };

    const removeCondition = (index: number) => {
        onChange(conditions.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-3 p-4 border border-gray-700 rounded-lg bg-gray-800">
            <h5 className="text-md font-semibold text-white mb-3">Conditions (AND logic)</h5>
            {conditions.length === 0 && (
                <p className="text-gray-400 text-sm">No additional conditions. Actions will run purely on trigger.</p>
            )}
            {conditions.map((cond, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3 items-end p-3 bg-gray-900 rounded-md border border-gray-700">
                    <FormSelect
                        label="Field"
                        id={`field-${index}`}
                        value={cond.field}
                        onChange={e => updateCondition(index, 'field', e.target.value)}
                        options={dealFields}
                        className="flex-1"
                    />
                    <FormSelect
                        label="Operator"
                        id={`operator-${index}`}
                        value={cond.operator}
                        onChange={e => updateCondition(index, 'operator', e.target.value)}
                        options={[
                            { value: 'equals', label: 'Equals' },
                            { value: 'not_equals', label: 'Does Not Equal' },
                            { value: 'greater_than', label: 'Greater Than' },
                            { value: 'less_than', label: 'Less Than' },
                            { value: 'contains', label: 'Contains' },
                        ]}
                        className="flex-1"
                    />
                    <FormInput
                        label="Value"
                        id={`value-${index}`}
                        type={['value', 'aiProbability'].includes(cond.field as string) ? 'number' : 'text'}
                        value={cond.value || ''}
                        onChange={e => updateCondition(index, 'value', e.target.value)}
                        className="flex-1"
                    />
                    <Button
                        type="button"
                        onClick={() => removeCondition(index)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-md mt-2 sm:mt-0"
                    >
                        <TrashIcon className="h-5 w-5" />
                    </Button>
                </div>
            ))}
            <Button
                type="button"
                onClick={addCondition}
                className="mt-3 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm flex items-center"
            >
                <PlusIcon className="h-5 w-5 mr-1" /> Add Condition
            </Button>
        </div>
    );
};

interface ActionsFormProps {
    actions: AutomationAction[];
    onChange: (actions: AutomationAction[]) => void;
}

const ActionsForm: React.FC<ActionsFormProps> = ({ actions, onChange }) => {
    const addAction = () => {
        onChange([...actions, { actionType: 'send_notification', bodyTemplate: '', subjectTemplate: '', recipientField: 'owner' }]);
    };

    const updateAction = (index: number, key: keyof AutomationAction, value: any) => {
        const newActions = [...actions];
        newActions[index] = { ...newActions[index], [key]: value };
        onChange(newActions);
    };

    const removeAction = (index: number) => {
        onChange(actions.filter((_, i) => i !== index));
    };

    const actionTypeOptions = [
        { value: 'send_notification', label: 'Send Notification' },
        { value: 'send_email', label: 'Send Email' },
        { value: 'create_task', label: 'Create Task' },
        { value: 'update_deal_field', label: 'Update Deal Field' },
        { value: 'ai_generate_email', label: 'AI Generate Email Draft' },
        { value: 'ai_suggest_next_steps', label: 'AI Suggest Next Steps' },
        { value: 'ai_reassess_risk', label: 'AI Reassess Deal Risk' },
    ];

    const recipientOptions = [
        { value: 'owner', label: 'Deal Owner' },
        { value: 'contact', label: 'Primary Contact' }, // Assuming deal has a primary contact
        // In a real app, this would be more dynamic
    ];

    const assigneOptions = [
        { value: 'owner', label: 'Deal Owner' },
        { value: 'current_user', label: 'Current User' }, // Who configures the automation
        // Add specific team members if needed
    ];

    const dealUpdateFieldOptions = [
        { value: 'stage', label: 'Stage' },
        { value: 'status', label: 'Status' },
        { value: 'nextSteps', label: 'Next Steps' },
        { value: 'probability', label: 'Probability' },
        // Add more fields as needed
    ];

    return (
        <div className="space-y-3 p-4 border border-gray-700 rounded-lg bg-gray-800">
            <h5 className="text-md font-semibold text-white mb-3">Actions</h5>
            {actions.length === 0 && (
                <p className="text-gray-400 text-sm">No actions defined. This automation will do nothing.</p>
            )}
            {actions.map((action, index) => (
                <div key={index} className="p-4 bg-gray-900 rounded-md border border-gray-700 space-y-3">
                    <div className="flex justify-between items-center">
                        <h6 className="text-sm font-medium text-white">Action #{index + 1}</h6>
                        <Button
                            type="button"
                            onClick={() => removeAction(index)}
                            className="p-1 bg-red-600 hover:bg-red-700 text-white rounded-md"
                        >
                            <TrashIcon className="h-4 w-4" />
                        </Button>
                    </div>

                    <FormSelect
                        label="Action Type"
                        id={`actionType-${index}`}
                        value={action.actionType}
                        onChange={e => updateAction(index, 'actionType', e.target.value as AutomationAction['actionType'])}
                        options={actionTypeOptions}
                    />

                    {(action.actionType === 'send_notification' || action.actionType === 'send_email' || action.actionType === 'ai_generate_email') && (
                        <>
                            <FormSelect
                                label="Recipient"
                                id={`recipientField-${index}`}
                                value={action.recipientField || ''}
                                onChange={e => updateAction(index, 'recipientField', e.target.value as AutomationAction['recipientField'])}
                                options={recipientOptions}
                            />
                            <FormInput
                                label="Subject Template"
                                id={`subjectTemplate-${index}`}
                                value={action.subjectTemplate || ''}
                                onChange={e => updateAction(index, 'subjectTemplate', e.target.value)}
                                placeholder="e.g., Deal {deal.name} Update"
                            />
                            <FormTextArea
                                label="Body Template (Use {deal.field} or {contact.field} for placeholders)"
                                id={`bodyTemplate-${index}`}
                                value={action.bodyTemplate || ''}
                                onChange={e => updateAction(index, 'bodyTemplate', e.target.value)}
                                rows={4}
                            />
                        </>
                    )}

                    {action.actionType === 'create_task' && (
                        <>
                            <FormInput
                                label="Task Subject Template"
                                id={`subjectTemplate-${index}`}
                                value={action.subjectTemplate || ''}
                                onChange={e => updateAction(index, 'subjectTemplate', e.target.value)}
                                placeholder="e.g., Follow up on {deal.name}"
                            />
                            <FormTextArea
                                label="Task Description Template"
                                id={`bodyTemplate-${index}`}
                                value={action.bodyTemplate || ''}
                                onChange={e => updateAction(index, 'bodyTemplate', e.target.value)}
                                rows={3}
                            />
                            <FormSelect
                                label="Assign Task To"
                                id={`assigneeField-${index}`}
                                value={action.assigneeField || ''}
                                onChange={e => updateAction(index, 'assigneeField', e.target.value as AutomationAction['assigneeField'])}
                                options={assigneOptions}
                            />
                        </>
                    )}

                    {action.actionType === 'update_deal_field' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormSelect
                                label="Field To Update"
                                id={`fieldToUpdate-${index}`}
                                value={action.fieldToUpdate || ''}
                                onChange={e => updateAction(index, 'fieldToUpdate', e.target.value as AutomationAction['fieldToUpdate'])}
                                options={dealUpdateFieldOptions}
                            />
                            <FormInput
                                label="New Value"
                                id={`updateValue-${index}`}
                                type={action.fieldToUpdate === 'probability' ? 'number' : 'text'}
                                value={action.updateValue || ''}
                                onChange={e => updateAction(index, 'updateValue', e.target.value)}
                            />
                        </div>
                    )}

                    {(action.actionType === 'ai_suggest_next_steps' || action.actionType === 'ai_reassess_risk') && (
                        <FormTextArea
                            label="Context/Prompt for AI"
                            id={`bodyTemplate-${index}`} // Re-using bodyTemplate for AI prompt
                            value={action.bodyTemplate || ''}
                            onChange={e => updateAction(index, 'bodyTemplate', e.target.value)}
                            rows={3}
                            placeholder="e.g., Focus on competitive advantages."
                        />
                    )}
                </div>
            ))}
            <Button
                type="button"
                onClick={addAction}
                className="mt-3 px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-sm flex items-center"
            >
                <PlusIcon className="h-5 w-5 mr-1" /> Add Action
            </Button>
        </div>
    );
};

interface AutomationWorkflowFormProps {
    workflow?: AutomationWorkflow;
    onSave: (workflow: AutomationWorkflow) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const AutomationWorkflowForm: React.FC<AutomationWorkflowFormProps> = ({ workflow, onSave, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<AutomationWorkflow>(
        workflow || {
            id: generateUUID(),
            name: '',
            description: '',
            isActive: true,
            trigger: { eventType: 'deal_stage_change', targetField: 'stage', operator: 'changes_to', value: '' },
            conditions: [],
            actions: [],
            aiEnabled: false,
            createdBy: MOCK_SALES_TEAM_MEMBERS[0].name, // Mock current user
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString(),
        }
    );

    useEffect(() => {
        // Determine if AI is enabled based on actions
        const aiUsed = formData.trigger.eventType.startsWith('ai_') || formData.actions.some(action => action.actionType.startsWith('ai_'));
        setFormData(prev => ({ ...prev, aiEnabled: aiUsed }));
    }, [formData.trigger, formData.actions]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'isActive') {
            setFormData(prev => ({ ...prev, isActive: (e.target as HTMLInputElement).checked }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    const handleTriggerChange = (newTrigger: AutomationTrigger) => {
        setFormData(prev => ({ ...prev, trigger: newTrigger }));
    };

    const handleConditionsChange = (newConditions: AutomationCondition[]) => {
        setFormData(prev => ({ ...prev, conditions: newConditions }));
    };

    const handleActionsChange = (newActions: AutomationAction[]) => {
        setFormData(prev => ({ ...prev, actions: newActions }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, lastModified: new Date().toISOString() });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h4 className="text-xl font-bold text-white mb-4">{workflow ? 'Edit Automation Workflow' : 'Create New Automation Workflow'}</h4>

            <Card className="p-4 bg-gray-800/70">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <FormInput label="Workflow Name" id="name" value={formData.name} onChange={handleChange} required />
                    <div className="flex items-center space-x-2 mt-6">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                            className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-600 rounded bg-gray-700"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-gray-300">Active Workflow</label>
                        {formData.aiEnabled && <SparklesIcon className="h-5 w-5 text-purple-400" title="AI Enabled Workflow" />}
                    </div>
                </div>
                <FormTextArea label="Description" id="description" value={formData.description} onChange={handleChange} rows={3} />
            </Card>

            <TriggerForm trigger={formData.trigger} onChange={handleTriggerChange} />
            <ConditionsForm conditions={formData.conditions || []} onChange={handleConditionsChange} />
            <ActionsForm actions={formData.actions} onChange={handleActionsChange} />

            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-700">
                <Button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Workflow'}
                </Button>
            </div>
        </form>
    );
};

export const AddAutomationWorkflowModal: React.FC<{ isOpen: boolean; onClose: () => void; onAdd: (workflow: AutomationWorkflow) => void }> = ({ isOpen, onClose, onAdd }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (newWorkflow: AutomationWorkflow) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onAdd(newWorkflow);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Automation" size="xl">
            <AutomationWorkflowForm onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

export const EditAutomationWorkflowModal: React.FC<{ isOpen: boolean; onClose: () => void; workflow: AutomationWorkflow; onUpdate: (workflow: AutomationWorkflow) => void }> = ({ isOpen, onClose, workflow, onUpdate }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = (updatedWorkflow: AutomationWorkflow) => {
        setIsSubmitting(true);
        setTimeout(() => {
            onUpdate(updatedWorkflow);
            setIsSubmitting(false);
            onClose();
        }, 500);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Automation: ${workflow.name}`} size="xl">
            <AutomationWorkflowForm workflow={workflow} onSave={handleSave} onCancel={onClose} isSubmitting={isSubmitting} />
        </Modal>
    );
};

// --- Main SalesAutomationHub Component ---

const SalesAutomationHub: React.FC = () => {
    const [workflows, setWorkflows] = useState<AutomationWorkflow[]>(MOCK_AUTOMATION_WORKFLOWS);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Inactive' | 'AI'>('All');
    const [sortKey, setSortKey] = useState<keyof AutomationWorkflow | null>('lastModified');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedWorkflow, setSelectedWorkflow] = useState<AutomationWorkflow | null>(null);
    const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
    const [workflowToDelete, setWorkflowToDelete] = useState<string | null>(null);

    const filteredAndSortedWorkflows = useMemo(() => {
        let filtered = workflows;

        // Apply Search
        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(w =>
                w.name.toLowerCase().includes(lowerCaseSearch) ||
                w.description.toLowerCase().includes(lowerCaseSearch) ||
                w.createdBy.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // Apply Status Filter
        if (filterStatus !== 'All') {
            if (filterStatus === 'Active') {
                filtered = filtered.filter(w => w.isActive);
            } else if (filterStatus === 'Inactive') {
                filtered = filtered.filter(w => !w.isActive);
            } else if (filterStatus === 'AI') {
                filtered = filtered.filter(w => w.aiEnabled);
            }
        }

        // Apply Sorting
        if (sortKey) {
            filtered = [...filtered].sort((a, b) => {
                const aValue = a[sortKey];
                const bValue = b[sortKey];

                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                if (typeof aValue === 'number' && typeof bValue === 'number') {
                    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
                }
                if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
                    return sortDirection === 'asc' ? (aValue === bValue ? 0 : aValue ? -1 : 1) : (aValue === bValue ? 0 : aValue ? 1 : -1);
                }
                return 0;
            });
        }
        return filtered;
    }, [workflows, searchTerm, filterStatus, sortKey, sortDirection]);

    const handleAddWorkflow = (newWorkflow: AutomationWorkflow) => {
        setWorkflows(prev => [...prev, newWorkflow]);
    };

    const handleUpdateWorkflow = (updatedWorkflow: AutomationWorkflow) => {
        setWorkflows(prev => prev.map(w => w.id === updatedWorkflow.id ? updatedWorkflow : w));
        setSelectedWorkflow(null);
    };

    const handleDeleteClick = (workflowId: string) => {
        setWorkflowToDelete(workflowId);
        setIsDeleteConfirmModalOpen(true);
    };

    const confirmDelete = () => {
        if (workflowToDelete) {
            setWorkflows(prev => prev.filter(w => w.id !== workflowToDelete));
            setWorkflowToDelete(null);
            setIsDeleteConfirmModalOpen(false);
        }
    };

    const handleToggleActive = (workflowId: string, isActive: boolean) => {
        setWorkflows(prev => prev.map(w => w.id === workflowId ? { ...w, isActive: isActive, lastModified: new Date().toISOString() } : w));
    };

    const getSortIndicator = (key: keyof AutomationWorkflow) => {
        if (sortKey === key) {
            return sortDirection === 'asc' ? <ChevronUpIcon className="ml-1 h-4 w-4" /> : <ChevronDownIcon className="ml-1 h-4 w-4" />;
        }
        return null;
    };

    return (
        <div className="space-y-6 min-h-screen bg-gray-900 text-white p-6">
            <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                <BoltIcon className="h-10 w-10 text-cyan-400" /> Sales Automation Hub
            </h1>
            <p className="text-gray-400 text-lg">
                Create and manage AI-driven automation workflows to streamline your sales processes.
            </p>

            <Card className="p-4 bg-gray-800/70 rounded-lg shadow-xl">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                    <FormInput
                        label="Search Workflows"
                        id="searchTerm"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search by name, description, creator..."
                        className="flex-grow max-w-sm"
                    />
                    <FormSelect
                        label="Filter by Status"
                        id="filterStatus"
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value as 'All' | 'Active' | 'Inactive' | 'AI')}
                        options={[
                            { value: 'All', label: 'All Statuses' },
                            { value: 'Active', label: 'Active' },
                            { value: 'Inactive', label: 'Inactive' },
                            { value: 'AI', label: 'AI-Enabled' },
                        ]}
                        className="w-48"
                    />
                    <Button
                        onClick={() => setIsAddModalOpen(true)}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center justify-center lg:justify-start"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" /> Add New Workflow
                    </Button>
                </div>
            </Card>

            <Card title="Automation Workflows" className="overflow-hidden bg-gray-800/70">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                                    onClick={() => { setSortKey('name'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}
                                >
                                    <div className="flex items-center">Name {getSortIndicator('name')}</div>
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                    Trigger
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                    Actions
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                                    onClick={() => { setSortKey('createdBy'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}
                                >
                                    <div className="flex items-center">Created By {getSortIndicator('createdBy')}</div>
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                                    onClick={() => { setSortKey('lastModified'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}
                                >
                                    <div className="flex items-center">Last Modified {getSortIndicator('lastModified')}</div>
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                                    onClick={() => { setSortKey('isActive'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}
                                >
                                    <div className="flex items-center">Status {getSortIndicator('isActive')}</div>
                                </th>
                                <th scope="col" className="relative px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {filteredAndSortedWorkflows.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 whitespace-nowrap text-sm text-gray-500 text-center">
                                        No automation workflows found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredAndSortedWorkflows.map(workflow => (
                                    <tr key={workflow.id} className="hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                            <div className="flex items-center gap-2">
                                                {workflow.aiEnabled && <SparklesIcon className="h-5 w-5 text-purple-400" title="AI Enabled" />}
                                                {workflow.name}
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1 max-w-sm truncate">{workflow.description}</p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            <span className="font-semibold">{workflow.trigger.eventType.replace(/_/g, ' ')}</span>
                                            {workflow.trigger.targetField && ` (${workflow.trigger.targetField}: ${workflow.trigger.operator} ${workflow.trigger.value})`}
                                            {workflow.trigger.timeframeDays && ` (for ${workflow.trigger.timeframeDays} days)`}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-300">
                                            {workflow.actions.slice(0, 2).map((action, idx) => (
                                                <div key={idx} className="flex items-center gap-1">
                                                    {action.actionType === 'send_email' && <EnvelopeIcon className="h-4 w-4 text-blue-400" />}
                                                    {action.actionType === 'create_task' && <ClipboardDocumentCheckIcon className="h-4 w-4 text-green-400" />}
                                                    {action.actionType === 'send_notification' && <BellAlertIcon className="h-4 w-4 text-yellow-400" />}
                                                    {action.actionType.replace(/_/g, ' ')}
                                                </div>
                                            ))}
                                            {workflow.actions.length > 2 && <span className="text-gray-500 text-xs">+{workflow.actions.length - 2} more</span>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                            {workflow.createdBy}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                            {formatDate(workflow.lastModified, 'MMM dd, yyyy HH:mm')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <div className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={workflow.isActive}
                                                    onChange={(e) => handleToggleActive(workflow.id, e.target.checked)}
                                                    className={`h-4 w-4 rounded focus:ring-cyan-500 ${workflow.isActive ? 'text-green-600 border-green-300' : 'text-gray-600 border-gray-300'} bg-gray-700`}
                                                />
                                                <span className={`ml-2 font-medium ${workflow.isActive ? 'text-green-400' : 'text-red-400'}`}>
                                                    {workflow.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    onClick={() => { setSelectedWorkflow(workflow); setIsEditModalOpen(true); }}
                                                    className="text-blue-400 hover:text-blue-500 p-1 rounded-md hover:bg-gray-700"
                                                    title="Edit Workflow"
                                                >
                                                    <PencilSquareIcon className="h-5 w-5" />
                                                </Button>
                                                <Button
                                                    onClick={() => handleDeleteClick(workflow.id)}
                                                    className="text-red-400 hover:text-red-500 p-1 rounded-md hover:bg-gray-700"
                                                    title="Delete Workflow"
                                                >
                                                    <TrashIcon className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <AddAutomationWorkflowModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddWorkflow}
            />

            {selectedWorkflow && (
                <EditAutomationWorkflowModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    workflow={selectedWorkflow}
                    onUpdate={handleUpdateWorkflow}
                />
            )}

            <Modal isOpen={isDeleteConfirmModalOpen} onClose={() => setIsDeleteConfirmModalOpen(false)} title="Confirm Delete Workflow" size="sm">
                <div className="p-6 text-gray-300">
                    <p>Are you sure you want to delete the workflow named "<span className="font-semibold text-white">{workflows.find(w => w.id === workflowToDelete)?.name}</span>"? This action cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button onClick={() => setIsDeleteConfirmModalOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                        <Button onClick={confirmDelete} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default SalesAutomationHub;